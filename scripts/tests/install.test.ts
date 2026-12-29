import { afterAll, describe, expect, test } from "bun:test"
import { spawnSync } from "node:child_process"
import { existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs"
import { tmpdir } from "node:os"
import { join } from "node:path"

const installer = join(import.meta.dir, "../../site/public/install.sh")
const sandbox = mkdtempSync(join(tmpdir(), "kajji-install-"))
afterAll(() => rmSync(sandbox, { recursive: true, force: true }))

const fakes = {
    uname: '[ "$1" = "-m" ] && echo x86_64 || echo "$FAKE_OS"',
    sw_vers: 'echo "$FAKE_MACOS"',
    getconf: '[ -n "$FAKE_GLIBC" ] && echo "glibc $FAKE_GLIBC"',
    curl: 'while [ $# -gt 0 ]; do [ "$1" = "-o" ] && : > "$2"; shift; done',
    tar: 'while [ $# -gt 0 ]; do [ "$1" = "-C" ] && echo new > "$2/kajji"; shift; done',
    unzip: 'while [ $# -gt 0 ]; do [ "$1" = "-d" ] && echo new > "$2/kajji"; shift; done',
}
const bin = join(sandbox, "bin")
mkdirSync(bin)
for (const [name, body] of Object.entries(fakes)) {
    writeFileSync(join(bin, name), `#!/bin/sh\n${body}\nexit 0\n`, { mode: 0o755 })
}

function install(
    version: string,
    glibc: string,
    options: { os?: string; macos?: string; existing?: string } = {},
) {
    const home = mkdtempSync(join(sandbox, "home-"))
    const binary = join(home, ".kajji/bin/kajji")
    if (options.existing) {
        mkdirSync(join(home, ".kajji/bin"), { recursive: true })
        writeFileSync(binary, `#!/bin/sh\necho ${options.existing}\n`, { mode: 0o755 })
    }
    const result = spawnSync("bash", [installer, "--version", version, "--no-modify-path"], {
        encoding: "utf8",
        env: {
            HOME: home,
            PATH: `${bin}:/usr/bin:/bin`,
            FAKE_OS: options.os ?? "Linux",
            FAKE_GLIBC: glibc,
            FAKE_MACOS: options.macos ?? "15.0",
        },
    })
    const installed = existsSync(binary) ? readFileSync(binary, "utf8") : null
    return { status: result.status, stderr: result.stderr, installed }
}

describe("install.sh system check", () => {
    test.each(["2.17", "2.31", "2.33"])("refuses 0.21.0 on glibc %s", (glibc) => {
        const result = install("0.21.0", glibc)
        expect(result.status).toBe(1)
        expect(result.stderr).toContain(`needs glibc 2.34 or newer, and this system has ${glibc}`)
        expect(result.stderr).toContain("--version 0.20.1")
        expect(result.installed).toBeNull()
    })

    test.each(["13.7.8", "14.8"])("refuses 0.21.0 on macOS %s", (macos) => {
        const result = install("0.21.0", "", { os: "Darwin", macos })
        expect(result.status).toBe(1)
        expect(result.stderr).toContain(`needs macOS 15 or newer, and this system has ${macos}`)
        expect(result.stderr).not.toContain("Ubuntu")
        expect(result.installed).toBeNull()
    })

    test.each([
        ["0.21.0", "15.0"],
        ["0.21.0", "27.0.1"],
        ["0.21.0", ""],
        ["0.20.1", "13.7.8"],
    ])("installs %s on macOS '%s'", (version, macos) => {
        const result = install(version, "", { os: "Darwin", macos })
        expect(result.stderr).toBe("")
        expect(result.installed).toBe("new\n")
    })

    test("keeps the installed version when it refuses an update", () => {
        const result = install("1.0.0", "2.31", { existing: "0.20.1" })
        expect(result.status).toBe(1)
        expect(result.stderr).toContain("kajji v0.20.1 is still installed")
        expect(result.installed).toContain("0.20.1")
    })

    test.each([
        ["0.21.0", "2.34", "Linux"],
        ["0.21.0", "2.41", "Linux"],
        ["0.21.0", "3.0", "Linux"],
        ["0.20.1", "2.31", "Linux"],
        ["0.21.0", "", "Linux"],
        ["0.21.0", "2.31", "Darwin"],
    ])("installs %s with glibc '%s' on %s", (version, glibc, os) => {
        const result = install(version, glibc, { os })
        expect(result.stderr).toBe("")
        expect(result.status).toBe(0)
        expect(result.installed).toBe("new\n")
    })
})
