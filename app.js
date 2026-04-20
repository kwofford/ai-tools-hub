// ============================================================
// app.js — AI Tools Hub
//
// Loads tools.json and renders an editorial list.
// Clicking a row navigates to a full-page detail view.
// Filters reduce the list in place.
// ============================================================

const STATUS_LABELS = {
  'available':   'Available',
  'pilot':       'In Pilot',
  'unavailable': 'Not yet available'
};

const CATEGORY_LABELS = {
  'research':     'Research',
  'writing':      'Writing',
  'coding':       'Coding',
  'facilitation': 'Facilitation',
  'data':         'Data',
  'productivity': 'Productivity'
};

const ROLE_ORDER = [
  'UX/UI designer',
  'UX researcher',
  'Service designer',
  'UX strategist'
];

// ── State ────────────────────────────────────────────────────

let allTools = [];
let activeCategory = null;
let activeRole = null;


// ── Load and initialize ──────────────────────────────────────

// Note: fetch() requires an HTTP server (not file://).
// Run: npx serve . — then open http://localhost:3000

fetch('tools.json')
  .then(r => {
    if (!r.ok) throw new Error(`HTTP ${r.status}`);
    return r.json();
  })
  .then(data => {
    allTools = data;
    buildFilters();
    renderList();
  })
  .catch(err => {
    document.getElementById('tools-list').innerHTML = `
      <div class="error-message">
        <strong>Could not load tools.json.</strong>
        <p>If you're opening this file directly, serve it over HTTP instead:</p>
        <code>npx serve .</code>
        <p style="margin-top:8px">Then open <a href="http://localhost:3000">http://localhost:3000</a></p>
      </div>
    `;
    console.error(err);
  });


// ── Filters ──────────────────────────────────────────────────

function buildFilters() {
  // Category filter row
  const catRow = document.getElementById('category-filters');
  catRow.innerHTML = '';

  const label = el => {
    const s = document.createElement('span');
    s.className = 'filter-row-label';
    s.textContent = el;
    return s;
  };

  catRow.appendChild(label('Category'));

  // "All" button
  catRow.appendChild(makeFilterBtn('All', true, () => {
    activeCategory = null;
    syncFilter('category-filters', null);
    renderList();
  }, 'all-cat'));

  const categories = [...new Set(allTools.map(t => t.category))];
  categories.forEach(cat => {
    catRow.appendChild(makeSep());
    const btn = makeFilterBtn(CATEGORY_LABELS[cat] || cat, false, () => {
      activeCategory = (activeCategory === cat) ? null : cat;
      syncFilter('category-filters', activeCategory);
      renderList();
    }, cat);
    catRow.appendChild(btn);
  });

  // Role filter row
  const roleRow = document.getElementById('role-filters');
  roleRow.innerHTML = '';
  roleRow.appendChild(label('Role'));

  roleRow.appendChild(makeFilterBtn('All', true, () => {
    activeRole = null;
    syncFilter('role-filters', null);
    renderList();
  }, 'all-role'));

  const rolesInData = [...new Set(allTools.flatMap(t => t.roles))];
  const roles = ROLE_ORDER.filter(r => rolesInData.includes(r));
  roles.forEach(role => {
    roleRow.appendChild(makeSep());
    const btn = makeFilterBtn(role, false, () => {
      activeRole = (activeRole === role) ? null : role;
      syncFilter('role-filters', activeRole);
      renderList();
    }, role);
    roleRow.appendChild(btn);
  });
}

function makeFilterBtn(label, isActive, onClick, value) {
  const btn = document.createElement('button');
  btn.className = 'filter-btn' + (isActive ? ' active' : '');
  btn.textContent = label;
  btn.dataset.value = value;
  btn.addEventListener('click', onClick);
  return btn;
}

function makeSep() {
  const s = document.createElement('span');
  s.className = 'filter-sep';
  s.textContent = '·';
  return s;
}

// After a filter click, update which button has the active class.
// When value is null, "All" becomes active.
function syncFilter(rowId, activeValue) {
  const row = document.getElementById(rowId);
  row.querySelectorAll('.filter-btn').forEach(btn => {
    const isAll = btn.dataset.value === 'all-cat' || btn.dataset.value === 'all-role';
    btn.classList.toggle('active', activeValue === null ? isAll : btn.dataset.value === activeValue);
  });
}


// ── List view ────────────────────────────────────────────────

