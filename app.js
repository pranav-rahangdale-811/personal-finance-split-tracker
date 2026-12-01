const  form = document.querySelector("form");
const title = document.querySelector("#title");
const amount = document.querySelector("#amount");
const type = document.querySelector("#type");
const list = document.querySelector("ul");

let totalIncome = 0;
let totalExpense = 0;

const totalIncomeInd = document.querySelector("#total-income");
const totalExpenseInd = document.querySelector("#total-expense");
const netBalanceInd = document.querySelector("#net-balance");

let transactions = JSON.parse(localStorage.getItem("transactions")) || [];

function saveAndRender(){
    localStorage.setItem("transactions", JSON.stringify(transactions));
    list.innerHTML = "";
    totalIncome = 0;
    totalExpense = 0;
    transactions.forEach(function (item) {
        if(item.type === "income"){
            totalIncome += item.amount;
        } else {
            totalExpense += item.amount;
        }

        const li = document.createElement("li");
        const delBtn = document.createElement("button");
        li.textContent = item.title + " - " + item.amount + " ";
        delBtn.innerText = "Delete";
        delBtn.dataset.id = item.id;

        delBtn.addEventListener("click", function () {
            transactions = transactions.filter(function (entry) {
                return entry.id !== item.id;
            });
            saveAndRender();
        })

        li.appendChild(delBtn);
        list.appendChild(li);
    });

    

    updateSummary();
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
            type: type.value
        };

        transactions.push(newTransactions);
        saveAndRender();
        console.log(transactions);

        amount.value = "";
        title.value = "";

    } else {
        alert("Box Bhar ");
    }
    
});

saveAndRender();