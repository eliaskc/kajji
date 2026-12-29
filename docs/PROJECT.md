# kajji Project Notes

> Design philosophy, architecture notes, and future ideas.
>
> **Work tracking:** [GitHub Project Board](https://github.com/eliaskc/kajji/projects)

---

## Design Philosophy

### AI/LLM Integration

**Healthy skepticism toward AI features.** Most AI integration requires entirely new UX flows and significantly inflates scope. kajji should stay focused on being an excellent jj TUI, not an AI-powered development assistant. Many dedicated tools already exist (aicommits, gptcommit, lumen, Claude Code, Copilot).

**Maybe in scope:** → [spec](./specs/ai-integration.md)
- Commit message generation from diff (like [lumen](https://github.com/jnsahaj/lumen)): low-friction, well-defined

**Out of scope:**
- Explain changes (revision → file → hunk): too much UX investment
- Hunk selection for AI queries: requires custom diff renderer first
- AI-assisted jj actions: external agents (Claude Code, etc.) do this better
- AI-assisted PR review: only reconsider if PR management lands AND there's clear value

### PR Management Scope

PR management beyond comment sync is out of scope for now: the risk is becoming an "everything TUI" that overlaps too much with existing tools. Archived exploration: `~/oh-yeah/Projects/kajji/archive/pr-management.md`.

**Covered by Code Review plan:**
- PR comment sync (read-only) for addressing feedback locally
- Inline comment UI shared with local review

**Not yet planned (evaluate if there's demand):**
- PR list view (open, assigned, review requested)
- PR actions: approve, request changes, merge
- GitHub file sync (track viewed files)
- Full review submission workflow

---

## Architecture Notes

### Confirmation Flag Patterns

jj commands that modify history require confirmation flags. Two patterns:

1. **Modal with flag toggles** (rebase, squash, bookmark move): the target picker opens first, and flags are shown as toggles in the modal. Use when the operation needs user input before we know whether a flag is needed.

2. **Upfront confirmation** (abandon on immutable, undo, redo, bookmark delete or forget, operation restore): detect the condition before opening the modal and show a confirmation dialog first. Use when we can check the condition immediately.

The TypeScript app's UI notes and the old `BorderBox` pattern are in [`docs/PROJECT.md` at v0.20.1](https://github.com/eliaskc/kajji/blob/v0.20.1/docs/PROJECT.md).

---

## Future Ideas

Longer-term possibilities, not actively planned:

- Command mode autocomplete
- Conflict visualization
- Interactive rebase UI
- Bookmark filtering by author (show only bookmarks I've touched)

GitHub PR stacking was removed from the Blood app. The old TypeScript design is kept in [`github-stacking.md` at v0.20.1](https://github.com/eliaskc/kajji/blob/v0.20.1/docs/specs/github-stacking.md).

---

## Reference

- **Specs:** [`docs/specs/`](./specs/) - Active specs for unimplemented features
- **TypeScript specs and notes:** [`docs/` at v0.20.1](https://github.com/eliaskc/kajji/tree/v0.20.1/docs) - Design notes for the old TypeScript app
- **Vault archive:** `~/oh-yeah/Projects/kajji/archive/` - Completed/superseded specs
- **Vault references:** `~/oh-yeah/Projects/kajji/references/` - Tool analysis, research

**External inspiration:**
- [lumen](https://github.com/jnsahaj/lumen) - Rust CLI: beautiful side-by-side diff viewer, AI commit messages. Clone to `/tmp/lumen` and inspect source directly when researching patterns.
