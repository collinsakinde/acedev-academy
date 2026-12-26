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

## 3. Mandatory Comment System
Use **section + decision comments** in every file:
- Explain what each section does, why non-obvious choices were made, accessibility intent, and prototype caveats.
- Do not add comments that merely restate obvious lines.
- Syntax: HTML `<!-- ... -->`, CSS `/* ... */` banners and notes, JavaScript `//`.
- Apply the same system to every new or edited file, including verification of comment delimiter balance.
- Documentation/comment-only passes must not change code tokens or behavior; verify with a comment-stripped diff against `HEAD`.

## 4. Verification
Run these checks after every build (headless Chromium is available; jsdom and an automated test suite are not installed):
- `for f in js/*.js; do node --check "$f"; done` — JS syntax.
- HTML: balanced nesting, no duplicate IDs, all local `href`/`src` targets exist, balanced `<!-- -->` markers.
- JavaScript: every `getElementById(...)` ID exists in some HTML page.
- CSS: balanced `{}` braces and `/* */` markers; effective shared rules unchanged when refactoring.
- Comment-stripped diff vs `HEAD` to confirm only intended code changes (or zero code changes on comment-only passes).
- Headless browser smoke test: serve the folder with `python3 -m http.server 8000`, then run Chromium with `--headless --no-sandbox --no-zygote --disable-gpu --disable-dev-shm-usage --virtual-time-budget=5000 --user-data-dir=/tmp/acedev-smoke/profile --dump-dom` on each page; confirm the guest dashboard redirects to `login.html` and local assets return 200. Only `ubuntu24` may be used for project/browser work in proot; never log in to `ubuntu` unless Collins explicitly says so. When the shell runs as root (`uid=0`), `proot`/`proot-distro` fails with `execve("/usr/bin/bash")`, so execute `/data/data/com.termux/files/usr/lib/chromium/chrome` directly (mode `0700 root:root`); from a non-root Termux shell, use `proot-distro login ubuntu24 -- /data/data/com.termux/files/usr/bin/chromium-browser ...`.
- Report the diff stat and accurately state what was and was not verified, explicitly noting whether browser smoke tests were run and their outcome.
- Ask before starting or leaving a background server running; stop test servers after use unless asked.

### When to add test tooling
Do not install test packages while the static checks above and headless `--dump-dom` smoke tests cover the codebase. Flag to the user and propose setup when:
- **Zero-dependency Node script (`scripts/verify.mjs`, `node --test`)**: manual static checks become repetitive or error-prone (shared CSS/JS refactors, more than ~20 source files, or recurring regressions). Codifies JS syntax, HTML nesting/IDs/refs, CSS/comment balance, JS ID cross-checks, and comment-stripped diffs in one command; no packages.
- **jsdom (`npm install --save-dev jsdom`)**: repeatable Node-level unit tests are needed for DOM/localStorage logic (corrupted-storage guards, duplicate checks, validation messages, toast fallback) without a browser. Keep `node_modules/` ignored; jsdom cannot verify navigation, layout, or painting, so browser smoke tests still cover those.
- **playwright-core (in `/tmp` or devDependencies, pointed at `/data/data/com.termux/files/usr/bin/chromium-browser` or `/data/data/com.termux/files/usr/lib/chromium/chrome` when running as root, with `PLAYWRIGHT_BROWSERS_PATH=0`, no browser download)**: interactive flows need automatic verification (signup → login → logout, password toggles, mobile menu, toast timing) or `--dump-dom` checks are no longer enough.

## 5. Code Conventions
- Tabs for indentation; no build step or external packages.
- `js/global.js` loads first with `defer` on every page; page-specific scripts load after it. Exception: `js/dashboard.js` loads blocking in `<head>` so guests redirect before the dashboard markup paints.
- `window.showToast(message, onDone = null, duration = 2500, type = "success")` is the single notification API; validation/credential failures use `type="error"` (3000ms, `role="alert"`), never inline error spans.
- `body.is-logged-in` (set in `js/global.js`) drives `.auth-only` / `.guest-only` visibility in `css/global.css`.
- Use `window.location.replace(...)` for history-safe post-auth and logout redirects; `window.location.reload()` on the home page logout intentionally restores guest views.
- Shared `<main>` centering lives in `.page-center > main` in `css/global.css`; shared `.dashboard-card` lives in `css/global.css`; shared auth form rules live in `css/forms.css`. Do not duplicate shared rules across page-specific files.
- Defensively parse `localStorage` (`try/catch`, array/type guards) because stored data may be corrupted.
- Keep commit messages concise in the existing style: short imperative subject plus an explanatory body.

## 6. Communication
- Address the user as **Collins** in every interaction, including while working on code, plans, and commits.
- The assistant may go by **Pickle** when it feels natural.
