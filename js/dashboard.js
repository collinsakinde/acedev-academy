// Dashboard behavior: guard the local session before the body parses, then greet the user
// and handle logout once the DOM exists. This is a client-side prototype guard, not authorization.

(() => {
	// Guard localStorage parsing and require a valid name before allowing the dashboard to render.
	let user = null;
	try {
		user = JSON.parse(localStorage.getItem("currentUser"));
	} catch {
		user = null;
	}

	// Loaded blocking in <head> so replace() stops guests before any dashboard markup paints;
	// replace() also avoids leaving a dashboard entry in history that would bounce on Back.
	if (!user || typeof user.name !== "string") {
		window.location.replace("./login.html");
		return;
	}

	// The greeting and logout button do not exist yet while <head> is parsing; wait for the DOM.
	document.addEventListener("DOMContentLoaded", () => {
		const greeting = document.getElementById("dashboard-greeting");
		const logoutBtn = document.getElementById("logout-btn");

		if (greeting) {
			greeting.textContent = `Welcome, ${user.name}!`;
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
	});
})();
