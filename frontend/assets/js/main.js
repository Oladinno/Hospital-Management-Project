const API_BASE = 'http://localhost:5000/api';

function getToken() {
  return localStorage.getItem('token');
}

function getUser() {
  const u = localStorage.getItem('user');
  return u ? JSON.parse(u) : null;
}

function isAuthenticated() {
  return !!getToken();
}

function requireAuth() {
  if (!isAuthenticated()) {
    window.location.href = 'login.html';
  }
}

function logout() {
  localStorage.removeItem('token');
  localStorage.removeItem('user');
  if (!window.location.pathname.includes('login.html')) {
    window.location.href = 'login.html';
  }
}

async function apiFetch(endpoint, options = {}) {
  const { noAuthRedirect, ...fetchOpts } = options;
  const token = getToken();
  const headers = { 'Content-Type': 'application/json', ...fetchOpts.headers };
  if (token) headers['Authorization'] = `Bearer ${token}`;
  const res = await fetch(`${API_BASE}${endpoint}`, { ...fetchOpts, headers });
  if (res.status === 401) {
    if (!noAuthRedirect) {
      logout();
      throw new Error('Session expired');
    }
    const err = await res.json().catch(() => ({ error: 'Invalid credentials' }));
    throw new Error(err.error || 'Invalid credentials');
  }
  if (!res.ok) {
    const err = await res.json().catch(() => ({ error: 'Request failed' }));
    throw new Error(err.error || 'Request failed');
  }
  return res.json();
}

async function apiFetchSafe(endpoint, options = {}) {
  try {
    return await apiFetch(endpoint, options);
  } catch (e) {
    return null;
  }
}

function showAlert(message, type = 'success', containerId = 'alertContainer') {
  const container = document.getElementById(containerId);
  if (!container) return;
  container.innerHTML = `<div class="alert alert-${type} alert-dismissible fade show" role="alert">${message}<button type="button" class="btn-close" data-bs-dismiss="alert"></button></div>`;
  setTimeout(() => { container.innerHTML = ''; }, 5000);
}

function renderTable(data, columns, tableId = 'dataTable') {
  const table = document.getElementById(tableId);
  if (!table) return;
  const thead = table.querySelector('thead');
  const tbody = table.querySelector('tbody');
  if (!thead || !tbody) return;
  thead.innerHTML = '<tr>' + columns.map(c => `<th>${c.label}</th>`).join('') + '<th>Actions</th></tr>';
  if (!data || data.length === 0) {
    tbody.innerHTML = '<tr><td colspan="' + (columns.length + 1) + '" class="text-center text-muted">No records found</td></tr>';
    return;
  }
  tbody.innerHTML = data.map(row => {
    const rowHtml = columns.map(c => {
      let val = c.render ? c.render(row[c.key], row) : (row[c.key] ?? '');
      return `<td>${val}</td>`;
    }).join('');
    const actions = `<td>
      <button class="btn btn-sm btn-outline-primary btn-action me-1" onclick="viewRecord(${row[columns[0].key]})" title="View"><i class="bi bi-eye"></i></button>
      <button class="btn btn-sm btn-outline-danger btn-action" onclick="deleteRecord(${row[columns[0].key]})" title="Delete"><i class="bi bi-trash"></i></button>
    </td>`;
    return `<tr>${rowHtml}${actions}</tr>`;
  }).join('');
}

function populateSelect(selectId, data, valueKey, textKey, placeholder = '-- Select --') {
  const sel = document.getElementById(selectId);
  if (!sel) return;
  sel.innerHTML = `<option value="">${placeholder}</option>` + data.map(d => `<option value="${d[valueKey]}">${d[textKey]}</option>`).join('');
}

function formatDate(d) {
  if (!d) return '';
  const dt = new Date(d);
  return dt.toISOString().split('T')[0];
}

function formatDateTime(d) {
  if (!d) return '';
  return new Date(d).toLocaleString();
}

function openModal(id) {
  const modal = new bootstrap.Modal(document.getElementById(id));
  modal.show();
}

function closeModal(id) {
  const modalEl = document.getElementById(id);
  if (modalEl) {
    const modal = bootstrap.Modal.getInstance(modalEl);
    if (modal) modal.hide();
  }
}

function loadSidebar() {
  const user = getUser();
  if (!user) return;
  const links = document.querySelectorAll('.sidebar .nav-link');
  links.forEach(link => {
    link.classList.remove('active');
    const page = link.getAttribute('data-page');
    if (page && window.location.pathname.includes(page)) {
      link.classList.add('active');
    }
  });
  const userEl = document.getElementById('sidebarUser');
  if (userEl) userEl.textContent = user.fullName + ' (' + user.role + ')';
}

document.addEventListener('DOMContentLoaded', loadSidebar);
