/* StellarHub (modified version, GPL-3.0) · the opening of the 3D look: the parts of this PC, found by themselves, come up
   one kind after another in the middle of the page and then fly to their own places on Home (js/home/now.js). The first
   time after an install or update it takes its time; after that it is quick. A click, a key or the wheel ends it at once. */
'use strict';
(() => {
const { $, $$, EASE } = SH, t = SH.t;
const sz = g => g >= 1000 ? (g / 1024).toFixed(1).replace(/\.0$/, '') + ' TB' : Math.round(g) + ' GB';
/* the kinds of parts with their words; one this PC does not tell about is not there */
function acts({ eng, cards, parts: P, fans, disks, zh, esc }) {
  const q = k => cards.find(c => c.m.k === k), ok = l => l.filter(e => e && eng.m.has(e)), v = SH.tele.v, out = [], nm = b => b ? (zh ? b.z : b.t) : '', c = q('cpu'), g = q('gpu'), m = q('ram'), r = q('vram'), dk = (v.disks || []);
  const n = (v.threads || []).length, hc = (SH.PC.hw || {}).cores || 0, small = (v.coreKinds || []).filter(x => !x).length, big = hc > small ? hc - small : (v.coreKinds || []).length - small;
  if (c) out.push({ els: ok([c.hw]), a: t('Processor'), b: zh ? P.C.z : P.C.l.join(' '), c: big && small ? t('{a} big cores and {b} small ones', { a: big, b: small }) : n && hc && hc < n ? t('{a} cores, {b} threads', { a: hc, b: n }) : n ? t('{n} threads', { n }) : '' });
  if (g && P.G) out.push({ els: ok([g.hw, r && r.hw]), a: t('Graphics'), b: zh ? P.G.z : [nm(P.G.b), P.G.model].filter(Boolean).join(' '), c: [P.gb ? P.gb + ' GB' : '', P.M && P.M.type].filter(Boolean).join(' · ') });
  if (m) { const tot = P.R.reduce((a, x) => a + (x.gb || 0), 0), w = m.md.textContent.split(' · '), mk = /\d/.test(w[0]) ? '' : w.shift(); out.push({ els: ok($$('.hw', m.hw)), tall: 1, a: t('Memory'), b: [mk, tot ? tot + ' GB' : ''].filter(Boolean).join(' '), c: w.join(' · ') }); }
  const D = disks().map(e => $('.hw', e)), sum = dk.reduce((a, d) => a + d.vols.reduce((x, y) => x + y.total, 0), 0); if (D.length) out.push({ els: ok(D), a: t('Your disks'), b: dk.length > 1 ? t('{n} disks, {x} in all', { n: dk.length, x: sz(sum) }) : sum ? sz(sum) : '', c: '' });
  const F = fans().map(e => $('.hw', e)); if (F.length) out.push({ els: ok(F), a: t('Fans'), b: F.length > 1 ? t('{n} fans, each at its real speed', { n: F.length }) : t('Turning at its real speed'), c: '' });
  void esc; return out.filter(x => x.els.length);
}
/* where each part of an act stands: one large, two side by side, more in rows; under the row of those already shown */
const DOCK = 104;
function spots(a, W, H) {
  const n = a.els.length, top = DOCK + H * .02, h = H * .76 - top;
  if (a.tall) { const cols = n > 3 ? 2 : 1, rows = Math.ceil(n / cols), w = Math.min(W * .84 / cols, h / rows * 2.5); return a.els.map((_, i) => ({ x: W / 2 + (i % cols - cols / 2) * w, y: top + (i / cols | 0) * h / rows, w, h: h / rows })); }
  const rows = n > 4 && W / H < 2.4 ? 2 : 1, per = Math.ceil(n / rows), w = Math.min(W * .92 / per, h / rows * 1.55); return a.els.map((_, i) => { const r = i / per | 0, k = Math.min(per, n - r * per); return { x: W / 2 + (i % per - k / 2) * w, y: top + r * h / rows, w, h: h / rows }; });
}
SH.hwShow = o => {
  const { eng, root, reveal, done } = o; let first = true; try { first = localStorage.getItem('nw.show') !== String(SH.state.edition || 1); localStorage.setItem('nw.show', (SH.state.edition || 1)); } catch { /* always the long one */ }
  const A = acts(o); if (!A.length) { reveal(); return done(); }
  const T = first ? { hold: 800, each: 60, spin: 1, dock: 520, gap: 170, fly: 760 } : { hold: 360, each: 26, spin: .55, dock: 340, gap: 90, fly: 560 }, box = document.createElement('div'); box.className = 'nw-show'; box.innerHTML = '<div class="nws"></div><div class="nwc"><small></small><b></b><i></i></div>'; root.append(box);
  const stage = box.firstChild, cap = box.lastChild, out = new Map(), wait = ms => new Promise(r => setTimeout(r, ms)), EV = ['pointerdown', 'keydown', 'wheel']; let over = false, shown = false, land = null;
  const open = () => { if (!shown) { shown = true; reveal(); if (land) land(); $$('.pan', root).forEach((p, i) => p.animate([{ opacity: 0, transform: 'translateY(18px)' }, { opacity: 1, transform: 'none' }], { duration: 560, delay: i * 45, easing: EASE.out, fill: 'backwards' })); } };
  const end = () => { if (over) return; over = true; EV.forEach(e => removeEventListener(e, end, true)); open(); out.forEach((q, e) => { if (q.c) q.c.getAnimations().forEach(a => a.cancel()); eng.back(e); }); eng.quick = false; eng.flush(); box.remove(); done(); };
  EV.forEach(e => addEventListener(e, end, true));
  const move = (c, x, y, k, from, ms, delay = 0) => { const to = `translate(${x.toFixed(1)}px,${y.toFixed(1)}px) scale(${k.toFixed(4)})`, a = c.animate([{ transform: from || 'none' }, { transform: to }], { duration: ms, delay, easing: 'cubic-bezier(.6,0,.2,1)', fill: 'forwards' }); return { to, p: a.finished.catch(() => { }) }; };
  (async () => {
    const W = stage.clientWidth, H = stage.clientHeight, total = A.reduce((n, a) => n + a.els.length, 0), sw = Math.min(124, W * .96 / total); let at = 0;
    for (const a of A) {
      const S = spots(a, W, H), C = a.els.map((e, k) => { const s = S[k], c = eng.lend(e, stage, s.w, s.h); out.set(e, { c, s, i: at + k }); if (c) c.style.cssText = `position:absolute;left:${s.x}px;top:${s.y}px;width:${s.w}px;height:${s.h}px;visibility:hidden`; return c; }); at += a.els.length;
      for (let k = 0; k < 40 && !over && !a.els.every(e => eng.has(e)); k++) await wait(50); if (over) return;
      a.els.forEach((e, k) => { eng.enter(e, k * T.each / 1000, T.spin, first ? 1.5 : .9); eng.sweep(e, T.spin * .6); }); eng.flush(); C.forEach(c => { if (c) c.style.visibility = ''; });
      const [s1, b1, i1] = cap.children; s1.textContent = a.a; b1.textContent = a.b; i1.textContent = a.c; cap.animate([{ opacity: 0, transform: 'translateY(18px)' }, { opacity: 1, transform: 'none' }], { duration: 300, easing: EASE.out });
      await wait(T.hold + a.els.length * T.each); if (over) return;
      /* up into the row at the top, where the parts of this PC gather */
      a.els.forEach(e => { const q = out.get(e); if (q.c) q.at = move(q.c, W / 2 + (q.i - total / 2 + .5) * sw - q.s.x - q.s.w / 2, DOCK / 2 - q.s.y - q.s.h / 2, eng.unit(e, sw * .92, DOCK * .92) / eng.unit(e, q.s.w, q.s.h) || .15, null, T.dock).to; }); await wait(T.gap); if (over) return;
    }
    cap.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 200, fill: 'forwards' }); await wait(T.dock - T.gap); if (over) return;
    /* and all together to their own places */
    const all = []; /* the places are read before the cards move up: they are where the cards end */
    land = () => { const b = stage.getBoundingClientRect(), z = b.width / W || 1; out.forEach((q, e) => { if (!q.c) return; const r = e.getBoundingClientRect(); all.push(move(q.c, (r.left + r.width / 2 - b.left) / z - q.s.x - q.s.w / 2, (r.top + r.height / 2 - b.top) / z - q.s.y - q.s.h / 2, eng.unit(e, r.width / z, r.height / z) / eng.unit(e, q.s.w, q.s.h) || .2, q.at, T.fly, q.i * 18).p); }); }; open();
    await Promise.all(all); end();
  })().catch(e => { console.error(e); end(); });
};
})();
