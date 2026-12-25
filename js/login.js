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

		// Report only the first invalid field's message and move focus there for keyboard users.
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

		if (window.showToast) {
			window.showToast(`Welcome back, ${user.name}!`, () => {
				window.location.replace("./dashboard.html");
			});
		} else {
			window.location.replace("./dashboard.html");
		}
	});
})();
