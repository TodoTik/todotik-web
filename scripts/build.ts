// Builds the site into dist/: every page of src/pages.ts in every locale, from
// the templates in pages/ and the catalogues in locales/, and the files that
// are published as they are.  docs/localisation.md says how templates work.
import { cpSync, mkdirSync, readFileSync, rmSync, writeFileSync } from "node:fs"
import { dirname } from "node:path"
import { DEFAULT_LOCALE, LOCALES, type Locale } from "../src/locale.ts"
import { isPage, NOT_FOUND, PAGES, type Page } from "../src/pages.ts"

const root = new URL("../", import.meta.url)
const read = (path: string) => readFileSync(new URL(path, root), "utf8")

/** What the site publishes besides its pages: nothing but the files named here. */
export const FILES = [
  "_headers", "_redirects", ".well-known", "apple-touch-icon.png", "favicon.ico", "favicon.svg",
  "icon-192.png", "icon-512.png", "site.webmanifest", "assets/landing", "assets/legal", "assets/mascot",
  "assets/brand/logo.svg", "assets/brand/logo-text.svg", "assets/brand/logo-with-text.svg",
]

/** A locale's strings: each a string, or an array joined with spaces (todotik-ops ADR 0007). */
export function catalogue(locale: Locale): Record<string, string> {
  const strings = JSON.parse(read(`locales/todotik_web_${locale}.json`)) as Record<string, string | string[]>
  return Object.fromEntries(
    Object.entries(strings).map(([key, value]) => [
      key,
      [value].flat().reduce((text, part) => text + (/\s$/.test(text) || /^\s/.test(part) ? "" : " ") + part),
    ]),
  )
}

/** The locale as CLDR names it, script included: the platform writes Serbian in Latin script. */
const cldrTag = (locale: Locale) => (locale === "sr" ? "sr-Latn" : locale)

/** The language's own name, capitalised as an entry in a list. */
function languageName(locale: Locale): string {
  const name = new Intl.DisplayNames([cldrTag(locale)], { type: "language" }).of(locale)!
  return name.charAt(0).toLocaleUpperCase(locale) + name.slice(1)
}

const LANGUAGES = LOCALES.map((locale) => ({ locale, name: languageName(locale) }))
  .sort((a, b) => new Intl.Collator(DEFAULT_LOCALE).compare(a.name, b.name))

const escape = (text: string) =>
  text.replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll(">", "&gt;").replaceAll('"', "&quot;")

const templates = new Map<string, string>()
function template(name: string): string {
  if (!templates.has(name)) templates.set(name, read(`pages/${name}.html`).trimEnd())
  return templates.get(name)!
}

