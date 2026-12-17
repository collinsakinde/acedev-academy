const form = document.querySelector("form");

const steps = document.querySelectorAll(".step");
const nextBtn = document.getElementById("nextBtn");
const backBtn = document.getElementById("backBtn");
const submitBtn = document.getElementById("submitBtn");
const stepCounter = document.getElementById("stepCounter");
const passwordInput = document.getElementById("password");
const togglePassword = document.querySelector(".toggle-password");

let currentStep = 0;

showStep(currentStep);

function showStep(index) {
	steps.forEach((step, i) => {
		step.classList.toggle("active", i === index);
	});

	stepCounter.textContent = `Step ${index + 1} of ${steps.length}`;

	backBtn.style.display = index === 0 ? "none" : "block";
	nextBtn.style.display = index === steps.length - 1 ? "none" : "block";
	submitBtn.style.display = index === steps.length - 1 ? "block" : "none";
}

function showError(input, message) {
	const error = input.parentElement.querySelector(".error");

	if (error) {
		error.textContent = message;
		error.classList.add("show");
	}
}

function clearError(input) {
	const error = input.parentElement.querySelector(".error");

	if (error) {
		error.textContent = "";
		error.classList.remove("show");
	}
}

function validateStep(stepIndex) {
	let valid = true;

	const fields = steps[stepIndex].querySelectorAll("input, textarea, select");

	fields.forEach(field => {
		clearError(field);

		if (field.disabled) return;

		if (field.type === "radio" || field.type === "checkbox") return;

		if (field.id === "number" && field.value.trim() === "") return;

		if (
			field.id === "confirm-password" &&
			field.value !== document.getElementById("password").value
		) {
			showError(field, "Passwords do not match.");
			valid = false;
			return;
		}

		if (!field.checkValidity()) {
			showError(field, field.validationMessage);
			valid = false;
		}
	});

	return valid;
}

nextBtn.addEventListener("click", () => {
	if (!validateStep(currentStep)) return;

	currentStep++;
	showStep(currentStep);
});

backBtn.addEventListener("click", () => {
	currentStep--;
	showStep(currentStep);
});

form.addEventListener("submit", e => {
	e.preventDefault();

	if (!validateStep(currentStep)) return;

	const users = JSON.parse(localStorage.getItem("users")) || [];

	const username = document.getElementById("username").value.trim();
	const email = document.getElementById("email").value.trim().toLowerCase();

	const usernameExists = users.some(
		user => user.username.toLowerCase() === username.toLowerCase()
	);

	const emailExists = users.some(user => user.email.toLowerCase() === email);

	if (usernameExists) {
		alert("Username already exists.");
		currentStep = 0;
		showStep(currentStep);
		return;
	}

	if (emailExists) {
		alert("Email already exists.");
		currentStep = 0;
		showStep(currentStep);
		return;
	}

	const skills = [];

	document
		.querySelectorAll('input[name="skills"]:checked')
		.forEach(skill => skills.push(skill.value));

	const user = {
		name: document.getElementById("name").value.trim(),
		username,
		email,
		phone: document.getElementById("number").value.trim(),
		course: document.getElementById("course").value,
		experience: document.querySelector('input[name="experience"]:checked')
			.value,
		skills,
		reason: document.getElementById("reason").value.trim(),
		password: document.getElementById("password").value
	};

	users.push(user);

	localStorage.setItem("users", JSON.stringify(users));

	alert("Account created successfully!");

	form.reset();

	currentStep = 0;

	showStep(currentStep);

	window.location.href = "./login.html";
});
