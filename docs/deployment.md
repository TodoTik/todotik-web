# Deployment guide

The website is one Cloudflare Worker with the site's static files. It is one
global site: it holds no user data, and has no regional copies.

- **Worker:** `todotik-web`.
- **Address:** `todotik.com`, once the domain has moved (below).
- **Deploys:** a release tag, `todotik-web-<version>`. A merge to `main` deploys
  nothing.

`.github/workflows/deploy.yml` deploys it, after the type check and the tests.
Run by hand from a release tag, it deploys that release again: this is how an
earlier version is restored.

## What is published

Cloudflare serves the files `.assetsignore` names: the pages, which are the
`.html` files at the repository root, `assets/`, `favicon.ico` and
`.well-known/`, with the headers in `_headers`. `privacy.html` answers at
`/privacy`. Nothing else in the repository is published, and a new folder must
be added to `.assetsignore`. `_redirects` keeps the address `/abuse` of the
earlier website, which now leads to `/use-restrictions`.

`.well-known/security.txt` has an expiry date, which must be moved on before it
passes.

The Worker's code, `src/`, answers only addresses that no file has:

- `/open` redirects to the visitor's regional site, by country.
- `/health` reports the running version, as the `X-Build-Version` header does
  on every answer from the code.
- Any other address is not found.

The Worker keeps no request logs, because they would hold visitors' addresses
and countries.

## The policies

The Privacy Policy, the Terms of Service and the Use Restrictions Policy are
issued by TodoTik, S.L., not by this website. Their wording is changed by the
company first, and copied here after. The page and its source must say the same:

| Page | Text |
|---|---|
| `/privacy` | `policies/privacy.md` of `todotik-common` |
| `/terms`, `/use-restrictions` | The earlier website's, dated 1 January 2024 |

`/delete` is this website's own. Accounts are deleted by staff on request, so it
says how to ask.

## What it needs

- **GitHub:** the Actions secrets `CLOUDFLARE_API_TOKEN` and
  `CLOUDFLARE_ACCOUNT_ID`.
- **DNS:** the `todotik.com` zone at Cloudflare. Until then the Worker has no
  route, so a release deploys but no address leads to it.

## Check a deployment

```bash
curl -s https://todotik.com/health
```

```bash
curl -sI https://todotik.com/open
```

The first gives the version deployed; the second a `302` to `todotik.eu` or
`todotik.net`.

## Moving the domain

`todotik.com` still leads to the earlier website. Before it leads here:

1. `/privacy`, `/terms`, `/abuse`, `/delete` and `/.well-known/security.txt`
   answer at the same addresses on this site. Other services and published
   documents link to them.
2. The `todotik.com` zone at Cloudflare holds every DNS record the domain has
   today, compared one by one. Mail depends on them.
3. `wrangler.toml` has a route for `todotik.com`, that route is released, and
   `www.todotik.com` redirects to it.

The earlier website's consulting page, `/consulting`, is retired: it is not
carried over, and its address is not found here.

The earlier website stays in place until the new one is seen to work, so that
the change can be undone.

## On your own machine

```bash
npm ci
```

```bash
npm run dev
```
