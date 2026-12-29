/**
 * Build script for kajji - compiles native binaries with Blood.
 *
 * Usage: bun scripts/build.ts [--target <platform>]
 * Platforms: darwin-arm64, darwin-x64, linux-x64, linux-arm64
 *
 * Without --target, builds every target the host can build: on an Apple
 * Silicon Mac both macOS targets (the x64 one is cross-compiled), and on
 * Linux the host's own target. Linux binaries must be built on Linux.
 */

import { execFileSync } from "node:child_process"
import { chmodSync, existsSync, mkdirSync, readFileSync, rmSync, writeFileSync } from "node:fs"
import { dirname, join, resolve } from "node:path"

const root = resolve(import.meta.dir, "..")

interface Pkg {
    version: string
    repository?: unknown
    license?: unknown
    author?: unknown
}

const pkg = JSON.parse(readFileSync(join(root, "package.json"), "utf-8")) as Pkg
const version = pkg.version

const allTargets = {
    "darwin-arm64": { os: "darwin", arch: "arm64", blood: "macos-arm64" },
    "darwin-x64": { os: "darwin", arch: "x64", blood: "macos-x64" },
    "linux-x64": { os: "linux", arch: "x64", blood: "linux-x64" },
    "linux-arm64": { os: "linux", arch: "arm64", blood: "linux-arm64" },
} as const

type TargetName = keyof typeof allTargets
const targetNames = Object.keys(allTargets) as TargetName[]

/** Targets a host can build with the Blood compiler toolchain. */
const hostTargets: Record<string, TargetName[]> = {
    "darwin-arm64": ["darwin-arm64", "darwin-x64"],
    "linux-x64": ["linux-x64"],
    "linux-arm64": ["linux-arm64"],
}

const where = {
    "darwin-arm64": "on an Apple Silicon Mac",
    "darwin-x64": "on an Apple Silicon Mac (Blood cross-compiles it for Intel)",
    "linux-x64": "on Linux x64",
    "linux-arm64": "on Linux arm64",
}

const host = `${process.platform}-${process.arch}`

function fail(message: string): never {
    console.error(message)
    process.exit(1)
}

function notBuildable(target: TargetName): string {
    const hint = `build ${target} ${where[target]}`
    if (process.platform === "darwin" && (target === "darwin-arm64" || target === "darwin-x64")) {
        return `Cannot build ${target} on ${host}: Blood publishes no compiler toolchain for Intel Macs; ${hint}.`
    }
    if (target.startsWith("linux-") && process.platform !== "linux") {
        return `Cannot build ${target} on ${host}: Linux binaries must be built on Linux; ${hint}.`
    }
    if (target.startsWith("darwin-") && process.platform !== "darwin") {
        return `Cannot build ${target} on ${host}: macOS binaries must be built on macOS; ${hint}.`
    }
    return `Cannot build ${target} on ${host}: ${hint}.`
}

function parseTarget(args: string[]): TargetName | undefined {
    let target: string | undefined
    for (let i = 0; i < args.length; i++) {
        const arg = args[i]!
        if (arg === "--target") {
            const value = args[++i]
            if (!value) fail("--target requires a value")
            target = value
        } else if (arg.startsWith("--target=")) {
            target = arg.slice("--target=".length)
        } else if (arg === "-h" || arg === "--help") {
            console.log("Usage: bun scripts/build.ts [--target <platform>]")
            console.log(`Platforms: ${targetNames.join(", ")}`)
            process.exit(0)
        } else {
            fail(`Unknown argument: ${arg}`)
        }
    }
    if (target === undefined) return undefined
    if (!(target in allTargets)) {
        fail(`Unknown target: ${target}\nAvailable: ${targetNames.join(", ")}`)
    }
    return target as TargetName
}

const targetArg = parseTarget(process.argv.slice(2))
const buildable = hostTargets[host] ?? []
const targets: TargetName[] = targetArg ? [targetArg] : buildable

if (targetArg && !buildable.includes(targetArg)) fail(notBuildable(targetArg))
if (targets.length === 0) {
    fail(
        process.platform === "darwin" && process.arch === "x64"
            ? `Cannot build on ${host}: Blood publishes no compiler toolchain for Intel Macs; build on an Apple Silicon Mac.`
            : `Cannot build on ${host}: supported build hosts are darwin-arm64, linux-x64 and linux-arm64.`,
    )
}

const stampCheck = join(root, "scripts/stamp.ts")
if (existsSync(stampCheck)) {
    try {
        execFileSync(process.execPath, ["scripts/stamp.ts", "--check"], {
            cwd: root,
            stdio: "inherit",
        })
    } catch {
        fail(
            "Release stamp check failed: run `bun scripts/stamp.ts` to update src/app/release_info.blood.",
        )
    }
}

console.log(`Building kajji v${version} for ${targets.length} platform(s)...\n`)

const results: { name: string; success: boolean }[] = []

for (const targetName of targets) {
    const target = allTargets[targetName]
    const name = `kajji-${targetName}`
    const outdir = join(root, "dist", name)
    const outfile = join(outdir, "bin", "kajji")

    console.log(`Building ${name} (${target.blood})...`)
    // Only this target's folder: a second run for another target keeps the first one's output.
    rmSync(outdir, { recursive: true, force: true })
    mkdirSync(dirname(outfile), { recursive: true })

    try {
        execFileSync("blood", ["build", "--release", "--target", target.blood, "-o", outfile], {
            cwd: root,
            stdio: "inherit",
        })
        chmodSync(outfile, 0o755)

        const platformPkg = {
            name,
            version,
            description: `kajji binary for ${target.os} ${target.arch}`,
            os: [target.os],
            cpu: [target.arch],
            bin: {
                kajji: "./bin/kajji",
            },
            repository: pkg.repository,
            license: pkg.license,
            author: pkg.author,
        }
        writeFileSync(join(outdir, "package.json"), JSON.stringify(platformPkg, null, 2))

        results.push({ name, success: true })
        console.log(`  -> ${outfile}`)
    } catch (error) {
        const code = (error as NodeJS.ErrnoException).code
        const message =
            code === "ENOENT"
                ? "blood was not found on PATH. Install the toolchain pinned in package.blood."
                : error instanceof Error
                  ? error.message
                  : String(error)
        results.push({ name, success: false })
        console.error(`  -> FAILED: ${message}`)
    }
}

console.log("\n--- Build Summary ---")
const successful = results.filter((r) => r.success)
const failed = results.filter((r) => !r.success)

console.log(`Success: ${successful.length}/${results.length}`)
if (failed.length > 0) {
    console.log(`Failed: ${failed.map((r) => r.name).join(", ")}`)
    process.exit(1)
}

export const binaries = successful.map((r) => r.name)
export { version }
