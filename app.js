const  form = document.querySelector("form");
const title = document.querySelector("#title");
const amount = document.querySelector("#amount");
const type = document.querySelector("#type");
const list = document.querySelector("ul");
const splitCount = document.querySelector("#split-count");
const filterContainer = document.querySelector("#filter-buttons");
const searchInput = document.querySelector("#search-input");

let totalIncome = 0;
let totalExpense = 0;
let activeFilter = "all";
let searchQuery = "";

const totalIncomeInd = document.querySelector("#total-income");
const totalExpenseInd = document.querySelector("#total-expense");
const netBalanceInd = document.querySelector("#net-balance");

let transactions = JSON.parse(localStorage.getItem("transactions")) || [];

function saveAndRender(){
    localStorage.setItem("transactions", JSON.stringify(transactions));
    list.innerHTML = "";

    // 1. Totals poore transaction array se
    totalIncome = 0;
    totalExpense = 0;
    transactions.forEach(function (item) {
        const myShare = item.amount / (item.splitCount || 1);
        if(item.type === "income"){
            totalIncome += myShare;
        } else {
            totalExpense += myShare;
        }
    });
    updateSummary();

    // 2. List sirf filteredTransactions se
   const filteredTransactions = transactions.filter((item) => {
    const matchesFilter =
        activeFilter === "income" ? item.type === "income" :
        activeFilter === "expense" ? item.type === "expense" :
        activeFilter === "split" ? (item.splitCount || 1) > 1 :
        true;

    const matchesSearch = item.title.toLowerCase().includes(searchQuery.trim().toLowerCase());
    return matchesFilter && matchesSearch;
    });

    filteredTransactions.forEach(function (item) {

        const perPerson = item.amount / (item.splitCount || 1);

        const splitLabel = item.splitCount > 1 ? ` (₹${perPerson.toFixed(2)}/person for ${item.splitCount})` : "";
        

        const li = document.createElement("li");
        li.className = "list-group-item d-flex justify-content-between align-items-center px-0 py-3";
        li.textContent = `${item.title} - ₹${item.amount} (${item.type})${splitLabel} `;

        const delBtn = document.createElement("button");
        delBtn.className = "btn btn-sm btn-outline-danger";
        delBtn.innerText = "Delete";
        delBtn.dataset.id = item.id;

        li.appendChild(delBtn);
        list.appendChild(li);
    });
}

function updateSummary() {
    totalIncomeInd.textContent = "₹" + totalIncome.toFixed(2);
    totalExpenseInd.textContent = "₹" + totalExpense.toFixed(2);
    netBalanceInd.textContent = "₹" + (totalIncome - totalExpense).toFixed(2);
    }


form.addEventListener("submit", function (event) {
    event.preventDefault();
    console.log(title.value);
    console.log(amount.value);
    console.log(type.value);

    

    if ((title.value.trim() != "") && (Number(amount.value) > 0)){

        const newTransactions = {
            id: Date.now(),
            title: title.value.trim(),
            amount: Number(amount.value),
            type: type.value,
            splitCount: Math.max(1, Number(splitCount.value) || 1)
        };

        transactions.push(newTransactions);
        saveAndRender();
        console.log(transactions);

        amount.value = "";
        title.value = "";
        splitCount.value = "1";

    } else {
        alert("Box Bhar ");
    }
    
});

saveAndRender();

list.addEventListener("click", function(event){
    if(!event.target.dataset.id) return;

    const clickedId = Number(event.target.dataset.id);
    transactions = transactions.filter(function (entry) {
        return entry.id != clickedId;
    });
    saveAndRender();
});

searchInput.addEventListener("input", (e) => {
    searchQuery = e.target.value;
    saveAndRender();
});

filterContainer.addEventListener("click", (e) => {
    const btn = e.target.closest("button[data-filter]");
    if (!btn) return;

    activeFilter = btn.dataset.filter;

    filterContainer.querySelectorAll("button[data-filter]").forEach((b) => {
        b.classList.toggle("active", b === btn);
        b.classList.toggle("btn-primary", b === btn);
        b.classList.toggle("btn-outline-secondary", b !== btn);
    });

    saveAndRender();
});

filterContainer.addEventListener("click", (e) => {
    const btn = e.target.closest("button[data-filter]");
    if(!btn) return;

    activeFilter = btn.dataset.filter;

    filterContainer.querySelectorAll("button[data-filter]").forEach((b) => {
        b.classList.toggle("active", b === btn);
        b.classList.toggle("btn-primary", b === btn);
        b.classList.toggle("btn-outline-secondary", b !== btn);
    });

    saveAndRender();
})





