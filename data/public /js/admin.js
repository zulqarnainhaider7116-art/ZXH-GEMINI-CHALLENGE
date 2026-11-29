function esc(str) {
  const d = document.createElement('div');
  d.textContent = str ?? '';
  return d.innerHTML;
}

const loginSection = document.getElementById('loginSection');
const dashboardSection = document.getElementById('dashboardSection');
const logoutBtn = document.getElementById('logoutBtn');
const loginStatus = document.getElementById('loginStatus');

async function checkSession() {
  try {
    const res = await fetch('/api/admin/session');
    if (!res.ok) throw new Error('Not authenticated');
    const json = await res.json();
    loginSection.style.display = 'none';
    dashboardSection.style.display = 'block';
    logoutBtn.style.display = 'inline-flex';
    document.getElementById('adminIdentityLabel').textContent = `AUTHENTICATED: ${json.admin.email}`;
    loadDashboardData();
  } catch {
    loginSection.style.display = 'block';
    dashboardSection.style.display = 'none';
    logoutBtn.style.display = 'none';
  }
}

document.getElementById('adminLoginForm').addEventListener('submit', async (e) => {
  e.preventDefault();
  loginStatus.className = 'status-banner';
  const email = document.getElementById('adminEmail').value;
  const password = document.getElementById('adminPassword').value;

  const res = await fetch('/api/admin/login', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email, password })
  });
  const json = await res.json();
  if (json.success) {
    checkSession();
  } else {
    loginStatus.className = 'status-banner error';
    loginStatus.textContent = json.error;
  }
});

logoutBtn.addEventListener('click', async () => {
  await fetch('/api/admin/logout', { method: 'POST' });
  checkSession();
});

async function loadDashboardData() {
  const res = await fetch('/api/admin/dashboard');
  if (!res.ok) return;
  const { projects, tools, messages } = await res.json();

  document.getElementById('msgCount').textContent = messages.length;

  // Render Messages
  const msgGrid = document.getElementById('adminMessagesGrid');
  msgGrid.innerHTML = messages.length
    ? messages
        .map(
          (m) => `
      <div class="luxury-card">
        <div>
          <span class="card-badge">${m.is_read ? 'REVIEWED' : 'NEW INQUIRY'}</span>
          <h3 class="card-title">${esc(m.subject)}</h3>
          <p class="card-desc">${esc(m.message)}</p>
        </div>
        <div>
          <div class="card-meta">${esc(m.full_name)} (${esc(m.email)})</div>
          <div style="display:flex;gap:8px;">
            ${
              !m.is_read
                ? `<button type="button" class="pill-btn" onclick="markRead(${m.id})">Mark Read</button>`
                : ''
            }
            <button type="button" class="btn btn-danger" onclick="deleteItem('messages', ${m.id})">Delete</button>
          </div>
        </div>
      </div>
    `
        )
        .join('')
    : '<p class="card-desc">No client messages yet.</p>';

  // Render Projects
  document.getElementById('adminProjectsList').innerHTML = projects
    .map(
      (p) => `
      <div class="luxury-card" style="padding:16px;flex-direction:row;align-items:center;">
        <div>
          <strong>${esc(p.title)}</strong>
          <div style="font-size:0.78rem;color:var(--text-secondary);">${esc(p.category)}</div>
        </div>
        <button type="button" class="btn btn-danger" onclick="deleteItem('projects', ${p.id})">Remove</button>
      </div>
    `
    )
    .join('');

  // Render Tools
  document.getElementById('adminToolsList').innerHTML = tools
    .map(
      (t) => `
      <div class="luxury-card" style="padding:16px;flex-direction:row;align-items:center;">
        <div>
          <strong>${esc(t.name)}</strong>
          <div style="font-size:0.78rem;color:var(--text-secondary);">${esc(t.category)}</div>
        </div>
        <button type="button" class="btn btn-danger" onclick="deleteItem('tools', ${t.id})">Remove</button>
      </div>
    `
    )
    .join('');
}

window.deleteItem = async (resource, id) => {
  await fetch(`/api/admin/${resource}/${id}`, { method: 'DELETE' });
  loadDashboardData();
};

window.markRead = async (id) => {
  await fetch(`/api/admin/messages/${id}/read`, { method: 'PATCH' });
  loadDashboardData();
};

document.getElementById('createProjectForm').addEventListener('submit', async (e) => {
  e.preventDefault();
  await fetch('/api/admin/projects', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      title: document.getElementById('projTitle').value,
      category: document.getElementById('projCategory').value,
      architecture: document.getElementById('projArch').value,
      live_url: document.getElementById('projUrl').value,
      summary: document.getElementById('projSummary').value
    })
  });
  e.target.reset();
  loadDashboardData();
});

document.getElementById('createToolForm').addEventListener('submit', async (e) => {
  e.preventDefault();
  await fetch('/api/admin/tools', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      name: document.getElementById('toolName').value,
      category: document.getElementById('toolCategory').value,
      endpoint_or_url: document.getElementById('toolUrl').value,
      description: document.getElementById('toolDesc').value
    })
  });
  e.target.reset();
  loadDashboardData();
});

checkSession();
