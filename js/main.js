'use strict';
const $ = (s, r = document) => r.querySelector(s);
const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

/* ---------- Mobile menu ---------- */
const menuBtn = $('#menu-btn'), menu = $('#mobile-menu');
menuBtn.addEventListener('click', () => {
  const open = menu.classList.toggle('hidden') === false;
  menuBtn.setAttribute('aria-expanded', open);
});
menu.querySelectorAll('a').forEach(a => a.addEventListener('click', () => { menu.classList.add('hidden'); menuBtn.setAttribute('aria-expanded', 'false'); }));

/* ---------- Accessible tabs (click + arrow keys) ---------- */
function makeTabs(list, onSelect) {
  const tabs = [...list.querySelectorAll('[role=tab]')];
  if (!tabs.length) return;
  const select = (tab, focus) => {
    tabs.forEach(t => { const on = t === tab; t.setAttribute('aria-selected', on); t.tabIndex = on ? 0 : -1; });
    onSelect(tab.dataset.key);
    if (focus) tab.focus();
  };
  tabs.forEach((t, i) => {
    t.addEventListener('click', () => select(t, false));
    t.addEventListener('keydown', e => {
      const n = tabs.length;
      if (e.key === 'ArrowRight') select(tabs[(i + 1) % n], true);
      if (e.key === 'ArrowLeft') select(tabs[(i - 1 + n) % n], true);
      if (e.key === 'Home') select(tabs[0], true);
      if (e.key === 'End') select(tabs[n - 1], true);
    });
  });
  select(tabs[0], false);
}
const tabButtons = (items, label) => `<div role="tablist" aria-label="${esc(label)}" class="flex flex-wrap justify-center gap-3">` +
  items.map(i => `<button role="tab" class="tab-btn" data-key="${esc(i.key)}">${esc(i.label)}</button>`).join('') + '</div>';

const keepTab = root => { // keep the selected tab when data refreshes
  const t = root.querySelector('[role=tab][aria-selected=true]'), k = t && t.dataset.key;
  queueMicrotask(() => { const x = k && root.querySelector('[role=tab][data-key="' + k + '"]'); if (x) x.click(); });
};

const ORG = { name: 'Mind Ignite', url: 'https://khanriyazi.in/' }; // CHANGE: your organization name and website (used in the metadata code)
const cover = (m, i, cls, alt) => m.image
  ? `<img class="${cls}" src="${esc(m.image)}" alt="${esc(alt || '')}" loading="lazy">`
  : `<div class="${cls} mod-ph" aria-hidden="true"><span>${String(i + 1).padStart(2, '0')}</span></div>`;
const courseLd = m => ({
  '@context': 'https://schema.org', '@type': 'Course', name: m.title, description: m.summary, educationalLevel: m.level,
  image: m.image || undefined, url: m.liveUrl || undefined, teaches: m.outcomes, coursePrerequisites: m.prerequisites,
  audience: { '@type': 'EducationalAudience', educationalRole: m.audience.join(', ') },
  provider: { '@type': 'Organization', name: ORG.name, sameAs: ORG.url }
});
const moduleCards = mods => '<div role="tablist" aria-label="Training modules" class="text-left" style="display:grid;grid-template-columns:repeat(auto-fit,minmax(240px,1fr));gap:16px">' +
  mods.map((m, i) => `<button role="tab" class="mod-card" data-key="${esc(m.id)}">${cover(m, i, 'mod-thumb', '')}<div class="mod-text"><small>Module ${String(i + 1).padStart(2, '0')} &middot; ${esc(m.level)}</small><b>${esc(m.title)}</b><span>${esc(m.subject)}</span></div></button>`).join('') + '</div>';

