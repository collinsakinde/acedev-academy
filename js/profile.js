// Profile page behavior: edit the local prototype account, export a local JSON copy, and delete the account.
// All data stays in browser localStorage as plaintext; this is UI-only prototype behavior, not secure account management.
(() => {
	// Safe parse because localStorage may contain corrupted JSON or unexpected types.
	let currentUser = null;
	try {
		currentUser = JSON.parse(localStorage.getItem("currentUser"));
	} catch {
		currentUser = null;
	}

	// member-guard.js already redirects guests in <head>, but keep a defensive fallback.
	if (!currentUser || typeof currentUser.name !== "string") {
		window.location.replace("./login.html");
		return;
	}

	const form = document.getElementById("profile-form");
	const nameInput = document.getElementById("profile-name");
	const usernameInput = document.getElementById("profile-username");
	const emailInput = document.getElementById("profile-email");
	const interestInput = document.getElementById("profile-interest");
	const bioInput = document.getElementById("profile-bio");
	const resetBtn = document.getElementById("profile-reset");
	const exportBtn = document.getElementById("export-data-btn");
	const deleteBtn = document.getElementById("delete-account-btn");
	const deleteConfirm = document.getElementById("delete-confirm");
	const deleteConfirmBtn = document.getElementById("delete-confirm-btn");
	const deleteCancelBtn = document.getElementById("delete-cancel-btn");

	if (!form || !nameInput || !usernameInput || !emailInput || !interestInput || !bioInput) return;

	const showError = message => {
		if (window.showToast) {
			window.showToast(message, null, 3000, "error");
		}
	};

	const loadUsers = () => {
		try {
			const users = JSON.parse(localStorage.getItem("users"));
			return Array.isArray(users) ? users : [];
		} catch {
			return [];
		}
	};

	const normalizeEmail = value => value.trim().toLowerCase();
	const normalizeUsername = value => value.trim();

	const findUserIndex = users => {
		const currentUsername = typeof currentUser.username === "string" ? currentUser.username.toLowerCase() : "";
		const currentEmail = typeof currentUser.email === "string" ? currentUser.email.toLowerCase() : "";

		// Match by username first, then email, so changing one field does not lose the other record link.
		let index = users.findIndex(
			u => u && typeof u.username === "string" && u.username.toLowerCase() === currentUsername
		);
		if (index === -1 && currentEmail) {
			index = users.findIndex(
				u => u && typeof u.email === "string" && u.email.toLowerCase() === currentEmail
			);
		}
		return index;
	};

	let users = loadUsers();
	let userIndex = findUserIndex(users);

	// Old accounts may not have bio/interest; missing values fall back safely without migrating data globally.
	const readProfile = source => ({
		name: typeof source.name === "string" ? source.name : "",
		username: typeof source.username === "string" ? source.username : "",
		email: typeof source.email === "string" ? source.email : "",
		interest: typeof source.interest === "string" ? source.interest : "",
		bio: typeof source.bio === "string" ? source.bio : ""
	});

	let savedProfile = readProfile(userIndex >= 0 ? users[userIndex] : currentUser);

	const fillForm = profile => {
		nameInput.value = profile.name;
		usernameInput.value = profile.username;
		emailInput.value = profile.email;
		interestInput.value = profile.interest;
		bioInput.value = profile.bio;
	};

	fillForm(savedProfile);

	// Reset restores the last saved values (not blank defaults) so a mistyped touch edit is easy to undo.
	if (resetBtn) {
		resetBtn.addEventListener("click", e => {
			e.preventDefault();
			fillForm(savedProfile);
			if (window.showToast) {
				window.showToast("Profile reset to saved values.");
			}
		});
	}

	form.addEventListener("submit", e => {
		// novalidate lets the shared toast show one clear message and keep focus control consistent.
		e.preventDefault();

		// Only iterate real input fields for Enter-to-next behavior; textarea should keep Enter as newline.
		const fields = Array.from(form.querySelectorAll("input"));
		const active = document.activeElement;
		const activeField = fields.includes(active) ? active : null;
		const name = nameInput.value.trim();
		const username = normalizeUsername(usernameInput.value);
		const email = normalizeEmail(emailInput.value);
		const interest = interestInput.value;
		const bio = bioInput.value.trim();

		const getInvalidMessage = field => {
			if (field === nameInput && !name) return "Please enter your full name.";

			if (field === usernameInput) {
				if (!username) return "Please enter a username.";
				if (username.length < 3) return "Username must be at least 3 characters.";
				if (!/^[A-Za-z0-9]+$/.test(username)) return "Username can only use letters and numbers.";
			}

			if (field === emailInput) {
				if (!email) return "Please enter your email address.";
				if (!emailInput.checkValidity()) return "Please enter a valid email address.";
			}

			return field.checkValidity() ? "" : field.validationMessage;
		};

		const reportInvalid = field => {
			showError(getInvalidMessage(field));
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

		// Re-read users at save time so another tab/window change is less likely to be overwritten blindly.
		users = loadUsers();
		userIndex = findUserIndex(users);

		if (userIndex === -1) {
			// A currentUser session can outlive its users[] record if localStorage was edited manually.
			// Do not create a half-linked record here; exporting/deleting still work from the current session.
			showError("Your saved account record was not found in this browser. Sign up again or export your data first.");
			return;
		}

		const usernameLower = username.toLowerCase();
		const emailLower = email;
		const usernameTaken = users.some(
			(u, index) =>
				index !== userIndex &&
				u &&
				typeof u.username === "string" &&
				u.username.toLowerCase() === usernameLower
		);
		if (usernameTaken) {
			showError("Username already exists.");
			usernameInput.focus();
			return;
		}

		const emailTaken = users.some(
			(u, index) =>
				index !== userIndex &&
				u &&
				typeof u.email === "string" &&
				u.email.toLowerCase() === emailLower
		);
		if (emailTaken) {
			showError("Email already exists.");
			emailInput.focus();
			return;
		}

		const previousUsername = typeof users[userIndex].username === "string" ? users[userIndex].username : "";
		const previousEmail = typeof users[userIndex].email === "string" ? users[userIndex].email : "";

		// Preserve password and any unknown fields; only update profile fields the user can edit here.
		const updatedUser = {
			...users[userIndex],
			name,
			username,
			email,
			interest,
			bio
		};

		users[userIndex] = updatedUser;

		try {
			localStorage.setItem("users", JSON.stringify(users));
			localStorage.setItem("currentUser", JSON.stringify(updatedUser));
		} catch {
			showError("Could not save your profile in this browser.");
			return;
		}

		currentUser = updatedUser;
		savedProfile = readProfile(updatedUser);
		fillForm(savedProfile);

		const loginChanged =
			previousUsername.toLowerCase() !== usernameLower || previousEmail.toLowerCase() !== emailLower;
		const message = loginChanged
			? "Profile saved. Use your updated username or email next time you sign in."
			: "Profile saved.";

		if (window.showToast) {
			window.showToast(message);
		}
	});

	// Export the current local profile as JSON; never include the password.
	if (exportBtn) {
		exportBtn.addEventListener("click", () => {
			const profile = readProfile(currentUser);
			const exportData = {
				name: profile.name,
				username: profile.username,
				email: profile.email,
				interest: profile.interest,
				bio: profile.bio,
				exportedAt: new Date().toISOString(),
				note: "AceDev Academy Stage 1 local prototype export. Password is not included."
			};

			try {
				const blob = new Blob([JSON.stringify(exportData, null, 2)], { type: "application/json" });
				const url = URL.createObjectURL(blob);
				const link = document.createElement("a");
				const safeName = (profile.username || "acedev-profile").replace(/[^A-Za-z0-9_-]/g, "-");
				link.href = url;
				link.download = `${safeName}-profile.json`;
				document.body.appendChild(link);
				link.click();
				link.remove();
				// Delay revoking the object URL so browsers have time to open/read the download before cleanup.
				setTimeout(() => URL.revokeObjectURL(url), 1000);
				if (window.showToast) {
					window.showToast("Profile data downloaded.");
				}
			} catch {
				showError("Could not download your profile data.");
			}
		});
	}

	// Two-step delete confirmation prevents a one-tap destructive action on touch screens.
	if (deleteBtn && deleteConfirm && deleteConfirmBtn && deleteCancelBtn) {
		deleteBtn.addEventListener("click", () => {
			deleteConfirm.hidden = false;
			deleteBtn.setAttribute("aria-expanded", "true");
			deleteCancelBtn.focus();
		});

		deleteCancelBtn.addEventListener("click", () => {
			deleteConfirm.hidden = true;
			deleteBtn.setAttribute("aria-expanded", "false");
			deleteBtn.focus();
		});

		deleteConfirmBtn.addEventListener("click", () => {
			users = loadUsers();
			userIndex = findUserIndex(users);
			if (userIndex >= 0) {
				users.splice(userIndex, 1);
				try {
					localStorage.setItem("users", JSON.stringify(users));
				} catch {
					showError("Could not update local account data.");
					return;
				}
			}

			localStorage.removeItem("currentUser");

			// replace() prevents Back from returning to a profile page whose local session was just removed.
			if (window.showToast) {
				window.showToast("Your local account was deleted.", () => {
					window.location.replace("./index.html");
				});
			} else {
				window.location.replace("./index.html");
			}
		});
	}
})();
