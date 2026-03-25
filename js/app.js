
// Application State
let currentUser = null;
let currentRole = 'admin';
let residents = [];
let notifications = [];

// Role configurations
const roleConfig = {
    admin: {
        name: 'Администратор',
        permissions: ['all'],
        menuItems: ['dashboard', 'residents', 'medical', 'documents', 'schedule', 'finance', 'shifts', 'lectures']
    },
    psychologist: {
        name: 'Психолог',
        permissions: ['residents_view', 'medical_view', 'psychology_edit'],
        menuItems: ['dashboard', 'residents', 'medical', 'schedule', 'lectures']
    },
    consultant: {
        name: 'Консультант',
        permissions: ['residents_view', 'journal_edit', 'shifts_view'],
        menuItems: ['dashboard', 'residents', 'schedule', 'shifts']
    },
    doctor: {
        name: 'Врач-психиатр-нарколог',
        permissions: ['residents_view', 'medical_full', 'prescriptions'],
        menuItems: ['dashboard', 'residents', 'medical', 'schedule']
    }
};

// Initialize application
document.addEventListener('DOMContentLoaded', function() {
    checkContractAlerts();
    setInterval(checkContractAlerts, 86400000); // Check daily
});

// Login functions
function selectRole(role) {
    currentRole = role;
    document.querySelectorAll('.role-btn').forEach(btn => btn.classList.remove('active'));
    event.target.closest('.role-btn').classList.add('active');
}

function login(e) {
    e.preventDefault();

    // Simulate login
    currentUser = {
        name: 'Иванов И.И.',
        role: currentRole,
        ...roleConfig[currentRole]
    };

    document.getElementById('loginScreen').style.display = 'none';
    document.getElementById('appContainer').style.display = 'block';

    updateUserInterface();
    showNotification('Добро пожаловать в систему!', 'success');
}

function logout() {
    currentUser = null;
    document.getElementById('appContainer').style.display = 'none';
    document.getElementById('loginScreen').style.display = 'flex';
}

function updateUserInterface() {
    document.getElementById('userName').textContent = currentUser.name;
    document.getElementById('userRole').textContent = currentUser.name;

    // Update navigation based on role
    const navItems = document.querySelectorAll('.nav-item');
    navItems.forEach(item => {
        const link = item.querySelector('.nav-link');
        const section = link.getAttribute('onclick').match(/'([^']+)'/)[1];

        if (!currentUser.menuItems.includes(section)) {
            item.style.display = 'none';
        }
    });
}

// Navigation
function showSection(sectionName) {
    // Hide all sections
    document.querySelectorAll('.content-section').forEach(section => {
        section.style.display = 'none';
    });

    // Show selected section
    const sectionId = sectionName + 'Section';
    const section = document.getElementById(sectionId);
    if (section) {
        section.style.display = 'block';
        section.classList.add('fade-in');
    }

    // Update active nav
    document.querySelectorAll('.nav-link').forEach(link => link.classList.remove('active'));
    event.target.closest('.nav-link').classList.add('active');
}

// Modal functions
function openResidentModal() {
    document.getElementById('residentModal').classList.add('active');
}

function closeModal(modalId) {
    document.getElementById(modalId).classList.remove('active');
}

function switchResidentTab(tabName) {
    document.querySelectorAll('#residentModal .tab-btn').forEach(btn => btn.classList.remove('active'));
    document.querySelectorAll('#residentModal .tab-content').forEach(content => content.classList.remove('active'));

    event.target.classList.add('active');
    document.getElementById(tabName + 'Tab').classList.add('active');
}

// Tab switching for documents
function switchTab(tabName) {
    document.querySelectorAll('#documentsSection .tab-btn').forEach(btn => btn.classList.remove('active'));
    document.querySelectorAll('#documentsSection .tab-content').forEach(content => content.classList.remove('active'));

    event.target.classList.add('active');
    document.getElementById(tabName + 'Tab').classList.add('active');
}

// Resident management
function saveResident() {
    // Collect form data
    const formData = {
        id: Date.now(),
        personal: {
            lastName: document.querySelector('#personalTab input[placeholder="Иванов"]').value,
            firstName: document.querySelector('#personalTab input[placeholder="Иван"]').value,
            middleName: document.querySelector('#personalTab input[placeholder="Иванович"]').value,
        },
        contract: {
            number: document.querySelector('#contractTab input[placeholder*="№"]').value,
            startDate: document.querySelector('#contractTab input[type="date"]').value,
        },
        status: 'active',
        createdAt: new Date()
    };

    residents.push(formData);

    showNotification('Резидент успешно добавлен!', 'success');
    closeModal('residentModal');
    updateResidentsTable();
}

