// script.js
// Purpose: Every piece of logic connecting this page to the backend API.
// Structure: 1) config/state  2) DOM references  3) API helper functions
//            4) render functions  5) event handlers  6) init

// -------------------------------------------------------
// 1. CONFIG & STATE
// -------------------------------------------------------

// Change this if your backend runs on a different port/host.
const API_BASE_URL = 'http://localhost:5500';

// In-memory copy of the currently loaded students (used for instant
// re-render without re-fetching, e.g. after a local filter tweak).
let allStudents = [];

// Tracks whether the form is in "create" or "edit" mode.
let editingStudentId = null;

// Holds the id pending deletion while the confirm modal is open.
let pendingDeleteId = null;

// -------------------------------------------------------
// 2. DOM REFERENCES
// -------------------------------------------------------

const apiStatusEl = document.getElementById('apiStatus');

const statTotal = document.getElementById('statTotal');
const statDepartments = document.getElementById('statDepartments');
const statLastAction = document.getElementById('statLastAction');

const studentForm = document.getElementById('studentForm');
const formTitle = document.getElementById('formTitle');
const studentIdInput = document.getElementById('studentId');
const nameInput = document.getElementById('name');
const rollNumberInput = document.getElementById('rollNumber');
const emailInput = document.getElementById('email');
const departmentInput = document.getElementById('department');
const ageInput = document.getElementById('age');
const formError = document.getElementById('formError');
const submitBtn = document.getElementById('submitBtn');
const submitBtnText = document.getElementById('submitBtnText');
const cancelEditBtn = document.getElementById('cancelEditBtn');

const searchInput = document.getElementById('searchInput');
const banner = document.getElementById('banner');

const loadingState = document.getElementById('loadingState');
const errorState = document.getElementById('errorState');
const errorMessage = document.getElementById('errorMessage');
const retryBtn = document.getElementById('retryBtn');
const emptyState = document.getElementById('emptyState');
const studentTable = document.getElementById('studentTable');
const studentTableBody = document.getElementById('studentTableBody');

const deleteModal = document.getElementById('deleteModal');
const deleteModalText = document.getElementById('deleteModalText');
const cancelDeleteBtn = document.getElementById('cancelDeleteBtn');
const confirmDeleteBtn = document.getElementById('confirmDeleteBtn');

// -------------------------------------------------------
// 3. API HELPER FUNCTIONS (the actual fetch/backend integration)
// -------------------------------------------------------

/**
 * Central fetch wrapper. Every API call goes through here so that
 * JSON parsing + error handling logic isn't repeated four times.
 */
async function apiRequest(path, options = {}) {
  const response = await fetch(`${API_BASE_URL}${path}`, {
    headers: { 'Content-Type': 'application/json' },
    ...options,
  });

  // Backend always responds with JSON, even on errors — parse it either way.
  const body = await response.json().catch(() => ({}));

  if (!response.ok) {
    // Throw so calling code can catch it in one place with try/catch.
    throw new Error(body.message || `Request failed with status ${response.status}`);
  }

  return body;
}

// GET /students  (optionally with ?search=)
async function fetchStudents(searchTerm = '') {
  const query = searchTerm ? `?search=${encodeURIComponent(searchTerm)}` : '';
  const body = await apiRequest(`/students${query}`);
  return body.data;
}

// POST /students
async function createStudentAPI(payload) {
  const body = await apiRequest('/students', {
    method: 'POST',
    body: JSON.stringify(payload),
  });
  return body.data;
}

// PUT /students/:id
async function updateStudentAPI(id, payload) {
  const body = await apiRequest(`/students/${id}`, {
    method: 'PUT',
    body: JSON.stringify(payload),
  });
  return body.data;
}

// DELETE /students/:id
async function deleteStudentAPI(id) {
  await apiRequest(`/students/${id}`, { method: 'DELETE' });
}

// Quick ping to show an online/offline indicator in the header.
async function checkApiStatus() {
  try {
    const res = await fetch(`${API_BASE_URL}/`);
    if (res.ok) {
      apiStatusEl.className = 'api-status api-status--online';
      apiStatusEl.innerHTML = '<span class="dot"></span> Backend connected';
    } else {
      throw new Error('Backend responded with an error');
    }
  } catch {
    apiStatusEl.className = 'api-status api-status--offline';
    apiStatusEl.innerHTML = '<span class="dot"></span> Backend offline';
  }
}

// -------------------------------------------------------
// 4. RENDER FUNCTIONS (state -> DOM)
// -------------------------------------------------------

