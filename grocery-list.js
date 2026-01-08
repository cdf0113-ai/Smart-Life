/**
 * Grocery List Module
 * Category-based shopping list
 */

const GroceryList = {
    data: {
        categories: [
            { name: 'Produce', items: [] },
            { name: 'Dairy', items: [] },
            { name: 'Meat & Fish', items: [] },
            { name: 'Pantry', items: [] },
            { name: 'Household & Cleaning', items: [] },
            { name: 'Miscellaneous', items: [] }
        ]
    },

    init() {
        this.loadData();
        this.renderCategories();
    },

    loadData() {
        const savedData = Storage.load('grocery');
        if (savedData) {
            this.data = savedData;
        }
    },

    saveData() {
        Storage.save('grocery', this.data);
    },

    renderCategories() {
        const container = document.getElementById('groceryContainer');
        if (!container) return;

        container.innerHTML = this.data.categories.map((category, catIndex) => `
            <div class="grocery-category mb-2">
                <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: var(--spacing-sm);">
                    <input type="text" class="category-name" value="${category.name}" 
                           style="font-weight: 600; border: none; background: transparent; font-size: var(--font-size-lg);"
                           onchange="GroceryList.updateCategoryName(${catIndex}, this.value)">
                    <button class="btn-sm no-print" onclick="GroceryList.addItem(${catIndex})">+ Add Item</button>
                </div>
                <div class="category-items" id="category-${catIndex}">
                    ${this.renderItems(catIndex)}
                </div>
            </div>
        `).join('');
    },

    renderItems(catIndex) {
        const items = this.data.categories[catIndex].items;

        if (items.length === 0) {
            return `<div style="color: var(--color-text-secondary); padding: var(--spacing-sm); text-align: center;">
                <em>No items. Click "+ Add Item" to start.</em>
            </div>`;
        }

        return items.map((item, itemIndex) => `
            <div class="grocery-item" style="display: flex; gap: var(--spacing-sm); align-items: center; margin-bottom: var(--spacing-sm);">
                <input type="checkbox" ${item.checked ? 'checked' : ''}
                       onchange="GroceryList.toggleItem(${catIndex}, ${itemIndex})">
                <input type="text" class="item-name" value="${item.item || ''}" 
                       placeholder="Item name"
                       style="flex: 1; ${item.checked ? 'text-decoration: line-through; color: var(--color-text-secondary);' : ''}"
                       onchange="GroceryList.updateItemName(${catIndex}, ${itemIndex}, this.value)">
                <input type="text" class="item-quantity" value="${item.quantity || ''}" 
                       placeholder="Qty"
                       style="width: 80px;"
                       onchange="GroceryList.updateItemQuantity(${catIndex}, ${itemIndex}, this.value)">
                <button class="btn-danger btn-sm no-print" onclick="GroceryList.removeItem(${catIndex}, ${itemIndex})">×</button>
            </div>
        `).join('');
    },

    updateCategoryName(catIndex, name) {
        this.data.categories[catIndex].name = name;
        this.saveData();
    },

    addItem(catIndex) {
        this.data.categories[catIndex].items.push({
            item: '',
            quantity: '',
            checked: false
        });
        this.renderCategories();
        this.saveData();
    },

    removeItem(catIndex, itemIndex) {
        this.data.categories[catIndex].items.splice(itemIndex, 1);
        this.renderCategories();
        this.saveData();
    },

    toggleItem(catIndex, itemIndex) {
        this.data.categories[catIndex].items[itemIndex].checked =
            !this.data.categories[catIndex].items[itemIndex].checked;
        this.renderCategories();
        this.saveData();
    },

    updateItemName(catIndex, itemIndex, name) {
        this.data.categories[catIndex].items[itemIndex].item = name;
        this.saveData();
    },

    updateItemQuantity(catIndex, itemIndex, quantity) {
        this.data.categories[catIndex].items[itemIndex].quantity = quantity;
        this.saveData();
    },

    clearCompleted() {
        if (confirm('Clear all checked items from the list?')) {
            this.data.categories.forEach(category => {
                category.items = category.items.filter(item => !item.checked);
            });
            this.renderCategories();
            this.saveData();
        }
    },

    clearAll() {
        if (confirm('Clear the entire grocery list?')) {
            this.data.categories.forEach(category => {
                category.items = [];
            });
            this.renderCategories();
            this.saveData();
        }
    }
};

// Register module
registerModule('grocery', GroceryList);
