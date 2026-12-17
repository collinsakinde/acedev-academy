const form = document.querySelector("form");

form.addEventListener("submit", function (e) {
	e.preventDefault();

	const login = document.getElementById("username").value.trim();

	const password = document.getElementById("password").value;

	const users = JSON.parse(localStorage.getItem("users")) || [];

	const user = users.find(
		u =>
			u.username.toLowerCase() === login.toLowerCase() ||
			u.email.toLowerCase() === login.toLowerCase()
	);

	if (!user) {
		alert("Account not found.");
		return;
	}

	if (user.password !== password) {
		alert("Incorrect password.");
		return;
	}

	localStorage.setItem("currentUser", JSON.stringify(user));

	alert(`Welcome back, ${user.name}!`);

	// Change this to dashboard page
	// window.location.href = "dashboard.html";
});
