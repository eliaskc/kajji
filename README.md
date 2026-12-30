<p align="center">
  <img alt="kajji" src="./assets/kajji.gif">
</p>

# kajji

A terminal UI for [jj / Jujutsu](https://github.com/martinvonz/jj): navigate changes, inspect polished diffs, and run common jj workflows with ease and speed.

Kajji gives jj a fast, keyboard-first interface with a commit graph, file tree, operation log, bookmark management, GitHub helpers, revset filtering, and custom diff rendering with syntax highlighting, word-level emphasis, split/unified layouts, wrapping, and binary-file handling.

![normal mode](./assets/normal-mode.png)

## Installation

```bash
# recommended if you use Homebrew
brew install eliaskc/tap/kajji

# or via mise (installs the GitHub release binary)
mise use -g github:eliaskc/kajji

# standalone binary installer, no package manager required
curl -fsSL https://kajji.sh/install.sh | bash

# Windows, in PowerShell (experimental, for versions after 0.21.0)
irm https://kajji.sh/install.ps1 | iex

# or via JavaScript package manager (on Windows for versions after 0.21.0)
npm install -g kajji
bun install -g kajji
pnpm add -g kajji
yarn global add kajji

# or run directly without installing
npx kajji
bunx kajji
```

To remove kajji and its config/data:

```bash
kajji uninstall                       # interactive: removes config, data, and the binary
kajji uninstall --dry-run             # show what would be removed
kajji uninstall --keep-config --keep-data
kajji uninstall --force               # skip the confirmation prompt
```

### From source

Kajji is written in [Blood](https://github.com/anomalyco/blood), a pre-alpha language.

Requirements: [Blood](https://github.com/anomalyco/blood) and [jj](https://github.com/martinvonz/jj). Bun is only needed for the release and development scripts.

```bash
git clone https://github.com/eliaskc/kajji.git
cd kajji
blood build -o kajji
```

`package.blood` pins the Blood toolchain version. If your Blood install does not have it, run `blood toolchain install VERSION` with that version.

Run the checks and tests:

```bash
blood test                 # Blood tests
blood check                # types and ownership
blood lint                 # Blood linter
(cd tests && blood test)   # terminal workflows, after building ./kajji
```

See [AGENTS.md](./AGENTS.md) for details. Up to 0.20.1 kajji was a TypeScript app; its source is at [v0.20.1](https://github.com/eliaskc/kajji/tree/v0.20.1).

## Usage

Kajji requires [jj / Jujutsu](https://github.com/martinvonz/jj) on your PATH. Optional tools: `gh` for the GitHub features, `difft` (Difftastic) for structural diffs, and an editor from `$VISUAL` or `$EDITOR` for opening files (`vi` by default, `notepad` on Windows). On Windows, hooks run in the shell that comes with Git for Windows.

Run `kajji` in any jj repository:

```bash
kajji                    # current directory
kajji /path/to/repo      # specific directory
```

Kajji has two main viewing modes:

- **Normal mode** keeps the revisions, bookmarks, detail, and command log panels visible.
- **Diff mode** shows the revision's files and revisions in a left column, with the full-height diff on the right.

Toggle between them with `ctrl+x`. Pressing `Enter` in the revisions list also opens the files layout.

## Features

**jj workflows**

- Commit log with graph and revset filtering
- File view with tree/list toggle, editor launching, and discard of changes in a single revision
- Multi-select revisions with `v` and `space` for batch new, duplicate, squash, rebase, and abandon
- New, edit, describe, squash, abandon, duplicate, rebase, split, resolve
- Undo, redo, operation log, and restore
- Bookmark create/delete/rename/forget/set/move/reset-to-origin, compare to origin, plus remote-only and deleted-only views
- Git fetch/push menus
- Open commits and pull requests on GitHub
- Recent repository switcher

**Diff viewing**

- Custom unified and split diff renderers
- Syntax highlighting and word-level change emphasis
- Line wrapping and horizontal scrolling
- Hunk and file navigation
- Textual, structural (Difftastic), and jj formatter diff engines
- Binary file detection

**TUI polish**

- Vim-style navigation plus mouse support
- Focusable panels and tabs
- Command palette with fuzzy search (`?` / `ctrl+p`)
- Context-aware status hints
- JSONC config with optional `$schema` for editor autocomplete
- Background update checks and self-update
- What's New screen after a major or minor update

## CLI

Kajji includes a small CLI for scripting and agent workflows:

```bash
# List changes with addressable hunk IDs
kajji changes -r @

# Comments
kajji comment list -r @
kajji comment set -r @ --hunk h1 -m "note"
kajji comment set -r @ --file src/App.tsx --line 12 -m "note"
kajji comment delete -r @ --hunk h1
kajji comment delete -r @ --file src/App.tsx --line 12
kajji comment delete -r @ --file src/App.tsx
kajji comment delete -r @ --all -y
```

## Configuration

Kajji reads JSONC config from `~/.config/kajji/config.json` (comments and trailing commas are supported).

- Run `open config` from the command palette (`?` / `ctrl+p`) to create and edit the config file in your editor (`$VISUAL`, then `$EDITOR`, then `vi`). If the file is missing, it is created with a `$schema` line (`https://kajji.sh/schema.json`) for editor autocomplete.
- Kajji reads the config at startup and reloads it, applying changes live, when the editor from `open config` exits. Restart it after editing the file by hand.

Common settings include:

- `ui.themeMode`: `system`, `dark`, or `light`
- `ui.syntaxTheme`: syntax highlighting themes for diffs, for example `{"dark": "dracula", "light": "github-light"}` (defaults `ayu-dark` and `ayu-light`)
- `ui.showFileTree`: show files as a tree or flat list
- `diff.layout`: `auto`, `unified`, or `split`
- `diff.autoSwitchWidth`: detail panel width where `auto` switches to split view
- `diff.wrap`: wrap long diff lines
- `diff.engine`: `textual` (built in), `structural` (Difftastic, requires `difft`, falls back to textual), or `jj-formatter` (jj's own diff output)
- `keybinds`: override default keys by command name, for example `{"keybinds": {"quit": "ctrl+q"}}`
- `gitHooksPath`: default Git-compatible hooks directory to check for `pre-commit` before `jj new`, or `false` to disable `core.hooksPath` discovery (relative paths resolve from the repository root; the default `.git/hooks` is only used when configured or when `core.hooksPath` points there)
- `repos`: repository-specific `gitHooksPath` and `jj.new` `hooks` keyed by repository path, for example `{"repos": {"/path/to/repo": {"gitHooksPath": ".githooks", "hooks": {"jj.new": {"pre": ["bun test"]}}}}}`. Paths match the repository and its subdirectories, and the most specific path wins.
- `whatsNewDisabled`: hide the What's New screen on updates
- `autoUpdatesDisabled`: disable background update checks and self-update

## Keybindings

Default keybindings are contextual. Press `?` or `ctrl+p` in kajji for the full command list available in the current panel. `open config` has no default key and is run from that command palette.

### Global and navigation

| Key                          | Action                                        |
| ---------------------------- | --------------------------------------------- |
| `q`                          | Quit                                          |
| `?` / `ctrl+p`               | Command palette                               |
| `Tab` / `shift+Tab`          | Next / previous panel                         |
| `1` / `2` / `3` / `4`        | Focus log / bookmarks / detail / command log  |
| `j` / `k` or `↓` / `↑`       | Move down / up                                |
| `ctrl+d` / `ctrl+u`          | Page down / up                                |
| `g` / `G` or `Home` / `End`  | Top / bottom                                  |
| `Enter`                      | Open/drill into the selected item             |
| `Escape`                     | Back, close, or clear filter                  |
| `[` / `]` or `h` / `l`       | Previous / next tab in revisions and oplog    |
| `/`                          | Filter revisions, bookmarks, or files         |
| `ctrl+r`                     | Refresh                                       |
| `ctrl+x`                     | Toggle normal/diff layout                     |
| `ctrl+o`                     | Open recent repository                        |
| `ctrl+e`                     | Cycle diff engine                             |

### jj operations

| Key       | Action                                                                                     |
| --------- | ------------------------------------------------------------------------------------------ |
| `n` / `N` | New change / new menu                                                                      |
| `e`       | Edit change, or open selected file in editor from the files or detail panel                |
| `E`       | Open all files in editor from the files or detail panel                                    |
| `d`       | Describe, delete bookmark, discard file changes, or restore operation depending on context |
| `s`       | Squash                                                                                     |
| `a`       | Abandon                                                                                    |
| `r`       | Rebase, or rename bookmark in bookmarks                                                    |
| `S`       | Split                                                                                      |
| `D`       | Duplicate                                                                                  |
| `R`       | Resolve conflicts, or reset bookmark to origin in bookmarks and bookmark compare view      |
| `u` / `U` | Undo / redo                                                                                |
| `space`   | Toggle selection in revisions                                                              |
| `v`       | Visual selection in revisions                                                              |
| `f` / `F` | Git fetch / fetch menu                                                                     |
| `p` / `P` | Git push / push menu                                                                       |

### Diff and files

| Key                    | Action                                                              |
| ---------------------- | ------------------------------------------------------------------- |
| `-`                    | Toggle file tree/list in file view, or cycle diff engine in detail  |
| `v`                    | Toggle split/unified diff                                           |
| `w`                    | Toggle diff line wrapping                                           |
| `h` / `l` or `←` / `→` | Horizontal scroll when wrapping is off                              |
| `[` / `]`              | Previous / next hunk in detail                                      |
| `{` / `}`              | Previous / next file in detail                                      |

### Bookmarks and GitHub

| Key       | Action                                                                                         |
| --------- | ---------------------------------------------------------------------------------------------- |
| `c`       | Create bookmark                                                                                |
| `d`       | Delete bookmark                                                                                |
| `r`       | Rename bookmark                                                                                |
| `x`       | Forget bookmark locally                                                                        |
| `b`       | Set bookmark on selected revision                                                              |
| `m`       | Move bookmark                                                                                  |
| `C`       | Compare bookmark to origin                                                                     |
| `R`       | Reset bookmark to origin                                                                       |
| `-`       | Cycle bookmark views (local / remote / deleted)                                                |
| `o` / `O` | Open the PR for the selected revision or bookmark on GitHub (prompt / direct); a revision in trunk opens the commit |

## Built With

- [Blood](https://github.com/anomalyco/blood) - pre-alpha language
- [jj (Jujutsu)](https://github.com/martinvonz/jj) - Git-compatible VCS
- [Bun](https://bun.sh) - release and development scripts

## Related Projects

- [lazygit](https://github.com/jesseduffield/lazygit) - Git TUI
- [jjui](https://github.com/idursun/jjui) - Go-based jj TUI
- [lazyjj](https://github.com/Cretezy/lazyjj) - Rust-based jj TUI

## License

MIT
