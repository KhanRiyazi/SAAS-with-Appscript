'use strict';
(() => {
  const C = window.MI || {};
  const $ = s => document.querySelector(s);
  const isMod = m => (window.MI_MODULES || []).includes(m);
  const dlg = $('#login-dialog'), msg = $('#login-msg');
  let idToken = sessionStorage.getItem('mi_token'), pending = null, ready = false, isAdminUser = false;

  async function api(action, data = {}) {
    if (!C.API_URL) throw new Error('Set API_URL in js/config.js.');
    const r = await fetch(C.API_URL, { method: 'POST', headers: { 'Content-Type': 'text/plain;charset=utf-8' }, body: JSON.stringify({ action, idToken, ...data }) });
    const j = await r.json();
    if (!j.ok) throw new Error(j.error);
    return j;
  }
  const li = (ul, text) => { const x = document.createElement('li'); x.textContent = text; ul.appendChild(x); return x; };

  function render(d) {
    $('#account').classList.remove('hidden');
    $('#acc-name').textContent = d.user.name;
    $('#acc-meta').textContent = `${d.user.role.replace('_', ' ')} \u00b7 ${d.user.institution} \u00b7 ${d.user.email}`;
    const enr = $('#acc-enr'), res = $('#acc-res');
    enr.replaceChildren(); res.replaceChildren();
    d.enrollments.length ? d.enrollments.forEach(m => li(enr, m)) : li(enr, 'No modules yet. Choose one in Training modules.');
    d.results.length ? d.results.forEach(r => li(res, `${r.module}: ${r.score}. ${r.feedback}`)) : li(res, 'Results will appear after your trainer reviews your work.');
    $('#admin').classList.toggle('hidden', !d.isAdmin); isAdminUser = !!d.isAdmin;
    if (d.isAdmin) loadPending();
    $('#login-btn').textContent = 'My account';
    document.dispatchEvent(new CustomEvent('mi:session', { detail: d }));
  }
  async function loadPending() {
    const ul = $('#adm-list'); ul.replaceChildren();
    const { users } = await api('listUsers');
    if (!users.length) return li(ul, 'No pending registrations.');
    users.forEach(u => {
      const row = li(ul, `${u.name} (${u.role}, ${u.institution}) `);
      const b = document.createElement('button');
      b.textContent = 'Approve'; b.className = 'ml-2 rounded-full bg-accent px-3 py-1 text-xs font-semibold text-ink';
      b.onclick = async () => { b.disabled = true; try { await api('setStatus', { email: u.email, status: 'active' }); row.remove(); } catch (e) { b.disabled = false; $('#acc-msg').textContent = e.message; } };
      row.appendChild(b);
    });
  }
  async function enroll(m) {
    try { await api('enroll', { module: m }); await refresh(); $('#acc-msg').textContent = `Enrolled in ${m}.`; $('#account').scrollIntoView(); }
    catch (e) { $('#acc-msg').textContent = e.message; }
  }
  async function refresh() { render(await api('login')); }
  function signOut() {
    idToken = null; isAdminUser = false; sessionStorage.removeItem('mi_token');
    if (window.google) google.accounts.id.disableAutoSelect();
    $('#account').classList.add('hidden'); $('#login-btn').textContent = 'Login / Register';
    document.dispatchEvent(new CustomEvent('mi:signout'));
  }
  async function onCredential(resp) {
    idToken = resp.credential; sessionStorage.setItem('mi_token', idToken);
    try { await refresh(); dlg.close(); if (pending) { const m = pending; pending = null; await enroll(m); } }
    catch (e) { msg.textContent = e.message; signOut(); }
  }
  function initGoogle() {
    if (ready || !window.google || !C.CLIENT_ID) { if (!C.CLIENT_ID) msg.textContent = 'Set CLIENT_ID in js/config.js.'; return; }
    google.accounts.id.initialize({ client_id: C.CLIENT_ID, callback: onCredential });
    google.accounts.id.renderButton($('#g-btn'), { theme: 'outline', size: 'large', shape: 'pill', text: 'signin_with' });
    ready = true;
  }
  function request(mod) {
    if (idToken && !$('#account').classList.contains('hidden')) { isMod(mod) ? enroll(mod) : $('#account').scrollIntoView(); return; }
    pending = isMod(mod) ? mod : null;
    msg.textContent = pending ? `Sign in to enroll in ${mod}.` : '';
    dlg.showModal(); initGoogle();
  }

  const reg = $('#reg-link');
  if (C.FORM_URL) reg.href = C.FORM_URL; else { reg.removeAttribute('href'); reg.textContent = 'Registration form link not set'; }
  $('#login-close').addEventListener('click', () => dlg.close());
  dlg.addEventListener('click', e => { if (e.target === dlg) dlg.close(); });
  $('#logout-btn').addEventListener('click', signOut);
  document.addEventListener('click', e => { const b = e.target.closest('[data-enroll]'); if (b) request(b.dataset.enroll); });
  if (idToken) refresh().catch(signOut); // restore session if token is still valid
  window.MIAuth = { api, request, signedIn: () => !!idToken && !$('#account').classList.contains('hidden'), isAdmin: () => isAdminUser, sync: () => (idToken ? refresh().catch(() => {}) : null) };
})();
