# Deployment guide

The website is one Cloudflare Worker with the site's static files. It is one
global site: it holds no user data, and has no regional copies.

- **Worker:** `todotik-web`.
- **Address:** `todotik.com`. `www.todotik.com` leads to it.
- **Deploys:** a release tag, `todotik-web-<version>`. A merge to `main` deploys
  nothing.

`.github/workflows/deploy.yml` deploys it, after the type check and the tests.
Run by hand from a release tag, it deploys that release again: this is how an
earlier version is restored.

## What is published

Cloudflare serves the files in `dist/`, with the headers in `_headers`.
`scripts/build.ts` makes them, and Wrangler runs it before it deploys: every page
in every language ([localisation.md](localisation.md)), and the files its `FILES`
names. Nothing else in the repository is published, and a new folder must be
added to `FILES`. `_redirects` keeps the address `/abuse` of the earlier website,
which now leads to `/use-restrictions`.

`_headers` marks each page `no-transform`, because Cloudflare otherwise puts its
analytics script into it.

`.well-known/security.txt` has an expiry date, which must be moved on before it
passes.

Cloudflare serves `/assets/` and the icons without running any code. The Worker's code, `src/`,
runs for every other address:

- `www.todotik.com` leads to the same address at `todotik.com`.
- `/open` redirects to the visitor's regional site, by country, in the language
  they have been using. `/open/eu` and `/open/net` name the region.
- `/health` reports the running version, as the `X-Build-Version` header does
  on every answer from the code.
- A page is served in the visitor's language, and any other published file as it
  is. Any other address is not found.

The Worker keeps no request logs, because they would hold visitors' addresses
and countries.

## The policies

The Privacy Policy, the Terms of Service and the Use Restrictions Policy are
issued by TodoTik, S.L., not by this website. Their wording is changed by the
company first, and copied here after. The page and its source must say the same:

| Page | Text |
|---|---|
| `/privacy` | `policies/privacy.md` of `todotik-common` |
| `/terms` | The earlier website's, with where data is kept restated on 24 December 2026 |
| `/use-restrictions` | The earlier website's, dated 1 January 2024 |

That text is the English one, in `locales/todotik_web_en.json`. A policy in any
other language is a translation, and says so, with a link to the English. When
the wording changes, change every language with it, and the date in the page's
template.

`/verifactu` is this website's own, with two documents of the company:

- **The declaration of compliance**, `assets/verifactu/declaration-<version>.txt`, is the
  text of that version of TodoTik VeriFactu as it was approved, with its date
  (`todotik-billing`, `apps/verifactu/declarations/`). It stays in Spanish. A test holds
  it to the approved text. When a new version goes live, replace the file with that
  version's, and the date and hash in the test. The page takes the version from the
  file's name, so no cache holds the earlier text. Only the current declaration is
  published: `todotik-billing` keeps every version's, and the software shows them.
- **The example invoice** comes from the test mode of `todotik.dev`. The page links to
  its record on the tax agency's test site (`EXAMPLE` in `scripts/build.ts`). If the
  agency clears that record, the link finds nothing.

`/delete` is this website's own. Accounts are deleted by staff on request, so it
says how to ask.

## What it needs

- **GitHub:** the Actions secrets `CLOUDFLARE_API_TOKEN` and
  `CLOUDFLARE_ACCOUNT_ID`.
- **DNS:** the proxied records of `todotik.com` and `www.todotik.com`, in
  `todotik-infra` (`terraform/todotik-com.tf`). The Worker's routes are in
  `wrangler.toml`.

## Check a deployment

```bash
curl -s https://todotik.com/health
```

```bash
curl -sI https://todotik.com/open
```

The first gives the version deployed; the second a `302` to `todotik.eu` or
`todotik.net`.

```bash
curl -sI 'https://todotik.com/open?locale=fi'
```

This one leads to an address that ends in `?locale=fi`.

## The earlier website

The earlier website and its application, at Amazon, served `todotik.com` until
December 2026. `todotik-infra` `docs/todotik-com-dns-move.md` says how the
domain moved, and how to go back.

Other services and published documents link to `/privacy`, `/terms`, `/abuse`,
`/delete` and `/.well-known/security.txt`, so these addresses are kept. The
earlier website's consulting page, `/consulting`, is retired: its address is not
found here.

## On your own machine

```bash
npm ci
```

```bash
npm run dev
```
