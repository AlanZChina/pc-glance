/* Widget skin · Batik. Two kawung medallions of 24 petals, lit one by one by the usage in the colour of the temperature; tumpal
   triangles for the memory; a parang band. Drawn here after the classic motifs. Part of a modified StellarHub (GPL-3.0). */
'use strict';
(() => {
const { ok, step } = SH.skins, D = 'pywebview-drag-region', N = 24, T = 9;
const STOPS = [[45, [104, 186, 142]], [60, [98, 170, 224]], [68, [98, 170, 224]], [76, [240, 176, 56]], [88, [236, 88, 48]]];
const PET = 'M0 -66C11 -76 11 -93 0 -101C-11 -93 -11 -76 0 -66Z';
const med = (n, k) => `<div class="bk-d ${D}" data-top="${k}" data-e="${k}"><svg viewBox="-110 -110 220 220" class="${D}"><circle r="108" fill="#f0dcb4"/><circle r="104.500" fill="#24120b"/><g class="bk-g">${Array.from({ length: N }, (_, i) => `<g class="bk-p" transform="rotate(${i * 360 / N})"><path d="${PET}"/><path class="bk-v" d="M0 -73V-94"/></g>`).join('')}</g><circle r="62" fill="#f0dcb4"/><circle r="59" fill="#3a1d11"/><g class="bk-r" fill="#8a4a22">${Array.from({ length: 16 }, (_, i) => `<circle r="2.300" cx="0" cy="-53" transform="rotate(${i * 22.5})"/>`).join('')}</g></svg><i>${n}</i><b class="bk-n">—</b><span class="bk-s">—</span></div>`;
const tum = (n, k) => `<div class="bk-t" data-m="${k}" data-top="${k}"><svg viewBox="0 0 44 ${T * 15 + 6}">${Array.from({ length: T }, (_, i) => `<g transform="translate(22 ${(T - 1 - i) * 15 + 3})"><path class="bk-a" d="M0 0L20 14H-20Z"/><path class="bk-i" d="M0 6L8 12H-8Z"/></g>`).join('')}</svg><b>—</b><i>${n}</i></div>`;
let E = [], M = [];
SH.skins.add({
  id: 'batik', name: ['巴迪克花布', 'Batik'], w: 660, h: 350, fps: 15, sw: ['#2a1710', '#e3a83b', '#24467a'],
  html: ({ L, more, odo }) => `<div class="bk-b ${D}"><div class="bk-c ${D}"></div><div class="bk-w ${D}"></div>${med(L('处理器', 'CPU'), 'cpu')}<div class="bk-m ${D}">${tum(L('内存', 'RAM'), 'ram')}${tum(L('显存', 'VRAM'), 'vram')}</div>${med(L('显卡', 'GPU'), 'gpu')}<div class="bk-f ${D}">${more}</div>${odo('bk-od')}</div>`,
  mount(r, d) {
    E = [...r.querySelectorAll('.bk-d')].map(e => ({ e, d: d[e.dataset.e], n: e.querySelector('.bk-n'), s: e.querySelector('.bk-s'), r: e.querySelector('.bk-r'), g: [...e.querySelectorAll('.bk-p')], a: 0 }));
    M = [...r.querySelectorAll('.bk-t')].map(e => ({ e, d: d[e.dataset.m], b: e.querySelector('b'), s: [...e.querySelectorAll('svg>g')] }));
  },
  paint() {
    for (const o of E) { const { load, temp, watt, p } = o.d; o.e.style.setProperty('--h', step(o.d.hot, STOPS)); o.n.classList.toggle('c3', load >= 99.5); o.n.innerHTML = ok(load) ? `${Math.round(load)}<small>%</small>` : '—'; o.s.innerHTML = `${ok(watt) ? Math.round(watt) + 'W' : '—'} <em>${ok(temp) ? Math.round(temp) + '°' : ''}</em>`; const n = p > 0 ? Math.max(1, Math.round(p * N)) : 0; o.g.forEach((x, i) => x.classList.toggle('on', i < n)); }
    for (const { e, d, b, s } of M) { e.dataset.lv = d.lv; if (d.k === null) { b.textContent = '—'; continue; } s.forEach((x, i) => x.classList.toggle('on', i < Math.round(d.k * T))); b.innerHTML = `${Math.round(d.u)}<small>/${d.full}G</small>`; }
  },
  frame(dt) { for (const o of E) { o.a = (o.a + dt * (4 + o.d.p * 90)) % 360; o.r.setAttribute('transform', `rotate(${o.a.toFixed(1)})`); } },
});
})();
