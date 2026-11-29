// ZXH OFFICIAL — Main Client Controller

function escapeHTML(str) {
  const div = document.createElement('div');
  div.textContent = str ?? '';
  return div.innerHTML;
}

// Mobile Menu Toggle
const mobileMenuBtn = document.getElementById('mobileMenuBtn');
const navLinks = document.getElementById('navLinks');
if (mobileMenuBtn && navLinks) {
  mobileMenuBtn.addEventListener('click', () => {
    const open = navLinks.classList.toggle('open');
    mobileMenuBtn.setAttribute('aria-expanded', String(open));
  });
}

// ==================== 1. PORTFOLIO LOADER ====================
const projectsGrid = document.getElementById('projectsGrid');
const projectFilters = document.getElementById('projectFilters');

async function loadProjects(category = 'ALL') {
  try {
    const res = await fetch(`/api/projects?category=${encodeURIComponent(category)}`);
    const json = await res.json();
    if (!json.success) throw new Error(json.error);

    if (category === 'ALL') {
      const metricEl = document.getElementById('metricProjects');
      if (metricEl) metricEl.textContent = `${json.data.length}+`;
    }

    if (json.data.length === 0) {
      projectsGrid.innerHTML = '<p class="card-desc">No projects found in this category.</p>';
      return;
    }

    projectsGrid.innerHTML = json.data
      .map(
        (p) => `
        <article class="luxury-card">
          <div>
            <span class="card-badge">${escapeHTML(p.category)}</span>
            <h3 class="card-title">${escapeHTML(p.title)}</h3>
            <p class="card-desc">${escapeHTML(p.summary)}</p>
          </div>
          <div>
            <div class="card-meta"><strong>Stack:</strong> ${escapeHTML(p.architecture)}</div>
            <a href="${escapeHTML(p.live_url)}" ${
          p.live_url.startsWith('http') ? 'target="_blank" rel="noopener noreferrer"' : ''
        } class="btn btn-outline" style="width:100%;">
              Inspect System &rarr;
            </a>
          </div>
        </article>
      `
      )
      .join('');
  } catch (err) {
    projectsGrid.innerHTML = `<p class="card-desc" style="color:#f39a9a;">Error loading portfolio: ${escapeHTML(
      err.message
    )}</p>`;
  }
}

if (projectFilters) {
  projectFilters.addEventListener('click', (e) => {
    const btn = e.target.closest('.pill-btn');
    if (!btn) return;
    projectFilters.querySelectorAll('.pill-btn').forEach((b) => b.classList.remove('active'));
    btn.classList.add('active');
    loadProjects(btn.dataset.cat);
  });
}

// ==================== 2. LIVE TOOLS DIRECTORY ====================
const toolsGrid = document.getElementById('toolsGrid');
const toolSearchInput = document.getElementById('toolSearchInput');
const toolCategoryFilters = document.getElementById('toolCategoryFilters');
let activeToolCat = 'ALL';
let searchDebounce;

