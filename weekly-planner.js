/**
 * Weekly Planner Module
 * Time-blocking and priority management
 */

const WeeklyPlanner = {
    currentWeek: '',
    data: {
        weekStart: '',
        schedule: {
            monday: { morning: '', afternoon: '', evening: '' },
            tuesday: { morning: '', afternoon: '', evening: '' },
            wednesday: { morning: '', afternoon: '', evening: '' },
            thursday: { morning: '', afternoon: '', evening: '' },
            friday: { morning: '', afternoon: '', evening: '' },
            saturday: { morning: '', afternoon: '', evening: '' },
            sunday: { morning: '', afternoon: '', evening: '' }
        },
        priorities: [
            { text: '', checked: false },
            { text: '', checked: false },
            { text: '', checked: false }
        ],
        notes: ''
    },

    init() {
        this.currentWeek = Utils.getCurrentWeekStart();
        this.loadData();
        this.renderWeekSelector();
        this.renderSchedule();
        this.renderPriorities();
        this.attachEventListeners();
    },

    renderWeekSelector() {
        const container = document.getElementById('weekSelector');
        if (!container) return;

        const weekStart = new Date(this.currentWeek);
        const weekEnd = new Date(weekStart);
        weekEnd.setDate(weekStart.getDate() + 6);

        const formatDate = (date) => date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });

        container.innerHTML = `
            <button class="btn-sm" onclick="WeeklyPlanner.changeWeek(-1)">← Previous</button>
            <span style="font-weight: 600; margin: 0 var(--spacing-md);">
                ${formatDate(weekStart)} - ${formatDate(weekEnd)}, ${weekStart.getFullYear()}
            </span>
            <button class="btn-sm" onclick="WeeklyPlanner.changeWeek(1)">Next →</button>
            <button class="btn-sm" onclick="WeeklyPlanner.goToCurrentWeek()">Today</button>
        `;
    },

    changeWeek(direction) {
        const current = new Date(this.currentWeek);
        current.setDate(current.getDate() + (direction * 7));
        this.currentWeek = current.toISOString().split('T')[0];
        this.loadData();
        this.renderWeekSelector();
        this.renderSchedule();
        this.renderPriorities();
    },

    goToCurrentWeek() {
        this.currentWeek = Utils.getCurrentWeekStart();
        this.loadData();
        this.renderWeekSelector();
        this.renderSchedule();
        this.renderPriorities();
    },

    loadData() {
        const savedData = Storage.load('weekly');
        if (savedData && savedData[this.currentWeek]) {
            this.data = savedData[this.currentWeek];
        } else {
            this.resetData();
        }
    },

    resetData() {
        this.data = {
            weekStart: this.currentWeek,
            schedule: {
                monday: { morning: '', afternoon: '', evening: '' },
                tuesday: { morning: '', afternoon: '', evening: '' },
                wednesday: { morning: '', afternoon: '', evening: '' },
                thursday: { morning: '', afternoon: '', evening: '' },
                friday: { morning: '', afternoon: '', evening: '' },
                saturday: { morning: '', afternoon: '', evening: '' },
                sunday: { morning: '', afternoon: '', evening: '' }
            },
            priorities: [
                { text: '', checked: false },
                { text: '', checked: false },
                { text: '', checked: false }
            ],
            notes: ''
        };
    },

    saveData() {
        const allWeeklyData = Storage.load('weekly') || {};
        allWeeklyData[this.currentWeek] = this.data;
        Storage.save('weekly', allWeeklyData);
    },

    renderSchedule() {
        const days = ['monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday', 'sunday'];
        const periods = ['morning', 'afternoon', 'evening'];

        days.forEach(day => {
            periods.forEach(period => {
                const textarea = document.getElementById(`${day}-${period}`);
                if (textarea) {
                    textarea.value = this.data.schedule[day][period] || '';
                }
            });
        });
    },

    renderPriorities() {
        const container = document.getElementById('prioritiesList');
        if (!container) return;

        container.innerHTML = this.data.priorities.map((priority, index) => `
            <div class="priority-item">
                <input type="checkbox" id="priority-${index}" 
                       ${priority.checked ? 'checked' : ''}
                       onchange="WeeklyPlanner.togglePriority(${index})">
                <input type="text" class="priority-text" 
                       value="${priority.text || ''}" 
                       placeholder="Priority ${index + 1}"
                       onchange="WeeklyPlanner.updatePriorityText(${index}, this.value)">
            </div>
        `).join('');

        // Load notes
        const notesArea = document.getElementById('weekNotes');
        if (notesArea) {
            notesArea.value = this.data.notes || '';
        }
    },

    togglePriority(index) {
        this.data.priorities[index].checked = !this.data.priorities[index].checked;
        this.saveData();
    },

    updatePriorityText(index, text) {
        this.data.priorities[index].text = text;
        this.saveData();
    },

    attachEventListeners() {
        // Schedule inputs
        const days = ['monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday', 'sunday'];
        const periods = ['morning', 'afternoon', 'evening'];

        days.forEach(day => {
            periods.forEach(period => {
                const textarea = document.getElementById(`${day}-${period}`);
                if (textarea) {
                    textarea.addEventListener('input', Utils.debounce((e) => {
                        this.data.schedule[day][period] = e.target.value;
                        this.saveData();
                    }, 500));
                }
            });
        });

        // Notes
        const notesArea = document.getElementById('weekNotes');
        if (notesArea) {
            notesArea.addEventListener('input', Utils.debounce((e) => {
                this.data.notes = e.target.value;
                this.saveData();
            }, 500));
        }
    }
};

// Register module
registerModule('weekly', WeeklyPlanner);
