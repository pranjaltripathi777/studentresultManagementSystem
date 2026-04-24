/* ════════════════════════════════════════════════════════
   EduTrack — Student Result Management System
   script.js  |  Pure Vanilla JavaScript
════════════════════════════════════════════════════════ */

// ══════════════════════════════════════════════════════
// 0. INITIALIZATION — runs after DOM loads
// ══════════════════════════════════════════════════════
window.addEventListener('DOMContentLoaded', () => {
  // Show loading screen for 1.6s then init app
  setTimeout(() => {
    const screen = document.getElementById('loadingScreen');
    screen.classList.add('fade-out');
    setTimeout(() => {
      screen.classList.add('hidden');
      initApp();
    }, 500);
  }, 1600);
});

/** Main initializer — decides which page to show */
function initApp() {
  if (isLoggedIn()) {
    showApp();
  } else {
    showLogin();
  }
  startClock();
}

// ══════════════════════════════════════════════════════
// 1. LOCALSTORAGE HELPERS
// ══════════════════════════════════════════════════════
const LS_KEYS = {
  students: 'edutrack_students',
  results: 'edutrack_results',
  session: 'edutrack_session',
  darkMode: 'edutrack_dark'
};

/** Get array from LocalStorage (safe parse) */
function getLS(key) {
  try {
    return JSON.parse(localStorage.getItem(key)) || [];
  } catch {
    return [];
  }
}

/** Get single value from LocalStorage */
function getLSVal(key) {
  return localStorage.getItem(key);
}

/** Save data to LocalStorage */
function setLS(key, data) {
  localStorage.setItem(key, JSON.stringify(data));
}

/** Check login status */
function isLoggedIn() {
  return getLSVal(LS_KEYS.session) === 'true';
}

// ══════════════════════════════════════════════════════
// 2. TOAST NOTIFICATIONS
// ══════════════════════════════════════════════════════

/**
 * Show a toast notification
 * @param {string} message - Text to show
 * @param {'success'|'error'|'info'} type - Style variant
 */
function showToast(message, type = 'info') {
  const container = document.getElementById('toastContainer');
  const icons = { success: 'fa-circle-check', error: 'fa-circle-xmark', info: 'fa-circle-info' };
  const toast = document.createElement('div');
  toast.className = `toast ${type}`;
  toast.innerHTML = `<i class="fas ${icons[type]}"></i><span>${message}</span>`;
  container.appendChild(toast);
  // Auto remove after 3 seconds
  setTimeout(() => {
    toast.classList.add('fade-out');
    setTimeout(() => toast.remove(), 300);
  }, 3000);
}

// ══════════════════════════════════════════════════════
// 3. CLOCK — Live datetime in navbar
// ══════════════════════════════════════════════════════
function startClock() {
  const el = document.getElementById('dateTimeDisplay');
  function update() {
    const now = new Date();
    const opts = { weekday:'short', day:'2-digit', month:'short', year:'numeric' };
    const date = now.toLocaleDateString('en-IN', opts);
    const time = now.toLocaleTimeString('en-IN', { hour:'2-digit', minute:'2-digit', second:'2-digit' });
    el.textContent = `${date}  •  ${time}`;
  }
  update();
  setInterval(update, 1000);
}

// ══════════════════════════════════════════════════════
// 4. LOGIN / LOGOUT
// ══════════════════════════════════════════════════════
function showLogin() {
  document.getElementById('loginPage').classList.remove('hidden');
  document.getElementById('appWrapper').classList.add('hidden');
}

function showApp() {
  document.getElementById('loginPage').classList.add('hidden');
  document.getElementById('appWrapper').classList.remove('hidden');
  // Apply saved dark mode
  if (getLSVal(LS_KEYS.darkMode) === 'true') {
    document.body.classList.add('dark-mode');
    document.body.classList.remove('light-mode');
    document.querySelector('.btn-dark-toggle').innerHTML =
      '<i class="fas fa-sun"></i><span>Light Mode</span>';
  }
  navigateTo('dashboard');
}

// Login button handler
document.getElementById('loginBtn').addEventListener('click', handleLogin);
document.getElementById('loginPassword').addEventListener('keydown', e => {
  if (e.key === 'Enter') handleLogin();
});
document.getElementById('loginUsername').addEventListener('keydown', e => {
  if (e.key === 'Enter') handleLogin();
});

