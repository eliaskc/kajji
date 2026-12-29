// Drives the Blood build of kajji in a virtual terminal and prints its screen as text.
//
//   bun scripts/shot.ts [--bin PATH | --ts] [--cwd DIR] [--cols N] [--rows N] [--svg FILE] [STEP...]
//
// `--svg FILE` also saves the final screen as an SVG image, with its colors. The app follows
// `NO_COLOR` and `TERM`, so unset `NO_COLOR` and set `TERM=xterm-256color` to see them.
// `--ts` launches the TypeScript kajji instead, to compare the two side by side.
//
// Steps run in order:
//   type:TEXT     type literal characters
//   press:KEY     press a named key (Enter, Escape, Tab, Up, Down, Control+X, ...)
//   wait:MS       wait until the screen has been quiet for MS milliseconds
//   text:TEXT     wait until TEXT is on screen (10 s timeout)
//   shot          print the screen now (the final screen is always printed)
import { resolve } from "node:path"
import { TerminalControl } from "@kitlangton/terminal-control"

const root = resolve(import.meta.dir, "..")
let bin = resolve(root, "kajji")
let cwd = root
let cols = 120
let rows = 36
let ts = false
let svg = ""
const steps: string[] = []

const argv = process.argv.slice(2)
for (let i = 0; i < argv.length; i++) {
    const arg = argv[i]!
    if (arg === "--bin") bin = resolve(argv[++i]!)
    else if (arg === "--ts") ts = true
    else if (arg === "--svg") svg = resolve(argv[++i]!)
    else if (arg === "--cwd") cwd = resolve(argv[++i]!)
    else if (arg === "--cols") cols = Number(argv[++i])
    else if (arg === "--rows") rows = Number(argv[++i])
    else steps.push(arg)
}

const terminal = await TerminalControl.make()
let failed = false
try {
    const session = await terminal.launch({
        command: ts
            ? [
                  process.execPath,
                  "--preload",
                  Bun.resolveSync("@opentui/solid/preload", resolve(root, "ts")),
                  resolve(root, "ts/src/index.tsx"),
              ]
            : [bin],
        cwd,
        ...(ts ? { host: "opentui" as const } : {}),
        viewport: { cols, rows },
        inheritEnv: true,
    })
    const print = async (label: string) => {
        const text = await session.screen
            .text({ settleMs: 0, deadlineMs: 2_000 } as never)
            .catch(
                async () => (await session.screen.capture({ allowIncomplete: true } as never)).text,
            )
        console.log(`--- ${label} (${cols}x${rows}) ---`)
        console.log(text)
    }
    try {
        await session.screen.waitForIdle({ quietForMs: 300, timeoutMs: 10_000 })
        for (const step of steps) {
            const colon = step.indexOf(":")
            const kind = colon < 0 ? step : step.slice(0, colon)
            const value = colon < 0 ? "" : step.slice(colon + 1)
            if (kind === "type") await session.keyboard.type(value)
            else if (kind === "press") await session.keyboard.press(value as never)
            else if (kind === "wait")
                await session.screen.waitForIdle({ quietForMs: Number(value), timeoutMs: 10_000 })
            else if (kind === "text") await session.screen.waitForText(value, { timeoutMs: 10_000 })
            else if (kind === "shot") await print("shot")
            else throw new Error(`unknown step: ${step}`)
            if (kind === "type" || kind === "press") {
                // A lone Escape is only known to be one after the terminal's escape timeout.
                await Bun.sleep(80)
                await session.screen.waitForIdle({ quietForMs: 150, timeoutMs: 10_000 })
            }
        }
    } catch (error) {
        failed = true
        console.error(String(error))
    }
    await print(failed ? "screen at failure" : "final")
    if (svg) {
        const shot = await session.screen.capture({ includeSvg: true, allowIncomplete: true })
        if (shot.svg) await Bun.write(svg, shot.svg)
    }
    await session.stop()
} finally {
    await terminal.close()
}
process.exit(failed ? 1 : 0)
