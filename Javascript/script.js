const correctPin = { value: 1234 };
let balance = 1000;
let transactions = [];

const loginScreen = document.getElementById('login-screen');
const dashboardScreen = document.getElementById('dashboard-screen');
const pinInput = document.getElementById('pin-input');
const loginBtn = document.getElementById('login-btn');
const loginMessage = document.getElementById('login-message');
const logoutBtn = document.getElementById('logout-btn');
const balanceValue = document.getElementById('balance-value');
const atmPanel = document.getElementById('atm-panel');
const historyList = document.getElementById('transaction-history');
const actionButtons = document.querySelectorAll('.action-btn');

function updateBalance() {
    balanceValue.textContent = `$${balance.toFixed(2)}`;
}

function renderHistory() {
    if (transactions.length === 0) {
        historyList.innerHTML = '<li>No activity yet.</li>';
        return;
    }

    historyList.innerHTML = transactions
        .slice(0, 6)
        .map(entry => `<li>${entry}</li>`)
        .join('');
}

function showPanel(html) {
    atmPanel.innerHTML = html;
}

function addTransaction(text) {
    transactions.unshift(`${new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })} — ${text}`);
    renderHistory();
}

function showAlert(message, type = 'info') {
    const className = type === 'error' ? 'panel-error' : 'panel-success';
    showPanel(`<p class="${className}">${message}</p>`);
}

loginBtn.addEventListener('click', () => {
    const enteredPin = pinInput.value.trim();

    if (!enteredPin) {
        loginMessage.textContent = 'Please enter your PIN.';
        return;
    }

    if (parseInt(enteredPin, 10) === correctPin.value) {
        loginScreen.classList.remove('active');
        dashboardScreen.classList.add('active');
        updateBalance();
        renderHistory();
        showAlert('Logged in successfully. Choose an action.');
        loginMessage.textContent = '';
        pinInput.value = '';
    } else {
        loginMessage.textContent = 'Wrong PIN. Try 1234.';
    }
});

logoutBtn.addEventListener('click', () => {
    dashboardScreen.classList.remove('active');
    loginScreen.classList.add('active');
    pinInput.value = '';
    loginMessage.textContent = '';
    showPanel('<p>Select an action to continue.</p>');
});

function transactionForm(title, buttonText, callback) {
    showPanel(`
        <div class="form-row">
            <h3>${title}</h3>
            <label>Amount</label>
            <input type="number" id="amount-input" min="1" placeholder="Enter amount" />
            <button id="submit-action">${buttonText}</button>
        </div>
    `);

    document.getElementById('submit-action').addEventListener('click', () => {
        const amount = parseFloat(document.getElementById('amount-input').value);
        callback(amount);
    });
}

function showDepositForm() {
    transactionForm('Deposit Funds', 'Deposit', amount => {
        if (!amount || amount <= 0) {
            showAlert('Enter a valid deposit amount.', 'error');
            return;
        }
        balance += amount;
        updateBalance();
        addTransaction(`Deposit $${amount.toFixed(2)}`);
        showAlert(`Deposit successful. New balance: $${balance.toFixed(2)}`);
    });
}

function showWithdrawForm() {
    transactionForm('Withdraw Funds', 'Withdraw', amount => {
        if (!amount || amount <= 0) {
            showAlert('Enter a valid withdrawal amount.', 'error');
            return;
        }
        if (amount > balance) {
            showAlert('Insufficient funds.', 'error');
            return;
        }
        balance -= amount;
        updateBalance();
        addTransaction(`Withdraw $${amount.toFixed(2)}`);
        showAlert(`Withdrawal successful. New balance: $${balance.toFixed(2)}`);
    });
}

function showPayBillsForm() {
    transactionForm('Pay Bills', 'Pay Bill', amount => {
        if (!amount || amount <= 0) {
            showAlert('Enter a valid bill amount.', 'error');
            return;
        }
        if (amount > balance) {
            showAlert('Insufficient funds for bill payment.', 'error');
            return;
        }
        balance -= amount;
        updateBalance();
        addTransaction(`Bill payment $${amount.toFixed(2)}`);
        showAlert(`Bill paid. New balance: $${balance.toFixed(2)}`);
    });
}

function showChangePinForm() {
    showPanel(`
        <div class="form-row">
            <h3>Change PIN</h3>
            <label>New PIN</label>
            <input type="password" id="new-pin" maxlength="6" placeholder="Enter new PIN" />
            <button id="submit-action">Update PIN</button>
        </div>
    `);

    document.getElementById('submit-action').addEventListener('click', () => {
        const newPinValue = document.getElementById('new-pin').value.trim();

        if (!newPinValue || newPinValue.length < 4) {
            showAlert('Enter a valid 4-digit PIN.', 'error');
            return;
        }
        correctPin.value = parseInt(newPinValue, 10);
        addTransaction('PIN changed');
        showAlert('PIN changed successfully. Remember your new PIN.');
    });
}

function showBalance() {
    showAlert(`Your current balance is $${balance.toFixed(2)}.`);
    addTransaction('Checked balance');
}

function exitSession() {
    showAlert('Session ended. Click logout to return to login.');
    addTransaction('Exited session');
}

actionButtons.forEach(button => {
    button.addEventListener('click', () => {
        const action = button.dataset.action;

        switch (action) {
            case 'deposit':
                showDepositForm();
                break;
            case 'withdraw':
                showWithdrawForm();
                break;
            case 'checkBalance':
                showBalance();
                break;
            case 'changePin':
                showChangePinForm();
                break;
            case 'payBills':
                showPayBillsForm();
                break;
            case 'exit':
                exitSession();
                break;
            default:
                showPanel('<p>Select an action to continue.</p>');
        }
    });
});

updateBalance();
renderHistory();