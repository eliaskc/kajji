# kajji

A TUI for jj, written in [Blood](https://github.com/anomalyco/blood), a pre-alpha language. `src/` is the app, `tests/` a separate Blood package with terminal workflows against the built app, `scripts/` the TypeScript (Bun) release and development tools, `site/public/` is kajji.sh.

Fix small things you come across. Ask before you widen the scope, and offer tests where they are missing.

## Commits and issues

- Conventional Commits, usually without a scope: `fix: prevent file tree loops`. Use a scope only when it adds something the subject doesn't say.
- Don't create or close GitHub issues unless the user asks.

## Working next to other agents

Several agents edit this package at the same time, each owning some files.

- In a file you don't own, make only small additions (a field, an enum case, a table row, one call), with a short unique anchor, and read the file again right before the edit. Report anything bigger, and never revert or fix code that isn't yours.
- When `blood check` fails in someone else's file, they are probably mid-edit. Check your own with `blood check yourfile.blood` and carry on.
- Don't commit, and don't run `jj` or `git` commands that change this repository, unless the user asks.

## Commands

`blood` is in `~/.blood/bin`. `package.blood` pins its version; `blood toolchain install VERSION` fetches it.

```sh
blood check [FILE]               # types and ownership
blood test [DIR] [-k 'name']     # tests sit next to the code, as *_tests.blood
blood build -o kajji && (cd tests && blood test)   # terminal workflows, about 30 seconds
bun scripts/shot.ts --cols 120 --rows 36 type:jj press:Enter wait:500   # the real app as text; steps are in the header
sh scripts/fixture.sh "$TMPDIR/kajji-scratch-$$"   # a scratch repository
```

- **Without `--cwd`, `shot.ts` opens this repository, which is real work: only look.** For keys that run jj commands (new, describe, abandon, rebase, undo, push, …), pass `--cwd` with a scratch repository.
- `wait` in `shot.ts` never returns while something is animating: the start screen, an empty revision, a running command.
- In `tests/`, wait for what should appear (`k.see`, `k.eventually`), not for time to pass.

## Blood

You haven't seen this language before, so don't guess the syntax. Copy the code in `src/`, compile often, and read `blood guide language`, `ownership`, `traps` and `ui`. `blood show --docs tui.View.rich` prints the docs and source of a definition, and `blood map --sig 'tui.*'` the signatures in a package.

- Every file is `namespace kajji`, so names are global, even `priv` ones. Start each one with its module's prefix (`log_`, `detail_`, `jj_`, …), and write `pub` or `priv` on it.
- Arithmetic traps on overflow: check before you subtract from an unsigned number.
- `[lower] unsupported construct: callee_facts` means that a function you call has an error. Fix the first error first.

## Rules that keep the app consistent

- The UI thread never runs `jj` or another program. Push a `Req` (`s.request_*`, `s.run_op`, `Req.Run`), and the worker answers with a `Msg`.
- `draw` can run several times per frame, so it must not change the state. Only `modal_draw` may.
- An idle screen must not tick. Animations run only while `animation_active(s)`.
- We don't use `v.scroll`. A panel draws only the rows that fit, from a `top` offset in `State`, which keeps long lists and big diffs fast. Use `kit_window`, `kit_scroll` and `kit_scrollbar`.
- Colors come from `s.pal`, never from a literal in a panel. Draw text from outside with `v.text_untrusted`.
- Modals use `kit_modal`. `enter` confirms, `escape` cancels, and `j`/`k` and the arrows move.
- kajji also runs on Windows. Write paths with `/`, pass those from outside through `host_slashes`, and get the home folder from `host_home()`. Don't start `/bin/sh`, `env`, `cp` or other Unix tools: do it in Blood, on the worker. The exception is what the user wrote for a shell (hooks, the editor setting).
- Every command is a row in `commands()`; the status bar and the palette show only what is there.
- When two modules need something the kit lacks, add it to the kit, not as private copies.
