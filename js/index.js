// Home page session behavior: personalize the logged-in view and handle logout from the home card.
// Guest marketing content is hidden by CSS (.guest-only) when global.js sets body.is-logged-in.

(() => {
	// Nothing to personalize for visitors; leave the static marketing page untouched.
	if (!document.body.classList.contains("is-logged-in")) return;

	// Safe parse because localStorage may hold corrupted JSON even when the session class is set.
	let user = null;
	try {
		user = JSON.parse(localStorage.getItem("currentUser"));
	} catch {
		user = null;
	}

	// Fall back to "there" if an older or partial user record has no name string.
	const name = user && typeof user.name === "string" ? user.name : "there";

	const greeting = document.getElementById("home-greeting");
	if (greeting) {
		greeting.textContent = `Welcome back, ${name}!`;
	}

	const cardGreeting = document.getElementById("home-dashboard-greeting");
	if (cardGreeting) {
		cardGreeting.textContent = `Welcome, ${name}!`;
	}

	// Reload rather than redirect so global.js recomputes body.is-logged-in and restores the guest view/nav.
	const logoutBtn = document.getElementById("home-logout-btn");
	if (logoutBtn) {
		logoutBtn.addEventListener("click", () => {
			localStorage.removeItem("currentUser");

			if (window.showToast) {
				window.showToast("You have been logged out.", () => {
					window.location.reload();
				});
			} else {
				window.location.reload();
			}
		});
	}
})();
