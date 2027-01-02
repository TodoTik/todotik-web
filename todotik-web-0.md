# Changelog: `todotik-web` v0

## [0.3.1] - 2027-01-02

### Changed

- The VERI*FACTU page shows the declaration of compliance of TodoTik VeriFactu
  1.0.1, in place of that of 1.0.0, which is no longer published here.
- Deployment: Release tag `todotik-web-0.3.1`. No other configuration changes.

Release: todotik-web-0.3.1

## [0.3.0] - 2026-12-30

### Added

- A page on TodoTik's invoices and Spain's VERI*FACTU, `/verifactu`, in every
  language, linked from the footer: how to check an invoice at the tax agency,
  an example, what the agency receives, and the declaration of compliance of
  TodoTik VeriFactu 1.0.0 in its Spanish original.

### Changed

- The footer names TodoTik, S.L. alone.
- French dates write the first of a month as "1er".
- Deployment: Release tag `todotik-web-0.3.0`. No other configuration changes.

Release: todotik-web-0.3.0

## [0.2.5] - 2026-12-24

### Changed

- The Terms of Service say where data is kept: in the European Union for
  `todotik.eu`, with calls carried through the data center nearest to each
  participant, and in any country for `todotik.net`, in line with the policies.
  They said that all customer data is processed in the European Union alone,
  which the Privacy Policy contradicted. The Terms are dated 24 December 2026.
- Deployment: Release tag `todotik-web-0.2.5`. No other configuration changes.

Release: todotik-web-0.2.5

## [0.2.4] - 2026-12-24

### Changed

- Deployment: Release tag `todotik-web-0.2.4`. No other configuration changes.

### Fixed

- The English Terms of Service say "Your content must comply", where they said
  "You content". The translations had the right meaning already.
- The Hungarian Privacy Policy names a personal identifier in general, not
  Hungary's own identification number.

Release: todotik-web-0.2.4

## [0.2.3] - 2026-12-24

### Changed

- The Finnish landing page says *tikata* for ticking a matter off.
- Deployment: Release tag `todotik-web-0.2.3`. No other configuration changes.

Release: todotik-web-0.2.3

## [0.2.2] - 2026-12-24

### Changed

- The Finnish landing page's lead sentence is reworded.
- Deployment: Release tag `todotik-web-0.2.2`. No other configuration changes.

### Fixed

- The name TodoTik has its right Finnish partitive, "TodoTikkiä".

Release: todotik-web-0.2.2

## [0.2.1] - 2026-12-24

### Changed

- Deployment: Release tag `todotik-web-0.2.1`. No other configuration changes.

### Fixed

- The Finnish landing page's lead sentence reads naturally, and the name TodoTik
  takes the right vowels in its Finnish endings.

Release: todotik-web-0.2.1

## [0.2.0] - 2026-12-24

### Added

- The site in the platform's 34 languages, each page at an address of its own,
  such as `/fi/privacy`. The addresses without a language stay, and answer in
  the visitor's own. Arabic, Hebrew and Persian read from right to left.
- A working list of languages, which needs no script. A choice is kept for 30
  days in the cookie `pref`, which is set only when a visitor makes one.
- `/open` takes the visitor's language into the app: a choice as `locale`, and
  the language of the page they were reading as the hint `ui_locales`.
- `/open/eu` and `/open/net`, which name the region.
- A page in the visitor's language for an address that is not found.

### Changed

- Dates, numbers and country names follow each language's own conventions
  (CLDR). The policies' dates are written so in English too; their wording is
  unchanged. A policy in another language says that it is a translation, and
  links to the English.
- The menu folds behind its button below 900 pixels of width, so that it stays
  on one line in every language.
- Deployment: Release tag `todotik-web-0.2.0`. No other configuration changes.

Release: todotik-web-0.2.0

## [0.1.1] - 2026-12-24

### Changed

- Deployment: Release tag `todotik-web-0.1.1`. No other configuration changes.

### Fixed

- Cloudflare no longer puts its analytics script into the pages. The Content
  Security Policy blocked it already, so it never ran.

Release: todotik-web-0.1.1

## [0.1.0] - 2026-12-24

### Added

- The brand landing page, with Totodo.
- The Privacy Policy, the Terms of Service and the Use Restrictions Policy, with
  the wording of the earlier website, at `/privacy`, `/terms` and
  `/use-restrictions`. `/abuse` leads to the last.
- `/delete`, which says how to have an account deleted.
- Icons for browsers, iOS and Android, a web manifest, and a preview picture for
  shared links.
- `/.well-known/security.txt`.
- `/open`, which sends visitors in the EU and the EEA to `todotik.eu` and all
  others to `todotik.net`.
- `/health`, which reports the running version.
- Deployment: The new Worker `todotik-web`, deployed by
  `.github/workflows/deploy.yml` from its release tag, on the routes
  `todotik.com/*` and `www.todotik.com/*`. They carry traffic once the two
  records are proxied in todotik-infra.
- `www.todotik.com`, which leads to `todotik.com`.

Release: todotik-web-0.1.0

[Unreleased]: https://github.com/TodoTik/todotik-web/compare/todotik-web-0.3.1...HEAD
[0.3.1]: https://github.com/TodoTik/todotik-web/compare/todotik-web-0.3.0...todotik-web-0.3.1
[0.3.0]: https://github.com/TodoTik/todotik-web/compare/todotik-web-0.2.5...todotik-web-0.3.0
[0.2.5]: https://github.com/TodoTik/todotik-web/compare/todotik-web-0.2.4...todotik-web-0.2.5
[0.2.4]: https://github.com/TodoTik/todotik-web/compare/todotik-web-0.2.3...todotik-web-0.2.4
[0.2.3]: https://github.com/TodoTik/todotik-web/compare/todotik-web-0.2.2...todotik-web-0.2.3
[0.2.2]: https://github.com/TodoTik/todotik-web/compare/todotik-web-0.2.1...todotik-web-0.2.2
[0.2.1]: https://github.com/TodoTik/todotik-web/compare/todotik-web-0.2.0...todotik-web-0.2.1
[0.2.0]: https://github.com/TodoTik/todotik-web/compare/todotik-web-0.1.1...todotik-web-0.2.0
[0.1.1]: https://github.com/TodoTik/todotik-web/compare/todotik-web-0.1.0...todotik-web-0.1.1
[0.1.0]: https://github.com/TodoTik/todotik-web/releases/tag/todotik-web-0.1.0
