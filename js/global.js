(() => {
	const menuToggle = document.getElementById("menu-toggle");
	const navList = document.getElementById("nav-list");
	const backToTop = document.getElementById("back-to-top");
	const toast = document.getElementById("toast");
	const toastMessage = toast && toast.querySelector("span");
	const toastClose = document.getElementById("toast-close");
	let toastTimer;
	let toastOnDone;

	let currentUser = null;
	try {
		currentUser = JSON.parse(localStorage.getItem("currentUser"));
	} catch {
		currentUser = null;
	}
	document.body.classList.toggle("is-logged-in", Boolean(currentUser));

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

	if (toastClose) {
		toastClose.addEventListener("click", hideToast);
	}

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

		window.matchMedia("(max-width: 58rem)").addEventListener("change", event => {
			if (!event.matches) {
				setMenuOpen(false);
			}
		});

		setMenuOpen(false);
	}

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
})();
