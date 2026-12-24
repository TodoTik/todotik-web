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

export function onRequestGet({ request }) {
  const location = EEA.has(request.cf?.country) ? "https://todotik.eu/" : "https://todotik.net/"
  return new Response(null, { status: 302, headers: { Location: location, "Cache-Control": "no-store" } })
}
