# Multi-Select

> Visual selection for batch operations on revisions.

---

## Concept

Hybrid selection model combining vim-style range selection with toggle selection:

- `v` enters or leaves visual mode
- `j`/`k` extends the range from the anchor while in visual mode
- `space` toggles the revision under the cursor
- `Escape` clears all selections

This applies to the revisions list, including when it shows the revisions of a bookmark.

---

## Selection Model

### Visual Contiguity

Selection is visually contiguous. Whatever looks contiguous in the revisions list is selectable together. There is no ancestry validation.

### Hybrid Selection (v + space)

Both range and toggle selection are supported:

| Key | Behavior |
|-----|----------|
| `v` | Toggle visual mode; entering anchors at the cursor and selects it |
| `j`/`k` (in visual) | Extend the selection from the anchor to the cursor |
| `space` | Toggle the revision under the cursor (not in visual mode) |
| `Escape` | Clear all selections and leave visual mode |

Example flow:
```
Normal -> v (anchor) -> j j j (select 4) -> Escape (clear)
```
```
Normal -> space (mark 1) -> k (move) -> space (mark 2) -> s (squash 2)
```

### Live Diff Feedback

While revisions are selected, the detail panel shows the combined diff of all selected revisions. In the files layout, the files list shows the selected revisions. Updates are immediate as the selection changes.

### Operation Compatibility

| Command | Multi-select | Notes |
|---------|--------------|-------|
| `r` rebase | Yes | Opens the target picker |
| `s` squash | Yes | Opens the target picker |
| `a` abandon | Yes | Confirmation dialog |
| `n` new | Yes | Creates a merge of the selected revisions |
| `D` duplicate | Yes | Duplicates each selected revision |
| `d` describe | No | Single revision only |
| `e` edit | No | Single revision only |
| `S` split | No | Single revision only |
| `R` resolve | No | Single revision only |
| `o` / `O` open PR | No | Single revision only |
| `b` set bookmark | No | Single revision only |

Commands that only work on a single revision are marked unavailable when more than one is selected. The palette shows them as unavailable and the status bar leaves them out. When multiple revisions are selected, the `new` hint reads `new merge`.

---

## UX Flow

1. **Normal mode**: One revision is selected.
2. **Press `v`**: Enter visual mode, anchor at the current revision.
3. **Navigate `j`/`k`**: The selection extends from the anchor to the cursor.
4. **Press `space`**: Toggle individual revisions when not in visual mode.
5. **Perform an action**: Run a compatible command on all selected revisions.
6. **Press `Escape`**: Clear all selections and return to normal.

### Visual Feedback

- Selected rows use a highlighted background.
- The detail panel shows the combined diff of the selected revisions.

---

## Related: Operation Modals

For rebase and squash operations, see rebase-squash-modal (archived in vault: `~/oh-yeah/Projects/kajji/archive/rebase-squash-modal.md`) for the dual-pane modal design with target picker and operation flags.

---

## Edge Cases

- If selected revisions disappear after a refresh or command, they are dropped from the selection.
- A visual range that spans revisions the log does not show asks `jj` for the full range.

---

## Future Scope

- File tree multi-select for `jj split` operations
- Select all
- Mouse drag selection

---

## Implementation

- `src/panels/log/revisions.blood` handles `v`, `space`, `Escape` and visual range updates.
- `src/app/state.blood` provides `State.target_revs` and `State.shown_rev` for actions and the detail panel.
- `src/app/commands.blood` marks single-revision-only commands as unavailable for multiple selections.