function handleLogin() {
  const user = document.getElementById('loginUsername').value.trim();
  const pass = document.getElementById('loginPassword').value.trim();
  const errEl = document.getElementById('loginError');
  if (user === 'admin' && pass === '1234') {
    errEl.classList.add('hidden');
    localStorage.setItem(LS_KEYS.session, 'true');
    showApp();
    showToast('Welcome back, Admin!', 'success');
  } else {
    errEl.classList.remove('hidden');
  }
}

// Logout
document.getElementById('logoutBtn').addEventListener('click', () => {
  localStorage.removeItem(LS_KEYS.session);
  showToast('Logged out successfully.', 'info');
  showLogin();
});

// Eye toggle for password
document.getElementById('eyeToggle').addEventListener('click', () => {
  const inp = document.getElementById('loginPassword');
  const eye = document.getElementById('eyeToggle');
  if (inp.type === 'password') {
    inp.type = 'text';
    eye.classList.replace('fa-eye', 'fa-eye-slash');
  } else {
    inp.type = 'password';
    eye.classList.replace('fa-eye-slash', 'fa-eye');
  }
});

// ══════════════════════════════════════════════════════
// 5. NAVIGATION
// ══════════════════════════════════════════════════════
const pageTitles = {
  dashboard: 'Dashboard',
  addStudent: 'Add Student',
  manageStudents: 'Manage Students',
  enterMarks: 'Enter Marks',
  viewResults: 'View Results'
};

function navigateTo(pageId) {
  // Hide all sections
  document.querySelectorAll('.page-section').forEach(s => s.classList.remove('active'));
  // Show target section
  const target = document.getElementById(`page-${pageId}`);
  if (target) target.classList.add('active');

  // Update nav items
  document.querySelectorAll('.nav-item').forEach(item => {
    item.classList.toggle('active', item.dataset.page === pageId);
  });

  // Update breadcrumb title
  document.getElementById('currentPageTitle').textContent = pageTitles[pageId] || pageId;

  // Refresh page-specific data
  if (pageId === 'dashboard') renderDashboard();
  if (pageId === 'manageStudents') renderStudentsTable();
  if (pageId === 'enterMarks') populateStudentDropdown();
  if (pageId === 'viewResults') renderResultsTable();

  // On mobile, close sidebar after navigation
  if (window.innerWidth <= 768) {
    document.getElementById('sidebar').classList.remove('mobile-open');
  }
}

// Sidebar nav click events
document.querySelectorAll('.nav-item').forEach(item => {
  item.addEventListener('click', () => navigateTo(item.dataset.page));
});

// Sidebar toggle (hamburger button)
document.getElementById('sidebarToggle').addEventListener('click', () => {
  const sidebar = document.getElementById('sidebar');
  const mainArea = document.querySelector('.main-area');
  if (window.innerWidth <= 768) {
    sidebar.classList.toggle('mobile-open');
  } else {
    sidebar.classList.toggle('collapsed');
    mainArea.classList.toggle('expanded');
  }
});

// ══════════════════════════════════════════════════════
// 6. DARK MODE TOGGLE
// ══════════════════════════════════════════════════════
document.getElementById('darkModeToggle').addEventListener('click', () => {
  const isDark = document.body.classList.toggle('dark-mode');
  document.body.classList.toggle('light-mode', !isDark);
  const btn = document.getElementById('darkModeToggle');
  if (isDark) {
    btn.innerHTML = '<i class="fas fa-sun"></i><span>Light Mode</span>';
    localStorage.setItem(LS_KEYS.darkMode, 'true');
    showToast('Dark mode enabled', 'info');
  } else {
    btn.innerHTML = '<i class="fas fa-moon"></i><span>Dark Mode</span>';
    localStorage.setItem(LS_KEYS.darkMode, 'false');
    showToast('Light mode enabled', 'info');
  }
});

// ══════════════════════════════════════════════════════
// 7. DASHBOARD
// ══════════════════════════════════════════════════════
function renderDashboard() {
  const students = getLS(LS_KEYS.students);
  const results = getLS(LS_KEYS.results);

  const passed = results.filter(r => r.status === 'Pass').length;
  const failed = results.filter(r => r.status === 'Fail').length;

  // Animated counter
  animateCounter('stat-total', students.length);
  animateCounter('stat-published', results.length);
  animateCounter('stat-passed', passed);
  animateCounter('stat-failed', failed);

  // Recent students (last 5)
  const recent = [...students].reverse().slice(0, 5);
  const tbody = document.getElementById('recentStudentsTbody');
  if (recent.length === 0) {
    tbody.innerHTML = '<tr><td colspan="5" class="empty-row">No students added yet.</td></tr>';
    return;
  }
  tbody.innerHTML = recent.map((s, i) => `
    <tr>
      <td>${i + 1}</td>
      <td class="fw-bold">${s.name}</td>
      <td>${s.roll}</td>
      <td>${s.cls}</td>
      <td>${s.section}</td>
    </tr>
  `).join('');
}

