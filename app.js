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


form.addEventListener("submit", function (event) {
    event.preventDefault();
    console.log(title.value);
    console.log(amount.value);
    console.log(type.value);


    const li = document.createElement("li");
    li.textContent = title.value + " : " + amount.value + " " + type.value;

    function updateSummary() {
    totalIncomeInd.textContent = "₹" + totalIncome.toFixed(2);
    totalExpenseInd.textContent = "₹" + totalExpense.toFixed(2);
    netBalanceInd.textContent = "₹" + (totalIncome - totalExpense).toFixed(2);
    }

    if ((title.value.trim() != "") && (Number(amount.value) > 0)){
        const entryAmount = Number(amount.value);
        const entryType = type.value;
        const entryId = Date.now();


        if(type.value === "income"){
            totalIncome += Number(amount.value);
        } else {
            totalExpense += Number(amount.value);
        }

        const delBtn = document.createElement("button");
        delBtn.textContent = "Delete";
        delBtn.dataset.id = entryId;
        

        delBtn.addEventListener("click", function(){
            if (entryType === "Income") {
                totalIncome -= entryAmount;
            } else {
                totalExpense -= entryAmount;
            }
            li.remove();
            updateSummary();
        });

        li.appendChild(delBtn);
        list.appendChild(li);
        updateSummary();

        
        amount.value = "";
        title.value = "";

    } else {
        alert("Box Bhar ");
    }
    
});