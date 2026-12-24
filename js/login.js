(() => {
	const form = document.querySelector("form");
	const passwordInput = document.getElementById("password");
	const togglePassword = document.querySelector(".toggle-password");
	const toast = document.getElementById("toast");
	const toastMessage = toast && toast.querySelector("span");

	const showLoginError = message => {
		if (window.showToast) {
			window.showToast(message, null, 3000, "error");
		} else if (toast && toastMessage) {
			toastMessage.textContent = message;
			toast.classList.add("error", "show");
			toast.setAttribute("role", "alert");
		}
	};

	if (togglePassword && passwordInput) {
		togglePassword.addEventListener("click", () => {
			const isVisible = passwordInput.type === "text";
			passwordInput.type = isVisible ? "password" : "text";

			const icon = togglePassword.querySelector(".svg");
			if (icon) {
				icon.src = isVisible
					? "./assets/eye-open.svg"
					: "./assets/eye-closed.svg";
			}

			togglePassword.setAttribute(
				"aria-label",
				isVisible ? "Show password" : "Hide password"
			);
			togglePassword.setAttribute("aria-pressed", String(!isVisible));
		});
	}

	if (!form) return;

	form.addEventListener("submit", e => {
		e.preventDefault();

		let firstInvalid = null;
		let firstMessage = "";
		const fields = form.querySelectorAll("input");

		fields.forEach(field => {
			if (!field.checkValidity()) {
				if (!firstInvalid) {
					firstInvalid = field;
					firstMessage = field.validationMessage;
				}
			}
		});

		if (firstInvalid) {
			showLoginError(firstMessage);
			firstInvalid.focus();
			return;
		}

		const login = document.getElementById("username").value.trim();
		const password = passwordInput.value;

		let users = [];
		try {
			users = JSON.parse(localStorage.getItem("users")) || [];
			if (!Array.isArray(users)) {
				users = [];
			}
		} catch {
			users = [];
		}

		const user = users.find(
			u =>
				u &&
				((typeof u.username === "string" &&
					u.username.toLowerCase() === login.toLowerCase()) ||
					(typeof u.email === "string" &&
						u.email.toLowerCase() === login.toLowerCase()))
		);

		if (!user) {
			localStorage.removeItem("currentUser");
			showLoginError("Account not found.");
			return;
		}

		if (user.password !== password) {
			localStorage.removeItem("currentUser");
			showLoginError("Incorrect password.");
			return;
		}

		localStorage.setItem("currentUser", JSON.stringify(user));

		if (window.showToast) {
			window.showToast(`Welcome back, ${user.name}!`, () => {
				window.location.href = "./dashboard.html";
			});
		} else {
			window.location.href = "./dashboard.html";
		}
	});
})();
