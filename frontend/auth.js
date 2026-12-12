const USERS_KEY = "fsowUsers";
const SESSION_KEY = "fsowSession";
const PASSWORD_ITERATIONS = 120000;

const showMessage = (element, message, isError = false) => {
  if (!element) return;
  element.textContent = message;
  element.classList.toggle("error", isError);
};

const clearMessageOnInput = (form, messageElement) => {
  if (!form || !messageElement) return;
  form.addEventListener("input", () => {
    if (messageElement.textContent) {
      showMessage(messageElement, "");
    }
  });
};

const readSession = () => {
  try {
    const raw = localStorage.getItem(SESSION_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
};

const renderSessionPanel = () => {
  const sessionPanel = document.getElementById("sessionPanel");
  const sessionText = document.getElementById("sessionText");
  if (!sessionPanel || !sessionText) return;

  const session = readSession();
  if (session?.name && session?.email) {
    sessionText.textContent = `Signed in as ${session.name} (${session.email})`;
    sessionPanel.hidden = false;
  } else {
    sessionPanel.hidden = true;
    sessionText.textContent = "";
  }
};

const readUsers = () => {
  let serializedUsers;

  try {
    serializedUsers = localStorage.getItem(USERS_KEY);
  } catch {
    throw new Error("Browser storage is unavailable. Enable storage and try again.");
  }

  if (!serializedUsers) return [];

  try {
    const users = JSON.parse(serializedUsers);
    if (!Array.isArray(users)) {
      throw new Error("Saved account data is invalid. Clear this site's browser data and try again.");
    }
    return users;
  } catch (error) {
    if (error instanceof SyntaxError) {
      throw new Error("Saved account data is invalid. Clear this site's browser data and try again.");
    }
    throw error;
  }
};

const saveUsers = (users) => {
  try {
    localStorage.setItem(USERS_KEY, JSON.stringify(users));
  } catch {
    throw new Error("Could not save your account in browser storage. Check available storage and try again.");
  }
};

const bytesToHex = (bytes) =>
  Array.from(new Uint8Array(bytes), (byte) => byte.toString(16).padStart(2, "0")).join("");

const hexToBytes = (hex) =>
  new Uint8Array(hex.match(/.{2}/g).map((byte) => Number.parseInt(byte, 16)));

const hashPassword = async (password, salt) => {
  if (!globalThis.crypto?.subtle) {
    throw new Error("Secure password support is unavailable. Open this page using the local Vite server.");
  }

  const key = await crypto.subtle.importKey(
    "raw",
    new TextEncoder().encode(password),
    "PBKDF2",
    false,
    ["deriveBits"],
  );
  const hash = await crypto.subtle.deriveBits(
    {
      name: "PBKDF2",
      salt: hexToBytes(salt),
      iterations: PASSWORD_ITERATIONS,
      hash: "SHA-256",
    },
    key,
    256,
  );

  return bytesToHex(hash);
};

const registerForm = document.getElementById("registerForm");
if (registerForm) {
  const registerMessage = document.getElementById("registerMessage");
  const registerPasswordInput = document.getElementById("registerPassword");
  const strengthBar = document.getElementById("strengthBar");
  const strengthText = document.getElementById("strengthText");

  clearMessageOnInput(registerForm, registerMessage);

  if (registerPasswordInput && strengthBar && strengthText) {
    registerPasswordInput.addEventListener("input", () => {
      const value = registerPasswordInput.value;
      let score = 0;
      if (value.length >= 6) score += 1;
      if (value.length >= 10) score += 1;
      if (/[A-Z]/.test(value) && /[a-z]/.test(value)) score += 1;
      if (/\d/.test(value) || /[^A-Za-z0-9]/.test(value)) score += 1;

      const levels = [
        { width: "0%", color: "#ef4444", label: "At least 6 characters" },
        { width: "25%", color: "#ef4444", label: "Weak password" },
        { width: "55%", color: "#f59e0b", label: "Fair password" },
        { width: "80%", color: "#10b981", label: "Good password" },
        { width: "100%", color: "#059669", label: "Strong password" },
      ];
      const level = value.length === 0 ? levels[0] : levels[Math.max(1, score)];
      strengthBar.style.width = level.width;
      strengthBar.style.backgroundColor = level.color;
      strengthText.textContent = level.label;
    });
  }

  registerForm.addEventListener("submit", async (event) => {
    event.preventDefault();
    const name = document.getElementById("fullName").value.trim();
    const email = document.getElementById("registerEmail").value.trim().toLowerCase();
    const phone = document.getElementById("phone").value.trim();
    const password = document.getElementById("registerPassword").value;
    const confirmPassword = document.getElementById("confirmPassword").value;
    const message = registerMessage;

    if (!name || !email || !phone || !password || !confirmPassword) {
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
    if (password !== confirmPassword) {
      showMessage(message, "Passwords do not match.", true);
      return;
    }

    try {
      const users = readUsers();
      if (users.some((user) => user.email === email)) {
        showMessage(message, "An account with this email already exists. Please sign in instead.", true);
        return;
      }

      const salt = bytesToHex(crypto.getRandomValues(new Uint8Array(16)));
      const passwordHash = await hashPassword(password, salt);
      users.push({ name, email, phone, salt, passwordHash });
      saveUsers(users);
      registerForm.reset();
      if (strengthBar && strengthText) {
        strengthBar.style.width = "0%";
        strengthText.textContent = "At least 6 characters";
      }
      showMessage(message, "Account created. You can now sign in.");
    } catch (error) {
      showMessage(message, error.message || "Registration failed. Please try again.", true);
    }
  });
}

const loginForm = document.getElementById("loginForm");
if (loginForm) {
  const loginMessage = document.getElementById("loginMessage");
  clearMessageOnInput(loginForm, loginMessage);
  renderSessionPanel();

  const logoutBtn = document.getElementById("logoutBtn");
  if (logoutBtn) {
    logoutBtn.addEventListener("click", () => {
      try {
        localStorage.removeItem(SESSION_KEY);
      } catch {
        // Ignore storage error on sign out
      }
      renderSessionPanel();
      showMessage(loginMessage, "You have signed out.");
    });
  }

  loginForm.addEventListener("submit", async (event) => {
    event.preventDefault();
    const email = document.getElementById("loginEmail").value.trim().toLowerCase();
    const password = document.getElementById("loginPassword").value;
    const message = loginMessage;

    if (!email || !password) {
      showMessage(message, "Please enter your email and password.", true);
      return;
    }

    try {
      const user = readUsers().find((savedUser) => savedUser.email === email);
      if (!user || (await hashPassword(password, user.salt)) !== user.passwordHash) {
        showMessage(message, "Email or password is incorrect.", true);
        return;
      }

      try {
        localStorage.setItem(SESSION_KEY, JSON.stringify({ name: user.name, email: user.email }));
      } catch {
        throw new Error("Signed in, but this browser could not save your session.");
      }
      renderSessionPanel();
      showMessage(message, `Welcome back, ${user.name}! You are signed in on this browser.`);
    } catch (error) {
      showMessage(message, error.message || "Sign in failed. Please try again.", true);
    }
  });
}

document.querySelectorAll("[data-toggle]").forEach((button) => {
  button.addEventListener("click", () => {
    const input = document.getElementById(button.dataset.toggle);
    if (!input) return;
    const isPassword = input.type === "password";
    input.type = isPassword ? "text" : "password";
    button.textContent = isPassword ? "Hide" : "Show";
    button.setAttribute("aria-pressed", String(isPassword));
    button.setAttribute("aria-label", isPassword ? "Hide password" : "Show password");
  });
});

const forgotLink = document.getElementById("forgotLink");
if (forgotLink) {
  forgotLink.addEventListener("click", (event) => {
    event.preventDefault();
    showMessage(
      document.getElementById("loginMessage"),
      "Password reset is not available in this browser-only demo.",
      true,
    );
  });
}
