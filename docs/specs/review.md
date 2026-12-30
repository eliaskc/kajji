# Code review

Local-first review with comments on hunks and lines, for people and agents alike. `kajji changes` and `kajji comment` exist, and comments follow their code when a revision is rewritten. The TUI part is not built.

## Plan

1. **Comments panel.** A list below the log or in place of the bookmarks, comment counts in the diff, and `c` to comment on the current hunk or line.
2. **Navigation.** A cursor for hunks and lines in the diff, and jumping from a comment to its anchor and back.
3. **Read-only import of GitHub PR comments**, if there is demand. Local comments are never pushed by default.

Inline comments come later, if at all: they need diff rows of variable height, which complicates drawing only the visible rows.

## Open

- How review starts: `Enter` in the diff could make lines selectable, or selecting with the mouse could (whole changed lines, skipping context).
- Overlay, zoom or a mode of its own: see [focus-modes.md](./focus-modes.md).

Inspiration: [critique](https://critique.work).