/** Animate a number counter from 0 to target */
function animateCounter(elId, target) {
  const el = document.getElementById(elId);
  if (!el) return;
  let current = 0;
  const step = Math.ceil(target / 30) || 1;
  const interval = setInterval(() => {
    current = Math.min(current + step, target);
    el.textContent = current;
    if (current >= target) clearInterval(interval);
  }, 35);
}

// ══════════════════════════════════════════════════════
// 8. ADD STUDENT
// ══════════════════════════════════════════════════════
document.getElementById('addStudentBtn').addEventListener('click', addStudent);
document.getElementById('resetStudentBtn').addEventListener('click', resetAddForm);

function addStudent() {
  const name = document.getElementById('sName').value.trim();
  const roll = document.getElementById('sRoll').value.trim();
  const cls = document.getElementById('sClass').value;
  const section = document.getElementById('sSection').value;
  const email = document.getElementById('sEmail').value.trim();
  const mobile = document.getElementById('sMobile').value.trim();

  // Validation
  if (!name) return showToast('Student name is required.', 'error');
  if (!roll) return showToast('Roll number is required.', 'error');
  if (!cls) return showToast('Please select a class.', 'error');
  if (!section) return showToast('Please select a section.', 'error');
  if (mobile && !/^\d{10}$/.test(mobile)) return showToast('Mobile must be 10 digits.', 'error');
  if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return showToast('Enter a valid email.', 'error');

  const students = getLS(LS_KEYS.students);

  // Duplicate roll number check
  if (students.some(s => s.roll === roll)) {
    return showToast('Roll number already exists!', 'error');
  }

  // Create new student object
  const newStudent = {
    id: Date.now().toString(),
    name, roll, cls, section, email, mobile,
    createdAt: new Date().toISOString()
  };

  students.push(newStudent);
  setLS(LS_KEYS.students, students);
  resetAddForm();
  showToast(`Student "${name}" added successfully!`, 'success');
}

function resetAddForm() {
  ['sName','sRoll','sEmail','sMobile'].forEach(id => {
    document.getElementById(id).value = '';
  });
  document.getElementById('sClass').value = '';
  document.getElementById('sSection').value = '';
}

// ══════════════════════════════════════════════════════
// 9. MANAGE STUDENTS — CRUD TABLE
// ══════════════════════════════════════════════════════
function renderStudentsTable(filter = '') {
  let students = getLS(LS_KEYS.students);
  // Filter by name or roll
  if (filter) {
    const q = filter.toLowerCase();
    students = students.filter(s =>
      s.name.toLowerCase().includes(q) || s.roll.toLowerCase().includes(q)
    );
  }

  const tbody = document.getElementById('studentsTbody');
  if (students.length === 0) {
    tbody.innerHTML = '<tr><td colspan="8" class="empty-row">No students found.</td></tr>';
    return;
  }

  tbody.innerHTML = students.map((s, i) => `
    <tr>
      <td>${i + 1}</td>
      <td class="fw-bold">${s.name}</td>
      <td>${s.roll}</td>
      <td>${s.cls}</td>
      <td>${s.section}</td>
      <td>${s.email || '—'}</td>
      <td>${s.mobile || '—'}</td>
      <td>
        <div class="action-btns">
          <button class="btn-icon btn-edit" title="Edit" onclick="openEditModal('${s.id}')">
            <i class="fas fa-pen"></i>
          </button>
          <button class="btn-icon btn-del" title="Delete" onclick="deleteStudent('${s.id}')">
            <i class="fas fa-trash"></i>
          </button>
        </div>
      </td>
    </tr>
  `).join('');
}

// Search handler
document.getElementById('searchStudents').addEventListener('input', e => {
  renderStudentsTable(e.target.value);
});

/** Delete a student by ID (and their result if any) */
function deleteStudent(id) {
  if (!confirm('Delete this student? Their marks/result will also be removed.')) return;
  let students = getLS(LS_KEYS.students);
  let results = getLS(LS_KEYS.results);
  students = students.filter(s => s.id !== id);
  results = results.filter(r => r.studentId !== id);
  setLS(LS_KEYS.students, students);
  setLS(LS_KEYS.results, results);
  renderStudentsTable(document.getElementById('searchStudents').value);
  showToast('Student deleted.', 'info');
}

