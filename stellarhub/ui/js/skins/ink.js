/* Widget skin · Ink wash. Two brush rings on a hanging scroll: the ring closes as the usage grows, its ink takes the colour of
   the temperature. Bamboo for the memory, a red seal for the electricity. Part of a modified StellarHub (GPL-3.0). */
'use strict';
(() => {
const { ok, step } = SH.skins, D = 'pywebview-drag-region', TAU = Math.PI * 2, N = 8;
const STOPS = [[45, [74, 112, 84]], [60, [44, 74, 108]], [68, [44, 74, 108]], [76, [176, 104, 24]], [88, [179, 38, 30]]];
let seed = 11; const R = () => (seed = seed * 16807 % 2147483647) / 2147483647;
/* the hairs of the brush: place across the stroke, width, darkness, where each one runs dry */
const HAIR = Array.from({ length: 40 }, (_, i) => ({ o: i / 39 * 2 - 1 + (R() - .5) * .05, w: .8 + R() * 1.7, a: .45 + R() * .5, s: R() * .1, e: R() ** 2 * .5, d: R(), k: R() * 6 }));
const ring = (n, k) => `<div class="ik-r ${D}" data-top="${k}" data-e="${k}"><canvas width="440" height="440" class="${D}"></canvas><i>${n}</i><b class="ik-n">—</b><span class="ik-s">—</span></div>`;
const cane = (n, k) => `<div class="ik-c" data-m="${k}" data-top="${k}"><div class="ik-st">${'<s></s>'.repeat(N)}<svg viewBox="0 0 40 60"><path d="M2 50Q18 40 30 18Q26 42 2 50ZM6 34Q14 22 14 4Q22 22 6 34Z"/></svg></div><b>—</b><i>${n}</i></div>`;
function draw(g, p, c) {
  g.clearRect(0, 0, 440, 440); g.lineCap = 'round'; g.strokeStyle = 'rgba(40,38,34,.1)'; g.lineWidth = 27; g.beginPath(); g.arc(220, 220, 168, 0, TAU); g.stroke(); if (p < .004) return;
  const a0 = -2.1, A = p * TAU * .985; g.strokeStyle = c;
  for (const h of HAIR) {
    const end = A - Math.min(h.e, A * .4), st = .05; g.globalAlpha = h.a; g.lineWidth = h.w * 1.7; let pen = false; g.beginPath();
    for (let a = h.s * Math.min(1, A); a <= end; a += st) {
      const u = a / TAU, dry = u > .3 && Math.sin(a * 9 + h.k) * .5 + .5 < (u - .3) * 1.05 * h.d; if (dry) { pen = false; continue; }
      const T = 27 - u * 13 + Math.sin(a * 2.3) * 2.4, r = 168 + h.o * T / 2 * 1.15 + Math.sin(a * 1.7) * 2.6, x = 220 + Math.cos(a0 + a) * r, y = 220 + Math.sin(a0 + a) * r;
      if (pen) g.lineTo(x, y); else { g.moveTo(x, y); pen = true; }
    }
    g.stroke();
  }
  g.globalAlpha = 1;
}
let E = [], M = [];
SH.skins.add({
  id: 'ink', name: ['水墨卷轴', 'Ink scroll'], w: 660, h: 340, fps: 20, sw: ['#f3efe4', '#1e1c19', '#b3261e'],
  html: ({ L, more, odo }) => `<div class="ik-p ${D}"><div class="ik-h ${D}"></div><div class="ik-b ${D}"></div>${ring(L('处理器', 'CPU'), 'cpu')}<div class="ik-m ${D}">${cane(L('内存', 'RAM'), 'ram')}${cane(L('显存', 'VRAM'), 'vram')}</div>${ring(L('显卡', 'GPU'), 'gpu')}<div class="ik-f ${D}">${more}</div>${odo('ik-od')}</div><u class="ik-ro l ${D}"></u><u class="ik-ro ${D}"></u>`,
  mount(r, d) {
    E = [...r.querySelectorAll('.ik-r')].map(e => ({ e, d: d[e.dataset.e], g: e.querySelector('canvas').getContext('2d'), n: e.querySelector('.ik-n'), s: e.querySelector('.ik-s'), p: 0, was: '' }));
    M = [...r.querySelectorAll('.ik-c')].map(e => ({ e, d: d[e.dataset.m], b: e.querySelector('b'), s: [...e.querySelectorAll('s')].reverse() }));
  },
  paint() {
    for (const o of E) { const { load, temp, watt } = o.d; o.c = step(o.d.hot, STOPS); o.e.style.setProperty('--h', o.c); o.n.classList.toggle('c3', load >= 99.5); o.n.innerHTML = ok(load) ? `${Math.round(load)}<small>%</small>` : '—'; o.s.innerHTML = `${ok(watt) ? Math.round(watt) + ' W' : '—'}<em>${ok(temp) ? Math.round(temp) + '°' : ''}</em>`; }
    for (const { e, d, b, s } of M) { e.dataset.lv = d.lv; if (d.k === null) { b.textContent = '—'; continue; } s.forEach((x, i) => { x.style.setProperty('--q', Math.max(0, Math.min(1, d.k * N - i)).toFixed(2)); }); b.innerHTML = `${Math.round(d.u)}<small>/${d.full}G</small>`; }
  },
  frame(dt) { for (const o of E) { if (!o.c) continue; o.p += (o.d.p - o.p) * Math.min(1, dt * 4); if (Math.abs(o.d.p - o.p) < .003) o.p = o.d.p; const k = o.p.toFixed(3) + o.c; if (k !== o.was) { o.was = k; draw(o.g, o.p, o.c); } } },
});
})();
