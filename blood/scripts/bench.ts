// Compares the Blood build of kajji with a compiled TypeScript kajji: startup, memory and CPU.
//
//   bun blood/scripts/bench.ts --ts PATH_TO_KAJJI [--blood PATH] [--cwd REPO] [--runs N]
//
// Each run starts the app in a 120x36 virtual terminal, waits for the log and the detail panel,
// idles for two seconds, then presses `j` 60 times. Times are from process start, in ms.
// Memory is the resident set size of the app's process. Prints the median of the runs.
import { resolve } from "node:path"
import { TerminalControl } from "@kitlangton/terminal-control"

const root = resolve(import.meta.dir, "../..")
let blood = resolve(root, "blood/kajji")
let ts = ""
let cwd = root
let runs = 5

const argv = process.argv.slice(2)
for (let i = 0; i < argv.length; i++) {
    const arg = argv[i]!
    if (arg === "--blood") blood = resolve(argv[++i]!)
    else if (arg === "--ts") ts = resolve(argv[++i]!)
    else if (arg === "--cwd") cwd = resolve(argv[++i]!)
    else if (arg === "--runs") runs = Number(argv[++i])
}

type Sample = {
    firstFrame: number
    log: number
    detail: number
    idleRss: number
    afterRss: number
    cpu: number
}

const sh = (command: string) => Bun.spawnSync(["sh", "-c", command]).stdout.toString().trim()
const pids = (bin: string) => new Set(sh(`pgrep -f '^${bin}' || true`).split("\n").filter(Boolean))

/** Resident memory in MB and CPU seconds used so far. */
const usage = (pid: string) => {
    const [rss = "0", time = "0:00.00"] = sh(`ps -o rss=,time= -p ${pid}`).split(/\s+/)
    const parts = time.split(":").map(Number)
    const cpu = parts.reduce((sum, part) => sum * 60 + part, 0)
    return { rss: Number(rss) / 1024, cpu }
}

async function once(bin: string, opentui: boolean): Promise<Sample> {
    const terminal = await TerminalControl.make()
    try {
        const before = pids(bin)
        const start = performance.now()
        const session = await terminal.launch({
            command: [bin],
            cwd,
            ...(opentui ? { host: "opentui" as const } : {}),
            viewport: { cols: 120, rows: 36 },
            inheritEnv: true,
        })
        const wait = { timeoutMs: 30_000 }
        await session.screen.waitForText("Revisions", wait)
        const firstFrame = performance.now() - start
        await session.screen.waitForText(/^@\s+\w{8}/m, wait)
        const log = performance.now() - start
        await session.screen.waitForText("Author:", wait)
        const detail = performance.now() - start
        const pid = [...pids(bin)].find((p) => !before.has(p)) ?? ""
        await Bun.sleep(2_000)
        const idle = usage(pid)
        await session.keyboard.type("j".repeat(60), { paceMs: 16 })
        await session.screen.waitForIdle({ quietForMs: 500, timeoutMs: 20_000 })
        const after = usage(pid)
        await session.stop()
        return { firstFrame, log, detail, idleRss: idle.rss, afterRss: after.rss, cpu: after.cpu }
    } finally {
        await terminal.close()
    }
}

const median = (values: number[]) =>
    values.toSorted((a, b) => a - b)[Math.floor(values.length / 2)]!

async function measure(name: string, bin: string, opentui: boolean) {
    await once(bin, opentui) // Warm the file cache; not counted.
    const samples: Sample[] = []
    for (let i = 0; i < runs; i++) samples.push(await once(bin, opentui))
    const pick = (key: keyof Sample) => median(samples.map((sample) => sample[key]))
    console.log(
        [
            name.padEnd(6),
            `size ${(Bun.file(bin).size / 1024 / 1024).toFixed(1)} MB`,
            `first frame ${pick("firstFrame").toFixed(0)} ms`,
            `log ${pick("log").toFixed(0)} ms`,
            `detail ${pick("detail").toFixed(0)} ms`,
            `idle ${pick("idleRss").toFixed(0)} MB`,
            `after 60 moves ${pick("afterRss").toFixed(0)} MB`,
            `cpu ${pick("cpu").toFixed(2)} s`,
        ].join(" | "),
    )
}

console.log(`${cwd}, ${runs} runs, median`)
await measure("blood", blood, false)
if (ts) await measure("ts", ts, true)
process.exit(0)
