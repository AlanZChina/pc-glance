/* Widget skin · Racing dials. Needle and outer lamps: usage, 0 to 100 %. The five lamps above the hub come on at 50, 65, 75, 85 and
   95 %. Small gauge at the foot: temperature, 30 to 100 degrees. Part of a modified StellarHub (GPL-3.0). */
'use strict';
(() => {
const { heat, css, ok } = SH.skins, D = 'pywebview-drag-region', A0 = -130, A1 = 260;
const STOPS = [[45, [240, 243, 247]], [62, [240, 243, 247]], [74, [255, 176, 32]], [84, [255, 64, 52]]];
const LAMPS = [[50, '#3ddc84'], [65, '#3ddc84'], [75, '#ffb020'], [85, '#ffb020'], [95, '#ff3b30']];
const pt = (r, a) => { const t = a * Math.PI / 180; return [150 + Math.sin(t) * r, 150 - Math.cos(t) * r].map(x => x.toFixed(2)); };
const arc = (r, a, b) => `M${pt(r, a)}A${r} ${r} 0 ${Math.abs(b - a) > 180 ? 1 : 0} ${b > a ? 1 : 0} ${pt(r, b)}`;
function ticks() {
  let g = '';
  for (let i = 0; i <= 50; i++) {
    const a = A0 + A1 * i / 50, big = i % 5 === 0, mid = !big && i % 5 === 0, red = i >= 43;
    g += `<path d="M${pt(125, a)}L${pt(big ? 109 : 117.500, a)}" stroke="${red ? '#ff3b30' : big ? '#f4f6f9' : '#8b939e'}" stroke-width="${big ? 3.4 : 1.5}"/>`;
    if (big) { const [x, y] = pt(91, a); g += `<text x="${x}" y="${(+y + 6).toFixed(1)}" fill="${red ? '#ff6a60' : '#e6eaef'}" class="no">${i * 2}</text>`; }
  }
  return g;
}
/* the temperature gauge runs left to right along the foot, in the gap of the big scale */
const T0 = 215, T1 = 145;
const dial = (n, k) => `<div class="dl ${D}" data-top="${k}" data-e="${k}"><svg viewBox="0 0 300 300" class="${D}" fill="none">
  <circle cx="150" cy="150" r="148.500" fill="#14161a"/><circle cx="150" cy="150" r="145" stroke="#a7aeb8" stroke-width="4.500"/><path d="${arc(145, -78, 28)}" stroke="#f3f5f8" stroke-width="4.500"/><path d="${arc(145, 108, 206)}" stroke="#626a75" stroke-width="4.500"/><circle cx="150" cy="150" r="148" stroke="#2a2e34" stroke-width="1.400"/>
  <circle cx="150" cy="150" r="142" fill="#0a0b0d" stroke="#000" stroke-width="2"/><circle cx="150" cy="150" r="70" stroke="#1a1d22" stroke-width="1.200"/>
  <mask id="rc-${k}" maskUnits="userSpaceOnUse" x="0" y="0" width="300" height="300"><path d="${arc(133.5, A0, A0 + A1)}" pathLength="100" stroke="#fff" stroke-width="8" stroke-dasharray="1.500 .5"/></mask>
  <g mask="url(#rc-${k})"><path d="${arc(133.5, A0, A0 + A1)}" stroke="#1f2329" stroke-width="8"/><path class="ar" d="${arc(133.5, A0, A0 + A1)}" pathLength="100" stroke-dasharray="0 200" stroke-width="8"/></g>
  <g>${ticks()}</g><g class="lp">${LAMPS.map((_, i) => `<circle cx="${126 + i * 12}" cy="86" r="3.600"/>`).join('')}</g>
  <text x="150" y="116" class="nm">${n}</text>
  <path d="${arc(133.5, T0, T1)}" stroke="#1f2329" stroke-width="5"/><path d="${arc(133.5, T1 + 14, T1)}" stroke="#ff3b30" stroke-width="5"/>${[0, .25, .5, .75, 1].map(x => { const a = T0 + (T1 - T0) * x; return `<path d="M${pt(129, a)}L${pt(124, a)}" stroke="#8b939e" stroke-width="1.500"/>`; }).join('')}
  <text x="${pt(114, T0)[0]}" y="${+pt(114, T0)[1] + 2}" class="ch">C</text><text x="${pt(114, T1)[0]}" y="${+pt(114, T1)[1] + 2}" class="ch" fill="#ff6a60">H</text><path class="tm" d="M150 278L144.500 266.500H155.500Z" fill="#f4f6f9"/></svg>
  <svg viewBox="0 0 300 300" class="nd ${D}"><path d="M148.900 36H151.100L154.600 150V176A4.600 4.600 0 0 1 145.400 176V150Z" fill="#c9150f"/><path d="M150 36H151.100L154.600 150V176A4.600 4.600 0 0 1 150 180.600Z" fill="#ff4a3f"/></svg>
  <svg viewBox="0 0 300 300" class="hb ${D}" fill="none"><circle cx="150" cy="150" r="17" fill="#17191d" stroke="#0a0b0d" stroke-width="2"/><circle cx="150" cy="150" r="14.500" stroke="#8b939e" stroke-width="2"/><path d="${arc(14.5, -80, 20)}" stroke="#f3f5f8" stroke-width="2"/><circle cx="150" cy="150" r="5" fill="#30353c"/><text x="150" y="217" class="tp">—</text><text x="150" y="243" class="wt">—</text></svg></div>`;
const tank = (n, k) => `<div class="mb" data-m="${k}" data-top="${k}"><i>${n}</i><b>—</b><div class="tr">${'<s></s>'.repeat(12)}</div></div>`;
let E = [], M = [], O = null;
SH.skins.add({
  id: 'race', name: ['赛车仪表', 'Racing dials'], w: 720, h: 304, fps: 50, sw: ['#0c0d0f', '#ff2d26', '#eef1f5'],
  html: ({ L, odo }) => `${dial('CPU', 'cpu')}<div class="md ${D}">${tank(L('内存', 'RAM'), 'ram')}${tank(L('显存', 'VRAM'), 'vram')}${odo('od')}</div>${dial('GPU', 'gpu')}`,
  mount(r, d) {
    E = [...r.querySelectorAll('.dl')].map(e => ({ d: d[e.dataset.e], ar: e.querySelector('.ar'), t: e.querySelector('.tp'), w: e.querySelector('.wt'), nd: e.querySelector('.nd'), tm: e.querySelector('.tm'), lp: [...e.querySelectorAll('.lp circle')], x: 0, v: 0, sh: '' }));
    M = [...r.querySelectorAll('.mb')].map(e => ({ e, d: d[e.dataset.m], s: [...e.querySelectorAll('s')], b: e.querySelector('b') })); O = r.querySelector('.od .sp b');
  },
  paint(d) {
    for (const o of E) {
      const { load, watt, temp, hot } = o.d, c = css(heat(hot, STOPS)); o.s = 1;
      o.t.textContent = ok(load) ? Math.round(load) + '%' : '—'; o.t.style.fill = c; o.w.textContent = `${ok(watt) ? Math.round(watt) + ' W' : '—'}   ${ok(temp) ? Math.round(temp) + '°' : ''}`;
      o.ar.style.stroke = c; o.ar.setAttribute('stroke-dasharray', `${(o.d.p * 100).toFixed(1)} 200`); o.lp.forEach((e, i) => { e.style.fill = (load || 0) >= LAMPS[i][0] ? LAMPS[i][1] : '#23272d'; });
      const x = Math.max(0, Math.min(1, ((temp || 30) - 30) / 70)); o.tm.style.transform = `rotate(${((.5 - x) * 70).toFixed(1)}deg)`; o.tm.style.fill = temp >= 86 ? '#ff3b30' : '#f4f6f9';
    }
    for (const { e, d: m, s, b } of M) { e.dataset.lv = m.lv; const n = Math.round((m.k || 0) * 12); s.forEach((x, i) => x.classList.toggle('on', i < n)); b.innerHTML = m.k === null ? '—' : `${Math.round(m.u)}<small>/${m.full}G</small>`; }
    /* an odometer: a wheel per digit, tenths on a white one */
    if (O) O.innerHTML = d.perDay === null ? '—' : [...d.perDay.toFixed(1).padStart(4, '0')].map(ch => ch === '.' ? '<u></u>' : `<s>${ch}</s>`).join('');
  },
  /* the needle has weight: it overshoots a little, and trembles when the load is high */
  frame(dt, _, now) {
    for (const o of E) {
      if (!o.s) continue; const to = o.d.p; if (SH.effInt() === 'min') { o.x = to; o.v = 0; } /* one frame a second: straight there */ for (let i = 0; i < 2; i++) { o.v += ((to - o.x) * 60 - o.v * 9) * dt / 2; o.x += o.v * dt / 2; }
      const a = (A0 + A1 * Math.max(-.012, Math.min(1.02, o.x)) + Math.sin(now * 41) * o.d.p * o.d.p * .45).toFixed(2); if (a !== o.sh) { o.sh = a; o.nd.style.transform = `rotate(${a}deg)`; }
    }
  },
});
})();
