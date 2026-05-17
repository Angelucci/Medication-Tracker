// Initial Seed Data
const defaultData = {
    users: [
        { id: 'u1', name: 'Dad', avatarColor: '4f46e5' }
    ],
    medications: {
        'u1': [
            { id: 'm1', name: 'Singulair 10mg', frequency: 'Once a day' },
            { id: 'm2', name: 'Lasix 20mg', frequency: 'Twice a day' },
            { id: 'm3', name: 'Losartan Potassium Hetz 100 12.5mg', frequency: 'Once a day' },
            { id: 'm4', name: 'Synthroid 112 mcg', frequency: 'Once a day' },
            { id: 'm5', name: 'Simvastatin 20mg', frequency: 'Once a day' },
            { id: 'm6', name: 'Brinsupri 25 mg', frequency: 'Once a day' }
        ]
    }
};

// Translations
const translations = {
    en: {
        hello: "Hello,",
        addNewUser: "Add New User",
        dailyMeds: "Daily Medications",
        medsCount: (count) => `${count} Med${count !== 1 ? 's' : ''}`,
        addMedication: "Add Medication",
        medNameDosage: "Medication Name & Dosage",
        placeholderMed: "e.g. Singulair 10mg",
        frequency: "Frequency",
        freq1x: "1x Daily",
        freq2x: "2x Daily",
        freq3x: "3x Daily",
        freqAsNeeded: "As needed",
        saveMedication: "Save Medication",
        settings: "Settings",
        appearance: "Appearance",
        darkMode: "Dark Mode",
        language: "Language",
        manageUsers: "Manage Users",
        noMeds: "No medications added yet.",
        pdfTitle: "Medication List",
        pdfGenerated: "Generated on",
        pdfNoMeds: "No medications found.",
        pdfCol1: "Medication Name / Dosage",
        pdfCol2: "Frequency",
        promptNewUser: "Enter new user name:",
        promptEditUser: "Enter new name:",
        confirmDelete: (name) => `Are you sure you want to delete ${name} and all their medications?`
    },
    'es-PR': {
        hello: "Hola,",
        addNewUser: "Añadir Nuevo Usuario",
        dailyMeds: "Medicamentos Diarios",
        medsCount: (count) => `${count} Medicamento${count !== 1 ? 's' : ''}`,
        addMedication: "Añadir Medicamento",
        medNameDosage: "Nombre y Dosis del Medicamento",
        placeholderMed: "ej. Singulair 10mg",
        frequency: "Frecuencia",
        freq1x: "1x al día",
        freq2x: "2x al día",
        freq3x: "3x al día",
        freqAsNeeded: "Según necesario",
        saveMedication: "Guardar Medicamento",
        settings: "Configuración",
        appearance: "Apariencia",
        darkMode: "Modo Oscuro",
        language: "Idioma",
        manageUsers: "Manejar Usuarios",
        noMeds: "Aún no hay medicamentos.",
        pdfTitle: "Lista de Medicamentos",
        pdfGenerated: "Generado el",
        pdfNoMeds: "No se encontraron medicamentos.",
        pdfCol1: "Nombre y Dosis",
        pdfCol2: "Frecuencia",
        promptNewUser: "Introduzca el nuevo usuario:",
        promptEditUser: "Introduzca el nuevo nombre:",
        confirmDelete: (name) => `¿Está seguro de que desea eliminar a ${name} y todos sus medicamentos?`
    }
};

// State Management
let appState = {
    users: [],
    medications: {},
    currentUser: null
};

let currentLang = 'en';

function applyTranslations() {
    const t = translations[currentLang];
    
    document.querySelectorAll('[data-i18n]').forEach(el => {
        const key = el.getAttribute('data-i18n');
        if (t[key]) {
            el.textContent = t[key];
        }
    });

    document.querySelectorAll('[data-i18n-placeholder]').forEach(el => {
        const key = el.getAttribute('data-i18n-placeholder');
        if (t[key]) {
            el.placeholder = t[key];
        }
    });
}

