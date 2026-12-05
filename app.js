// 1. Select HTML elements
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


// 2. Store application data
let transactions = JSON.parse(localStorage.getItem("transactions")) || [];

let editingId = null;
let activeFilter = "all";
let searchQuery = "";
let financeChart = null;


// 3. Save data in LocalStorage
function saveTransactions() {
    localStorage.setItem("transactions", JSON.stringify(transactions));
}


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

// 4. Update summary cards
function updateSummary() {
    let totalIncome = 0;
    let totalExpense = 0;

    transactions.forEach(function (item) {
        let share = item.amount / (item.splitCount || 1);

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





// 5. Show transactions on screen
function renderTransactions() {
    list.innerHTML = "";

    transactions.forEach(function (item) {

        // Apply filter
        if (activeFilter === "income" && item.type !== "income") return;
        if (activeFilter === "expense" && item.type !== "expense") return;
        if (activeFilter === "split" && (item.splitCount || 1) <= 1) return;

        // Apply search
        if (!item.title.toLowerCase().includes(searchQuery.trim().toLowerCase())) {
            return;
        }

        let share = item.amount / (item.splitCount || 1);
        let splitLabel = "";

        if (item.splitCount > 1) {
            splitLabel = ` (₹${share.toFixed(2)}/person for ${item.splitCount})`;
        }

        const li = document.createElement("li");
        li.className = "list-group-item d-flex justify-content-between align-items-center px-0 py-3";

        const details = document.createElement("span");
        details.textContent = `${item.title} - ₹${item.amount} (${item.type})${splitLabel}`;

        const buttons = document.createElement("div");

        const editBtn = document.createElement("button");
        editBtn.className = "btn btn-sm btn-outline-primary me-2";
        editBtn.textContent = "Edit";
        editBtn.dataset.editId = item.id;

        const deleteBtn = document.createElement("button");
        deleteBtn.className = "btn btn-sm btn-outline-danger";
        deleteBtn.textContent = "Delete";
        deleteBtn.dataset.id = item.id;

        buttons.appendChild(editBtn);
        buttons.appendChild(deleteBtn);

        li.appendChild(details);
        li.appendChild(buttons);

        list.appendChild(li);
    });
}


// 6. Refresh screen and save data
function refreshApp() {
    saveTransactions();
    updateSummary();
    renderTransactions();
}


// 7. Reset form and exit edit mode
function cancelEditing() {
    editingId = null;

    form.reset();
    splitCount.value = "1";

    formHeading.textContent = "Add Transaction";
    submitBtn.textContent = "Add Entry";
    cancelBtn.style.display = "none";
}

//
function openModal() {
    modal.classList.remove("d-none");
    modal.classList.add("d-flex");
}

//
function closeModal() {
    modal.classList.add("d-none");
    modal.classList.remove("d-flex");
    cancelEditing();
}

//
openModalBtn.addEventListener("click", openModal);
closeModalBtn.addEventListener("click", closeModal);


// 8. Add or update transaction
form.addEventListener("submit", function (event) {
    event.preventDefault();

    const cleanTitle = title.value.trim();
    const numericAmount = Number(amount.value);
    const validSplitCount = Math.max(1, Number(splitCount.value) || 1);

    if (cleanTitle === "" || numericAmount <= 0) {
        alert("Valid title aur 0 se bada amount daalo.");
        return;
    }

    const transaction = {
        id: editingId || Date.now(),
        title: cleanTitle,
        amount: numericAmount,
        type: type.value,
        splitCount: validSplitCount
    };

    if (editingId !== null) {
        const index = transactions.findIndex(function (item) {
            return item.id === editingId;
        });

        transactions[index] = transaction;
    } else {
        transactions.push(transaction);
    }

    closeModal();
    refreshApp();
});


// 9. Edit or delete transaction
list.addEventListener("click", function (event) {

    const id = Number(event.target.dataset.id);
    const editId = Number(event.target.dataset.editId);

    // Delete transaction
    if (event.target.dataset.id) {
        transactions = transactions.filter(function (item) {
            return item.id !== id;
        });

        if (editingId === id) {
            cancelEditing();
        }

        refreshApp();
    }

    // Edit transaction
    if (event.target.dataset.editId) {
        const item = transactions.find(function (item) {
            return item.id === editId;
        });

        editingId = item.id;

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


// 10. Cancel editing
cancelBtn.addEventListener("click", closeModal);


// 11. Search transactions
searchInput.addEventListener("input", function () {
    searchQuery = searchInput.value;
    renderTransactions();
});


// 12. Filter transactions
filterContainer.addEventListener("click", function (event) {
    if (event.target.dataset.filter) {
        activeFilter = event.target.dataset.filter;
        renderTransactions();
    }
});


// 13. Initial screen
refreshApp();


//
modal.addEventListener("click", function (event) {
    console.log("Clicked", event.target);
    if (event.target === modal) {
        closeModal();
    }
});