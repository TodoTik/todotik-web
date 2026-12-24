import assert from "node:assert/strict"
import { existsSync, readdirSync, readFileSync } from "node:fs"
import { test } from "node:test"

const root = new URL("../", import.meta.url)
const pages = readdirSync(root).filter((f) => f.endsWith(".html"))
const read = (file: string) => readFileSync(new URL(file, root), "utf8")
const part = (html: string, tag: string) => html.slice(html.indexOf(`<${tag} `), html.indexOf(`</${tag}>`))

test("the addresses other services and documents link to have a page", () => {
  for (const name of ["privacy", "terms", "use-restrictions", "delete"]) assert.ok(pages.includes(`${name}.html`), name)
  assert.match(read("_redirects"), /^\/abuse \/use-restrictions 301$/m)
  assert.match(read(".well-known/security.txt"), /^Contact: mailto:security@todotik\.com$/m)
})

test("every page has the landing page's header and footer", () => {
  const landing = read("index.html")
  const header = part(landing, "header").replaceAll("assets/", "/assets/").replace('"#main"', '"/"').replace('"#about"', '"/#about"')
  for (const page of pages.filter((p) => p !== "index.html")) {
    assert.equal(part(read(page), "header"), header, page)
    assert.equal(part(read(page), "footer"), part(landing, "footer"), page)
  }
})

test("every page tells Cloudflare not to put its analytics script into it", () => {
  for (const page of pages) {
    const path = page === "index.html" ? "/" : `/${page.replace(".html", "")}`
    assert.match(read("_headers"), new RegExp(`^${path}\\n  Cache-Control: public, .*no-transform$`, "m"), page)
  }
})

test("every page declares the icons of docs/icon-rendering.md, and they are of the sizes it sets", () => {
  const block = [
    '<meta name="theme-color" content="#4cc4dc">',
    '<link rel="icon" type="image/svg+xml" href="/favicon.svg">',
    '<link rel="icon" href="/favicon.ico" sizes="any">',
    '<link rel="apple-touch-icon" href="/apple-touch-icon.png">',
    '<link rel="manifest" href="/site.webmanifest">',
  ].join("\n  ")
  for (const page of pages) assert.ok(read(page).includes(block), page)
  assert.equal(read("favicon.svg"), read("assets/brand/logo.svg"))
  const width = (file: string) => readFileSync(new URL(file, root)).readUInt32BE(16)
  assert.deepEqual(["apple-touch-icon.png", "icon-192.png", "icon-512.png", "assets/landing/share.png"].map(width), [180, 192, 512, 1200])
  for (const { src } of JSON.parse(read("site.webmanifest")).icons) assert.ok(existsSync(new URL(src.slice(1), root)), src)
})

for (const page of pages) {
  test(`${page}: its links and files exist`, () => {
    const html = read(page)
    assert.ok(html.includes(`<link rel="canonical" href="https://todotik.com/${page === "index.html" ? "" : page.replace(".html", "")}">`))
    for (const [, target] of html.matchAll(/(?:href|src|srcset)="([^"]+)"/g)) {
      if (/^(https:|mailto:)/.test(target!) || target === "/open") continue
      const { pathname, hash } = new URL(target!, `https://todotik.com/${page === "index.html" ? "" : page}`)
      const file = pathname === "/" ? "index.html" : pathname.includes(".") ? pathname.slice(1) : `${pathname.slice(1)}.html`
      assert.ok(existsSync(new URL(file, root)), target)
      if (hash) assert.ok(read(file).includes(`id="${hash.slice(1)}"`), target)
    }
  })
}
