(() => {
	const form = document.querySelector("form");
	const toggleButtons = document.querySelectorAll(".toggle-password");
	const toast = document.getElementById("toast");
	const toastMessage = toast && toast.querySelector("span");

	const showSignupError = message => {
		if (window.showToast) {
			window.showToast(message, null, 3000, "error");
		} else if (toast && toastMessage) {
			toastMessage.textContent = message;
			toast.classList.add("error", "show");
			toast.setAttribute("role", "alert");
		}
	};

	toggleButtons.forEach(button => {
		const wrapper = button.closest(".password-wrapper");
		const input = wrapper && wrapper.querySelector("input");

		if (!input) return;

		button.addEventListener("click", () => {
			const isVisible = input.type === "text";
			input.type = isVisible ? "password" : "text";

			const icon = button.querySelector(".svg");
			if (icon) {
				icon.src = isVisible
					? "./assets/eye-open.svg"
					: "./assets/eye-closed.svg";
			}

			button.setAttribute(
				"aria-label",
				isVisible ? "Show password" : "Hide password"
			);
			button.setAttribute("aria-pressed", String(!isVisible));
		});
	});

	if (!form) return;

	form.addEventListener("submit", e => {
		e.preventDefault();

		const passwordInput = document.getElementById("password");
		const fields = form.querySelectorAll("input");
		let firstInvalid = null;
		let firstMessage = "";

		fields.forEach(field => {
			if (firstInvalid) return;

			if (field.id === "confirm-password") {
				if (field.value !== passwordInput.value) {
					firstInvalid = field;
					firstMessage = "Passwords do not match.";
				}
				return;
			}

			if (!field.checkValidity()) {
				firstInvalid = field;
				firstMessage = field.validationMessage;
			}
		});

		if (firstInvalid) {
			showSignupError(firstMessage);
			firstInvalid.focus();
			return;
		}

		let users = [];
		try {
			users = JSON.parse(localStorage.getItem("users")) || [];
			if (!Array.isArray(users)) {
				users = [];
			}
		} catch {
			users = [];
		}

		const username = document.getElementById("username").value.trim();
		const email = document.getElementById("email").value.trim().toLowerCase();

		const usernameExists = users.some(
			user =>
				user &&
				typeof user.username === "string" &&
				user.username.toLowerCase() === username.toLowerCase()
		);

		const emailExists = users.some(
			user =>
				user &&
				typeof user.email === "string" &&
				user.email.toLowerCase() === email
		);

		if (usernameExists) {
			showSignupError("Username already exists.");
			document.getElementById("username").focus();
			return;
		}

		if (emailExists) {
			showSignupError("Email already exists.");
			document.getElementById("email").focus();
			return;
		}

		const user = {
			name: document.getElementById("name").value.trim(),
			username,
			email,
			password: passwordInput.value
		};

		users.push(user);
		localStorage.setItem("users", JSON.stringify(users));
		localStorage.setItem("currentUser", JSON.stringify(user));

		form.reset();

		toggleButtons.forEach(button => {
			const wrapper = button.closest(".password-wrapper");
			const input = wrapper && wrapper.querySelector("input");

			if (!input) return;

			input.type = "password";
			const icon = button.querySelector(".svg");
			if (icon) {
				icon.src = "./assets/eye-open.svg";
			}
			button.setAttribute("aria-label", "Show password");
			button.setAttribute("aria-pressed", "false");
		});

		if (window.showToast) {
			window.showToast("Account created successfully!", () => {
				window.location.href = "./dashboard.html";
			});
		} else {
			window.location.href = "./dashboard.html";
		}
	});
})();
