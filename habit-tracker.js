/**
 * Habit Tracker Module
 * Weekly habit tracking with visual progress
 */

const HabitTracker = {
    currentWeek: '',
    data: {
        weekStart: '',
        habits: []
    },
    maxHabits: 10,

    init() {
        this.currentWeek = Utils.getCurrentWeekStart();
        this.loadData();
        this.renderWeekSelector();
        this.renderHabits();
    },

    renderWeekSelector() {
        const container = document.getElementById('habitWeekSelector');
        if (!container) return;

        const weekStart = new Date(this.currentWeek);
        const weekEnd = new Date(weekStart);
        weekEnd.setDate(weekStart.getDate() + 6);

        const formatDate = (date) => date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });

        container.innerHTML = `
            <button class="btn-sm" onclick="HabitTracker.changeWeek(-1)">← Previous</button>
            <span style="font-weight: 600; margin: 0 var(--spacing-md);">
                ${formatDate(weekStart)} - ${formatDate(weekEnd)}, ${weekStart.getFullYear()}
            </span>
            <button class="btn-sm" onclick="HabitTracker.changeWeek(1)">Next →</button>
            <button class="btn-sm" onclick="HabitTracker.goToCurrentWeek()">Today</button>
        `;
    },

    changeWeek(direction) {
        const current = new Date(this.currentWeek);
        current.setDate(current.getDate() + (direction * 7));
        this.currentWeek = current.toISOString().split('T')[0];
        this.loadData();
        this.renderWeekSelector();
        this.renderHabits();
    },

    goToCurrentWeek() {
        this.currentWeek = Utils.getCurrentWeekStart();
        this.loadData();
        this.renderWeekSelector();
        this.renderHabits();
    },

    loadData() {
        const savedData = Storage.load('habits');
        if (savedData && savedData[this.currentWeek]) {
            this.data = savedData[this.currentWeek];
        } else {
            this.resetData();
        }
    },

    resetData() {
        this.data = {
            weekStart: this.currentWeek,
            habits: []
        };
    },

    saveData() {
        const allHabitData = Storage.load('habits') || {};
        allHabitData[this.currentWeek] = this.data;
        Storage.save('habits', allHabitData);
    },

    renderHabits() {
        const tbody = document.getElementById('habitTableBody');
        if (!tbody) return;

        const days = ['mon', 'tue', 'wed', 'thu', 'fri', 'sat', 'sun'];

        // Render existing habits
        let rows = this.data.habits.map((habit, index) => {
            const completed = habit.completed || {};
            const completedCount = days.filter(day => completed[day]).length;
            const progress = Math.round((completedCount / 7) * 100);

            return `
                <tr>
                    <td>
                        <input type="text" class="habit-name" value="${habit.name || ''}" 
                               placeholder="Habit name" 
                               onchange="HabitTracker.updateHabitName(${index}, this.value)">
                    </td>
                    ${days.map(day => `
                        <td class="text-center">
                            <input type="checkbox" 
                                   ${completed[day] ? 'checked' : ''}
                                   onchange="HabitTracker.toggleDay(${index}, '${day}')">
                        </td>
                    `).join('')}
                    <td class="text-center">
                        <span style="color: ${progress === 100 ? 'var(--color-success)' : 'var(--color-text)'}; font-weight: 600;">
                            ${progress}%
                        </span>
                    </td>
                    <td class="no-print text-center">
                        <button class="btn-danger btn-sm" onclick="HabitTracker.removeHabit(${index})">×</button>
                    </td>
                </tr>
            `;
        }).join('');

        // Add empty rows
        const emptyRowsNeeded = this.maxHabits - this.data.habits.length;
        if (emptyRowsNeeded > 0) {
            for (let i = 0; i < emptyRowsNeeded; i++) {
                rows += `
                    <tr>
                        <td colspan="10" class="text-center" style="color: var(--color-text-secondary); padding: var(--spacing-sm);">
                            <em>Click "+ Add Habit" to track a new habit</em>
                        </td>
                    </tr>
                `;
                break; // Just show one message
            }
        }

        tbody.innerHTML = rows;
    },

    addHabit() {
        if (this.data.habits.length >= this.maxHabits) {
            alert(`Maximum of ${this.maxHabits} habits reached.`);
            return;
        }

        this.data.habits.push({
            name: '',
            completed: {
                mon: false, tue: false, wed: false, thu: false,
                fri: false, sat: false, sun: false
            }
        });
        this.renderHabits();
        this.saveData();
    },

    removeHabit(index) {
        if (confirm('Remove this habit?')) {
            this.data.habits.splice(index, 1);
            this.renderHabits();
            this.saveData();
        }
    },

    updateHabitName(index, name) {
        this.data.habits[index].name = name;
        this.saveData();
    },

    toggleDay(index, day) {
        this.data.habits[index].completed[day] = !this.data.habits[index].completed[day];
        this.renderHabits();
        this.saveData();
    }
};

// Register module
registerModule('habits', HabitTracker);
