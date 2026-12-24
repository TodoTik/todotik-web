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

for (const page of pages) {
  test(`${page}: its links and files exist`, () => {
    const html = read(page)
    for (const [, target] of html.matchAll(/(?:href|src|srcset)="([^"]+)"/g)) {
      if (/^(https:|mailto:)/.test(target!) || target === "/open") continue
      const { pathname, hash } = new URL(target!, `https://todotik.com/${page === "index.html" ? "" : page}`)
      const file = pathname === "/" ? "index.html" : pathname.includes(".") ? pathname.slice(1) : `${pathname.slice(1)}.html`
      assert.ok(existsSync(new URL(file, root)), target)
      if (hash) assert.ok(read(file).includes(`id="${hash.slice(1)}"`), target)
    }
  })
}
