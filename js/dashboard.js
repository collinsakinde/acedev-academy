// Dashboard behavior: greet the local session user and handle logout.
// This is a client-side prototype guard, not server-side authorization.

(() => {
	const greeting = document.getElementById("dashboard-greeting");
	const logoutBtn = document.getElementById("logout-btn");

	// Guard localStorage parsing and require a valid name before showing the dashboard.
	let user = null;
	try {
		user = JSON.parse(localStorage.getItem("currentUser"));
	} catch {
		user = null;
	}

	if (!user || typeof user.name !== "string") {
		window.location.href = "./login.html";
		return;
	}

	if (greeting) {
		greeting.textContent = `Welcome, ${user.name}!`;
	}

	// Clear the prototype session, then let the logout toast finish before returning to sign-in.
	if (logoutBtn) {
		logoutBtn.addEventListener("click", () => {
			localStorage.removeItem("currentUser");

			if (window.showToast) {
				window.showToast("You have been logged out.", () => {
					window.location.href = "./login.html";
				});
			} else {
				window.location.href = "./login.html";
			}
		});
	}
})();