// Initialize App
function init() {
    // Load data from LocalStorage
    const storedData = localStorage.getItem('medTrackerData');
    if (storedData) {
        appState = JSON.parse(storedData);
    } else {
        // First time load - seed with default data
        appState.users = [...defaultData.users];
        appState.medications = JSON.parse(JSON.stringify(defaultData.medications));
        appState.currentUser = appState.users[0].id;
        saveData();
    }
    
    // Ensure we have a current user selected
    if (!appState.currentUser && appState.users.length > 0) {
        appState.currentUser = appState.users[0].id;
    }

    // Load Theme
    const savedTheme = localStorage.getItem('medTrackerTheme') || 'light';
    document.documentElement.setAttribute('data-theme', savedTheme);

    // Load Language
    currentLang = localStorage.getItem('medTrackerLang') || 'en';
    if (els.langSelect) els.langSelect.value = currentLang;
    applyTranslations();

    setupEventListeners();
    renderUserSelector();
    renderMedications();

    // Set initial theme toggle state
    if(els.themeToggle) {
        els.themeToggle.checked = savedTheme === 'dark';
    }
}

function saveData() {
    localStorage.setItem('medTrackerData', JSON.stringify(appState));
}

// DOM Elements
const els = {
    userSelector: document.getElementById('user-selector'),
    userDropdown: document.getElementById('user-dropdown'),
    userList: document.getElementById('user-list'),
    addUserBtn: document.getElementById('add-user-btn'),
    currentUserAvatar: document.getElementById('current-user-avatar'),
    currentUserName: document.getElementById('current-user-name'),
    medList: document.getElementById('medication-list'),
    medCount: document.getElementById('med-count'),
    fab: document.getElementById('fab-add-med'),
    modal: document.getElementById('add-med-modal'),
    closeModalBtn: document.getElementById('close-modal-btn'),
    addMedForm: document.getElementById('add-med-form'),
    medNameInput: document.getElementById('med-name'),
    settingsBtn: document.getElementById('settings-btn'),
    settingsModal: document.getElementById('settings-modal'),
    closeSettingsBtn: document.getElementById('close-settings-btn'),
    themeToggle: document.getElementById('theme-toggle'),
    langSelect: document.getElementById('language-select'),
    manageUsersList: document.getElementById('manage-users-list'),
    exportPdfBtn: document.getElementById('export-pdf-btn')
};

