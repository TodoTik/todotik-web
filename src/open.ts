// "Open TodoTik": sends the visitor to their regional site by the country the
// edge network reports for the request.  Nothing about the visitor is stored.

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
  return country !== undefined && EEA.has(country) ? "https://todotik.eu/" : "https://todotik.net/"
}
