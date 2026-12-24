# Localisation

The website is in every language of the platform: the locales of
`todotik-common` `UX-I18N-LOCALES`, listed in `src/locale.ts`.

## Text

- `locales/todotik_web_<locale>.json` holds every word of the site. English is
  the source. The format is `todotik-ops` ADR 0007's, and the translations
  follow its glossary.
- `pages/` holds the templates: `layout.html`, and one for each page of
  `src/pages.ts`.
- `npm run build` (`scripts/build.ts`) makes every page in every locale, in
  `dist/`. It stops at a string that is missing, or whose placeholders differ.

In a template, `{{key}}` is a string of the catalogue. An argument fills the
string's placeholder of the same name:

| Argument | Fills |
|---|---|
| `terms="/terms"` | `{terms_start}` and `{terms_end}`, which enclose a link's words |
| `date="date:2026-12-24"` | `{date}`, a date |
| `section="number:4"` | `{section}`, a number |
| `tik='<i>Tik</i>'` | `{tik}`, markup |

`{{@region code="ES"}}` is a country's name, and `{{@number value="2"}}` a
number. These, dates, the languages' own names and the direction of the text
come from the Unicode CLDR, through `Intl`: they are never in a catalogue.
Serbian is written in Latin script, so its pages are marked `sr-Latn`.

Arabic, Hebrew and Persian run from right to left. The stylesheets use logical
properties alone, such as `margin-inline-start`, so the layout mirrors by itself.
In a template, put `<bdi dir="ltr">` around text that keeps its own direction,
such as a postal address.

A link to another page of the site, or to `/open`, is written without a
language, and the build adds the page's own.

To add a locale, add it to `src/locale.ts` with its catalogue.

## Addresses

| Address | Language |
|---|---|
| `/fi/privacy` | Always Finnish |
| `/privacy` | The visitor's: the one they chose, or else their browser's, or else English |

Search engines find each language at its own address, and each page names the
others. Documents and other services link to the address without a language.

## The visitor's choice

The list of languages in the header is links, without a script. A link carries
the choice as `locale`, as `todotik-common` `UX-I18N-URL` sets out: the Worker
keeps it, and leads to the address without it. It is kept for 30 days in the
platform's `pref` cookie, on `todotik.com` alone. The site sets no other cookie,
and none before a visitor chooses a language.

A link from elsewhere may hint at a language, as `ui_locales`. The hint leads to
the page in that language. It is not kept, and gives way to a choice.

## Into the app

"Open TodoTik" leads through `/open`, which passes the language on to the
regional site:

| The visitor | `/open` adds |
|---|---|
| Chose a language here | `locale=<language>`: the regional site takes it as their choice |
| Reads a page in another language than their browser's | `ui_locales=<language>`: a hint, which gives way to a choice made there |
| Reads in their browser's language | Nothing: the regional site finds it, after the one set in their account |

`/open/eu` and `/open/net` lead to one region, and may name a page there, such
as `/open/eu/pricing`. Use them for every link to the app, so that the language
goes along.
