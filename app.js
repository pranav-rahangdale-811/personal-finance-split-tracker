// Base URL for the SplitLedger backend REST API
const API_URL = "http://localhost:3000/api/transactions";

// DOM references for form, list, filters, summary cards, and modal
const form = document.querySelector("form");
const title = document.querySelector("#title");
const amount = document.querySelector("#amount");
const type = document.querySelector("#type");
const splitCount = document.querySelector("#split-count");
const list = document.querySelector("#transaction-list");

const searchInput = document.querySelector("#search-input");
const filterContainer = document.querySelector("#filter-buttons");

const submitBtn = form.querySelector('button[type="submit"]');
const formHeading = document.querySelector("#form-heading");
const cancelBtn = document.querySelector("#cancel-edit");

const totalIncomeInd = document.querySelector("#total-income");
const totalExpenseInd = document.querySelector("#total-expense");
const netBalanceInd = document.querySelector("#net-balance");

const modal = document.querySelector("#transaction-modal");
const openModalBtn = document.querySelector("#open-modal-btn");
const closeModalBtn = document.querySelector("#close-modal-btn");

// Application state
let transactions = [];
let editingId = null;
let activeFilter = "all";
let searchQuery = "";
let financeChart = null;

// Creates or updates the Income vs Expense doughnut chart
function renderFinanceChart(totalIncome, totalExpense) {
    const chartCanvas = document.querySelector("#finance-chart");
    if (!chartCanvas || typeof Chart === "undefined") return;

    const hasData = totalIncome > 0 || totalExpense > 0;
    const chartValues = hasData ? [totalIncome, totalExpense] : [1, 1];
    const chartColors = hasData
        ? ["#10b981", "#f43f5e"]
        : ["rgba(148, 163, 184, 0.2)", "rgba(148, 163, 184, 0.2)"];

    if (!financeChart) {
        financeChart = new Chart(chartCanvas, {
            type: "doughnut",
            data: {
                labels: ["Income", "Expense"],
                datasets: [{
                    data: chartValues,
                    backgroundColor: chartColors,
                    borderWidth: 0
                }]
            },
            options: {
                responsive: true,
                plugins: {
                    legend: {
                        labels: { color: "#334155", font: { weight: "600" } }
                    }
                }
            }
        });
        return;
    }

    financeChart.data.datasets[0].data = chartValues;
    financeChart.data.datasets[0].backgroundColor = chartColors;
    financeChart.update();
}

// Calculates split-aware totals, updates summary cards, and refreshes the chart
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

// Renders filtered and searched transactions into the UI list
function renderTransactions() {
    list.innerHTML = "";

    transactions.forEach((item) => {
        if (activeFilter === "income" && item.type !== "income") return;
        if (activeFilter === "expense" && item.type !== "expense") return;
        if (activeFilter === "split" && (item.splitCount || 1) <= 1) return;

        if (!item.title.toLowerCase().includes(searchQuery.trim().toLowerCase())) {
            return;
        }

        const share = item.amount / (item.splitCount || 1);
        const splitLabel = item.splitCount > 1
            ? ` (₹${share.toFixed(2)}/person for ${item.splitCount})`
            : "";

        const li = document.createElement("li");
        li.className = "list-group-item d-flex justify-content-between align-items-center px-0 py-3";

        const details = document.createElement("span");
        details.textContent = `${item.title} - ₹${item.amount} (${item.type})${splitLabel}`;

        const buttons = document.createElement("div");
        const txId = item._id || item.id;

        const editBtn = document.createElement("button");
        editBtn.className = "btn btn-sm btn-outline-primary me-2";
        editBtn.textContent = "Edit";
        editBtn.dataset.editId = txId;

        const deleteBtn = document.createElement("button");
        deleteBtn.className = "btn btn-sm btn-outline-danger";
        deleteBtn.textContent = "Delete";
        deleteBtn.dataset.id = txId;

        buttons.appendChild(editBtn);
        buttons.appendChild(deleteBtn);
        li.appendChild(details);
        li.appendChild(buttons);
        list.appendChild(li);
    });
}

