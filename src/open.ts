// "Open TodoTik": sends the visitor to their regional site by the country the
// edge network reports for the request, in the language they have been using.
// Nothing about the visitor is stored.
import { addressLocale, browserLocale, chosenLocale } from "./locale.ts"

// EU member states, the EU territories with a country code of their own, and
// the other EEA states (Iceland, Liechtenstein, Norway).
const EEA = new Set([
  "AT", "BE", "BG", "HR", "CY", "CZ", "DK", "EE", "FI", "FR", "DE", "GR", "HU", "IE",
  "IT", "LV", "LT", "LU", "MT", "NL", "PL", "PT", "RO", "SK", "SI", "ES", "SE",
  "AX", "GF", "GP", "MF", "MQ", "RE", "YT",
  "IS", "LI", "NO",
])

/** The regional site for a visitor from `country`, an ISO 3166-1 alpha-2 code. */
export function regionalSite(country: string | undefined): string {
  return country !== undefined && EEA.has(country) ? "https://todotik.eu" : "https://todotik.net"
}

/**
 * Where `/open` leads, or null for any other address.  `/open/eu` and
 * `/open/net` name the region, and may name a page there: `/open/eu/pricing`.
 *
 * A language the visitor has chosen goes along as their choice (`locale`), and
 * the language of the page they come from as a hint (`ui_locales`), which gives
 * way to a choice they have made there before.  A page in the browser's own
 * language says nothing new, so it sends no hint: the regional site finds that
 * language itself, after the one set in the visitor's account.
 */
export function openAddress(request: Request, country: string | undefined): string | null {
  const url = new URL(request.url)
  const match = /^\/open(?:\/(eu|net)(\/.*)?)?$/.exec(url.pathname)
  if (!match) return null
  const target = new URL(match[1] ? `https://todotik.${match[1]}` : regionalSite(country))
  if (match[2]) target.pathname = match[2]
  const named = addressLocale(url.searchParams)
  const chosen = named?.chosen ? named.locale : chosenLocale(request.headers.get("Cookie"))
  if (chosen) target.searchParams.set("locale", chosen)
  else if (named && named.locale !== browserLocale(request.headers.get("Accept-Language"))) {
    target.searchParams.set("ui_locales", named.locale)
  }
  return target.href
}
