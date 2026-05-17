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

// State Management
let appState = {
    users: [],
    medications: {},
    currentUser: null
};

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
        const name = prompt('Enter new user name:');
        if (name && name.trim()) {
            const newUser = {
                id: 'u' + Date.now(),
                name: name.trim(),
                avatarColor: Math.floor(Math.random()*16777215).toString(16) // Random color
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
    }

    // Export PDF
    if (els.exportPdfBtn) {
        els.exportPdfBtn.addEventListener('click', generatePDF);
    }
}

function generatePDF() {
    if (!window.jspdf) {
        alert("PDF library is still loading. Please try again in a moment.");
        return;
    }
    
    const { jsPDF } = window.jspdf;
    const doc = new jsPDF();
    
    const user = appState.users.find(u => u.id === appState.currentUser) || appState.users[0];
    const meds = appState.medications[appState.currentUser] || [];
    
    // Add title
    doc.setFontSize(20);
    doc.text(`Medication List: ${user.name}`, 14, 22);
    
    doc.setFontSize(11);
    doc.text(`Generated on: ${new Date().toLocaleDateString()}`, 14, 30);
    
    if (meds.length === 0) {
        doc.text("No medications found.", 14, 40);
    } else {
        const tableData = meds.map(med => [med.name, med.frequency]);
        
        doc.autoTable({
            startY: 35,
            head: [['Medication Name / Dosage', 'Frequency']],
            body: tableData,
            theme: 'striped',
            headStyles: { fillColor: [79, 70, 229] }, // matches --primary-color
        });
    }
    
    // Trigger download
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

    // Render dropdown list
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
    
    els.medCount.textContent = `${meds.length} Med${meds.length !== 1 ? 's' : ''}`;
    els.medList.innerHTML = '';

    if (meds.length === 0) {
        els.medList.innerHTML = `
            <div class="empty-state">
                <i class="ph ph-pill"></i>
                <p>No medications added yet.</p>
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
                    <i class="ph ph-clock"></i> ${med.frequency}
                </span>
            </div>
            <button class="delete-btn" aria-label="Delete ${med.name}" data-id="${med.id}">
                <i class="ph ph-trash"></i>
            </button>
        `;
        
        const deleteBtn = card.querySelector('.delete-btn');
        deleteBtn.addEventListener('click', () => {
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
    
    els.manageUsersList.innerHTML = '';
    
    appState.users.forEach(u => {
        const item = document.createElement('div');
        item.className = 'manage-user-item';
        
        // Prevent deleting if it's the last user
        const canDelete = appState.users.length > 1;
        
        item.innerHTML = `
            <div class="manage-user-info">
                <img src="https://ui-avatars.com/api/?name=${encodeURIComponent(u.name)}&background=${u.avatarColor}&color=fff&rounded=true&bold=true" alt="${u.name}">
                <span>${u.name}</span>
            </div>
            <button class="delete-user-btn" data-id="${u.id}" ${!canDelete ? 'disabled' : ''} aria-label="Delete User">
                <i class="ph ph-trash"></i>
            </button>
        `;
        
        if (canDelete) {
            const delBtn = item.querySelector('.delete-user-btn');
            delBtn.addEventListener('click', () => {
                if(confirm(`Are you sure you want to delete ${u.name} and all their medications?`)) {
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
