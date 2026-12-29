# kajji in TypeScript

This folder is the TypeScript app that kajji used to be. It is kept for reference and is not released. The released kajji is the Blood app at the repository root.

## Run

Requires [Bun](https://bun.sh) and `jj` on your PATH.

```bash
cd ts
bun install
bun dev
```

Run `bun cli` to start without watch mode. Configuration uses the same `~/.config/kajji/config.json` file as the Blood app.

## Tests

Run the unit tests from `ts/`:

```bash
bun test
```

The terminal workflows live at the repository root. Run them against this app from the repository root:

```bash
bun install
KAJJI_E2E_TS=1 bun run test:e2e
```

See `AGENTS.md` for build, test, benchmark and schema commands, and `docs/` for the TypeScript design notes and specs.
