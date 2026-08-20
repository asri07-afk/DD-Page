let vorstandKey = localStorage.getItem('vorstandKey') || '';

async function api(method, resource, body) {
  const res = await fetch(`/api/${resource}`, {
    method,
    headers: { 'Content-Type': 'application/json', 'x-vorstand-key': vorstandKey },
    body: body ? JSON.stringify(body) : undefined
  });
  if (res.status === 401) {
    logout();
    throw new Error('Nicht autorisiert');
  }
  if (res.status === 204) return null;
  return res.json();
}

// ---------- Login ----------
async function login() {
  const key = document.getElementById('login-key').value;
  const res = await fetch('/api/login', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ key })
  });
  if (res.ok) {
    vorstandKey = key;
    localStorage.setItem('vorstandKey', key);
    showApp();
  } else {
    document.getElementById('login-error').textContent = 'Falsches Passwort.';
  }
}
function logout() {
  localStorage.removeItem('vorstandKey');
  vorstandKey = '';
  document.getElementById('app').classList.add('hidden');
  document.getElementById('login-screen').classList.remove('hidden');
}
async function showApp() {
  document.getElementById('login-screen').classList.add('hidden');
  document.getElementById('app').classList.remove('hidden');
  await Promise.all([loadChecklist(), loadMitglieder(), loadFinanzen(), loadAufgaben(), loadSocial()]);
}

// Beim Start: falls schon ein gespeicherter Key existiert, direkt versuchen einzuloggen
(async function init() {
  if (vorstandKey) {
    try {
      await api('GET', 'checkliste');
      showApp();
    } catch (e) {
      logout();
    }
  }
})();

function fmtEuro(n) {
  return n.toLocaleString('de-DE', { minimumFractionDigits: 2, maximumFractionDigits: 2 }) + ' €';
}
function statusBadge(status) {
  const map = { offen: 'Offen', arbeit: 'In Arbeit', fertig: 'Fertig' };
  return `<span class="status-badge status-${status}">${map[status] || status}</span>`;
}

// ---------- Checkliste ----------
async function loadChecklist() {
  const items = await api('GET', 'checkliste');
  renderChecklist(items);
}
function renderChecklist(items) {
  const wrap = document.getElementById('checklist-list');
  wrap.innerHTML = items.length ? items.map(item => `
    <div class="checklist-item ${item.done ? 'done' : ''}">
      <input type="checkbox" id="chk-${item.id}" ${item.done ? 'checked' : ''} onchange="toggleChecklist('${item.id}', this.checked)">
      <label for="chk-${item.id}">${item.text}</label>
    </div>
  `).join('') : '<div class="empty">Noch keine Schritte.</div>';
  const done = items.filter(i => i.done).length;
  document.getElementById('checklist-progress').textContent = `${done} / ${items.length} erledigt`;
}
async function toggleChecklist(id, done) {
  await api('PATCH', `checkliste/${id}`, { done });
  loadChecklist();
}
async function addChecklistItem() {
  const input = document.getElementById('checklist-input');
  const val = input.value.trim();
  if (!val) return;
  input.value = '';
  await api('POST', 'checkliste', { text: val, done: false });
  loadChecklist();
}

// ---------- Mitglieder ----------
async function loadMitglieder() {
  const items = await api('GET', 'mitglieder');
  document.getElementById('mitglieder-count').textContent = `${items.length} Mitglieder`;
  document.getElementById('mitglieder-list').innerHTML = items.length ? items.map(m => `
    <tr>
      <td>${m.name}</td><td>${m.rolle || '—'}</td><td>${m.email || '—'}</td><td>${m.datum || '—'}</td>
      <td><button class="del" onclick="deleteItem('mitglieder','${m.id}', loadMitglieder)">Entfernen</button></td>
    </tr>`).join('') : '<tr><td colspan="5" class="empty">Noch keine Mitglieder.</td></tr>';
}
async function addMitglied() {
  const name = document.getElementById('m-name').value.trim();
  if (!name) return;
  await api('POST', 'mitglieder', {
    name,
    rolle: document.getElementById('m-rolle').value.trim(),
    email: document.getElementById('m-email').value.trim(),
    datum: document.getElementById('m-datum').value
  });
  ['m-name', 'm-rolle', 'm-email', 'm-datum'].forEach(id => document.getElementById(id).value = '');
  loadMitglieder();
}

