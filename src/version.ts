// The build version, as `/health` and `X-Build-Version` report it: the
// manifest's own version on a clean build of a release, and
// `<semver>-<commit-ts>-g<commit>[-dirty-<build-ts>]` on any other.
// scripts/deploy.mjs passes the two variables, only for the latter.
import manifest from "../package.json" with { type: "json" }

export interface BuildEnv {
  BUILD_COMMIT?: string
  BUILD_DIRTY?: string
}

export function buildVersion(env: BuildEnv, version: string = manifest.version): string {
  const semver = version.replace(/[-+].*$/, "")
  if (env.BUILD_COMMIT) return `${semver}-${env.BUILD_COMMIT}${env.BUILD_DIRTY ? `-dirty-${env.BUILD_DIRTY}` : ""}`
  return semver === version ? semver : `${semver}-dev`
}
