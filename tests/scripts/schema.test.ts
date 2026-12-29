import { describe, expect, test } from "bun:test"
import { readFileSync } from "node:fs"
import { join } from "node:path"

const read = (path: string) => readFileSync(join(import.meta.dir, "../..", path), "utf8")

const keybinds = JSON.parse(read("schema.json")).properties.keybinds
const commands = read("src/app/commands.blood")

/** Every configurable command name with its default keys, from the command table. */
function defaults(): Map<string, string> {
    const keys = new Map<string, string>()
    for (const [, act, value] of commands.matchAll(/cmd(?:_hint)?\(\.(\w+), "([^"]*)"/g)) {
        if (!keys.has(act!)) keys.set(act!, value!)
    }
    const names = [...commands.matchAll(/act == Act\.(\w+) \{ "(\w+)" \}/g)]
    return new Map(names.map(([, act, name]) => [name!, keys.get(act!) ?? ""]))
}

describe("schema.json", () => {
    test("is the same file on the site", () => {
        expect(read("site/public/schema.json")).toBe(read("schema.json"))
    })

    test("lists every configurable keybind with its default keys", () => {
        const expected = defaults()
        expect(expected.size).toBeGreaterThan(50)
        const actual = Object.entries<{ default: string }>(keybinds.properties)
        expect(Object.fromEntries(actual.map(([name, value]) => [name, value.default]))).toEqual(
            Object.fromEntries(expected),
        )
    })
})