// Re-renders summary cards and transaction list together
function refreshApp() {
    updateSummary();
    renderTransactions();
}

// Resets the transaction form back to "Add" mode
function cancelEditing() {
    editingId = null;
    form.reset();
    splitCount.value = "1";
    formHeading.textContent = "Add Transaction";
    submitBtn.textContent = "Add Entry";
    cancelBtn.style.display = "none";
}

// Opens the transaction modal
function openModal() {
    modal.classList.remove("d-none");
    modal.classList.add("d-flex");
}

// Closes the transaction modal and resets edit state
function closeModal() {
    modal.classList.add("d-none");
    modal.classList.remove("d-flex");
    cancelEditing();
}

// Fetches all saved transactions from the backend and updates the UI
async function fetchTransactions() {
    try {
        const response = await fetch(API_URL);
        if (!response.ok) {
            throw new Error("Failed to load transactions");
        }
        transactions = await response.json();
        refreshApp();
    } catch (error) {
        console.error("Failed to fetch transactions:", error.message);
    }
}

// Modal and control event listeners
openModalBtn.addEventListener("click", openModal);
closeModalBtn.addEventListener("click", closeModal);
cancelBtn.addEventListener("click", closeModal);

modal.addEventListener("click", (event) => {
    if (event.target === modal) {
        closeModal();
    }
});

// Creates (POST) or updates (PUT) a transaction in MongoDB on form submit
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
        splitCount: validSplitCount
    };

    try {
        if (editingId !== null) {
            // Update existing transaction in MongoDB
            const response = await fetch(`${API_URL}/${editingId}`, {
                method: "PUT",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify(payload)
            });

            if (!response.ok) {
                throw new Error("Failed to update transaction");
            }

            const updatedTransaction = await response.json();
            const index = transactions.findIndex((item) => (item._id || item.id) === editingId);
            if (index !== -1) {
                transactions[index] = updatedTransaction;
            }
        } else {
            // Create new transaction in MongoDB
            const response = await fetch(API_URL, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify(payload)
            });

            if (!response.ok) {
                throw new Error("Failed to create transaction");
            }

            const savedTransaction = await response.json();
            transactions.unshift(savedTransaction);
        }

        refreshApp();
        closeModal();
    } catch (error) {
        console.error("Error saving transaction:", error.message);
        alert("Could not save transaction to the server.");
    }
});

// Handles Delete (DELETE) and Edit (populate form) clicks on transaction items
list.addEventListener("click", async (event) => {
    const deleteId = event.target.dataset.id;
    const editId = event.target.dataset.editId;

    if (deleteId) {
        try {
            const response = await fetch(`${API_URL}/${deleteId}`, {
                method: "DELETE"
            });

            if (!response.ok) {
                throw new Error("Failed to delete transaction");
            }

            transactions = transactions.filter((item) => (item._id || item.id) !== deleteId);
            if (editingId === deleteId) {
                cancelEditing();
            }
            refreshApp();
        } catch (error) {
            console.error("Error deleting transaction:", error.message);
            alert("Could not delete transaction from the server.");
        }
    }

    if (editId) {
        const item = transactions.find((tx) => (tx._id || tx.id) === editId);
        if (!item) return;

        editingId = item._id || item.id;
        title.value = item.title;
        amount.value = item.amount;
        type.value = item.type;
        splitCount.value = item.splitCount || 1;

        formHeading.textContent = "Edit Transaction";
        submitBtn.textContent = "Update Entry";
        cancelBtn.style.display = "inline-block";
        openModal();
    }
});

// Updates search filter as the user types
searchInput.addEventListener("input", () => {
    searchQuery = searchInput.value;
    renderTransactions();
});

// Updates active category filter ("all", "income", "expense", "split")
filterContainer.addEventListener("click", (event) => {
    if (event.target.dataset.filter) {
        activeFilter = event.target.dataset.filter;
        renderTransactions();
    }
});

// Initial data load when the page opens
fetchTransactions();