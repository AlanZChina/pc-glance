/* Widget skin · Flower pots. Ten petals are 100 %; the pot is the memory. Part of a modified StellarHub (GPL-3.0). */
'use strict';
(() => {
const { ok } = SH.skins, K = SH.kit, D = 'pywebview-drag-region', P = 'M0 -30C-24 -48 -23 -90 0 -92C23 -90 24 -48 0 -30Z';
const pot = (k, n) => `<g class="po" data-top="${k}" data-m="${k}"><path class="pb" d="M12 14H112L102 74Q101 80 94 80H30Q23 80 22 74Z"/><g clip-path="url(#fp-${k})"><rect class="pf" x="0" width="124" height="80"/></g><rect class="rim" x="2" y="0" width="120" height="18" rx="6"/><text class="pn" x="62" y="40">${n}</text><text class="pv" x="62" y="64"><tspan class="v">—</tspan><tspan class="of" dx="1"></tspan></text></g>`;
const plant = (k, n, m, mn, x) => `<g transform="translate(${x} 0)"><path class="stem" d="M94 170V232"/><path class="leaf" d="M94 222Q62 226 50 200Q82 194 94 222ZM94 222Q126 226 138 200Q106 194 94 222Z"/>
  <g class="fw w-${k}" data-top="${k}" data-e="${k}"><circle cx="94" cy="94" r="92" fill="transparent"/><g class="sway">${Array.from({ length: 10 }, (_, i) => `<g transform="translate(94 94) rotate(${i * 36 + 18})"><path class="p0" d="${P}"/><path class="p1" d="${P}"/></g>`).join('')}</g><circle class="ce" cx="94" cy="94" r="39"/><text class="tp" x="94" y="98"><tspan class="v">—</tspan><tspan class="pc">%</tspan></text><text class="nm" x="94" y="117">${n}</text></g>
  <g class="tag"><rect x="44" y="184" width="100" height="24" rx="12"/><text class="wt" x="94" y="201"></text></g><g transform="translate(32 222)">${pot(m, mn)}</g></g>`;
let E = [], M = [];
SH.skins.add({
  id: 'flower', name: ['小花盆', 'Flower pots'], w: 480, h: 304, fps: 15, sw: ['#ffc53d', '#748ffc', '#e08e62'],
  html: ({ L, odo }) => `<svg class="${D}" viewBox="0 0 480 304" width="480" height="304"><defs>${['ram', 'vram'].map(k => `<clipPath id="fp-${k}"><path d="M12 14H112L102 74Q101 80 94 80H30Q23 80 22 74Z"/></clipPath>`).join('')}</defs><path class="post" d="M240 290V303"/>${plant('cpu', 'CPU', 'ram', L('内存', 'RAM'), 0)}${plant('gpu', 'GPU', 'vram', L('显存', 'VRAM'), 292)}</svg>${odo('od')}`,
  mount(r, d) {
    E = [...r.querySelectorAll('.fw')].map((e, i) => ({ e, d: d[e.dataset.e], v: e.querySelector('.v'), w: e.parentNode.querySelector('.wt'), p: [...e.querySelectorAll('.p1')], s: e.querySelector('.sway'), l: 0, ph: i * 2 }));
    M = [...r.querySelectorAll('.po')].map(e => ({ e, d: d[e.dataset.m], v: e.querySelector('.v'), o: e.querySelector('.of'), f: e.querySelector('.pf') }));
  },
  paint() {
    for (const o of E) { o.e.dataset.lv = K.tone(o.d); K.set(o.v, K.n(o.d)); K.set(o.w, `${K.w(o.d)} · ${K.t(o.d)}`); }
    for (const { e, d: x, v, o, f } of M) { e.dataset.lv = x.lv; K.set(v, K.gb(x)); K.set(o, K.of(x)); f.style.transform = `translateY(${(80 - 62 * (x.k || 0)).toFixed(1)}px)`; }
  },
  frame(dt) {
    for (const o of E) {
      o.l = K.ease(o.l, o.d.p || 0, dt); const n = o.l * 10; if (Math.abs(n - (o.n ?? -1)) > .01) { o.n = n; o.p.forEach((e, i) => { const f = Math.max(0, Math.min(1, n - i)); e.setAttribute('transform', `scale(${f < .02 ? 0 : (.45 + .55 * f).toFixed(3)})`); }); }
      o.ph += dt * (.8 + (o.d.p || 0) * 3.4); o.s.setAttribute('transform', `rotate(${(Math.sin(o.ph) * (2 + (o.d.p || 0) * 5)).toFixed(2)} 94 94)`);
    }
  },
});
})();
