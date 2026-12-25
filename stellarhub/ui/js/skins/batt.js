/* Widget skin · Batteries. The fuller the busier: green, yellow, red. Part of a modified StellarHub (GPL-3.0). */
'use strict';
(() => {
const K = SH.kit, D = 'pywebview-drag-region';
/* the words are there twice, white on the shell and dark on the fill */
const cell = (n, k, big) => { const t = big ? `<i>${n}</i><b class="v">—</b><em class="r"></em>` : `<i>${n}</i><b class="v">—</b>`; return `<div class="bt ${big ? 'big' : 'sm'} ${D}" data-top="${k}" data-e="${k}"><div class="in"><div class="tx">${t}</div><div class="fl"><div class="tx">${t}</div></div></div></div>`; };
let T = [];
SH.skins.add({
  id: 'batt', name: ['电池', 'Batteries'], w: 490, h: 192, sw: ['#1c1c1e', '#30d158', '#ffd60a'],
  html: ({ L, odo }) => `${cell('CPU', 'cpu', 1)}${cell('GPU', 'gpu', 1)}${cell(L('内存', 'RAM'), 'ram')}${cell(L('显存', 'VRAM'), 'vram')}${odo('od')}`,
  mount(r, d) { T = [...r.querySelectorAll('.bt')].map(e => ({ e, mem: e.dataset.e.endsWith('ram'), d: d[e.dataset.e], v: e.querySelectorAll('.v'), r: e.querySelectorAll('.r'), f: e.querySelector('.fl') })); },
  paint() {
    for (const o of T) {
      const x = o.d, p = o.mem ? x.k || 0 : x.p || 0; o.e.dataset.lv = o.mem ? K.mtone(x) : K.tone(x); o.f.style.clipPath = `inset(0 ${(100 - p * 100).toFixed(1)}% 0 0 round 9px)`;
      o.v.forEach(e => { e.innerHTML = o.mem ? `${K.gb(x)}<small>${K.of(x)}</small>` : `${K.n(x)}<small>%</small>`; }); o.r.forEach(e => { e.innerHTML = `${K.w(x)}<br>${K.t(x)}`; });
    }
  },
});
})();
