// Auth-page session guard: keeps signed-in visitors off the sign-in and sign-up forms.
// Loaded blocking in <head> on login.html and signup.html so replace() runs before <body> parses.
// This is a prototype routing convenience, not real access control (localStorage is editable in DevTools).

(() => {
	// Use the exact same session validity rule as dashboard.js so malformed records (like "{}")
	// cannot bounce a visitor back and forth between an auth page and the dashboard.
	let user = null;
	try {
		user = JSON.parse(localStorage.getItem("currentUser"));
	} catch {
		user = null;
	}

	// replace() keeps the auth page out of browser history so Back from the dashboard cannot land here.
	if (user && typeof user.name === "string") {
		window.location.replace("./dashboard.html");
	}
})();
