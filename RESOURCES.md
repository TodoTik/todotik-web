# todotik-web — resource model

What the website's Worker, `todotik-web`, consumes. `docs/deployment.md`
describes how it works. MB = 10⁶ B.

**Prices** as read on Cloudflare's pages on 2026-12-24, 02:30 UTC; the sources
are at the end.

## Parameters

| Symbol | Meaning | Startup | Growth | Web scale |
|---|---|---|---|---|
| *N* | Production users of the platform | 10³ | 10⁶ | 3×10⁸ |
| *v* | Page views a month. No measurement exists: assumed one a user | 10³ | 10⁶ | 3×10⁸ |
| *r* | Requests that run the Worker's code a month: every page view, `/open`, assumed for half the views, and as many again for addresses that do not exist | 2×10³ | 2×10⁶ | 6×10⁸ |

The same in every case: a view loads the page and at most 0.39 MB of files, and
a request that runs the code takes at most 1 ms of processor time (assumed; the
code reads a few headers, to find the language and the country).

## Production

| Resource | Model | Startup | Growth | Web scale |
|---|---|---|---|---|
| Static file requests | free, without limit | $0 | $0 | $0 |
| Static file storage: 224 files, 3.5 MB: 6 pages in each of 34 languages, and 20 other files | free | $0 | $0 | $0 |
| Traffic out: 0.39 MB × *v* | free | 390 MB | 390 GB | 117 TB |
| Worker requests | *r* × $0.30 per million | < $0.01 | $0.60 | $180 |
| Processor time | *r* × 1 ms × $0.02 per million ms | < $0.01 | $0.04 | $12 |
| **A month** | | **< $0.01** | **$0.64** | **$192** |

The costs leave out the account's included allowance, 10 million requests and
30 million ms a month, because the platform's other Workers share it.

**Limits.** 100,000 files a version and 25 MiB a file; the site has 224
files, the largest 0.22 MB. Files grow with pages × languages, not with use.

## Non-production

None: the site has no other deployment.

## Release artifacts

- **Distribution packages:** none. A release is a tag in this repository.
- **Builds:** GitHub Actions on standard runners, free for a public
  repository. Logs end with GitHub's retention period. No artifacts are kept.

## Termination

The site stores nothing about its visitors and keeps no request logs, so no
store grows with use. A visitor's choice of language is kept in their own
browser, for 30 days. A deployment replaces the files of the one before it.

## Sources

- https://developers.cloudflare.com/workers/platform/pricing/
- https://developers.cloudflare.com/workers/static-assets/billing-and-limitations/
- https://developers.cloudflare.com/workers/platform/limits/
- https://docs.github.com/en/billing/concepts/product-billing/github-actions
