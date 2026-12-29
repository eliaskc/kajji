import { describe, expect, test } from "bun:test"
import { spawnSync } from "node:child_process"
import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs"
import { tmpdir } from "node:os"
import { join } from "node:path"
import {
    bloodRawString,
    expectedReleaseInfo,
    RELEASE_INFO_PATH,
    renderReleaseInfo,
} from "../../scripts/stamp"

const scriptPath = join(import.meta.dir, "../../scripts/stamp.ts")

const awkwardChangelog = [
    "# Changelog",
    "",
    "## 1.2.3",
    "",
    "### fixed",
    '- quotes: "something" and a raw delimiter "# and even "### inside',
    "- dollars: $name ${x} $$ literal",
    "- backslashes: C:\\Users\\u\\mise\\n and \\n",
    "- unicode: café — 日本語 — 🚀",
    "",
].join("\n")

function makeRepo(): string {
    const dir = mkdtempSync(join(tmpdir(), "kajji-stamp-"))
    mkdirSync(join(dir, "src/app"), { recursive: true })
    writeFileSync(join(dir, "package.json"), '{\n    "name": "kajji",\n    "version": "1.2.3"\n}\n')
    writeFileSync(join(dir, "CHANGELOG.md"), awkwardChangelog)
    return dir
}

function runStamp(dir: string, ...args: string[]) {
    return spawnSync(process.execPath, [scriptPath, ...args], { cwd: dir, encoding: "utf-8" })
}

describe("renderReleaseInfo", () => {
    test("writes the version and the changelog verbatim", () => {
        const output = renderReleaseInfo("1.2.3", awkwardChangelog)
        expect(output).toContain('pub const release_version: str = "1.2.3"')
        expect(output).toContain("pub fn release_changelog() -> str {")
        expect(output).toContain(awkwardChangelog)
        expect(output.endsWith("}\n")).toBe(true)
    })

    test("chooses a raw delimiter that cannot appear in the text", () => {
        expect(bloodRawString("plain")).toBe('r#"plain"#')
        expect(bloodRawString('has "# inside')).toBe('r##"has "# inside"##')
        expect(bloodRawString('has "### inside')).toBe('r####"has "### inside"####')
        const rendered = renderReleaseInfo("1.2.3", awkwardChangelog)
        expect(rendered).toContain('r####"')
        expect(rendered).toContain('"####')
        // Raw strings keep interpolation markers and escapes untouched.
        expect(rendered).toContain("$name ${x} $$ literal")
        expect(rendered).toContain("C:\\Users\\u\\mise\\n and \\n")
    })

    test("rejects invalid versions", () => {
        expect(() => renderReleaseInfo("v1.2.3", "")).toThrow("Expected a stable x.y.z version")
        expect(() => renderReleaseInfo('1.2.3"\n', "")).toThrow("Expected a stable x.y.z version")
    })
})

describe("stamp CLI", () => {
    test("writes release_info.blood from package.json and CHANGELOG.md", () => {
        const dir = makeRepo()
        try {
            const before = expectedReleaseInfo(dir)
            const written = runStamp(dir)
            expect(written.status).toBe(0)
            const stamped = readFileSync(join(dir, RELEASE_INFO_PATH), "utf-8")
            expect(stamped).toBe(before.contents)
            expect(stamped).toContain(awkwardChangelog)

            const checked = runStamp(dir, "--check")
            expect(checked.status).toBe(0)
        } finally {
            rmSync(dir, { recursive: true, force: true })
        }
    })

    test("--check fails without changes when the file is stale or missing", () => {
        const dir = makeRepo()
        try {
            const stale = 'namespace kajji\n\npub const release_version: str = "0.0.0"\n'
            writeFileSync(join(dir, RELEASE_INFO_PATH), stale)
            const checked = runStamp(dir, "--check")
            expect(checked.status).not.toBe(0)
            expect(checked.stderr).toContain("out of date")
            expect(checked.stderr).toContain("bun scripts/stamp.ts")
            expect(readFileSync(join(dir, RELEASE_INFO_PATH), "utf-8")).toBe(stale)

            rmSync(join(dir, RELEASE_INFO_PATH))
            const missing = runStamp(dir, "--check")
            expect(missing.status).not.toBe(0)
            expect(missing.stderr).toContain("missing")
        } finally {
            rmSync(dir, { recursive: true, force: true })
        }
    })
})
