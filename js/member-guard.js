// Shared member-page session guard: keeps guests off local-only member pages.
// Loaded blocking in <head> on dashboard.html and profile.html so replace() runs before <body> parses.
// This is a prototype routing convenience, not real access control (localStorage is editable in DevTools).
(() => {
	// Use the same session validity rule as global.js and auth-guard.js so corrupted records (like "{}")
	// cannot bounce a visitor back and forth between auth and member pages.
	let user = null;
	try {
		user = JSON.parse(localStorage.getItem("currentUser"));
	} catch {
		user = null;
	}

	// replace() keeps the guarded page out of browser history so Back cannot land here after login or logout.
	if (!user || typeof user.name !== "string") {
		window.location.replace("./login.html");
	}
})();
