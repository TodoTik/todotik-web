// The website's Worker.  Cloudflare serves /assets/ itself, and calls this for
// every other address: to lead www to todotik.com, to answer /open and /health,
// and to serve each page in the visitor's language.
import {
  addressLocale, browserLocale, choiceCookie, chosenLocale, DEFAULT_LOCALE, splitPath, withoutLocale,
} from "./locale.ts"
import { openAddress } from "./open.ts"
import { isPage } from "./pages.ts"
import { buildVersion, type BuildEnv } from "./version.ts"

export interface Env extends BuildEnv {
  ASSETS: { fetch(request: Request): Promise<Response> }
}

export default {
  async fetch(request: Request, env: Env): Promise<Response> {
    const url = new URL(request.url)
    const headers = new Headers({
      "Cache-Control": "no-store",
      "X-Build-Version": buildVersion(env),
      "X-Content-Type-Options": "nosniff",
    })
    const redirect = (status: number, location: string) => {
      headers.set("Location", location)
      return new Response(null, { status, headers })
    }
    if (request.method !== "GET" && request.method !== "HEAD") {
      headers.set("Allow", "GET, HEAD")
      return new Response(null, { status: 405, headers })
    }
    if (url.hostname === "www.todotik.com") {
      headers.set("Cache-Control", "public, max-age=3600")
      return redirect(301, `https://todotik.com${url.pathname}${url.search}`)
    }
    if (url.pathname === "/health") {
      return Response.json({ status: "ok", version: buildVersion(env) }, { headers })
    }
    const open = openAddress(request, request.cf?.country as string | undefined)
    if (open) return redirect(302, open)

    const { locale, page } = splitPath(url.pathname)
    const cookies = request.headers.get("Cookie")
    const preferred = () =>
      chosenLocale(cookies) ?? browserLocale(request.headers.get("Accept-Language")) ?? DEFAULT_LOCALE
    const file = (path: string) => env.ASSETS.fetch(new Request(new URL(path, url), request))

    if (isPage(page)) {
      // A locale in the address is applied, and leaves the address (UX-I18N-URL).
      const named = addressLocale(url.searchParams)
      if (named) {
        if (named.chosen) headers.set("Set-Cookie", choiceCookie(cookies, named.locale))
        // A choice needs no locale in the path, unless the address had one.  A
        // hint is not stored: the path carries it, where nothing else decides.
        const prefix = named.chosen ? locale && named.locale : (locale ?? (chosenLocale(cookies) ? null : named.locale))
        return redirect(303, `${prefix ? `/${prefix}` : ""}${page}${withoutLocale(url.searchParams)}`)
      }
      if (locale) return file(url.pathname)
      const response = await file(`/${preferred()}${page}`)
      const own = new Response(response.body, response)
      own.headers.set("Cache-Control", "private, max-age=0, must-revalidate, no-transform")
      own.headers.set("Vary", "Accept-Language, Cookie")
      return own
    }
    // `/privacy/` and `/privacy.html` are `/privacy`.
    const plain = page.replace(/(\/index)?(\.html)?\/?$/, "") || "/"
    if (locale === null && isPage(plain)) return redirect(307, `${plain}${url.search}`)

    const response = await file(url.pathname + url.search)
    if (response.status !== 404) return response
    const missing = await file(`/${locale ?? preferred()}/not-found`)
    headers.set("Content-Type", "text/html; charset=utf-8")
    for (const name of ["Content-Security-Policy", "Referrer-Policy"]) {
      const value = missing.headers.get(name)
      if (value) headers.set(name, value)
    }
    return new Response(missing.body, { status: 404, headers })
  },
}
