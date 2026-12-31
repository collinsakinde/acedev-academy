# AceDev Academy

Learn. Build. Demonstrate. Progress.

AceDev Academy is a free technology education platform intended to grow into a comprehensive educational ecosystem. The long-term educational direction lives in [PROJECT_VISION.md](./PROJECT_VISION.md); this README describes the **current frontend prototype** only.

## Current Status

The repository is at Stage 1 of the direction in `PROJECT_VISION.md`: a static, dependency-free frontend foundation with core pages and a browser-only session prototype. There is no backend yet, and curriculum, assessments, certificates, roles, and portals are not implemented.

### What works now

- **Home (`index.html`)** — guest marketing content (hero, features, how learning works, FAQ, call to action) and a personalized dashboard card with greeting, Dashboard link, and logout for signed-in visitors.
- **Sign up (`signup.html`)** — validated form with independent password visibility toggles, duplicate username/email checks, `currentUser` session creation, and toast feedback before redirecting to the dashboard; already signed-in visitors are redirected to the dashboard before the form paints.
- **Sign in (`login.html`)** — validated login by username or email, password visibility toggle, stale-session cleanup on failed credentials, and toast feedback before redirecting to the dashboard; already signed-in visitors are redirected to the dashboard before the form paints.
- **Dashboard (`dashboard.html`)** — local account summary (name, username, email, main interest, optional bio), links to Profile and free learning resources, logout with toast feedback, and an early guest redirect before the page paints.
- **Profile (`profile.html`)** — local-only profile editing (name, username, email, main interest, bio) with duplicate username/email checks that exclude the current account, JSON profile export with password omitted, and two-step local account deletion.
- **Custom 404 page (`404.html`)** — GitHub Pages not-found page that reuses the shared navigation, footer, and card styling, with links back to Home and Sign in.
- **Shared foundation** — Obsidian + Violet/Cyan dark theme with semantic design tokens, a masked blueprint grid and layered ambient glow, glass surfaces for nav/cards/footer, fluid typography and spacing, sticky responsive nav with session-aware links, skip link, `#toast` notifications (success and error), mobile menu, lavender pill back-to-top button, and shared SVG icons.
- **Footer** — three zones: brand and an honest Stage 1 prototype note, links to [The Odin Project](https://www.theodinproject.com/), [freeCodeCamp](https://www.freecodecamp.org/), and [MDN Web Docs](https://developer.mozilla.org/) (opening in new tabs), and the back-to-top control; arranged in columns on wide screens and stacked centrally on mobile.
- **Link previews and canonical URLs** — Open Graph and Twitter summary card metadata plus canonical URLs on the main pages (`noindex` on `dashboard.html`, `profile.html`, and `404.html` so personal or missing URLs stay out of search indexes).

### Prototype authentication note

Authentication is simulated entirely in the browser with `localStorage` (`users` and `currentUser`). Credentials and profile fields are stored in plaintext and navigation gating is CSS/JavaScript-only. This is suitable for a local UI prototype, **not** for real accounts or access control; proper server-side authentication and permissions are a later development stage. Profile JSON exports intentionally omit the password.

## Project Structure

```text
.
├── PROJECT_VISION.md      # Long-term educational vision
├── README.md              # Current prototype overview
├── index.html             # Home (guest + logged-in views)
├── login.html             # Sign in
├── signup.html            # Sign up
├── dashboard.html         # Local learner dashboard
├── profile.html           # Local profile editor and account actions
├── 404.html               # Custom GitHub Pages not-found page
├── assets/                # Shared SVG logo, menu, password-toggle, and FAQ icons
├── css/
│   ├── global.css         # Tokens, blueprint grid, layout, nav, footer, toast, buttons
│   ├── index.css          # Home sections
│   ├── forms.css          # Shared sign-in/sign-up form
│   └── member.css         # Member-only dashboard/profile layout and actions
├── scripts/
│   └── verify.mjs         # Dependency-free static checks (node scripts/verify.mjs)
└── js/
    ├── global.js          # Session state, toast, menu, back-to-top, FAQ icons
    ├── auth-guard.js      # Head guard sending signed-in visitors from auth pages to dashboard
    ├── member-guard.js    # Head guard sending guests from member pages to login
    ├── index.js           # Logged-in home greeting and logout
    ├── login.js           # Sign-in validation and flow
    ├── signup.js          # Sign-up validation and flow
    ├── dashboard.js       # Dashboard account summary and logout
    └── profile.js         # Profile edit, local export, and account deletion
```

## Live Demo

Try the current Stage 1 prototype hosted on GitHub Pages: **<https://collinsakinde.github.io/acedev-academy/>**.

Accounts you create on the live demo exist only in your own browser's `localStorage` in plain text; nothing is sent to a server and no accounts are shared between visitors.

## Running Locally

No installation or build step is required. Open `index.html` directly in a browser, or serve the folder with any static server, for example:

```sh
python3 -m http.server 8000
```

Then visit `http://localhost:8000`. Create an account on `signup.html` to populate the local session and see the logged-in home and dashboard views. Clear site `localStorage` to return to the guest state.

## Checking Locally

There are no npm dependencies or installed test packages. Run the dependency-free static check script with Node:

```sh
node scripts/verify.mjs
```

It checks JavaScript syntax, HTML tag nesting, unique IDs, local `href`/`src` targets and anchors, HTML/SVG comment rules, `getElementById` references, CSS brace/comment balance, SVG XML validity (also parsed with Python's `xml.etree.ElementTree` when `python3` is available), trailing newlines, session-guard script placement, canonical/Open Graph/Twitter metadata, and `404.html` metadata rules.

Pages are also checked in a browser for layout, navigation, and session behavior (the script above does not replace browser checks).

## Direction

For the long-term educational philosophy, curriculum areas, planned portals, and product principles, see [PROJECT_VISION.md](./PROJECT_VISION.md). The current repository is a small, understandable frontend foundation.
