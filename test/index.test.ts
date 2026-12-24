import assert from "node:assert/strict"
import { test } from "node:test"
import worker from "../src/index.ts"
import { buildVersion } from "../src/version.ts"

function call(path: string, country?: string, method = "GET", env = {}): Response {
  const request = Object.assign(new Request(`https://todotik.com${path}`, { method }), { cf: { country } })
  return worker.fetch(request as never, env)
}

for (const country of ["ES", "FI", "RE", "AX", "IS", "LI", "NO"]) {
  test(`/open sends ${country} to todotik.eu`, () => {
    const response = call("/open", country)
    assert.equal(response.status, 302)
    assert.equal(response.headers.get("Location"), "https://todotik.eu/")
    assert.equal(response.headers.get("Cache-Control"), "no-store")
  })
}

for (const country of ["GI", "GB", "AE", "CH", "US", "XX", "T1", undefined]) {
  test(`/open sends ${country ?? "an unknown country"} to todotik.net`, () => {
    const response = call("/open", country)
    assert.equal(response.status, 302)
    assert.equal(response.headers.get("Location"), "https://todotik.net/")
  })
}

test("/health reports the build version", async () => {
  const response = call("/health", "ES", "GET", { BUILD_COMMIT: "20261224T023000Z-g0123456" })
  const { status, version } = (await response.json()) as { status: string; version: string }
  assert.equal(status, "ok")
  assert.match(version, /^\d+\.\d+\.\d+-20261224T023000Z-g0123456$/)
  assert.equal(response.headers.get("X-Build-Version"), version)
})

test("an unknown address is 404, and only GET and HEAD are answered", () => {
  assert.equal(call("/nothing").status, 404)
  assert.equal(call("/open", "ES", "POST").status, 405)
  assert.equal(call("/open", "ES", "HEAD").status, 302)
})

test("the build version tells a release from a snapshot", () => {
  assert.equal(buildVersion({}, "0.1.0"), "0.1.0")
  assert.equal(buildVersion({}, "0.1.0-0"), "0.1.0-dev")
  assert.equal(
    buildVersion({ BUILD_COMMIT: "20261224T023000Z-g0123456", BUILD_DIRTY: "20261224T024500Z" }, "0.1.0"),
    "0.1.0-20261224T023000Z-g0123456-dirty-20261224T024500Z",
  )
})
