'use strict';
(() => {
  const $ = s => document.querySelector(s);
  const dlg = $('#admin-dialog');
  if (!dlg) return;
  const SHEETS = ['Users', 'Enrollments', 'Results', 'Sessions', 'Modules', 'Testimonials', 'Settings', 'Notes', 'NoteProgress', 'Notes summary', 'Outcomes', 'Trainers', 'TrainerQuestions', 'Practice'];
  let token = null, sheet = 'Users', data = null, timer = null;
  const say = t => { $('#adm-msg').textContent = t; };
  const call = (action, extra = {}) => window.MIAuth.api(action, extra);

  function lock() {
    token = null; data = null; clearTimeout(timer);
    $('#adm-lock').classList.remove('hidden'); $('#adm-view').classList.add('hidden'); $('#adm-table').replaceChildren();
  }
  function draw() {
    const q = $('#adm-search').value.trim().toLowerCase(), t = $('#adm-table');
    t.replaceChildren();
    const hr = t.createTHead().insertRow();
    data.headers.forEach(h => { const th = document.createElement('th'); th.textContent = h; th.className = 'sticky top-0 bg-slate-100 px-3 py-2 font-semibold'; hr.appendChild(th); });
    const body = t.createTBody(); let n = 0;
    data.rows.forEach(r => {
      if (q && !r.join(' ').toLowerCase().includes(q)) return;
      n++; const tr = body.insertRow();
      r.forEach(v => { const td = tr.insertCell(); td.textContent = v; td.className = 'border-t px-3 py-2 align-top'; });
    });
    say(`${n} rows shown. ${data.total} total in ${sheet}.` + (data.total > data.rows.length ? ' Showing the latest 1000.' : ''));
  }
  async function load() {
    try { data = await call('adminData', { adminToken: token, sheet }); draw(); }
    catch (e) { say(e.message); if (/unlock|expired/i.test(e.message)) lock(); }
  }
  function buildTabs() {
    const box = $('#adm-tabs'); box.replaceChildren();
    SHEETS.forEach(n => {
      const b = document.createElement('button');
      b.type = 'button'; b.className = 'tab-btn'; b.textContent = n; b.setAttribute('aria-pressed', n === sheet);
      b.onclick = () => { sheet = n; box.querySelectorAll('button').forEach(x => x.setAttribute('aria-pressed', x === b)); load(); };
      box.appendChild(b);
    });
  }

  // Any button with data-db-open starts here: Google admin sign-in first, then the password.
  let waiting = false;
  const open = () => { lock(); say(''); dlg.showModal(); $('#adm-pw').focus(); };
  document.addEventListener('click', e => {
    if (!e.target.closest('[data-db-open]')) return;
    if (window.MIAuth.signedIn()) return window.MIAuth.isAdmin() ? open() : ($('#acc-msg').textContent = 'The database is for the site owner only.');
    waiting = true; window.MIAuth.request('');
  });
  document.addEventListener('mi:session', ev => {
    if (!waiting) return;
    waiting = false;
    if (ev.detail.isAdmin) { const l = document.getElementById('login-dialog'); if (l.open) l.close(); open(); }
    else $('#acc-msg').textContent = 'The database is for the site owner only.';
  });
  $('#adm-close').addEventListener('click', () => dlg.close());
  $('#adm-lockbtn').addEventListener('click', () => { call('adminLock', { adminToken: token }).catch(() => {}); lock(); say('Locked.'); });
  $('#adm-refresh').addEventListener('click', load);
  $('#adm-search').addEventListener('input', () => data && draw());
  dlg.addEventListener('close', () => { if (token) call('adminLock', { adminToken: token }).catch(() => {}); lock(); });
  $('#adm-lock').addEventListener('submit', async e => {
    e.preventDefault();
    const pw = $('#adm-pw').value; $('#adm-pw').value = '';
    try {
      const r = await call('adminUnlock', { password: pw });
      token = r.adminToken; $('#adm-sheet').href = r.sheetUrl;
      $('#adm-lock').classList.add('hidden'); $('#adm-view').classList.remove('hidden');
      timer = setTimeout(() => { lock(); say('Locked after 15 minutes. Unlock again to continue.'); }, 14.5 * 60 * 1000);
      buildTabs(); say('Loading...'); load();
    } catch (err) { say(err.message); }
  });

  // Image uploader: paste the link into the Modules "image" column or the Testimonials "photo" column
  $('#adm-img').addEventListener('change', async e => {
    const file = e.target.files[0]; if (!file) return;
    try {
      say('Uploading image...');
      const bmp = await createImageBitmap(file), k = Math.min(1, 1200 / Math.max(bmp.width, bmp.height));
      const cv = document.createElement('canvas'); cv.width = Math.round(bmp.width * k); cv.height = Math.round(bmp.height * k);
      cv.getContext('2d').drawImage(bmp, 0, 0, cv.width, cv.height);
      const r = await call('uploadImage', { mime: 'image/jpeg', data: cv.toDataURL('image/jpeg', 0.82).split(',')[1] });
      $('#adm-img-url').value = r.url; say('Image uploaded. Copy the link into your Sheet.');
    } catch (err) { say(err.message); }
    e.target.value = '';
  });
  $('#adm-img-copy').addEventListener('click', () => { const v = $('#adm-img-url').value; if (v) navigator.clipboard.writeText(v).then(() => say('Link copied.')).catch(() => say('Select the link and copy it.')); });
})();
