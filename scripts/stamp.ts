/**
 * Stamp the app's release info from package.blood and CHANGELOG.md.
 *
 *   bun scripts/stamp.ts          write src/app/release_info.blood
 *   bun scripts/stamp.ts --check  fail if the committed file is out of date
 */

import { readFileSync, writeFileSync } from "node:fs"
import { join } from "node:path"
import { parseArgs } from "node:util"

export const RELEASE_INFO_PATH = "src/app/release_info.blood"

/** The package's own version field in `package.blood`, which is the released version. */
const VERSION_FIELD = /^( {4}version: ")([^"]*)(")$/gm

const VERSION_PATTERN = /^(0|[1-9]\d*)\.(0|[1-9]\d*)\.(0|[1-9]\d*)$/

export interface ReleaseInputs {
    version: string
    changelog: string
}

/**
 * Wrap `value` in a Blood raw string. Raw strings do not interpolate `$name` or `${expr}` and
 * do not process escapes, so only the closing `"` + hashes sequence needs a longer delimiter.
 */
export function bloodRawString(value: string): string {
    let longest = 0
    for (const match of value.matchAll(/"(#*)/g)) {
        longest = Math.max(longest, match[1]!.length)
    }
    const delimiter = "#".repeat(longest + 1)
    return `r${delimiter}"${value}"${delimiter}`
}

export function renderReleaseInfo(version: string, changelog: string): string {
    if (!VERSION_PATTERN.test(version)) {
        throw new Error(`Expected a stable x.y.z version, got ${JSON.stringify(version)}`)
    }
    return [
        "/// What this build is: its version and the changelog it shipped with. `scripts/stamp.ts`",
        "/// writes this file from `package.blood` and `CHANGELOG.md`; do not edit it by hand.",
        "namespace kajji",
        "",
        `pub const release_version: str = "${version}"`,
        "",
        "/// The full text of `CHANGELOG.md` at build time.",
        "pub fn release_changelog() -> str {",
        `    ${bloodRawString(changelog)}`,
        "}",
        "",
    ].join("\n")
}

export function packageVersion(source: string): string {
    const fields = [...source.matchAll(VERSION_FIELD)]
    if (fields.length !== 1) throw new Error("package.blood must have exactly one version field")
    return fields[0]![2]!
}

export function setPackageVersion(source: string, version: string): string {
    packageVersion(source)
    return source.replace(VERSION_FIELD, (_, start, _old, end) => `${start}${version}${end}`)
}

export function readVersion(root = "."): string {
    return packageVersion(readFileSync(join(root, "package.blood"), "utf-8"))
}

export function readReleaseInputs(root = "."): ReleaseInputs {
    return {
        version: readVersion(root),
        changelog: readFileSync(join(root, "CHANGELOG.md"), "utf-8"),
    }
}

export function expectedReleaseInfo(root = "."): { version: string; contents: string } {
    const { version, changelog } = readReleaseInputs(root)
    return { version, contents: renderReleaseInfo(version, changelog) }
}

function readCurrent(path: string): string | null {
    try {
        return readFileSync(path, "utf-8")
    } catch (error) {
        if ((error as NodeJS.ErrnoException).code === "ENOENT") return null
        throw error
    }
}

if (import.meta.main) {
    const { values } = parseArgs({
        args: process.argv.slice(2),
        options: { check: { type: "boolean", default: false } },
    })
    try {
        const { version, contents } = expectedReleaseInfo()
        const current = readCurrent(RELEASE_INFO_PATH)
        if (values.check) {
            if (current !== contents) {
                console.error(
                    current === null
                        ? `${RELEASE_INFO_PATH} is missing. Run \`bun scripts/stamp.ts\` to generate it.`
                        : `${RELEASE_INFO_PATH} is out of date. Run \`bun scripts/stamp.ts\` to update it.`,
                )
                process.exit(1)
            }
        } else {
            if (current !== contents) writeFileSync(RELEASE_INFO_PATH, contents)
            console.log(`Stamped ${RELEASE_INFO_PATH} for v${version}`)
        }
    } catch (error) {
        console.error(error instanceof Error ? error.message : String(error))
        process.exit(1)
    }
}
