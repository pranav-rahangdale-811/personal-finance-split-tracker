// Base URL for the SplitLedger backend REST API (supports optional config override)
const API_BASE = window.APP_CONFIG?.API_BASE || "";
const API_URL = `${API_BASE}/api/transactions`;

const token = localStorage.getItem("token");
if (!token) {
    window.location.href = "landing.html";
}

// Builds authorization headers for protected API calls and optional JSON content type
function getAuthHeaders(includeJson = false) {
    const headers = {
        Authorization: `Bearer ${token}`
    };
    if (includeJson) {
        headers["Content-Type"] = "application/json";
    }
    return headers;
}

// Clears the stored session token and redirects unauthenticated users to the landing page
function handleUnauthorized() {
    localStorage.removeItem("token");
    window.location.href = "landing.html";
}

// 1. DOM Element References
const form = document.querySelector("form");
const title = document.querySelector("#title");
const amount = document.querySelector("#amount");
const type = document.querySelector("#type");
const category = document.querySelector("#category");
const splitCount = document.querySelector("#split-count");
const list = document.querySelector("#transaction-list");

const searchInput = document.querySelector("#search-input");
const filterContainer = document.querySelector("#filter-buttons");
const categoryFilter = document.querySelector("#category-filter");

const submitBtn = form.querySelector('button[type="submit"]');
const formHeading = document.querySelector("#form-heading");
const cancelBtn = document.querySelector("#cancel-edit");

const totalIncomeInd = document.querySelector("#total-income");
const totalExpenseInd = document.querySelector("#total-expense");
const netBalanceInd = document.querySelector("#net-balance");

const modal = document.querySelector("#transaction-modal");
const openModalBtn = document.querySelector("#open-modal-btn");
const closeModalBtn = document.querySelector("#close-modal-btn");

const logoutBtn = document.querySelector("#logout-btn");

logoutBtn?.addEventListener("click", () => {
    localStorage.removeItem("token");
    window.location.href = "landing.html";
});

// 2. Application State
let transactions = [];
let editingId = null;
let activeFilter = "all";
let activeCategory = "all";
let searchQuery = "";
let financeChart = null;

// 3. Summary Cards & Monochrome Theme Chart
// Initializes or updates the doughnut chart comparing total income and expense
function renderFinanceChart(totalIncome, totalExpense) {
    const chartCanvas = document.querySelector("#finance-chart");
    if (!chartCanvas || typeof Chart === "undefined") return;

    const hasData = totalIncome > 0 || totalExpense > 0;
    const chartValues = hasData ? [totalIncome, totalExpense] : [1, 1];
    const chartColors = hasData
        ? ["#111111", "#9e9e9e"]
        : ["#e0e0e0", "#ececec"];

    if (!financeChart) {
        financeChart = new Chart(chartCanvas, {
            type: "doughnut",
            data: {
                labels: ["INCOME", "EXPENSE"],
                datasets: [{
                    data: chartValues,
                    backgroundColor: chartColors,
                    borderColor: "#f2f2f2",
                    borderWidth: 3,
                    hoverOffset: 6
                }]
            },
            options: {
                responsive: true,
                cutout: "66%",
                plugins: {
                    legend: {
                        position: "bottom",
                        labels: {
                            color: "#111111",
                            boxWidth: 12,
                            boxHeight: 12,
                            padding: 16,
                            font: {
                                family: "Satoshi, system-ui, sans-serif",
                                size: 12,
                                weight: "700"
                            }
                        }
                    },
                    tooltip: {
                        enabled: hasData,
                        backgroundColor: "#111111",
                        titleColor: "#f6f6f6",
                        bodyColor: "#f6f6f6",
                        padding: 10,
                        cornerRadius: 0,
                        callbacks: {
                            label: (ctx) => ` ${ctx.label}: ₹${Number(ctx.raw).toFixed(2)}`
                        }
                    }
                }
            }
        });
        return;
    }

    financeChart.data.datasets[0].data = chartValues;
    financeChart.data.datasets[0].backgroundColor = chartColors;
    financeChart.options.plugins.tooltip.enabled = hasData;
    financeChart.update();
}

