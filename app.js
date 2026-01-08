/**
 * Life Admin Starter Pack - Core Application Logic
 * Handles navigation, data persistence, and module management
 */

// ===========================
// Global State Management
// ===========================
const APP = {
    currentModule: 'dashboard',
    modules: {},
    storageKey: 'lifeAdminData'
};

// ===========================
// LocalStorage Management
// ===========================
const Storage = {
    save(module, data) {
        try {
            const allData = this.loadAll();
            allData[module] = data;
            localStorage.setItem(APP.storageKey, JSON.stringify(allData));
            return true;
        } catch (error) {
            console.error('Save error:', error);
            return false;
        }
    },

    load(module) {
        try {
            const allData = this.loadAll();
            return allData[module] || null;
        } catch (error) {
            console.error('Load error:', error);
            return null;
        }
    },

    loadAll() {
        try {
            const data = localStorage.getItem(APP.storageKey);
            return data ? JSON.parse(data) : {};
        } catch (error) {
            console.error('Load all error:', error);
            return {};
        }
    },

    clear(module) {
        if (module) {
            const allData = this.loadAll();
            delete allData[module];
            localStorage.setItem(APP.storageKey, JSON.stringify(allData));
        } else {
            localStorage.removeItem(APP.storageKey);
        }
    },

    exportAll() {
        const data = this.loadAll();
        const dataStr = JSON.stringify(data, null, 2);
        const dataBlob = new Blob([dataStr], { type: 'application/json' });
        const url = URL.createObjectURL(dataBlob);
        
        const link = document.createElement('a');
        link.href = url;
        link.download = `life-admin-backup-${new Date().toISOString().split('T')[0]}.json`;
        link.click();
        
        URL.revokeObjectURL(url);
    },

    import(file) {
        return new Promise((resolve, reject) => {
            const reader = new FileReader();
            reader.onload = (e) => {
                try {
                    const data = JSON.parse(e.target.result);
                    localStorage.setItem(APP.storageKey, JSON.stringify(data));
                    resolve(data);
                } catch (error) {
                    reject(error);
                }
            };
            reader.onerror = reject;
            reader.readAsText(file);
        });
    }
};

// ===========================
// Navigation System
// ===========================
const Navigation = {
    init() {
        // Mobile menu toggle
        const menuToggle = document.getElementById('menuToggle');
        const navMenu = document.getElementById('navMenu');
        
        if (menuToggle) {
            menuToggle.addEventListener('click', () => {
                navMenu.classList.toggle('active');
            });
        }

        // Nav links
        document.querySelectorAll('.nav-link').forEach(link => {
            link.addEventListener('click', (e) => {
                e.preventDefault();
                const module = link.dataset.module;
                this.navigateTo(module);
                
                // Close mobile menu
                if (navMenu) navMenu.classList.remove('active');
            });
        });

        // Module cards
        document.querySelectorAll('.module-card').forEach(card => {
            card.addEventListener('click', (e) => {
                const module = card.dataset.nav;
                this.navigateTo(module);
            });
        });

        // Handle browser back/forward
        window.addEventListener('popstate', (e) => {
            if (e.state && e.state.module) {
                this.navigateTo(e.state.module, false);
            }
        });

        // Load initial module from hash
        const hash = window.location.hash.substring(1);
        if (hash && hash !== 'dashboard') {
            this.navigateTo(hash);
        }
    },

    navigateTo(module, updateHistory = true) {
        // Hide all sections
        document.querySelectorAll('.module-section').forEach(section => {
            section.classList.remove('active');
        });

        // Update nav links
        document.querySelectorAll('.nav-link').forEach(link => {
            link.classList.remove('active');
            if (link.dataset.module === module) {
                link.classList.add('active');
            }
        });

        // Show target section
        const targetSection = document.getElementById(module);
        if (targetSection) {
            targetSection.classList.add('active');
            APP.currentModule = module;

            // Update URL
            if (updateHistory) {
                const url = `#${module}`;
                history.pushState({ module }, '', url);
            }

            // Load module if it has an init function
            if (APP.modules[module] && typeof APP.modules[module].init === 'function') {
                APP.modules[module].init();
            }
        }
    }
};

// ===========================
// Utility Functions
// ===========================
const Utils = {
    formatCurrency(amount) {
        return new Intl.NumberFormat('en-US', {
            style: 'currency',
            currency: 'USD'
        }).format(amount || 0);
    },

    formatDate(date) {
        if (!date) return '';
        const d = new Date(date);
        return d.toLocaleDateString('en-US', {
            year: 'numeric',
            month: 'short',
            day: 'numeric'
        });
    },

    getCurrentWeekStart() {
        const now = new Date();
        const day = now.getDay();
        const diff = now.getDate() - day + (day === 0 ? -6 : 1); // Adjust to Monday
        const monday = new Date(now.setDate(diff));
        monday.setHours(0, 0, 0, 0);
        return monday.toISOString().split('T')[0];
    },

    getWeekDates(weekStart) {
        const dates = [];
        const start = new Date(weekStart);
        
        for (let i = 0; i < 7; i++) {
            const date = new Date(start);
            date.setDate(start.getDate() + i);
            dates.push(date.toISOString().split('T')[0]);
        }
        
        return dates;
    },

    debounce(func, wait) {
        let timeout;
        return function executedFunction(...args) {
            const later = () => {
                clearTimeout(timeout);
                func(...args);
            };
            clearTimeout(timeout);
            timeout = setTimeout(later, wait);
        };
    },

    printModule() {
        window.print();
    },

    clearModule(moduleName) {
        if (confirm(`Are you sure you want to clear all data for ${moduleName}?`)) {
            Storage.clear(moduleName);
            location.reload();
        }
    }
};

// ===========================
// Dashboard Actions
// ===========================
function initDashboard() {
    const exportBtn = document.getElementById('exportAllData');
    const importBtn = document.getElementById('importData');
    const clearBtn = document.getElementById('clearAllData');

    if (exportBtn) {
        exportBtn.addEventListener('click', () => {
            Storage.exportAll();
            alert('Data exported successfully!');
        });
    }

    if (importBtn) {
        importBtn.addEventListener('click', () => {
            const input = document.createElement('input');
            input.type = 'file';
            input.accept = '.json';
            input.onchange = async (e) => {
                const file = e.target.files[0];
                if (file) {
                    try {
                        await Storage.import(file);
                        alert('Data imported successfully! Reloading...');
                        location.reload();
                    } catch (error) {
                        alert('Import failed. Please check the file format.');
                        console.error(error);
                    }
                }
            };
            input.click();
        });
    }

    if (clearBtn) {
        clearBtn.addEventListener('click', () => {
            if (confirm('Are you sure you want to clear ALL data? This cannot be undone!')) {
                Storage.clear();
                alert('All data cleared.');
                location.reload();
            }
        });
    }
}

// ===========================
// Module Registration
// ===========================
function registerModule(name, module) {
    APP.modules[name] = module;
}

// ===========================
// App Initialization
// ===========================
document.addEventListener('DOMContentLoaded', () => {
    Navigation.init();
    initDashboard();
    console.log('Life Admin Starter Pack initialized');
});

// ===========================
// Global Exports
// ===========================
window.APP = APP;
window.Storage = Storage;
window.Utils = Utils;
window.registerModule = registerModule;
