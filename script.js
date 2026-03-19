// Enhanced Expense Tracker - INR + Income Management
class ExpenseTracker {
    constructor() {
        this.expenses = JSON.parse(localStorage.getItem('expenses')) || [];
        this.incomes = JSON.parse(localStorage.getItem('incomes')) || [];
        this.initializeApp();
    }

    initializeApp() {
        this.bindEvents();
        this.render();
        this.updateChart();
    }

    bindEvents() {
        document.getElementById('expense-form').addEventListener('submit', (e) => this.addExpense(e));
        document.getElementById('income-form').addEventListener('submit', (e) => this.addIncome(e));
        document.getElementById('filter-category').addEventListener('change', () => this.render());
    }

    addExpense(e) {
        e.preventDefault();
        const name = document.getElementById('name').value.trim();
        const amount = parseFloat(document.getElementById('amount').value);
        const category = document.getElementById('category').value;

        if (!name || amount <= 0 || !category) {
            alert('Please fill all fields correctly');
            return;
        }

        this.expenses.push({
            id: Date.now(),
            name, amount, category,
            date: new Date().toLocaleDateString(),
            time: new Date().toLocaleTimeString()
        });

        this.saveData();
        this.render();
        this.updateChart();
        e.target.reset();
    }

    addIncome(e) {
        e.preventDefault();
        const name = document.getElementById('income-name').value.trim();
        const amount = parseFloat(document.getElementById('income-amount').value);

        if (!name || amount <= 0) {
            alert('Please enter valid income details');
            return;
        }

        this.incomes.push({
            id: Date.now(),
            name, amount,
            date: new Date().toLocaleDateString(),
            time: new Date().toLocaleTimeString()
        });

        this.saveData();
        this.render();
        this.updateChart();
        e.target.reset();
    }

    deleteExpense(id) {
        this.expenses = this.expenses.filter(exp => exp.id !== id);
        this.saveData();
        this.render();
        this.updateChart();
    }

    deleteIncome(id) {
        this.incomes = this.incomes.filter(inc => inc.id !== id);
        this.saveData();
        this.render();
        this.updateChart();
    }

    get filteredExpenses() {
        const filter = document.getElementById('filter-category').value;
        return filter === 'all' ? this.expenses : this.expenses.filter(exp => exp.category === filter);
    }

    get totalIncome() {
        return this.incomes.reduce((sum, inc) => sum + inc.amount, 0);
    }

    get totalExpenses() {
        return this.expenses.reduce((sum, exp) => sum + exp.amount, 0);
    }

    get totals() {
        const income = this.totalIncome;
        const expenses = this.totalExpenses;
        return { balance: income - expenses, income, expenses };
    }

    render() {
        this.renderTotals();
        this.renderExpenses();
        this.renderIncomes();
    }

    renderTotals() {
        const { balance, income, expenses } = this.totals;
        
        document.getElementById('balance').textContent = `₹${balance.toFixed(2)}`;
        document.getElementById('income').textContent = `₹${income.toFixed(2)}`;
        document.getElementById('expenses').textContent = `₹${expenses.toFixed(2)}`;

        const balanceEl = document.getElementById('balance');
        balanceEl.className = balance >= 0 ? 'amount positive' : 'amount negative';
    }

    renderExpenses() {
        const list = document.getElementById('expenses-list');
        const items = this.filteredExpenses;

        list.innerHTML = items.length ? 
            items.map(e => `
                <div class="expense-item category-${e.category.toLowerCase().replace(/\\s+/g, '-')}">
                    <div class="expense-info">
                        <div class="expense-name">${e.name}</div>
                        <div class="expense-category">
                            <i class="fas fa-tag"></i> ${e.category} • ${e.date} ${e.time ? `• ${e.time}` : ''}
                        </div>
                    </div>
                    <div>
                        <span class="expense-amount">₹${e.amount.toFixed(2)}</span>
                        <button class="btn-delete" onclick="tracker.deleteExpense(${e.id})">
                            <i class="fas fa-trash"></i>
                        </button>
                    </div>
                </div>
            `).join('') : '<p class="no-expenses">No expenses added yet.</p>';
    }

    renderIncomes() {
        const list = document.getElementById('income-list');
        const items = this.incomes.slice(-5); // Show last 5

        list.innerHTML = items.length ? 
            items.map(i => `
                <div class="expense-item income-item">
                    <div class="expense-info">
                        <div class="expense-name">${i.name}</div>
                        <div class="expense-category">
                            <i class="fas fa-calendar"></i> ${i.date} ${i.time ? `• ${i.time}` : ''}
                        </div>
                    </div>
                    <div>
                        <span class="expense-amount green">+₹${i.amount.toFixed(2)}</span>
                        <button class="btn-delete" onclick="tracker.deleteIncome(${i.id})">
                            <i class="fas fa-trash"></i>
                        </button>
                    </div>
                </div>
            `).join('') : '<p class="no-expenses">No income added yet.</p>';
    }

    updateChart() {
        const ctx = document.getElementById('expenseChart')?.getContext('2d');
        if (!ctx) return;

        if (this.chartInstance) {
            this.chartInstance.destroy();
        }

        const categoryTotals = {};
        this.expenses.forEach(exp => {
            categoryTotals[exp.category] = (categoryTotals[exp.category] || 0) + exp.amount;
        });

        this.chartInstance = new Chart(ctx, {
            type: 'doughnut',
            data: {
                labels: Object.keys(categoryTotals),
                datasets: [{
                    data: Object.values(categoryTotals),
                    backgroundColor: ['#f59e0b','#3b82f6','#ec4899','#8b5cf6','#6b7280'],
                    borderColor: '#fff',
                    borderWidth: 2
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                plugins: { legend: { position: 'bottom' } }
            }
        });
    }

    saveData() {
        localStorage.setItem('expenses', JSON.stringify(this.expenses));
        localStorage.setItem('incomes', JSON.stringify(this.incomes));
    }
}

const tracker = new ExpenseTracker();

// Sample data
tracker.incomes = [{id:1, name:'Salary', amount:50000, date:'2024-01-15'}];
tracker.saveData();
tracker.render();