// ── EDIT MODAL ────────────────────────────────────────
function openEditModal(id) {
  const students = getLS(LS_KEYS.students);
  const student = students.find(s => s.id === id);
  if (!student) return;

  document.getElementById('editId').value = id;
  document.getElementById('editName').value = student.name;
  document.getElementById('editRoll').value = student.roll;
  document.getElementById('editClass').value = student.cls;
  document.getElementById('editSection').value = student.section;
  document.getElementById('editEmail').value = student.email;
  document.getElementById('editMobile').value = student.mobile;

  document.getElementById('editModal').classList.remove('hidden');
}

document.getElementById('closeEditModal').addEventListener('click', () => {
  document.getElementById('editModal').classList.add('hidden');
});
document.getElementById('cancelEditBtn').addEventListener('click', () => {
  document.getElementById('editModal').classList.add('hidden');
});

// Close modal on outside click
document.getElementById('editModal').addEventListener('click', e => {
  if (e.target === document.getElementById('editModal')) {
    document.getElementById('editModal').classList.add('hidden');
  }
});

// Save edited student
document.getElementById('saveEditBtn').addEventListener('click', () => {
  const id = document.getElementById('editId').value;
  const name = document.getElementById('editName').value.trim();
  const roll = document.getElementById('editRoll').value.trim();
  const cls = document.getElementById('editClass').value;
  const section = document.getElementById('editSection').value;
  const email = document.getElementById('editEmail').value.trim();
  const mobile = document.getElementById('editMobile').value.trim();

  if (!name) return showToast('Name is required.', 'error');
  if (!roll) return showToast('Roll number is required.', 'error');
  if (mobile && !/^\d{10}$/.test(mobile)) return showToast('Mobile must be 10 digits.', 'error');

  let students = getLS(LS_KEYS.students);

  // Check duplicate roll (excluding self)
  if (students.some(s => s.roll === roll && s.id !== id)) {
    return showToast('Another student has this roll number!', 'error');
  }

  students = students.map(s => s.id === id ? { ...s, name, roll, cls, section, email, mobile } : s);
  setLS(LS_KEYS.students, students);
  document.getElementById('editModal').classList.add('hidden');
  renderStudentsTable(document.getElementById('searchStudents').value);
  showToast('Student updated!', 'success');
});

// ══════════════════════════════════════════════════════
// 10. EXPORT / IMPORT CSV
// ══════════════════════════════════════════════════════
document.getElementById('exportCsvBtn').addEventListener('click', exportCSV);
document.getElementById('importCsvInput').addEventListener('change', importCSV);

function exportCSV() {
  const students = getLS(LS_KEYS.students);
  if (students.length === 0) return showToast('No students to export.', 'error');

  const header = 'Name,Roll Number,Class,Section,Email,Mobile';
  const rows = students.map(s =>
    `"${s.name}","${s.roll}","${s.cls}","${s.section}","${s.email}","${s.mobile}"`
  );
  const csv = [header, ...rows].join('\n');
  const blob = new Blob([csv], { type: 'text/csv' });
  const url = URL.createObjectURL(blob);

  const a = document.createElement('a');
  a.href = url;
  a.download = 'EduTrack_Students.csv';
  a.click();
  URL.revokeObjectURL(url);
  showToast('Students exported as CSV!', 'success');
}

function importCSV(e) {
  const file = e.target.files[0];
  if (!file) return;
  const reader = new FileReader();
  reader.onload = function(evt) {
    const lines = evt.target.result.split('\n').filter(l => l.trim());
    lines.shift(); // remove header
    const students = getLS(LS_KEYS.students);
    let added = 0;

    lines.forEach(line => {
      // Parse CSV row (handles quoted commas)
      const cols = line.split(',').map(c => c.replace(/^"|"$/g, '').trim());
      if (cols.length < 4) return;
      const [name, roll, cls, section, email, mobile] = cols;
      if (!name || !roll) return;
      if (students.some(s => s.roll === roll)) return; // skip duplicates
      students.push({ id: Date.now().toString() + added, name, roll, cls, section, email: email||'', mobile: mobile||'' });
      added++;
    });

    setLS(LS_KEYS.students, students);
    renderStudentsTable();
    showToast(`${added} student(s) imported from CSV.`, 'success');
    e.target.value = ''; // reset input
  };
  reader.readAsText(file);
}