function updateResidentsTable() {
    const tbody = document.getElementById('residentsTable');
    tbody.innerHTML = residents.map(resident => `
        <tr>
            <td><strong>${resident.personal.lastName} ${resident.personal.firstName}</strong></td>
            <td>${resident.contract.number}</td>
            <td>${resident.contract.startDate}</td>
            <td><span class="status-badge status-active">В центре</span></td>
            <td>Стандартная</td>
            <td>
                <button class="btn btn-secondary" onclick="viewResident(${resident.id})">
                    <i class="fas fa-eye"></i>
                </button>
                <button class="btn btn-secondary" onclick="editResident(${resident.id})">
                    <i class="fas fa-edit"></i>
                </button>
                <button class="btn btn-secondary" onclick="openArchive(${resident.id})">
                    <i class="fas fa-folder"></i>
                </button>
            </td>
        </tr>
    `).join('');
}

function viewResident(id) {
    showNotification('Открытие карточки резидента...', 'info');
}

function editResident(id) {
    openResidentModal();
    showNotification('Загрузка данных резидента...', 'info');
}

function openArchive(id) {
    showSection('documents');
    switchTab('archive');
}

// Document generation
function generateContract() {
    showNotification('Генерация договора в PDF...', 'info');

    // Simulate PDF generation
    setTimeout(() => {
        showNotification('Договор успешно сформирован!', 'success');

        // Create dummy PDF download
        const link = document.createElement('a');
        link.href = 'data:application/pdf;base64,JVBERi0xLjQKJcOkw7zDtsO...';
        link.download = 'Договор_№45_2024.pdf';
        link.click();
    }, 1500);
}

function uploadDocument() {
    const input = document.createElement('input');
    input.type = 'file';
    input.accept = '.pdf,.doc,.docx,.jpg,.png';
    input.onchange = function() {
        if (this.files.length > 0) {
            showNotification(`Загружен файл: ${this.files[0].name}`, 'success');
        }
    };
    input.click();
}

// Notification system
function showNotification(message, type = 'info') {
    const container = document.getElementById('notifications');
    const notification = document.createElement('div');
    notification.className = 'notification';

    const icons = {
        success: 'check-circle',
        warning: 'exclamation-triangle',
        danger: 'times-circle',
        info: 'info-circle'
    };

    const colors = {
        success: 'success',
        warning: 'warning',
        danger: 'danger',
        info: 'secondary'
    };

    notification.innerHTML = `
        <div class="notification-icon ${colors[type]}">
            <i class="fas fa-${icons[type]}"></i>
        </div>
        <div>${message}</div>
    `;

    container.appendChild(notification);

    setTimeout(() => {
        notification.remove();
    }, 5000);
}

// Contract expiration alerts
function checkContractAlerts() {
    const today = new Date();
    const alertDate = new Date(today);
    alertDate.setDate(today.getDate() + 3);

    // Check residents with expiring contracts
    residents.forEach(resident => {
        if (resident.contract && resident.contract.endDate) {
            const endDate = new Date(resident.contract.endDate);
            if (endDate <= alertDate && endDate >= today) {
                showNotification(
                    `Договор ${resident.contract.number} истекает ${endDate.toLocaleDateString()}`,
                    'warning'
                );
            }
        }
    });
}

// Search functionality
function searchResidents() {
    const searchTerm = document.getElementById('searchInput').value.toLowerCase();
    const rows = document.querySelectorAll('#residentsTable tr');

    rows.forEach(row => {
        const text = row.textContent.toLowerCase();
        row.style.display = text.includes(searchTerm) ? '' : 'none';
    });
}

// Export functionality
function exportData() {
    const data = JSON.stringify(residents, null, 2);
    const blob = new Blob([data], { type: 'application/json' });
    const url = URL.createObjectURL(blob);

    const link = document.createElement('a');
    link.href = url;
    link.download = `residents_export_${new Date().toISOString().split('T')[0]}.json`;
    link.click();

    showNotification('Данные экспортированы успешно!', 'success');
}

// Medical journal
function openExaminationModal() {
    showNotification('Открытие формы осмотра...', 'info');
}

// Close modals on outside click
window.onclick = function(event) {
    if (event.target.classList.contains('modal')) {
        event.target.classList.remove('active');
    }
}

// Keyboard shortcuts
document.addEventListener('keydown', function(e) {
    if (e.key === 'Escape') {
        document.querySelectorAll('.modal.active').forEach(modal => {
            modal.classList.remove('active');
        });
    }
});
