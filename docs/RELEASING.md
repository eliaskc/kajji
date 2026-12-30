# Releasing kajji

One GitHub Actions workflow, [`release.yml`](../.github/workflows/release.yml), prepares and publishes releases. Run it manually on `main` and select an **action**:

| Action | Result |
|---|---|
| `prepare-and-release` (default) | The agent drafts the version and notes. The workflow commits them to `main` and publishes. No review. |
| `prepare-pr` | The agent drafts the version and notes and opens a PR from `release/next` with the `release` label. Merging the PR publishes. |
| `release` | Publish the version in `package.blood` on `main`. Use it after you prepare a release by hand, or to finish a failed release. |

**bump** (`auto`, `patch`, `minor`, `major`) applies to the two prepare actions. With `auto`, the agent decides.

Pull requests and pushes to `main` also run [`ci.yml`](../.github/workflows/ci.yml), which verifies the app, builds and smoke-tests all four targets, and runs the end-to-end terminal tests on Linux x64 and macOS arm64. Release runs repeat the verification and builds on the release commit.

```
propose ──► prepare-pr: open PR ──► merge PR (release label) ──► new run: verify ─┐
        └─► commit to main (after verify passes) ────────────────────────────────┤
release action ──────────────────────────────────────────────────────────────────┤
                                                                                 ▼
            source ──► build (×5 platforms) ──► smoke (×5) ──► publish npm ──► tag vX.Y.Z ──► GH release ──► Homebrew
```

## Jobs

1. **`propose`** (prepare actions only):
   - `scripts/prepare-release.ts context` collects every commit since the latest `vX.Y.Z` tag (subject, body, changed files). It fails if there are no commits, or if `package.blood` is ahead of the latest tag (a release is pending).
   - A pinned `pi` with read-only tools and no GitHub token reads [`.github/release-notes-prompt.md`](../.github/release-notes-prompt.md) and returns only `{ "version", "notes" }`.
   - The script validates the proposal: the version must be an allowed bump, the notes must use the `breaking`/`new`/`improved`/`fixed` sections in order, and commit links must point into the release range. With `auto`, a `0.x` release stays below `1.0.0`.
2. **`prepare-pr`**: applies the proposal on a fresh checkout and opens or updates the release PR. The proposal updates `package.blood`, `CHANGELOG.md`, and the generated `src/app/release_info.blood` (which embeds the version and changelog in the Blood app). Edit them on the branch if necessary.
3. **`verify`**: installs the Blood toolchain pinned in `package.blood` and a pinned `jj`, then runs `blood check`, `blood lint`, `blood test`, the `lint`, `test` and `check` scripts in `scripts/package.json`, and `bun scripts/stamp.ts --check`. For `prepare-and-release` it runs on the base commit at the same time as `propose`, so a failure does not leave a release commit on `main`.
4. **`commit`** (`prepare-and-release` only): applies the proposal and pushes `release: vX.Y.Z` to `main`. The commit includes `package.blood`, `CHANGELOG.md`, and `src/app/release_info.blood`. The push is not forced, so it fails if `main` moved during the run. Then run the workflow again.
5. **`source`**: resolves the commit and version, and checks that `CHANGELOG.md` has a section for the version. It fails if the tag already exists at a different commit.
6. **`build`**: compiles the binary with `bun run scripts/build.ts --target <target>`. Blood only publishes compiler toolchains for macOS arm64, Linux x64, Linux arm64, and Windows x64, so both macOS binaries are built on `macos-26` (`darwin-x64` is cross-compiled) and the Linux binaries are built on `ubuntu-22.04` and `ubuntu-22.04-arm` for older glibc. `windows-x64` is built on `windows-latest` with Microsoft's runtime linked in, so `kajji.exe` needs no Visual C++ package. Clang 16+ is required; Ubuntu 22.04 runners install Clang 16 from apt.llvm.org when needed.
7. **`smoke`**: downloads each uploaded platform package and runs `kajji --version` on a runner of that architecture, including `macos-26-intel` for the cross-compiled `darwin-x64` binary. The output must contain the release version.
8. **`publish`**: publishes the 6 npm packages, then tags the commit as `vX.Y.Z`, creates the GitHub release, and updates Homebrew. The tag is created only after npm publish succeeds.

## Recovery

Every publish step is safe to re-run: `publish.ts` skips package versions that already exist, the tag step accepts a tag that already points at the release commit, and the GitHub release step overwrites assets. After a partial failure, use **Re-run failed jobs**, or run the workflow with the `release` action.

A version that reached npm cannot be published again. To fix a bad release, merge the fix and prepare a new release.

## Blood toolchain

The compiler version is pinned by `toolchain: "X.Y.Z"` in [`package.blood`](../package.blood). The workflows read that pin (no second copy in workflow files), cache `~/.blood/toolchains/vX.Y.Z` and `~/.cache/blood`, and install the compiler with Blood's own installer from the matching release tag, which verifies the archive against the release's `SHA256SUMS.txt`. `scripts/build.ts` passes `--release` to `blood build`, maps `darwin-*` targets to Blood's `macos-*` names, and refuses to build targets the host cannot build.

`blood check`, `blood test`, and `blood build` need Clang 16+. Ubuntu 22.04 ships Clang 14, so the Linux jobs fall back to the LLVM apt repository when no Clang 16+ is installed. macOS 26 runners have Apple Clang 16+ with Xcode Command Line Tools.

