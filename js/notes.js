'use strict';
(() => {
  const $ = s => document.querySelector(s);
  const sec = $('#notes');
  if (!sec) return;
  let admin = false, notes = [], editId = null;
  const timers = {};
  const api = (a, d) => window.MIAuth.api(a, d);
  const say = t => { $('#notes-msg').textContent = t; };
  const el = (tag, cls, text) => { const x = document.createElement(tag); if (cls) x.className = cls; if (text != null) x.textContent = text; return x; };
  const lines = v => v.split('\n').map(x => x.trim()).filter(Boolean);

  async function load() {
    try { notes = (await api('getNotes')).notes; render(); } catch (e) { say(e.message); }
  }

  function card(n) {
    const c = el('article', 'rounded-2xl border border-slate-200 bg-[#FAFAFC] p-6');
    const head = el('div', 'mb-3 flex flex-wrap items-center gap-2');
    head.append(el('h3', 'mr-auto text-lg font-semibold', n.title), el('span', 'rounded-full bg-soft px-3 py-1 text-xs font-semibold text-navy', n.module === 'All' ? 'All sessions' : n.module));
    if (!n.published) head.append(el('span', 'rounded-full bg-peach px-3 py-1 text-xs font-semibold', 'Draft'));
    c.append(head);
    if (n.body) c.append(el('p', 'mb-4 whitespace-pre-line text-sm leading-relaxed text-muted', n.body));
    if (n.images.length) {
      const g = el('div', 'mb-4 grid grid-cols-2 gap-3');
      n.images.forEach((u, i) => {
        const a = el('a'); a.href = u; a.target = '_blank'; a.rel = 'noopener';
        const im = el('img', 'h-36 w-full rounded-lg object-cover'); im.src = u; im.loading = 'lazy'; im.alt = `${n.title}, image ${i + 1}`;
        a.append(im); g.append(a);
      });
      c.append(g);
    }
    if (n.items.length) {
      const prog = el('p', 'mb-2 text-xs font-semibold text-navy');
      const list = el('ul', 'mb-4 space-y-2');
      const upd = () => { prog.textContent = `To-do: ${n.done.length} of ${n.items.length} done`; };
      n.items.forEach((t, i) => {
        const li = el('li'), lab = el('label', 'flex cursor-pointer items-start gap-3 text-sm');
        const cb = el('input'); cb.type = 'checkbox'; cb.className = 'mt-1 h-4 w-4 accent-[#4B5EAA]'; cb.checked = n.done.includes(i);
        cb.addEventListener('change', () => {
          n.done = cb.checked ? [...new Set([...n.done, i])] : n.done.filter(x => x !== i);
          upd(); clearTimeout(timers[n.id]);
          timers[n.id] = setTimeout(() => api('saveProgress', { noteId: n.id, done: n.done }).catch(e => say(e.message)), 600);
        });
        lab.append(cb, el('span', null, t)); li.append(lab); list.append(li);
      });
      upd(); c.append(prog, list);
    }
    if (n.links.length) {
      const ul = el('ul', 'mb-2 space-y-1 text-sm');
      n.links.forEach(l => { const li = el('li'), a = el('a', 'font-medium text-navy underline', l.label); a.href = l.url; a.target = '_blank'; a.rel = 'noopener'; li.append(a); ul.append(li); });
      c.append(ul);
    }
    if (admin) { const b = el('button', 'mt-3 rounded-full border border-slate-300 px-4 py-1.5 text-xs font-medium', 'Edit'); b.type = 'button'; b.onclick = () => openEditor(n); c.append(b); }
    return c;
  }
  function render() {
    const box = $('#notes-list'); box.replaceChildren();
    if (!notes.length) box.append(el('p', 'text-sm text-muted', 'No session notes yet.'));
    notes.forEach(n => box.append(card(n)));
  }

  /* ---------- Editor (admin) ---------- */
  const dlg = $('#note-dialog'), f = $('#note-form');
  function openEditor(n) {
    editId = n ? n.id : null;
    const sel = f.module; sel.replaceChildren(new Option('All sessions', 'All'));
    (window.MI_MODULES || []).forEach(m => sel.add(new Option(m, m)));
    f.title.value = n ? n.title : ''; sel.value = n ? n.module : 'All'; f.body.value = n ? n.body : '';
    f.items.value = n ? n.items.join('\n') : ''; f.links.value = n ? n.links.map(l => `${l.label} :: ${l.url}`).join('\n') : '';
    f.images.value = n ? n.images.join('\n') : ''; f.published.checked = n ? n.published : true;
    $('#note-del').classList.toggle('hidden', !n); $('#note-msg').textContent = ''; dlg.showModal();
  }
  $('#note-new').addEventListener('click', () => openEditor(null));
  $('#note-close').addEventListener('click', () => dlg.close());
  $('#note-del').addEventListener('click', async () => {
    if (!confirm('Delete this note for everyone?')) return;
    try { await api('deleteNote', { id: editId }); dlg.close(); load(); } catch (e) { $('#note-msg').textContent = e.message; }
  });
  f.addEventListener('submit', async e => {
    e.preventDefault();
    const links = lines(f.links.value).map(l => { const p = l.split('::'); return p.length > 1 ? { label: p[0].trim(), url: p.slice(1).join('::').trim() } : { label: 'Link', url: l }; });
    try {
      await api('saveNote', { id: editId, title: f.title.value, module: f.module.value, body: f.body.value, items: lines(f.items.value), links, images: lines(f.images.value), published: f.published.checked });
      dlg.close(); load();
    } catch (err) { $('#note-msg').textContent = err.message; }
  });

  // Resize in the browser (max 1200 px, JPEG) then upload to Drive through Apps Script
  $('#note-file').addEventListener('change', async e => {
    const msg = $('#note-msg');
    for (const file of e.target.files) {
      try {
        msg.textContent = `Uploading ${file.name}...`;
        const bmp = await createImageBitmap(file), k = Math.min(1, 1200 / Math.max(bmp.width, bmp.height));
        const cv = document.createElement('canvas'); cv.width = Math.round(bmp.width * k); cv.height = Math.round(bmp.height * k);
        cv.getContext('2d').drawImage(bmp, 0, 0, cv.width, cv.height);
        const data = cv.toDataURL('image/jpeg', 0.82).split(',')[1];
        const r = await api('uploadImage', { mime: 'image/jpeg', data });
        f.images.value = (f.images.value.trim() ? f.images.value.trim() + '\n' : '') + r.url; msg.textContent = 'Image added.';
      } catch (err) { msg.textContent = err.message; }
    }
    e.target.value = '';
  });

  document.addEventListener('mi:session', ev => { admin = !!ev.detail.isAdmin; sec.classList.remove('hidden'); $('#note-new').classList.toggle('hidden', !admin); load(); });
  document.addEventListener('mi:signout', () => { sec.classList.add('hidden'); notes = []; $('#notes-list').replaceChildren(); });
})();