/* ---------- Modules (from your Google Sheet: image, metadata, live buttons) ---------- */
function renderModules(mods) {
  const root = $('#modules-ui'); keepTab(root);
  root.innerHTML = moduleCards(mods) + '<div id="module-panel" role="tabpanel" class="mt-8 rounded-2xl bg-soft p-6 text-left md:p-10" tabindex="0"></div>';
  const panel = $('#module-panel');
  makeTabs($('[role=tablist]', root), id => {
    const idx = mods.findIndex(x => x.id === id), m = mods[idx];
    const tools = m.tools.length
      ? m.tools.map(t => `<a class="live-btn" href="${esc(t.url)}" target="_blank" rel="noopener"><i class="live-dot" aria-hidden="true"></i>${esc(t.name)} <span aria-hidden="true">&#8599;</span></a>`).join('')
      : '<p class="text-sm text-[#2B3560]">No live tools for this module yet.</p>';
    panel.innerHTML = `
      <div class="mod-detail">
        ${cover(m, idx, 'mod-banner', m.title + ' cover image')}
        <div>
          <p class="text-xs font-semibold text-navy">${esc(m.subject)}</p>
          <h3 class="mb-2 mt-1 text-2xl font-semibold">${esc(m.title)}</h3>
          <p class="mb-5 leading-relaxed text-[#2B3560]">${esc(m.summary)}</p>
          <dl class="meta">
            <div><dt>Level</dt><dd>${esc(m.level)}</dd></div>
            <div><dt>Audience</dt><dd>${esc(m.audience.join(', '))}</dd></div>
            <div><dt>Duration</dt><dd>${esc(m.duration)}</dd></div>
            <div><dt>Format</dt><dd>${esc(m.format)}</dd></div>
            <div><dt>Prerequisites</dt><dd>${esc(m.prerequisites)}</dd></div>
          </dl>
        </div>
      </div>
      <div class="mt-8 grid gap-8 md:grid-cols-2">
        <div><h4 class="mb-2 font-semibold">You will be able to</h4><ul class="list-disc space-y-1.5 pl-5 text-sm text-[#2B3560]">${m.outcomes.map(o => `<li>${esc(o)}</li>`).join('')}</ul></div>
        <div><h4 class="mb-3 font-semibold">Live tools</h4><div class="flex flex-wrap gap-3">${tools}</div></div>
      </div>
      <div class="mt-8 flex flex-wrap gap-3">
        <button data-enroll="${esc(m.title)}" class="rounded-full bg-accent px-6 py-3 font-semibold text-ink hover:brightness-95">Enroll Now</button>
        ${m.liveUrl ? `<a href="${esc(m.liveUrl)}" target="_blank" rel="noopener" class="rounded-full border-2 border-navy px-6 py-3 font-semibold text-navy hover:bg-white/50">Open live page</a>` : ''}
      </div>
      <details class="code-box"><summary>Metadata code (JSON-LD)</summary>
        <div class="relative"><button type="button" data-copy class="absolute right-3 top-3 rounded-full bg-white px-3 py-1 text-xs font-semibold text-ink">Copy code</button>
        <pre tabindex="0"><code>${esc(JSON.stringify(courseLd(m), null, 2))}</code></pre></div></details>`;
    panel.setAttribute('aria-label', m.title);
    const code = panel.querySelector('pre code'), copy = panel.querySelector('[data-copy]');
    copy.onclick = () => navigator.clipboard.writeText(code.textContent)
      .then(() => { copy.textContent = 'Copied'; setTimeout(() => { copy.textContent = 'Copy code'; }, 1500); })
      .catch(() => { copy.textContent = 'Select and copy'; });
  });
  // the same metadata, for search engines
  document.querySelectorAll('script[data-mi-ld]').forEach(x => x.remove());
  const s = document.createElement('script'); s.type = 'application/ld+json'; s.dataset.miLd = '1';
  s.textContent = JSON.stringify(mods.map(courseLd)); document.head.appendChild(s);
}

