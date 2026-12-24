# AceDev Academy

Learn. Build. Demonstrate. Progress.

AceDev Academy is a free technology education platform intended to grow into a comprehensive educational ecosystem. The long-term strategic reference is [PROJECT_VISION.md](./PROJECT_VISION.md); this README describes the **current frontend prototype** only.

## Current Status

The repository is at Stage 1 of the development direction in `PROJECT_VISION.md`: a static, dependency-free frontend foundation with core pages and a browser-only session prototype. It is not yet a backend-backed learning platform, and future curriculum, assessments, certificates, roles, and portals are not implemented.

### What works now

- **Home (`index.html`)** — guest marketing content (hero, features, how learning works, CTA) and a personalized dashboard card with greeting, Dashboard link, and logout for logged-in users.
- **Sign up (`signup.html`)** — flat validated form with independent password visibility toggles, duplicate username/email checks, `currentUser` session creation, and toast feedback before redirecting to the dashboard.
- **Sign in (`login.html`)** — validated login by username or email, password visibility toggle, stale-session cleanup on failed credentials, and toast feedback before redirecting to the dashboard.
- **Dashboard (`dashboard.html`)** — personalized greeting from the local session and logout with toast feedback.
- **Shared foundation** — `css/global.css` tokens/layout, sticky responsive nav with session-aware links, skip links, `#toast` notifications (success and error styles), mobile menu, back-to-top, and shared SVG assets.

### Prototype authentication note

Authentication is simulated entirely in the browser with `localStorage` (`users` and `currentUser`). Credentials are stored in plaintext and navigation gating is CSS/JavaScript-only. This is suitable for a local UI prototype, **not** for real accounts or access control; proper server-side authentication and permissions are a later development stage.

## Project Structure

```text
.
├── PROJECT_VISION.md      # Long-term strategic reference
├── README.md              # Current prototype overview
├── index.html             # Home (guest + logged-in views)
├── login.html             # Sign in
├── signup.html            # Sign up
├── dashboard.html         # Basic learner dashboard
├── assets/                # Shared SVG icons and logo
├── css/
│   ├── global.css         # Tokens, layout, nav, toast, buttons
│   ├── index.css          # Home sections
│   ├── login.css          # Sign-in form
│   ├── signup.css         # Sign-up form
│   └── dashboard.css      # Dashboard main alignment
└── js/
    ├── global.js          # Session class, toast, menu, back-to-top
    ├── index.js           # Logged-in home greeting and logout
    ├── login.js           # Sign-in validation and flow
    ├── signup.js          # Sign-up validation and flow
    └── dashboard.js       # Dashboard greeting and logout
```

## Running Locally

No installation or build step is required. Open `index.html` directly in a browser, or serve the folder with any static server, for example:

```sh
python3 -m http.server 8000
```

Then visit `http://localhost:8000`. Create an account on `signup.html` to populate the local session and see the logged-in home and dashboard views. Clear site `localStorage` to return to the guest state.

## Verification

Static checks used so far: `node --check` on all `js/*.js`, HTML nesting/duplicate ID/local reference checks, JS ID cross-checks, and CSS brace balance. No automated test suite or browser smoke test is configured yet.

## Direction

`PROJECT_VISION.md` defines the long-term educational philosophy, curriculum areas, four planned portals, product principles, and incremental development stages. Treat it as strategic context rather than a checklist for immediate implementation; the current codebase remains a small, understandable frontend foundation.
