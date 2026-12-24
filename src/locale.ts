// The visitor's language, by the platform's locale rules: todotik-common
// docs/requirements/ux.md, UX-I18N-RESOLUTION and UX-I18N-URL.

/** The platform's locales, each with its catalogue in locales/. */
export const LOCALES = [
  "ar", "bg", "ca", "cs", "da", "de", "el", "en", "es", "et", "fa", "fi",
  "fr", "he", "hr", "hu", "is", "it", "lt", "lv", "mk", "nb", "nl", "pl",
  "pt-PT", "ro", "ru", "sk", "sl", "sq", "sr", "sv", "tr", "uk",
] as const

export type Locale = (typeof LOCALES)[number]

export const DEFAULT_LOCALE: Locale = "en"

// Codes whose reader is served another code's locale: deprecated subtags, by
// their Preferred-Value in the IANA registry, and members of a macrolanguage.
const SERVED_BY: Record<string, string> = {
  iw: "he", mo: "ro", no: "nb", nn: "nb", prs: "fa", pes: "fa", arb: "ar", ekk: "et", lvs: "lv", als: "sq",
}

const isLocale = (tag: string): tag is Locale => (LOCALES as readonly string[]).includes(tag)

/**
 * The first language range that names a locale decides (RFC 4647 § 3.4): the
 * range itself, cut from its end, then its language in another region
 * (UX-I18N-RESOLUTION-MATCHING).
 */
export function lookupLocale(ranges: readonly string[], excluded: readonly string[] = []): Locale | null {
  const refused = excluded.map((range) => range.toLowerCase())
  const offered = LOCALES.filter((tag) => !refused.some((r) => `${tag.toLowerCase()}-`.startsWith(`${r}-`)))
  for (const range of ranges) {
    const [language = "", ...rest] = range.trim().replaceAll("_", "-").toLowerCase().split("-")
    const subtags = [SERVED_BY[language] ?? language, ...rest]
    for (let n = subtags.length; n > 0; n--) {
      const exact = offered.find((tag) => tag.toLowerCase() === subtags.slice(0, n).join("-"))
      if (exact) return exact
    }
    const related = offered.find((tag) => tag.split("-")[0] === subtags[0])
    if (related) return related
  }
  return null
}

/** The locale an Accept-Language header asks for (RFC 9110 § 12.5.4), or null. */
export function browserLocale(header: string | null): Locale | null {
  const ranges = (header ?? "").split(",").flatMap((part) => {
    const [range = "", ...parameters] = part.split(";").map((s) => s.trim())
    const q = Number(parameters.find((p) => /^q=/i.test(p))?.slice(2) ?? 1)
    return range && q >= 0 && q <= 1 ? [{ range, q }] : []
  })
  return lookupLocale(
    ranges.filter(({ q }) => q > 0).sort((a, b) => b.q - a.q).map(({ range }) => range),
    ranges.filter(({ q }) => q === 0).map(({ range }) => range),
  )
}

/** The platform's preferences cookie: URL-encoded pairs, of which `locale` is the session locale. */
function preferences(cookies: string | null): URLSearchParams {
  const cookie = (cookies ?? "").split(";").find((part) => part.trim().startsWith("pref="))
  return new URLSearchParams(cookie?.trim().slice("pref=".length))
}

/** The locale the visitor has chosen on this site, or null. */
export function chosenLocale(cookies: string | null): Locale | null {
  const tag = preferences(cookies).get("locale")
  return tag ? lookupLocale([tag]) : null
}

/** The Set-Cookie value that keeps a choice for 30 days, on todotik.com alone. */
export function choiceCookie(cookies: string | null, locale: Locale): string {
  const kept = preferences(cookies)
  kept.set("locale", locale)
  return `pref=${kept}; Max-Age=2592000; Path=/; Secure; HttpOnly; SameSite=Lax`
}

/**
 * The locale an address names: the visitor's own choice (`locale`), or a hint
 * of the language they are reading (`ui_locales`, OpenID Connect Core 1.0
 * § 3.1.2.1; `lang` is its older name).  A choice prevails (UX-I18N-URL).
 */
export function addressLocale(params: URLSearchParams): { locale: Locale; chosen: boolean } | null {
  for (const name of ["locale", "ui_locales", "lang"]) {
    const value = params.get(name)
    const locale = value && lookupLocale(name === "locale" ? [value] : value.split(/[\s,]+/))
    if (locale) return { locale, chosen: name === "locale" }
  }
  return null
}

export function withoutLocale(params: URLSearchParams): string {
  const kept = new URLSearchParams(params)
  for (const name of ["locale", "ui_locales", "lang"]) kept.delete(name)
  return kept.size > 0 ? `?${kept}` : ""
}

/** `/fi/privacy` is the page `/privacy` in Finnish; `/privacy` names no locale. */
export function splitPath(pathname: string): { locale: Locale | null; page: string } {
  const [, first = "", rest = ""] = /^\/([^/]+)(\/.*)$/.exec(pathname) ?? []
  return isLocale(first) ? { locale: first, page: rest } : { locale: null, page: pathname }
}