// Event Listeners
function setupEventListeners() {
    // Toggle user dropdown
    els.userSelector.addEventListener('click', (e) => {
        e.stopPropagation();
        els.userDropdown.classList.toggle('hidden');
    });

    // Close dropdown when clicking outside
    document.addEventListener('click', (e) => {
        if (!els.userSelector.contains(e.target) && !els.userDropdown.contains(e.target)) {
            els.userDropdown.classList.add('hidden');
        }
    });

    // Add new user
    els.addUserBtn.addEventListener('click', () => {
        const t = translations[currentLang];
        const name = prompt(t.promptNewUser);
        if (name && name.trim()) {
            const newUser = {
                id: 'u' + Date.now(),
                name: name.trim(),
                avatarColor: Math.floor(Math.random()*16777215).toString(16)
            };
            appState.users.push(newUser);
            appState.medications[newUser.id] = [];
            appState.currentUser = newUser.id;
            saveData();
            renderUserSelector();
            renderMedications();
            els.userDropdown.classList.add('hidden');
        }
    });

    // Modal open/close
    els.fab.addEventListener('click', () => {
        els.modal.classList.remove('hidden');
        setTimeout(() => els.medNameInput.focus(), 100);
    });

    els.closeModalBtn.addEventListener('click', () => {
        closeModal();
    });

    els.modal.addEventListener('click', (e) => {
        if (e.target === els.modal) closeModal();
    });

    // Form submission
    els.addMedForm.addEventListener('submit', (e) => {
        e.preventDefault();
        
        const name = els.medNameInput.value.trim();
        const frequency = document.querySelector('input[name="med-frequency"]:checked').value;
        
        if (name) {
            const newMed = {
                id: 'm' + Date.now(),
                name: name,
                frequency: frequency
            };
            
            if (!appState.medications[appState.currentUser]) {
                appState.medications[appState.currentUser] = [];
            }
            
            appState.medications[appState.currentUser].push(newMed);
            saveData();
            renderMedications();
            closeModal();
        }
    });

    // Settings Modal & Theme Toggle
    if (els.settingsBtn) {
        els.settingsBtn.addEventListener('click', () => {
            els.settingsModal.classList.remove('hidden');
            renderManageUsersList();
        });

        els.closeSettingsBtn.addEventListener('click', () => {
            els.settingsModal.classList.add('hidden');
        });

        els.settingsModal.addEventListener('click', (e) => {
            if (e.target === els.settingsModal) els.settingsModal.classList.add('hidden');
        });

        els.themeToggle.addEventListener('change', (e) => {
            const newTheme = e.target.checked ? 'dark' : 'light';
            document.documentElement.setAttribute('data-theme', newTheme);
            localStorage.setItem('medTrackerTheme', newTheme);
        });
        
        els.langSelect.addEventListener('change', (e) => {
            currentLang = e.target.value;
            localStorage.setItem('medTrackerLang', currentLang);
            applyTranslations();
            renderMedications();
            renderManageUsersList();
        });
    }

    // Export PDF
    if (els.exportPdfBtn) {
        els.exportPdfBtn.addEventListener('click', generatePDF);
    }
}

function getFreqText(val) {
    const t = translations[currentLang];
    const map = {
        'Once a day': t.freq1x,
        'Twice a day': t.freq2x,
        'Three times a day': t.freq3x,
        'As needed': t.freqAsNeeded
    };
    return map[val] || val;
}

function generatePDF() {
    if (!window.jspdf) {
        alert("PDF library is still loading. Please try again in a moment.");
        return;
    }
    
    const { jsPDF } = window.jspdf;
    const doc = new jsPDF();
    const t = translations[currentLang];
    
    const user = appState.users.find(u => u.id === appState.currentUser) || appState.users[0];
    const meds = appState.medications[appState.currentUser] || [];
    
    doc.setFontSize(20);
    doc.text(`${t.pdfTitle}: ${user.name}`, 14, 22);
    
    doc.setFontSize(11);
    doc.text(`${t.pdfGenerated}: ${new Date().toLocaleDateString()}`, 14, 30);
    
    if (meds.length === 0) {
        doc.text(t.pdfNoMeds, 14, 40);
    } else {
        const tableData = meds.map(med => [med.name, getFreqText(med.frequency)]);
        
        doc.autoTable({
            startY: 35,
            head: [[t.pdfCol1, t.pdfCol2]],
            body: tableData,
            theme: 'striped',
            headStyles: { fillColor: [79, 70, 229] },
        });
    }
    
    doc.save(`${user.name.replace(/\s+/g, '_')}_Medications.pdf`);
}

function closeModal() {
    els.modal.classList.add('hidden');
    els.addMedForm.reset();
}

// Render Functions
function renderUserSelector() {
    const user = appState.users.find(u => u.id === appState.currentUser) || appState.users[0];
    
    if (user) {
        els.currentUserName.textContent = user.name;
        els.currentUserAvatar.src = `https://ui-avatars.com/api/?name=${encodeURIComponent(user.name)}&background=${user.avatarColor}&color=fff&rounded=true&bold=true`;
    }

    els.userList.innerHTML = '';
    appState.users.forEach(u => {
        const li = document.createElement('li');
        li.className = `user-list-item ${u.id === appState.currentUser ? 'active' : ''}`;
        li.innerHTML = `
            <img src="https://ui-avatars.com/api/?name=${encodeURIComponent(u.name)}&background=${u.avatarColor}&color=fff&rounded=true&bold=true" alt="${u.name}">
            <span>${u.name}</span>
        `;
        li.addEventListener('click', () => {
            appState.currentUser = u.id;
            saveData();
            renderUserSelector();
            renderMedications();
            els.userDropdown.classList.add('hidden');
        });
        els.userList.appendChild(li);
    });
}

