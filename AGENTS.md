# AGENTS.md — Instructions for AI Agents

These rules apply to every AI agent working in this repository. They supplement `PROJECT_VISION.md` (long-term strategic reference) and `README.md` (current prototype overview).

## 1. Project Scope and Boundaries
- The repository is at Stage 1 of `PROJECT_VISION.md`: a static, dependency-free frontend foundation with a browser-only session prototype.
- Treat `PROJECT_VISION.md` as strategic context, not an implementation checklist. Do not prematurely add backend services, roles, courses, assessments, certificates, or portals.
- Clearly distinguish current implemented behavior from intended future platform features when planning or reporting.
- Prioritise educational value, correctness, security, accessibility, and maintainability over visual or technical sophistication.
- Preserve working functionality unless the change is justified. Avoid unnecessary frameworks, dependencies, build steps, and abstractions.
- Authentication is simulated with `localStorage` (`users`, `currentUser`) storing plaintext credentials. CSS/JavaScript gating is UI-only, never access control. Keep this caveat stated in `README.md` and code comments.

## 2. Plan / Build / Commit Workflow
1. **Plan first (read-only):** inspect files, explain findings, give a concrete file-by-file plan, and always end the plan with a **proposed commit** (subject and body) for the work just built.
2. **First step of every next build:** commit the previous build using that approved subject and body — only after the user confirms the build works as expected and explicitly approves the commit.
3. Implement the new build following that plan, grouping related changes into one incremental build.
4. Verify with the checks in §4 and accurately report what was and was not verified.
5. End with the next proposed commit (subject and body) for approval in the following build.

A proposed commit is only required for plans that produce file changes; informational or conversational plans need none.

Never commit, amend, push, or change git configuration without explicit approval. Push is an explicit request only, not an automatic step; Collins has authorized pushing immediately after every approved commit, so commit and `git push origin main` in the same step without batching across builds. Never discard or overwrite uncommitted user work.

### Git staging and commit-message safety
- Stage **explicit paths only** (`git add index.html css/index.css ...`). Never run `git add .` or `git add -A`: session exports (`session-*.md`), temporary patches, or untracked files from other tools can sit in the repo root and must never be committed.
- Pass subject and body as **two separate `-m` flags**: `git commit -m "Subject" -m "Body"`. Never combine them into one string or leave words like `"and body"` in the subject. Check `git log -1 --format='%s%n%b'` after committing and before pushing. Never amend a pushed commit to fix a message; fix it on the next commit.
- When two uncommitted builds are stacked in the working tree and Collins asks to commit the earlier one first: back up every modified/new file to `/tmp` first, reconstruct build 1 from `HEAD` into place, verify and commit + push it, then restore the backed-up tree, verify byte-identical restoration, and commit + push build 2. Never use `git checkout -- .` without a verified `/tmp` backup.
- Honor explicit holds ("don't commit yet", "I have to review first") even when build mode is active.

## 3. Mandatory Comment System
Use **section + decision comments** in every file:
- Explain what each section does, why non-obvious choices were made, accessibility intent, and prototype caveats.
- Do not add comments that merely restate obvious lines.
- Syntax: HTML `<!-- ... -->`, CSS `/* ... */` banners and notes, JavaScript `//`.
- Apply the same system to every new or edited file, including verification of comment delimiter balance.
- Documentation/comment-only passes must not change code tokens or behavior; verify with a comment-stripped diff against `HEAD`.
- XML/HTML comments must never contain `--` inside the comment text (breaks XML/SVG validity and naive comment-stripping regexes); SVG comments go before `<svg>` and are checked with an XML parser.
- End every text file (including `.svg`, `.css`, `.js`, `.html`, `.md`) with a trailing newline so diffs never show `\ No newline at end of file`.
- Toggle icon pairs (such as `assets/plus.svg` and `assets/minus.svg`) must share the same `viewBox`, fill/stroke model, stroke width, and relative shape size so swapping `src` on click never causes a visual jump in weight or size. Do not mix filled Bootstrap-style and stroked Lucide-style icons in one toggle pair. Older assets (`menu-*.svg`) may lack comments; leave them untouched outside an explicit task.

