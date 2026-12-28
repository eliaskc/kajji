# kajji in Blood

kajji rewritten in [Blood](https://github.com/anomalyco/blood), next to the TypeScript app in `../src`. It is not released: the published kajji is still the TypeScript app, and nothing in the release workflow builds this directory.

## Run it

Install Blood (see its repository), then:

```sh
cd blood
blood toolchain install 0.0.26   # once; the version is pinned in package.blood
blood build -o kajji
./kajji                          # in a jj repository, or anywhere for the start screen
./kajji PATH_TO_REPO
```

It reads the same config file and recent-repositories file as the TypeScript app.

## What it has, and what it lacks

It covers the panels, the jj commands, the modals, the files view, both diff engines (line diff and Difftastic), pull request numbers (links in terminals that support them) with open and create, the start, recovery and what's-new screens, reloading when the repository changes, and the `changes`, `comment` and `uninstall` subcommands.

Not there, compared with the TypeScript app:

- stacks (left out on purpose)
- the `jj-formatter` diff engine (the config value is accepted and shows the line diff)
- the what's-new screen needs a `CHANGELOG.md` next to the binary, or its path in `KAJJI_CHANGELOG`, and a version that matches an entry in it

## Working on it

The code is in `src/`, with tests next to it, and `scripts/` has the screenshot, benchmark and scratch-repository helpers. `AGENTS.md` in this directory has the commands, a short guide to Blood, and how the app is put together. `blood test`, `blood check` and `blood lint` should stay clean.
