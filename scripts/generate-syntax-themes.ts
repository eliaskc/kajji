/**
 * Generates `src/ui/syntax_theme.blood` from the themes bundled with `@pierre/highlights`
 * (installed under `scripts/node_modules`). Run from the repository root:
 *
 *   bun scripts/generate-syntax-themes.ts
 *
 * Each Blood `syntax.Tone` maps to the closest TextMate scope in the theme's `style.syntax`
 * table, resolved with the same prefix fallback `@pierre/highlights` uses. Display-p3
 * `color(display-p3 ...)` colors are converted to sRGB, and partial-alpha colors are blended
 * over the theme's editor background because Blood cell colors have no alpha channel.
 */

import { writeFileSync } from "node:fs"
import { join, resolve } from "node:path"
import { pathToFileURL } from "node:url"

/** Every theme `ui.syntaxTheme` accepts. */
const syntaxThemeNames = [
    "andromeeda",
    "aurora-x",
    "ayu-dark",
    "ayu-light",
    "ayu-mirage",
    "catppuccin-frappe",
    "catppuccin-latte",
    "catppuccin-macchiato",
    "catppuccin-mocha",
    "dark-plus",
    "dracula",
    "dracula-soft",
    "everforest-dark",
    "everforest-light",
    "github-dark",
    "github-dark-default",
    "github-dark-dimmed",
    "github-dark-high-contrast",
    "github-light",
    "github-light-default",
    "github-light-high-contrast",
    "gruvbox-dark-hard",
    "gruvbox-dark-medium",
    "gruvbox-dark-soft",
    "gruvbox-light-hard",
    "gruvbox-light-medium",
    "gruvbox-light-soft",
    "horizon",
    "horizon-bright",
    "houston",
    "kanagawa-dragon",
    "kanagawa-lotus",
    "kanagawa-wave",
    "laserwave",
    "light-plus",
    "material-theme",
    "material-theme-darker",
    "material-theme-lighter",
    "material-theme-ocean",
    "material-theme-palenight",
    "min-dark",
    "min-light",
    "monokai",
    "night-owl",
    "night-owl-light",
    "nord",
    "one-dark-pro",
    "one-light",
    "pierre-dark",
    "pierre-dark-protanopia-deuteranopia",
    "pierre-dark-soft",
    "pierre-dark-tritanopia",
    "pierre-dark-vibrant",
    "pierre-light",
    "pierre-light-protanopia-deuteranopia",
    "pierre-light-soft",
    "pierre-light-tritanopia",
    "pierre-light-vibrant",
    "plastic",
    "poimandres",
    "red",
    "rose-pine",
    "rose-pine-dawn",
    "rose-pine-moon",
    "slack-dark",
    "slack-ochin",
    "snazzy-light",
    "solarized-dark",
    "solarized-light",
    "synthwave-84",
    "tokyo-night",
    "vesper",
    "vitesse-black",
    "vitesse-dark",
    "vitesse-light",
]

interface ThemeSyntaxEntry {
    color?: string
}

interface ThemeStyle {
    syntax?: Record<string, string | ThemeSyntaxEntry>
    [key: string]: unknown
}

interface PierreTheme {
    appearance?: string
    style: ThemeStyle
}

const ROOT = resolve(import.meta.dir, "..")
const THEMES_DIR = join(ROOT, "scripts/node_modules/@pierre/highlights/dist/themes")
const OUT_PATH = join(ROOT, "src/ui/syntax_theme.blood")

const DEFAULT_DARK = "ayu-dark"
const DEFAULT_LIGHT = "ayu-light"

/** One Blood `SyntaxThemeColors` field and the TextMate scope it takes its color from. */
const TONES: Array<[string, string]> = [
    ["keyword", "keyword"],
    ["string_lit", "string"],
    ["comment", "comment"],
    ["number", "number"],
    ["typ", "type"],
    ["function", "function"],
    ["property", "property"],
    ["parameter", "variable.parameter"],
    ["variable", "variable"],
    ["constant", "constant"],
    ["operator", "operator"],
    ["punctuation", "punctuation"],
    ["addition", "diff.plus"],
    ["deletion", "diff.minus"],
    ["info", "hint"],
    ["plain", "variable"],
    ["space", "variable"],
]

/** `syntax.Tone` variant for each entry of `TONES`, in the same order. */
const TONE_VARIANTS = [
    "Keyword",
    "StringLit",
    "Comment",
    "Number",
    "Type",
    "Function",
    "Property",
    "Parameter",
    "Variable",
    "Constant",
    "Operator",
    "Punctuation",
    "Addition",
    "Deletion",
    "Info",
    "Plain",
    "Space",
]

