/* Widget skin · Just numbers: no box, text over the wallpaper. Part of a modified StellarHub (GPL-3.0). */
'use strict';
(() => {
const { step, ok } = SH.skins, D = 'pywebview-drag-region';
const STOPS = [[45, [112, 240, 160]], [60, [120, 196, 255]], [68, [120, 196, 255]], [76, [255, 180, 70]], [88, [255, 96, 84]]];
const col = (n, k) => `<div class="cl ${D}" data-top="${k}" data-e="${k}"><i>${n}</i><b class="tp">—</b><span class="wt">—</span></div>`;
let E = [], m, v;
SH.skins.add({
  id: 'bare', name: ['只有数字', 'Just numbers'], w: 520, h: 150, sw: ['#ffffff', '#78c4ff', '#ffb446'],
  html: ({ L, odo }) => `<div class="r1">${col('CPU', 'cpu')}${col('GPU', 'gpu')}</div><div class="r2 ${D}"><span data-top="ram"><i>${L('内存', 'RAM')}</i> <b class="a">—</b></span><span data-top="vram"><i>${L('显存', 'VRAM')}</i> <b class="b">—</b></span>${odo('od')}</div>`,
  mount(r, d) { E = [...r.querySelectorAll('.cl')].map(e => ({ e, d: d[e.dataset.e], t: e.querySelector('.tp'), w: e.querySelector('.wt') })); m = r.querySelector('.a'); v = r.querySelector('.b'); },
  paint(d) {
    for (const { e, d: o, t, w } of E) { e.style.setProperty('--h', step(o.hot, STOPS)); t.innerHTML = ok(o.load) ? `${Math.round(o.load)}<small>%</small>` : '—'; w.innerHTML = `${ok(o.watt) ? Math.round(o.watt) + ' W' : '—'}<br><em>${ok(o.temp) ? Math.round(o.temp) + '°' : '—'}</em>`; }
    for (const [el, o] of [[m, d.ram], [v, d.vram]]) { el.textContent = o.k === null ? '—' : `${Math.round(o.u)}/${o.full}G`; el.dataset.lv = o.lv; }
  },
});
})();
