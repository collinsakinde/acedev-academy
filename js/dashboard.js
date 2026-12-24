(() => {
	const greeting = document.getElementById("dashboard-greeting");
	const logoutBtn = document.getElementById("logout-btn");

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