// ══════════════════════════════════════════════════════
// 11. ENTER MARKS
// ══════════════════════════════════════════════════════
/** Fill the student dropdown in Enter Marks */
function populateStudentDropdown() {
  const students = getLS(LS_KEYS.students);
  const select = document.getElementById('marksStudentSelect');
  select.innerHTML = '<option value="">— Choose Student —</option>';
  students.forEach(s => {
    const opt = document.createElement('option');
    opt.value = s.id;
    opt.textContent = `${s.name}  (Roll: ${s.roll})`;
    select.appendChild(opt);
  });
}

// When a student is selected, prefill any existing marks
document.getElementById('marksStudentSelect').addEventListener('change', function() {
  const id = this.value;
  if (!id) { resetMarksForm(); return; }
  const results = getLS(LS_KEYS.results);
  const existing = results.find(r => r.studentId === id);
  if (existing) {
    document.getElementById('marksMath').value = existing.math;
    document.getElementById('marksSci').value = existing.science;
    document.getElementById('marksEng').value = existing.english;
    document.getElementById('marksComp').value = existing.computer;
    document.getElementById('marksHindi').value = existing.hindi;
    updateMarksPreview();
    showToast('Existing marks loaded. You can update them.', 'info');
  } else {
    resetMarksInputs();
    updateMarksPreview();
  }
});

// Live preview update when any marks input changes
['marksMath','marksSci','marksEng','marksComp','marksHindi'].forEach(id => {
  document.getElementById(id).addEventListener('input', () => {
    clampMarksInput(id);
    updateMarksPreview();
  });
});

/** Clamp value between 0–100 */
function clampMarksInput(id) {
  const inp = document.getElementById(id);
  let val = parseInt(inp.value);
  if (isNaN(val)) return;
  if (val < 0) inp.value = 0;
  if (val > 100) inp.value = 100;
}

/** Calculate grade from percentage */
function getGrade(pct) {
  if (pct >= 90) return 'A+';
  if (pct >= 80) return 'A';
  if (pct >= 70) return 'B';
  if (pct >= 60) return 'C';
  if (pct >= 50) return 'D';
  return 'F';
}

/** Update the live marks preview panel */
function updateMarksPreview() {
  const math = parseInt(document.getElementById('marksMath').value) || 0;
  const sci  = parseInt(document.getElementById('marksSci').value)  || 0;
  const eng  = parseInt(document.getElementById('marksEng').value)  || 0;
  const comp = parseInt(document.getElementById('marksComp').value) || 0;
  const hindi= parseInt(document.getElementById('marksHindi').value)|| 0;
  const total = math + sci + eng + comp + hindi;
  const pct = ((total / 500) * 100).toFixed(2);
  const grade = getGrade(parseFloat(pct));
  const status = parseFloat(pct) >= 50 ? 'Pass' : 'Fail';

  document.getElementById('previewTotal').textContent   = `${total} / 500`;
  document.getElementById('previewPercent').textContent = `${pct}%`;
  document.getElementById('previewGrade').textContent   = grade;
  document.getElementById('previewStatus').textContent  = status;
  document.getElementById('previewStatus').style.color  = status === 'Pass' ? 'var(--green)' : 'var(--red)';
}

// Save marks
document.getElementById('saveMarksBtn').addEventListener('click', saveMarks);
document.getElementById('resetMarksBtn').addEventListener('click', resetMarksForm);

function saveMarks() {
  const studentId = document.getElementById('marksStudentSelect').value;
  if (!studentId) return showToast('Please select a student first.', 'error');

  const math   = parseInt(document.getElementById('marksMath').value);
  const sci    = parseInt(document.getElementById('marksSci').value);
  const eng    = parseInt(document.getElementById('marksEng').value);
  const comp   = parseInt(document.getElementById('marksComp').value);
  const hindi  = parseInt(document.getElementById('marksHindi').value);

  // Validate all fields
  const vals = [math, sci, eng, comp, hindi];
  if (vals.some(v => isNaN(v))) return showToast('Please enter marks for all subjects.', 'error');
  if (vals.some(v => v < 0 || v > 100)) return showToast('Marks must be between 0 and 100.', 'error');

  const total   = vals.reduce((a, b) => a + b, 0);
  const percent = parseFloat(((total / 500) * 100).toFixed(2));
  const grade   = getGrade(percent);
  const status  = percent >= 50 ? 'Pass' : 'Fail';

  let results = getLS(LS_KEYS.results);
  // Remove existing result for this student (update)
  results = results.filter(r => r.studentId !== studentId);

  results.push({
    id: Date.now().toString(),
    studentId, math, science: sci, english: eng, computer: comp, hindi,
    total, percent, grade, status,
    savedAt: new Date().toISOString()
  });

  setLS(LS_KEYS.results, results);
  resetMarksForm();
  showToast('Marks saved successfully!', 'success');
}

