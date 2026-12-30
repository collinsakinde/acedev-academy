// Shared behavior for every page: session state, toast notifications, mobile nav, and back-to-top.
// Wrapped in an IIFE so helpers stay private; window.showToast is the only intentional global.
// The session is a browser-only prototype stored in localStorage, not real authentication.

(() => {
	// Elements are optional because not every page renders a toast, mobile menu, or back-to-top button.
	const menuToggle = document.getElementById("menu-toggle");
	const navList = document.getElementById("nav-list");
	const backToTop = document.getElementById("back-to-top");
	const toast = document.getElementById("toast");
	const toastMessage = toast && toast.querySelector("span");
	const toastClose = document.getElementById("toast-close");
	let toastTimer;
	let toastOnDone;

	// Session state: CSS uses body.is-logged-in to swap guest/auth navigation and home views.
	// Parsing is guarded because localStorage can contain corrupted JSON or be disabled; the name check
	// mirrors dashboard.js and auth-guard.js so CSS navigation and JS redirects never disagree.
	let currentUser = null;
	try {
		currentUser = JSON.parse(localStorage.getItem("currentUser"));
	} catch {
		currentUser = null;
	}
	document.body.classList.toggle(
		"is-logged-in",
		Boolean(currentUser && typeof currentUser.name === "string")
	);

	// Hide the toast, cancel its auto-dismiss timer, and then run any deferred navigation callback.
	// Disabling the close button while hidden prevents keyboard focus from landing on an invisible control.
	const hideToast = () => {
		clearTimeout(toastTimer);
		if (toast) {
			toast.classList.remove("show", "error");
			toast.removeAttribute("role");
		}
		if (toastClose) {
			toastClose.disabled = true;
		}
		const done = toastOnDone;
		toastOnDone = null;
		if (done) {
			done();
		}
	};

	// Toast API used by login, signup, dashboard, and home scripts.
	// type="error" adds role="alert" and the red border so validation failures are announced and distinct.
	// onDone lets a success toast finish its message before redirecting or reloading the page.
	if (toast && toastMessage) {
		window.showToast = (message, onDone = null, duration = 2500, type = "success") => {
			const isError = type === "error";
			toastMessage.textContent = message;
			toastOnDone = onDone;
			toast.classList.toggle("error", isError);
			if (isError) {
				toast.setAttribute("role", "alert");
			} else {
				toast.removeAttribute("role");
			}
			toast.classList.add("show");
			if (toastClose) {
				toastClose.disabled = false;
			}
			clearTimeout(toastTimer);
			toastTimer = setTimeout(hideToast, duration);
		};
	}

	// Manual dismissal uses the same path as auto-dismiss, so any onDone callback still runs.
	if (toastClose) {
		toastClose.addEventListener("click", hideToast);
	}

	// Mobile navigation: keep ARIA state, CSS .is-open, and the open/close SVG icon in sync.
	// The menu closes on link click, Escape (which returns focus), outside click, or leaving mobile width.
	if (menuToggle && navList) {
		const setMenuOpen = isOpen => {
			menuToggle.setAttribute("aria-expanded", String(isOpen));
			menuToggle.setAttribute(
				"aria-label",
				isOpen ? "Close navigation" : "Open navigation"
			);
			navList.classList.toggle("is-open", isOpen);

			const icon = menuToggle.querySelector(".svg");
			if (icon) {
				icon.src = isOpen
					? "./assets/menu-close.svg"
					: "./assets/menu-open.svg";
			}
		};

		menuToggle.addEventListener("click", () => {
			setMenuOpen(menuToggle.getAttribute("aria-expanded") !== "true");
		});

		navList.addEventListener("click", event => {
			if (event.target.closest("a")) {
				setMenuOpen(false);
			}
		});

		document.addEventListener("keydown", event => {
			if (
				event.key === "Escape" &&
				menuToggle.getAttribute("aria-expanded") === "true"
			) {
				setMenuOpen(false);
				menuToggle.focus();
			}
		});

		document.addEventListener("click", event => {
			if (
				menuToggle.getAttribute("aria-expanded") === "true" &&
				!menuToggle.contains(event.target) &&
				!navList.contains(event.target)
			) {
				setMenuOpen(false);
			}
		});

		// matchMedia mirrors the 58rem breakpoint in css/global.css.
		window.matchMedia("(max-width: 58rem)").addEventListener("change", event => {
			if (!event.matches) {
				setMenuOpen(false);
			}
		});

		setMenuOpen(false);
	}

	// Back-to-top: smooth scroll for sighted users, plus moving focus to h1 for keyboard/screen-reader users.
	if (backToTop) {
		backToTop.addEventListener("click", () => {
			window.scrollTo({ top: 0, behavior: "smooth" });
			const heading = document.querySelector("h1");
			if (heading) {
				heading.setAttribute("tabindex", "-1");
				heading.focus({ preventScroll: true });
			}
		});
	}

	// FAQ disclosure icons: this block sits here, after the back-to-top block, because it
	// belongs to the shared behavior loaded on every page; it must also run for guests,
	// while js/index.js exits early for guests. It handles every .faq details row, not
	// just the first; without JS, the native details still toggles and the icon stays plus.
	const faqDetailsList = document.querySelectorAll(".faq details");
	faqDetailsList.forEach(faqDetails => {
		const faqIcon = faqDetails.querySelector("summary .faq-icon");
		if (faqIcon) {
			const setFaqIconSrc = open => {
				faqIcon.src = open ? "./assets/minus.svg" : "./assets/plus.svg";
			};
			setFaqIconSrc(faqDetails.open);
			faqDetails.addEventListener("toggle", () => {
				setFaqIconSrc(faqDetails.open);
			});
		}
	});
})();
