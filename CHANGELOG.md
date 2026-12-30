# Changelog

## 0.22.0

### new
- windows support: `kajji-windows-x64` builds on npm and github releases, hooks run in git for windows' shell, and the editor defaults to notepad ([#154](../../pull/154), [#152](../../pull/152), [#149](../../pull/149), [#147](../../pull/147), [#148](../../pull/148), [#150](../../pull/150), [#151](../../pull/151), [#146](../../pull/146))
- `install.ps1` installer that adds kajji to path, with update and uninstall working on windows ([#153](../../pull/153))

### improved
- perf: last known pr numbers show at startup ([`9fff759`](../../commit/9fff759))

### fixed
- ux: a file saved while kajji starts now updates the log ([#145](../../pull/145))
- pr numbers show in repos with many bookmarks ([`8efc38b`](../../commit/8efc38b))
- perf: kajji remembers which bookmarked commits are empty instead of checking again ([`79e8ea0`](../../commit/79e8ea0))

## 0.21.0

### breaking
- kajji is now a native app rewritten in blood, with the same tui workflows, cli, config, and self-update; release binaries need macos 15 or glibc 2.34 (ubuntu 22.04, debian 12, rhel 9) or newer, and 0.20.1 is the last version for older systems ([`02111f7`](../../commit/02111f7), [`92e8aed`](../../commit/92e8aed), [`a350dea`](../../commit/a350dea), [`b648e89`](../../commit/b648e89))
- github pr stacking (`KAJJI_ENABLE_STACKING`) is removed ([`a350dea`](../../commit/a350dea))
- building from source now requires the blood toolchain instead of bun ([`a350dea`](../../commit/a350dea))

### improved
- build: the installer stops with a clear message on macos older than 15 or glibc older than 2.34 and leaves an existing install in place ([`8515b67`](../../commit/8515b67), [`0ee8979`](../../commit/0ee8979))
- ux: the config schema includes `keybinds`, so editors can autocomplete key overrides ([`6e57a7c`](../../commit/6e57a7c))
- ux: pull request numbers are clickable links ([`4cf9105`](../../commit/4cf9105))
- ux: scrollbars can be dragged with the mouse ([`d50d24d`](../../commit/d50d24d))
- ux: kajji reloads when the repository changes outside kajji ([`98d50f5`](../../commit/98d50f5))
- theming: diffs highlight swift, kotlin, yaml, toml, and more languages ([`2a6d1d4`](../../commit/2a6d1d4))

### fixed
- perf: the log loads in pages, remote bookmarks load on demand, and a revision header and its diff load with one jj command ([`924d8ac`](../../commit/924d8ac), [`a330444`](../../commit/a330444))

## 0.20.1

### fixed
- syntax highlighting now works for diff lines from files with crlf line endings ([`ec41ca0`](../../commit/ec41ca0))
- deleted bookmarks now show without template errors ([`b60d18e`](../../commit/b60d18e))

## 0.20.0

### improved
- theming: syntax highlighting supports every bundled theme, and the default kajji theme now uses ayu-light in light mode ([`929a6a7`](../../commit/929a6a7))
- theming: diff syntax highlighting carries state across lines, so multi-line strings and comments in hunks are colored correctly ([`20d54dc`](../../commit/20d54dc))

### fixed
- perf: diffs highlight faster with @pierre/highlights instead of shiki ([`f69181f`](../../commit/f69181f), [`aeca44a`](../../commit/aeca44a))
- jj child processes no longer keep running after kajji closes on sighup ([`f5c2f23`](../../commit/f5c2f23))
- layout: detail header switches right away when a diff is slow or fails to load ([`c596db6`](../../commit/c596db6))
- ux: scroll position is kept when switching view mode or toggling the diff style quickly ([`61530aa`](../../commit/61530aa), [`5952cb6`](../../commit/5952cb6))

## 0.19.0

### new
- mise installs supported: auto-update runs `mise upgrade` and uninstall detects mise installs ([`696e411`](../../commit/696e411))

### improved
- ux: error screen shows the full jj output for unknown errors ([`3527d1c`](../../commit/3527d1c))

### fixed
- layout: diff file headers no longer appear twice; sticky header shows only when a file header reaches the top, and file navigation scrolls to the header ([`25acf13`](../../commit/25acf13))

## 0.18.0

### breaking
- the remote-only bookmark view toggle moved from `R` to `-`, which now cycles local, remote-only, and deleted-only views ([`8ee8915`](../../commit/8ee8915), [`4eb4266`](../../commit/4eb4266))
- building from source now requires bun 1.4.2 ([`ccebb12`](../../commit/ccebb12))

### new
- reset bookmarks to origin from the bookmarks panel and compare-to-origin view (`R`), with a choice to abandon or keep local-only commits ([`8ee8915`](../../commit/8ee8915), [`3b4e35a`](../../commit/3b4e35a))
- deleted-only bookmark view, with the active view shown in the panel header (`-`) ([`4eb4266`](../../commit/4eb4266))
- show files that jj refused to snapshot because of their size in the detail header, files panel, and command log ([`fb5c3ef`](../../commit/fb5c3ef))
- recovery screen for repositories with broken `.jj` or `.git` metadata, with backup or delete and a choice of init command ([`6e532c1`](../../commit/6e532c1))

### improved
- ux: select and visual shortcuts appear before filter in the log status bar ([`9a035b0`](../../commit/9a035b0))
- layout: command log scales with terminal height and grows while focused ([`e9ff0c0`](../../commit/e9ff0c0))
- theming: warnings use a separate amber color, and action words in status messages and dialogs use their own highlight color ([`3d2908d`](../../commit/3d2908d))

### fixed
- ux: panel keys are ignored while a dialog is open ([`8ee8915`](../../commit/8ee8915))
- ux: enter no longer filters the log on a bookmark with no target ([`4eb4266`](../../commit/4eb4266))
- ux: bookmark name submission works when text and enter arrive together ([`4faaf28`](../../commit/4faaf28))
- ux: resolve is skipped when the revision has no conflicts ([`1338613`](../../commit/1338613))
- ux: log selection stays on the same revision after refresh ([`9c13437`](../../commit/9c13437))
- ux: switching diff layout keeps the top source line in view ([`25d05c1`](../../commit/25d05c1))
- multi-revision reads parse each revision separately, which fixes reset-to-origin plans and the cli `changes` and `comment` commands ([`4d5581f`](../../commit/4d5581f))
- detail summaries show all changed files ([`5c701e1`](../../commit/5c701e1))
- layout: empty diff header no longer takes up space ([`08619b6`](../../commit/08619b6))
- binary files with quoted paths are still detected ([`86ffa45`](../../commit/86ffa45))
- detail caches are kept across refreshes ([`996dbf6`](../../commit/996dbf6))
- perf: detail, file, filter, and visual-range reads cancel when obsolete, and prepared diffs are cached ([`81d3e83`](../../commit/81d3e83))
- perf: working-copy snapshots and repository reads are coordinated ([`f2d02ab`](../../commit/f2d02ab))
- perf: long lists are virtualized and ansi row rendering is bounded ([`42cb3be`](../../commit/42cb3be))
- perf: faster diff scrolling with limited row and word-highlight preparation ([`e04b1d1`](../../commit/e04b1d1), [`1728890`](../../commit/1728890))
- build: kajji no longer reads bunfig.toml or .env from the current directory

## 0.17.1

### improved
- build: installer shows download progress, distinguishes installs and upgrades, and configures more shells ([`8ba1f69`](../../commit/8ba1f69))

### fixed
- ux: bookmark indicators and detail header metadata stay synchronized after fetch and push ([`ccdd8f9`](../../commit/ccdd8f9), [`cd9ec7d`](../../commit/cd9ec7d))
- ux: log position is restored after filtering by bookmark ([`5773c0f`](../../commit/5773c0f))
- ux: multi-select actions target divergent revisions independently ([`31e86d4`](../../commit/31e86d4))
- jj 0.43 compatibility restored for log loading ([`902cb12`](../../commit/902cb12))
- layout: diff file headers stay aligned while scrolling ([`3d608e8`](../../commit/3d608e8))

## 0.17.0

### new
- revision multi-select with visual mode (`space`, `v`), combined diffs, and batch revision actions ([`c56476a`](../../commit/c56476a), [`7312959`](../../commit/7312959), [`4c8b6f8`](../../commit/4c8b6f8), [`d1aae8c`](../../commit/d1aae8c), [`37d7bf0`](../../commit/37d7bf0))
- structural diffs with difftastic and configurable diff engines (`-`, `ctrl+e`) ([`796a42c`](../../commit/796a42c), [`55e2b3e`](../../commit/55e2b3e))
- historical revision files open in the editor ([`743fd07`](../../commit/743fd07))
- discard file changes from historical revisions ([`4941312`](../../commit/4941312))
- resolve action shown for conflicted revisions ([`6492e45`](../../commit/6492e45))
- diff stats in the file tree ([`4559095`](../../commit/4559095))

### improved
- ux: unavailable revision commands explain why they cannot run ([`a0fe1de`](../../commit/a0fe1de), [`704eeb5`](../../commit/704eeb5), [`5c2c945`](../../commit/5c2c945))
- layout: diff file headers, boundaries, and loading states are clearer ([`2b5dad9`](../../commit/2b5dad9), [`a9ca2e3`](../../commit/a9ca2e3), [`e062ffb`](../../commit/e062ffb), [`a762c27`](../../commit/a762c27))

### fixed
- perf: horizontal diff scrolling avoids unnecessary relayouts ([`c76f99f`](../../commit/c76f99f))
- ux: file focus and selection stay in sync while navigating diffs and discarding files ([`124d13e`](../../commit/124d13e), [`31bf502`](../../commit/31bf502), [`a0f4cad`](../../commit/a0f4cad))
- layout: sticky diff headers transition and remain visible correctly ([`3675ef8`](../../commit/3675ef8), [`8424396`](../../commit/8424396))
- layout: diff scrolling, loading, and layout changes preserve the viewport without scrollbar artifacts ([`12342da`](../../commit/12342da), [`8a23615`](../../commit/8a23615), [`fa637bb`](../../commit/fa637bb), [`795728a`](../../commit/795728a))
- layout: file ordering, binary previews, and collapsed directories remain consistent ([`1a49a28`](../../commit/1a49a28), [`fe528f4`](../../commit/fe528f4), [`0c67e8a`](../../commit/0c67e8a))
- theming: word-level diff highlighting is restored ([`dc3b027`](../../commit/dc3b027))
- ux: diff layout controls use the correct name and keybind order ([`46b1d35`](../../commit/46b1d35))
- stale working-copy errors no longer appear incorrectly ([`9330c43`](../../commit/9330c43))
- diff stats count only changed lines ([`4224838`](../../commit/4224838))

## 0.16.0

### new
- responsive diff workspace with file tree, revision navigation, and full-height diff ([`90415ca`](../../commit/90415ca), [`276fedc`](../../commit/276fedc), [`fa5abb7`](../../commit/fa5abb7))
- hunk navigation and sticky file headers in diffs ([`094da32`](../../commit/094da32), [`940e884`](../../commit/940e884))
- command log and debug snapshots ([`076687e`](../../commit/076687e))

### improved
- ux: command palette redesigned with grouped active and unavailable commands ([`8e1e51d`](../../commit/8e1e51d))
- ux: open actions clarify whether they open a commit or pull request ([`aa27ab0`](../../commit/aa27ab0))
- ux: diff navigation and viewer controls improved ([`f74d5f7`](../../commit/f74d5f7))

### fixed
- bookmarks created in the current session remain visible ([`2febf46`](../../commit/2febf46))
- layout: diff workspace navigation and file scrolling are stabilized ([`928344e`](../../commit/928344e), [`0edb0a8`](../../commit/0edb0a8), [`1b73a9b`](../../commit/1b73a9b))
- ux: command palette dispatch follows command availability ([`6fa89ac`](../../commit/6fa89ac))
- startup: stale workspaces recover on launch ([`74f7f9a`](../../commit/74f7f9a))
- perf: file tree remains visible while revisions load ([`1239911`](../../commit/1239911))
- layout: file paths use consistent ordering in detail headers and file trees ([`06d81b4`](../../commit/06d81b4))
- build: package manager errors appear in the command log ([`f9d0f4b`](../../commit/f9d0f4b))
- ux: reactive selection scrolling no longer loops ([`72942ee`](../../commit/72942ee))

## 0.15.0

### new
- github pr stacking for jj bookmarks, enabled with `KAJJI_ENABLE_STACKING=1` ([#124](../../pull/124))
- repository-scoped hook configuration ([`dee7ad5`](../../commit/dee7ad5))

### improved
- layout: one-sided diffs render as unified in split view ([`e3057d2`](../../commit/e3057d2))
- ux: text selection disabled globally ([`e891095`](../../commit/e891095))
- ux: long bookmark names truncate in the list gutter ([`dff89be`](../../commit/dff89be))
- theming: word diff highlights use word-alt style joining ([`5a9bec2`](../../commit/5a9bec2))

### fixed
- perf: long-lived memory retention is bounded ([`7038571`](../../commit/7038571))
- error-screen: stale workspaces recover and refresh when opened ([`699c836`](../../commit/699c836), [`d9cae6b`](../../commit/d9cae6b))
- log: squash and rebase default to the parent revision ([`471b9bf`](../../commit/471b9bf))
- layout: log line gutter remains fixed during horizontal scrolling ([`8138881`](../../commit/8138881))
- log: horizontal scrolling ignores input outside the viewport ([`84a3e75`](../../commit/84a3e75))
- diff: horizontal wheel scrolling is improved ([`d888d09`](../../commit/d888d09))
- build: homebrew installation no longer requires jj ([`53f2772`](../../commit/53f2772))
- startup: new repositories initialize with `jj git init` ([`f43a0bb`](../../commit/f43a0bb))
- ux: stale bookmarks push before opening pull requests ([`eb74ed7`](../../commit/eb74ed7))

## 0.14.1

### improved
- ux: bookmark names shown before revision ids ([`e717ad4`](../../commit/e717ad4))
- ux: origin compare feedback shown as transient status bar message instead of modal ([`bff4a20`](../../commit/bff4a20))
- ux: origin compare keybind hidden when bookmark has no local changes ([`bf8b106`](../../commit/bf8b106))

### fixed
- log: selection preserved after new, duplicate, edit, rebase, and squash operations ([`ab89e9c`](../../commit/ab89e9c))
- theming: bookmark dirty indicator color matches bookmark color ([`b8653f6`](../../commit/b8653f6))

## 0.14.0

### new
- compare-to-origin diff view for local bookmarks (`C` in refs status bar) ([`f78f054`](../../commit/f78f054), [`0c7a99c`](../../commit/0c7a99c))
- `gitHooksPath` config option to set a custom git hooks directory for pre-commit ([`badcbd0`](../../commit/badcbd0))

### fixed
- ux: origin-dirty marker shown on out-of-sync bookmark rows ([`1988a31`](../../commit/1988a31))
- ux: bookmark panel rendering stabilized on layout and dialog changes ([`a6765ed`](../../commit/a6765ed))
- build: remove darwin codesign workaround ([`0687c30`](../../commit/0687c30))

## 0.13.0

### new
- uninstall command with `--dry-run`, `--force`, `--keep-config`, and `--keep-data` flags ([`ce902c8`](../../commit/ce902c8))
- kajji available via brew tap eliaskc/tap ([`e117c889`](../../commit/e117c889))

## 0.12.0

### new
- light/dark theme modes ([`fb2dabf`](../../commit/fb2dabf))
- panel focus mode expands the active panel while keeping all panels visible; replaces diff mode ([`b846aa3`](../../commit/b846aa3))
- auto-update progress shown in status bar with pause/resume controls ([`e89cabe`](../../commit/e89cabe), [`f34ac80`](../../commit/f34ac80))
- rename bookmarks with `r`; current bookmark shown in status bar ([`5050676`](../../commit/5050676))
- grouped live revset filtering ([`ef8a7e7`](../../commit/ef8a7e7))
- repo root shown in file tree ([`e6dd9cf`](../../commit/e6dd9cf))

### improved
- ux: command log progress is animated ([`1617601`](../../commit/1617601))
- ux: up/down navigates rev selection during log filtering ([`e660dbc`](../../commit/e660dbc))
- ux: panels remain at full opacity while filtering ([`904275e`](../../commit/904275e))
- ux: log filter keybind shown in status bar ([`95ccf82`](../../commit/95ccf82))
- ux: status bar keybind labels shortened ([`9de0553`](../../commit/9de0553))
- ux: inactive log and file selections remain visible ([`0085d36`](../../commit/0085d36))

### fixed
- layout: bookmarks stay compact in focus mode ([`03a7a3d`](../../commit/03a7a3d))
- layout: version indicator stays compact after update ([`3b8d0a5`](../../commit/3b8d0a5))
- ux: command log status prefixes removed ([`545eece`](../../commit/545eece))
- ux: setup screens aligned with modal actions ([`23e2c5e`](../../commit/23e2c5e))
- ux: command log uses loading indicator ([`3617c1e`](../../commit/3617c1e))
- working copy file changes can be discarded ([`7c4dd75`](../../commit/7c4dd75))
- theming: diff summary text, syntax colors, and stripe colors are theme-aware ([`2514b56`](../../commit/2514b56), [`e3efea2`](../../commit/e3efea2), [`7d3f908`](../../commit/7d3f908), [`8851e43`](../../commit/8851e43))
- theming: light mode wave background and ANSI text contrast corrected ([`c8aab8e`](../../commit/c8aab8e), [`fd7e96e`](../../commit/fd7e96e))

## 0.11.1

### fixed
- ux: "what's new" screen updated to match flat design language ([`423d55a`](../../commit/423d55a))
- build: publish script no longer logs "published" on failure or prints local next-steps in ci ([`03c1d79`](../../commit/03c1d79))

## 0.11.0

### new
- binary files are selectable in the file tree, show a matrix-style rain placeholder in the detail pane, and are grouped into a compact footer in full-revision diffs ([`8819f02`](../../commit/8819f02))
- `jj new` pre-hook support configurable via config file ([`c812aa2`](../../commit/c812aa2))
- command log panel streams output in real time ([`0b64b81`](../../commit/0b64b81))

### improved
- ux: new/push/fetch action menus show full jj command with dimmed prefix and secondary detail (e.g. "run hooks") moved to the right of the keybind ([`dae1853`](../../commit/dae1853))
- ux: `--no-verify` new moved into the `N` action menu alongside `--after`/`--before`; standalone `ctrl+n` removed ([`0a5f878`](../../commit/0a5f878))

## 0.10.3

Supersedes 0.10.2. 0.10.2 macOS binaries were SIGKILLed at launch because Bun 1.3.12 stopped emitting ad-hoc linker signatures during `--compile`, and macOS Sonoma+ rejects unsigned downloads via the `com.apple.provenance` xattr. 0.10.3 is otherwise functionally equivalent to what 0.10.2 was meant to be.

### improved
- layout: remove padding to increase space for content ([`ea05169`](../../commit/ea05169))

### fixed
- build: ad-hoc sign darwin binaries so macOS Sonoma+ does not SIGKILL them ([`2ab48e3e`](../../commit/2ab48e3e))
- ux: global keybinds no longer trigger in input fields, so `?` and other shortcuts can be typed in modals like revision describe ([`579aef7`](../../commit/579aef7))
- detect working copy changes in polling refresh for `@` ([#88](../../pull/88))
- theming: match color on `///` pattern between gap and deleted lines ([`7c4043c`](../../commit/7c4043c))

## 0.10.1

### fixed
- layout: startup and error screens updated to match flat design language ([`ced648cd`](../../commit/ced648cd))

## 0.10.0

### new
- push/fetch action menus (`P`/`F`) with context-aware options for --all, --tracked, --deleted, --dry-run, and per-revision --change/--bookmark ([`eb3590e7`](../../commit/eb3590e7), [#4](../../issues/4))
- `--allow-backwards` confirmation for bookmark moves ([`a3af0656`](../../commit/a3af0656))

### improved
- layout: flat design language — colored title bars, centralized dialog chrome, styled segment titles, dialog size presets ([#80](../../pull/80))
- ux: squash and rebase options show jj flag descriptions for clarity ([`b88200fc`](../../commit/b88200fc), [`eb3590e7`](../../commit/eb3590e7))
- ux: `o` prompts before opening, `O` opens PR/commit directly ([`31b1c173`](../../commit/31b1c173))

### fixed
- layout: modal sizes adapt to terminal dimensions ([`d682570e`](../../commit/d682570e))
- ux: immutable rebase confirmation shows correct source revision ([`2bdd7091`](../../commit/2bdd7091))
- perf: terminal background color cached for faster boot color adaptation ([`15cbef8f`](../../commit/15cbef8f))
- open PR works directly after creating new bookmark ([`580dd3b3`](../../commit/580dd3b3))

## 0.9.0

### new
- open files in editor (`e` selected, `E` all changed) from file view ([`da89379d`](../../commit/da89379d), [#22](../../issues/22))
- jj diff formatter mode (`-` toggle) as alternative to built-in renderer ([`104d2db3`](../../commit/104d2db3), [#75](../../issues/75))
- config system with JSONC support, Zod schema validation, and live reload ([`f39c7b35`](../../commit/f39c7b35), [`92ce595b`](../../commit/92ce595b), [#72](../../issues/72))
- flat file list toggle (`-`) alongside tree view ([`ac7fbc3f`](../../commit/ac7fbc3f), [#68](../../issues/68))

### improved
- ux: bookmark move targets ranked by revision proximity with nearest ancestor head pinned first ([`7cc18e3c`](../../commit/7cc18e3c), [#69](../../issues/69))
- ux: set-bookmark modal shows current-revision bookmarks as context, excludes already-targeting bookmarks ([`f01cd5e7`](../../commit/f01cd5e7))
- ux: default "create" target always available in set-bookmark modal ([`23c0f1ad`](../../commit/23c0f1ad))

### fixed
- divergent commits handled correctly using commit ID instead of change ID ([`70b49551`](../../commit/70b49551), [#78](../../issues/78))
- shift-key handlers in rebase and squash modals not triggering ([`31fbc032`](../../commit/31fbc032), [#70](../../issues/70))
- scrollbar visibility in normal mode and diff panel overflow ([`8205de89`](../../commit/8205de89), [`9edf97fa`](../../commit/9edf97fa))
- toaster disabled due to blocking mouse interaction in main UI ([`7f6b8207`](../../commit/7f6b8207))
- layout: auto diff layout switches based on diff panel width instead of terminal width ([`3237bf23`](../../commit/3237bf23))
- layout: what's new modal sizing ([`19578866`](../../commit/19578866))

## 0.8.0

### new
- open PR or browse commit on GitHub (`o`) — pushes first if needed ([`a0f86bd`](../../commit/a0f86bd))
- new after/before modal supports `-A` flag for inserting after target ([`70cb91b`](../../commit/70cb91b))
- new/edit keybinds (`n`/`e`) work in bookmarks panel ([`809e3b7`](../../commit/809e3b7))

### improved
- ux: other panels dim during filtering for visual focus ([`4080fea`](../../commit/4080fea))

### fixed
- ux: commit description dimmed in bookmarks panel for better contrast ([`bd61faf`](../../commit/bd61faf))

## 0.7.0

### new
- cli: `kajji changes` lists addressable hunks for commits ([`2cb2a92`](../../commit/2cb2a92))
- cli: `kajji comment` for list/set/delete with line-anchor support ([`2cb2a92`](../../commit/2cb2a92), [`90b35a0`](../../commit/90b35a0))
- bookmarks panel shows change ID, name with colors, and description ([`9f37400`](../../commit/9f37400))
- deleted bookmarks shown with error-colored indicator, sorted to bottom ([`9f37400`](../../commit/9f37400))
- entering a bookmark filters log to `::bookmark` revset instead of drill-down ([`1f58366`](../../commit/1f58366))
- filter persistence in bookmarks and file tree after Enter ([`65283d6`](../../commit/65283d6))
- repo name shown in top-right of main panel ([`65cc909`](../../commit/65cc909))
- aligned file summary bars in commit details header ([`098f00c`](../../commit/098f00c))

### improved
- ux: bookmark revset state preserved when switching focus to log ([`f2f6496`](../../commit/f2f6496))

### fixed
- bookmarks panel missing entries when local count differs from total ([`f14ba50`](../../commit/f14ba50))
- bookmark selection mismatch after filtering ([`fcb29f3`](../../commit/fcb29f3))
- revset filtering errors now caught and displayed cleanly ([`ec1dfa9`](../../commit/ec1dfa9))
- hidden panels no longer focusable ([`ae032e0`](../../commit/ae032e0))
- log panel focuses when selecting a file ([`6f5e2a6`](../../commit/6f5e2a6))
- layout: gap between modals in what's new screen ([`be82069`](../../commit/be82069))

## 0.6.2

### fixed
- ux: what's new screen only appears for major/minor releases, not patches ([`c4778c14`](../../commit/c4778c14))
- ux: changelog entries no longer show empty parentheses when links are stripped ([`c4778c14`](../../commit/c4778c14))

## 0.6.1

### fixed
- ux: what's new screen shows with wave background instead of as modal overlay ([`c725500f`](../../commit/c725500f))

## 0.6.0

### new
- line wrapping toggle (`w`) for diff views ([`b3751588`](../../commit/b3751588))
- binary file detection with indicator in file tree, prevents loading binary diffs ([`47e26007`](../../commit/47e26007))
- horizontal mouse scrolling in diff and log panels ([`a49bb5c1`](../../commit/a49bb5c1), [`06a44e53`](../../commit/06a44e53))
- path truncation in diff file headers for long paths ([`143196c3`](../../commit/143196c3))
- "what's new" modal shows changelog after version updates ([`67fc8e05`](../../commit/67fc8e05))
- status bar shows diff view keybinds (`w` wrap, `v` split/unified) ([`ce220d00`](../../commit/ce220d00))

### improved
- ux: squash and rebase modals larger for better visibility ([`7297f643`](../../commit/7297f643))
- perf: streaming log parse for faster initial render ([`65fd58b9`](../../commit/65fd58b9))
- ux: smoother scrolling, reduced loading flicker ([`6e1961ad`](../../commit/6e1961ad))

### fixed
- file tree: single-click selects folder, double-click expands/collapses ([`d6cda93d`](../../commit/d6cda93d))
- diff: file paths with spaces handled correctly ([`db69a08f`](../../commit/db69a08f))
- diff: unchanged line gaps visually distinct from file whitespace ([`6ed6f730`](../../commit/6ed6f730))
- diff: header width clamped, scroll position bounded ([`aeca9bdc`](../../commit/aeca9bdc))
- diff: increased overscan buffer to prevent blank flashes ([`6ff93157`](../../commit/6ff93157))

## 0.5.1

### fixed
- syntax highlighting not working in compiled binaries ([`2763cbd`](../../commit/2763cbd))

## 0.5.0

### new
- squash modal (`s`) with target picker and flag options (`u` use dest msg, `K` keep emptied, `i` interactive) ([`75523fb`](../../commit/75523fb))
- rebase modal (`r`) with flag shortcuts (`s` descendants, `b` branch, `e` skip emptied, `a` after, `B` before) ([`a7bcd0b`](../../commit/a7bcd0b))

### fixed
- ux: page up/down command titles lowercase ([`511fb4d`](../../commit/511fb4d))

## 0.4.2

### new
- tab switching with `h`/`l` and arrow keys in addition to `[`/`]` ([`c7c3ff5`](../../commit/c7c3ff5))

## 0.4.1

### new
- new before command (`N`) to insert revision as parent of selected ([`3cbd0a32`](../../commit/3cbd0a32))

## 0.4.0

### new
- revset filtering in log panel (`/`) with error display and persistent filter ([`2b2ba7c7`](../../commit/2b2ba7c7))
- fuzzy filtering in bookmarks panel and file tree (`/`) ([`40073a9c`](../../commit/40073a9c))
- fuzzy search in set bookmark modal ([`9c9bd18f`](../../commit/9c9bd18f))
- bookmarks sorted by recency (most recently committed first) ([`671596f3`](../../commit/671596f3))
- streaming bookmark list for faster loading in large repos ([`aafdc88b`](../../commit/aafdc88b))

### improved
- perf: paginated log and bookmark loading for large repos ([`15fda895`](../../commit/15fda895))

### fixed
- layout: log panel tabs only highlighted when panel is focused ([`32a24af0`](../../commit/32a24af0))
- layout: focus mode stable in files view ([`e15fd943`](../../commit/e15fd943))

## 0.3.1

### removed
- ANSI passthrough diff mode and `v` keybind — diff view now always uses custom renderer

## 0.3.0

### new
- custom diff rendering with syntax highlighting, word-level diffs, and virtualization ([#3](../../pull/3))
- focus modes: toggle between normal and diff (`ctrl+x`) with narrow log sidebar ([`e63774bc`](../../commit/e63774bc))
- error screen for critical startup errors with auto-fix for stale working copy ([`6cb8596b`](../../commit/6cb8596b))
- startup screen when not in a jj/git repository ([`e438f12a`](../../commit/e438f12a))
- recent repository switcher modal (`ctrl+o`) ([`14ff9bf1`](../../commit/14ff9bf1))
- commit header with jj native refLine (bookmarks, git_head, workspace) ([`615ae8b4`](../../commit/615ae8b4))
- syntax highlighting for 16 additional languages ([`59aa5ad3`](../../commit/59aa5ad3))
- CLI argument to specify directory (`kajji /path/to/repo`) ([`be4582a6`](../../commit/be4582a6))
- animated ocean wave on startup screen ([`de5cebee`](../../commit/de5cebee))
- automatic update checker with toast notifications

### improved
- perf: faster startup by disabling Shiki syntax warmup ([`196a840b`](../../commit/196a840b))

### fixed
- diff view contents now update on refresh ([`1634edf1`](../../commit/1634edf1))
- perf: reduced flicker at diff top/bottom on scroll ([`98b6dc13`](../../commit/98b6dc13))
- layout: blank spacer removed from top of diff when scrolling ([`53705b93`](../../commit/53705b93))
- ux: commit header only shows in file tree view, not diff mode ([`7d9a9143`](../../commit/7d9a9143))

## 0.2.0

### new
- rebase command (`r`) with revision picker
- split command (`S`) with TUI suspend/resume
- move bookmark here command for revisions in log and refs
- undo/redo as global commands with help-only visibility
- confirmation modal for edit or abandon on immutable commits
- command log panel focusable (`4`) with keyboard scroll
- search in help modal only shows matching results
- set bookmark modal: combined flow for moving existing or creating new bookmark on selected commit

### improved
- ux: status bar truncates gracefully, commands grouped by context (left truncates, right fixed)
- ux: help modal scrolls with visible scrollbar, responsive column layout
- ux: replace input with textarea for paste and word navigation support
- ux: selection highlight only shown in focused panels
- layout: panel ratios now based on mode (files vs revisions), not focus state
- layout: command log expands to 15 lines when focused
- theming: modal title colors match border (focused and unfocused)
- theming: slight gray instead of white for borders and text, more consistent token usage

### fixed
- divergent commits now handled correctly (uses commit ID instead of change ID)
- perf: undo/redo modal loads data before display (no flash)
- scroll effect infinite loop prevented by using explicit deps
- inner box in BorderBox now fills parent for expected sizing
- commit body parsed from full description instead of removed API
- proper OpenTUI API for scrollbox viewport height

## 0.1.0

initial release
