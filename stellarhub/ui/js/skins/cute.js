/* Widget skin · Desk pets. They type as fast as the usage, and their mood is the temperature. Part of a modified StellarHub (GPL-3.0). */
'use strict';
(() => {
const { ok, step } = SH.skins, D = 'pywebview-drag-region', INK = '#4b3a35';
const STOPS = [[45, [88, 186, 122]], [60, [74, 144, 217]], [68, [74, 144, 217]], [76, [240, 138, 48]], [88, [228, 62, 52]]];
const EARS = {
  cpu: `<path d="M52 92L56 34Q58 28 64 32L98 58Z" fill="#f6b26b"/><path d="M168 92L164 34Q162 28 156 32L122 58Z" fill="#f6b26b"/><path d="M64 70L66 47L82 60Z" fill="#ffd9d0" stroke="none"/><path d="M156 70L154 47L138 60Z" fill="#ffd9d0" stroke="none"/>`,
  gpu: `<circle cx="62" cy="56" r="21" fill="#4a4550"/><circle cx="158" cy="56" r="21" fill="#4a4550"/>`,
};
const COAT = {
  cpu: `<path d="M90 48Q110 40 130 48L125 72Q110 78 95 72Z" fill="#f6b26b" stroke="none"/><path d="M101 48V62M110 46V66M119 48V62" stroke="#d98f45" stroke-width="4"/>`,
  gpu: `<ellipse cx="83" cy="103" rx="17" ry="20" transform="rotate(22 83 103)" fill="#4a4550" stroke="none"/><ellipse cx="137" cy="103" rx="17" ry="20" transform="rotate(-22 137 103)" fill="#4a4550" stroke="none"/>`,
};
/* four faces: asleep, happy, busy, too hot */
const face = k => { const w = k === 'gpu' ? '#fff' : INK; return `
  <g class="f f0" stroke="${w}"><path d="M74 104Q83 111 92 104M128 104Q137 111 146 104"/><path d="M106 122Q110 125 114 122" stroke="${INK}"/></g>
  <g class="f f1"><circle cx="83" cy="103" r="7" fill="${w}" stroke="none"/><circle cx="137" cy="103" r="7" fill="${w}" stroke="none"/><path d="M99 120Q104.500 128 110 120Q115.500 128 121 120"/></g>
  <g class="f f2"><circle cx="83" cy="105" r="6" fill="${w}" stroke="none"/><circle cx="137" cy="105" r="6" fill="${w}" stroke="none"/><path d="M72 88L92 93M148 88L128 93" ${k === 'gpu' ? 'stroke="#4b3a35"' : ''}/><path d="M102 124H118"/><path class="sw" d="M172 84Q164 97 172 100Q180 97 172 84Z" fill="#8fd0f5" stroke-width="3"/></g>
  <g class="f f3"><path d="M75 96L91 110M91 96L75 110M129 96L145 110M145 96L129 110" stroke="${w}"/><ellipse cx="110" cy="126" rx="10" ry="8" fill="#e4574c"/><path d="M106 129H114" stroke="#ffb3aa" stroke-width="5"/><path class="st1" d="M66 26Q58 18 66 10T66 -4M154 26Q146 18 154 10T154 -4" stroke="#e4574c" stroke-width="5"/></g>`; };
const pet = (n, k) => `<div class="pt0 ${D}" data-top="${k}" data-e="${k}"><div class="bb"><b class="tp">—</b><span><i>${n}</i><em class="wt">—</em></span></div>
  <svg viewBox="0 0 220 210" class="${D}"><g fill="none" stroke="${INK}" stroke-width="5" stroke-linecap="round" stroke-linejoin="round">
  <path d="M58 212Q52 142 110 142Q168 142 162 212Z" fill="${k === 'cpu' ? '#fff3dc' : '#4a4550'}"/><g class="hd0"><g fill="none">${EARS[k]}</g><ellipse cx="110" cy="100" rx="68" ry="55" fill="${k === 'cpu' ? '#fff3dc' : '#ffffff'}"/>${COAT[k]}
  <ellipse class="ck" cx="62" cy="120" rx="10" ry="6" stroke="none"/><ellipse class="ck" cx="158" cy="120" rx="10" ry="6" stroke="none"/>${face(k)}</g><text class="zz" x="168" y="52">z</text><text class="zz b" x="184" y="34">z</text>
  <path d="M40 194H180L190 208H30Z" fill="#d9dee6"/><path d="M52 201H168" stroke="#9aa5b4" stroke-dasharray="7 7"/>
  <g class="pw l"><ellipse cx="80" cy="186" rx="17" ry="13" fill="${k === 'cpu' ? '#fff3dc' : '#7b7484'}"/></g><g class="pw r"><ellipse cx="140" cy="186" rx="17" ry="13" fill="${k === 'cpu' ? '#fff3dc' : '#7b7484'}"/></g></g></svg></div>`;
const jar = (n, k) => `<div class="jr" data-m="${k}" data-top="${k}"><div class="gl"></div><b>—</b><i>${n}</i></div>`;
let E = [], M = [];
SH.skins.add({
  id: 'cute', name: ['猫和熊猫', 'Desk pets'], w: 600, h: 356, fps: 20, sw: ['#f6b26b', '#8fd0f5', '#fff3dc'],
  html: ({ L, odo }) => `${pet('CPU', 'cpu')}<div class="jars ${D}">${jar(L('内存', 'RAM'), 'ram')}${jar(L('显存', 'VRAM'), 'vram')}</div>${pet('GPU', 'gpu')}<div class="tb ${D}"></div>${odo('od')}`,
  mount(r, d) {
    E = [...r.querySelectorAll('.pt0')].map((e, i) => ({ e, d: d[e.dataset.e], t: e.querySelector('.tp'), w: e.querySelector('.wt'), l: e.querySelector('.pw.l'), r: e.querySelector('.pw.r'), h: e.querySelector('.hd0'), ph: i * 2 }));
    M = [...r.querySelectorAll('.jr')].map(e => ({ e, d: d[e.dataset.m], per: e.dataset.m === 'ram' ? 4 : 1, g: e.querySelector('.gl'), b: e.querySelector('b'), n: -1 }));
  },
  paint() {
    for (const o of E) {
      const t = o.d.temp, h = o.d.hot, m = h > 82 ? 3 : h > 67 ? 2 : h < 46 && o.d.p < .2 ? 0 : 1; o.m = m; o.e.dataset.mood = m; o.e.style.setProperty('--h', step(h, STOPS));
      o.t.classList.toggle('c3', o.d.load >= 99.5); o.t.innerHTML = ok(o.d.load) ? `${Math.round(o.d.load)}<small>%</small>` : '—'; o.w.textContent = `${ok(o.d.watt) ? Math.round(o.d.watt) + 'W' : '—'} ${ok(t) ? Math.round(t) + '°' : ''}`;
    }
    /* one sweet per 4 GB of RAM or 1 GB of video memory */
    for (const o of M) { const { k, u, t, full, lv } = o.d; o.e.dataset.lv = lv; if (k === null) { o.b.textContent = '—'; continue; } const N = Math.max(4, Math.min(24, Math.round(t / o.per))), n = Math.round(k * N); if (n !== o.n) { o.n = n; o.g.innerHTML = Array.from({ length: n }, (_, i) => `<s class="c${(i * 7 + 3) % 5}"></s>`).join(''); } o.b.innerHTML = `${Math.round(u)}<small>/${full}G</small>`; }
  },
  frame(dt) {
    for (const o of E) {
      if (o.m === undefined) continue; o.ph += dt * (o.m === 0 ? 0 : 3 + o.d.p * 22); const s = Math.sin(o.ph), a = o.m === 0 ? 0 : 1;
      o.l.setAttribute('transform', `translate(0 ${(a * Math.min(0, s) * 15).toFixed(1)})`); o.r.setAttribute('transform', `translate(0 ${(a * Math.min(0, -s) * 15).toFixed(1)})`);
      const b = o.m === 0 ? Math.sin(performance.now() / 900) * 2 + 7 : Math.abs(s) * 2.5; o.h.setAttribute('transform', `translate(0 ${b.toFixed(1)})`);
    }
  },
});
})();
