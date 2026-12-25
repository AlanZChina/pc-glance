/* Widget skin · Steel. Matte black plates, cut corners, flat colour. Part of a modified StellarHub (GPL-3.0). */
'use strict';
(() => {
const { step, ok } = SH.skins, D = 'pywebview-drag-region', N = 24;
const STOPS = [[45, [61, 220, 132]], [60, [58, 150, 255]], [68, [58, 150, 255]], [76, [255, 150, 30]], [88, [255, 52, 40]]];
const plate = (n, k) => `<div class="pl ${D}" data-top="${k}" data-e="${k}"><div class="s-in ${D}"><span class="nm">${n}</span><span class="s-belt"><s></s></span><b class="tp">—</b><div class="rt"><b class="wt">—</b><b class="ld">—</b></div><div class="s-seg">${'<s></s>'.repeat(N)}</div></div></div>`;
const cell = (n, k) => `<div class="mem" data-m="${k}" data-top="${k}"><span>${n}</span><div class="bx"></div><b>—</b></div>`;
let E = [], M = [];
SH.skins.add({
  id: 'steel', name: ['暗黑硬朗', 'Steel'], w: 600, h: 296, sw: ['#0d0f12', '#ff961e', '#e9edf2'],
  html: ({ L, more, odo }) => `<div class="s-up">${plate('CPU', 'cpu')}${plate('GPU', 'gpu')}</div><div class="s-dn ${D}"><div class="mems">${cell(L('内存', 'RAM'), 'ram')}${cell(L('显存', 'VRAM'), 'vram')}<div class="s-net">${more}</div></div>${odo('od')}</div>`,
  mount(r, d) {
    E = [...r.querySelectorAll('.pl')].map(e => ({ e, d: d[e.dataset.e], t: e.querySelector('.tp'), w: e.querySelector('.wt'), l: e.querySelector('.ld'), s: [...e.querySelectorAll('.s-seg s')], b: e.querySelector('.s-belt') }));
    M = [...r.querySelectorAll('.mem')].map(e => ({ e, d: d[e.dataset.m], per: e.dataset.m === 'ram' ? 4 : 1, x: e.querySelector('.bx'), b: e.querySelector('b'), n: 0 }));
  },
  paint() {
    for (const { e, d, t, w, l, s, b } of E) {
      e.style.setProperty('--h', step(d.temp, STOPS)); t.innerHTML = ok(d.load) ? `${Math.round(d.load)}<small>%</small>` : '—'; w.innerHTML = ok(d.watt) ? `${Math.round(d.watt)}<small>W</small>` : '—'; l.innerHTML = ok(d.temp) ? `${Math.round(d.temp)}<small>°</small>` : '—';
      const n = Math.round(d.p * N); s.forEach((x, i) => { x.className = i < n ? 'on' : ''; }); b.style.setProperty('--sp', (2.6 - 2.2 * d.p).toFixed(1) + 's'); e.classList.toggle('alarm', d.temp > 84);
    }
    for (const m of M) {
      const { u, t, k, full, lv } = m.d; m.e.dataset.lv = lv; if (k === null) { m.b.textContent = '—'; continue; }
      const n = Math.max(4, Math.min(24, Math.round(t / m.per))); if (n !== m.n) { m.n = n; m.x.innerHTML = '<s></s>'.repeat(n); }
      [...m.x.children].forEach((x, i) => { x.className = i < Math.round(k * n) ? 'on' : ''; }); m.b.innerHTML = `${Math.round(u)}<small>/${full}G</small>`;
    }
  },
});
})();