function resolveSyntaxColor(style: ThemeStyle, name: string): string | undefined {
    const syntax = style.syntax ?? {}
    let key = name
    while (key !== "") {
        const value = syntax[key]
        if (typeof value === "string") return value
        if (value != null && typeof value === "object" && value.color != null) return value.color
        const dot = key.lastIndexOf(".")
        key = dot < 0 ? "" : key.slice(0, dot)
    }
    return undefined
}

function themeForeground(theme: PierreTheme): string | undefined {
    const value = theme.style["editor.foreground"] ?? theme.style.text ?? theme.style.foreground
    return typeof value === "string" ? value : undefined
}

function themeBackground(theme: PierreTheme): string {
    const value = theme.style["editor.background"] ?? theme.style.background
    return typeof value === "string" ? value : "#000000"
}

function parseHex(value: string): [number, number, number, number] | null {
    let hex = value.trim().toLowerCase()
    if (!hex.startsWith("#")) return null
    hex = hex.slice(1)
    if (hex.length === 3 || hex.length === 4) {
        hex = [...hex].map((c) => c + c).join("")
    }
    if (hex.length !== 6 && hex.length !== 8) return null
    const channels = [0, 2, 4, 6].map((i) =>
        i < hex.length ? Number.parseInt(hex.slice(i, i + 2), 16) : 255,
    )
    if (channels.some((c) => Number.isNaN(c))) return null
    return [channels[0]!, channels[1]!, channels[2]!, channels[3]!]
}

function parseDisplayP3(value: string): [number, number, number, number] | null {
    const match =
        /^color\(display-p3\s+([+-]?[\d.]+)\s+([+-]?[\d.]+)\s+([+-]?[\d.]+)(?:\s*\/\s*([+-]?[\d.]+))?\)$/i.exec(
            value.trim(),
        )
    if (!match) return null
    const r = Number(match[1])
    const g = Number(match[2])
    const b = Number(match[3])
    const alpha = match[4] === undefined ? 1 : Number(match[4])
    if ([r, g, b, alpha].some((c) => Number.isNaN(c))) return null
    const toLinear = (c: number) => (c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4)
    const toSrgb = (c: number) => (c <= 0.0031308 ? c * 12.92 : 1.055 * c ** (1 / 2.4) - 0.055)
    const lr = toLinear(r)
    const lg = toLinear(g)
    const lb = toLinear(b)
    const sr = 1.2249401 * lr - 0.2249402 * lg
    const sg = -0.0420569 * lr + 1.0420569 * lg
    const sb = -0.0196376 * lr - 0.0786361 * lg + 1.0982736 * lb
    const clamp = (c: number) => Math.min(1, Math.max(0, c))
    return [
        Math.round(clamp(toSrgb(sr)) * 255),
        Math.round(clamp(toSrgb(sg)) * 255),
        Math.round(clamp(toSrgb(sb)) * 255),
        Math.round(clamp(alpha) * 255),
    ]
}

function parseColor(value: string): [number, number, number, number] | null {
    return parseHex(value) ?? parseDisplayP3(value)
}

function rgbHex(r: number, g: number, b: number): string {
    const hex = (c: number) =>
        Math.min(255, Math.max(0, Math.round(c)))
            .toString(16)
            .padStart(2, "0")
    return `#${hex(r)}${hex(g)}${hex(b)}`
}

function normalizeColor(raw: string, theme: PierreTheme): string {
    const rgba = parseColor(raw)
    if (!rgba) throw new Error(`Unsupported theme color: ${raw}`)
    const [r, g, b, a] = rgba
    if (a === 255) return rgbHex(r, g, b)
    const [br, bg, bb] = parseColor(themeBackground(theme)) ?? [0, 0, 0, 255]
    const blend = (c: number, back: number) => (c * a + back * (255 - a)) / 255
    return rgbHex(blend(r, br), blend(g, bg), blend(b, bb))
}

function toneColor(theme: PierreTheme, scope: string): string {
    const raw = resolveSyntaxColor(theme.style, scope) ?? themeForeground(theme) ?? "#bfbdb6"
    return normalizeColor(raw, theme)
}

function themeColors(theme: PierreTheme): Array<[string, string]> {
    return TONES.map(([field, scope]) => [field, toneColor(theme, scope)])
}

function structLiteral(colors: Array<[string, string]>, indent: string): string {
    const lines = colors.map(
        ([field, hex]) => `${indent}${field}: ui.tokens.PackedColor.hex(0x${hex.slice(1)}),`,
    )
    return `SyntaxThemeColors {\n${lines.join("\n")}\n${indent.slice(4)}}`
}

async function loadTheme(name: string): Promise<PierreTheme> {
    const module = (await import(pathToFileURL(join(THEMES_DIR, `${name}.js`)).href)) as {
        default: PierreTheme
    }
    return module.default
}

