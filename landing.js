const API_BASE = "http://localhost:3000";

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

// Agar user already logged in hai toh seedha dashboard par le jao
if (localStorage.getItem("token")) {
    window.location.href = "index.html";
}

function openModal() {
    authModal.classList.remove("hidden");
}

function closeModal() {
    authModal.classList.add("hidden");
    errorEl.textContent = "";
    errorEl.style.display = "none";
}

function showError(msg) {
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
    errorEl.textContent = "";
    errorEl.style.display = "none";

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

authForm?.addEventListener("submit", async (e) => {
    e.preventDefault();
    errorEl.textContent = "";
    errorEl.style.display = "none";

    const email = emailInput.value.trim();
    const password = passwordInput.value;
    const name = nameInput.value.trim();

    const endpoint = isRegisterMode ? "/api/auth/register" : "/api/auth/login";
    const payload = isRegisterMode ? { name, email, password } : { email, password };

    try {
        const res = await fetch(`${API_BASE}${endpoint}`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(payload)
        });

        const data = await res.json();

        if (!res.ok) {
            showError(data.message || "Authentication failed.");
            return;
        }

        if (!isRegisterMode && data.token) {
            localStorage.setItem("token", data.token);
            window.location.href = "index.html";
            return;
        }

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