function resetMarksForm() {
  document.getElementById('marksStudentSelect').value = '';
  resetMarksInputs();
  document.getElementById('previewTotal').textContent   = '—';
  document.getElementById('previewPercent').textContent = '—';
  document.getElementById('previewGrade').textContent   = '—';
  document.getElementById('previewStatus').textContent  = '—';
  document.getElementById('previewStatus').style.color  = '';
}

function resetMarksInputs() {
  ['marksMath','marksSci','marksEng','marksComp','marksHindi'].forEach(id => {
    document.getElementById(id).value = '';
  });
}

// ══════════════════════════════════════════════════════
// 12. VIEW RESULTS
// ══════════════════════════════════════════════════════
function renderResultsTable(filter = '') {
  const students = getLS(LS_KEYS.students);
  let results = getLS(LS_KEYS.results);

  // Filter by name or roll number
  if (filter) {
    const q = filter.toLowerCase();
    const matchIds = students
      .filter(s => s.name.toLowerCase().includes(q) || s.roll.toLowerCase().includes(q))
      .map(s => s.id);
    results = results.filter(r => matchIds.includes(r.studentId));
  }

  const tbody = document.getElementById('resultsTbody');
  if (results.length === 0) {
    tbody.innerHTML = '<tr><td colspan="13" class="empty-row">No results found.</td></tr>';
    return;
  }

  tbody.innerHTML = results.map((r, i) => {
    const student = students.find(s => s.id === r.studentId);
    const name = student ? student.name : 'Unknown';
    const roll = student ? student.roll : '—';
    const statusBadge = r.status === 'Pass'
      ? '<span class="badge badge-pass"><i class="fas fa-check"></i> Pass</span>'
      : '<span class="badge badge-fail"><i class="fas fa-xmark"></i> Fail</span>';
    return `
      <tr>
        <td>${i + 1}</td>
        <td class="fw-bold">${name}</td>
        <td>${roll}</td>
        <td>${r.math}</td>
        <td>${r.science}</td>
        <td>${r.english}</td>
        <td>${r.computer}</td>
        <td>${r.hindi}</td>
        <td class="fw-bold">${r.total}/500</td>
        <td>${r.percent}%</td>
        <td><span class="badge badge-grade">${r.grade}</span></td>
        <td>${statusBadge}</td>
        <td>
          <div class="action-btns">
            <button class="btn-icon btn-view" title="View/Print" onclick="openResultCard('${r.id}')">
              <i class="fas fa-eye"></i>
            </button>
            <button class="btn-icon btn-del" title="Delete" onclick="deleteResult('${r.id}')">
              <i class="fas fa-trash"></i>
            </button>
          </div>
        </td>
      </tr>
    `;
  }).join('');
}

// Search results
document.getElementById('searchResults').addEventListener('input', e => {
  renderResultsTable(e.target.value);
});

/** Delete a result record */
function deleteResult(id) {
  if (!confirm('Delete this result?')) return;
  let results = getLS(LS_KEYS.results);
  results = results.filter(r => r.id !== id);
  setLS(LS_KEYS.results, results);
  renderResultsTable(document.getElementById('searchResults').value);
  showToast('Result deleted.', 'info');
}

// ══════════════════════════════════════════════════════
// 13. RESULT CARD (VIEW / PRINT / PDF)
// ══════════════════════════════════════════════════════
let activeResultId = null; // tracks which result card is open

