import assert from "node:assert/strict"
import { test } from "node:test"
import { browserLocale, choiceCookie, chosenLocale, lookupLocale } from "../src/locale.ts"

// The cases todotik-common's UX-I18N-RESOLUTION-MATCHING names.
for (const [ranges, expected] of [
  [["sv-FI"], "sv"], [["en-GB", "fi"], "en"], [["pt-BR"], "pt-PT"], [["pt"], "pt-PT"], [["nn"], "nb"], [["no"], "nb"],
  [["iw"], "he"], [["fi_FI"], "fi"], [["sr-Cyrl-RS"], "sr"], [["zh", "ja"], null], [["*"], null], [[""], null],
] as const) {
  test(`${ranges.join(", ") || "nothing"} is ${expected}`, () => assert.equal(lookupLocale(ranges), expected))
}

test("a browser's languages are taken by weight, and a refused one never", () => {
  assert.equal(browserLocale("en;q=0.5, fi"), "fi")
  assert.equal(browserLocale("de-AT;q=0.8, de;q=0, sv;q=0.1"), "sv")
  assert.equal(browserLocale("ja, *;q=0.5"), null)
  assert.equal(browserLocale("fi;q=x, sv"), "sv")
  assert.equal(browserLocale(null), null)
})

test("a choice is kept in the platform's preferences cookie, beside its other pairs", () => {
  assert.equal(chosenLocale("a=1; pref=theme=dark&locale=fi"), "fi")
  assert.equal(chosenLocale("pref=locale=xx"), null)
  assert.equal(chosenLocale(null), null)
  assert.match(choiceCookie("pref=theme=dark&locale=fi", "sv"), /^pref=theme=dark&locale=sv; .*Secure; HttpOnly; SameSite=Lax$/)
})