function showLoading() {
  loadingState.hidden = false;
  errorState.hidden = true;
  emptyState.hidden = true;
  studentTable.hidden = true;
}

function showError(message) {
  loadingState.hidden = true;
  errorState.hidden = false;
  emptyState.hidden = true;
  studentTable.hidden = true;
  errorMessage.textContent = message;
}

function showBanner(message, type = 'success') {
  banner.hidden = false;
  banner.textContent = message;
  banner.className = `banner banner--${type}`;
  // Auto-dismiss after a few seconds so it doesn't linger forever
  clearTimeout(showBanner._timer);
  showBanner._timer = setTimeout(() => { banner.hidden = true; }, 3500);
}

function setLastAction(text) {
  statLastAction.textContent = text;
}

// Deterministically turns a name into a color, so the same student
// always gets the same avatar color across re-renders.
function colorFromName(name) {
  const palette = ['#4F46E5', '#F59E0B', '#16A34A', '#DB2777', '#0891B2', '#9333EA'];
  const index = name.charCodeAt(0) % palette.length;
  return palette[index];
}

function getInitials(name) {
  return name
    .split(' ')
    .map((part) => part[0])
    .slice(0, 2)
    .join('')
    .toUpperCase();
}

function renderStats(students) {
  statTotal.textContent = students.length;
  // Defensive: some documents may have a missing/blank department field
  // (e.g. inserted manually in Atlas, or from data created before this
  // field was required). Filter those out instead of crashing on them.
  const uniqueDepartments = new Set(
    students
      .map((s) => (s.department || '').trim().toLowerCase())
      .filter((d) => d.length > 0)
  );
  statDepartments.textContent = uniqueDepartments.size;
}

function renderTable(students) {
  loadingState.hidden = true;
  errorState.hidden = true;

  if (students.length === 0) {
    emptyState.hidden = false;
    studentTable.hidden = true;
    return;
  }

  emptyState.hidden = true;
  studentTable.hidden = false;

  // Rebuild the table body from scratch — simplest reliable approach
  // for a dataset this size (a student dashboard, not a huge grid).
  studentTableBody.innerHTML = students
    .map((s) => {
      // Defensive fallbacks: if a record in MongoDB is missing a field
      // (bad manual insert, incomplete legacy data, etc.), show a
      // placeholder instead of letting one bad record crash the table.
      const name = s.name || 'Unnamed';
      const rollNumber = s.rollNumber || '—';
      const email = s.email || '—';
      const department = s.department || '—';
      const age = s.age ?? '—';

      return `
    <tr data-id="${s._id}">
      <td>
        <div class="student-cell">
          <span class="avatar" style="background:${colorFromName(name)}">${getInitials(name)}</span>
          <span class="student-name">${escapeHTML(name)}</span>
        </div>
      </td>
      <td>${escapeHTML(rollNumber)}</td>
      <td class="cell-muted">${escapeHTML(email)}</td>
      <td>${escapeHTML(department)}</td>
      <td>${age}</td>
      <td>
        <div class="actions-cell">
          <button class="btn-icon btn-icon--edit" data-action="edit" data-id="${s._id}" title="Edit">✎</button>
          <button class="btn-icon btn-icon--delete" data-action="delete" data-id="${s._id}" title="Delete">🗑</button>
        </div>
      </td>
    </tr>
  `;
    })
    .join('');
}

// Prevents stored student data (e.g. a name with < or >) from being
// interpreted as HTML when injected via innerHTML — basic XSS safety.
function escapeHTML(str) {
  const div = document.createElement('div');
  div.textContent = str;
  return div.innerHTML;
}

// -------------------------------------------------------
// 5. CORE FLOWS
// -------------------------------------------------------

async function loadStudents(searchTerm = '') {
  showLoading();
  try {
    const students = await fetchStudents(searchTerm);
    allStudents = students;
    renderStats(allStudents);
    renderTable(students);
  } catch (err) {
    showError(err.message || 'Could not load students. Is the backend running?');
  }
}

function resetForm() {
  studentForm.reset();
  studentIdInput.value = '';
  editingStudentId = null;
  formTitle.textContent = 'Register Student';
  submitBtnText.textContent = 'Add Student';
  cancelEditBtn.hidden = true;
  formError.hidden = true;
}

