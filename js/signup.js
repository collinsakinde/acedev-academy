(() => {
	const form = document.querySelector("form");
	const toggleButtons = document.querySelectorAll(".toggle-password");

	function showError(input, message) {
		const group = input.closest(".form-group");
		const error = group && group.querySelector(".error");

		if (error) {
			error.textContent = message;
			error.classList.add("show");
			error.id = `${input.id}-error`;
			input.setAttribute("aria-invalid", "true");
			input.setAttribute("aria-describedby", error.id);
		}
	}

	function clearError(input) {
		const group = input.closest(".form-group");
		const error = group && group.querySelector(".error");

		if (error) {
			error.textContent = "";
			error.classList.remove("show");
			input.removeAttribute("aria-invalid");
			input.removeAttribute("aria-describedby");
		}
	}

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

		let valid = true;
		const fields = form.querySelectorAll("input");
		const passwordInput = document.getElementById("password");

		fields.forEach(field => {
			clearError(field);

			if (field.id === "confirm-password") {
				if (field.value !== passwordInput.value) {
					showError(field, "Passwords do not match.");
					valid = false;
				}
				return;
			}

			if (!field.checkValidity()) {
				showError(field, field.validationMessage);
				valid = false;
			}
		});

		if (!valid) {
			const firstInvalid = form.querySelector('[aria-invalid="true"]');
			if (firstInvalid) {
				firstInvalid.focus();
			}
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
			showError(document.getElementById("username"), "Username already exists.");
			return;
		}

		if (emailExists) {
			showError(document.getElementById("email"), "Email already exists.");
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
