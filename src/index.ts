// The website's Worker.  Cloudflare serves the static files itself, and calls
// this only for an address that no file has.
import { regionalSite } from "./open.ts"
import { buildVersion, type BuildEnv } from "./version.ts"

export default {
  fetch(request: Request, env: BuildEnv): Response {
    const headers = new Headers({
      "Cache-Control": "no-store",
      "X-Build-Version": buildVersion(env),
      "X-Content-Type-Options": "nosniff",
    })
    if (request.method !== "GET" && request.method !== "HEAD") {
      headers.set("Allow", "GET, HEAD")
      return new Response(null, { status: 405, headers })
    }
    switch (new URL(request.url).pathname) {
      case "/open":
        headers.set("Location", regionalSite(request.cf?.country as string | undefined))
        return new Response(null, { status: 302, headers })
      case "/health":
        return Response.json({ status: "ok", version: buildVersion(env) }, { headers })
      default:
        headers.set("Content-Type", "text/plain; charset=utf-8")
        return new Response("Page not found\n", { status: 404, headers })
    }
  },
}
