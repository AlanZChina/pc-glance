/* Widget skins · Simple, light and dark. One card, two rings, flat colour. Part of a modified StellarHub (GPL-3.0). */
'use strict';
(() => {
const { step, ok } = SH.skins, D = 'pywebview-drag-region';
const LIGHT = [[45, [52, 199, 89]], [60, [0, 122, 255]], [68, [0, 122, 255]], [76, [255, 149, 0]], [88, [255, 59, 48]]], DARK = [[45, [48, 209, 88]], [60, [10, 132, 255]], [68, [10, 132, 255]], [76, [255, 159, 10]], [88, [255, 69, 58]]];
const ring = (n, k) => `<div class="rg ${D}" data-top="${k}" data-e="${k}"><svg viewBox="0 0 120 120" class="${D}"><circle class="bk" cx="60" cy="60" r="51"/><circle class="fr" cx="60" cy="60" r="51" pathLength="100" stroke-dasharray="0 200" transform="rotate(-90 60 60)"/></svg><b class="tp">—</b><span class="nm">${n}</span><span class="wt">—</span></div>`;
const bar = (n, k) => `<div class="br" data-m="${k}" data-top="${k}"><span>${n}</span><b>—</b><div><u></u></div></div>`;
const make = (id, name, stops, sw) => {
  let E = [], M = [];
  SH.skins.add({
    id, name, w: 500, h: 212, sw,
    html: ({ L, odo }) => `<div class="cd ${D}">${ring('CPU', 'cpu')}${ring('GPU', 'gpu')}<div class="sd ${D}">${bar(L('内存', 'Memory'), 'ram')}${bar(L('显存', 'Video memory'), 'vram')}${odo('od')}</div></div>`,
    mount(r, d) {
      E = [...r.querySelectorAll('.rg')].map(e => ({ d: d[e.dataset.e], f: e.querySelector('.fr'), t: e.querySelector('.tp'), w: e.querySelector('.wt') })); M = [...r.querySelectorAll('.br')].map(e => ({ e, d: d[e.dataset.m], u: e.querySelector('u'), b: e.querySelector('b') }));
    },
    paint() {
      for (const { d, f, t, w } of E) { f.style.stroke = step(d.hot, stops); f.setAttribute('stroke-dasharray', `${Math.max(.5, d.load || 0).toFixed(1)} 200`); t.innerHTML = ok(d.load) ? `${Math.round(d.load)}<small>%</small>` : '—'; w.textContent = `${ok(d.watt) ? Math.round(d.watt) + ' W' : '—'} · ${ok(d.temp) ? Math.round(d.temp) + '°' : '—'}`; }
      for (const { e, d, u, b } of M) { e.dataset.lv = d.lv; u.style.width = (d.k || 0) * 100 + '%'; b.textContent = d.k === null ? '—' : `${Math.round(d.u)} / ${d.full} GB`; }
    },
  });
};
make('light', ['简约白', 'Simple light'], LIGHT, ['#ffffff', '#007aff', '#34c759']);
make('dark', ['简约黑', 'Simple dark'], DARK, ['#1c1c1e', '#0a84ff', '#ff9f0a']);
})();
