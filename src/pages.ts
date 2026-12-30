// The site's pages: each one's address, its template in pages/, and the keys of
// its title and description.  scripts/build.ts makes each in every locale.
export const PAGES = {
  "/": { template: "index", title: "home_title", description: "home_description" },
  "/privacy": { template: "privacy", title: "privacy_title", description: "privacy_description" },
  "/terms": { template: "terms", title: "terms_title", description: "terms_description" },
  "/use-restrictions": { template: "use-restrictions", title: "use_restrictions_title", description: "use_restrictions_description" },
  "/verifactu": { template: "verifactu", title: "verifactu_title", description: "verifactu_description" },
  "/delete": { template: "delete", title: "delete_title", description: "delete_description" },
} as const

export type Page = keyof typeof PAGES

/** Served in place of a page that does not exist; no address of its own. */
export const NOT_FOUND = { template: "not-found", title: "not_found_title", description: "not_found_text" } as const

export const isPage = (path: string): path is Page => Object.hasOwn(PAGES, path)
