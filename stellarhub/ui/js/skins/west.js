/* Widget skin · Old West: two wanted posters. The cylinder loads one round per ten percent of usage and turns faster with it;
   the wax seal has the colour of the temperature. Whiskey for the memory. All drawn here. Part of a modified StellarHub (GPL-3.0). */
'use strict';
(() => {
const { ok, step } = SH.skins, D = 'pywebview-drag-region', N = 10;
const STOPS = [[45, [62, 98, 62]], [60, [38, 82, 96]], [68, [38, 82, 96]], [76, [184, 96, 20]], [88, [150, 24, 16]]];
const at = i => { const a = i / N * Math.PI * 2 - Math.PI / 2; return [100 + Math.cos(a) * 74, 100 + Math.sin(a) * 74].map(x => x.toFixed(1)); };
const post = (n, sub, k, L) => `<div class="ws-w ${D}" data-top="${k}" data-e="${k}"><u class="ws-na"></u><h5>${L('通 缉', 'WANTED')}</h5><p>${sub}</p>
  <div class="ws-y"><svg viewBox="0 0 200 200" class="${D}"><g class="ws-t"><circle cx="100" cy="100" r="97" fill="#2b2521"/><circle cx="100" cy="100" r="92" fill="#4c443d"/><circle cx="100" cy="100" r="53" fill="#2b2521"/>${Array.from({ length: N }, (_, i) => { const [x, y] = at(i); return `<circle cx="${x}" cy="${y}" r="17.500" fill="#1c1815"/><g class="ws-b"><circle cx="${x}" cy="${y}" r="15" fill="#d9a441"/><circle cx="${x}" cy="${y}" r="9.500" fill="#b17a24"/><circle cx="${x}" cy="${y}" r="5" fill="#f0cd7e"/></g>`; }).join('')}</g><circle cx="100" cy="100" r="49" fill="#efdfba"/></svg><b class="ws-n">—</b></div>
  <div class="ws-l"><i>${n}</i><span class="ws-wt">—</span><span class="ws-tp">—</span></div></div>`;
const jug = (n, k) => `<div class="ws-j" data-m="${k}" data-top="${k}"><svg viewBox="0 0 60 120"><clipPath id="ws-${k}"><path d="M22 14H38V40Q54 46 54 60V114H6V60Q6 46 22 40Z"/></clipPath><g clip-path="url(#ws-${k})"><path d="M0 0H60V120H0Z" fill="#d8c69b"/><path class="ws-q" d="M0 0H60V120H0Z"/></g><path d="M22 14H38V40Q54 46 54 60V114H6V60Q6 46 22 40Z" fill="none" stroke="#33200f" stroke-width="4" stroke-linejoin="round"/><path d="M20 4H40V15H20Z" fill="#6b4322" stroke="#33200f" stroke-width="3.500" stroke-linejoin="round"/><path d="M8 68H52V98H8Z" fill="#efdfba" stroke="#33200f" stroke-width="2"/></svg><b>—</b><i>${n}</i></div>`;
let E = [], M = [];
SH.skins.add({
  id: 'west', name: ['西部通缉令', 'Wanted posters'], w: 660, h: 366, fps: 20, sw: ['#d9c092', '#3e2517', '#8e1f14'],
  html: ({ L, more, odo }) => `<div class="ws-p ${D}"><div class="ws-d ${D}"></div>${post('CPU', L('处理器大盗', 'PROCESSOR'), 'cpu', L)}<div class="ws-c ${D}">${jug(L('内存', 'RAM'), 'ram')}${jug(L('显存', 'VRAM'), 'vram')}</div>${post('GPU', L('显卡大盗', 'GRAPHICS'), 'gpu', L)}<div class="ws-f ${D}"><u class="ws-st"></u><div class="ws-m">${more}</div>${odo('ws-od')}</div></div>`,
  mount(r, d) {
    E = [...r.querySelectorAll('.ws-w')].map(e => ({ e, d: d[e.dataset.e], n: e.querySelector('.ws-n'), w: e.querySelector('.ws-wt'), t: e.querySelector('.ws-tp'), g: e.querySelector('.ws-t'), b: [...e.querySelectorAll('.ws-b')], a: 0, v: 0 }));
    M = [...r.querySelectorAll('.ws-j')].map(e => ({ e, d: d[e.dataset.m], b: e.querySelector('b'), q: e.querySelector('.ws-q') }));
  },
  paint() {
    for (const o of E) { const { load, temp, watt, p } = o.d; o.e.style.setProperty('--h', step(o.d.hot, STOPS)); o.n.classList.toggle('c3', load >= 99.5); o.n.innerHTML = ok(load) ? `${Math.round(load)}<small>%</small>` : '—'; o.w.textContent = ok(watt) ? Math.round(watt) + ' W' : '—'; o.t.textContent = ok(temp) ? Math.round(temp) + '°' : '—'; const n = p > 0 ? Math.max(1, Math.round(p * N)) : 0; o.b.forEach((x, i) => { x.style.display = i < n ? '' : 'none'; }); }
    for (const { e, d, b, q } of M) { e.dataset.lv = d.lv; b.innerHTML = d.k === null ? '—' : `${Math.round(d.u)}<small>/${d.full}G</small>`; q.setAttribute('transform', `translate(0 ${(114 - (d.k || 0) * 96).toFixed(1)})`); }
  },
  /* it clicks round one chamber at a time, as a revolver does */
  frame(dt) { for (const o of E) { o.v += dt * (.25 + o.d.p * 3.4); const c = Math.floor(o.v), f = Math.min(1, (o.v - c) * 3.2); o.g.setAttribute('transform', `rotate(${((c + f * f * (3 - 2 * f)) * 360 / N % 360).toFixed(1)} 100 100)`); } },
});
})();
