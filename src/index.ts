// The website's Worker.  Cloudflare serves /assets/ itself, and calls this for
// every other address: a page is a static file too, but www has to lead to
// todotik.com first.
import { regionalSite } from "./open.ts"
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
    if (request.method !== "GET" && request.method !== "HEAD") {
      headers.set("Allow", "GET, HEAD")
      return new Response(null, { status: 405, headers })
    }
    if (url.hostname === "www.todotik.com") {
      headers.set("Cache-Control", "public, max-age=3600")
      headers.set("Location", `https://todotik.com${url.pathname}${url.search}`)
      return new Response(null, { status: 301, headers })
    }
    switch (url.pathname) {
      case "/open":
        headers.set("Location", regionalSite(request.cf?.country as string | undefined))
        return new Response(null, { status: 302, headers })
      case "/health":
        return Response.json({ status: "ok", version: buildVersion(env) }, { headers })
      default: {
        const page = await env.ASSETS.fetch(request)
        if (page.status !== 404) return page
        headers.set("Content-Type", "text/plain; charset=utf-8")
        return new Response("Page not found\n", { status: 404, headers })
      }
    }
  },
}
