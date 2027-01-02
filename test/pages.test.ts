import assert from "node:assert/strict"
import { createHash } from "node:crypto"
import { existsSync, readdirSync, readFileSync } from "node:fs"
import { test } from "node:test"
import { catalogue, DECLARATION, FILES, outputPath, renderPage } from "../scripts/build.ts"
import { LOCALES } from "../src/locale.ts"
import { isPage, PAGES, type Page } from "../src/pages.ts"

const root = new URL("../", import.meta.url)
const read = (file: string) => readFileSync(new URL(file, root), "utf8")
const pages = Object.keys(PAGES) as Page[]
const placeholders = (text: string) => [...text.matchAll(/\{\w+\}/g)].map(([p]) => p).sort()

test("the addresses other services and documents link to have a page", () => {
  for (const page of ["/privacy", "/terms", "/use-restrictions", "/verifactu", "/delete"]) assert.ok(isPage(page), page)
  assert.match(read("_redirects"), /^\/abuse \/use-restrictions 301$/m)
  assert.match(read(".well-known/security.txt"), /^Contact: mailto:security@todotik\.com$/m)
})

test("every locale has a catalogue, and no other", () => {
  assert.deepEqual(readdirSync(new URL("locales/", root)).sort(), LOCALES.map((l) => `todotik_web_${l}.json`).sort())
})