async function loadTools() {
  try {
    const q = toolSearchInput ? toolSearchInput.value.trim() : '';
    const url = `/api/tools?q=${encodeURIComponent(q)}&category=${encodeURIComponent(activeToolCat)}`;
    const res = await fetch(url);
    const json = await res.json();
    if (!json.success) throw new Error(json.error);

    if (!q && activeToolCat === 'ALL') {
      const metricEl = document.getElementById('metricTools');
      if (metricEl) metricEl.textContent = `${json.data.length}+`;
    }

    if (json.data.length === 0) {
      toolsGrid.innerHTML = '<p class="card-desc">No tools matched your search criteria.</p>';
      return;
    }

    toolsGrid.innerHTML = json.data
      .map((t) => {
        const isBuiltin = t.endpoint_or_url.startsWith('builtin:');
        return `
        <article class="luxury-card">
          <div>
            <span class="card-badge">${escapeHTML(t.category)} • ${escapeHTML(t.status)}</span>
            <h3 class="card-title">${escapeHTML(t.name)}</h3>
            <p class="card-desc">${escapeHTML(t.description)}</p>
          </div>
          <div>
            ${
              isBuiltin
                ? `<button type="button" class="btn btn-gold launch-tool-btn" data-tool="${escapeHTML(
                    t.endpoint_or_url
                  )}" data-title="${escapeHTML(t.name)}" style="width:100%;">Launch Utility</button>`
                : `<a href="${escapeHTML(
                    t.endpoint_or_url
                  )}" target="_blank" rel="noopener noreferrer" class="btn btn-outline" style="width:100%;">Open Live Tool &nearr;</a>`
            }
          </div>
        </article>
      `;
      })
      .join('');
  } catch (err) {
    toolsGrid.innerHTML = `<p class="card-desc" style="color:#f39a9a;">Error loading tools: ${escapeHTML(
      err.message
    )}</p>`;
  }
}

if (toolSearchInput) {
  toolSearchInput.addEventListener('input', () => {
    clearTimeout(searchDebounce);
    searchDebounce = setTimeout(loadTools, 220);
  });
}

if (toolCategoryFilters) {
  toolCategoryFilters.addEventListener('click', (e) => {
    const btn = e.target.closest('.pill-btn');
    if (!btn) return;
    toolCategoryFilters.querySelectorAll('.pill-btn').forEach((b) => b.classList.remove('active'));
    btn.classList.add('active');
    activeToolCat = btn.dataset.tcat;
    loadTools();
  });
}

// Interactive Built-in Tools Modal
const utilityModal = document.getElementById('utilityModal');
const modalTitle = document.getElementById('modalTitle');
const modalBody = document.getElementById('modalBody');
const closeModalBtn = document.getElementById('closeModalBtn');

if (closeModalBtn) {
  closeModalBtn.addEventListener('click', () => utilityModal.classList.remove('open'));
}

toolsGrid.addEventListener('click', (e) => {
  const btn = e.target.closest('.launch-tool-btn');
  if (!btn) return;

  const toolKey = btn.dataset.tool;
  modalTitle.textContent = btn.dataset.title;

  if (toolKey === 'builtin:json-formatter') {
    modalBody.innerHTML = `
      <div class="form-group">
        <label class="form-label">Raw JSON Input</label>
        <textarea id="jsonToolIn" rows="5" class="textarea-luxury">{"brand":"ZXH OFFICIAL","developer":"ZULQARNAIN X HAIDER","status":"ACTIVE"}</textarea>
      </div>
      <div style="display:flex;gap:10px;margin-bottom:14px;">
        <button type="button" class="btn btn-gold" id="fmtJsonBtn">Beautify JSON</button>
        <button type="button" class="btn btn-outline" id="minJsonBtn">Minify</button>
      </div>
      <pre id="jsonToolOut" style="background:#070709;padding:12px;border-radius:8px;border:1px solid var(--gold-border);overflow-x:auto;font-size:0.82rem;color:var(--gold-light);"></pre>
    `;
    document.getElementById('fmtJsonBtn').onclick = () => {
      try {
        const parsed = JSON.parse(document.getElementById('jsonToolIn').value);
        document.getElementById('jsonToolOut').textContent = JSON.stringify(parsed, null, 2);
      } catch (err) {
        document.getElementById('jsonToolOut').textContent = 'Invalid JSON: ' + err.message;
      }
    };
    document.getElementById('minJsonBtn').onclick = () => {
      try {
        const parsed = JSON.parse(document.getElementById('jsonToolIn').value);
        document.getElementById('jsonToolOut').textContent = JSON.stringify(parsed);
      } catch (err) {
        document.getElementById('jsonToolOut').textContent = 'Invalid JSON: ' + err.message;
      }
    };
  } else if (toolKey === 'builtin:crypto-gen') {
    modalBody.innerHTML = `
      <div class="form-group">
        <label class="form-label">Input String to Hash (SHA-256)</label>
        <input type="text" id="hashIn" class="input-luxury" value="BRAND ALWAYS ZXH-OFFICIAL" />
      </div>
      <button type="button" class="btn btn-gold" id="genHashBtn" style="margin-bottom:14px;">Generate SHA-256 Digest</button>
      <div id="hashOut" style="word-break:break-all;background:#070709;padding:12px;border-radius:8px;border:1px solid var(--gold-border);font-size:0.82rem;color:var(--gold-light);"></div>
    `;
    document.getElementById('genHashBtn').onclick = async () => {
      const text = document.getElementById('hashIn').value;
      const buf = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(text));
      const hex = Array.from(new Uint8Array(buf))
        .map((b) => b.toString(16).padStart(2, '0'))
        .join('');
      document.getElementById('hashOut').textContent = hex;
    };
  } else if (toolKey === 'builtin:base64-tool') {
    modalBody.innerHTML = `
      <div class="form-group">
        <label class="form-label">Text / Base64 Payload</label>
        <textarea id="b64In" rows="4" class="textarea-luxury">ZXH OFFICIAL — ZULQARNAIN X HAIDER</textarea>
      </div>
      <div style="display:flex;gap:10px;margin-bottom:14px;">
        <button type="button" class="btn btn-gold" id="b64Enc">Encode Base64</button>
        <button type="button" class="btn btn-outline" id="b64Dec">Decode Base64</button>
      </div>
      <div id="b64Out" style="word-break:break-all;background:#070709;padding:12px;border-radius:8px;border:1px solid var(--gold-border);font-size:0.84rem;color:var(--gold-light);"></div>
    `;
    document.getElementById('b64Enc').onclick = () => {
      const val = document.getElementById('b64In').value;
      document.getElementById('b64Out').textContent = btoa(unescape(encodeURIComponent(val)));
    };
    document.getElementById('b64Dec').onclick = () => {
      try {
        const val = document.getElementById('b64In').value.trim();
        document.getElementById('b64Out').textContent = decodeURIComponent(escape(atob(val)));
      } catch {
        document.getElementById('b64Out').textContent = 'Invalid Base64 string.';
      }
    };
  } else {
    modalBody.innerHTML = `
      <p class="card-desc">Metallic Gold Design Token Preview:</p>
      <div style="height:80px;border-radius:12px;background:var(--gold-gradient);display:grid;place-items:center;color:#070709;font-weight:800;letter-spacing:0.1em;">
        linear-gradient(135deg, #f3e5ab 0%, #d4af37 48%, #996515 100%)
      </div>
    `;
  }

  utilityModal.classList.add('open');
});

// ==================== 3. AI ASSISTANT INTERFACE ====================
const aiForm = document.getElementById('aiForm');
const aiPromptInput = document.getElementById('aiPromptInput');
const aiMessages = document.getElementById('aiMessages');
const aiModeLabel = document.getElementById('aiModeLabel');
const aiSubmitBtn = document.getElementById('aiSubmitBtn');

function appendChatBubble(text, sender) {
  const div = document.createElement('div');
  div.className = `msg-bubble ${sender === 'user' ? 'msg-user' : 'msg-ai'}`;
  div.textContent = text;
  aiMessages.appendChild(div);
  aiMessages.scrollTop = aiMessages.scrollHeight;
}

async function sendAiPrompt(promptText) {
  if (!promptText.trim()) return;
  appendChatBubble(promptText, 'user');
  aiPromptInput.value = '';
  aiSubmitBtn.disabled = true;
  aiModeLabel.textContent = 'PROCESSING...';

  try {
    const res = await fetch('/api/ai/chat', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ prompt: promptText })
    });
    const json = await res.json();
    if (!json.success) throw new Error(json.error || 'AI error');

    aiModeLabel.textContent = json.mode === 'live-llm' ? 'LIVE LLM CONNECTED' : 'ZXH ENGINE ACTIVE';
    appendChatBubble(json.reply, 'ai');
  } catch (err) {
    aiModeLabel.textContent = 'ERROR';
    appendChatBubble(`System Notice: ${err.message}`, 'ai');
  } finally {
    aiSubmitBtn.disabled = false;
  }
}

if (aiForm) {
  aiForm.addEventListener('submit', (e) => {
    e.preventDefault();
    sendAiPrompt(aiPromptInput.value);
  });
}

document.querySelectorAll('.ai-quick').forEach((btn) => {
  btn.addEventListener('click', () => sendAiPrompt(btn.dataset.prompt));
});

// ==================== 4. CONTACT FORM SUBMISSION ====================
const contactForm = document.getElementById('contactForm');
const contactStatus = document.getElementById('contactStatus');
const contactSubmitBtn = document.getElementById('contactSubmitBtn');

if (contactForm) {
  contactForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    contactStatus.className = 'status-banner';
    contactStatus.textContent = '';
    contactSubmitBtn.disabled = true;
    contactSubmitBtn.textContent = 'Transmitting...';

    const payload = {
      full_name: document.getElementById('contactName').value,
      email: document.getElementById('contactEmail').value,
      subject: document.getElementById('contactSubject').value,
      message: document.getElementById('contactMessage').value
    };

    try {
      const res = await fetch('/api/contact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });
      const json = await res.json();
      if (!json.success) throw new Error(json.error);

      contactStatus.className = 'status-banner success';
      contactStatus.textContent = json.message;
      contactForm.reset();
    } catch (err) {
      contactStatus.className = 'status-banner error';
      contactStatus.textContent = err.message;
    } finally {
      contactSubmitBtn.disabled = false;
      contactSubmitBtn.textContent = 'Dispatch Inquiry';
    }
  });
}

// Initial Boot
loadProjects();
loadTools();