function openResultCard(resultId) {
  activeResultId = resultId;
  const results = getLS(LS_KEYS.results);
  const students = getLS(LS_KEYS.students);
  const r = results.find(x => x.id === resultId);
  if (!r) return;
  const s = students.find(x => x.id === r.studentId) || {};

  const statusColor = r.status === 'Pass' ? '#10b981' : '#ef4444';
  const gradeColors = {
    'A+':'#2563eb','A':'#0891b2','B':'#7c3aed','C':'#d97706','D':'#f59e0b','F':'#ef4444'
  };

  const cardHTML = `
    <div class="result-card" id="resultCardPrintable">
      <div class="result-card-top">
        <h2><i class="fas fa-graduation-cap"></i> EduTrack</h2>
        <p>Student Result Management System — Official Result Card</p>
      </div>
      <div class="result-card-meta">
        <div class="result-meta-item">
          <div class="label">Student Name</div>
          <div class="value">${s.name || '—'}</div>
        </div>
        <div class="result-meta-item">
          <div class="label">Roll Number</div>
          <div class="value">${s.roll || '—'}</div>
        </div>
        <div class="result-meta-item">
          <div class="label">Class</div>
          <div class="value">${s.cls || '—'}</div>
        </div>
        <div class="result-meta-item">
          <div class="label">Section</div>
          <div class="value">${s.section || '—'}</div>
        </div>
        <div class="result-meta-item">
          <div class="label">Email</div>
          <div class="value">${s.email || '—'}</div>
        </div>
        <div class="result-meta-item">
          <div class="label">Mobile</div>
          <div class="value">${s.mobile || '—'}</div>
        </div>
      </div>
      <div class="result-marks-table">
        <table class="data-table" style="font-size:.875rem">
          <thead>
            <tr>
              <th>Subject</th><th>Max Marks</th><th>Marks Obtained</th><th>Status</th>
            </tr>
          </thead>
          <tbody>
            ${buildSubjectRow('Mathematics', r.math)}
            ${buildSubjectRow('Science', r.science)}
            ${buildSubjectRow('English', r.english)}
            ${buildSubjectRow('Computer', r.computer)}
            ${buildSubjectRow('Hindi', r.hindi)}
          </tbody>
        </table>
      </div>
      <div class="result-summary">
        <div class="summary-item">
          <div class="s-label">Total</div>
          <div class="s-value">${r.total}/500</div>
        </div>
        <div class="summary-item">
          <div class="s-label">Percentage</div>
          <div class="s-value">${r.percent}%</div>
        </div>
        <div class="summary-item">
          <div class="s-label">Grade</div>
          <div class="s-value" style="color:${gradeColors[r.grade] || '#333'}">${r.grade}</div>
        </div>
        <div class="summary-item">
          <div class="s-label">Result</div>
          <div class="s-value" style="color:${statusColor}">${r.status}</div>
        </div>
      </div>
    </div>
  `;

  document.getElementById('resultCardContent').innerHTML = cardHTML;
  document.getElementById('resultCardModal').classList.remove('hidden');
}

/** Build a table row for one subject */
function buildSubjectRow(subject, marks) {
  const passed = marks >= 35;
  const statusHTML = passed
    ? '<span class="badge badge-pass">Pass</span>'
    : '<span class="badge badge-fail">Fail</span>';
  return `
    <tr>
      <td>${subject}</td>
      <td>100</td>
      <td class="fw-bold">${marks}</td>
      <td>${statusHTML}</td>
    </tr>
  `;
}

// Close result card modal
document.getElementById('closeResultModal').addEventListener('click', () => {
  document.getElementById('resultCardModal').classList.add('hidden');
});
document.getElementById('resultCardModal').addEventListener('click', e => {
  if (e.target === document.getElementById('resultCardModal')) {
    document.getElementById('resultCardModal').classList.add('hidden');
  }
});

// Print result
document.getElementById('printResultBtn').addEventListener('click', () => {
  window.print();
});

// Download as PDF using jsPDF
document.getElementById('downloadPdfBtn').addEventListener('click', downloadResultPDF);

