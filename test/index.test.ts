import assert from "node:assert/strict"
import { test } from "node:test"
import worker from "../src/index.ts"
import { buildVersion } from "../src/version.ts"

// Answers as Cloudflare does for the files of dist/.
const ASSETS = {
  fetch: async (request: Request) => {
    const { pathname } = new URL(request.url)
    const found = /^\/(en|fi|sv)\/(terms|not-found)?$/.test(pathname)
    return new Response(found ? pathname : null, { status: found ? 200 : 404 })
  },
}

interface Visit { country?: string; method?: string; env?: object; host?: string; cookie?: string; languages?: string }

function call(path: string, { country, method = "GET", env = {}, host = "todotik.com", cookie, languages }: Visit = {}): Promise<Response> {
  const headers = new Headers()
  if (cookie) headers.set("Cookie", cookie)
  if (languages) headers.set("Accept-Language", languages)
  const request = Object.assign(new Request(`https://${host}${path}`, { method, headers }), { cf: { country } })
  return worker.fetch(request as never, { ASSETS, ...env })
}

const location = async (path: string, visit?: Visit) => (await call(path, visit)).headers.get("Location")

for (const country of ["ES", "FI", "RE", "AX", "IS", "LI", "NO"]) {
  test(`/open sends ${country} to todotik.eu`, async () => {
    const response = await call("/open", { country })
    assert.equal(response.status, 302)
    assert.equal(response.headers.get("Location"), "https://todotik.eu/")
    assert.equal(response.headers.get("Cache-Control"), "no-store")
  })
}

for (const country of ["GI", "GB", "AE", "CH", "US", "XX", "T1", undefined]) {
  test(`/open sends ${country ?? "an unknown country"} to todotik.net`, async () => {
    const response = await call("/open", { country })
    assert.equal(response.status, 302)
    assert.equal(response.headers.get("Location"), "https://todotik.net/")
  })
}

test("/health reports the build version", async () => {
  const response = await call("/health", { env: { BUILD_COMMIT: "20261224T023000Z-g0123456" } })
  const { status, version } = (await response.json()) as { status: string; version: string }
  assert.equal(status, "ok")
  assert.match(version, /^\d+\.\d+\.\d+-20261224T023000Z-g0123456$/)
  assert.equal(response.headers.get("X-Build-Version"), version)
})

test("an unknown address is 404, and only GET and HEAD are answered", async () => {
  assert.equal((await call("/nothing")).status, 404)
  assert.equal((await call("/open", { method: "POST" })).status, 405)
  assert.equal((await call("/open", { method: "HEAD" })).status, 302)
})

test("/open takes along the language the visitor chose", async () => {
  const visit = { country: "FI", cookie: "pref=locale=sv", languages: "en" }
  assert.equal(await location("/open?ui_locales=sv", visit), "https://todotik.eu/?locale=sv")
  assert.equal(await location("/open", visit), "https://todotik.eu/?locale=sv")
  assert.equal(await location("/open?locale=fi", visit), "https://todotik.eu/?locale=fi")
  assert.equal(await location("/open/net", visit), "https://todotik.net/?locale=sv")
  assert.equal(await location("/open/eu/pricing?ui_locales=sv", { ...visit, country: "US" }), "https://todotik.eu/pricing?locale=sv")
})

test("/open hints at the language of the page, unless the browser asks for it anyway", async () => {
  assert.equal(await location("/open?ui_locales=fi", { country: "FI", languages: "en" }), "https://todotik.eu/?ui_locales=fi")
  assert.equal(await location("/open?ui_locales=fi", { country: "US", languages: "fi-FI,en;q=0.8" }), "https://todotik.net/")
  assert.equal(await location("/open?ui_locales=xx", { country: "FI" }), "https://todotik.eu/")
})

test("/open leads to TodoTik's own sites only", async () => {
  assert.equal(await location("/open/eu//evil.example/"), "https://todotik.eu//evil.example/")
  for (const path of ["/open/evil.example", "/open/eu.evil.example/", "/opening"]) assert.equal((await call(path)).status, 404, path)
})

test("a page is served in the visitor's language: chosen, then the browser's, then English", async () => {
  const page = async (path: string, visit?: Visit) => (await call(path, visit)).text()
  assert.equal(await page("/terms"), "/en/terms")
  assert.equal(await page("/", { languages: "fi" }), "/fi/")
  assert.equal(await page("/terms", { languages: "fi", cookie: "pref=locale=sv" }), "/sv/terms")
  assert.equal(await page("/fi/terms", { languages: "en", cookie: "pref=locale=sv" }), "/fi/terms")
  const response = await call("/terms")
  assert.equal(response.headers.get("Vary"), "Accept-Language, Cookie")
  assert.match(response.headers.get("Cache-Control")!, /^private, .*no-transform$/)
})

test("choosing a language keeps it, and leaves an address without it", async () => {
  const response = await call("/sv/terms?locale=sv&a=1")
  assert.equal(response.status, 303)
  assert.equal(response.headers.get("Location"), "/sv/terms?a=1")
  assert.match(response.headers.get("Set-Cookie")!, /^pref=locale=sv; /)
  assert.equal(await location("/terms?locale=sv"), "/terms")
  assert.equal(await location("/fi/?locale=sv"), "/sv/")
  assert.equal((await call("/terms?locale=xx")).status, 200)
})

test("a hint shows its language without keeping it, and gives way to a choice", async () => {
  const response = await call("/terms?ui_locales=xx%20fi")
  assert.equal(response.headers.get("Location"), "/fi/terms")
  assert.equal(response.headers.get("Set-Cookie"), null)
  assert.equal(await location("/terms?lang=fi", { cookie: "pref=locale=sv" }), "/terms")
})

test("an address that does not exist answers in the visitor's language", async () => {
  for (const [path, languages, body] of [["/nothing", "sv", "/sv/not-found"], ["/fi/nothing", "sv", "/fi/not-found"]] as const) {
    const response = await call(path, { languages })
    assert.equal(response.status, 404)
    assert.equal(await response.text(), body)
  }
})

test("other spellings of a page's address lead to it", async () => {
  assert.equal(await location("/terms/"), "/terms")
  assert.equal(await location("/terms.html"), "/terms")
  assert.equal(await location("/index.html"), "/")
})

test("www leads to the same address at todotik.com", async () => {
  const response = await call("/privacy?a=1", { host: "www.todotik.com" })
  assert.equal(response.status, 301)
  assert.equal(response.headers.get("Location"), "https://todotik.com/privacy?a=1")
})

test("the build version tells a release from a snapshot", () => {
  assert.equal(buildVersion({}, "0.1.0"), "0.1.0")
  assert.equal(buildVersion({}, "0.1.0-0"), "0.1.0-dev")
  assert.equal(
    buildVersion({ BUILD_COMMIT: "20261224T023000Z-g0123456", BUILD_DIRTY: "20261224T024500Z" }, "0.1.0"),
    "0.1.0-20261224T023000Z-g0123456-dirty-20261224T024500Z",
  )
})
