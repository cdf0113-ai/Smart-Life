/**
 * Cleaning Checklist Module
 * Frequency-based task management
 */

const CleaningChecklist = {
    data: {
        daily: [],
        weekly: [],
        monthly: [],
        seasonal: {
            spring: [],
            summer: [],
            autumn: [],
            winter: []
        }
    },

    defaultTasks: {
        daily: [
            { task: 'Make bed', checked: false },
            { task: 'Wash dishes', checked: false },
            { task: 'Wipe kitchen counters', checked: false },
            { task: 'Put away clutter', checked: false }
        ],
        weekly: [
            { task: 'Vacuum/sweep floors', checked: false },
            { task: 'Clean bathroom', checked: false },
            { task: 'Change bed sheets', checked: false },
            { task: 'Take out trash/recycling', checked: false },
            { task: 'Clean kitchen appliances', checked: false }
        ],
        monthly: [
            { task: 'Deep clean bathroom', checked: false },
            { task: 'Clean windows', checked: false },
            { task: 'Dust all surfaces', checked: false },
            { task: 'Clean refrigerator', checked: false },
            { task: 'Vacuum upholstery', checked: false }
        ],
        seasonal: {
            spring: [
                { task: 'Clean gutters', checked: false },
                { task: 'Wash windows (exterior)', checked: false },
                { task: 'Organize closets', checked: false }
            ],
            summer: [
                { task: 'Check/change AC filter', checked: false },
                { task: 'Deep clean outdoor spaces', checked: false }
            ],
            autumn: [
                { task: 'Check heating system', checked: false },
                { task: 'Clean gutters', checked: false }
            ],
            winter: [
                { task: 'Check insulation', checked: false },
                { task: 'Deep clean indoor spaces', checked: false }
            ]
        }
    },

    init() {
        this.loadData();
        this.renderTasks();
        this.attachEventListeners();
    },

    loadData() {
        const savedData = Storage.load('cleaning');
        if (savedData) {
            this.data = savedData;
        } else {
            // Use default tasks
            this.data = JSON.parse(JSON.stringify(this.defaultTasks));
        }
    },

    saveData() {
        Storage.save('cleaning', this.data);
    },

    renderTasks() {
        this.renderFrequency('daily');
        this.renderFrequency('weekly');
        this.renderFrequency('monthly');
        this.renderSeasonal();
    },

    renderFrequency(frequency) {
        const container = document.getElementById(`${frequency}Tasks`);
        if (!container) return;

        const tasks = this.data[frequency];

        container.innerHTML = tasks.map((task, index) => `
            <div class="task-item">
                <input type="checkbox" ${task.checked ? 'checked' : ''}
                       onchange="CleaningChecklist.toggleTask('${frequency}', ${index})">
                <input type="text" class="task-text" value="${task.task || ''}"
                       placeholder="Task description"
                       onchange="CleaningChecklist.updateTaskText('${frequency}', ${index}, this.value)">
                <button class="btn-danger btn-sm no-print" 
                        onclick="CleaningChecklist.removeTask('${frequency}', ${index})">×</button>
            </div>
        `).join('');
    },

    renderSeasonal() {
        const seasons = ['spring', 'summer', 'autumn', 'winter'];

        seasons.forEach(season => {
            const container = document.getElementById(`${season}Tasks`);
            if (!container) return;

            const tasks = this.data.seasonal[season];

            container.innerHTML = tasks.map((task, index) => `
                <div class="task-item">
                    <input type="checkbox" ${task.checked ? 'checked' : ''}
                           onchange="CleaningChecklist.toggleSeasonalTask('${season}', ${index})">
                    <input type="text" class="task-text" value="${task.task || ''}"
                           placeholder="Task description"
                           onchange="CleaningChecklist.updateSeasonalTaskText('${season}', ${index}, this.value)">
                    <button class="btn-danger btn-sm no-print" 
                            onclick="CleaningChecklist.removeSeasonalTask('${season}', ${index})">×</button>
                </div>
            `).join('');
        });
    },

    toggleTask(frequency, index) {
        this.data[frequency][index].checked = !this.data[frequency][index].checked;
        this.saveData();
    },

    toggleSeasonalTask(season, index) {
        this.data.seasonal[season][index].checked = !this.data.seasonal[season][index].checked;
        this.saveData();
    },

    updateTaskText(frequency, index, text) {
        this.data[frequency][index].task = text;
        this.saveData();
    },

    updateSeasonalTaskText(season, index, text) {
        this.data.seasonal[season][index].task = text;
        this.saveData();
    },

    addTask(frequency) {
        this.data[frequency].push({ task: '', checked: false });
        this.renderFrequency(frequency);
        this.saveData();
    },

    addSeasonalTask(season) {
        this.data.seasonal[season].push({ task: '', checked: false });
        this.renderSeasonal();
        this.saveData();
    },

    removeTask(frequency, index) {
        this.data[frequency].splice(index, 1);
        this.renderFrequency(frequency);
        this.saveData();
    },

    removeSeasonalTask(season, index) {
        this.data.seasonal[season].splice(index, 1);
        this.renderSeasonal();
        this.saveData();
    },

    clearCompleted(frequency) {
        if (confirm(`Clear all completed ${frequency} tasks?`)) {
            this.data[frequency] = this.data[frequency].filter(task => !task.checked);
            this.renderFrequency(frequency);
            this.saveData();
        }
    },

    attachEventListeners() {
        // Event listeners already inline in HTML
    }
};

// Register module
registerModule('cleaning', CleaningChecklist);