## 4. Verification
Run these checks after every build **before committing or pushing** (headless Chromium is available; jsdom is not installed). If Collins commits directly or commits ahead of you, still run them against `HEAD` before reporting on that commit:
- **`node scripts/verify.mjs` (run first, zero packages)** — runs all static checks below in one command from any working directory: JS syntax (`node --check` on `js/*.js` and `scripts/*.mjs`), HTML tag nesting/unique IDs/local `href`/`src` targets/anchor fragments/comment rules, `getElementById` cross-check (with a non-zero count guard), CSS brace and `/* */` balance, SVG tag-stack checks plus Python `ElementTree` parse when `python3` is available, trailing newlines on text files, `.nojekyll` 0-byte check, and session guard `<script>` conventions (blocking in `<head>` for `dashboard.js`/`auth-guard.js`, deferred `global.js`). It does **not** replace comment-stripped diffs, headless browser smoke tests, or CDP click/keyboard tests below.
- `for f in js/*.js; do node --check "$f"; done` — JS syntax (also covered by `scripts/verify.mjs`).
- HTML: balanced nesting, no duplicate IDs, all local `href`/`src` targets exist, balanced `<!-- -->` markers, no `--` inside comment text.
- JavaScript: every `getElementById(...)` ID exists in some HTML page.
- CSS: balanced `{}` braces and `/* */` markers; effective shared rules unchanged when refactoring. Also inspect shared selectors by hand: a selector added to a shared group rule inherits **every** property in that block (padding, `align-items`, `gap`, `transition`), not just the one you wanted.
- SVG: parse every new/edited `.svg` with an XML parser (`python3 -c 'import xml.etree.ElementTree as ET,sys; [ET.parse(p) for p in sys.argv[1:]]' assets/*.svg`) and verify trailing newlines.
- Comment-stripped diff vs `HEAD` to confirm only intended code changes (or zero code changes on comment-only passes).
- Headless browser smoke test: serve the folder with `python3 -m http.server 8000`, then run Chromium with `--headless --no-sandbox --no-zygote --disable-gpu --disable-dev-shm-usage --virtual-time-budget=5000 --dump-dom` on each page; confirm the guest dashboard redirects to `login.html` and local assets return 200. Only `ubuntu24` may be used for project/browser work in proot; never log in to `ubuntu` unless Collins explicitly says so. When the shell runs as root (`uid=0`), `proot`/`proot-distro` fails with `execve("/usr/bin/bash")`, so execute `/data/data/com.termux/files/usr/lib/chromium/chrome` directly (mode `0700 root:root`); from a non-root Termux shell, use `proot-distro login ubuntu24 -- /data/data/com.termux/files/usr/bin/chromium-browser ...`.
- **Server and `--dump-dom` pitfalls (hit in practice — do not repeat):**
  - Put `python3 -m http.server 8000 >/tmp/acedev-server.log 2>&1 &` on its **own line**, never `cd ... && python3 -m http.server ... &` — `&&` backgrounds a subshell, so killing `$!` orphans Python listening on port 8000. `trap` and explicitly `kill "$PID"; wait "$PID"` at the end, then verify the port is closed (`curl --max-time 2` fails).
  - Run Chromium **sequentially** with a **per-page** profile directory (`--user-data-dir=/tmp/acedev-smoke/profile-$page`) so profiles never lock or write partial DOMs. Check each dump file exists, is non-empty, and contains `</html>` before asserting on it.
  - Strip HTML comments before substring checks on source or DOM: comments in this repo mention `<details>`, so naive `.count("<details>")` counts comments too. Count `<summary>`/parsed tags instead.
  - `--dump-dom` only captures load-time state. It **cannot click** `<summary>`, password toggles, the hamburger menu, or logout buttons, and **cannot verify that an icon `src` actually swaps on click**. Use the zero-install CDP method below for click-driven behavior instead of leaving it unverified.
- Report the diff stat and accurately state what was and was not verified, explicitly noting whether browser smoke tests were run and their outcome. Never write "verified" for a click-driven behavior you only inspected statically.
- Ask before starting or leaving a background server running; stop test servers after use unless asked.