function renderList() {
  const filtered = allTools.filter(tool => {
    const matchCat  = !activeCategory || tool.category === activeCategory;
    const matchRole = !activeRole     || tool.roles.includes(activeRole);
    return matchCat && matchRole;
  });

  // Update count in header
  const countEl = document.getElementById('tool-count');
  if (activeCategory || activeRole) {
    countEl.textContent = `${filtered.length} of ${allTools.length} tools`;
  } else {
    countEl.textContent = `${allTools.length} tools`;
  }

  const list = document.getElementById('tools-list');
  list.innerHTML = '';

  if (filtered.length === 0) {
    list.innerHTML = `
      <div class="empty-state">
        <p>No tools match those filters.</p>
        <p>Try removing one of the active filters.</p>
      </div>
    `;
    return;
  }

  filtered.forEach((tool, i) => {
    list.appendChild(buildRow(tool, i + 1));
  });
}

function buildRow(tool, index) {
  const row = document.createElement('div');
  row.className = 'tool-row';
  row.setAttribute('role', 'listitem');
  row.setAttribute('tabindex', '0');
  row.setAttribute('aria-label', `${tool.name} — ${tool.tagline}`);

  const num = String(index).padStart(2, '0');
  const statusLabel = STATUS_LABELS[tool.status] || tool.status;
  const catLabel = CATEGORY_LABELS[tool.category] || tool.category;

  row.innerHTML = `
    <div class="tool-row-index">${num}</div>
    <div class="tool-row-main">
      <div class="tool-row-name">${tool.name}</div>
      <div class="tool-row-vendor">${tool.vendor}</div>
      <p class="tool-row-tagline">${tool.tagline}</p>
    </div>
    <div class="tool-row-meta">
      <span class="cat-label cat-${tool.category}">${catLabel}</span>
      <span class="status-label">
        <span class="status-dot dot-${tool.status}"></span>
        ${statusLabel}
      </span>
    </div>
  `;

  row.addEventListener('click', () => showDetail(tool));
  row.addEventListener('keydown', e => {
    if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); showDetail(tool); }
  });

  return row;
}


// ── Detail view ──────────────────────────────────────────────

function showDetail(tool) {
  // Swap views
  document.getElementById('list-view').hidden = true;
  document.getElementById('detail-view').hidden = false;

  // Scroll to top
  window.scrollTo(0, 0);

  // Populate content
  document.getElementById('detail-content').innerHTML = buildDetailHTML(tool);

  // Focus the back button for keyboard nav
  document.getElementById('back-btn').focus();
}

function showList() {
  document.getElementById('detail-view').hidden = true;
  document.getElementById('list-view').hidden = false;
  window.scrollTo(0, 0);
}

// Wire up back button (always present in DOM)
document.getElementById('back-btn').addEventListener('click', showList);

// Back/forward browser navigation
window.addEventListener('popstate', showList);


function buildDetailHTML(tool) {
  const statusLabel = STATUS_LABELS[tool.status] || tool.status;
  const catLabel    = CATEGORY_LABELS[tool.category] || tool.category;

  const bestForItems = tool.bestFor
    .map(item => `<li>${item}</li>`)
    .join('');

  const roleTags = tool.roles
    .map(role => `<span class="role-tag">${role}</span>`)
    .join('');

  const useCasesSection = tool.useCases && tool.useCases.length > 0
    ? `<div class="detail-section">
         <div class="detail-section-title">Use cases</div>
         <ul class="detail-list">${tool.useCases.map(u => `<li>${u}</li>`).join('')}</ul>
       </div>`
    : '';

  const resourcesSection = tool.resources && tool.resources.length > 0
    ? `<div class="detail-section">
         <div class="detail-section-title">Resources</div>
         <div class="resources-list">
           ${tool.resources.map(r => `<a class="resource-link" href="${r.url}" target="_blank" rel="noopener">${r.label}</a>`).join('')}
         </div>
       </div>`
    : '';

  return `
    <div class="detail-eyebrow">
      <span class="detail-cat-label cat-label cat-${tool.category}">${catLabel}</span>
      <span class="detail-status">
        <span class="status-dot dot-${tool.status}"></span>
        ${statusLabel}
      </span>
    </div>

    <h1 class="detail-tool-name">${tool.name}</h1>
    <p class="detail-vendor">${tool.vendor}</p>
    <p class="detail-tagline">${tool.tagline}</p>

    <div class="detail-section">
      <div class="detail-section-title">About</div>
      <p class="detail-description">${tool.description}</p>
    </div>

    <div class="detail-section">
      <div class="detail-section-title">Best for</div>
      <ul class="detail-list">${bestForItems}</ul>
    </div>

    <div class="detail-section detail-getting-started">
      <div class="detail-section-title">Getting started</div>
      <p>${tool.gettingStarted}</p>
    </div>

    <div class="detail-section">
      <div class="detail-section-title">Relevant roles</div>
      <div class="role-tags">${roleTags}</div>
    </div>

    ${useCasesSection}
    ${resourcesSection}

    <p class="detail-updated">Last updated ${tool.lastUpdated}</p>
  `;
}
