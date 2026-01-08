/**
 * Budget Tracker Module
 * Handles income tracking, expense categorization, and automatic calculations
 */

const BudgetTracker = {
    currentMonth: '',
    data: {
        month: '',
        income: [],
        expenses: {
            housing: { budgeted: 0, actual: 0 },
            utilities: { budgeted: 0, actual: 0 },
            food: { budgeted: 0, actual: 0 },
            transportation: { budgeted: 0, actual: 0 },
            healthcare: { budgeted: 0, actual: 0 },
            personal: { budgeted: 0, actual: 0 },
            other: { budgeted: 0, actual: 0 }
        }
    },

    init() {
        this.setupMonthSelector();
        this.loadData();
        this.attachEventListeners();
        this.renderIncome();
        this.loadExpenses();
        this.calculate();
    },

    setupMonthSelector() {
        const selector = document.getElementById('budgetMonth');
        if (!selector) return;

        // Generate months for current year and next year
        const currentDate = new Date();
        const months = [];

        for (let i = -6; i <= 12; i++) {
            const date = new Date(currentDate.getFullYear(), currentDate.getMonth() + i, 1);
            const yearMonth = date.toISOString().substring(0, 7);
            const label = date.toLocaleDateString('en-US', { year: 'numeric', month: 'long' });
            months.push({ value: yearMonth, label });
        }

        selector.innerHTML = months.map(m =>
            `<option value="${m.value}">${m.label}</option>`
        ).join('');

        // Set to current month
        const currentMonth = currentDate.toISOString().substring(0, 7);
        selector.value = currentMonth;
        this.currentMonth = currentMonth;

        selector.addEventListener('change', (e) => {
            this.currentMonth = e.target.value;
            this.loadData();
            this.renderIncome();
            this.loadExpenses();
            this.calculate();
        });
    },

    loadData() {
        const savedData = Storage.load('budget');
        if (savedData && savedData[this.currentMonth]) {
            this.data = savedData[this.currentMonth];
        } else {
            this.resetData();
        }
    },

    resetData() {
        this.data = {
            month: this.currentMonth,
            income: [],
            expenses: {
                housing: { budgeted: 0, actual: 0 },
                utilities: { budgeted: 0, actual: 0 },
                food: { budgeted: 0, actual: 0 },
                transportation: { budgeted: 0, actual: 0 },
                healthcare: { budgeted: 0, actual: 0 },
                personal: { budgeted: 0, actual: 0 },
                other: { budgeted: 0, actual: 0 }
            }
        };
    },

    saveData() {
        const allBudgetData = Storage.load('budget') || {};
        allBudgetData[this.currentMonth] = this.data;
        Storage.save('budget', allBudgetData);
    },

    // Income Management
    addIncomeRow() {
        this.data.income.push({
            date: new Date().toISOString().split('T')[0],
            source: '',
            amount: 0
        });
        this.renderIncome();
        this.saveData();
    },

    removeIncomeRow(index) {
        this.data.income.splice(index, 1);
        this.renderIncome();
        this.calculate();
        this.saveData();
    },

    renderIncome() {
        const tbody = document.getElementById('incomeTableBody');
        if (!tbody) return;

        if (this.data.income.length === 0) {
            tbody.innerHTML = `
                <tr>
                    <td colspan="4" class="text-center" style="color: var(--color-text-secondary);">
                        No income entries. Click "+ Add Income" to get started.
                    </td>
                </tr>
            `;
            return;
        }

        tbody.innerHTML = this.data.income.map((item, index) => `
            <tr>
                <td><input type="date" class="income-date" data-index="${index}" value="${item.date || ''}"></td>
                <td><input type="text" class="income-source" data-index="${index}" value="${item.source || ''}" placeholder="e.g., Salary, Freelance"></td>
                <td><input type="number" class="income-amount" data-index="${index}" value="${item.amount || ''}" placeholder="0.00" step="0.01"></td>
                <td class="no-print">
                    <button class="btn-danger btn-sm" onclick="BudgetTracker.removeIncomeRow(${index})">Delete</button>
                </td>
            </tr>
        `).join('');

        // Attach income input listeners
        tbody.querySelectorAll('.income-date, .income-source, .income-amount').forEach(input => {
            input.addEventListener('change', (e) => {
                const index = parseInt(e.target.dataset.index);
                const field = e.target.classList.contains('income-date') ? 'date' :
                    e.target.classList.contains('income-source') ? 'source' : 'amount';

                this.data.income[index][field] = field === 'amount' ?
                    parseFloat(e.target.value) || 0 : e.target.value;

                this.calculate();
                this.saveData();
            });
        });
    },

    // Expense Management
    loadExpenses() {
        const inputs = document.querySelectorAll('.expense-input');
        inputs.forEach(input => {
            const category = input.dataset.category;
            const field = input.dataset.field;
            input.value = this.data.expenses[category][field] || '';
        });
    },

    attachEventListeners() {
        const inputs = document.querySelectorAll('.expense-input');
        inputs.forEach(input => {
            input.addEventListener('input', Utils.debounce((e) => {
                const category = e.target.dataset.category;
                const field = e.target.dataset.field;
                this.data.expenses[category][field] = parseFloat(e.target.value) || 0;
                this.calculate();
                this.saveData();
            }, 300));
        });
    },

    // Calculations
    calculate() {
        // Calculate total income
        const totalIncome = this.data.income.reduce((sum, item) => sum + (item.amount || 0), 0);

        // Calculate expense totals
        let totalBudgeted = 0;
        let totalActual = 0;

        const categories = ['housing', 'utilities', 'food', 'transportation', 'healthcare', 'personal', 'other'];

        categories.forEach(category => {
            const budgeted = this.data.expenses[category].budgeted || 0;
            const actual = this.data.expenses[category].actual || 0;
            const difference = budgeted - actual;

            totalBudgeted += budgeted;
            totalActual += actual;

            // Update difference cell
            const diffCell = document.querySelector(`.difference-cell[data-category="${category}"]`);
            if (diffCell) {
                diffCell.textContent = Utils.formatCurrency(difference);

                // Color code: green if under budget, red if over
                if (difference > 0) {
                    diffCell.style.color = 'var(--color-success)';
                } else if (difference < 0) {
                    diffCell.style.color = 'var(--color-danger)';
                } else {
                    diffCell.style.color = 'var(--color-text)';
                }
            }
        });

        // Calculate savings
        const savings = totalIncome - totalActual;

        // Update summary display
        this.updateSummary(totalIncome, totalBudgeted, totalActual, savings);
    },

    updateSummary(income, budgeted, actual, savings) {
        const totalIncomeEl = document.getElementById('totalIncome');
        const totalBudgetedEl = document.getElementById('totalBudgeted');
        const totalActualEl = document.getElementById('totalActual');
        const totalSavingsEl = document.getElementById('totalSavings');

        if (totalIncomeEl) totalIncomeEl.textContent = Utils.formatCurrency(income);
        if (totalBudgetedEl) totalBudgetedEl.textContent = Utils.formatCurrency(budgeted);
        if (totalActualEl) totalActualEl.textContent = Utils.formatCurrency(actual);

        if (totalSavingsEl) {
            totalSavingsEl.textContent = Utils.formatCurrency(savings);

            // Color code savings
            if (savings > 0) {
                totalSavingsEl.style.color = 'var(--color-success)';
            } else if (savings < 0) {
                totalSavingsEl.style.color = 'var(--color-danger)';
            } else {
                totalSavingsEl.style.color = 'var(--color-text)';
            }
        }
    },

    // Export functionality
    exportCSV() {
        let csv = `Monthly Budget Report - ${this.currentMonth}\n\n`;

        // Income section
        csv += 'INCOME\n';
        csv += 'Date,Source,Amount\n';
        this.data.income.forEach(item => {
            csv += `${item.date},"${item.source}",${item.amount}\n`;
        });

        const totalIncome = this.data.income.reduce((sum, item) => sum + (item.amount || 0), 0);
        csv += `,,Total: $${totalIncome.toFixed(2)}\n\n`;

        // Expenses section
        csv += 'EXPENSES\n';
        csv += 'Category,Budgeted,Actual,Difference\n';

        const categories = ['housing', 'utilities', 'food', 'transportation', 'healthcare', 'personal', 'other'];
        let totalBudgeted = 0;
        let totalActual = 0;

        categories.forEach(cat => {
            const budgeted = this.data.expenses[cat].budgeted || 0;
            const actual = this.data.expenses[cat].actual || 0;
            const diff = budgeted - actual;
            totalBudgeted += budgeted;
            totalActual += actual;

            csv += `${cat.charAt(0).toUpperCase() + cat.slice(1)},${budgeted},${actual},${diff}\n`;
        });

        csv += `Total,${totalBudgeted},${totalActual},${totalBudgeted - totalActual}\n\n`;

        // Summary
        csv += 'SUMMARY\n';
        csv += `Total Income,$${totalIncome.toFixed(2)}\n`;
        csv += `Total Budgeted Expenses,$${totalBudgeted.toFixed(2)}\n`;
        csv += `Total Actual Expenses,$${totalActual.toFixed(2)}\n`;
        csv += `Savings,$${(totalIncome - totalActual).toFixed(2)}\n`;

        // Download
        const blob = new Blob([csv], { type: 'text/csv' });
        const url = URL.createObjectURL(blob);
        const link = document.createElement('a');
        link.href = url;
        link.download = `budget-${this.currentMonth}.csv`;
        link.click();
        URL.revokeObjectURL(url);
    }
};

// Register module
registerModule('budget', BudgetTracker);
