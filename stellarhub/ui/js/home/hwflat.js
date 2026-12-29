/* The parts of the PC as flat drawings (modified version of StellarHub, GPL-3.0): the same names and calls as Cells in
   hw3d.js, for every look but the 3D one, and for a PC without WebGL. Colours come from the look (css/home/now.css, .hwf). */
const TAU = Math.PI * 2, esc = s => String(s ?? '').replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const r1 = x => Math.round(x * 10) / 10, rep = (n, f) => Array.from({ length: n }, (_, i) => f(i)).join('');
const box = (x, y, w, h, r, c, more = '') => `<rect x="${r1(x)}" y="${r1(y)}" width="${r1(w)}" height="${r1(h)}" rx="${r}" class="${c}"${more}/>`;
/* a line of text that never gets wider than its room */
const txt = (s, x, y, px, room, c = 't', a = 'start', more = '') => { s = String(s ?? ''); const w = s.length * px * .62; return s ? `<text x="${r1(x)}" y="${r1(y)}" font-size="${r1(w > room ? px * room / w : px)}" text-anchor="${a}" class="${c}"${more}>${esc(s)}</text>` : ''; };
const brand = (b, x, y, px, room, a = 'start', c = 't bn') => b ? txt(b.t, x, y, px, room, c, a, ` style="font-weight:${b.w || 700}${b.i ? ';font-style:italic' : ''}"`) : '';
/* one fan: n blades around (0,0), radius r */
const blades = (r, n = 9) => `<g class="rot">${rep(n, i => `<path class="bl" transform="rotate(${r1(i * 360 / n)})" d="M${r1(r * .3)} ${r1(-r * .12)}C${r1(r * .55)} ${r1(-r * .42)} ${r1(r * .86)} ${r1(-r * .4)} ${r1(r * .93)} ${r1(-r * .2)}C${r1(r * .84)} ${r1(r * .02)} ${r1(r * .6)} ${r1(r * .16)} ${r1(r * .3)} ${r1(r * .14)}Z"/>`)}</g>`;
const fan = (x, y, r, n) => `<g transform="translate(${x} ${y})"><circle r="${r}" class="w"/>${blades(r, n)}<circle r="${r1(r * .3)}" class="hub"/></g>`;
const hub = (r, o) => `<circle r="${r}" class="hub"/>` + txt(o.rpm ?? '', 0, r * .24, r * .68, r * 1.75, 't hu say', 'middle');
const P = {
  cpu(o) {
    if (o.f === 'soc') { /* Apple: chip and memory on one board; die: the lid is off, the graphics cores show */
      const L = o.l || [''], n = { Max: 4, Ultra: 8 }[o.v] || 2, two = n > 2 || o.v === 'Pro', x = two ? 42 : 20, m = two ? n / 2 : n, mh = 84 / m - 4, side = X => rep(m, i => box(X, 25 + i * (mh + 4), 22, mh, 2, 'cp'));
      return [150, 130, box(8, 12, 134, 106, 7, 'pc') + (two ? side(15) : '') + side(two ? 113 : 106) + box(x, 23, two ? 66 : 80, 84, 6, o.die ? 'hub' : 'lid') + (o.die ? txt(L[0] + ' GPU', x + 8, 40, 11, 56, 't in b') + rep(12, i => box(x + 8 + i % 4 * (two ? 13 : 16.5), 50 + (i >> 2) * 17, two ? 10 : 13, 13, 2, 'cp')) : brand(o.b, x + 8, 42, 11, 54) + txt(L[0], x + 8, 74, 27, 54, 't b') + txt(o.v || '', x + 8, 94, 11, 54))];
    }
    const L = o.l || ['', ''], pins = (x, y, dx, dy, w, h) => rep(9, i => box(x + dx * i, y + dy * i, w, h, 1, 'gd'));
    return [150, 130, box(12, 8, 126, 114, 6, 'pc') + pins(22, 3, 12.4, 0, 7, 5) + pins(22, 122, 12.4, 0, 7, 5) + pins(7, 16, 0, 11, 5, 6) + pins(138, 16, 0, 11, 5, 6) + box(26, 20, 98, 90, 7, 'lid') + `<g class="dots">${rep(40, i => { const s = i % 10, e = i / 10 | 0; return `<circle cx="${[33 + s * 9.4, 33 + s * 9.4, 32, 118][e]}" cy="${[26, 104, 30 + s * 7.8, 30 + s * 7.8][e]}" r="1.5"/>`; })}</g>` + brand(o.b, 40, 48, 15, 70) + txt(L[0], 40, 68, 10.5, 72, 't b') + txt(L[1], 40, 82, 10.5, 72) + txt(o.s, 40, 95, 6.5, 60, 't m')];
  },
  gpu(o) {
    const n = Math.max(1, Math.min(3, o.fans || 2)), W = [0, 130, 186, 236][n], r = n === 3 ? 29 : 32, y = 58;
    return [W + 14, 112, box(2, 8, 6, 98, 1, 'mt') + box(8, 14, W, 84, 10, 'bd') + box(8, 14, W, 11, 5, 'pc') + txt(o.b ? o.b.t : '', 18, 23, 8.5, W * .42, 't in b') + txt(o.series || '', W - 4, 22.500, 6.500, W * .4, 't in', 'end') + rep(n, i => fan(8 + W * (i + .5) / n, y + 3, r, 9)) + box(34, 98, 74, 6, 1, 'gd')];
  },
  ram(o) {
    const so = o.form !== 'dimm', W = so ? 170 : 236; return [W + 8, 74, box(4, 6, W, 56, 3, 'pc') + (o.sink ? `<path class="bd" d="M6 6h${W - 4}v34l-6 8H12l-6-8z"/>` + brand(o.b, 18, 31, 15, W * .5, 'start', 't in b') + txt(o.cap || '', W - 8, 24, 11, 60, 't in b', 'end') + txt(o.spd || '', W - 8, 37, 8.500, 74, 't in', 'end')
      : rep(4, i => box(12 + i * (W - 26) / 3.72, 14, 32, 30, 2, 'cp')) + box(36, 13, W - 76, 30, 2, 'lb') + brand(o.b, 42, 26, 11, W * .4) + txt([o.cap, o.spd].filter(Boolean).join('  '), 42, 38, 8.500, W - 90)) + `<g class="gd">${rep(so ? 30 : 42, i => Math.abs(i - (so ? 16 : 23)) < 1 ? '' : box(8 + i * (W - 8) / (so ? 30 : 42), 54, 3.200, 8, .5, 'gd'))}</g>`];
  },
  vram(o) {
    const n = Math.max(1, Math.min(24, o.n || 6)), side = Math.ceil(n / 2), s = Math.min(24, 104 / side - 5), pos = rep(n, i => { const l = i % 2, k = i >> 1, c = l ? n >> 1 : side, y = 63 - (c - 1) * (s + 5) / 2 + k * (s + 5) - s / 2, x = l ? 118 : 10; return `<g class="vc">${box(x, y, 24, s, 2, 'cp')}<rect x="${x + 2}" y="${r1(y + 2)}" width="20" height="${r1(s - 4)}" class="lv" style="transform-origin:${x}px ${r1(y + s - 2)}px;transform:scaleY(0)"/>${s > 13 ? txt(o.each || '', x + 12, y + s / 2 + 2.600, 7, 20, 't in', 'middle') : ''}</g>`; });
    return [152, 126, box(3, 3, 146, 120, 6, 'pc') + box(44, 31, 64, 64, 4, 'lid') + box(54, 41, 44, 44, 2, 'hub') + txt(o.die || '', 76, 66, 8.500, 40, 't in b', 'middle') + pos];
  },
  caseFan: o => [128, 128, box(4, 4, 120, 120, 14, 'bd') + `<g transform="translate(64 64)"><circle r="55" class="w"/>${blades(54, 9)}${hub(31, o)}</g>` + [[14, 14], [114, 14], [14, 114], [114, 114]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="3.600" class="ho"/>`).join('')],
  gpuFan: o => [128, 128, box(4, 4, 120, 120, 14, 'bd') + `<g transform="translate(64 64)"><circle r="55" class="w ac"/>${blades(54, 11)}${hub(31, o)}</g>`],
  pump: o => [128, 128, `<path class="tb" d="M46 40V20Q46 6 32 6M82 40V20q0-14 14-14"/><g transform="translate(64 76)"><circle r="48" class="bd"/><circle r="41" class="w ac"/><g class="rot">${rep(12, i => `<path class="bl" transform="rotate(${i * 30})" d="M25-3l13-5v7l-12 6z"/>`)}</g>${hub(27, o)}</g>`],
  nvme: o => [210, 66, box(4, 8, 202, 50, 3, 'pc') + rep(9, i => box(5, 12 + i * 4.800, 9, 3, .5, 'gd')) + box(22, 20, 20, 26, 2, 'cp') + box(50, 12, 146, 42, 2, 'bd') + brand(o.b, 60, 30, 13, 126, 'start', 't in b') + txt(o.m || '', 60, 45, 9, 128, 't in') + '<circle cx="206" cy="33" r="6" class="ho"/>'],
  sata: o => [150, 106, box(4, 4, 142, 98, 8, 'bd') + brand(o.b, 18, 46, 18, 114, 'start', 't in b') + txt(o.m || '', 18, 66, 10, 114, 't in') + box(18, 78, 30, 5, 2, 'gd')],
  hdd35: o => [128, 126, box(6, 3, 116, 120, 6, 'mt') + '<circle cx="64" cy="54" r="42" class="pl"/><circle cx="64" cy="54" r="13" class="hub"/>' + box(16, 66, 96, 44, 3, 'lb') + brand(o.b, 24, 85, 13, 80) + txt(o.m || '', 24, 101, 8.500, 82)],
  hdd: o => [150, 110, box(4, 4, 142, 102, 12, 'bd') + rep(7, i => `<path class="st" d="M${14 + i * 18} 12h8l-22 30h-8z"/>`) + brand(o.b, 18, 72, 18, 112, 'start', 't in b') + txt(o.m || '', 18, 91, 10, 112, 't in') + '<circle cx="132" cy="92" r="2.500" class="lv"/>'],
  stick: o => [170, 72, box(6, 20, 40, 32, 2, 'mt') + box(14, 27, 8, 6, 1, 'ho') + box(14, 39, 8, 6, 1, 'ho') + box(44, 10, 118, 52, 12, 'bd') + brand(o.b, 58, 36, 14, 86, 'start', 't in b') + txt(o.m || '', 58, 51, 8.500, 88, 't in')],
  reader: o => [150, 96, box(4, 14, 142, 68, 10, 'bd') + box(20, 30, 46, 7, 2, 'ho') + box(20, 46, 30, 7, 2, 'ho') + `<path class="lb" d="M84 26h30l10 10v34H84z"/>` + rep(4, i => box(90 + i * 7, 30, 4, 8, 1, 'gd')) + txt(o.b ? o.b.t : '', 20, 72, 9, 60, 't in b')],
};
export class Flat {
  constructor() { this.m = new Map(); this.on = true; this.still = false; this.flat = true; }
  part(el, key, spec) {
    let i = this.m.get(el); if (i && i.key === key) return i; const was = i; if (i) this.drop(el); const [w, h, s] = P[spec.t](spec.o || {}), d = document.createElement('span'); d.className = 'hwc hwf hw-' + spec.t; d.innerHTML = `<svg viewBox="0 0 ${w} ${h}" aria-hidden="true">${s}</svg>`; el.append(d);
    i = { el, key, c: d, rot: [...d.querySelectorAll('.rot')], say: d.querySelector('.say'), dots: [...d.querySelectorAll('.dots circle')], lv: [...d.querySelectorAll('.vc .lv')], an: [] }; this.m.set(el, i); this.sway(i); if (was) { if (was.rpm) this.speed(el, was.rpm); if (was.ld) this.load(el, ...was.ld); if (was.fl) this.fill(el, ...was.fl); } return i;
  }
  /* left alone, every drawing keeps moving a little to each side */
  sway(i) { const go = this.on && !this.still; if (!i.sw) { if (!go) return; const T = (y, x) => ({ transform: `perspective(420px) rotateY(${y}deg) rotateX(${x}deg)`, easing: 'ease-in-out' }); i.sw = i.c.firstChild.animate([T(-7, 2), T(7, -2), T(-7, 2)], { duration: 6600, iterations: Infinity, delay: -((this.nth = (this.nth || 0) + 1) * 1300 % 6600) }); } if (this.still) { i.sw.cancel(); i.sw = null; } else if (go) i.sw.play(); else i.sw.pause(); }
  drop(el) { const i = this.m.get(el); if (!i) return; if (i.sw) i.sw.cancel(); this.m.delete(el); i.an.forEach(a => a && a.cancel()); i.c.remove(); }
  speed(el, list) {
    const i = this.m.get(el); if (!i) return; i.rpm = list;
    /* as in hw3d.js: the average of the last 30 seconds, so it turns evenly */
    const now = performance.now(), hs = i.hs ??= []; hs.push([now, list]); while (hs.length > 1 && now - hs[0][0] > 30000) hs.shift();
    i.rot.forEach((g, n) => { const at = l => l[n] ?? l[0] ?? 0, r = hs.reduce((a, x) => a + at(x[1]), 0) / hs.length, go = at(list) > 0 && this.on && !this.still; let a = i.an[n]; if (go && !a) a = i.an[n] = g.animate([{ transform: 'rotate(0deg)' }, { transform: 'rotate(360deg)' }], { duration: 1000, iterations: Infinity }); if (!a) return; if (!go) return a.pause(); const p = Math.min(.85, .2 + .65 * r / 3200); if (Math.abs(a.playbackRate - p) > .01) a.updatePlaybackRate(p); if (a.playState !== 'running') a.play(); });
  }
  say(el, t) { const i = this.m.get(el); if (i && i.say && i.say.textContent !== t) i.say.textContent = t; }
  fill(el, f, c) { const i = this.m.get(el); if (!i) return; i.fl = [f, c]; const n = i.lv.length; i.lv.forEach((e, k) => { e.style.transform = `scaleY(${Math.max(0, Math.min(1, f * n - k)).toFixed(2)})`; }); }
  /* the dots around the chip: as many lit as the processor is busy; it reddens as it heats up */
  load(el, f, t) { const i = this.m.get(el); if (!i) return; i.ld = [f, t]; const n = Math.round((f || 0) * i.dots.length); if (i.n !== n) { i.n = n; i.dots.forEach((e, k) => e.classList.toggle('on', (k * 17) % i.dots.length < n)); } const h = t >= 88 ? '2' : t >= 78 ? '1' : '0'; if (i.c.dataset.hot !== h) i.c.dataset.hot = h; }
  sweep() { }
  swing(el) { const i = this.m.get(el); if (i && !this.still) i.c.animate([{ transform: 'none' }, { transform: 'perspective(420px) rotateY(20deg)' }, { transform: 'perspective(420px) rotateY(-10deg)' }, { transform: 'none' }], { duration: 900, easing: 'ease-out' }); }
  /* the drawing of the card under the mouse turns a little towards it */
  look(x, y) {
    if (this.still) return; const c = v => Math.max(-1, Math.min(1, v));
    for (const i of this.m.values()) { const b = (i.card || (i.card = i.el.closest('.nw-g,.f,.d') || i.el)).getBoundingClientRect(), dx = (x - b.left - b.width / 2) / (b.width || 1) * 2, dy = (y - b.top - b.height / 2) / (b.height || 1) * 2, near = Math.abs(dx) < 1 && Math.abs(dy) < 1, s = near ? `perspective(420px) rotateY(${(c(dx) * 22).toFixed(1)}deg) rotateX(${(c(dy) * -13).toFixed(1)}deg)` : ''; if (i.tf !== s) { i.tf = s; i.c.style.transform = s; } }
  }
  rest() { for (const i of this.m.values()) { i.tf = ''; i.c.style.transform = ''; } }
  enter(el, delay = 0) { const i = this.m.get(el); if (i && !this.still) i.c.animate([{ opacity: 0, transform: 'scale(.8)' }, { opacity: 1, transform: 'none' }], { duration: 480, delay: delay * 1000, easing: 'cubic-bezier(.2,.9,.3,1)', fill: 'backwards' }); }
  has(el) { return this.m.has(el); }
  play(on) { this.on = on; for (const i of this.m.values()) { this.sway(i); if (i.rpm) this.speed(i.el, i.rpm); } }
  wake() { }
  dispose() { for (const el of [...this.m.keys()]) this.drop(el); }
}
void TAU;
