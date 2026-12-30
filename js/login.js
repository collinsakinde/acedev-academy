// Sign-in flow: password visibility, client-side validation, and localStorage-backed prototype login.
// Validation and credential errors are shown in the shared #toast rather than inline under fields.
// Credentials are plaintext in localStorage; this is a UI prototype, not secure authentication.

(() => {
	const form = document.querySelector("form");
	const passwordInput = document.getElementById("password");
	const togglePassword = document.querySelector(".toggle-password");
	const toast = document.getElementById("toast");
	const toastMessage = toast && toast.querySelector("span");

	// Prefer the shared toast API from global.js; fall back to direct DOM updates if it is unavailable.
	// Error toasts use a longer 3s duration and type="error" for role="alert" + red border styling.
	const showLoginError = message => {
		if (window.showToast) {
			window.showToast(message, null, 3000, "error");
		} else if (toast && toastMessage) {
			toastMessage.textContent = message;
			toast.classList.add("error", "show");
			toast.setAttribute("role", "alert");
		}
	};

	// Toggle password type and keep the eye icon and ARIA state synchronized with the new visibility.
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
		// The form uses novalidate so custom messages can be routed through the toast consistently.
		e.preventDefault();

		// Report one invalid field at a time through the toast. If Enter triggers submit from a valid
		// middle field, move to the next field instead of jumping to a later invalid one; validate
		// the whole form in order when submitting from the last field or the submit button.
		const fields = Array.from(form.querySelectorAll("input"));
		const active = document.activeElement;
		const activeField = fields.includes(active) ? active : null;
		const getInvalidMessage = field =>
			field.checkValidity() ? "" : field.validationMessage;

		const reportInvalid = field => {
			showLoginError(getInvalidMessage(field));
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

		const login = document.getElementById("username").value.trim();
		const password = passwordInput.value;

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

		// Accept either username or email, case-insensitively; null-guard each entry.
		const user = users.find(
			u =>
				u &&
				((typeof u.username === "string" &&
					u.username.toLowerCase() === login.toLowerCase()) ||
					(typeof u.email === "string" &&
						u.email.toLowerCase() === login.toLowerCase()))
		);

		// Clear a stale session only when credentials fail, not when the form is merely invalid.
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

		// Successful login establishes the prototype session, then lets the welcome toast finish
		// before replace() navigates so Back cannot return to the sign-in form while logged in.
		localStorage.setItem("currentUser", JSON.stringify(user));

		const welcomeName = typeof user.name === "string" ? user.name : "there";
		if (window.showToast) {
			window.showToast(`Welcome back, ${welcomeName}!`, () => {
				window.location.replace("./dashboard.html");
			});
		} else {
			window.location.replace("./dashboard.html");
		}
	});
})();
