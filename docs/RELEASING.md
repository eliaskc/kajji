# Releasing kajji

One GitHub Actions workflow, [`release.yml`](../.github/workflows/release.yml), prepares and publishes releases. Run it manually on `main` and select an **action**:

| Action | Result |
|---|---|
| `prepare-and-release` (default) | The agent drafts the version and notes. The workflow commits them to `main` and publishes. No review. |
| `prepare-pr` | The agent drafts the version and notes and opens a PR from `release/next` with the `release` label. Merging the PR publishes. |
| `release` | Publish the version in `package.blood` on `main`. Use it after you prepare a release by hand, or to finish a failed release. |

**bump** (`auto`, `patch`, `minor`, `major`) applies to the two prepare actions. With `auto`, the agent decides.

The workflow verifies, builds and smoke-tests five targets, publishes to npm, and only then tags, creates the GitHub release and updates Homebrew.

`src/app/release_info.blood` is generated from `package.blood` and `CHANGELOG.md`. Run `bun scripts/stamp.ts` after changing either; CI checks it.

## Recovery

Every publish step is safe to re-run: `publish.ts` skips package versions that already exist, the tag step accepts a tag that already points at the release commit, and the GitHub release step overwrites assets. After a partial failure, use **Re-run failed jobs**, or run the workflow with the `release` action.

If the push to `main` or the release context check fails, `main` moved during the run: run the workflow again.

A version that reached npm cannot be published again. To fix a bad release, merge the fix and prepare a new release.

## Configuration

| Name | Kind | Notes |
|---|---|---|
| OpenCode service account | OIDC, no secret | `propose` exchanges its GitHub OIDC token for a short-lived OpenCode token. The service account must trust this repository. Its client ID is in `release.yml`; set the `OPENCODE_CLIENT_ID` variable to use another. |
| `OPENAI_API_KEY`, `ANTHROPIC_API_KEY` | secret (optional) | Only if `RELEASE_PI_MODEL` uses those providers. |
| `HOMEBREW_TAP_TOKEN` | secret | Push access to `eliaskc/homebrew-tap`. |
| `RELEASE_PI_MODEL` | variable (optional) | `provider/model` for release notes. Default: `opencode/claude-opus-5-5`. |
| `RELEASE_PI_VERSION` | variable (optional) | Exact pi version. Default: the version pinned in `release.yml`. |

`prepare-and-release` pushes to `main` with `GITHUB_TOKEN`. If you enable branch protection on `main`, allow GitHub Actions to bypass it, or use `prepare-pr`.

npm publishing uses OIDC trusted publishing instead of a repository secret. Configure GitHub Actions as the trusted publisher for each of `kajji`, `kajji-darwin-arm64`, `kajji-darwin-x64`, `kajji-linux-arm64`, `kajji-linux-x64`, and `kajji-windows-x64` with:

- Organization or user: `eliaskc`
- Repository: `kajji`
- Workflow filename: `release.yml`
- Allowed action: `npm publish`

A new package must exist on npm before it can have a trusted publisher. Publish a first version by hand, then run:

```bash
npm trust github PACKAGE --file release.yml --repo eliaskc/kajji --allow-publish
```

## Without GitHub Actions

No single machine can build all five targets: Blood builds Linux binaries only on Linux of the same architecture, the Windows one on Windows, and both macOS binaries on Apple Silicon. Run `bun scripts/build.ts` on each host, collect the results in one `dist/`, then run `bun run scripts/publish.ts --skip-build`. Tag, create the GitHub release and update the Homebrew tap by hand.
