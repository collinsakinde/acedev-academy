(() => {
	if (!document.body.classList.contains("is-logged-in")) return;

	let user = null;
	try {
		user = JSON.parse(localStorage.getItem("currentUser"));
	} catch {
		user = null;
	}

	const name = user && typeof user.name === "string" ? user.name : "there";

	const greeting = document.getElementById("home-greeting");
	if (greeting) {
		greeting.textContent = `Welcome back, ${name}!`;
	}

	const cardGreeting = document.getElementById("home-dashboard-greeting");
	if (cardGreeting) {
		cardGreeting.textContent = `Welcome, ${name}!`;
	}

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
