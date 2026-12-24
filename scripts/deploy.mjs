#!/usr/bin/env node
// Deploys the website's Worker: `npm run deploy`.
// Extra arguments go to `wrangler deploy`.
//
// A build that is not a clean release says which commit it is, and when it was
// built if the tree is dirty; a clean release says its version alone.
import { execFileSync } from "node:child_process"
import { readFileSync } from "node:fs"

const git = (...args) => execFileSync("git", args, { encoding: "utf8" }).trim()
const utc = (date) => date.toISOString().replace(/[-:]/g, "").replace(/\.\d+Z$/, "Z")

const { version } = JSON.parse(readFileSync(new URL("../package.json", import.meta.url), "utf8"))
const dirty = git("status", "--porcelain") !== ""
const committed = utc(new Date(Number(git("show", "-s", "--format=%ct", "HEAD")) * 1000))

const vars = []
if (/[-+]/.test(version) || dirty) vars.push("--var", `BUILD_COMMIT:${committed}-g${git("rev-parse", "--short=7", "HEAD")}`)
if (dirty) vars.push("--var", `BUILD_DIRTY:${utc(new Date())}`)

execFileSync("npx", ["wrangler", "deploy", ...vars, ...process.argv.slice(2)], { stdio: "inherit" })