// Calculates split-aware income, expense, and net balance totals and syncs the chart
function updateSummary() {
    let totalIncome = 0;
    let totalExpense = 0;

    transactions.forEach((item) => {
        const share = item.amount / (item.splitCount || 1);
        if (item.type === "income") {
            totalIncome += share;
        } else {
            totalExpense += share;
        }
    });

    totalIncomeInd.textContent = "₹" + totalIncome.toFixed(2);
    totalExpenseInd.textContent = "₹" + totalExpense.toFixed(2);
    netBalanceInd.textContent = "₹" + (totalIncome - totalExpense).toFixed(2);

    renderFinanceChart(totalIncome, totalExpense);
}

// 4. List Rendering with Type, Split, Category & Search Filters
// Renders filtered transaction rows and action buttons into the list container
function renderTransactions() {
    list.innerHTML = "";

    transactions.forEach((item) => {
        if (activeFilter === "income" && item.type !== "income") return;
        if (activeFilter === "expense" && item.type !== "expense") return;
        if (activeFilter === "split" && (item.splitCount || 1) <= 1) return;

        const itemCategory = item.category || "general";
        if (activeCategory !== "all" && itemCategory !== activeCategory) return;

        if (!item.title.toLowerCase().includes(searchQuery.trim().toLowerCase())) {
            return;
        }

        const share = item.amount / (item.splitCount || 1);
        const splitLabel = item.splitCount > 1
            ? ` (₹${share.toFixed(2)}/person for ${item.splitCount})`
            : "";

        const li = document.createElement("li");

        const details = document.createElement("span");
        details.textContent = `${item.title} - ₹${item.amount} [${itemCategory}] (${item.type})${splitLabel}`;

        const buttons = document.createElement("div");
        const txId = item._id || item.id;

        const editBtn = document.createElement("button");
        editBtn.className = "btn-secondary";
        editBtn.textContent = "Edit";
        editBtn.dataset.editId = txId;
        editBtn.style.marginRight = "8px";

        const deleteBtn = document.createElement("button");
        deleteBtn.className = "btn-secondary";
        deleteBtn.textContent = "Delete";
        deleteBtn.dataset.id = txId;

        buttons.appendChild(editBtn);
        buttons.appendChild(deleteBtn);
        li.appendChild(details);
        li.appendChild(buttons);
        list.appendChild(li);
    });
}

// Re-renders both summary cards/chart and the transaction list
function refreshApp() {
    updateSummary();
    renderTransactions();
}

// 5. Modal & Form Reset Helpers
// Resets edit state and restores default form labels and button visibility
function cancelEditing() {
    editingId = null;
    form.reset();
    category.value = "general";
    splitCount.value = "1";
    formHeading.textContent = "Add Transaction";
    submitBtn.textContent = "Add Entry";
    cancelBtn.style.display = "none";
}

// Displays the transaction modal dialog
function openModal() {
    modal.classList.remove("hidden");
}

// Hides the transaction modal dialog and resets any active edit state
function closeModal() {
    modal.classList.add("hidden");
    cancelEditing();
}

// 6. Backend API Operations (GET, POST, PUT, DELETE)
// Fetches all transactions for the authenticated user and refreshes the UI
async function fetchTransactions() {
    if (!token) return;

    try {
        const response = await fetch(API_URL, {
            headers: getAuthHeaders()
        });

        if (response.status === 401) {
            handleUnauthorized();
            return;
        }

        if (!response.ok) {
            throw new Error(`Failed to load transactions (HTTP ${response.status})`);
        }

        transactions = await response.json();
        refreshApp();
    } catch (error) {
        console.error("Failed to fetch transactions:", error.message);
        list.innerHTML = "";
        const statusItem = document.createElement("li");
        statusItem.textContent = `Unable to load transactions (${error.message}). Check backend server.`;
        list.appendChild(statusItem);
    }
}

