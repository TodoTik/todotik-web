# Changelog: `todotik-web` v0

## 0.1.0-0 [Unreleased]

### Added

- The brand landing page, with Totodo.
- The Privacy Policy, the Terms of Service and the Use Restrictions Policy, with
  the wording of the earlier website, at `/privacy`, `/terms` and
  `/use-restrictions`. `/abuse` leads to the last.
- `/delete`, which says how to have an account deleted.
- `/.well-known/security.txt`.
- `/open`, which sends visitors in the EU and the EEA to `todotik.eu` and all
  others to `todotik.net`.
- `/health`, which reports the running version.
- Deployment: The new Worker `todotik-web`, deployed by
  `.github/workflows/deploy.yml` from its release tag. It has no route yet, so
  no address leads to it (`docs/deployment.md` § Moving the domain).

Release: todotik-web-0.1.0

[Unreleased]: https://github.com/TodoTik/todotik-web/commits/main