function enterEditMode(student) {
  editingStudentId = student._id;
  studentIdInput.value = student._id;
  nameInput.value = student.name;
  rollNumberInput.value = student.rollNumber;
  emailInput.value = student.email;
  departmentInput.value = student.department;
  ageInput.value = student.age;

  formTitle.textContent = 'Edit Student';
  submitBtnText.textContent = 'Save Changes';
  cancelEditBtn.hidden = false;
  formError.hidden = true;

  // Scroll form into view — helpful on mobile where the table might be
  // below the fold when "Edit" is tapped.
  studentForm.scrollIntoView({ behavior: 'smooth', block: 'start' });
  nameInput.focus();
}

async function handleFormSubmit(e) {
  e.preventDefault();
  formError.hidden = true;

  const payload = {
    name: nameInput.value.trim(),
    rollNumber: rollNumberInput.value.trim(),
    email: emailInput.value.trim(),
    department: departmentInput.value.trim(),
    age: Number(ageInput.value),
  };

  // Basic frontend validation before even hitting the network —
  // fast feedback, saves a round trip for obvious mistakes.
  if (!payload.name || !payload.rollNumber || !payload.email || !payload.department || !payload.age) {
    formError.hidden = false;
    formError.textContent = 'Please fill in all fields.';
    return;
  }

  submitBtn.disabled = true;
  submitBtnText.textContent = editingStudentId ? 'Saving...' : 'Adding...';

  try {
    if (editingStudentId) {
      await updateStudentAPI(editingStudentId, payload);
      showBanner('Student updated successfully.', 'success');
      setLastAction(`Updated ${payload.name}`);
    } else {
      await createStudentAPI(payload);
      showBanner('Student added successfully.', 'success');
      setLastAction(`Added ${payload.name}`);
    }
    resetForm();
    await loadStudents(searchInput.value.trim());
  } catch (err) {
    formError.hidden = false;
    formError.textContent = err.message || 'Something went wrong. Please try again.';
  } finally {
    submitBtn.disabled = false;
    submitBtnText.textContent = editingStudentId ? 'Save Changes' : 'Add Student';
  }
}

function openDeleteModal(id, name) {
  pendingDeleteId = id;
  deleteModalText.textContent = `This will permanently remove "${name}" from the database.`;
  deleteModal.hidden = false;
}

function closeDeleteModal() {
  pendingDeleteId = null;
  deleteModal.hidden = true;
}

async function confirmDelete() {
  if (!pendingDeleteId) return;
  const id = pendingDeleteId;
  confirmDeleteBtn.disabled = true;
  confirmDeleteBtn.textContent = 'Deleting...';

  try {
    await deleteStudentAPI(id);
    showBanner('Student deleted.', 'success');
    setLastAction('Deleted a student');
    closeDeleteModal();
    // If we were editing this exact student when it got deleted, reset the form.
    if (editingStudentId === id) resetForm();
    await loadStudents(searchInput.value.trim());
  } catch (err) {
    showBanner(err.message || 'Failed to delete student.', 'error');
    closeDeleteModal();
  } finally {
    confirmDeleteBtn.disabled = false;
    confirmDeleteBtn.textContent = 'Delete';
  }
}

// Debounce helper — waits until the user pauses typing before searching,
// so we don't fire a network request on every single keystroke.
function debounce(fn, delay) {
  let timer;
  return (...args) => {
    clearTimeout(timer);
    timer = setTimeout(() => fn(...args), delay);
  };
}

const debouncedSearch = debounce((value) => loadStudents(value), 400);

// -------------------------------------------------------
// 6. EVENT WIRING
// -------------------------------------------------------

studentForm.addEventListener('submit', handleFormSubmit);
cancelEditBtn.addEventListener('click', resetForm);

searchInput.addEventListener('input', (e) => debouncedSearch(e.target.value.trim()));

retryBtn.addEventListener('click', () => loadStudents(searchInput.value.trim()));

// Event delegation: one listener on the table body handles all
// Edit/Delete button clicks, instead of attaching listeners per-row.
studentTableBody.addEventListener('click', (e) => {
  const btn = e.target.closest('button[data-action]');
  if (!btn) return;

  const id = btn.dataset.id;
  const student = allStudents.find((s) => s._id === id);
  if (!student) return;

  if (btn.dataset.action === 'edit') {
    enterEditMode(student);
  } else if (btn.dataset.action === 'delete') {
    openDeleteModal(id, student.name);
  }
});

cancelDeleteBtn.addEventListener('click', closeDeleteModal);
confirmDeleteBtn.addEventListener('click', confirmDelete);
deleteModal.addEventListener('click', (e) => {
  if (e.target === deleteModal) closeDeleteModal(); // click outside modal closes it
});

// -------------------------------------------------------
// 7. INIT
// -------------------------------------------------------

(async function init() {
  checkApiStatus();
  await loadStudents();
})();