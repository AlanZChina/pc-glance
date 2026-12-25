/* Widget skin · Bubble tea. The tea is the usage, the pearls are the memory. Part of a modified StellarHub (GPL-3.0). */
'use strict';
(() => {
const K = SH.kit, D = 'pywebview-drag-region', CUP = 'M4 0H140L124 160Q122 172 110 172H34Q22 172 20 160Z';
/* where the pearls lie: rows of 6, 5 and 5 from the bottom */
const PL = [[6, 160, 37, 14], [5, 146, 43, 14.5], [5, 132, 42, 15]].flatMap(([n, y, x, s], r) => Array.from({ length: n }, (_, i) => [x + i * s, y - (i * 7 + r * 3) % 4]));
const cup = (n, k, mn, m, x, c) => `<g class="cup w-${k}" data-e="${k}" transform="translate(${x} 0)"><g data-top="${k}"><path class="straw" d="M84 56L100 4H116L98 56Z"/><path class="dome" d="M8 58Q10 26 44 26H100Q134 26 136 58Z"/><g transform="translate(0 64)"><path class="in" d="${CUP}"/><g clip-path="url(#bo-${k})"><path class="tea"/></g><path class="ed" d="${CUP}"/></g><rect class="rim" x="-2" y="54" width="148" height="14" rx="7"/></g>
  <g class="pe" data-top="${m}" data-m="${m}" transform="translate(0 64)"><rect x="24" y="122" width="96" height="48" fill="transparent"/>${PL.map(([a, b]) => `<circle cx="${a}" cy="${b}" r="6.700"/>`).join('')}</g>
  <g class="st" data-top="${k}" transform="translate(0 64)"><rect x="17" y="30" width="110" height="80" rx="20"/><text class="nm" x="72" y="50">${n}</text><text class="tp" x="72" y="82"><tspan class="v">—</tspan><tspan class="pc" dx="1">%</tspan></text><text class="wt" x="72" y="101"></text></g>
  <g class="cs" data-top="${m}" data-m="${m}"><rect x="7" y="244" width="130" height="30" rx="15"/><text x="72" y="264"><tspan>${mn}</tspan><tspan class="mv" dx="6"></tspan><tspan class="mo"></tspan></text></g></g>`;
let E = [], M = [];
SH.skins.add({
  id: 'boba', name: ['奶茶', 'Bubble tea'], w: 440, h: 278, fps: 15, sw: ['#d9a878', '#a9cf8f', '#4a2c22'],
  html: ({ L, odo }) => `<svg class="${D}" viewBox="0 0 440 278" width="440" height="278"><defs>${['cpu', 'gpu'].map(k => `<clipPath id="bo-${k}"><path d="${CUP}"/></clipPath>`).join('')}</defs>${cup('CPU', 'cpu', L('内存', 'RAM'), 'ram', 4)}${cup('GPU', 'gpu', L('显存', 'VRAM'), 'vram', 292)}<path class="rc" d="M162 92H278V226L268.300 218L258.700 226L249 218L239.300 226L229.700 218L220 226L210.300 218L200.700 226L191 218L181.300 226L171.700 218L162 226Z"/></svg><div class="rt ${D}">${L('小票', 'Receipt')}</div>${odo('od')}`,
  mount(r, d) {
    E = [...r.querySelectorAll('.cup')].map((e, i) => ({ e, d: d[e.dataset.e], v: e.querySelector('.v'), w: e.querySelector('.wt'), t: e.querySelector('.tea'), g: e.querySelector('.pe'), l: 0, ph: i * 2 }));
    M = [...r.querySelectorAll('.pe')].map(e => { const c = e.parentNode.querySelector('.cs'); return { e, c, d: d[e.dataset.m], p: [...e.querySelectorAll('circle')], v: c.querySelector('.mv'), o: c.querySelector('.mo') }; });
  },
  paint() {
    for (const o of E) { o.e.dataset.lv = K.tone(o.d); K.set(o.v, K.n(o.d)); K.set(o.w, K.wt(o.d)); }
    for (const { c, d: x, p, v, o } of M) { c.dataset.lv = x.lv; const n = Math.round((x.k || 0) * p.length); p.forEach((h, i) => h.classList.toggle('on', i < n)); K.set(v, K.gb(x)); K.set(o, K.of(x)); }
  },
  frame(dt) {
    for (const o of E) { const p = o.d.p || 0; o.l = K.ease(o.l, p, dt); o.ph += dt * (1 + p * 4); o.t.setAttribute('d', K.wave(144, 172, o.l, 1.5 + p * 3, o.ph, 20)); o.g.setAttribute('transform', `translate(${(Math.sin(o.ph * 2.3) * p * 1.6).toFixed(2)} ${(64 - Math.abs(Math.sin(o.ph * 1.7)) * p * 2.5).toFixed(2)})`); }
  },
});
})();