### Zero-install click, layout, and keyboard testing via CDP (no npm packages)
**Proven working in this environment** (Node `v20.20.2` with `--experimental-websocket`, Chromium 133 on Termux). Use this before ever asking to install `playwright-core` — it performs real browser mouse clicks, real keyboard Tab/Enter presses, and `getBoundingClientRect()` layout checks with **zero dependencies**.
1. **Script location & launch:** write a `.mjs` script in `/tmp` (never in the repo root) and run `node --experimental-websocket /tmp/script.mjs` (Node `v20` includes global `WebSocket` only with that flag). From Node `child_process.spawn(..., { detached: true, stdio: "ignore" })`, start `python3 -m http.server 8000 --bind 127.0.0.1` (direct process — `child.pid` is Python's real PID, no subshell orphan) and Chromium with:
   `["--headless", "--no-sandbox", "--no-zygote", "--disable-gpu", "--disable-dev-shm-usage", "--remote-debugging-port=9222", "--remote-allow-origins=*", "--window-size=1280,900", "--user-data-dir=/tmp/acedev-smoke/cdp-<unique>", "about:blank"]`.
   When `uid=0` run `/data/data/com.termux/files/usr/lib/chromium/chrome` directly (no proot). Poll `http://127.0.0.1:9222/json/list` with `fetch` until a `type: "page"` target appears.
2. **Protocol plumbing:** connect `new WebSocket(target.webSocketDebuggerUrl)`. Keep a `Map` of pending `id -> resolve`, send JSON `{ id, method, params }`, resolve on matching `data.id`. Call `Runtime.enable` and `Page.enable`, `Page.navigate`, and poll `document.readyState === "complete"` via `Runtime.evaluate`. Helper: `Runtime.evaluate` with `{ expression, returnByValue: true, awaitPromise: true }` (async IIFEs inside the page work cleanly with `awaitPromise`).
3. **Real mouse clicks (`Input.dispatchMouseEvent`) — pitfalls that caused false failures in practice:**
   - The site sets `html { scroll-behavior: smooth }`. Plain `el.scrollIntoView()` **animates for hundreds of ms**, so reading coordinates right away and clicking misses the moving target. Always use `el.scrollIntoView({ block: "center", behavior: "instant" })`, then `await new Promise(r => setTimeout(r, 150))` **before** reading `getBoundingClientRect()` in the same page evaluation.
   - Send **three** events in order with `mouseMoved` (`buttons: 0`), `mousePressed` (`button: "left"`, `buttons: 1`, `clickCount: 1`), `mouseReleased` (`button: "left"`, `buttons: 0`, `clickCount: 1`). Omitting `buttons: 1` on `mousePressed` makes presses get ignored.
   - After clicking a `<summary>`, `await` **150–200ms** from Node before asserting: `<details>` dispatches `toggle` asynchronously, and `js/global.js` swaps `.faq-icon` `src` inside that `toggle` listener.
4. **What to assert (and what lies in Chromium 133):**
   - Assert `details.open` and `.faq-icon` `src` / `currentSrc`. Note `icon.currentSrc` can briefly be `""` right after `src` switches to a not-yet-cached icon until Chromium selects the candidate; either assert `icon.getAttribute("src")` (set synchronously in `toggle`) plus `icon.complete && icon.naturalWidth > 0`, or `await icon.decode()` in page before asserting `icon.currentSrc.endsWith("assets/plus.svg")`. Check `details.getBoundingClientRect()` heights/widths to verify equal row heights across collapsed/expanded states.
   - **Chromium 131+ `<details>` trap:** closed `<details>` hides content via shadow `::details-content` (`content-visibility: hidden`), so child `<p>` elements still report `display: block` and **non-zero `getBoundingClientRect()` sizes below the `<details>` box** even though they are not painted. Never use `<p>` rects/offsets or `getComputedStyle(p).display` to tell whether a `<details>` is open or closed — `details.open` is the source of truth.
   - Test full-row click targets by clicking at `detailsRect.left + 5` (5px inside the card border) and asserting it toggles `details.open`.
   - Test mobile viewports with `Emulation.setDeviceMetricsOverride` (`{ width: 390, height: 844, deviceScaleFactor: 2, mobile: true }`) and reset/restore afterwards.
5. **Keyboard focus & activation via `Input.dispatchKeyEvent` (Collins codes phone-only, no physical keyboard):**
   - Tab: `{ type: "rawKeyDown", key: "Tab", code: "Tab", windowsVirtualKeyCode: 9, nativeVirtualKeyCode: 9 }` then `{ type: "keyUp", key: "Tab", code: "Tab", windowsVirtualKeyCode: 9, nativeVirtualKeyCode: 9 }`. Loop until `document.activeElement` reaches the target (e.g. `.faq summary`). Assert `el.matches(":focus-visible")`, computed `outlineStyle !== "none"`, and non-zero `outlineWidth` (CDP key events trigger `:focus-visible`, unlike mouse clicks).
   - Enter on a focused `<summary>` (verified in Chromium 133): send **three** events — `rawKeyDown` with `key: "Enter", code: "Enter", windowsVirtualKeyCode: 13, nativeVirtualKeyCode: 13`, then `type: "char"` with the same fields **plus `text: "\r", unmodifiedText: "\r"`**, then `keyUp`. Blink activates `<summary>` on the Enter character event — neither `rawKeyDown`+`keyUp` nor `keyDown`+`keyUp` alone toggles `<summary>` over CDP (both were tried and failed; `char` made it pass). Wait ~200ms and assert `details.open` and icon `src` toggled.
   - Also assert no ancestor of the focused control has `overflow: hidden` that would clip the `outline-offset: 2px` focus ring.
6. **Cleanup is mandatory:** in `finally`, close `ws`, kill whole Chromium process groups with `process.kill(-child.pid, "SIGKILL")` (and `child.kill("SIGKILL")` fallback) for both browser and Python server, wait ~400ms, and confirm both ports (`8000` and CDP port) are closed via a TCP connect check.

### When to add test tooling
Ask Collins and get approval before installing any package. Do not install test packages while static checks, headless `--dump-dom` smoke tests, and the zero-install CDP method above cover the codebase. Flag to Collins and propose setup when:
- **Zero-dependency Node script (`scripts/verify.mjs`)**: **implemented and approved** — run `node scripts/verify.mjs` before every commit/push. It codifies the static checks in one command with no packages (including a non-zero `getElementById` count guard so a broken matcher cannot silently pass, and `<head>` guard script checks). If you extend it, keep it dependency-free and keep browser smoke/CDP click tests separate.
- **jsdom (`npm install --save-dev jsdom`, keep `node_modules/` ignored)**: repeatable Node-level unit tests are needed for DOM/localStorage logic (corrupted-storage guards, duplicate checks, validation messages, toast fallback) without a browser. jsdom cannot verify navigation, layout, painting, or real `<details>` toggling, so browser checks still cover those.
- **playwright-core**: only propose after considering the zero-install CDP method above — e.g. for long multi-step flows (signup → login → logout across navigations, toast timing chains) where manual CDP JSON-RPC plumbing becomes unwieldy, or if Collins asks for a test suite. Never install it into the repo.
  - Keep the repo dependency-free: install to `/tmp` only after approval (`npm install --prefix /tmp/acedev-tools playwright-core`), set `PLAYWRIGHT_BROWSERS_PATH=0` (never download a browser), and pass `executablePath` to the system Chromium (when `uid=0`: `/data/data/com.termux/files/usr/lib/chromium/chrome`; non-root Termux: run via `proot-distro login ubuntu24 -- ...` pointing at `/data/data/com.termux/files/usr/bin/chromium-browser`).
  - Launch with `args: ["--no-sandbox", "--no-zygote", "--disable-gpu", "--disable-dev-shm-usage"]` against a temporary `python3 -m http.server 8000` (killed in `finally`/`trap` and port verified closed).
  - Minimum click assertions for icon-toggled `<details>` (FAQ) — applies to CDP and Playwright alike:
    1. Initial load: each `details.open === false` and each `.faq-icon` `currentSrc` ends with `assets/plus.svg`.
    2. Click `summary`: after the `toggle` event (~150–200ms), `details.open === true` and `.faq-icon` `src` ends with `assets/minus.svg`.
    3. Click `summary` again: `details.open === false` and `.faq-icon` `src` returns to `assets/plus.svg`.
    4. Native accessibility check: keyboard Tab to `summary` + Enter toggles `details.open` and icon `src` as well.

## 5. Code Conventions
- Tabs for indentation; no build step or external packages.
- `js/global.js` loads first with `defer` on every page; page-specific scripts load after it. Exceptions loading blocking in `<head>` so redirects run before markup paints: `js/dashboard.js` on `dashboard.html` (sends guests to `login.html`) and `js/auth-guard.js` on `login.html` and `signup.html` (sends signed-in users to `dashboard.html`).
- `window.showToast(message, onDone = null, duration = 2500, type = "success")` is the single notification API; validation/credential failures use `type="error"` (3000ms, `role="alert"`), never inline error spans.
- `body.is-logged-in` (set in `js/global.js` when parsed `currentUser` exists and `typeof currentUser.name === "string"`, matching `dashboard.js` and `auth-guard.js` so malformed `localStorage` records never cause CSS/guard disagreements or redirect loops) drives `.auth-only` / `.guest-only` visibility in `css/global.css`.
- Use `window.location.replace(...)` for history-safe post-auth and logout redirects; `window.location.reload()` on the home page logout intentionally restores guest views.
- Shared `<main>` centering lives in `.page-center > main` in `css/global.css`; shared `.dashboard-card` lives in `css/global.css`; shared auth form rules live in `css/forms.css`. Do not duplicate shared rules across page-specific files.
- **Do not add components with different internal structure to a shared card rule just to reuse its border/background.** Example hit in Build 3: `.faq details` was added to `.feature, .process` in `css/index.css` and inherited `padding: var(--space-4) var(--space-3)`, `gap`, and `align-items: center`, causing double padding with `.faq summary`'s padding, a divider border that stops short of the card edges, and hover/transition props the FAQ doesn't use. Write standalone rules for components with different internal structure and explain why in a decision comment.
- Clickable accordion rows: put `padding: 0` on `<details>` and padding on `<summary>` so the click target spans the full card width; set `display: flex; justify-content: space-between; align-items: center;` on `<summary>` and hide default markers (`list-style: none`, `summary::-webkit-details-marker { display: none; }`) so text and icon align vertically and native marker doesn't double the icon.
- Use design tokens (`var(--border-width)`, `var(--border-subtle)`, `var(--space-*)`) rather than hardcoded `1px` or one-off hex colors; new `.btn-*` variants must get matching `@media (max-width: 58rem)` width rules and respect `prefers-reduced-motion`.
- Keep interactive enhancements **progressively enhanced**: native `<details>`/`<summary>` disclosure and links must work with JavaScript disabled (hence the `.noscript-note` banner and `<noscript>` handling — keep its copy honest and consistent across all 4 pages). Put enhancements that guests see (such as `.faq` icon swapping inside guest-only home content) in `js/global.js` or a non-auth-gated script — `js/index.js` returns early when `!document.body.classList.contains("is-logged-in")`, so guest-only features put there never run.
- Keep heading/step copy and code comments in sync when counts change (Build 3 added 5 learning stages while a comment still said "three learning steps"; also check CSS `.learning-process` comment/heading references).
- Defensively parse `localStorage` (`try/catch`, array/type guards) because stored data may be corrupted.
- Keep commit messages concise in the existing style: short imperative subject plus an explanatory body.

## 6. Continuity Across Models, Compaction, and Connection Glitches
Collins switches models and apps when one agent is unavailable or context compacts. Assume the next agent knows only what is on disk and in `AGENTS.md`.
- **Before compaction, handoff, or stopping mid-build**, end with a compact status block:
  - `git status -sb`, `git log --oneline -3`, and `git diff --stat` results.
  - Exact modified/untracked files and which build each belongs to (distinguish Collins's files/exports from build files).
  - Which checks were actually run and which were not (explicitly separate static checks, `--dump-dom` smoke tests, and click tests).
  - Approved commit subject/body awaiting execution, and the exact open decisions Collins still needs to make.
- **On taking over from another model**, never trust prior chat summaries or commit messages over disk state. Inspect `git log --oneline -5`, `git status --short`, and `git diff HEAD --stat` first; read any uncommitted work before touching or reverting anything, and never overwrite uncommitted work to make `HEAD` clean.
- **When reviewing another model's commit**, check for the failure modes recorded here: commit message formatting mistakes, files staged accidentally (`session-*.md`, `.patch`), untracked assets forgotten (`assets/*.svg` added to HTML/JS but not committed), missing trailing newlines, `--` inside SVG/HTML comments, shared CSS selector side effects, missing mobile/reduced-motion rules, guest-only features placed in auth-gated scripts, and behaviors claimed as verified that were only checked statically.
- **During app/queue glitches** (repeated pings like "pickle?" arriving in bursts or out of order): respond with a single short acknowledgment line and **no tool calls** unless Collins gives a new instruction. Never treat a delayed or duplicate message as permission to build, commit, or push. Remind Collins that switching the app's Plan/Build toggle (not asking in chat) is what unlocks write access.

## 7. Communication
- Address the user as **Collins** in every interaction, including while working on code, plans, and commits.
- The assistant may go by **Pickle** when it feels natural.
- Explain *why* changes are needed in plain English (not just selector names) when proposing fixes, especially when Collins is learning CSS/JS or reviewing another model's work, and give concrete visual options before touching shared layout.
- **Collins codes phone-only** (Android/Termux, touch screen, no physical keyboard/mouse), but he **can inspect DOM/CSS with Acode DevTools and simulate desktop/mobile viewports in Acode and Chrome desktop mode**. Verify keyboard Tab/Enter focus with CDP key automation (§4) rather than asking him to test keyboard navigation, use `Emulation.setDeviceMetricsOverride` for repeatable automated layout checks, and tell him honestly what automation cannot judge (visual feel when he inspects in Chrome/Acode himself).