/* ---------- Pictures: use your image link, or a built-in illustration when there is none ---------- */
const ICONS = {
  students: '<path d="M2 9l10-5 10 5-10 5z"/><path d="M6 11.5V16c0 1.5 3 3 6 3s6-1.5 6-3v-4.5"/><path d="M22 9v6"/>',
  teachers: '<rect x="3" y="4" width="18" height="12" rx="1.5"/><path d="M8 20l4-4 4 4M7 9h6M7 12h4"/>',
  schools: '<path d="M3 21h18M5 21V9l7-5 7 5v12"/><path d="M9 21v-6h6v6M9 11h.01M15 11h.01"/>',
  principals: '<circle cx="12" cy="8" r="4"/><path d="M4 21c0-4 4-6 8-6s8 2 8 6"/><path d="M10 15l2 3 2-3"/>',
  chairman: '<rect x="3" y="7" width="18" height="13" rx="2"/><path d="M9 7V5a2 2 0 012-2h2a2 2 0 012 2v2M3 13h18"/>',
  vc: '<path d="M3 10l9-6 9 6M5 10v8M9 10v8M15 10v8M19 10v8M3 21h18"/>',
  person: '<circle cx="12" cy="8" r="4"/><path d="M4 21c0-4 4-6 8-6s8 2 8 6"/>',
  other: '<path d="M12 3l2 6 6 2-6 2-2 6-2-6-6-2 6-2z"/>'
};
const artSvg = key => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${ICONS[key] || ICONS.other}</svg>`;

// CHANGE: outcome cards shown when your Sheet cannot be reached. Normal text and images come from the Outcomes tab of your Google Sheet.
const OUTCOMES_DEFAULT = [
  { key: 'students', audience: 'Students', label: 'What they achieve', text: 'Turn a question into a tested, working project and explain it clearly.', image: './images/Students.jpg' },
  { key: 'teachers', audience: 'Teachers', label: 'What they receive', text: 'Run STEM, data and AI classes with ready lesson plans and rubrics.', image: './images/Teachers.jpg' },
  { key: 'schools', audience: 'Schools', label: 'What they offer', text: 'Offer a structured innovation pathway with visible student work.', image: './images/team.jpg' }
];
// CHANGE: trainer cards shown when your Sheet cannot be reached. Normal names, subjects and photos come from the Trainers tab of your Google Sheet.
const TRAINERS_DEFAULT = [
  { name: 'Rizwan Ali', subject: 'STEM Trainer, Data Analyst', bio: '', image: './images/meTrainer.png', fit: 'cover' },
  { name: '[Mentor name]', subject: '[Subject]', bio: '', image: './images/robot1.jpg', fit: 'cover' },
  { name: '[Mentor name]', subject: '[Subject]', bio: '', image: '', fit: 'cover' },
  { name: '[Mentor name]', subject: '[Subject]', bio: '', image: '', fit: 'cover' }
];
function renderTrainers(list) {
  $('#trainers-ui').innerHTML = list.map(t => `<article class="trainer-card">
    <div class="trainer-media">${t.image
      ? `<img src="${esc(t.image)}" alt="${esc(t.name + ', ' + t.subject)}" loading="lazy" style="object-fit:${t.fit === 'contain' ? 'contain' : 'cover'}">`
      : `<div class="art trainer-art">${artSvg('person')}<span>Photo</span></div>`}</div>
    <h3>${esc(t.name)}</h3><p>${esc(t.subject)}</p>${t.bio ? `<p class="trainer-bio">${esc(t.bio)}</p>` : ''}</article>`).join('');
}
function loadTrainers() {
  (API ? post('getTrainers').then(j => j.trainers) : Promise.resolve(TRAINERS_DEFAULT))
    .then(list => { if (!list || !list.length) throw new Error('No published trainers. Run setup() or tick "published" in the Trainers sheet.'); return list; })
    .catch(err => { warn('Trainers: ' + err.message); return $('#trainers-ui').children.length ? null : TRAINERS_DEFAULT; })
    .then(list => { if (list) renderTrainers(list); });
}

function renderOutcomes(list) {
  $('#outcomes-ui').innerHTML = list.map(o => `<article class="out-card">
    <div class="out-media">${o.image ? `<img src="${esc(o.image)}" alt="${esc(o.audience + ': ' + o.label)}" loading="lazy">` : `<div class="art">${artSvg(o.key)}</div>`}</div>
    <div class="out-body"><small>${esc(o.label)}</small><h3>${esc(o.audience)}</h3><p>${esc(o.text)}</p></div></article>`).join('');
}
function loadOutcomes() {
  (API ? post('getOutcomes').then(j => j.outcomes) : Promise.resolve(OUTCOMES_DEFAULT))
    .then(list => { if (!list || !list.length) throw new Error('No published outcomes. Run setup() or tick "published" in the Outcomes sheet.'); return list; })
    .catch(err => { warn('Outcomes: ' + err.message); return $('#outcomes-ui').children.length ? null : OUTCOMES_DEFAULT; })
    .then(list => { if (list) renderOutcomes(list); });
}

const avatar = i => i.photo
  ? `<img class="h-12 w-12 flex-none rounded-full object-cover" src="${esc(i.photo)}" alt="${esc(i.name)}" loading="lazy">`
  : `<span class="grid h-12 w-12 flex-none place-items-center rounded-full bg-brand font-semibold text-white" aria-hidden="true">${esc((i.name || '?').trim().charAt(0).toUpperCase())}</span>`;

/* ---------- Testimonials (data/testimonials.json) ---------- */
function renderTestimonials(data) {
  const groups = data.groups, root = $('#testimonials-ui'); keepTab(root);
  root.innerHTML = tabButtons(groups, 'Testimonials by role') +
    '<div id="t-panel" role="tabpanel" class="mt-8" tabindex="0"></div>';
  const panel = $('#t-panel');
  makeTabs($('[role=tablist]', root), key => {
    const g = groups.find(x => x.key === key);
    const items = g.items.filter(i => i.consent === true);
    panel.innerHTML = `<p class="mb-5 text-sm text-[#DDE4FA]">${esc(g.label)} &middot; ${esc(g.level)}</p>` + (items.length
      ? `<div class="grid gap-6 text-left md:grid-cols-3">${items.map(i => `
          <figure class="flex flex-col rounded-xl border-2 border-dashed border-white bg-pale p-6 text-ink">
            <div class="text-4xl font-bold leading-none text-accent" aria-hidden="true">&ldquo;</div>
            <blockquote class="my-3 flex-1 text-sm leading-relaxed text-[#2B3560]">${esc(i.quote)}</blockquote>
            <figcaption class="flex items-center gap-3 text-sm">${avatar(i)}<span><b>${esc(i.name)}</b><br><span class="text-muted">${esc(i.role)}, ${esc(i.institution)}</span></span></figcaption>
          </figure>`).join('')}</div>`
      : `<div class="mx-auto max-w-xl rounded-xl border-2 border-dashed border-white bg-pale p-8 text-ink"><div class="art art-circle">${artSvg(g.key)}</div>
           <p class="font-semibold">No ${esc(g.label.toLowerCase())} testimonial has been published yet.</p>
           <p class="mt-2 text-sm text-[#2B3560]">If you have taken part in a session, we would value hearing from you.</p>
           <button data-enroll="Testimonial: ${esc(g.label)}" class="mt-5 rounded-full bg-accent px-6 py-2.5 text-sm font-semibold">Share your experience</button>
         </div>`);
  });
}

/* ---------- Load data ---------- */
const fail = (id, what) => { $(id).innerHTML = `<p class="rounded-lg bg-white/80 p-4 text-sm text-ink">${what} could not load. Open this page from GitHub Pages or a local server (for example <code>npx serve</code>), not by double-clicking the file.</p>`; };
const API = (window.MI && window.MI.API_URL) || '';
const post = action => fetch(API, { method: 'POST', headers: { 'Content-Type': 'text/plain;charset=utf-8' }, body: JSON.stringify({ action }) })
  .then(r => r.json()).then(j => { if (!j.ok) throw new Error(j.error); return j; });
// Data comes from your Google Sheets through Apps Script. Local JSON files are only a fallback when API_URL is empty.
const load = (action, file) => API ? post(action) : fetch(file).then(r => r.json());
const empty = id => !$(id).querySelector('[role=tab]');

const TESTI_DEFAULT = {
  groups: [['students', 'Students', 'School to university'], ['teachers', 'Teachers', 'School to university'], ['principals', 'Principals', 'School'],
  ['chairman', 'Chairman', 'School and college'], ['vc', 'Vice Chancellor', 'University']].map(([key, label, level]) => ({ key, label, level, items: [] }))
};
const warn = why => { console.warn('[Mind Ignite] ' + why); if (/debug/.test(location.search)) $('#modules-notice').textContent = why; }; // add ?debug=1 to the page URL to see why

function loadModules() {
  load('getModules', 'data/modules.json')
    .then(j => {
      const mods = j.modules || j;
      if (!Array.isArray(mods) || !mods.length) throw new Error('No published modules found. Run setup() in Apps Script or tick "published" in the Modules sheet.');
      return mods;
    })
    .catch(err => { warn('Using built-in modules. Reason: ' + err.message); return window.MI_MODULES ? null : (window.MI_DEFAULT_MODULES || []); })
    .then(mods => {
      if (!mods) return; // keep what is already on screen
      if (!mods.length) return fail('#modules-ui', 'Module details');
      window.MI_MODULES = mods.map(x => x.title); renderModules(mods);
    });
}
function loadAll() {
  loadModules();
  loadOutcomes();
  loadTrainers();
  load('getTestimonials', 'data/testimonials.json').then(j => renderTestimonials(j.groups && j.groups.length ? j : TESTI_DEFAULT))
    .catch(err => { warn('Testimonials: ' + err.message); if (empty('#testimonials-ui')) renderTestimonials(TESTI_DEFAULT); });
  if (API) load('getSettings').then(j => {
    const f = j.settings && j.settings.formUrl, a = document.getElementById('reg-link');
    if (f && a && !(window.MI && window.MI.FORM_URL)) { a.href = f; a.textContent = 'Register with Google Form'; }
  }).catch(() => { });
}
loadAll();

/* ---------- Auto-sync: poll a version number that changes whenever the Sheet changes ---------- */
let ver = null;
async function poll() {
  if (!API || document.hidden) return;
  try {
    const j = await post('getVersion');
    if (ver !== null && j.version !== ver) { loadAll(); if (window.MIAuth) window.MIAuth.sync(); }
    ver = j.version;
  } catch (e) { /* offline or quota: try again next time */ }
}
poll();
setInterval(poll, Math.max(30, Number(window.MI && window.MI.SYNC_SECONDS) || 60) * 1000);
document.addEventListener('visibilitychange', poll);

/* Enroll, login and account logic live in js/auth.js */
$('#year').textContent = new Date().getFullYear();
