# todotik-web — Claude Code Context

Public company website, served by a Cloudflare Worker.
Org-level standards and full project context: `TodoTik/todotik-ops` → `CLAUDE.md`.

---

## Purpose

Static website for todotik.com: the global brand landing page, from which "Open TodoTik" leads to the visitor's region.
A release tag deploys it; a merge to `main` does not: [`docs/deployment.md`](docs/deployment.md).

---

## Key Files

```
index.html         # Landing page
*.html             # The other pages: the policies, and how to delete an account
assets/landing/    # Its stylesheet, which every page uses, and pictures
assets/legal/      # The stylesheet of the legal pages
assets/mascot/     # Totodo
src/               # The Worker: /open, which redirects to the visitor's regional site, and /health
.assetsignore      # Which files are published
```

---

## Stack

- **Hosting:** one global Cloudflare Worker with static files (`wrangler.toml`)
- **Assets:** Large/binary assets served from `todotik-public` R2 bucket
- **DNS:** todotik.com — currently in AWS Route53 (legacy); migration to Cloudflare DNS planned when retiring AWS stack
- **Build step:** None for the pages (static HTML and CSS). `npm run lint` and `npm test` check the Worker

---

## Design Language

The corporate website uses the **institutional surface** design language
defined in `todotik-app` §7.7.  This is the quiet, text-dense, trust-signalling
counterpart to the card-based product UI.

Full specification: [`docs/design-language.md`](docs/design-language.md)

Key principles: quiet frame (single-column prose), legal prose style,
restrained brand identity, no animation.  Same Inter font, same Tailwind
base, same 24 locales and RTL support as the product app.

## Sister Repos

| Repo | Relationship |
|------|-------------|
| `TodoTik/todotik-app` | Product app — card-based UX; §7.7 defines the platform design language including the institutional surface that this site implements |
| `TodoTik/todotik-identity` | Identity & trust service — I-9 (i18n, RTL, autofill), I-9.4 (institutional pages in auth context), I-10 (UX card catalogue) |
| `TodoTik/todotik-ops` | Infrastructure, deployment, operational context |

## Conventions

- Keep `main` always deployable — a release takes everything merged
- Static assets (images, PDFs, logos) that are large or reused across contexts → `todotik-public` R2, not this repo
- If a framework is added (e.g. Astro, Next.js), update this CLAUDE.md with build/dev instructions

## Vendored Assets & Browser Caching

If this repo ever serves vendored JavaScript bundles with long-lived
`Cache-Control` headers (as `todotik-identity` does for the Scalar API
reference), be aware that browser HTTP caching will hide changes after
copying a new bundle.  Bypass via hard refresh, DevTools "Disable cache",
or incognito window.  See `todotik-identity/CLAUDE.md` § "Vendored Scalar
Bundle" for the reference workflow.
