# todotik-web

TodoTik's public website, `todotik.com`: static pages in every language of
the platform and a small redirect, served by one Cloudflare Worker.

- Install, from the shared pnpm store:
  `direnv exec ~/workspace/todotik-ops node ~/workspace/todotik-ops/scripts/install-local.mjs "$PWD"`
- Run it: `npm run dev`
- Check it: `npm run lint` and `npm test`
- Deploy it: [docs/deployment.md](docs/deployment.md)
- Languages: [docs/localisation.md](docs/localisation.md)
- Design: [docs/design-language.md](docs/design-language.md)
- Brand assets: [assets/brand](assets/brand/README.md)
