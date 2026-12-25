/* Widget skin · Pixel ships. 160 x 92 dots, drawn 12 times a second. Part of a modified StellarHub (GPL-3.0). */
'use strict';
(() => {
const { ok } = SH.skins, D = 'pywebview-drag-region', W = 160, H = 92;
const P = { bg: '#15172b', line: '#3b4275', dim: '#2a2f55', ink: '#f4f4f4', mute: '#94a3c8', g: '#38d973', b: '#41a6f6', o: '#ffa300', r: '#ff3b52', y: '#ffe14d' };
const tone = t => !ok(t) || t < 55 ? P.g : t < 70 ? P.b : t < 82 ? P.o : P.r;
/* letters 5 dots tall, as wide as they need: one number (bits) per row, then the width */
const n3 = (...a) => [a, 3], F = { 0: n3(7, 5, 5, 5, 7), 1: n3(2, 6, 2, 2, 7), 2: n3(7, 1, 7, 4, 7), 3: n3(7, 1, 7, 1, 7), 4: n3(5, 5, 7, 1, 1), 5: n3(7, 4, 7, 1, 7), 6: n3(7, 4, 7, 5, 7), 7: n3(7, 1, 2, 2, 2), 8: n3(7, 5, 7, 5, 7), 9: n3(7, 5, 7, 1, 7),
  A: n3(2, 5, 7, 5, 5), C: n3(7, 4, 4, 4, 7), D: n3(6, 5, 5, 5, 6), G: n3(7, 4, 5, 5, 7), H: n3(5, 5, 7, 5, 5), K: n3(5, 5, 6, 5, 5), P: n3(7, 5, 7, 4, 4), R: n3(7, 5, 6, 5, 5), U: n3(5, 5, 5, 5, 7), V: n3(5, 5, 5, 5, 2), Y: n3(5, 5, 2, 2, 2),
  M: [[17, 27, 21, 17, 17], 5], W: [[17, 17, 21, 21, 10], 5], '%': n3(5, 1, 2, 4, 5), '/': n3(1, 1, 2, 4, 4), '.': [[0, 0, 0, 0, 1], 1], '-': n3(0, 0, 7, 0, 0), '°': n3(7, 5, 7, 0, 0), ' ': n3(0, 0, 0, 0, 0) };
const SHIP = ['.......ww.......', '......wwww......', '......wbbw......', '.....wwbbww.....', '.....wwwwww.....', '.....wwwwww.....', '....ggwwwwgg....', '...hggwwwwggh...', '..hhggwwwwgghh..', '.hhhggwwwwgghhh.', 'hhh.ggwwwwgg.hhh', 'hh...gwwwwg...hh', 'h....dddddd....h', '.....dddddd.....'];
let c, g, stars = [], S = [], tick = 0;
const px = (x, y, w, h, f) => { g.fillStyle = f; g.fillRect(Math.round(x), Math.round(y), w, h); };
const width = (s, k) => ([...String(s)].reduce((a, ch) => a + (F[ch] || F['-'])[1] + 1, 0) - 1) * k;
function text(s, x, y, f, k = 1, al = 0) { s = String(s); x = Math.round(x - (al === 1 ? width(s, k) / 2 : al === 2 ? width(s, k) : 0)); for (const ch of s) { const [m, n] = F[ch] || F['-']; for (let r = 0; r < 5; r++) for (let b = 0; b < n; b++) if (m[r] >> (n - 1 - b) & 1) px(x + b * k, y + r * k, k, k, f); x += (n + 1) * k; } }
function ship(cx, y, o, n) {
  const f = tone(o.temp), sh = o.p > .75 && tick % 2 ? 1 : 0, x = cx - 8 + sh, pal = { w: P.ink, b: f, g: '#a7b1cc', h: f, d: '#5a648c' };
  text(n, cx, 5, P.mute, 1, 1); text(ok(o.load) ? Math.round(o.load) : '-', cx - 2, 13, f, 3, 1); if (ok(o.load)) text('%', cx + width(Math.round(o.load), 3) / 2, 13, f, 1);
  const L = 3 + Math.round(o.p * 17); for (let i = 0; i < L; i++) { const k = 1 - i / L, w = Math.max(1, Math.round(6 * k + (Math.random() - .5) * 2)); px(x + 8 - w / 2, y + 14 + i, w, 1, k > .72 ? '#ffffff' : k > .45 ? P.y : f); }
  if (Math.random() < o.p) px(x + 5 + Math.random() * 6, y + 16 + L + Math.random() * 5, 1, 1, f);
  SHIP.forEach((r, j) => { for (let i = 0; i < 16; i++) if (r[i] !== '.') px(x + i, y + j, 1, 1, pal[r[i]]); });
  text(`${ok(o.watt) ? Math.round(o.watt) : '-'}W`, cx - 2, 79, P.ink, 1, 2); text(`${ok(o.temp) ? Math.round(o.temp) : '-'}°`, cx + 3, 79, f, 1, 0);
}
function tank(x, o, n, per, col) {
  text(n, x + 7, 5, P.mute, 1, 1); px(x, 13, 15, 42, P.line); px(x + 1, 14, 13, 40, P.bg); if (o.k === null) return;
  const N = Math.max(4, Math.min(20, Math.round(o.t / per))), h = N > 13 ? 1 : 2, st = (40 - 1) / N, f = o.lv === 'red' ? P.r : o.lv === 'hot' ? P.o : col, u = Math.round(o.k * N); for (let i = 0; i < N; i++) px(x + 2, 53 - Math.round((i + 1) * st) + 1, 11, h, i < u ? f : P.dim);
  text(Math.round(o.u) + 'G', x + 7, 58, P.ink, 1, 1); 
}
SH.skins.add({
  id: 'pixel', name: ['像素飞船', 'Pixel ships'], w: 640, h: 368, fps: 12, sw: ['#15172b', '#38d973', '#ffa300'],
  html: ({ odo }) => `<canvas width="${W}" height="${H}" class="${D}"></canvas><div class="ht a ${D}" data-top="cpu"></div><div class="ht m ${D}" data-top="ram"></div><div class="ht v ${D}" data-top="vram"></div><div class="ht b ${D}" data-top="gpu"></div>${odo('od')}`,
  mount(r, d) { c = r.querySelector('canvas'); g = c.getContext('2d'); stars = Array.from({ length: 34 }, () => ({ x: Math.random() * W, y: Math.random() * H, z: 1 + Math.floor(Math.random() * 3) })); S = [d.cpu, d.gpu].map(o => ({ o, p: 0 })); },
  frame(dt, d) {
    tick++; g.clearRect(0, 0, W, H); px(2, 0, W - 4, H, P.line); px(0, 2, W, H - 4, P.line); px(1, 1, W - 2, H - 2, P.line); px(2, 1, W - 4, H - 2, P.bg); px(1, 2, W - 2, H - 4, P.bg);
    const v = 4 + (d.cpu.p + d.gpu.p) * 26; for (const s of stars) { s.y += v * s.z * .4 * dt; if (s.y > H - 3) { s.y = 2; s.x = 2 + Math.random() * (W - 4); } px(s.x, s.y, 1, s.z > 2 && v > 26 ? 2 : 1, s.z > 2 ? '#aab4dd' : P.line); }
    S.forEach((s, i) => { s.p += (s.o.p - s.p) * .3; ship(i ? 129 : 31, 34, Object.assign({}, s.o, { p: s.p }), i ? 'GPU' : 'CPU'); });
    px(60, 3, 40, 62, P.bg); tank(62, d.ram, 'RAM', 4, P.b); tank(83, d.vram, 'VRAM', 1, P.g);
    px(58, 67, 44, 22, P.line); px(59, 68, 42, 20, P.dim); text(d.perDay === null ? '-' : d.perDay.toFixed(1), 80, 70, P.y, 2, 1); text('KWH/DAY', 80, 82, P.mute, 1, 1);
  },
});
})();
