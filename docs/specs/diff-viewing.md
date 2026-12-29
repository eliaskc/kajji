# Diff Viewing & Layout

**Status:** In progress. Custom renderer is in the TUI; review interactions remain.

---

## Goals

- Consistent custom diff rendering across view and interactive modes.
- Split and unified layouts with hunk/file navigation.
- A clear path to review interactions (selection and comment anchors).

---

## Current Behavior

- Custom renderer in the detail panel (`src/panels/detail/`).
- Textual diff parsing in `src/diff/parse.blood`.
- Split/unified view styles exist and auto-switch by the configured `diff.autoSwitchWidth`.
- Word-level highlight and syntax highlighting are available.
- Rows are laid out only for the visible viewport.
- Hunk (`[`/`]`) and file (`{`/`}`) navigation keybinds exist in the detail panel.
- Three diff engines: textual (built-in), structural (Difftastic, requires `difft`, falls back to textual), and `jj-formatter` (jj's own diff output).
- Binary files show a binary file card instead of line content.
- Colors come from the theme palette in `src/ui/theme.blood`.

The textual renderer consumes `jj diff -r <rev> --git --ignore-working-copy`.

---

## Planned Enhancements

- Hunk/line selection cursor for review and split workflows.
- Panel sizing controls (`+`, `-`, `=`) and persistence.

---

## Layout Modes

| Mode | Description | Use Case |
|------|-------------|----------|
| Unified | Single-column diff | Narrow terminals |
| Split | Side-by-side old/new | Wider terminals |

---

## Integration Points

- [interactive-splitting.md](./interactive-splitting.md) (hunk selection and execution)
- [review.md](./review.md) (comment anchors and navigation)

---

## References

- [diff-renderer.md](https://github.com/eliaskc/kajji/blob/v0.20.1/docs/specs/diff-renderer.md) (TypeScript renderer design notes)
- `src/panels/detail/*`
- `src/diff/*`
