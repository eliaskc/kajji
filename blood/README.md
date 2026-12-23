# kajji in Blood

kajji rewritten in [Blood](https://github.com/anomalyco/blood), next to the TypeScript app in `../src`. It is not released: the published kajji is still the TypeScript app, and nothing in the release workflow builds this directory.

## Run it

Install Blood (see its repository), then:

```sh
cd blood
blood toolchain install 0.0.20   # once; the version is pinned in package.blood
blood build -o kajji
./kajji                          # in a jj repository, or anywhere for the start screen
./kajji PATH_TO_REPO
```

It reads the same config file and recent-repositories file as the TypeScript app.

## What it has, and what it lacks

It covers the panels, the jj commands, the modals, the files view, pull request numbers with open and create, the start screen, and reloading when the repository changes.

Not there, compared with the TypeScript app:

- stacks (left out on purpose)
- the structural diff engine
- the CLI subcommands
- the what's-new screen and the recovery screen for broken repository metadata
- streaming a command's output while it runs (it appears when the command ends)

## Working on it

`AGENTS.md` in this directory has the commands, a short guide to Blood, and how the app is put together. `blood test`, `blood check` and `blood lint` should stay clean.
