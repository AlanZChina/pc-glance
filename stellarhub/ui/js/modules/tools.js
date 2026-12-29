/* EZTECH edition · Recommended software: free open-source tools from GitHub, one line each, one button.
   The list is data/tools.json (looked over every week; see 推荐软件/做清单.py). Installing goes through winget, the way
   App Hangar does it (engine/hangar.py): nothing is installed until the user presses Install on that tool. */
'use strict';
(() => {
const { $, $$, esc, ic } = SH;
const t = SH.t, ENG = 'hangar', LANG = SH.i18n.lang;
SH.icons.add({ star: '<path d="m12 3.6 2.6 5.4 5.9.8-4.3 4.1 1 5.9L12 17l-5.2 2.8 1-5.9L3.500 9.800l5.900-.8z"/>' });
const CATS = [['', 'All'], ['own', 'Free from EZTECH'], ['phone', 'Phone and files'], ['media', 'Video and pictures'], ['office', 'Documents'], ['desk', 'Desktop tools'], ['sys', 'System'], ['fun', 'Fun']];
let REAL = false, items = [], date = '', cat = '', box = null, inst = new Set(), icons = {}, scanned = false, tail = Promise.resolve();
const st = new Map();   /* id -> { s: wait | down | inst | fail, p, msg, note, job } */
const line = a => LANG === 'zh' ? a.zh : LANG === 'id' ? a.ind : t(a.en);
const stars = n => LANG === 'zh' && n < 1e4 ? String(n) : LANG === 'zh' ? (n / 1e4).toFixed(1).replace(/\.0$/, '') + ' 万' : n >= 1e3 ? (n / 1e3).toFixed(n < 1e4 ? 1 : 0) + 'k' : String(n);
const shown = () => items.filter(a => !cat || a.cat === cat);

function button(a) {
  const s = st.get(a.id);
  if (inst.has(a.id)) return `<span class="rc-ok">${ic('check')}${t('Installed')}</span>`;
  if (a.file) return `<button class="btn pri" data-file>${t('Download now')}</button>`;
  if (s && s.s === 'wait') return `<button class="btn sec" data-stop>${t('Waiting…')}</button>`;
  if (s && s.s === 'down') return `<button class="btn sec" data-stop title="${t('Cancel')}">${s.p ? SH.fmtPct(s.p * 100) : t('Downloading…')}</button>`;
  if (s && s.s === 'inst') return `<button class="btn sec" disabled>${t('Installing…')}</button>`;
  return `<button class="btn ${s ? 'sec' : 'pri'}" data-get>${s ? t('Try again') : t('Install')}</button>`;
}
/* the line under the name: what the tool does, or what is going on */
function text(a) {
  const s = st.get(a.id);
  if (s && s.note === 'uac') return [t('Windows is asking for permission: press Yes in its window.'), 'warn'];
  if (s && s.s === 'fail') return [s.msg || t("It couldn't be installed."), 'bad'];
  return [line(a), ''];
}
function paint(a) {
  const c = box && $(`.rc-c[data-id="${CSS.escape(a.id)}"]`, box); if (!c) return;
  const [x, k] = text(a), s = st.get(a.id), p = $('p', c), act = $('.rc-a', c), h = button(a);
  if (p.textContent !== x) p.textContent = x; p.dataset.k = k;
  if (act.dataset.h !== h) { const f = act.contains(document.activeElement); act.innerHTML = h; act.dataset.h = h; if (f) { const b = $('button', act); if (b) b.focus(); } }
  c.style.setProperty('--p', s && s.s === 'inst' ? 1 : s && s.s === 'down' ? s.p || 0 : 0);
  c.classList.toggle('busy', !!s && s.s !== 'fail' && !inst.has(a.id));
}
const HUE = { phone: 'a', media: 'b', office: 'c', desk: 'd', sys: 'e', fun: 'f' };
function icon(a) { if (a.img) return `<img src="${a.img}" alt="">`; return icons[a.id] ? `<img src="${icons[a.id]}" alt="">` : `<i data-h="${HUE[a.cat] || 'a'}">${esc(a.name[0].toUpperCase())}</i>`; }
const card = a => `<article class="rc-c" data-id="${esc(a.id)}"><span class="rc-i">${icon(a)}</span><div class="rc-n"><b>${esc(a.name)}</b><p></p>${a.page ? `<button data-web title="${esc(a.page)}">eztechid.com</button>` : `<button data-web title="${t('Open its GitHub page')}">${ic('star')}${stars(a.stars)}<span>GitHub</span></button>`}</div><div class="rc-a"></div></article>`;
/* "All" is laid out by kind, each with its own heading; a chosen kind is one grid */
function grid() {
  const g = $('.rc-g', box); if (!g) return; const l = shown();
  const part = (n, x) => x.length ? `<section class="rc-s">${n ? `<h3>${t(n)}</h3>` : ''}<div class="rc-l pan">${x.map(card).join('')}</div></section>` : '';
  g.innerHTML = cat ? part('', l) : CATS.filter(([k]) => k).map(([k, n]) => part(n, l.filter(a => a.cat === k))).join('');
  l.forEach(paint); g.scrollTop = 0;
}
function draw() {
  box.innerHTML = `<div class="rc"><div class="rc-f" role="tablist">${CATS.map(([k, n]) => `<button role="tab" data-c="${k}" aria-selected="${k === cat}"${k === cat ? ' class="on"' : ''}>${t(n)}</button>`).join('')}<span class="rc-d"></span></div><div class="rc-g"></div></div>`;
  $('.rc-d', box).textContent = date ? t('Updated {date}', { date }) : '';
  grid();
}
function setIcons(m) {
  Object.assign(icons, m || {}); if (!box) return;
  for (const id of Object.keys(m || {})) { const e = $(`.rc-c[data-id="${CSS.escape(id)}"] .rc-i`, box), a = items.find(x => x.id === id); if (e && a) e.innerHTML = icon(a); }
}
async function scan() {
  if (!REAL || scanned) return; scanned = true;
  const all = items.map(a => a.id);
  try { const got = await SH.engine(ENG, 'icons_cached', all) || {}; setIcons(got);
    const miss = items.filter(a => !a.img && !got[a.id]);
    if (miss.length) SH.job(ENG, 'fetch_icons', [miss.map(a => ({ id: a.id, name: a.name, icon: '' }))], { activity: false, onProgress: m => { if (m.data && m.data.icons) setIcons(m.data.icons); } }).then(r => r && setIcons(r.icons)).catch(() => {}); } catch {}
  try { const r = await SH.job(ENG, 'scan_installed', [items.map(a => [a.id, a.name])], { activity: false });
    inst = new Set((r && r.installed || []).filter(id => all.includes(id))); items.forEach(paint); } catch { scanned = false; }
}
/* one at a time, in the order they were pressed */
function get(a) {
  const s = { s: 'wait', p: 0 }; st.set(a.id, s); paint(a);
  tail = tail.then(async () => {
    if (s.stop) return;
    s.s = 'down'; paint(a);
    const act = SH.activity.start('tools', { key: 'get:' + a.id, label: t('Installing {name}', { name: a.name }) });
    try {
      let r;
      if (REAL) {
        const job = SH.job(ENG, 'install', [[{ id: a.id, name: a.name, source: 'winget' }], { scope: '', skipInstalled: true, run: 't' + Date.now() }], { sound: 'task', activity: act, onProgress: m => {
          const x = m.data && m.data.items && m.data.items[0]; if (!x) return;
          s.s = x.st === 'inst' ? 'inst' : 'down'; s.p = x.p || 0; s.note = x.note || ''; paint(a); } });
        s.job = job; const q = await job; r = q && q.items && q.items[0] || { st: 'fail' };
      } else { for (let i = 0; i <= 10 && !s.stop; i++) { s.p = i / 10; paint(a); await new Promise(f => setTimeout(f, 90)); } s.s = 'inst'; paint(a); await new Promise(f => setTimeout(f, 500)); r = { st: s.stop ? 'cancel' : 'done' }; }
      if (r.st === 'done' || r.st === 'skip') { inst.add(a.id); st.delete(a.id); act.end({ ok: true, summary: t('{name} is installed.', { name: a.name }) }); }
      else if (r.st === 'cancel') { st.delete(a.id); act.end({ cancelled: true }); }
      else { s.s = 'fail'; s.msg = r.msg || ''; s.note = ''; act.end({ ok: false, error: s.msg || t("It couldn't be installed.") }); }
    } catch (e) { if (e.cancelled) { st.delete(a.id); act.end({ cancelled: true }); } else { s.s = 'fail'; s.msg = e.message; s.note = ''; act.end({ ok: false, error: e.message }); } }
    paint(a);
  });
}
function click(e) {
  const f = e.target.closest('[data-c]');
  if (f) { cat = f.dataset.c; $$('.rc-f [data-c]', box).forEach(b => { b.classList.toggle('on', b === f); b.setAttribute('aria-selected', b === f); }); grid(); SH.sound('tab_switch'); return; }
  const c = e.target.closest('.rc-c'), a = c && items.find(x => x.id === c.dataset.id); if (!a) return;
  const open = u => SH.call('open_url', u).then(r => { if (r === undefined) window.open(u); });
  if (e.target.closest('[data-file]')) { open(a.file); SH.toast(t('Your browser is downloading it. Open the file when it is done.')); }
  else if (e.target.closest('[data-get]')) get(a);
  else if (e.target.closest('[data-stop]')) { const s = st.get(a.id); if (s) { s.stop = true; if (s.job) s.job.cancel(); else { st.delete(a.id); paint(a); } } }
  else if (e.target.closest('[data-web]')) open(a.page || 'https://github.com/' + a.repo);
}
SH.module({
  id: 'tools', real: true,
  async renderTab(tab, el) {
    box = el; el.addEventListener('click', click);
    if (!items.length) { try { const d = await (await fetch('data/tools.json', { cache: 'no-store' })).json(); items = d.items || []; date = d.updated || ''; } catch (e) { console.warn('tools.json', e); } }
    if (!items.length) { el.innerHTML = SH.emptyState({ art: 'error', title: t("The list couldn't be read") }); return; }
    draw(); REAL = !!(await SH.apiReady); scan();
  },
});
SH.actions.add([{ t: t('Find a free tool'), go: 'tools', ic: 'hangar' }]);
})();
