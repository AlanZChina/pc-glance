/* Widget skin · Moons. A full moon is 100 %. Part of a modified StellarHub (GPL-3.0). */
'use strict';
(() => {
const K = SH.kit, D = 'pywebview-drag-region', R = 82;
/* the lit part of the disc: half a circle and half an ellipse, so its area is the usage */
const phase = p => { if (p < .004) return 'M0 0'; if (p > .996) p = 1; const x = (Math.abs(1 - 2 * p) * R).toFixed(2); return `M${R} 0A${R} ${R} 0 0 1 ${R} ${R * 2}A${x} ${R} 0 0 ${p < .5 ? 0 : 1} ${R} 0Z`; };
const words = (n, c, k) => `<g class="${c}"${c === 'lt' ? ` clip-path="url(#mo-${k})"` : ''}><text class="nm" x="${R}" y="42">${n}</text><text class="tp" x="${R}" y="104"><tspan class="v">—</tspan><tspan class="pc" dx="1">%</tspan></text><text class="wt" x="${R}" y="132"></text></g>`;
const moon = (n, k) => `<svg class="mn ${D}" data-top="${k}" data-e="${k}" viewBox="0 0 164 164" width="164" height="164"><defs><clipPath id="mo-${k}"><path class="ph"/></clipPath></defs><circle class="nt" cx="${R}" cy="${R}" r="${R}"/>${words(n, 'dk', k)}<g clip-path="url(#mo-${k})"><circle class="li" cx="${R}" cy="${R}" r="${R}"/><g class="cr"><circle cx="122" cy="36" r="12"/><circle cx="142" cy="70" r="7"/><circle cx="126" cy="136" r="9"/><circle cx="38" cy="44" r="8"/><circle cx="26" cy="112" r="11"/><circle cx="66" cy="148" r="6"/></g></g>${words(n, 'lt', k)}</svg>`;
const row = (n, k) => `<div class="sr" data-m="${k}" data-top="${k}"><i>${n}</i><b>—</b><span>${'<s></s>'.repeat(10)}</span></div>`;
let E = [], M = [];
SH.skins.add({
  id: 'moon', name: ['月亮', 'Moons'], w: 506, h: 164, fps: 12, sw: ['#232946', '#ffe08a', '#ffffff'],
  html: ({ L, odo }) => `${moon('CPU', 'cpu')}${moon('GPU', 'gpu')}<div class="nc ${D}">${row(L('内存', 'RAM'), 'ram')}${row(L('显存', 'VRAM'), 'vram')}${odo('od')}</div>`,
  mount(r, d) {
    E = [...r.querySelectorAll('.mn')].map(e => ({ e, d: d[e.dataset.e], v: e.querySelectorAll('.v'), w: e.querySelectorAll('.wt'), p: e.querySelector('.ph'), l: 0, o: -1 }));
    M = [...r.querySelectorAll('.sr')].map(e => ({ e, d: d[e.dataset.m], s: [...e.querySelectorAll('s')], b: e.querySelector('b') }));
  },
  paint() {
    for (const o of E) { o.e.dataset.lv = K.tone(o.d); o.v.forEach(e => K.set(e, K.n(o.d))); o.w.forEach(e => K.set(e, `${K.w(o.d)} · ${K.t(o.d)}`)); }
    for (const { e, d: x, s, b } of M) { e.dataset.lv = x.lv; const n = Math.round((x.k || 0) * 10); s.forEach((h, i) => h.classList.toggle('on', i < n)); b.innerHTML = `${K.gb(x)}<small>${K.of(x)}</small>`; }
  },
  frame(dt) { for (const o of E) { o.l = K.ease(o.l, o.d.p || 0, dt, 2); if (Math.abs(o.l - o.o) > .002) { o.o = o.l; o.p.setAttribute('d', phase(o.l)); } } },
});
})();
