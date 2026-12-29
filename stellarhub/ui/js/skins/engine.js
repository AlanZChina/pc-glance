/* Widget skin · Twin engines. The number in the middle, the lit marks, the spin and the flame are the usage (full = 100 %); the colour is the temperature.
   Part of a modified version of StellarHub (GPL-3.0). */
'use strict';
(() => {
const FPS = 30, TAU = Math.PI * 2;
const { heat, rgba, mix, ok } = SH.skins;
const mk = s => { const c = document.createElement('canvas'); c.width = c.height = Math.max(2, Math.round(s)); return c; };

/* ---- 不动的零件和叶片只画一次，存成图，之后每帧只转图，省显卡 ---- */
function housing(S) {
  const c = mk(S), g = c.getContext('2d'), R = S / 2; g.translate(R, R);
  /* 外壳金属圈 */
  let gr = g.createLinearGradient(-R, -R, R, R);
  gr.addColorStop(0, '#8e98a8'); gr.addColorStop(.28, '#39414e'); gr.addColorStop(.5, '#667080'); gr.addColorStop(.75, '#1c222b'); gr.addColorStop(1, '#596273');
  g.fillStyle = gr; g.beginPath(); g.arc(0, 0, R * .8, 0, TAU); g.arc(0, 0, R * .665, 0, TAU, true); g.fill();
  /* 内唇：越往里越暗，显得有深度 */
  gr = g.createRadialGradient(0, 0, R * .6, 0, 0, R * .7);
  gr.addColorStop(0, '#05070a'); gr.addColorStop(.55, '#232a35'); gr.addColorStop(1, '#aab4c4');
  g.fillStyle = gr; g.beginPath(); g.arc(0, 0, R * .7, 0, TAU); g.arc(0, 0, R * .62, 0, TAU, true); g.fill();
  g.lineWidth = Math.max(1, R * .008);
  g.strokeStyle = 'rgba(255,255,255,.28)'; g.beginPath(); g.arc(0, 0, R * .795, Math.PI * .95, Math.PI * 1.7); g.stroke();
  g.strokeStyle = 'rgba(0,0,0,.65)'; g.beginPath(); g.arc(0, 0, R * .735, 0, TAU); g.stroke();
  /* 螺丝 */
  for (let i = 0; i < 12; i++) {
    g.save(); g.rotate(i * TAU / 12 + TAU / 24); g.translate(0, -R * .766);
    g.fillStyle = '#10141a'; g.beginPath(); g.arc(0, 0, R * .017, 0, TAU); g.fill();
    g.fillStyle = '#a8b2c1'; g.beginPath(); g.arc(-R * .003, -R * .003, R * .011, 0, TAU); g.fill(); g.restore();
  }
  return c;
}
function fan(S, n, r0, r1, twist, light, dark) {
  const c = mk(S), g = c.getContext('2d'), R = S / 2; g.translate(R, R);
  for (let i = 0; i < n; i++) {
    g.save(); g.rotate(i * TAU / n);
    const w = TAU / n, p = (r, a) => [Math.sin(a) * r * R, -Math.cos(a) * r * R];
    const a = p(r0, 0), b = p(r1, twist), d = p(r1, twist + w * .86), e = p(r0, w * .8);
    const m1 = p((r0 + r1) / 2, twist * .16), m2 = p((r0 + r1) / 2, twist * .16 + w * .84);
    const gr = g.createLinearGradient(m1[0], m1[1], m2[0], m2[1]);
    gr.addColorStop(0, light); gr.addColorStop(.16, '#7f8a9b'); gr.addColorStop(.6, dark); gr.addColorStop(1, '#06080b');
    g.fillStyle = gr; g.beginPath(); g.moveTo(...a); g.quadraticCurveTo(...m1, ...b); g.lineTo(...d); g.quadraticCurveTo(...m2, ...e); g.closePath(); g.fill();
    g.strokeStyle = 'rgba(235,243,255,.5)'; g.lineWidth = Math.max(.7, R * .006); g.beginPath(); g.moveTo(...a); g.quadraticCurveTo(...m1, ...b); g.stroke();
    g.restore();
  }
  return c;
}
/* 转得快时用的糊片：把叶片错开叠很多层 */
function blur(src, spread) {
  const c = mk(src.width), g = c.getContext('2d'), R = src.width / 2, N = 14;
  g.translate(R, R);
  for (let i = 0; i < N; i++) { g.save(); g.rotate((i / (N - 1) - .5) * spread); g.globalAlpha = 1 / (i + 1); g.drawImage(src, -R, -R); g.restore(); }
  return c;
}

/* 软圆点：火团、烟、火星都用它。颜色变了才重画 */
function dot(rgb, soft) {
  const c = mk(64), g = c.getContext('2d'), gr = g.createRadialGradient(32, 32, 0, 32, 32, 32);
  gr.addColorStop(0, rgba(rgb, 1)); gr.addColorStop(soft, rgba(rgb, .45)); gr.addColorStop(1, rgba(rgb, 0));
  g.fillStyle = gr; g.fillRect(0, 0, 64, 64); return c;
}
const SMOKE = dot([120, 126, 138], .4);
/* 画布比例：宽 2.1 个半径、高 3.2 个半径。上面是涡轮，下面留给喷火 */
const CW = 2.1, CH = 3.2, CY = 1.05, HUB = .46, NOZ = 1.24, END = CH - CY;
class Engine {
  constructor(el, get, dir) {
    this.el = el; this.get = get; this.dir = dir; this.c = el.querySelector('canvas'); this.g = this.c.getContext('2d');
    this.temp = 40; this.watt = 0; this.a = Math.random() * TAU; this.b = 0; this.sp = 0; this.ph = Math.random() * 99;
    this.fire = []; this.smoke = []; this.sparks = []; this.rings = []; this.boost = 1; this.key = '';
    this.T = el.querySelector('.t'); this.W = el.querySelector('.wt'); this.L = el.querySelector('.ld');
  }
  size() {
    const w = this.c.clientWidth, d = Math.min(2, devicePixelRatio || 1), S = Math.max(60, Math.round(w * d * 2 / CW));
    if (S === this.S) return; this.S = S; this.c.width = Math.round(S * CW / 2); this.c.height = Math.round(S * CH / 2);
    this.house = housing(S); this.f = fan(S, 24, .33, .635, .36, '#e4ecf8', '#2a323e'); this.fb = blur(this.f, TAU / 24 * .9);
    this.f2 = fan(S, 15, .33, .62, -.45, '#8c97a8', '#141920'); this.col2 = this.collar(S);
  }
  /* 涡轮下面的金属座和火箭喷口 */
  collar(S) {
    const R = S / 2, c = document.createElement('canvas'); c.width = Math.round(R * 1.5); c.height = Math.round(R * .62);
    const g = c.getContext('2d'); g.translate(c.width / 2, 0); const u = v => v * R;
    let gr = g.createLinearGradient(-u(.46), 0, u(.46), 0);
    [[0, '#12161c'], [.14, '#59636f'], [.3, '#c3ccd8'], [.42, '#6b7582'], [.62, '#2b323c'], [.85, '#77818f'], [1, '#0f1318']].forEach(x => gr.addColorStop(...x));
    g.fillStyle = gr; g.beginPath(); g.moveTo(-u(.26), u(.3)); g.quadraticCurveTo(-u(.28), u(.42), -u(.4), u(.52)); g.lineTo(u(.4), u(.52)); g.quadraticCurveTo(u(.28), u(.42), u(.26), u(.3)); g.fill();
    g.strokeStyle = 'rgba(0,0,0,.45)'; g.lineWidth = Math.max(1, u(.012)); for (const y of [.36, .41, .465]) { const x = .26 + (y - .3) * .55; g.beginPath(); g.moveTo(-u(x), u(y)); g.lineTo(u(x), u(y)); g.stroke(); }
    gr = g.createLinearGradient(0, u(.02), 0, u(.34)); gr.addColorStop(0, '#5d6776'); gr.addColorStop(.12, '#262d38'); gr.addColorStop(.85, '#11151b'); gr.addColorStop(1, '#4a5361');
    g.fillStyle = gr; g.beginPath(); g.roundRect(-u(.72), u(.02), u(1.44), u(.32), u(.09)); g.fill();
    g.fillStyle = '#07090d'; g.beginPath(); g.roundRect(-u(.685), u(.055), u(1.37), u(.25), u(.065)); g.fill();
    return c;
  }
  target() {
    const d = this.get(); this.data = d;
    const set = (el, v, u) => { el.innerHTML = ok(v) ? `${Math.round(v)}<small>${u}</small>` : '—'; };
    set(this.T, d.load, '%'); this.T.classList.toggle('c3', d.load >= 99.5); set(this.W, d.watt, 'W'); set(this.L, d.temp, '°');
    /* 使用率突然往上冲：轰一下 */
    if (ok(this.was) && d.p - this.was > .25) this.kick(.45); this.was = d.p;
  }
  kick(n) { this.boost = Math.max(this.boost, n); this.rings.push({ r: .3, l: 1 }); for (let i = 0; i < 16; i++) this.spark(); }
  spark() { this.sparks.push({ x: (Math.random() - .5) * .5, y: NOZ, vx: (Math.random() - .5) * 1.1, vy: 1 + Math.random() * 1.7, l: 1 }); }
  draw(dt) {
    const d = this.data || {}, e = 1 - Math.exp(-dt * 2.2);
    this.temp += ((d.hot || 40) - this.temp) * e;
    /* 马力 = 使用率，100% 就是满格 */
    this.watt += ((d.p || 0) - this.watt) * e; this.boost *= Math.exp(-dt * 1.1);
    const g0 = this.watt, p = Math.min(1, g0 + this.boost * .8), col = heat(this.temp), hot = mix(col, [255, 255, 255], .6), S = this.S, R = S / 2, g = this.g;
    const key = col.map(x => x >> 3).join(); if (key !== this.key) { this.key = key; this.dc = dot(col, .35); this.dh = dot(hot, .3); this.el.style.setProperty('--h', `rgb(${mix(col, [255, 255, 255], .18)})`); }
    /* how fast it turns follows the average of the last 30 seconds and changes gently; the flame and the figure stay live */
    const h = this.hist ??= []; this.hc = (this.hc ?? 1) + dt; if (this.hc >= 1 && ok(d.p)) { this.hc = 0; h.push(d.p); if (h.length > 30) h.shift(); }
    const v = .8 + 2.6 * (h.length ? h.reduce((a, x) => a + x, 0) / h.length : 0); this.va = this.va === undefined ? v : this.va + (v - this.va) * (1 - Math.exp(-dt / 3)); this.sp = this.va + this.boost * 1.5;
    this.a = (this.a + this.sp * dt * this.dir) % TAU; this.b = (this.b - this.sp * .6 * dt * this.dir) % TAU; this.ph += dt * (1.6 + p * 6);
    const t = this.ph, sh = p * p * p * .009 * R; /* 功率大了会抖 */
    g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, this.c.width, this.c.height);
    g.translate(this.c.width / 2 + (Math.random() - .5) * sh, CY * R + (Math.random() - .5) * sh);
    this.plume(g, R, p, t, col, hot, dt);
    let gr;   /* no halo around the engine: outside the casing the desktop shows as it is */
    /* 刻度底座：背景透明，要垫一圈深色才看得清 */
    const A0 = Math.PI * .8, A1 = Math.PI * 1.4, M = 40, on = g0 * M;
    g.strokeStyle = 'rgba(8,11,16,.72)'; g.lineWidth = R * .085; g.lineCap = 'round'; g.beginPath(); g.arc(0, 0, R * .945, A0, A0 + A1); g.stroke();
    g.drawImage(this.house, -R, -R);
    /* 炉膛 */
    g.fillStyle = '#05070a'; g.beginPath(); g.arc(0, 0, R * .637, 0, TAU); g.fill();
    gr = g.createRadialGradient(0, 0, R * .3, 0, 0, R * .635);
    gr.addColorStop(0, rgba(hot, .9)); gr.addColorStop(.3, rgba(col, .55 + p * .4)); gr.addColorStop(.75, rgba(col, .14 + p * .34)); gr.addColorStop(1, 'rgba(3,5,8,1)');
    g.fillStyle = gr; g.fill();
    g.save(); g.rotate(this.b); g.globalAlpha = .55; g.drawImage(this.f2, -R, -R); g.restore();
    const k = Math.max(0, Math.min(1, (this.sp - 3) / 7));
    g.save(); g.rotate(this.a); g.globalAlpha = .95 * (1 - k * .72); g.drawImage(this.f, -R, -R); if (k > 0) { g.globalAlpha = .8 * k; g.drawImage(this.fb, -R, -R); } g.restore();
    g.globalCompositeOperation = 'lighter';
    /* 炉膛里翻滚的火团 */
    for (let i = 0; i < 9; i++) {
      const a = i * TAU / 9 + t * .5 * this.dir * (i % 2 ? 1 : .6), r = (.47 + Math.sin(t * 1.3 + i * 2.1) * .07) * R, z = R * (.2 + p * .22) * (1 + Math.sin(t * 2.3 + i) * .25);
      g.globalAlpha = .1 + p * .3; g.drawImage(this.dc, Math.cos(a) * r - z / 2, Math.sin(a) * r - z / 2, z, z);
    }
    g.globalAlpha = 1; g.lineCap = 'round';
    for (let i = 0; i < 3; i++) {
      const a = this.a * .6 + i * TAU / 3; g.strokeStyle = rgba(hot, .1 + p * .4); g.lineWidth = R * .016;
      g.beginPath(); g.arc(0, 0, R * (.6 - i * .045), a, a + .4 + p * 1.1); g.stroke();
    }
    this.corona(g, R, p, t, col, hot);
    /* 轰一下时扩散的光环 */
    this.rings = this.rings.filter(q => { q.r += dt * .5; q.l -= dt * 2; return q.l > 0; });
    for (const q of this.rings) { g.strokeStyle = rgba(hot, q.l * .7); g.lineWidth = R * .03 * q.l; g.beginPath(); g.arc(0, 0, Math.min(.62, q.r) * R, 0, TAU); g.stroke(); }
    g.globalCompositeOperation = 'source-over';
    /* 使用率刻度，最前面那格会闪 */
    g.lineCap = 'butt';
    for (let i = 0; i < M; i++) {
      const a = A0 + (i + .5) / M * A1, lit = Math.max(0, Math.min(1, on - i)), tip = i === Math.floor(on) || i === Math.floor(on) - 1;
      g.strokeStyle = lit > 0 ? (tip ? rgba(hot, .75 + Math.sin(t * 5) * .25) : rgba(col, .4 + lit * .6)) : 'rgba(170,185,210,.2)'; g.lineWidth = R * .05;
      g.beginPath(); g.arc(0, 0, R * .945, a - A1 / M * .33, a + A1 / M * .33); g.stroke();
    }
    /* 中心盖 */
    gr = g.createRadialGradient(-R * .08, -R * .11, 0, 0, 0, R * HUB); gr.addColorStop(0, '#29313e'); gr.addColorStop(.7, '#0c1015'); gr.addColorStop(1, '#040609');
    g.shadowColor = rgba(col, .95); g.shadowBlur = R * (.07 + p * .15); g.fillStyle = gr; g.beginPath(); g.arc(0, 0, R * HUB, 0, TAU); g.fill(); g.shadowBlur = 0;
    g.strokeStyle = rgba(col, .9); g.lineWidth = R * .015; g.stroke();
    /* 太热时中心盖一圈红灯闪 */
    if (this.temp > 84) { g.strokeStyle = rgba([255, 70, 50], .35 + .35 * Math.sin(performance.now() / 130)); g.lineWidth = R * .045; g.beginPath(); g.arc(0, 0, R * (HUB - .035), 0, TAU); g.stroke(); }
    g.drawImage(this.col2, -this.col2.width / 2, R * .72);
    g.strokeStyle = rgba(col, .6); g.lineWidth = R * .01; g.beginPath(); g.roundRect(-R * .685, R * .775, R * 1.37, R * .25, R * .065); g.stroke();
    /* 喷口烧红的边 */
    g.globalCompositeOperation = 'lighter'; g.strokeStyle = rgba(hot, .35 + p * .6); g.lineWidth = R * .022; g.lineCap = 'round';
    g.beginPath(); g.ellipse(0, NOZ * R, R * .39, R * .035, 0, 0, TAU); g.stroke(); g.globalCompositeOperation = 'source-over';
  }
  /* 涡轮外沿一圈火 */
  corona(g, R, p, t, col, hot) {
    const N = 120, amp = R * (.02 + p * .1);
    for (let L = 0; L < 3; L++) {
      const top = amp * (1 - L * .27), q = t * (1 + L * .35) * this.dir, r0 = R * .79, c0 = L === 2 ? hot : col, gr = g.createRadialGradient(0, 0, r0, 0, 0, r0 + top * 1.25);
      gr.addColorStop(0, rgba(c0, .45 + p * .35)); gr.addColorStop(.4, rgba(c0, .2 + p * .25)); gr.addColorStop(1, rgba(col, 0)); g.fillStyle = gr; g.beginPath();
      for (let i = 0; i <= N; i++) {
        const a = i / N * TAU, x = a - q * .22, n = .5 + .22 * Math.sin(x * 7 + q * .9) + .17 * Math.sin(x * 13 - q * 1.7 + L) + .11 * Math.sin(x * 23 + q * 2.9), r = r0 + top * (.25 + 1.2 * n * n), l = a - this.dir * .05 * n;
        g.lineTo(Math.cos(l) * r, Math.sin(l) * r);
      }
      g.arc(0, 0, r0, TAU, 0, true); g.filter = `blur(${(R * .012).toFixed(1)}px)`; g.fill(); g.filter = 'none';
    }
  }
  /* 往下喷的火箭尾焰 */
  plume(g, R, p, t, col, hot, dt) {
    const len = (.13 + p * .72) * (1 + Math.sin(t * 3.1) * .05 + Math.sin(t * 7.7) * .04), y0 = NOZ - .02;
    /* 烟在最后面，往两边散 */
    if (this.smoke.length < 34 && Math.random() < dt * (5 + p * 26)) this.smoke.push({ x: (Math.random() - .5) * .3, y: y0 + len * (.5 + Math.random() * .4), vx: (Math.random() - .5) * .55, vy: .25 + p * .5, s: .16, l: 1 });
    this.smoke = this.smoke.filter(s => { s.x += s.vx * dt; s.y += s.vy * dt; s.s += dt * .34; s.l -= dt * .95; return s.l > 0; });
    for (const s of this.smoke) { const z = s.s * R * 1.5, fade = Math.min(1, (END - s.y) / .35); if (fade <= 0) continue; g.globalAlpha = s.l * .13 * fade; g.drawImage(SMOKE, s.x * R - z / 2, s.y * R - z / 2, z, z); }
    g.globalAlpha = 1; g.globalCompositeOperation = 'lighter';
    /* 三层火舌：外层有颜色，里层发白 */
    for (let L = 0; L < 3; L++) {
      const l = len * [1.2, .9, .52][L], w = [.35, .27, .15][L] * (1 + p * .1), c0 = L === 2 ? [255, 255, 255] : L === 1 ? hot : col, gr = g.createLinearGradient(0, y0 * R, 0, (y0 + l) * R);
      gr.addColorStop(0, rgba(c0, .55 + p * .35)); gr.addColorStop(.45, rgba(L ? hot : col, .4 + p * .25)); gr.addColorStop(1, rgba(col, 0));
      g.fillStyle = gr; g.beginPath(); const n = 40, pt = []; g.filter = `blur(${(R * [.034, .02, .014][L]).toFixed(1)}px)`;
      for (let i = 0; i <= n; i++) { const u = i / n, sw = Math.sin(u * 6 - t * 4 + L) * .045 * u + Math.sin(u * 15 - t * 7.5) * .025 * u, wd = w * Math.pow(1 - u, .8) * (1 + Math.sin(u * 14 - t * 8 + L * 2) * .16 * u + Math.sin(u * 27 - t * 13) * .09 * u + Math.sin(u * Math.PI) * .3); pt.push([sw, wd, (y0 + l * u) * R]); }
      pt.forEach(([s, a, y]) => g.lineTo((s - a) * R, y)); pt.reverse().forEach(([s, a, y]) => g.lineTo((s + a) * R, y)); g.closePath(); g.fill();
    }
    g.filter = 'none';
    /* 马力大时尾焰里一节一节的亮斑 */
    if (p > .35) for (let i = 0; i < 4; i++) { const y = (y0 + len * (.14 + i * .17)) * R, z = R * (.26 - i * .045) * (.9 + Math.sin(t * 9 + i) * .1); g.globalAlpha = (p - .35) * 1.3 * (1 - i * .2); g.drawImage(this.dh, -z / 2, y - z * .28, z, z * .56); }
    /* 火团 */
    const want = 10 + p * 34; let add = Math.min(4, (want - this.fire.length) * dt * 9 + Math.random());
    while (add-- > 1) this.fire.push({ x: (Math.random() - .5) * .5, y: y0, v: (.55 + p * 1.5) * (.7 + Math.random() * .6), s: .16 + Math.random() * .16, l: 1, k: Math.random() * 9 });
    this.fire = this.fire.filter(f => { f.y += f.v * dt; f.x += (-f.x * .9 + Math.sin(t * 2 + f.k) * .22) * dt; f.l -= dt * (f.v / (len + .12)); return f.l > 0 && f.y < END; });
    for (const f of this.fire) { const z = f.s * R * (.5 + f.l * .9) * (.75 + p * .5); g.globalAlpha = f.l * (.3 + p * .35); g.drawImage(f.l > .7 ? this.dh : this.dc, f.x * R - z / 2, f.y * R - z * .7, z, z * 1.4); }
    /* 火星 */
    if (this.sparks.length < 40 && Math.random() < dt * (1.2 + p * p * 30)) this.spark();
    this.sparks = this.sparks.filter(s => { s.x += s.vx * dt; s.y += s.vy * dt * (.5 + p); s.vx += (Math.random() - .5) * 3 * dt; s.l -= dt * 1.5; return s.l > 0 && s.y < END && Math.abs(s.x) < 1; });
    for (const s of this.sparks) { const z = R * .05 * (.4 + s.l); g.globalAlpha = s.l; g.drawImage(this.dh, s.x * R - z / 2, s.y * R - z, z, z * 2); }
    g.globalAlpha = 1; g.globalCompositeOperation = 'source-over';
  }
}
/* ---- 内存、显存做成货舱：内存一格 4 GB，显存一格 1 GB，装多少亮多少 ---- */
class Hold {
  constructor(el, get, per) { this.el = el; this.get = get; this.per = per; this.n = 0; this.st = el.querySelector('.st'); this.v = el.querySelector('.hv'); this.p = el.querySelector('.hp'); }
  paint() {
    const [u, t] = this.get(); if (!ok(u) || !t) { this.v.textContent = '—'; this.p.textContent = ''; return; }
    const n = Math.max(4, Math.min(24, Math.round(t / this.per))); if (n !== this.n) { this.n = n; this.st.innerHTML = '<s></s>'.repeat(n); this.c = [...this.st.children].reverse(); }
    const k = Math.min(1, u / t), on = k * n;
    this.c.forEach((x, i) => { const f = Math.max(0, Math.min(1, on - i)); x.className = f > .02 ? (f < .98 ? 'lit part' : 'lit') : ''; x.style.setProperty('--f', f.toFixed(2)); });
    this.el.dataset.lv = k > .9 ? 'red' : k > .78 ? 'hot' : 'ok';
    this.v.innerHTML = `${Math.round(u)}<small>/${this.per === 4 ? Math.ceil(t / 8) * 8 : Math.round(t)}G</small>`; this.p.textContent = Math.round(k * 100) + '%';
  }
}
const D = 'pywebview-drag-region';
const eg = (n, k) => `<div class="eng ${D}" data-top="${k}"><canvas class="${D}"></canvas><div class="hub"><i>${n}</i><b class="t">—</b></div><div class="plate"><b class="wt">—</b><b class="ld">—</b></div></div>`;
const hd = (n, k) => `<div class="hold ${D}" data-h="${k}" data-top="${k}"><i>${n}</i><div class="st"></div><b class="hv">—</b><b class="hp"></b></div>`;
let engs = [], holds = [];
SH.skins.add({
  id: 'engine', name: ['双引擎', 'Twin engines'], w: 660, h: 404, fluid: true, fps: FPS, sw: ['#2ee880', '#3a92ff', '#ff9226'],
  html: ({ L, more, odo }) => `<div class="engs ${D}">${eg('CPU', 'cpu')}<div class="bay ${D}"><div class="holds">${hd(L('内存', 'RAM'), 'ram')}${hd(L('显存', 'VRAM'), 'vram')}</div><div class="more">${more}</div></div>${eg('GPU', 'gpu')}</div>${odo('odo')}`,
  mount(root, d) {
    const [a, b] = root.querySelectorAll('.eng'); engs = [new Engine(a, () => d.cpu, 1), new Engine(b, () => d.gpu, -1)]; engs.forEach(e => e.kick(1));
    const [x, y] = root.querySelectorAll('.hold'); holds = [new Hold(x, () => [d.ram.u, d.ram.t], 4), new Hold(y, () => [d.vram.u, d.vram.t], 1)];
  },
  paint() { engs.forEach(e => e.target()); holds.forEach(h => h.paint()); },
  frame(dt) { engs.forEach(e => { e.size(); if (e.S > 60) e.draw(dt); }); },
});
})();
