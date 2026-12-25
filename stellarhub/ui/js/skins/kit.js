/* Small helpers shared by the flat skins (water, couple, flowers, moons, bubble tea, batteries, digital watch, flip clock).
   Part of a modified StellarHub (GPL-3.0). */
'use strict';
(() => {
const { ok, L } = SH.skins;
/* 0 calm, 1 nearly full, 2 full: by how full it is, or by real heat */
const tone = x => { const l = x.load || 0, t = ok(x.temp) ? x.temp : 0; return l >= 95 || t >= 90 ? 2 : l >= 80 || t >= 82 ? 1 : 0; };
SH.kit = {
  tone, mtone: x => x.lv === 'red' ? 2 : x.lv === 'hot' ? 1 : 0,
  n: x => ok(x.load) ? String(Math.round(x.load)) : '—',
  w: x => ok(x.watt) ? Math.round(x.watt) + 'W' : '—', t: x => ok(x.temp) ? Math.round(x.temp) + '°' : '—',
  wt: x => `${SH.kit.w(x)} ${ok(x.temp) ? Math.round(x.temp) + '°' : ''}`.trim(),
  gb: x => x.k === null || x.k === undefined ? '—' : String(Math.round(x.u)), of: x => x.full ? `/${x.full}G` : '',
  word: x => { const l = x.load || 0; return tone(x) === 2 && l < 95 ? L('太热', 'Hot') : l >= 95 ? L('满了', 'Full') : l >= 80 ? L('快满了', 'Nearly full') : l >= 15 ? L('正常', 'Normal') : L('很空', 'Free'); },
  /* a water surface: everything under it, closed at the bottom. lev 0 to 1 */
  wave(w, h, lev, amp, ph, len) {
    const a = Math.min(amp, lev * h * .5), y = lev > .992 ? -amp : h * (1 - lev); let s = `M0 ${h}`;
    for (let i = 0; i <= 12; i++) { const x = w * i / 12; s += `L${x.toFixed(1)} ${(y + a * Math.sin(x / len + ph)).toFixed(1)}`; }
    return s + `L${w} ${h}Z`;
  },
  ease: (a, b, dt, k = 2.4) => a + (b - a) * Math.min(1, dt * k),
  set(e, s) { if (e.textContent !== s) e.textContent = s; },
};
})();