function snake(name: string): string {
    return name.replace(/-/g, "_")
}

async function main() {
    const themes: Array<{ name: string; colors: Array<[string, string]> }> = []
    for (const name of syntaxThemeNames) {
        themes.push({ name, colors: themeColors(await loadTheme(name)) })
    }

    const defaultTheme = themes.find((theme) => theme.name === DEFAULT_DARK)
    if (!defaultTheme) throw new Error(`Default syntax theme ${DEFAULT_DARK} is missing`)

    const out: string[] = []
    out.push(
        "// Generated by `bun scripts/generate-syntax-themes.ts` from the @pierre/highlights",
        "// themes. Do not edit by hand; re-run the generator after updating the themes.",
        "/// Syntax highlighting themes for diffs, named by `ui.syntaxTheme`.",
        "namespace kajji",
        "",
        "/// The default syntax theme for dark mode.",
        `pub const syntax_theme_default_dark: str = "${DEFAULT_DARK}"`,
        "",
        "/// The default syntax theme for light mode.",
        `pub const syntax_theme_default_light: str = "${DEFAULT_LIGHT}"`,
        "",
        "/// One syntax theme's colors for every tone the `syntax` package's lexer produces.",
        "@derive(Eq, Show)",
        "pub struct SyntaxThemeColors {",
    )
    for (const [field] of TONES) {
        out.push(`    ${field}: ui.tokens.PackedColor`)
    }
    out.push(
        "}",
        "",
        "/// The color of `tone` in `colors`.",
        "pub fn syntax_theme_tone_color(colors: SyntaxThemeColors, tone: syntax.Tone) -> ui.tokens.PackedColor {",
        "    match tone {",
    )
    for (let i = 0; i < TONES.length; i++) {
        const [field] = TONES[i]!
        const variant = TONE_VARIANTS[i]!
        out.push(`        .${variant} => colors.${field},`)
    }
    out.push(
        "    }",
        "}",
        "",
        "/// The syntax theme name for `mode`, where `system` follows the terminal's background.",
        "pub fn syntax_theme_for_mode(mode: ConfigThemeMode, term_light: bool, dark: str, light: str) -> str {",
        "    let is_light = match mode {",
        "        .Light => true,",
        "        .Dark => false,",
        "        .System => term_light,",
        "    }",
        "    if is_light { light.clone() } else { dark.clone() }",
        "}",
        "",
        "/// Every theme name `ui.syntaxTheme.dark` and `ui.syntaxTheme.light` accept.",
        "pub fn syntax_theme_names() -> Vec<str> {",
        "    [",
    )
    for (const theme of themes) {
        out.push(`        "${theme.name}",`)
    }
    out.push(
        "    ]",
        "}",
        "",
        "/// True when `name` is one of `syntax_theme_names()`.",
        "pub fn syntax_theme_is_valid(name: str) -> bool {",
        "    for known in syntax_theme_names() {",
        "        if known == name { return true }",
        "    }",
        "    false",
        "}",
        "",
        "/// The colors for the syntax theme `name`, or `None` when the name is unknown.",
        "pub fn syntax_theme_lookup(name: str) -> Option<SyntaxThemeColors> {",
        "    match name {",
    )
    for (const theme of themes) {
        const fn =
            theme.name === DEFAULT_DARK
                ? "syntax_theme_ayu_dark"
                : `syntax_theme_${snake(theme.name)}`
        out.push(`        "${theme.name}" => .Some(${fn}()),`)
    }
    out.push(
        "        _ => .None,",
        "    }",
        "}",
        "",
        "/// The colors for the syntax theme `name`. Unknown names use `syntax_theme_default_dark`.",
        "pub fn syntax_theme_colors(name: str) -> SyntaxThemeColors {",
        "    match syntax_theme_lookup(name) {",
        "        .Some(colors) => colors,",
        "        .None => syntax_theme_ayu_dark(),",
        "    }",
        "}",
        "",
    )
    for (const theme of themes) {
        if (theme.name === DEFAULT_DARK) continue
        const fn = `syntax_theme_${snake(theme.name)}`
        out.push(
            `priv fn ${fn}() -> SyntaxThemeColors {`,
            `    ${structLiteral(theme.colors, "        ")}`,
            "}",
            "",
        )
    }
    out.push(
        `priv fn syntax_theme_ayu_dark() -> SyntaxThemeColors {`,
        `    ${structLiteral(defaultTheme.colors, "        ")}`,
        "}",
        "",
    )

    writeFileSync(OUT_PATH, out.join("\n"))
    console.log(`wrote ${OUT_PATH} (${themes.length} themes)`)
}

await main()
