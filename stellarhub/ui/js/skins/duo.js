/* Widget skin · Blue and pink. Two of them, hand in hand; the colour rises with the usage. Part of a modified StellarHub (GPL-3.0). */
'use strict';
(() => {
const { ok } = SH.skins, K = SH.kit, D = 'pywebview-drag-region', BODY = 'M14 178Q4 178 4 167V85A81 81 0 0 1 166 85V167Q166 178 156 178Z';
const face = `<ellipse class="ck" cx="36" cy="84" rx="11" ry="7"/><ellipse class="ck" cx="134" cy="84" rx="11" ry="7"/>
  <g class="f f0"><path d="M50 68Q58 75 66 68M104 68Q112 75 120 68"/><path d="M80 82Q85 85 90 82"/></g>
  <g class="f f1"><g class="ey"><circle cx="58" cy="68" r="6.500"/><circle cx="112" cy="68" r="6.500"/></g><path d="M75 78Q85 90 95 78"/></g>
  <g class="f f2"><path d="M50 60L65 68L50 76M120 60L105 68L120 76"/><path d="M76 84Q80.500 78 85 84T94 84"/><path class="sw" d="M146 38Q137 52 146 56Q155 52 146 38Z"/></g>
  <g class="f f3"><path d="M50 60L66 76M66 60L50 76M104 60L120 76M120 60L104 76"/><ellipse class="mo" cx="85" cy="86" rx="9" ry="7"/></g>`;
const hat = { cpu: '<path class="lf" d="M85 6Q82 -14 62 -17Q62 1 85 6ZM85 6Q88 -20 112 -20Q110 2 85 6Z"/>', gpu: '<path class="bw" d="M118 12L92 -4Q88 12 96 26ZM118 12L146 2Q148 20 136 32Z"/><circle class="bk" cx="118" cy="13" r="8"/>' };
const who = (k, n, x, a) => `<g class="who w-${k}" data-top="${k}" data-e="${k}" transform="translate(${x} 34)"><g transform="rotate(${a} 85 178)"><g class="sq"><path class="bd" d="${BODY}"/><g clip-path="url(#du-${k})"><path class="fl"/></g>${hat[k]}${face}<text class="tp" x="85" y="138"><tspan class="v">—</tspan><tspan class="pc" dx="1">%</tspan></text><text class="wt" x="85" y="163"><tspan class="nm">${n}</tspan><tspan class="r" dx="6"></tspan></text></g></g></g>`;
const row = (n, k) => `<div class="hr ${D}" data-m="${k}" data-top="${k}"><i>${n}</i><span>${'<s>♥\uFE0E</s>'.repeat(10)}</span><b>—</b></div>`;
let E = [], M = [];
SH.skins.add({
  id: 'duo', name: ['情侣蓝粉', 'Blue and pink'], w: 520, h: 262, fps: 20, sw: ['#7db4ff', '#ff8fb3', '#ffffff'],
  html: ({ L, odo }) => `<svg class="${D}" viewBox="0 0 520 218" width="520" height="218"><defs><clipPath id="du-cpu"><path d="${BODY}"/></clipPath><clipPath id="du-gpu"><path d="${BODY}"/></clipPath></defs>
    ${who('cpu', 'CPU', 28, 4)}${who('gpu', 'GPU', 322, -4)}<g class="arm"><path class="a1" d="M196 172Q226 196 254 172"/><path class="a2" d="M324 172Q294 196 266 172"/></g><path class="fh" d="M260 38C246 28 244 21 244 17A8 8 0 0 1 260 15A8 8 0 0 1 276 17C276 21 274 28 260 38Z"/></svg>
    <div class="ht"><svg viewBox="0 0 112 100"><path d="M56 97C14 66 3 46 3 31A27 27 0 0 1 56 24A27 27 0 0 1 109 31C109 46 98 66 56 97Z"/></svg>${odo('od')}</div>${row(L('内存', 'RAM'), 'ram')}${row(L('显存', 'VRAM'), 'vram')}`,
  mount(r, d) {
    E = [...r.querySelectorAll('.who')].map((e, i) => ({ e, d: d[e.dataset.e], v: e.querySelector('.v'), r: e.querySelector('.r'), f: e.querySelector('.fl'), s: e.querySelector('.sq'), l: 0, ph: i * 1.6, wp: i * 2 })); this.ht = r.querySelector('.ht');
    M = [...r.querySelectorAll('.hr')].map(e => ({ e, d: d[e.dataset.m], s: [...e.querySelectorAll('s')], b: e.querySelector('b') }));
  },
  paint(d) {
    for (const o of E) { const x = o.d, t = K.tone(x); o.m = t === 2 ? 3 : t === 1 ? 2 : x.load < 15 ? 0 : 1; o.e.dataset.mood = o.m; K.set(o.v, K.n(x)); K.set(o.r, K.wt(x)); }
    for (const { e, d: x, s, b } of M) { e.dataset.lv = x.lv; const n = Math.round((x.k || 0) * 10); s.forEach((h, i) => h.classList.toggle('on', i < n)); b.innerHTML = `${K.gb(x)}<small>${K.of(x)}</small>`; }
    this.ht.style.setProperty('--bt', (1.5 - .9 * Math.max(d.cpu.p, d.gpu.p)).toFixed(2) + 's');
  },
  frame(dt) {
    for (const o of E) {
      if (o.m === undefined) continue; const p = o.d.p; o.l = K.ease(o.l, p, dt); o.ph += dt * (1.6 + p * 6); o.wp += dt * (1 + p * 3); o.f.setAttribute('d', K.wave(170, 178, o.l, 2 + p * 3, o.wp, 24));
      const s = Math.sin(o.ph) * (.008 + p * .012); o.s.setAttribute('transform', `translate(85 178) scale(${(1 - s).toFixed(4)} ${(1 + s).toFixed(4)}) translate(-85 -178)`);
    }
  },
});
})();
