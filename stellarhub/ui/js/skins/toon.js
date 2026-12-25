/* Widget skin · Flame spirits, cel shaded: flat light, flat shadow, thick outline, drawn on twos. The flame grows with the usage,
   its colour and face are the temperature. Part of a modified StellarHub (GPL-3.0). */
'use strict';
(() => {
const { ok } = SH.skins, D = 'pywebview-drag-region', lvl = t => !ok(t) || t < 55 ? 0 : t < 69 ? 1 : t < 80 ? 2 : 3;
const OUT = 'M100 14C108 44 146 58 150 98C158 90 160 78 158 68C182 92 184 128 170 150C156 176 128 184 100 184C72 184 44 176 30 150C18 124 24 98 46 76C46 90 50 98 58 102C60 66 90 50 100 14Z', IN = 'M104 62C110 84 136 94 136 124C150 160 126 178 100 178C74 178 52 162 60 128C64 118 70 112 72 104C76 112 82 114 86 114C84 92 100 84 104 62Z';
const flame = (n, k) => `<div class="tn-f ${D}" data-top="${k}" data-e="${k}"><svg viewBox="0 0 200 200" class="${D}"><g class="tn-g" stroke="#141a2e" stroke-width="8" stroke-linejoin="round" stroke-linecap="round" fill="none">
  <path class="tn-o" d="${OUT}"/><path class="tn-sh" stroke="none" d="M158 68C182 92 184 128 170 150C156 176 128 184 100 184C84 184 68 182 56 175C104 180 150 160 150 98C158 90 160 78 158 68Z"/><path class="tn-i" d="${IN}" stroke="none"/><path d="${OUT}"/>
  <g fill="#141a2e" stroke="none"><ellipse cx="79" cy="134" rx="8" ry="13"/><ellipse cx="121" cy="134" rx="8" ry="13"/><g fill="#fff"><circle cx="82" cy="129" r="3.6"/><circle cx="124" cy="129" r="3.6"/></g></g>
  <g stroke-width="6"><path class="tn-m m0" d="M91 154Q100 163 109 154"/><path class="tn-m m1" d="M90 156H110"/><path class="tn-m m2" d="M90 159Q100 150 110 159M66 114L88 119M134 114L112 119"/><path class="tn-m m3" d="M88 154Q100 146 112 154L109 166H91ZM64 110L90 120M136 110L110 120" fill="#fff"/></g></g></svg>
  <b class="tn-n">—</b><span class="tn-s"><i>${n}</i><em>—</em></span></div>`;
const jar = (n, k) => `<div class="tn-j" data-m="${k}" data-top="${k}"><svg viewBox="0 0 80 110"><clipPath id="tn-${k}"><path d="M28 12H52V36Q72 46 72 72Q72 102 40 102Q8 102 8 72Q8 46 28 36Z"/></clipPath><g clip-path="url(#tn-${k})"><path d="M0 0H80V110H0Z" fill="#fff"/><g class="tn-w"><path d="M0 0Q20 -7 40 0T80 0V120H0Z"/><path class="tn-d" d="M50 -4Q66 -3 80 0V120H30Q62 96 50 -4Z"/></g></g><path d="M28 12H52V36Q72 46 72 72Q72 102 40 102Q8 102 8 72Q8 46 28 36Z" fill="none" stroke="#141a2e" stroke-width="5.500" stroke-linejoin="round"/><path d="M24 5H56V14H24Z" fill="#c98b4a" stroke="#141a2e" stroke-width="5" stroke-linejoin="round"/><path d="M20 64Q22 54 30 50" stroke="#fff" stroke-width="6" stroke-linecap="round" fill="none"/></svg><b>—</b><i>${n}</i></div>`;
let E = [], M = [], tk = 0;
SH.skins.add({
  id: 'toon', name: ['三渲二火苗', 'Flame spirits'], w: 660, h: 340, fps: 12, sw: ['#5cc8f5', '#ff5a36', '#ffd23d'],
  html: ({ L, more, odo }) => `<div class="tn-p ${D}"><div class="tn-sky ${D}"></div>${flame('CPU', 'cpu')}<div class="tn-c ${D}">${jar(L('内存', 'RAM'), 'ram')}${jar(L('显存', 'VRAM'), 'vram')}</div>${flame('GPU', 'gpu')}<div class="tn-x ${D}">${more}</div>${odo('tn-od')}</div>`,
  mount(r, d) {
    E = [...r.querySelectorAll('.tn-f')].map((e, i) => ({ e, i, d: d[e.dataset.e], g: e.querySelector('.tn-g'), n: e.querySelector('.tn-n'), s: e.querySelector('.tn-s em'), p: 0 }));
    M = [...r.querySelectorAll('.tn-j')].map(e => ({ e, d: d[e.dataset.m], b: e.querySelector('b'), w: e.querySelector('.tn-w'), k: 0 }));
  },
  paint() {
    for (const o of E) { const { load, temp, watt } = o.d; o.e.dataset.lv = lvl(o.d.hot); o.n.innerHTML = ok(load) ? `${Math.round(load)}<small>%</small>` : '—'; o.s.innerHTML = `${ok(watt) ? Math.round(watt) + 'W' : '—'} <q>${ok(temp) ? Math.round(temp) + '°' : ''}</q>`; }
    for (const { e, d, b } of M) { e.dataset.lv = d.lv; b.innerHTML = d.k === null ? '—' : `${Math.round(d.u)}<small>/${d.full}G</small>`; }
  },
  frame(dt) {
    tk++;
    for (const o of E) { o.p += (o.d.p - o.p) * .25; const f = [0, 1, -1, .5, -.6][(tk + o.i * 2) % 5], a = 1.2 + o.p * 3, h = .7 + o.p * .34; o.g.setAttribute('transform', `translate(100 186) skewX(${(f * a).toFixed(1)}) scale(${(h * (1 - f * .008)).toFixed(3)} ${(h * (1 + f * (.012 + o.p * .03))).toFixed(3)}) translate(-100 -186)`); }
    for (const o of M) { o.k += ((o.d.k || 0) - o.k) * .2; o.w.setAttribute('transform', `translate(${tk % 4 < 2 ? 0 : -5} ${(102 - o.k * 84).toFixed(1)})`); }
  },
});
})();
