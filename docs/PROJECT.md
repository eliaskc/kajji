# Scope and ideas

kajji should be an excellent jj TUI, not an "everything TUI" or an AI assistant.

## Out of scope

- **AI features** (explaining changes, picking hunks, running jj actions, reviewing PRs). They need new UX flows, and external agents do them better. Generating a commit message from the diff is the one possible exception.
- **PR management** (lists, approving, merging, a PR mode). A read-only import of PR comments could fit into [review](./specs/review.md).
- **GitHub PR stacking.** It was removed with the TypeScript app.
- **CLI wrappers for what jj already does non-interactively.** The CLI only adds what jj lacks, such as addressable hunks.

## Confirmations

When a jj command needs a flag to change history:

- If we can tell before opening a modal (abandoning an immutable revision, undo, deleting a bookmark), ask for confirmation first.
- If it depends on what the user picks (rebase, squash, moving a bookmark), show the flag as a toggle in the target picker.

## Ideas

Open designs are in [`specs/`](./specs/). Not planned: command mode autocomplete, conflict visualization, interactive rebase, filtering bookmarks by author, panel sizing keys, select all, selecting by mouse drag.

Design notes for the old TypeScript app are in [`docs/` at v0.20.1](https://github.com/eliaskc/kajji/tree/v0.20.1/docs).
