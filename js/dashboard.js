// Dashboard behavior: render the local account summary and handle logout after the member guard
// allows the page to load. This is a client-side prototype view, not a secure account page.
(() => {
	// Safe parse because localStorage may hold corrupted JSON or an unexpected shape.
	let user = null;
	try {
		user = JSON.parse(localStorage.getItem("currentUser"));
	} catch {
		user = null;
	}

	// The blocking member-guard.js in <head> already redirects guests, but keep a defensive
	// fallback in case a malformed session survives long enough for this deferred script to run.
	if (!user || typeof user.name !== "string") {
		window.location.replace("./login.html");
		return;
	}

	const greeting = document.getElementById("dashboard-greeting");
	const username = document.getElementById("dashboard-username");
	const email = document.getElementById("dashboard-email");
	const interest = document.getElementById("dashboard-interest");
	const bio = document.getElementById("dashboard-bio");
	const bioRow = document.getElementById("dashboard-bio-row");
	const logoutBtn = document.getElementById("logout-btn");

	const name = typeof user.name === "string" ? user.name : "there";
	if (greeting) {
		greeting.textContent = `Welcome, ${name}!`;
	}
	if (username) {
		username.textContent = typeof user.username === "string" && user.username ? user.username : "—";
	}
	if (email) {
		email.textContent = typeof user.email === "string" && user.email ? user.email : "—";
	}
	if (interest) {
		interest.textContent =
			typeof user.interest === "string" && user.interest ? user.interest : "Not chosen yet";
	}

	// Bio is optional on older accounts, so hide the whole row instead of showing an empty placeholder.
	const bioText = typeof user.bio === "string" ? user.bio.trim() : "";
	if (bio) {
		bio.textContent = bioText;
	}
	if (bioRow) {
		bioRow.hidden = !bioText;
	}

	// Clear the prototype session, then let the logout toast finish before replace()
	// returns to sign-in so Back cannot bounce to the guarded dashboard.
	if (logoutBtn) {
		logoutBtn.addEventListener("click", () => {
			localStorage.removeItem("currentUser");

			if (window.showToast) {
				window.showToast("You have been logged out.", () => {
					window.location.replace("./login.html");
				});
			} else {
				window.location.replace("./login.html");
			}
		});
	}
})();
