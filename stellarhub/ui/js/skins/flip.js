/* Widget skin · Flip clock. The cards turn when the number changes. Part of a modified StellarHub (GPL-3.0). */
'use strict';
(() => {
const K = SH.kit, D = 'pywebview-drag-region';
const card = (n, k) => `<div class="fc ${D}" data-top="${k}" data-e="${k}"><div class="fh fu"><b>—</b></div><div class="fh fd"><b>—</b></div><div class="fh fu fl"><b>—</b></div><div class="fh fd fl"><b>—</b></div><i>${n}</i><em class="f-w">—</em><em class="f-t">—</em></div>`;
const small = (n, k) => `<div class="fs ${D}" data-top="${k}" data-m="${k}"><i>${n}</i><b>—</b></div>`;
let E = [], M = [];
SH.skins.add({
  id: 'flip', name: ['翻页钟', 'Flip clock'], w: 500, h: 176, sw: ['#17181a', '#f2f2f2', '#2b2d30'],
  html: ({ L, odo }) => `${card('CPU', 'cpu')}${card('GPU', 'gpu')}<div class="cl">${small(L('内存', 'RAM'), 'ram')}${small(L('显存', 'VRAM'), 'vram')}${odo('od')}</div>`,
  mount(r, d) {
    E = [...r.querySelectorAll('.fc')].map(e => { const [a, b, c, f] = e.querySelectorAll('.fh'); return { e, d: d[e.dataset.e], a: a.firstChild, b: b.firstChild, c, f, w: e.querySelector('.f-w'), g: e.querySelector('.f-t'), n: null }; });
    M = [...r.querySelectorAll('.fs')].map(e => ({ e, d: d[e.dataset.m], b: e.querySelector('b') }));
  },
  paint() {
    for (const o of E) {
      const n = K.n(o.d), old = o.n; K.set(o.w, K.w(o.d)); K.set(o.g, K.t(o.d)); o.e.dataset.lv = K.tone(o.d); if (n === old) continue; o.n = n; o.e.classList.toggle('c3', n.length > 2);
      if (old === null) { o.a.textContent = o.b.textContent = n; continue; }
      /* the new top lies under the old one, which falls; then the new bottom lands on the old one */
      o.a.textContent = n; o.b.textContent = old; o.c.firstChild.textContent = old; o.f.firstChild.textContent = n; o.e.classList.remove('go'); void o.e.offsetWidth; o.e.classList.add('go'); clearTimeout(o.tm); o.tm = setTimeout(() => { o.b.textContent = o.n; o.e.classList.remove('go'); }, 460);
    }
    for (const { e, d: x, b } of M) { e.dataset.lv = x.lv; b.innerHTML = `${K.gb(x)}<small>${K.of(x)}</small>`; }
  },
});
})();