// ---------- Finanzen ----------
async function loadFinanzen() {
  const items = await api('GET', 'finanzen');
  const saldo = items.reduce((s, f) => s + Number(f.betrag), 0);
  const saldoEl = document.getElementById('saldo-anzeige');
  saldoEl.textContent = `Saldo: ${fmtEuro(saldo)}`;
  saldoEl.className = 'progress-pill ' + (saldo >= 0 ? 'balance-good' : 'balance-bad');
  document.getElementById('finanzen-list').innerHTML = items.length ? items.map(f => `
    <tr>
      <td>${f.datum || '—'}</td><td>${f.beschreibung}</td>
      <td class="${Number(f.betrag) >= 0 ? 'balance-good' : 'balance-bad'}">${fmtEuro(Number(f.betrag))}</td>
      <td><button class="del" onclick="deleteItem('finanzen','${f.id}', loadFinanzen)">Entfernen</button></td>
    </tr>`).join('') : '<tr><td colspan="4" class="empty">Noch keine Einträge.</td></tr>';
}
async function addFinanz() {
  const beschreibung = document.getElementById('f-beschreibung').value.trim();
  const betrag = document.getElementById('f-betrag').value;
  if (!beschreibung || betrag === '') return;
  await api('POST', 'finanzen', {
    datum: document.getElementById('f-datum').value,
    beschreibung,
    betrag: Number(betrag)
  });
  ['f-datum', 'f-beschreibung', 'f-betrag'].forEach(id => document.getElementById(id).value = '');
  loadFinanzen();
}

// ---------- Aufgaben ----------
async function loadAufgaben() {
  const items = await api('GET', 'aufgaben');
  document.getElementById('aufgaben-list').innerHTML = items.length ? items.map(a => `
    <tr>
      <td>${a.aufgabe}</td><td>${a.verantwortlich || '—'}</td><td>${a.faellig || '—'}</td>
      <td>${statusBadge(a.status)}</td>
      <td><button class="del" onclick="deleteItem('aufgaben','${a.id}', loadAufgaben)">Entfernen</button></td>
    </tr>`).join('') : '<tr><td colspan="5" class="empty">Noch keine Aufgaben.</td></tr>';
}
async function addAufgabe() {
  const aufgabe = document.getElementById('a-aufgabe').value.trim();
  if (!aufgabe) return;
  await api('POST', 'aufgaben', {
    aufgabe,
    verantwortlich: document.getElementById('a-verantwortlich').value.trim(),
    faellig: document.getElementById('a-faellig').value,
    status: document.getElementById('a-status').value
  });
  ['a-aufgabe', 'a-verantwortlich', 'a-faellig'].forEach(id => document.getElementById(id).value = '');
  loadAufgaben();
}

// ---------- Social ----------
async function loadSocial() {
  const items = await api('GET', 'social');
  document.getElementById('social-list').innerHTML = items.length ? items.map(s => `
    <tr>
      <td>${s.plattform}</td><td>${s.inhalt}</td><td>${s.datum || '—'}</td>
      <td>${statusBadge(s.status)}</td>
      <td><button class="del" onclick="deleteItem('social','${s.id}', loadSocial)">Entfernen</button></td>
    </tr>`).join('') : '<tr><td colspan="5" class="empty">Noch keine geplanten Inhalte.</td></tr>';
}
async function addSocial() {
  const plattform = document.getElementById('s-plattform').value.trim();
  const inhalt = document.getElementById('s-inhalt').value.trim();
  if (!plattform || !inhalt) return;
  await api('POST', 'social', {
    plattform, inhalt,
    datum: document.getElementById('s-datum').value,
    status: document.getElementById('s-status').value
  });
  ['s-plattform', 's-inhalt', 's-datum'].forEach(id => document.getElementById(id).value = '');
  loadSocial();
}

// ---------- Generisches Löschen ----------
async function deleteItem(resource, id, reload) {
  await api('DELETE', `${resource}/${id}`);
  reload();
}

// ---------- Tabs ----------
document.querySelectorAll('.tab-btn[data-tab]').forEach(btn => {
  btn.addEventListener('click', () => {
    document.querySelectorAll('.tab-btn').forEach(b => b.classList.remove('active'));
    document.querySelectorAll('.panel').forEach(p => p.classList.remove('active'));
    btn.classList.add('active');
    document.getElementById('panel-' + btn.dataset.tab).classList.add('active');
  });
});
