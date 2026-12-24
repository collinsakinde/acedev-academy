(() => {
	const form = document.querySelector("form");
	const passwordInput = document.getElementById("password");
	const togglePassword = document.querySelector(".toggle-password");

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

		let valid = true;
		const fields = form.querySelectorAll("input");

		fields.forEach(field => {
			clearError(field);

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
			showError(document.getElementById("username"), "Account not found.");
			return;
		}

		if (user.password !== password) {
			localStorage.removeItem("currentUser");
			showError(passwordInput, "Incorrect password.");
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
