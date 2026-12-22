// Base URL for the SplitLedger authentication API (supports optional config override)
const API_BASE = window.APP_CONFIG?.API_BASE || "";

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

// Displays an authentication error or status message inside the form
function showError(msg) {
    errorEl.textContent = msg;
    errorEl.style.display = "block";
}

// Clears and hides the authentication message element
function clearError() {
    errorEl.textContent = "";
    errorEl.style.display = "none";
}

toggleModeBtn.addEventListener("click", () => {
    isRegisterMode = !isRegisterMode;
    clearError();

    if (isRegisterMode) {
        authHeading.textContent = "REGISTER";
        submitBtn.textContent = "CREATE ACCOUNT";
        toggleModeBtn.textContent = "BACK TO LOGIN";
        nameField.style.display = "block";
    } else {
        authHeading.textContent = "LOGIN";
        submitBtn.textContent = "LOGIN";
        toggleModeBtn.textContent = "CREATE ACCOUNT";
        nameField.style.display = "none";
    }
});

authForm.addEventListener("submit", async (e) => {
    e.preventDefault();
    clearError();

    const email = emailInput.value.trim();
    const password = passwordInput.value;
    const name = nameInput.value.trim();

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
            showError(data.message || `Authentication failed (HTTP ${res.status})`);
            return;
        }

        // Save JWT token on login and navigate to the dashboard
        if (!isRegisterMode && data.token) {
            localStorage.setItem("token", data.token);
            window.location.href = "index.html";
            return;
        }

        // Switch back to login mode after registration so the user can sign in
        isRegisterMode = false;
        authHeading.textContent = "LOGIN";
        submitBtn.textContent = "LOGIN";
        toggleModeBtn.textContent = "CREATE ACCOUNT";
        nameField.style.display = "none";
        passwordInput.value = "";
        showError("Account created. Please log in with your email and password.");
    } catch (err) {
        showError("Could not connect to the server. Please check if the backend is running.");
    }
});