openModalBtn.addEventListener("click", openModal);
closeModalBtn.addEventListener("click", closeModal);
cancelBtn.addEventListener("click", closeModal);

modal.addEventListener("click", (event) => {
    if (event.target === modal) {
        closeModal();
    }
});

form.addEventListener("submit", async (event) => {
    event.preventDefault();

    const cleanTitle = title.value.trim();
    const numericAmount = Number(amount.value);
    const validSplitCount = Math.max(1, Number(splitCount.value) || 1);

    if (cleanTitle === "" || numericAmount <= 0) {
        alert("Please enter a valid title and an amount greater than 0.");
        return;
    }

    const payload = {
        title: cleanTitle,
        amount: numericAmount,
        type: type.value,
        category: category.value,
        splitCount: validSplitCount
    };

    try {
        if (editingId !== null) {
            const response = await fetch(`${API_URL}/${editingId}`, {
                method: "PUT",
                headers: getAuthHeaders(true),
                body: JSON.stringify(payload)
            });

            if (response.status === 401) {
                handleUnauthorized();
                return;
            }

            if (!response.ok) {
                throw new Error(`Failed to update transaction (HTTP ${response.status})`);
            }

            const updatedTransaction = await response.json();
            const index = transactions.findIndex((item) => (item._id || item.id) === editingId);
            if (index !== -1) {
                transactions[index] = updatedTransaction;
            }
        } else {
            const response = await fetch(API_URL, {
                method: "POST",
                headers: getAuthHeaders(true),
                body: JSON.stringify(payload)
            });

            if (response.status === 401) {
                handleUnauthorized();
                return;
            }

            if (!response.ok) {
                throw new Error(`Failed to create transaction (HTTP ${response.status})`);
            }

            const savedTransaction = await response.json();
            transactions.unshift(savedTransaction);
        }

        refreshApp();
        closeModal();
    } catch (error) {
        console.error("Error saving transaction:", error.message);
        alert(`Could not save transaction to the server (${error.message}).`);
    }
});

list.addEventListener("click", async (event) => {
    const clickedButton = event.target.closest("button");
    if (!clickedButton) return;

    const deleteId = clickedButton.dataset.id;
    const editId = clickedButton.dataset.editId;

    if (deleteId) {
        try {
            const response = await fetch(`${API_URL}/${deleteId}`, {
                method: "DELETE",
                headers: getAuthHeaders()
            });

            if (response.status === 401) {
                handleUnauthorized();
                return;
            }

            if (!response.ok) {
                throw new Error(`Failed to delete transaction (HTTP ${response.status})`);
            }

            transactions = transactions.filter((item) => (item._id || item.id) !== deleteId);
            if (editingId === deleteId) {
                cancelEditing();
            }
            refreshApp();
        } catch (error) {
            console.error("Error deleting transaction:", error.message);
            alert(`Could not delete transaction from the server (${error.message}).`);
        }
    }

    if (editId) {
        const item = transactions.find((tx) => (tx._id || tx.id) === editId);
        if (!item) return;

        editingId = item._id || item.id;
        title.value = item.title;
        amount.value = item.amount;
        type.value = item.type;
        category.value = item.category || "general";
        splitCount.value = item.splitCount || 1;

        formHeading.textContent = "Edit Transaction";
        submitBtn.textContent = "Update Entry";
        cancelBtn.style.display = "inline-block";
        openModal();
    }
});

// 7. Search & Filter Listeners
searchInput.addEventListener("input", () => {
    searchQuery = searchInput.value;
    renderTransactions();
});

filterContainer.addEventListener("click", (event) => {
    const filterBtn = event.target.closest("[data-filter]");
    if (filterBtn) {
        activeFilter = filterBtn.dataset.filter;
        filterContainer.querySelectorAll(".filter-btn").forEach((btn) => {
            btn.classList.toggle("active", btn.dataset.filter === activeFilter);
        });
        renderTransactions();
    }
});

categoryFilter.addEventListener("change", () => {
    activeCategory = categoryFilter.value;
    renderTransactions();
});

// Initial load from backend
if (token) {
    fetchTransactions();
}