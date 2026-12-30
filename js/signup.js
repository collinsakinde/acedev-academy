// Sign-up flow: flat validated form, independent password toggles, and localStorage-backed prototype registration.
// All validation and duplicate errors appear in #toast; success sets currentUser and redirects to the dashboard.
// Credentials are plaintext in localStorage; this is a UI prototype, not secure account creation.

(() => {
	const form = document.querySelector("form");
	const toggleButtons = document.querySelectorAll(".toggle-password");
	const toast = document.getElementById("toast");
	const toastMessage = toast && toast.querySelector("span");

	// Mirrors showLoginError in login.js so both auth pages present errors the same way.
	const showSignupError = message => {
		if (window.showToast) {
			window.showToast(message, null, 3000, "error");
		} else if (toast && toastMessage) {
			toastMessage.textContent = message;
			toast.classList.add("error", "show");
			toast.setAttribute("role", "alert");
		}
	};

	// Bind each eye button to the input inside its own .password-wrapper so show/hide states stay independent.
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
		// The form uses novalidate so custom messages can be routed through the toast consistently.
		e.preventDefault();

		const passwordInput = document.getElementById("password");
		// Report one invalid field at a time through the toast. If Enter triggers submit from a valid
		// middle field, move to the next field instead of jumping to a later invalid one; validate
		// the whole form in order when submitting from the last field or the submit button.
		const fields = Array.from(form.querySelectorAll("input"));
		const active = document.activeElement;
		const activeField = fields.includes(active) ? active : null;
		const getInvalidMessage = field => {
			if (field.id === "confirm-password" && field.value !== passwordInput.value) {
				return "Passwords do not match.";
			}

			return field.checkValidity() ? "" : field.validationMessage;
		};

		const reportInvalid = field => {
			showSignupError(getInvalidMessage(field));
			field.focus();
		};

		if (activeField) {
			const activeMessage = getInvalidMessage(activeField);
			if (activeMessage) {
				reportInvalid(activeField);
				return;
			}

			const nextField = fields[fields.indexOf(activeField) + 1];
			if (nextField) {
				nextField.focus();
				return;
			}
		}

		for (const field of fields) {
			if (getInvalidMessage(field)) {
				reportInvalid(field);
				return;
			}
		}

		// Guard against missing, non-array, or corrupted user data in localStorage.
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

		// Case-insensitive duplicate checks with null/type guards for stored records.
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

		// Store the user list and immediately establish currentUser so signup goes straight to the dashboard.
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

		// form.reset() does not restore input types or toggle ARIA/icon state, so reset both eye buttons manually.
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

		// Let the success toast display, then replace() so Back cannot return to the sign-up form.
		if (window.showToast) {
			window.showToast("Account created successfully!", () => {
				window.location.replace("./dashboard.html");
			});
		} else {
			window.location.replace("./dashboard.html");
		}
	});
})();
