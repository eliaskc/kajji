# Interactive splitting

Not built: `S` hands the terminal to `jj split`. The plan is to split a revision by marking which changes move to a new one.

## Design

- **One view, marked in place.** jj has no staging area, so lazygit's two panes don't fit. Files and hunks are marked **Keep** (default) or **Split**; avoid "staged".
- **Files first, then hunks.** `space` toggles, `Enter` on a file opens its hunks, `Escape` goes back, `a`/`A` mark all hunks Split/Keep. A partly marked file shows `2/3 SPLIT`.
- **Confirm** in a modal that asks for the new revision's description and says what goes where.
- Key the marks by path and hunk coordinates, not by index, so they survive filtering and sorting.

## Execution

1. Whole files: `jj split -r REV FILES...`.
2. Mixed hunks within a file: make a patch of the marked hunks and combine `jj restore` with `jj split`.
3. Single lines, maybe later, with the line anchors from [review.md](./review.md).

Nothing marked is an error, marking everything warns that the original becomes empty, a conflicted revision can't be split, and an immutable one asks first.

## CLI

`kajji split REV --first h1,h3 --first-message "Add validation"`, with the hunk IDs that `kajji changes` prints. It lets agents split hunks without a terminal.