function renderMedications() {
    const meds = appState.medications[appState.currentUser] || [];
    const t = translations[currentLang];
    
    els.medCount.textContent = t.medsCount(meds.length);
    els.medList.innerHTML = '';

    if (meds.length === 0) {
        els.medList.innerHTML = `
            <div class="empty-state">
                <i class="ph ph-pill"></i>
                <p>${t.noMeds}</p>
            </div>
        `;
        return;
    }

    meds.forEach(med => {
        const card = document.createElement('div');
        card.className = 'med-card';
        card.innerHTML = `
            <div class="med-info">
                <span class="med-name">${med.name}</span>
                <span class="med-frequency">
                    <i class="ph ph-clock"></i> ${getFreqText(med.frequency)}
                </span>
            </div>
            <button class="delete-btn" aria-label="Delete ${med.name}" data-id="${med.id}">
                <i class="ph ph-trash"></i>
            </button>
        `;
        
        const deleteBtn = card.querySelector('.delete-btn');
        deleteBtn.addEventListener('click', () => {
            // Keep native confirm, usually doesn't need translation but let's keep it simple
            if (confirm(`Remove ${med.name}?`)) {
                appState.medications[appState.currentUser] = meds.filter(m => m.id !== med.id);
                saveData();
                renderMedications();
            }
        });
        
        els.medList.appendChild(card);
    });
}

function renderManageUsersList() {
    if (!els.manageUsersList) return;
    
    const t = translations[currentLang];
    els.manageUsersList.innerHTML = '';
    
    appState.users.forEach(u => {
        const item = document.createElement('div');
        item.className = 'manage-user-item';
        
        const canDelete = appState.users.length > 1;
        
        item.innerHTML = `
            <div class="manage-user-info">
                <img src="https://ui-avatars.com/api/?name=${encodeURIComponent(u.name)}&background=${u.avatarColor}&color=fff&rounded=true&bold=true" alt="${u.name}">
                <span>${u.name}</span>
            </div>
            <div class="manage-user-actions" style="display:flex; gap: 0.25rem;">
                <button class="icon-btn edit-user-btn" aria-label="Edit User" style="color: var(--text-main);">
                    <i class="ph ph-pencil-simple"></i>
                </button>
                <button class="delete-user-btn" data-id="${u.id}" ${!canDelete ? 'disabled' : ''} aria-label="Delete User">
                    <i class="ph ph-trash"></i>
                </button>
            </div>
        `;
        
        const editBtn = item.querySelector('.edit-user-btn');
        editBtn.addEventListener('click', () => {
            const newName = prompt(t.promptEditUser, u.name);
            if (newName && newName.trim()) {
                u.name = newName.trim();
                saveData();
                renderUserSelector();
                renderMedications();
                renderManageUsersList();
            }
        });
        
        if (canDelete) {
            const delBtn = item.querySelector('.delete-user-btn');
            delBtn.addEventListener('click', () => {
                if(confirm(t.confirmDelete(u.name))) {
                    appState.users = appState.users.filter(user => user.id !== u.id);
                    delete appState.medications[u.id];
                    
                    if (appState.currentUser === u.id) {
                        appState.currentUser = appState.users[0].id;
                    }
                    
                    saveData();
                    renderUserSelector();
                    renderMedications();
                    renderManageUsersList();
                }
            });
        }
        
        els.manageUsersList.appendChild(item);
    });
}

// Boot up
document.addEventListener('DOMContentLoaded', init);