const english = catalogue("en")
for (const locale of LOCALES) {
  test(`${locale}: every string is translated, with the source's placeholders`, () => {
    const strings = catalogue(locale)
    const keys = (all: Record<string, string>) => Object.keys(all).filter((key) => !key.includes("__")).sort()
    assert.deepEqual(keys(strings), keys(english))
    for (const key of keys(english)) assert.deepEqual(placeholders(strings[key]!), placeholders(english[key]!), key)
  })

  test(`${locale}: every page declares its language, and its links and files exist`, () => {
    for (const page of [...pages, null]) {
      const html = renderPage(locale, page)
      assert.doesNotMatch(html, /\{\{|\{\w+\}|undefined/)
      assert.match(html, locale === "sr" ? /<html lang="sr-Latn" dir="ltr">/
        : new RegExp(`<html lang="${locale}" dir="${["ar", "fa", "he"].includes(locale) ? "rtl" : "ltr"}">`))
      if (page) {
        assert.ok(html.includes(`<link rel="canonical" href="https://todotik.com/${locale}${page}">`))
        assert.equal(html.match(/<link rel="alternate" hreflang=/g)?.length, LOCALES.length + 1)
      }
      for (const [, target] of html.matchAll(/(?:href|src|srcset)="([^"]+)"/g)) {
        if (/^(https:|mailto:)/.test(target!)) continue
        const { pathname, hash, search } = new URL(target!, `https://todotik.com/${locale}${page ?? "/not-found"}`)
        if (pathname.startsWith("/open")) {
          assert.equal(search, `?ui_locales=${locale}`, target)
          continue
        }
        const [, to, path] = /^\/([^/]+)(\/.*)$/.exec(pathname) ?? []
        if (to && isPage(path!)) {
          // Only the list of languages, and a policy's link to its original, lead out of the page's language.
          const original = target === `/en${page}` && ["/privacy", "/terms", "/use-restrictions"].includes(page!)
          if (to !== locale && !original) assert.equal(search, `?locale=${to}`, target)
          if (hash && to === locale) assert.ok(renderPage(locale, path as Page).includes(`id="${hash.slice(1)}"`), target)
        } else if (hash && !target!.startsWith("/")) {
          assert.ok(html.includes(`id="${hash.slice(1)}"`), target)
        } else {
          assert.ok(existsSync(new URL(pathname.slice(1), root)), target)
          assert.ok(FILES.some((file) => pathname.slice(1).startsWith(file)), `${target} is not published`)
        }
      }
    }
  })
}

test("a policy says that it is a translation, except in English", () => {
  for (const page of ["/privacy", "/terms", "/use-restrictions"] as const) {
    assert.ok(renderPage("fi", page).includes(`<a href="/en${page}">`), page)
    assert.ok(!renderPage("en", page).includes(english["legal_translation"]!.split("{")[0]!), page)
  }
})

test("the declaration of compliance is the text that was approved, with its date", () => {
  // The approval is in todotik-billing, apps/verifactu/declarations/index.ts: its hash is of the text before the date is set.
  const text = read(`assets/verifactu/declaration-${DECLARATION}.txt`)
  const undated = text.replace("Fecha: 2 de enero de 2027\n", "Fecha: {FECHA}\n")
  assert.equal(createHash("sha256").update(undated).digest("hex"), "a5081d1f772af788d5b963a92f38624349430892aff8720c9c03d847cefbc227")
  const words = (source: string) => source.replaceAll(/<[^>]+>/g, " ").replaceAll(/(^|\s)- /g, " ").replaceAll(/\s+/g, " ").trim()
  const page = renderPage("fi", "/verifactu")
  assert.equal(words(/<div class="declaration"[^>]*>(.*?)<\/div>/s.exec(page)![1]!), words(text))
  assert.ok(text.includes(`\n${DECLARATION}\n`) && page.includes(`<bdi>${DECLARATION}</bdi>`) && page.includes(`href="/assets/verifactu/declaration-${DECLARATION}.txt"`))
})

test("the files that a style sheet names exist, and every redirect leads to a page", () => {
  for (const file of readdirSync(new URL("assets/", root), { recursive: true, encoding: "utf8" })) {
    if (!file.endsWith(".css")) continue
    for (const [, target] of read(`assets/${file}`).matchAll(/url\(\s*["']?([^"')]+?)["']?\s*\)/g)) {
      if (/^(data:|https:|#)/.test(target!)) continue
      const { pathname } = new URL(target!, `https://todotik.com/assets/${file}`)
      assert.ok(existsSync(new URL(pathname.slice(1), root)), `${file}: ${target}`)
      assert.ok(FILES.some((name) => pathname.slice(1).startsWith(name)), `${file}: ${target} is not published`)
    }
  }
  for (const line of read("_redirects").split("\n")) {
    const [from, to] = line.split(/\s+/)
    if (!from?.startsWith("/")) continue
    const { origin, pathname } = new URL(to ?? "", "https://todotik.com/no-target")
    if (origin !== "https://todotik.com") continue
    const [, locale, page] = /^\/([^/]+)(\/.*)$/.exec(pathname) ?? []
    assert.ok(isPage(pathname) || (LOCALES.some((l) => l === locale) && isPage(page!)), line)
  }
})

test("the layout mirrors for right-to-left languages", () => {
  for (const file of ["assets/landing/landing.css", "assets/legal/legal.css"]) {
    assert.doesNotMatch(read(file), /[\s;{](?:(?:margin|padding|border)-)?(?:left|right)\s*:|(?:text-align|float):\s*(?:left|right)/, file)
  }
  for (const locale of ["ar", "fa", "he"] as const) assert.match(renderPage(locale, "/"), /<html lang="\w+" dir="rtl">/)
})

test("dates, numbers, countries and languages are CLDR's", () => {
  assert.ok(renderPage("de", "/privacy").includes("24. Dezember 2026"))
  assert.ok(renderPage("fr", "/verifactu").includes("À compter du 1er janvier 2027"))
  assert.ok(renderPage("fa", "/privacy").includes("۲. "))
  assert.ok(renderPage("fi", "/").includes("TodoTik, S.L. (Espanja)"))
  for (const name of ["Suomi", "Українська", "العربية"]) assert.ok(renderPage("en", "/").includes(`<bdi>${name}</bdi>`), name)
})

test("every page tells Cloudflare not to put its analytics script into it", () => {
  for (const path of ["/:locale/", "/:locale/:page"]) {
    assert.match(read("_headers"), new RegExp(`^${path}\\n  Cache-Control: public, .*no-transform$`, "m"), path)
  }
  assert.deepEqual([outputPath("fi", "/"), outputPath("fi", "/terms"), outputPath("fi", null)], ["fi/index.html", "fi/terms.html", "fi/not-found.html"])
})

test("every page declares the icons of docs/icon-rendering.md, and they are of the sizes it sets", () => {
  const block = [
    '<meta name="theme-color" content="#4cc4dc">',
    '<link rel="icon" type="image/svg+xml" href="/favicon.svg">',
    '<link rel="icon" href="/favicon.ico" sizes="any">',
    '<link rel="apple-touch-icon" href="/apple-touch-icon.png">',
    '<link rel="manifest" href="/site.webmanifest">',
  ].join("\n  ")
  assert.ok(read("pages/layout.html").includes(block))
  assert.equal(read("favicon.svg"), read("assets/brand/logo.svg"))
  const width = (file: string) => readFileSync(new URL(file, root)).readUInt32BE(16)
  assert.deepEqual(["apple-touch-icon.png", "icon-192.png", "icon-512.png", "assets/landing/share.png"].map(width), [180, 192, 512, 1200])
  for (const { src } of JSON.parse(read("site.webmanifest")).icons) assert.ok(existsSync(new URL(src.slice(1), root)), src)
})
