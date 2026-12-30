# kajji Agent Guidelines

Follow the Boy Scout rule:
- For minor things, just improve them
- For larger improvements, lift to the user before expanding scope
- If you see a lack of testing in an area, offer to add

## Task management

Project work may be tracked in [GitHub Issues](https://github.com/eliaskc/kajji/issues), but do not create new issues unless the user explicitly asks.

- Do not create GitHub issues proactively for bugs, features, improvements, or follow-up work
- Check existing issues only when the user asks, or when needed to reference issue-specific work
- Use labels when creating issues by explicit request: `bug`, `feature`, `needs-exploration`, `ui-polish`, `tech-debt`, `docs`
- Use Conventional Commits, but prefer unscoped types with specific subjects (`feat: add hunk navigation`, `fix: prevent file tree loops`, `refactor: unify modal keybinds`)
- Scopes are optional, not forbidden. Use one when it adds context that a concise subject would otherwise lack, especially for package-specific changes; avoid scopes that merely repeat an area already clear from the subject
- Reference issues in commit messages only when applicable and requested, or when already part of the task
- Close issues only when explicitly asked, or when completing work that the user clearly tied to an existing issue

## Layout

kajji is written in [Blood](https://github.com/anomalyco/blood), a pre-alpha language. Everything in `src/` is Blood, including the TUI (`tui` package). `package.blood` pins the compiler.

- `src/`: the app. `package.blood` also holds the released version.
- `scripts/`: everything in TypeScript, run with Bun, with its own `package.json`: release tooling (`build.ts`, `prepare-release.ts`, `publish.ts`, `update-homebrew-tap.ts`), development helpers (`shot.ts`, `fixture.sh`, `compare.py`, `bench.ts`), the npm wrapper (`npm/`) and tests. `scripts/tests/`: tests for the release scripts. Run `bun install --cwd scripts` once.
- `tests/`: a separate Blood package that tests from the outside: terminal workflows against the built app (`workflows_tests.blood`, driver in `terminal.blood`) and the site's `install.sh`. It is separate so that `blood test` in the root needs no built app.
- `site/public/`: kajji.sh (`install.sh`, `install.ps1` for Windows, `schema.json`).

Blood is new: you have not seen it before, so do not guess syntax. Copy the patterns below and the code already in `src/`, and compile often.

## Commands

Run these from the repository root. `blood` is at `~/.blood/bin/blood`: run `export PATH="$HOME/.blood/bin:$PATH"` first. `package.blood` pins the compiler version (`toolchain`); `blood toolchain install VERSION` fetches it.

```sh
blood check                      # types and ownership for the whole package, about 2 seconds
blood check src/panels/log/log.blood   # one file
blood test                       # all tests
blood test src/panels/log        # the tests in one folder
blood test -k 'part of a test name'
blood build -o kajji             # the binary, ./kajji (ignored by git)
blood show --docs tui.View.rich  # docs and source of one definition
blood map --sig 'tui.*'          # signatures in a package: also 'terminal.*', 'ui.tokens.*', 'syntax.*', 'std.text.*'
blood guide list                 # built-in guides: language, ownership, effects, traps, testing, ui
```

Several agents work here at the same time, each on its own files. A full `blood check` also reports errors in files that aren't yours. Fix only your own files. If someone else's file is broken, check your own with `blood check yourfile.blood` and carry on. Never edit a file you don't own. If you need a change in one, say so in your final report.

To see the real app, build it and take a text screenshot:

```sh
bun scripts/shot.ts --cols 120 --rows 36 type:jj press:Enter wait:500 shot type:v
```

Without `--cwd` the app opens this repository, which is real work: only look at it, never press keys that run jj commands in it (new, edit, describe, squash, abandon, rebase, undo, bookmark changes, fetch, push). To try those, make a scratch repository and point the app at it:

```sh
sh scripts/fixture.sh "$TMPDIR/kajji-scratch-$$"
bun scripts/shot.ts --cwd THAT_DIR type:n wait:500
```

The scratch repository has five revisions, bookmarks `main` and `feature/greeting`, a side branch, and a diff with added, changed and deleted files. Do not run `jj` or `git` commands that change this repository yourself either, and do not commit.

Steps: `type:TEXT`, `press:KEY` (`Enter`, `Escape`, `Tab`, `Up`, `Down`, `Control+X`), `wait:MS`, `text:TEXT` (wait for text), `shot`. The final screen is always printed. `--svg FILE` saves the final screen with its colors (run with `env -u NO_COLOR TERM=xterm-256color COLORTERM=truecolor`). A `wait` never returns while an animation is on screen (the start screen, an empty revision, a running command). `bun scripts/bench.ts --ts PATH_TO_TS_KAJJI --cwd REPO` measures startup, memory and CPU against the last TypeScript release: download the 0.20.1 binary from GitHub.

The tests in `tests/` start the built app in a pseudo-terminal (`pty`) and read its screen through a terminal emulator (`vt`). Build first, then run them after a change to a workflow (about 30 seconds). Wait for what should appear with `k.see([...])`, `k.see_only([...], [...])` or `k.eventually(...)`, not for time to pass. Set `KAJJI_E2E_BIN` to an absolute path to test another binary.

```sh
blood build -o kajji && (cd tests && blood test)
```

`scripts/compare.py` compares two binaries through a pseudo-terminal: key latency, CPU, memory and output. Its header says how. Run it on copies of repositories, with nothing else heavy going on.

Source of the packages we depend on is in the shared cache, `~/.cache/blood/v1/pkgs/*/` (read-only; other versions are there too, so match the hash in `package.lock`, or use `blood show NAME`): `tui` (`view.blood`, `leaves.blood`, `style.blood`, `input.blood`, `harness.blood`, `README.md`), `terminal`, `ui.tokens`, `syntax`, `fuzzy`. Read it when you need to know how something behaves. For the language itself, clone https://github.com/anomalyco/blood at the tag named by `toolchain` in `package.blood` into a temporary directory (`skills/blood/SKILL.md`, `skills/blood/references/language.md` and `traps.md`, `docs/guide/`, `std/`).

## Blood in two minutes

```blood
namespace kajji                      // every file here starts with this. There are no imports.

/// Doc comments use three slashes. `/* */` does not exist.
pub struct Row {
    name: str                        // one field per line, no commas needed
    count: u64 = 0                   // a default lets you leave the field out
}

@derive(Copy, Eq, Show)
pub enum Kind {
    Plain
    Named { id: u64 }                // build: Kind.Named { id: 1 } or .Named(1) for one field
}

pub fn Row.label(r: Row) -> str {    // a method: call it as r.label()
    "${r.name} (${r.count + 1})"     // $name or ${expr} in strings. No + on strings.
}

pub fn total(rows: Vec<Row>) -> u64 {
    let sum: u64 = 0                 // `let` is mutable. `let mut` does not exist.
    for r in rows { sum += r.count } // borrows each item
    for i in 0..rows.len() { sum += rows[i].count }
    sum                              // the last expression is the result. No semicolons.
}
```

- **Numbers:** `u8 u16 u32 u64 i64 f64`. No `usize`. There is no `as`: convert with `x.to_u64()`, `x.to_u32()`, `x.to_u16()`, `x.to_i64()`. Arithmetic needs both sides the same type and traps on overflow, so check before you subtract: `if a > b { a - b } else { 0 }`. Give a literal a type when nothing else does: `let n: u64 = 0` or `0u64`.
- **Parameters** borrow read-only unless marked. `fn f(mut s: State)` changes the caller's value and is called `f(mut s)`. `fn f(move x: Vec<str>)` takes ownership and is called `f(move x)`. A method call supplies `mut` for the receiver itself: `v.push(x)`.
- **Ownership:** `str`, `Vec` and structs holding them are not `Copy`. To keep a copy write `.clone()`. A string literal passed where an owned `str` is stored needs `.clone()` too if the compiler asks (`title: title.clone()`). Reading a field of a borrowed struct into a new owner also needs `.clone()`: `let name = s.commits[i].change_id.clone()`.
- **Option and errors:** `.Some(x)`, `.None`. `if opt is .Some(v) { ... }`. `let .Some(v) = opt else { return }`. `a ?? fallback` gives the fallback for `.None` or a failure. A function that can fail says `fails { E }`, is called with `?` to pass the failure on, or `try { f()? } catch { E { .. } => fallback }`.
- **Match:** `match x { .A => 1, .B { id } => id, _ => 0 }`. It must cover every case. On an owned value with payloads you want to move out, write `match move x`.
- **Strings:** `s.len()` (bytes), `s.byte(i) -> u8`, `s.is_empty()`, `s.starts_with(t)`, `s.ends_with(t)`, `s.contains(t)`, `s.find(t) ?? fallback` (byte offset, fails `NotFound`), `s.trim()`, `s.split(",") -> Vec<str>`, `s.lines() -> Vec<str>`, `s.replace(a, b)`, `s.push(t)`, `s.str_width()` (terminal cells), `std.num.parse_u64(s) ?? 0`. A slice must name its type: `let part: view str = s[a..b]` (byte offsets, must be on character boundaries). To build text byte by byte use `std.bytes.Bytes.new()`, `.push_byte(b)`, `.push_str(s)`, then `std.text.from_utf8_lossy(b.view_of())`. Character literals are ASCII numbers typed by their slot: `s.byte(i) == '['`, `let esc: u8 = 27`.
- **Vec:** `let xs: Vec<str> = []`, `xs.push(x)`, `xs.len()`, `xs[i]` (traps when out of range, so check first), `xs.clear()`, `xs.contains(x)`, `xs.truncate(n)`, `xs.sort_by { a, b => a.name.cmp(b.name) }`. No `xs.first()` or `xs.last()`: use `xs[0]` and `xs[xs.len() - 1]` after checking the length. `Map.new()`, `m.insert(k, v)`, `m.get_view(k)` gives `Option<view V>`, `m.contains(k)`.
- **`if` with different branch types** needs a type on the binding: `let parts: Vec<str> = if a { x.split("+") } else { [] }`.
- **Closures** can only be passed straight into a call. They cannot be stored in a variable or a field. `v.col(box) { mut v => ... }`, `xs.sort_by { a, b => ... }`. Inside `if`/`while`/`for` headers, wrap a call that takes a closure in parentheses.
- **Names are global to the package.** Every file is `namespace kajji`, so two files cannot both define `fn helper` even when it is `priv`. Start every function, const and type you add with your module's prefix (`log_`, `detail_`, `jj_`, `modal_`, ...). Write `pub` or `priv` on everything new.
- **Tests** go next to the file, in `yourmodule_tests.blood`: `test "what it checks" { assert a == b }`. A test needs at least one `assert`.

Things that trip people up:

- `[]` typed by its slot is an empty `Vec`. `["a", "b"]` is a `Vec<str>` when the slot says so: `let args: Vec<str> = ["log", "-r", rev.clone()]`.
- One statement per line. `{}` is an empty block.
- `for x in xs` while changing `xs` inside the loop is refused: loop over indices instead.
- You cannot move out of an index (`move v[i]`). Clone it, or use `std.mem.take(mut v[i])` / `std.mem.replace(mut v[i], move x)`.
- A `match` arm that is a block with statements ends in its value: `.A => { s.x = 1; true }` is two lines in real code, the last one being `true`.
- Enum values compare with `==` only when the enum derives `Eq`. Otherwise use `x is .Variant`.
- `"$name"` interpolates. Write `$$` for a literal dollar sign.
- When the compiler says `[lower] unsupported construct: callee_facts`, an earlier error in a function you call is the real one. Fix the first error first.

## The TUI

`tui` is a retained-frame toolkit: `draw` describes the whole screen from the state every frame. Layout is in whole cells.

```blood
pub fn thing_draw(s: State, mut v: tui.View<Msg>, r: Rect) {
    v.col_keyed("thing", tui.Box { width: .fixed(r.w), height: .fixed(r.h) }) { mut v =>
        v.text("plain text", tui.TextOptions { width: .Fill, foreground: s.pal.text })
        v.text_untrusted(from_jj, tui.TextOptions { foreground: s.pal.text_muted })   // any text that came from outside
        v.row(tui.Box { width: .Fill, height: .fixed(1), gap: 1 }) { mut v =>
            v.text("left")
            v.spacer(.Fill, .fixed(1))
            v.text("right", tui.TextOptions { foreground: s.pal.accent, bold: true })
        }
        v.rich(tui.TextOptions { width: .Fill, background: s.pal.selection_background }) { mut v =>
            v.span("one ", tui.Style { foreground: s.pal.brand })
            v.span("two", tui.Style { bold: true })
        }
    }
    v.on_click(Msg.FocusPanel { focus: Focus.Log })   // attaches to the container just closed
}
```

- Sizes: `.Hug` (default), `.Fill`, `.fixed(n)` with `n: u16`. `tui.Box` fields: `width height background border border_color padding gap align justify clip`. `tui.TextOptions` fields: `width height foreground background bold dim italic underline wrap cut align`. `tui.Style` (for spans): `foreground background bold dim italic underline attributes`. Borders: `.Rounded`, `.Single`. Padding: `tui.Insets.all(1)`, `.x(1)`, `.y(1)`.
- A text leaf is one row tall unless `wrap: true`. Text wider than its box is cut with `…`.
- `v.col`, `v.row`, `v.box` need no key. `v.col_keyed(key, ...)` gives the container an identity, which it needs for `on_click`. Inside a loop, wrap each item in `v.indexed(i) { mut v => ... }` when it has keyed children.
- `v.width()` and `v.height()` are the screen size in cells.
- **We do not use `v.scroll`.** Each panel is given its `Rect` and draws exactly the rows that fit, starting from a `top` offset stored in `State`. That keeps long lists and big diffs fast, and puts scrolling in our hands. Use `kit_window` (keep a selection visible), `kit_scroll` (move by a delta) and `kit_scrollbar`.
- Colors come from `s.pal` (`ui/theme.blood`). Never write a color literal in a panel. Colors that jj printed arrive inside `Text` spans.
- `draw` may run several times per frame, so it must not change the state (except `modal_draw`, which needs `mut` for the text field).

Testing a view without a terminal:

```blood
test "the panel lists revisions" {
    let s = test_state()                      // app_tests.blood: two commits and one bookmark
    let app = tui.TestApp.new<Msg>(100, 30)
    app.draw { mut v => app_draw(mut s, mut v) }
    assert app.contains("aaaa first")
    assert app.row(0).contains("1 Revisions")
}
```

Keys in tests: `terminal.Event.Key { code: 'j', mods: 0, kind: terminal.KEY_PRESS }`, with `terminal.KEY_ENTER`, `KEY_ESCAPE`, `KEY_UP`, `KEY_DOWN`, `KEY_TAB`, `KEY_BACKSPACE` and `terminal.MOD_CTRL`, `MOD_SHIFT`, `MOD_ALT`. Feed one with `app_event(mut s, ev, b"")`. Set `s.layout = layout_compute(100, 30, s)` first when the handler needs panel heights.

## How the app fits together

The sources are in `src/`. Folders are only for finding things: every file is `namespace kajji`, so any file can call any other without an import, and moving a file changes nothing else. Tests sit next to what they test, as `*_tests.blood`.

| Folder | What it holds |
|---|---|
| `src/main.blood` | `main`: opens the repository, starts the threads, runs the UI, and restarts it after an interactive command or a repository switch |
| `src/app/` | The shell. `host` (home and temporary folders, the environment, and what differs on Windows), `local_state` (kajji's own files, read by the worker), `types` (data: `Text`, `Commit`, `Detail`, …), `state` (`State`, `Msg`, `Req`, `Act`, and the `State.request_*` and `State.run_op` helpers), `app` (`app_draw`, `app_update`, `app_event`), `layout`, `worker`, `commands` (the command table and key matching), `config`, `repos` (recent repositories), `animation` (the ticker), `auto_refresh` |
| `src/actions/` | What every action does: `perform` (runs an `Act`, and `op_done`), `open` (opens the modals), `submit` (`modal_submit`), `bookmark_origin` (comparing a bookmark with its remote) |
| `src/jj/` | Running `jj` and reading what it prints, with its colors (`ansi`) |
| `src/diff/` | `parse` (git diffs into `DiffFile`s) and `structural` (Difftastic) |
| `src/github/` | `pull_requests` (open and create) and `pr_numbers` (the background fetch and the `#N` markers) |
| `src/ui/` | Shared drawing: `theme` (`Palette`), `kit` (the `kit_*` widgets), `status_bar`, `filter_bar` (the `/` input row), `wave` (the background of the full screens) |
| `src/panels/` | `log/` (panel 1: revisions, files, oplog), `bookmarks`, `detail/` (panel 3: `rows` decides what the rows are, `header` and `diff` draw them, `scroll` moves), `command_log`, `files_view` (the files layout and the editor), `file_tree` |
| `src/modals/` | `modal` draws the open one and hands it its keys; one file per kind, and `text` for styled titles |
| `src/screens/` | Full screens: `start` (outside a repository), `recovery` (broken or stale repository), `repair` (replacing broken metadata), `whats_new` |
| `src/cli/` | The subcommands (`changes`, `comment`, `uninstall`), dispatched at the top of `main` |

The flow:

1. A key arrives in `app_event`. If a modal is open it goes to `modal_event`. Otherwise `command_for(s.ctx(), ev)` finds the `Act` and `perform(mut s, act)` runs it.
2. `perform` offers the act to the focused panel first (`log_act`, `bookmarks_act`, `detail_act`, `command_log_act`). A panel returns `true` when it handled it. Panels handle moving around and changing the view. Everything else (jj commands, opening modals, focus, quit) is handled in `src/actions/`.
3. Nothing on the UI thread runs `jj`. Code pushes a `Req` to `s.outbox` (use `s.request_log()`, `s.request_detail(false)`, `s.request_refresh()`, `s.run_op(args)`), the worker thread runs it and sends back a `Msg`, and `app_update` stores the result and calls the panel's `*_loaded(mut s)`.
4. To run a program other than a plain `jj` command, push `Req.Run { tag, program, args }`. The answer is `Msg.Ran` with the same tag, routed by the tag's prefix (`github.`, `repos.`, `bookmark.`, `log.`) to that module's `*_ran` function.
5. A command that needs the terminal (`jj split`) calls `s.run_interactive(args)`, and the editor `s.run_editor(run)`. To open another repository, set `s.switch_repo` and `s.quit`. `main` handles both after the screen closes, then shows the app again.
6. Animations redraw on `Msg.Tick`, sent by a ticker thread that only runs while `animation_active(s)` is true. Draw functions take the time from `s.anim_ms`. An idle screen must not tick.
7. A mouse click reaches a widget's `on_click` message (`Msg.PickCommit { index }` and so on), handled in `app_update`. The wheel calls the `*_wheel(mut s, down)` of the panel under the pointer.

Rules that keep the app consistent:

- kajji also runs on Windows. Write paths with `/` everywhere and pass those that come from outside through `host_slashes`. Get the home folder from `host_home()`. Don't start `/bin/sh`, `env`, `cp` or other Unix tools: do it in Blood, on the worker. The exception is what the user wrote for a shell (hooks, the editor setting).
- Every list selects, scrolls and shows its scrollbar the same way, through the `kit_*` helpers.
- Every modal uses `kit_modal`, with the same keys: `enter` confirms, `escape` cancels, `j`/`k` and the arrows move.
- Every command is a row in `commands()`. The status bar and the palette only show what is in the table.
- When the kit lacks something that two modules would need, say so in your report rather than adding a private copy.

Function signatures in the stub files are the contract between modules. Keep them as they are. Add what you need beside them.

## Working next to other agents

Several agents edit this package at the same time, each owning some files. In files you don't own, make only small additions (a field, an enum case, a table row, one call), with the edit tool and a short unique anchor, never a rewrite, and read the file again right before you edit it. When `blood check` fails in a file you don't own, another agent is probably mid-edit: wait a little and run it again before you look into it. Never revert or "fix" code that isn't yours; report it.
