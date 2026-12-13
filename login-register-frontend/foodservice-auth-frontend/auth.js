// Frontend-only form interactions. Connect these forms to your backend for real authentication.
document.querySelectorAll("[data-toggle]").forEach((button) => {
  button.addEventListener("click", () => {
    const input = document.getElementById(button.dataset.toggle);
    const isPassword = input.type === "password";
    input.type = isPassword ? "text" : "password";
    button.textContent = isPassword ? "Hide" : "Show";
  });
});

const showMessage = (element, message, isError = false) => {
  if (!element) return;
  element.textContent = message;
  element.classList.toggle("error", isError);
};

const loginForm = document.getElementById("loginForm");
if (loginForm) {
  loginForm.addEventListener("submit", (event) => {
    event.preventDefault();
    const email = document.getElementById("loginEmail").value.trim();
    const password = document.getElementById("loginPassword").value;
    const message = document.getElementById("loginMessage");

    if (!email || !password) {
      showMessage(message, "Please enter your email and password.", true);
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      showMessage(message, "Please enter a valid email address.", true);
      return;
    }
    showMessage(message, "Form looks good. Connect your backend to sign in.");
  });
}

const registerForm = document.getElementById("registerForm");
if (registerForm) {
  registerForm.addEventListener("submit", (event) => {
    event.preventDefault();
    const name = document.getElementById("fullName").value.trim();
    const email = document.getElementById("registerEmail").value.trim();
    const phone = document.getElementById("phone").value.trim();
    const password = document.getElementById("registerPassword").value;
    const message = document.getElementById("registerMessage");

    if (!name || !email || !phone || !password) {
      showMessage(message, "Please fill in all fields.", true);
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      showMessage(message, "Please enter a valid email address.", true);
      return;
    }
    if (!/^\d{10}$/.test(phone)) {
      showMessage(message, "Enter a valid 10-digit phone number.", true);
      return;
    }
    if (password.length < 6) {
      showMessage(message, "Password must be at least 6 characters.", true);
      return;
    }
    showMessage(message, "Details validated. Connect your backend to create the account.");
    registerForm.reset();
  });
}

const forgotLink = document.getElementById("forgotLink");
if (forgotLink) {
  forgotLink.addEventListener("click", (event) => {
    event.preventDefault();
    showMessage(document.getElementById("loginMessage"), "Please contact your project administrator to reset your password.");
  });
}