The created `src/app/release_info.blood` is generated by `scripts/stamp.ts` from `package.blood` and `CHANGELOG.md`; never edit it by hand. Run `bun scripts/stamp.ts` after changing either file, and `bun scripts/stamp.ts --check` in CI verifies it is current. `scripts/prepare-release.ts apply` regenerates it along with the version and changelog.

## Configuration

| Name | Kind | Notes |
|---|---|---|
| OpenCode service account | OIDC, no secret | `propose` exchanges its GitHub OIDC token for a short-lived OpenCode token. The service account must trust this repository. Its client ID is in `release.yml`; set the `OPENCODE_CLIENT_ID` variable to use another. |
| `OPENAI_API_KEY`, `ANTHROPIC_API_KEY` | secret (optional) | Only if `RELEASE_PI_MODEL` uses those providers. |
| `HOMEBREW_TAP_TOKEN` | secret | Push access to `eliaskc/homebrew-tap`. |
| `RELEASE_PI_MODEL` | variable (optional) | `provider/model` for release notes. Default: `opencode/claude-opus-5-5`. |
| `RELEASE_PI_VERSION` | variable (optional) | Exact pi version. Default: the version pinned in `release.yml`. |

Bun and jj versions are pinned in the workflow `env` block (`BUN_VERSION`, `JJ_VERSION`); Node for `propose` is set by `actions/setup-node` (`24`). The Blood version comes from `package.blood`.

`prepare-and-release` pushes to `main` with `GITHUB_TOKEN`. If you enable branch protection on `main`, allow GitHub Actions to bypass it, or use `prepare-pr`.

npm publishing uses OIDC trusted publishing instead of a repository secret. Configure GitHub Actions as the trusted publisher for each of `kajji`, `kajji-darwin-arm64`, `kajji-darwin-x64`, `kajji-linux-arm64`, `kajji-linux-x64`, and `kajji-windows-x64` with:

- Organization or user: `eliaskc`
- Repository: `kajji`
- Workflow filename: `release.yml`
- Allowed action: `npm publish`

A new package must exist on npm before it can have a trusted publisher. Publish a first version by hand, then run:

```bash
npm trust github kajji-windows-x64 --file release.yml --repo eliaskc/kajji --allow-publish
```

## Verify after release

```bash
npm install -g kajji@<version>
kajji

curl -fsSL https://kajji.sh/install.sh | bash
~/.kajji/bin/kajji
```

## Stats

```bash
curl -s https://api.npmjs.org/downloads/point/last-week/kajji | jq
curl -s https://api.npmjs.org/downloads/point/last-month/kajji | jq
gh release view v<version> --json assets --jq '.assets[] | "\(.name): \(.downloadCount)"'
gh release list
```

**Web dashboards**:
- https://www.npmjs.com/package/kajji
- https://npm-stat.com/charts.html?package=kajji

## Local fallback

If GH Actions is down or you need to ship from your machine, the original local flow still works, with one change: Blood builds Linux binaries on Linux and has no Intel Mac compiler toolchain, so one machine cannot build all four targets.

```bash
# 1. Regenerate the embedded release info after editing package.blood / CHANGELOG.md
bun scripts/stamp.ts
bun scripts/stamp.ts --check

# 2. Build every target this host can build
bun scripts/build.ts
#   Apple Silicon: dist/kajji-darwin-arm64 and dist/kajji-darwin-x64
#   Linux:         the host's own target (linux-x64 or linux-arm64)
#   Windows:       dist/kajji-windows-x64
#   A single target: bun scripts/build.ts --target darwin-arm64

# 3. For the other targets, assemble dist/kajji-<target> (for example from the
#    build job's uploaded artifacts) and publish the complete dist/ to npm,
#    create the GitHub release archives, tag, and update the tap.

# 4. Review CHANGELOG.md, commit it, and publish the prepared version
bun run scripts/publish.ts --skip-build
```

The full workflow also updates the GitHub release, tag, and Homebrew tap. `bun run scripts/release.ts <version>` runs the same host build followed by `publish.ts`, so it needs the targets for the other systems already present in `dist/`.

## Troubleshooting

- **`propose` failed at "Collect release context".** Either there are no commits since the latest tag, or `package.blood` is ahead of the latest tag. For the second case, run the `release` action to finish the pending release.
- **`propose` failed at "Validate proposal".** The agent returned an invalid proposal. The log shows the reason. Run again, set `bump` explicitly, or change `RELEASE_PI_MODEL`.
- **`commit` or `prepare-pr` failed with "Release context changed", or the push was rejected.** `main` moved during the run. Run the workflow again.
- **`verify` failed on `bun scripts/stamp.ts --check`.** Run `bun scripts/stamp.ts` locally and commit `src/app/release_info.blood`.
- **`verify` or `build` failed in `blood` with a Clang error.** The runner needs Clang 16+; the workflow installs it on Linux when missing. On a local machine, install Clang 16+ and put it on `PATH`.
- **`build` failed with "Cannot build ... on ...".** Build macOS targets on an Apple Silicon Mac Linux targets on the matching Linux architecture, and `windows-x64` on Windows, or let CI run the matrix.
- **Wrong bump or wording after `prepare-and-release`.** Edit the GitHub release notes and `CHANGELOG.md` by hand. Use `prepare-pr` when you want to review first.
- **`publish` did not run.** It needs `verify`, all five builds, and all five smoke tests to pass. Re-run failed jobs.
- **Wrapper `kajji` package failed to publish but platform packages succeeded.** `publish.ts` deliberately skips the wrapper if any platform publish failed (so users never get a broken `npm i kajji`). Fix the platform package(s) and re-run.
