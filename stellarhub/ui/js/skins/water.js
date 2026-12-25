/* Widget skin · Water. Four tanks; the water is how full each one is. Part of a modified StellarHub (GPL-3.0). */
'use strict';
(() => {
const K = SH.kit, D = 'pywebview-drag-region', H = 160;
/* the words are drawn twice, dark over the empty part and white under water, so they read at any level */
const tank = (k, n, w) => {
  const big = w > 100, words = c => `<g class="${c}"${c === 'lt' ? ` clip-path="url(#wc-${k})"` : ''}>${c === 'lt' && big ? '<circle class="bu a" cx="34" cy="150" r="5"/><circle class="bu b" cx="112" cy="154" r="7"/><circle class="bu c" cx="88" cy="152" r="4"/>' : ''}${big ? `<text class="nm" x="18" y="31">${n}</text><text class="wd" x="${w - 18}" y="31"></text><text class="tp" x="${w / 2}" y="101"><tspan class="v">—</tspan><tspan class="pc" dx="2">%</tspan></text><text class="wt" x="${w / 2}" y="138"></text>` : `<text class="nm s" x="${w / 2}" y="31">${n}</text><text class="tp s" x="${w / 2}" y="98"><tspan class="v">—</tspan></text><text class="wt" x="${w / 2}" y="122"></text>`}</g>`;
  return `<svg class="tk ${D}" data-top="${k}" data-e="${k}" viewBox="0 0 ${w} ${H}" width="${w}" height="${H}"><defs><clipPath id="wb-${k}"><rect width="${w}" height="${H}" rx="26"/></clipPath><clipPath id="wc-${k}"><path class="wp"/></clipPath></defs>
    <g clip-path="url(#wb-${k})"><rect class="gl" width="${w}" height="${H}"/><path class="w2"/><path class="wp w1"/>${words('dk')}${words('lt')}</g><rect class="ed" x="1" y="1" width="${w - 2}" height="${H - 2}" rx="25"/></svg>`;
};
let T = [];
SH.skins.add({
  id: 'water', name: ['水池', 'Water tanks'], w: 500, h: 204, fps: 20, sw: ['#ffffff', '#1c7ed6', '#8cc8f5'],
  html: ({ L, odo }) => `${tank('cpu', 'CPU', 156)}${tank('gpu', 'GPU', 156)}${tank('ram', L('内存', 'RAM'), 82)}${tank('vram', L('显存', 'VRAM'), 82)}${odo('od')}`,
  mount(r, d) { T = [...r.querySelectorAll('.tk')].map((e, i) => ({ e, k: e.dataset.e, d: d[e.dataset.e], w: +e.getAttribute('width'), v: e.querySelectorAll('.v'), wd: e.querySelectorAll('.wd'), wt: e.querySelectorAll('.wt'), p: e.querySelectorAll('.wp'), b: e.querySelector('.w2'), l: 0, ph: i * 1.7 })); },
  paint() {
    for (const o of T) {
      const x = o.d, mem = o.k.endsWith('ram'); o.to = mem ? x.k || 0 : x.p; o.e.dataset.lv = mem ? K.mtone(x) : K.tone(x);
      o.v.forEach(e => K.set(e, mem ? K.gb(x) : K.n(x))); o.wd.forEach(e => K.set(e, K.word(x))); o.wt.forEach(e => K.set(e, mem ? K.of(x) : `${K.w(x)} · ${K.t(x)}`));
    }
  },
  frame(dt) {
    for (const o of T) {
      if (o.to === undefined) continue; o.l = K.ease(o.l, o.to, dt); const big = o.w > 100, a = (big ? 2.5 : 1.6) + (o.k.endsWith('ram') ? 0 : o.d.p * 3.5); o.ph += dt * (1.2 + (o.d.p || .2) * 2.4);
      const s = K.wave(o.w, H, o.l, a, o.ph, big ? 21 : 13); o.p.forEach(e => e.setAttribute('d', s)); o.b.setAttribute('d', K.wave(o.w, H, o.l < .992 ? Math.min(.99, o.l + .025) : 1, a * 1.2, -o.ph * .8 + 2, big ? 25 : 15));
    }
  },
});
})();
