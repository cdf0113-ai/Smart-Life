/**
 * Bill Payment Tracker Module
 * Annual bill tracking and payment management
 */

const BillTracker = {
    currentYear: new Date().getFullYear(),
    data: {
        year: new Date().getFullYear(),
        bills: []
    },

    init() {
        this.loadData();
        this.renderYearSelector();
        this.renderBills();
    },

    renderYearSelector() {
        const select = document.getElementById('billYear');
        if (!select) return;

        const currentYear = new Date().getFullYear();
        const years = [];

        for (let i = -2; i <= 2; i++) {
            years.push(currentYear + i);
        }

        select.innerHTML = years.map(year =>
            `<option value="${year}" ${year === this.currentYear ? 'selected' : ''}>${year}</option>`
        ).join('');

        select.addEventListener('change', (e) => {
            this.currentYear = parseInt(e.target.value);
            this.loadData();
            this.renderBills();
        });
    },

    loadData() {
        const savedData = Storage.load('bills');
        if (savedData && savedData[this.currentYear]) {
            this.data = savedData[this.currentYear];
        } else {
            this.resetData();
        }
    },

    resetData() {
        this.data = {
            year: this.currentYear,
            bills: []
        };
    },

    saveData() {
        const allBillData = Storage.load('bills') || {};
        allBillData[this.currentYear] = this.data;
        Storage.save('bills', allBillData);
    },

    renderBills() {
        const container = document.getElementById('billsContainer');
        if (!container) return;

        if (this.data.bills.length === 0) {
            container.innerHTML = `
                <div style="text-align: center; padding: var(--spacing-2xl); color: var(--color-text-secondary);">
                    <p>No bills tracked yet. Click "+ Add Bill" to get started.</p>
                </div>
            `;
            return;
        }

        const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
        const monthKeys = ['jan', 'feb', 'mar', 'apr', 'may', 'jun', 'jul', 'aug', 'sep', 'oct', 'nov', 'dec'];

        container.innerHTML = `
            <div style="overflow-x: auto;">
                <table class="data-table">
                    <thead>
                        <tr>
                            <th style="min-width: 120px;">Bill Name</th>
                            <th style="width: 100px;">Due Date</th>
                            <th style="width: 100px;">Amount</th>
                            <th style="width: 100px;">Frequency</th>
                            <th style="width: 100px;">Status</th>
                            <th style="min-width: 150px;">Notes</th>
                            ${months.map(m => `<th style="width: 50px; text-align: center;">${m}</th>`).join('')}
                            <th class="no-print" style="width: 80px;">Action</th>
                        </tr>
                    </thead>
                    <tbody>
                        ${this.data.bills.map((bill, billIndex) => {
            const paidCount = monthKeys.filter(m => bill.payments[m]).length;
            const totalAmount = bill.amount * paidCount;

            return `
                                <tr>
                                    <td><input type="text" value="${bill.name || ''}" onchange="BillTracker.updateBill(${billIndex}, 'name', this.value)"></td>
                                    <td><input type="number" min="1" max="31" value="${bill.dueDate || ''}" placeholder="Day" onchange="BillTracker.updateBill(${billIndex}, 'dueDate', this.value)"></td>
                                    <td><input type="number" step="0.01" value="${bill.amount || ''}" placeholder="0.00" onchange="BillTracker.updateBill(${billIndex}, 'amount', this.value)"></td>
                                    <td>
                                        <select onchange="BillTracker.updateBill(${billIndex}, 'frequency', this.value)">
                                            <option value="monthly" ${bill.frequency === 'monthly' ? 'selected' : ''}>Monthly</option>
                                            <option value="quarterly" ${bill.frequency === 'quarterly' ? 'selected' : ''}>Quarterly</option>
                                            <option value="annually" ${bill.frequency === 'annually' ? 'selected' : ''}>Annually</option>
                                            <option value="other" ${bill.frequency === 'other' ? 'selected' : ''}>Other</option>
                                        </select>
                                    </td>
                                    <td>
                                        <select onchange="BillTracker.updateBill(${billIndex}, 'status', this.value)">
                                            <option value="pending" ${bill.status === 'pending' ? 'selected' : ''}>Pending</option>
                                            <option value="autopay" ${bill.status === 'autopay' ? 'selected' : ''}>Auto-pay</option>
                                            <option value="paid" ${bill.status === 'paid' ? 'selected' : ''}>Paid</option>
                                        </select>
                                    </td>
                                    <td><input type="text" value="${bill.notes || ''}" onchange="BillTracker.updateBill(${billIndex}, 'notes', this.value)"></td>
                                    ${monthKeys.map((m, monthIndex) => `
                                        <td style="text-align: center; background: ${bill.payments[m] ? 'var(--color-success)' : 'transparent'};">
                                            <input type="checkbox" ${bill.payments[m] ? 'checked' : ''} 
                                                   onchange="BillTracker.togglePayment(${billIndex}, '${m}')">
                                        </td>
                                    `).join('')}
                                    <td class="no-print">
                                        <button class="btn-danger btn-sm" onclick="BillTracker.removeBill(${billIndex})">Delete</button>
                                    </td>
                                </tr>
                            `;
        }).join('')}
                    </tbody>
                    <tfoot>
                        <tr style="background: var(--color-bg-tertiary); font-weight: 600;">
                            <td colspan="2">Total Annual Cost:</td>
                            <td>${Utils.formatCurrency(this.calculateTotalAnnual())}</td>
                            <td colspan="${15}"></td>
                        </tr>
                    </tfoot>
                </table>
            </div>
        `;
    },

    addBill() {
        this.data.bills.push({
            name: '',
            dueDate: 1,
            amount: 0,
            frequency: 'monthly',
            status: 'pending',
            notes: '',
            payments: {
                jan: false, feb: false, mar: false, apr: false,
                may: false, jun: false, jul: false, aug: false,
                sep: false, oct: false, nov: false, dec: false
            }
        });
        this.renderBills();
        this.saveData();
    },

    removeBill(index) {
        if (confirm('Remove this bill?')) {
            this.data.bills.splice(index, 1);
            this.renderBills();
            this.saveData();
        }
    },

    updateBill(index, field, value) {
        if (field === 'amount' || field === 'dueDate') {
            this.data.bills[index][field] = parseFloat(value) || 0;
        } else {
            this.data.bills[index][field] = value;
        }
        this.renderBills();
        this.saveData();
    },

    togglePayment(billIndex, month) {
        this.data.bills[billIndex].payments[month] = !this.data.bills[billIndex].payments[month];
        this.renderBills();
        this.saveData();
    },

    calculateTotalAnnual() {
        return this.data.bills.reduce((total, bill) => {
            const amount = bill.amount || 0;
            let multiplier = 0;

            switch (bill.frequency) {
                case 'monthly': multiplier = 12; break;
                case 'quarterly': multiplier = 4; break;
                case 'annually': multiplier = 1; break;
                default: multiplier = 12;
            }

            return total + (amount * multiplier);
        }, 0);
    }
};

// Register module
registerModule('bills', BillTracker);
