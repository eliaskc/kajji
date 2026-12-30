# Configuration System

**Status:** Implemented for the settings listed below, including the `open config` command.

---

## Locations

- **Config:** `~/.config/kajji/config.json`
- **State:** `~/.local/state/kajji/state.json`
- **Comments:** `~/.local/state/kajji/repos/<repo-hash>/comments.json`
- **Pull requests:** `~/.local/state/kajji/repos/<repo-hash>/pull-requests.json`, the last known PR numbers, shown until GitHub answers
- **Empty commits:** `~/.local/state/kajji/repos/<repo-hash>/empty-commits.txt`, which bookmarked commits are empty. Safe to delete, like the pull requests

Config is user-editable JSONC (comments and trailing commas are supported). State is runtime-managed. The config path comes from `$HOME` (it does not use `XDG_CONFIG_HOME`).

A missing config file means defaults. A malformed or invalid config falls back to defaults and shows a notice. Config is read at startup and reloaded (and applied live) when the editor opened by `open config` exits. There is no file watcher, so edits made outside `open config` take effect after restarting kajji.

---

## Supported Settings

- `$schema`: JSON Schema URL for editor autocomplete.
- `ui.themeMode`: `system`, `dark`, or `light`.
- `ui.syntaxTheme`: syntax highlighting themes for diffs, with optional `dark` and `light` names (defaults `ayu-dark` and `ayu-light`).
- `ui.showFileTree`: show files as a tree (default `true`).
- `diff.layout`: `auto`, `unified`, or `split`.
- `diff.autoSwitchWidth`: detail panel width where `auto` switches to split view (default `120`).
- `diff.wrap`: wrap long diff lines (default `true`).
- `diff.engine`: `textual`, `structural` (Difftastic, requires `difft`, falls back to textual), or `jj-formatter` (jj's own diff output).
- `keybinds`: key overrides keyed by command name, for example `{"quit": "ctrl+q"}`.
- `gitHooksPath`: path to a Git-compatible hooks directory for the `pre-commit` hook before `jj new`, or `false` to disable `core.hooksPath` discovery. Relative paths resolve from the repository root; `~` expands to `$HOME`. When unset (or empty), `git config --path --get core.hooksPath` is consulted; the default `.git/hooks` directory is not discovered on its own.
- `repos`: repository-specific `gitHooksPath` and `hooks` keyed by repository path (`~` expands to `$HOME`; relative keys resolve against the process working directory). A key applies to that path and repositories beneath it, and the longest matching key wins. Its `gitHooksPath` overrides the top-level one; its `hooks` are the only hooks used for that repository. Hook entries have an optional `onlyIn` path and `pre`: a list of shell commands (run with `sh -lc` and the repository root as working directory) or `{"command": "...", "env": {...}}` objects. Only `jj.new` has hooks today: configured commands run first in order, then the repository's executable Git `pre-commit` hook. A failing hook blocks `jj new` and its output stays in the command log. Legacy top-level `hooks` are migrated into `repos` (using `onlyIn`, or `/` when unscoped).
- `whatsNewDisabled`: hide the What's New screen after a major or minor update.
- `autoUpdatesDisabled`: disable background update checks and self-update.

The state file also stores `lastUpdateCheck` for the background update check.

---

## Open Config Command

- Visibility: command palette only (`?` / `ctrl+p`), global context, no default key, not shown in the status bar.
- Behavior:
  - Creates `~/.config/kajji/config.json` (and its parent folders) when it is missing, with this default JSONC content:
    ```json
    {
    	// JSON Schema for editor autocomplete (ctrl+space)
    	"$schema": "https://kajji.sh/schema.json"
    }
    ```
    An existing file is never overwritten.
  - Opens the file in the editor from `$VISUAL`, then `$EDITOR`, then `vi`, reusing the files view's terminal editor launch. The terminal is handed over to the editor until it exits.
  - Reloads the config from disk when the editor exits and applies it live: theme mode/palette, file tree, diff layout, `autoSwitchWidth`, wrap, engine, keybinds, the what's-new/update-disabled flags, and the effective per-repository `gitHooksPath` and hooks. A malformed file falls back to defaults and shows a notice.
  - No file watcher: changes saved outside `open config` are read at the next `open config` or after restarting kajji.

---

## References

- `src/app/config.blood` (config loading and parsing)
- `src/app/config_repo.blood` (`gitHooksPath` and `repos` parsing, legacy hook migration, effective repo config)
- `src/app/config_file.blood` (config path, default content, `open config`, reload)
- `src/app/hooks.blood` (`jj.new` pre-hooks, Git `pre-commit` discovery, command log entries)
- `src/app/repos.blood` (state file and recent repositories)