export function renderPage(locale: Locale, page: Page | null): string {
  const { template: name, title, description } = page ? PAGES[page] : NOT_FOUND
  const strings = catalogue(locale)
  const tag = cldrTag(locale)
  const text = (key: string) => {
    if (!strings[key]) throw new Error(`todotik_web_${locale}.json has no ${key}`)
    return escape(strings[key])
  }
  const number = (value: string) => new Intl.NumberFormat(tag).format(Number(value))
  const date = (value: string) =>
    new Intl.DateTimeFormat(tag, { dateStyle: "long", timeZone: "UTC" }).format(new Date(value))
  const address = (to: Locale | null) => `https://todotik.com${to ? `/${to}` : ""}${page}`

  const special: Record<string, (args: Record<string, string>) => string> = {
    lang: () => tag,
    dir: () => (new Intl.Locale(tag) as Intl.Locale & { getTextInfo(): { direction: string } }).getTextInfo().direction,
    title: () => (page === "/" ? text(title) : `${text(title)} · TodoTik`),
    description: () => text(description),
    main: () => template(name).replaceAll("\n", "\n  "),
    language: () => languageName(locale),
    languages: () =>
      LANGUAGES.map(({ locale: to, name }) =>
        `<li><a href="/${to}${page ?? "/"}?locale=${to}" lang="${cldrTag(to)}" hreflang="${cldrTag(to)}" rel="nofollow"${to === locale ? ' aria-current="true"' : ""}><bdi>${name}</bdi></a></li>`,
      ).join("\n          "),
    addresses: () =>
      page === null
        ? '<meta name="robots" content="noindex">'
        : [
            `<link rel="canonical" href="${address(locale)}">`,
            `<link rel="alternate" hreflang="x-default" href="${address(null)}">`,
            ...LOCALES.map((to) => `<link rel="alternate" hreflang="${cldrTag(to)}" href="${address(to)}">`),
            `<meta property="og:url" content="${address(locale)}">`,
          ].join("\n  "),
    translation: () =>
      locale === DEFAULT_LOCALE ? "" : `<p>{{legal_translation original="/${DEFAULT_LOCALE}${page}"}}</p>`,
    region: ({ code }) => new Intl.DisplayNames([tag], { type: "region" }).of(code!)!,
    number: ({ value }) => number(value!),
  }

  // `{{key}}` is a string of the catalogue, and `{{@name}}` one of the above.
  // A string's `{placeholder}` takes the argument of its name: markup, a number,
  // a date, or a link's address, whose words `{name_start}` and `{name_end}`
  // enclose.
  const fill = (source: string): string =>
    source.replace(/\{\{(@?)(\w+)((?:\s+\w+=(?:"[^"]*"|'[^']*'))*)\}\}/g, (_, at: string, key: string, list: string) => {
      const args = Object.fromEntries(
        [...list.matchAll(/(\w+)=(?:"([^"]*)"|'([^']*)')/g)].map((m) => [m[1]!, m[2] ?? m[3]!]),
      )
      if (at) {
        if (!special[key]) throw new Error(`pages/${name}.html: no such value: @${key}`)
        return fill(special[key](args))
      }
      let string = text(key)
      for (const [arg, value] of Object.entries(args)) {
        const parts: [string, string][] = value.startsWith("<") ? [[`{${arg}}`, value]]
          : value.startsWith("number:") ? [[`{${arg}}`, number(value.slice(7))]]
          : value.startsWith("date:") ? [[`{${arg}}`, date(value.slice(5))]]
          : [[`{${arg}_start}`, `<a href="${value}">`], [`{${arg}_end}`, "</a>"]]
        for (const [placeholder, markup] of parts) {
          if (string.split(placeholder).length !== 2) throw new Error(`todotik_web_${locale}.json: ${key} needs one ${placeholder}`)
          string = string.replace(placeholder, () => markup)
        }
      }
      const left = /\{\w*\}/.exec(string)
      if (left) throw new Error(`todotik_web_${locale}.json: ${key} has an unknown ${left[0]}`)
      return string
    })

  // Links stay in the page's language: to another page, and out to the app.
  return `${fill(template("layout"))}\n`.replace(/href="(\/[^"#?]*)([^"]*)"/g, (link, path: string, rest: string) =>
    isPage(path) ? `href="/${locale}${path}${rest}"`
    : /^\/open(\/|$)/.test(path) ? `href="${path}?ui_locales=${locale}"`
    : link,
  )
}

/** The path in dist/ of a page, or of the page for an address that does not exist. */
export const outputPath = (locale: Locale, page: Page | null) =>
  `${locale}${page === null ? "/not-found" : page === "/" ? "/index" : page}.html`

export function build(): void {
  const dist = new URL("dist/", root)
  rmSync(dist, { recursive: true, force: true })
  for (const file of FILES) cpSync(new URL(file, root), new URL(file, dist), { recursive: true })
  for (const locale of LOCALES) {
    for (const page of [...(Object.keys(PAGES) as Page[]), null]) {
      const target = new URL(outputPath(locale, page), dist)
      mkdirSync(dirname(target.pathname), { recursive: true })
      writeFileSync(target, renderPage(locale, page))
    }
  }
}

if (import.meta.main) build()
