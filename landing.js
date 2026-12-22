// Base URL for the SplitLedger authentication API (supports optional config override)
const API_BASE = window.APP_CONFIG?.API_BASE || "";

const openAuthModalBtn = document.getElementById("open-auth-modal");
const heroAuthBtn = document.getElementById("hero-auth-btn");
const closeAuthModalBtn = document.getElementById("close-auth-modal");
const authModal = document.getElementById("auth-modal");

const authForm = document.getElementById("auth-form");
const authHeading = document.getElementById("auth-heading");
const nameField = document.getElementById("auth-name-field");
const nameInput = document.getElementById("auth-name");
const emailInput = document.getElementById("auth-email");
const passwordInput = document.getElementById("auth-password");
const toggleModeBtn = document.getElementById("toggle-auth-mode");
const submitBtn = document.getElementById("auth-submit-btn");
const errorEl = document.getElementById("auth-error");

let isRegisterMode = false;

// Redirects already authenticated users straight to the main dashboard
if (localStorage.getItem("token")) {
    window.location.href = "index.html";
}

// Opens the authentication modal dialog
function openModal() {
    authModal?.classList.remove("hidden");
}

// Closes the authentication modal and clears any displayed error message
function closeModal() {
    authModal?.classList.add("hidden");
    if (errorEl) {
        errorEl.textContent = "";
        errorEl.style.display = "none";
    }
}

// Displays an authentication error or status message inside the modal
function showError(msg) {
    if (!errorEl) return;
    errorEl.textContent = msg;
    errorEl.style.display = "block";
}

openAuthModalBtn?.addEventListener("click", openModal);
heroAuthBtn?.addEventListener("click", openModal);
closeAuthModalBtn?.addEventListener("click", closeModal);

authModal?.addEventListener("click", (event) => {
    if (event.target === authModal) {
        closeModal();
    }
});

toggleModeBtn?.addEventListener("click", () => {
    isRegisterMode = !isRegisterMode;
    if (errorEl) {
        errorEl.textContent = "";
        errorEl.style.display = "none";
    }

    if (isRegisterMode) {
        if (authHeading) authHeading.textContent = "REGISTER";
        if (submitBtn) submitBtn.textContent = "CREATE ACCOUNT";
        if (toggleModeBtn) toggleModeBtn.textContent = "BACK TO LOGIN";
        if (nameField) nameField.style.display = "block";
    } else {
        if (authHeading) authHeading.textContent = "LOGIN";
        if (submitBtn) submitBtn.textContent = "LOGIN";
        if (toggleModeBtn) toggleModeBtn.textContent = "CREATE ACCOUNT";
        if (nameField) nameField.style.display = "none";
    }
});

authForm?.addEventListener("submit", async (e) => {
    e.preventDefault();
    if (errorEl) {
        errorEl.textContent = "";
        errorEl.style.display = "none";
    }

    const email = emailInput?.value.trim() || "";
    const password = passwordInput?.value || "";
    const name = nameInput?.value.trim() || "";

    if (isRegisterMode && !name) {
        showError("Please enter your name to create an account.");
        return;
    }

    const endpoint = isRegisterMode ? "/api/auth/register" : "/api/auth/login";
    const payload = isRegisterMode ? { name, email, password } : { email, password };

    try {
        const res = await fetch(`${API_BASE}${endpoint}`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(payload)
        });

        let data = {};
        try {
            data = await res.json();
        } catch {
            data = {};
        }

        if (!res.ok) {
            showError(data.message || `Authentication failed (HTTP ${res.status}).`);
            return;
        }

        if (!isRegisterMode && data.token) {
            localStorage.setItem("token", data.token);
            window.location.href = "index.html";
            return;
        }

        isRegisterMode = false;
        if (authHeading) authHeading.textContent = "LOGIN";
        if (submitBtn) submitBtn.textContent = "LOGIN";
        if (toggleModeBtn) toggleModeBtn.textContent = "CREATE ACCOUNT";
        if (nameField) nameField.style.display = "none";
        if (passwordInput) passwordInput.value = "";
        showError("Account created. Please log in with your email and password.");
    } catch (err) {
        showError("Could not connect to the server. Please check if the backend is running.");
    }
});