function downloadResultPDF() {
  const { jsPDF } = window.jspdf;
  if (!jsPDF) return showToast('PDF library not loaded. Check internet connection.', 'error');

  const results = getLS(LS_KEYS.results);
  const students = getLS(LS_KEYS.students);
  const r = results.find(x => x.id === activeResultId);
  if (!r) return;
  const s = students.find(x => x.id === r.studentId) || {};

  const doc = new jsPDF({ orientation: 'portrait', unit: 'mm', format: 'a4' });

  // Header background
  doc.setFillColor(15, 23, 42);
  doc.rect(0, 0, 210, 35, 'F');

  // Title
  doc.setTextColor(255, 255, 255);
  doc.setFontSize(20);
  doc.setFont('helvetica', 'bold');
  doc.text('EduTrack Result Card', 105, 15, { align: 'center' });
  doc.setFontSize(9);
  doc.setFont('helvetica', 'normal');
  doc.setTextColor(180, 180, 200);
  doc.text('Student Result Management System', 105, 23, { align: 'center' });
  doc.text(`Generated: ${new Date().toLocaleDateString('en-IN')}`, 105, 30, { align: 'center' });

  // Student info
  doc.setTextColor(15, 23, 42);
  doc.setFontSize(11);
  doc.setFont('helvetica', 'bold');
  doc.text('Student Information', 14, 45);

  doc.setFontSize(10);
  doc.setFont('helvetica', 'normal');
  const info = [
    ['Name', s.name || '—'],
    ['Roll Number', s.roll || '—'],
    ['Class', `${s.cls || '—'} - Section ${s.section || '—'}`],
    ['Email', s.email || '—'],
    ['Mobile', s.mobile || '—'],
  ];
  info.forEach(([label, val], idx) => {
    const y = 53 + idx * 8;
    doc.setTextColor(100, 116, 139);
    doc.text(label + ':', 14, y);
    doc.setTextColor(15, 23, 42);
    doc.setFont('helvetica', 'bold');
    doc.text(val, 55, y);
    doc.setFont('helvetica', 'normal');
  });

  // Marks table using autoTable
  doc.autoTable({
    startY: 100,
    head: [['Subject', 'Max Marks', 'Marks Obtained', 'Subject Status']],
    body: [
      ['Mathematics', 100, r.math, r.math >= 35 ? 'Pass' : 'Fail'],
      ['Science',     100, r.science, r.science >= 35 ? 'Pass' : 'Fail'],
      ['English',     100, r.english, r.english >= 35 ? 'Pass' : 'Fail'],
      ['Computer',    100, r.computer, r.computer >= 35 ? 'Pass' : 'Fail'],
      ['Hindi',       100, r.hindi, r.hindi >= 35 ? 'Pass' : 'Fail'],
    ],
    headStyles: { fillColor: [37, 99, 235], textColor: 255, fontStyle: 'bold' },
    alternateRowStyles: { fillColor: [239, 246, 255] },
    styles: { fontSize: 10, cellPadding: 4 },
    columnStyles: { 3: { fontStyle: 'bold' } }
  });

  // Summary section
  const finalY = doc.lastAutoTable.finalY + 12;
  doc.setFillColor(239, 246, 255);
  doc.roundedRect(14, finalY, 182, 28, 4, 4, 'F');
  doc.setFontSize(12);
  doc.setFont('helvetica', 'bold');
  doc.setTextColor(37, 99, 235);

  const summaryItems = [
    { label: 'Total Marks', val: `${r.total}/500` },
    { label: 'Percentage',  val: `${r.percent}%` },
    { label: 'Grade',       val: r.grade },
    { label: 'Result',      val: r.status },
  ];
  summaryItems.forEach((item, idx) => {
    const x = 22 + idx * 47;
    doc.setTextColor(100, 116, 139);
    doc.setFontSize(8); doc.setFont('helvetica', 'normal');
    doc.text(item.label, x, finalY + 8);
    doc.setFontSize(13); doc.setFont('helvetica', 'bold');
    doc.setTextColor(item.val === 'Pass' ? '#10b981' : item.val === 'Fail' ? '#ef4444' : '#2563eb');
    const color = item.val === 'Pass' ? [16,185,129] : item.val === 'Fail' ? [239,68,68] : [37,99,235];
    doc.setTextColor(...color);
    doc.text(item.val, x, finalY + 18);
  });

  // Footer
  doc.setFontSize(8);
  doc.setTextColor(150, 150, 150);
  doc.setFont('helvetica', 'normal');
  doc.text('This is a computer-generated result card. EduTrack © 2024', 105, 285, { align: 'center' });

  doc.save(`Result_${s.name || 'Student'}_${s.roll || r.id}.pdf`);
  showToast('PDF downloaded!', 'success');
}

// ══════════════════════════════════════════════════════
// 14. MOBILE SIDEBAR OVERLAY CLOSE
// ══════════════════════════════════════════════════════
document.addEventListener('click', function(e) {
  const sidebar = document.getElementById('sidebar');
  const toggleBtn = document.getElementById('sidebarToggle');
  if (
    window.innerWidth <= 768 &&
    sidebar.classList.contains('mobile-open') &&
    !sidebar.contains(e.target) &&
    !toggleBtn.contains(e.target)
  ) {
    sidebar.classList.remove('mobile-open');
  }
});

// ══════════════════════════════════════════════════════
// END OF script.js
// ══════════════════════════════════════════════════════
