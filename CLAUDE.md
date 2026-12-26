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
pages/             # Templates: the layout, the landing page, the policies, and how to delete an account
locales/           # Every word of the site, a file for each language; English is the source
scripts/build.ts   # Makes every page in every language, in dist/
assets/landing/    # Its stylesheet, which every page uses, and pictures
assets/legal/      # The stylesheet of the legal pages
assets/mascot/     # Totodo
src/               # The Worker: the visitor's language, /open, which redirects to their regional site, and /health
```

---

## Stack

- **Hosting:** one global Cloudflare Worker with static files (`wrangler.toml`)
- **Assets:** Large/binary assets served from `todotik-public` R2 bucket
- **DNS:** todotik.com is at Cloudflare; its records are in `todotik-infra`, `terraform/todotik-com.tf`
- **Build step:** `npm run build`, which `npm run dev` and a deployment run themselves. `npm run lint` and `npm test` check the Worker and the pages
- **Languages:** [`docs/localisation.md`](docs/localisation.md). Never write text into a template; link to the app through `/open`

---

## Pipelines and tests

Read `todotik-ops/docs/deployment-pipeline.md` § Change-scoped checks before you
change a workflow or how tests are selected, and before you mark a pull request
ready.

- **Finish first, then mark it ready.**  Keep a pull request a draft while you
  work on it, and run the tests your change reaches on the workstation
  (`TEST-LOCAL`).  Every push to a ready pull request runs its checks again.
  If more work turns up, return it to draft first.
- **The whole suite runs for a change** to the site: it takes seconds.  If it
  becomes slow, select the tests that the change reaches (`TEST-SELECT`).
- **Test locally instead of in CI** (`CI-LIGHT-ONLY`).  A test that passed
  locally is not run again in CI for the same content: its test report is the
  evidence.  Add a test to CI only where a local report cannot serve.
- **Attach the test report** (`QA-LOCAL-REPORT`).  Before you mark the pull
  request ready, run the tests your change reaches and attach their report, so
  that the check before the merge can verify that they passed:
  `todotik-ops/scripts/local_checks.py run --ready` does all of it.  When you are
  authorized to merge, use `local_checks.py merge <number>`, not `gh pr merge`.
- **A pull request from a fork** is checked by CI.  Read its code before you run
  any of it on the workstation.
- **Keep CI fast and cheap** (`QA-CI-LIMIT`).  A test job has 1 minute for its
  setup and 6 minutes for its tests, 7 in all.  If your run goes over, your work
  is not done: make the tests or the setup efficient, or move the slowest tests
  to local runs, and push the result.  Until then, add no test to that pipeline.
- **List a new workflow** that checks pull requests in
  `return-to-draft.yml`.
- **Add no schedule.**  Scheduled work is a job of todotik-ops' dispatcher, and
  needs the operator's approval (`SCHED-APPROVAL`).

---

## Design Language

The corporate website uses the **institutional surface** design language
defined in `todotik-app` §7.7.  This is the quiet, text-dense, trust-signalling
counterpart to the card-based product UI.

Full specification: [`docs/design-language.md`](docs/design-language.md)

Key principles: quiet frame (single-column prose), legal prose style,
restrained brand identity, no animation.  Same Inter font, same Tailwind
base, same locales and RTL support as the product app.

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
