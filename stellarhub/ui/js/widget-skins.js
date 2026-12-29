/* StellarHub (modified version, GPL-3.0) · desktop widget skins.
   This file holds what every skin shares: picking a skin, scaling, the position lock, the electricity counter, its daily
   board and the "top 10 programs" panel. A skin (js/skins/*.js) only draws. It is registered with SH.skins.add({
     id, name: [zh, en], w, h        design size in CSS px (the stage is scaled to the window, so a skin uses plain px)
     fluid                           true: the skin scales itself (container units), no stage
     sw                              three flat colours for the picker
     html(ctx), mount(root, d), paint(d), frame(dt, d, now), fps }).
   Elements with data-top="cpu|gpu|ram|vram" open the top 10; the element made by ctx.odo() opens the daily board. */
'use strict';
(() => {
const main = document.getElementById('rows');
const ok = x => x !== null && x !== undefined;
const zh = () => (window.SH && SH.i18n ? SH.i18n.lang : 'en') === 'zh';
const L = (a, b) => zh() ? a : SH.t(b);
const store = { get(k, d) { try { const x = localStorage.getItem(k); return x === null ? d : x; } catch { return d; } }, set(k, v) { try { localStorage.setItem(k, v); } catch {} } };
const DRAG = 'pywebview-drag-region';

/* temperature -> colour */
const STOPS = [[45, [46, 232, 128]], [60, [52, 150, 255]], [65, [70, 134, 255]], [70, [190, 104, 235]], [75, [255, 146, 38]], [88, [255, 48, 40]]];
function heat(t, S = STOPS) {
  if (!ok(t) || t <= S[0][0]) return S[0][1];
  for (let i = 1; i < S.length; i++) if (t <= S[i][0]) {
    const [a, A] = S[i - 1], [b, B] = S[i]; let k = (t - a) / (b - a); k = k * k * (3 - 2 * k);
    return A.map((x, j) => Math.round(x + (B[j] - x) * k));
  }
  return S[S.length - 1][1];
}
/* the same scale without the in-between mixes: a flat colour that changes at 55, 69 and 80 degrees */
const step = (t, S) => css(S[!ok(t) || t < 55 ? 0 : t < 69 ? 1 : t < 80 ? 3 : 4][1]);
const rgba = (c, a) => `rgba(${c[0]},${c[1]},${c[2]},${a})`;
const css = c => `rgb(${c[0]},${c[1]},${c[2]})`;
const mix = (c, d, k) => c.map((x, i) => Math.round(x + (d[i] - x) * k));
const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

/* ---- electricity: watts x time, one row per day [CPU Wh, GPU Wh]. Kept twice (page storage and settings.json); the
   larger wins, so losing one copy loses nothing. Time asleep or closed (gaps over 15 s) is not counted. ---- */
const MK = 'eng.miles', two = n => String(n).padStart(2, '0');
const dayKey = d => `${d.getFullYear()}-${two(d.getMonth() + 1)}-${two(d.getDate())}`;
const miles = {
  days: {}, lastTs: 0, saveAt: 0, fileAt: 0, ready: false,
  merge(o) { if (o && typeof o === 'object') for (const k in o) { const a = o[k]; if (/^\d{4}-\d\d-\d\d$/.test(k) && Array.isArray(a)) { const b = this.days[k] || [0, 0]; this.days[k] = [0, 1].map(i => Math.max(+b[i] || 0, +a[i] || 0)); } } },
  load() { try { this.merge(JSON.parse(store.get(MK, '{}'))); } catch {} this.merge(SH.state.settings.engineMiles); this.ready = true; },
  add(v) {
    const ts = +v.ts || Date.now() / 1000, dt = ts - this.lastTs; this.lastTs = ts;
    if (!this.ready || !(dt > 0) || dt > 15) return;
    const k = dayKey(new Date(ts * 1000)), a = this.days[k] || (this.days[k] = [0, 0]);
    a[0] += (+v.cpuPower || 0) * dt / 3600; a[1] += (+v.gpuPower || 0) * dt / 3600;
    if (ts - this.saveAt > 10) { this.saveAt = ts; store.set(MK, JSON.stringify(this.days)); }
    if (ts - this.fileAt > 60) { this.fileAt = ts; this.toFile(); }
  },
  today() { return this.days[dayKey(new Date())] || [0, 0]; },
  toFile() { const o = {}; for (const k in this.days) o[k] = this.days[k].map(x => Math.round(x * 100) / 100); SH.state.settings.engineMiles = o; SH.call('settings_set', { engineMiles: o }); },
};
const kwh = wh => { const x = wh / 1000; return x >= 100 ? x.toFixed(0) : x >= 10 ? x.toFixed(1) : x.toFixed(2); };

/* ---- one panel at a time over the skin: the daily board, the skin picker ---- */
const panel = {
  el: null, k: '',
  open(k) { const same = this.k === k; this.close(); if (same) return; tops.out(true); if (k === 'pick') { side.open(); return; } this.k = k; this.el = document.createElement('div'); this.el.className = 'rank P-' + k; document.getElementById('w').append(this.el); this.draw(); },
  close() { side.close(); if (this.el) this.el.remove(); this.el = null; this.k = ''; },
  draw() { if (this.k === 'board') this.board(); },
  /* electricity: today, a bar for each of the last seven days, and the total so far */
  board() {
    const at = n => { const x = new Date(); x.setDate(x.getDate() - n); return x; }, sum = k => { const a = miles.days[k]; return a ? a[0] + a[1] : 0; }, week = [6, 5, 4, 3, 2, 1, 0].map(n => { const x = at(n); return { v: sum(dayKey(x)), n: n ? new Intl.DateTimeFormat(document.documentElement.lang || 'en', { weekday: 'short' }).format(x) : L('今天', 'Today') }; });
    const max = Math.max(1, ...week.map(x => x.v)), all = Object.keys(miles.days).reduce((a, k) => a + sum(k), 0), u = L('度', 'kWh');
    this.el.innerHTML = `<div class="rh"><b>${L('用电', 'Electricity')}</b><span>${L('处理器加显卡', 'Processor and graphics card')}</span><button data-x aria-label="${L('关', 'Close')}"><svg viewBox="0 0 24 24"><path d="M7 7l10 10M17 7 7 17"/></svg></button></div>
      <div class="kb">${week.map((x, i) => `<div class="${i === 6 ? 'now' : ''}"><small>${kwh(x.v)}</small><p><u style="height:${Math.max(3, x.v / max * 100).toFixed(1)}%"></u></p><i>${x.n}</i></div>`).join('')}</div>
      <div class="kt"><span>${L('今天', 'Today')} <b>${kwh(week[6].v)}</b> ${u}</span><span>${L('累计', 'Total')} <b>${kwh(all)}</b> ${u}</span></div>`;
    this.el.onclick = () => this.close();
  },
};

/* ---- the skin list: a column beside the widget, never over it. The window grows towards the side with room (right first) and
   shrinks back when it closes. In sequence: the page pins the widget to the edge that stays, then the window changes. ---- */
const SW = 206, SH0 = 536;
const side = {
  on: false, x: 'R', y: 'D', w: 0, h: 0, busy: Promise.resolve(),
  pin(a, b) { const s = document.getElementById('w').style, p = (k, v) => { s[k] = v; }; p('width', this.w + 'px'); p('height', this.h + 'px'); p('left', a === 'left' ? '0' : a === 'left+' ? SW + 'px' : 'auto'); p('right', a === 'right' ? '0' : a === 'right+' ? SW + 'px' : 'auto'); p('top', b === 'D' ? '0' : 'auto'); p('bottom', b === 'D' ? 'auto' : '0'); },
  total() { return [this.w + SW, Math.max(this.h, this.hh)]; },
  open() { this.busy = this.busy.then(() => this._open()).catch(e => console.error(e)); return this.busy; },
  async _open() {
    if (this.on) return; this.w = innerWidth; this.h = innerHeight; this.hh = SH0; const r = await SH.call('widget_room', SW, SH0 - this.h);
    this.x = (r && r.x) || 'R'; this.y = (r && r.y) || 'D'; if (r && r.h) this.hh = Math.min(SH0, r.h); this.on = true; document.body.classList.add('siding'); this.pin(this.x === 'R' ? 'left' : 'right', this.y);
    await SH.widgetSendLimits(); await SH.call('widget_resize', ...this.total(), (this.y === 'D' ? 'N' : 'S') + (this.x === 'R' ? 'W' : 'E')); this.pin(this.x === 'R' ? 'right+' : 'left+', this.y); this.draw();
  },
  draw() {
    const e = this.el = document.createElement('div'); e.className = 'sidep ' + this.x; e.style.width = SW - 10 + 'px';
    e.innerHTML = `<div class="sh"><b>${L('换款式', 'Skins')}</b><button data-x title="${L('关', 'Close')}"><svg viewBox="0 0 24 24"><path d="M7 7l10 10M17 7 7 17"/></svg></button></div><div class="st1">${SHELF.map((g, i) => `<button data-g="${i}">${L(...g[0])}</button>`).join('')}</div><div class="sl"></div><label class="sz"><span>${L('大小', 'Size')}</span><input type="range" min="50" max="240" step="1"${locked ? ' disabled' : ''}><b></b></label>`;
    document.body.append(e); e.querySelectorAll('[data-g]').forEach(b => { b.onclick = () => this.show(+b.dataset.g); }); this.show(shelf(cur)); this.knob(); const r = e.querySelector('input'); r.oninput = () => sizer.to(cur.w * r.value / 100); r.onchange = () => sizer.done(); /* the arrow keys */
    /* the mouse: by its place on the screen, as the window under the slider changes while it is pulled */
    r.onpointerdown = d => {
      if (d.button !== 0 || r.disabled) return; d.preventDefault(); r.setPointerCapture(d.pointerId); const b = r.getBoundingClientRect(), W = b.width - 18, v0 = 50 + Math.max(0, Math.min(1, (d.clientX - b.left - 9) / W)) * 190, x0 = d.screenX;
      const go = x => { r.value = Math.round(Math.max(50, Math.min(240, v0 + (x - x0) / W * 190))); sizer.to(cur.w * r.value / 100); }, mv = m => go(m.screenX), up = () => { r.removeEventListener('pointermove', mv); sizer.done(); }; go(x0);
      r.addEventListener('pointermove', mv); r.addEventListener('pointerup', up, { once: true }); r.addEventListener('pointercancel', up, { once: true });
    }; e.querySelector('[data-x]').onclick = () => this.close(); 
  },
  /* one shelf at a time, so nothing is hidden below the edge */
  show(i) {
    const e = this.el, l = e.querySelector('.sl'); e.querySelectorAll('[data-g]').forEach(b => b.classList.toggle('on', +b.dataset.g === i)); l.scrollTop = 0;
    l.innerHTML = onShelf(i).map(s => `<button data-id="${s.id}" class="${s === cur ? 'on' : ''}"><img src="img/skins/${s.id}.webp" alt=""><span>${L(...s.name)}</span></button>`).join('');
    l.querySelectorAll('[data-id]').forEach(b => { b.onclick = () => { l.querySelectorAll('[data-id]').forEach(x => x.classList.toggle('on', x === b)); choose(b.dataset.id); }; });
  },
  /* another skin while the list is open: the list stays where it is, the widget grows or shrinks away from it */
  fit(w, h, side) { this.busy = this.busy.then(async () => { this.w = w; this.h = h; this.pin(this.x === 'R' ? 'right+' : 'left+', this.y); this.knob(); await SH.call('widget_resize', ...this.total(), (this.y === 'D' ? 'N' : 'S') + (side || (this.x === 'R' ? 'E' : 'W'))); }).catch(e => console.error(e)); return this.busy; },
  knob() { const r = this.el && this.el.querySelector('input'); if (r && cur && document.activeElement !== r) r.value = Math.round(this.w / cur.w * 100); if (r && cur) { r.style.setProperty('--at', `${(Math.round(this.w / cur.w * 100) - 50) / 1.9}%`); r.nextElementSibling.textContent = Math.round(this.w / cur.w * 100) + '%'; } },
  close() { if (!this.on) return Promise.resolve(); this.busy = this.busy.then(async () => {
    if (!this.on) return; if (this.el) this.el.remove(); this.el = null; this.pin(this.x === 'R' ? 'left' : 'right', this.y); await SH.call('widget_resize', this.w, this.h, (this.y === 'D' ? 'N' : 'S') + (this.x === 'R' ? 'W' : 'E'));
    this.on = false; document.body.classList.remove('siding'); document.getElementById('w').removeAttribute('style'); await SH.widgetSendLimits();
  }).catch(e => console.error(e)); return this.busy; },
};

/* one change of size at a time: the newest wish wins, so a fast pull never queues up */
const sizer = {
  w: 0, want: null, run: null,
  now: () => side.on ? side.w : innerWidth,
  to(w, corner) { const W = Math.round(Math.max(cur.w * .5, Math.min(cur.w * 2.4, w))); this.w = W; this.want = [W, Math.round(W * cur.h / cur.w), corner]; if (!this.run) this.run = this.pump().finally(() => { this.run = null; }); },
  async pump() { while (this.want) { const [w, h, c] = this.want; this.want = null; if (side.on) await side.fit(w, h, c && 'W'); else await SH.call('widget_resize', w, h, c || 'NE'); } },
  async done() { if (this.run) await this.run; if (!this.w || !cur) return; const w = this.w; this.w = 0; keepSize(w, Math.round(w * cur.h / cur.w)); },
};

/* ---- a click on a part: the ten programs that use the most (asked for every 2 s while it shows). Pointing at it only
   says so, in small light letters; pressing and moving drags the widget and opens nothing; leaving closes both ---- */
const press = { x: 0, y: 0, down: false, moved: true };
if (main) {
  window.addEventListener('pointerdown', e => { Object.assign(press, { x: e.screenX, y: e.screenY, down: true, moved: false }); tops.hint(null); }, true);
  window.addEventListener('pointermove', e => { if (press.down && Math.abs(e.screenX - press.x) + Math.abs(e.screenY - press.y) > 5) press.moved = true; }, true);
  for (const n of ['pointerup', 'pointercancel']) window.addEventListener(n, () => { press.down = false; }, true);
}
const pct = x => x.toFixed(1) + '%';
const TOP = { cpu: [['处理器占用前十', 'Top 10 · processor'], pct, 100], gpu: [['显卡占用前十', 'Top 10 · graphics card'], pct, 100], ram: [['内存占用前十', 'Top 10 · memory'], x => x >= 1024 ? (x / 1024).toFixed(1) + ' GB' : Math.round(x) + ' MB', 0] };
TOP.vram = [['显存占用前十', 'Top 10 · video memory'], TOP.ram[1], 0];
const tops = {
  k: '', el: null, t: 0, side: 'R', tip: null, ht: 0, miss: 0,
  open(k, side) { this.hint(null); clearTimeout(this.t); if (this.k === k) { this.out(true); return; } this.k = k; this.side = side; this.miss = 0; this.show(); this.poll(k); },
  /* the light line under the pointer's part. It waits a moment, so crossing the widget shows nothing */
  hint(e) {
    clearTimeout(this.ht); if (this.tip) { this.tip.remove(); this.tip = null; } if (!e || this.k || panel.el) return;
    this.ht = setTimeout(() => {
      if (this.k || panel.el || press.down || !e.isConnected) return; const w = document.getElementById('w').getBoundingClientRect(), r = e.getBoundingClientRect(), p = this.tip = document.createElement('div'); p.className = 'tiny'; p.textContent = L('点击查看详情', 'Click for details'); document.getElementById('w').append(p);
      const x = r.left + r.width / 2 - w.left - p.offsetWidth / 2, ft = root && root.querySelector('.r3f:not(.bare)'), y = ft ? ft.getBoundingClientRect().top - w.top - p.offsetHeight - 2 : w.height - p.offsetHeight - 3; /* at the very foot, off the figures */ p.style.left = Math.max(4, Math.min(w.width - p.offsetWidth - 4, x)) + 'px'; p.style.top = y + 'px';
    }, 350);
  },
  out(now) { this.hint(null); clearTimeout(this.t); const f = () => { this.k = ''; if (this.el) { this.el.remove(); this.el = null; } }; if (now) f(); else this.t = setTimeout(f, 120); },
  show() { if (this.el) this.el.remove(); this.el = null; if (panel.el) return; const e = this.el = document.createElement('div'); e.className = 'tops ' + this.side; e.innerHTML = `<h4>${L(...TOP[this.k][0])}</h4><ol><li>${L('正在看…', 'Looking…')}</li></ol>`; document.getElementById('w').append(e); },
  async poll(k) {
    if (this.k !== k || !this.el) return; let r; try { r = await SH.call('widget_top', k); } catch (e) { console.error(e); }
    if (this.k !== k || !this.el) return; const box = this.el.querySelector('ol');
    /* an empty list while the gauge shows work was not read: said as it is, and asked again at once */
    const v = SH.tele.v, some = r && r.list && r.list.some(g => g[k] > 0), work = k === 'gpu' ? v.gpu > 2 : k === 'vram' ? v.vram > .3 : true;
    if (!some && (!r || r.unread || work)) { this.miss++; box.innerHTML = `<li>${this.miss < 6 ? L('正在看…', 'Looking…') : L('暂时读不到', 'Not available right now')}</li>`; setTimeout(() => this.poll(k), this.miss < 6 ? 500 : 2000); return; }
    this.miss = 0;
    if (r && r.list) {
      const [, fmt, full] = TOP[k], l = r.list.filter(g => g[k] > 0).slice(0, 10), mx = full || Math.max(1, ...l.map(g => g[k])), dup = {}; l.forEach(g => { dup[g.n] = (dup[g.n] || 0) + 1; });
      box.innerHTML = l.length ? l.map((g, i) => `<li><i style="width:${Math.min(100, g[k] / mx * 100).toFixed(1)}%"></i><em>${i + 1}</em><span>${esc(dup[g.n] > 1 ? g.exe : g.n)}${g.k > 1 ? `<small> ×${g.k}</small>` : ''}</span><b>${fmt(g[k])}</b></li>`).join('') : `<li>${L('现在没有程序在用', 'Nothing is using it now')}</li>`;
    } else box.innerHTML = `<li>${L('暂时读不到', 'Not available right now')}</li>`;
    setTimeout(() => this.poll(k), 2000);
  },
};

/* ---- skins ---- */
/* the four shelves of the skin list, and the order in them; a skin that is on none of them goes to the first */
const SHELF = [[['立体', '3D'], ['shelf', 'chips', 'twin', 'tower']], [['简约', 'Simple'], ['water', 'moon', 'batt', 'flip', 'light', 'dark', 'bare']], [['可爱', 'Cute'], ['duo', 'boba', 'flower', 'cute', 'toon']], [['硬朗', 'Bold'], ['engine', 'steel', 'race']], [['复古', 'Retro'], ['lcd', 'pixel', 'west', 'ink', 'batik']]];
const shelf = s => { const i = SHELF.findIndex(g => g[1].includes(s.id)); return i < 0 ? 1 : i; }, onShelf = i => list.filter(s => shelf(s) === i).sort((a, b) => SHELF[i][1].indexOf(a.id) - SHELF[i][1].indexOf(b.id));
const list = []; let cur = null, root = null, extra = [], raf = 0, last = 0, on = false;
/* highest processor watts seen on this PC: the full scale for its gauge (no tool reports the limit) */
let cpuPeak = +store.get('skin.cpuPeak', 0) || 0;
/* what the skins read. p = the usage, 0 to 1: the full scale of every gauge is 100 %. q = watts as a share of their full
   scale. hot = what the colour and the mood follow, in degrees: the temperature, or how busy it is when that is worse
   (75 % reads as 65 degrees, 90 % as 75; being busy alone never reaches the red, which is kept for real heat). */
const BUSY = [[0, 0], [50, 40], [62, 54], [75, 65], [90, 75], [100, 78]];
const busy = l => { for (let i = 1; i < BUSY.length; i++) if (l <= BUSY[i][0]) { const [a, A] = BUSY[i - 1], [b, Z] = BUSY[i]; return A + (Z - A) * (l - a) / (b - a); } return 78; };
const d = { cpu: {}, gpu: {}, ram: {}, vram: {}, perDay: null, today: 0, more: {} };
function read() {
  const v = SH.tele.v;
  if (v.cpuPower > cpuPeak && v.cpuPower < 600) { cpuPeak = v.cpuPower; if (!SH.tele.simulated) store.set('skin.cpuPeak', Math.round(cpuPeak)); }
  Object.assign(d.cpu, { temp: v.cpuTemp, watt: v.cpuPower, load: v.cpu, max: Math.max(ok(v.gpuShared) ? 30 : 65, cpuPeak * 1.08) }); Object.assign(d.gpu, { temp: v.gpuTemp, watt: v.gpuPower, load: v.gpu, max: v.gpuPowerLimit || (ok(v.gpuShared) ? 40 : 250) });
  for (const x of [d.cpu, d.gpu]) { x.q = Math.max(0, Math.min(1, ok(x.watt) ? x.watt / x.max : (x.load || 0) / 100)); x.ld = x.ld === undefined ? x.load || 0 : x.ld + ((x.load || 0) - x.ld) * .35; x.hot = Math.max(ok(x.temp) ? x.temp : 40, busy(x.ld)); x.p = ok(x.load) ? Math.max(0, Math.min(1, x.load / 100)) : x.q; }
  const G = [1, 2, 3, 4, 6, 8, 10, 11, 12, 16, 20, 24, 32, 48, 64, 96, 128, 192, 256, 384, 512], full = t => G.find(x => x >= t - .3) || Math.round(t);
  for (const [o, u, t] of [[d.ram, v.ram, v.ramTotal], [d.vram, ok(v.vram) || !ok(v.gpuShared) ? v.vram : v.gpuShared, ok(v.vram) || !ok(v.gpuShared) ? v.vramTotal : v.ramTotal]]) Object.assign(o, { u, t, k: ok(u) && t ? Math.min(1, u / t) : null, full: t ? full(t) : null, lv: !t ? 'ok' : u / t > .9 ? 'red' : u / t > .78 ? 'hot' : 'ok' });
  if (ok(v.cpuPower) || ok(v.gpuPower)) { const w = (v.cpuPower || 0) + (v.gpuPower || 0); d.w = d.w === undefined ? w : d.w + (w - d.w) * .3; d.perDay = d.w * 24 / 1000; } else d.perDay = null;
  const t = miles.today(); d.today = (t[0] + t[1]) / 1000;
  extra.forEach(x => { const [a, b] = x.val(v); d.more[x.k] = [a, b]; });
}
const NET = 40;
const SHORT = { down: ['↓', '↓'], up: ['↑', '↑'], ping: ['延迟', 'Ping'], disk: ['硬盘', 'Disk'] };
const ctx = {
  L, DRAG, get more() { return extra.map(x => `<span class="m ${DRAG}" data-k="${x.k}" title="${esc(x.full)}"><i>${SHORT[x.k] ? L(...SHORT[x.k]) : x.n}</i><b>–</b></span>`).join(''); },
  odo: c => `<button class="${c}" data-odo title="${L('照现在这样，处理器加显卡一天用多少度电。点开看最近七天', 'Electricity per day at this rate (processor + graphics card). Click for the last seven days')}"><span class="sp"><b>—</b><i>${L('度/天', 'kWh/day')}</i></span><span class="pt"></span></button>`,
};
/* never chosen: the skin that goes with the look */
const pickId = conf => { const c = conf || SH.state.settings, l = c.uiLook || 'simple', id = c.widgetSkin || (l === 'simple' || l === 'real' ? (document.documentElement.dataset.mode === 'light' ? 'light' : 'dark') : l); return list.find(s => s.id === id) || list.find(s => s.id === (id === 'tanks' ? 'shelf' : '')) || list[0]; };
let nap = 0;
function loop(now) {
  if (!on) return; clearTimeout(nap); const gap = 1000 / (cur.fps || 30) - (now - last);
  /* the slow skins may sleep in between; the ones that turn count screen refreshes, so their pictures come at even distances */
  if (gap > 3) { if (cur.fps < 24) nap = setTimeout(() => { if (on) raf = requestAnimationFrame(loop); }, Math.max(0, gap - 7)); else raf = requestAnimationFrame(loop); return; } raf = requestAnimationFrame(loop); const dt = Math.min(.1, (now - last) / 1000); last = now;
  if (!(SH.effInt && SH.effInt() === 'min' && now - (loop.slow || 0) < 1000)) { loop.slow = now; cur.frame(dt, d, now / 1000); }
}
function stage() {
  if (!cur || cur.fluid || !root) return; const W = main.clientWidth, H = main.clientHeight, k = Math.min(W / cur.w, H / cur.h); if (!(k > 0)) return;
  root.style.transform = `translate(${((W - cur.w * k) / 2).toFixed(2)}px,${((H - cur.h * k) / 2).toFixed(2)}px) scale(${k.toFixed(4)})`; root.style.setProperty('--k', k);
}
async function choose(id) {
  const s = list.find(x => x.id === id); if (!s || s === cur) return;
  SH.state.settings.widgetSkin = id; await SH.call('widget_skin', id); SH.widgetApply({ widgetMode: 'full', widgetSkin: id });
}
const keepSize = (w, h) => { const S = SH.state.settings; S.widgetSkinSize = Object.assign({}, S.widgetSkinSize, { [cur.id]: [w, h] }); S.widgetSize_full = [w, h]; SH.call('settings_set', { widgetSkinSize: S.widgetSkinSize, widgetSize_full: [w, h] }); };
SH.skins = {
  heat, step, rgba, css, mix, ok, esc, L, list, choose, panel, tops, miles, data: d, /* a style without room of its own for the network gets a small strip under it: down, up and the latency */
  add(s) { if (!s.fluid && !/\bmore\b/.test(String(s.html))) { s.net = NET; s.h += NET; } list.push(s); },
  size(conf) { const s = pickId(conf); return s ? { w: s.w, h: s.h } : { w: 660, h: 404 }; },
  /* the size chosen for this skin; the first skin also takes the size saved before skins had their own */
  saved(conf) { const s = pickId(conf), z = (conf.widgetSkinSize || {})[s.id]; if (z) return s.net && Math.abs(z[1] / z[0] - (s.h - s.net) / s.w) < .02 ? [z[0], Math.round(z[0] * s.h / s.w)] : z; /* a size from before the network strip: the strip is added below it */ const o = conf.widgetSize_full; return !conf.widgetSkinSize && s === list[0] && o && o[1] >= 220 ? o : null; },
  limits() { const s = cur || pickId(), a = side.on ? SW : 0, b = side.on ? SH0 : 0; return { minW: Math.round(s.w * .5), minH: Math.round(s.h * .5), maxW: Math.round(s.w * 2.4) + a, maxH: Math.max(b, Math.round(s.h * 2.4)) }; },
  side,
  /* an edge was dragged: the free part around the drawing goes, so nothing invisible is left over the desktop */
  resized() {
    stage(); if (!cur || innerWidth <= 100 || side.on) return; const k = Math.min(innerWidth / cur.w, innerHeight / cur.h), w = Math.round(cur.w * k), h = Math.round(cur.h * k);
    if (Math.abs(w - innerWidth) + Math.abs(h - innerHeight) > 6) SH.call('widget_resize', w, h); keepSize(w, h);
  },
  mount(box, ex, conf) {
    if (cur && cur.unmount) cur.unmount(); cur = pickId(conf); extra = ex; if (!miles.ready) miles.load(); if (panel.el) panel.close(); tops.out(true); box.dataset.skin = document.body.dataset.skin = cur.id; read();
    box.innerHTML = cur.fluid ? cur.html(ctx) : `${cur.net ? `<div class="skn ${DRAG}" style="width:${cur.w}px;height:${cur.h}px">` : ''}<div class="sk sk-${cur.id} ${DRAG}" style="width:${cur.w}px;height:${cur.h - (cur.net || 0)}px">${cur.html(ctx)}</div>${cur.net ? `<div class="sknet ${DRAG}">${ctx.more}</div></div>` : ''}`; root = cur.fluid ? box : box.firstChild;
    root.querySelectorAll('[data-odo]').forEach(b => { b.onclick = () => panel.open('board'); });
    root.querySelectorAll('[data-top]').forEach(e => { e.addEventListener('pointerenter', () => { clearTimeout(tops.t); if (!press.down) tops.hint(e); }); e.addEventListener('pointerleave', () => { if (!press.down) tops.out(); }); e.addEventListener('click', v => { if (press.moved || v.target.closest('button')) return; const r = e.getBoundingClientRect(); tops.open(e.dataset.top, r.left + r.width / 2 > innerWidth / 2 ? 'L' : 'R'); }); });
    if (cur.mount) cur.mount(root, d); stage(); this.paint();
    on = !!cur.frame; clearTimeout(nap); cancelAnimationFrame(raf); if (on) { last = performance.now(); raf = requestAnimationFrame(loop); }
  },
  paint() {
    if (!cur || !root) return; read();
    root.querySelectorAll('[data-odo]').forEach(b => { b.querySelector('.sp b').textContent = d.perDay === null ? '—' : d.perDay.toFixed(1); const p = b.querySelector('.pt'); if (p) p.innerHTML = zh() ? `今天已用 <b>${kwh(d.today * 1000)}</b> 度` : SH.t('Today <b>{n}</b> kWh', { n: kwh(d.today * 1000) }); });
    root.querySelectorAll('.m[data-k]').forEach(m => { const x = d.more[m.dataset.k]; if (x) m.querySelector('b').innerHTML = x[0] === '—' ? '—' : `${x[0]}${m.dataset.k === 'ping' ? `<small>${x[1]}</small>` : ''}`; });
    if (cur.paint) cur.paint(d); if (panel.k === 'board') panel.draw();
  },
  stop() { on = false; tops.out(true); if (panel.el) panel.close(); cancelAnimationFrame(raf); if (cur && cur.unmount) cur.unmount(); cur = root = null; if (main) delete document.body.dataset.skin; },
};
if (!main) return; /* the main window only needs size() */

/* ---- buttons: skins and lock ---- */
const LK = 'eng.lock', big = () => !!document.querySelector('.w.M-skin');
let locked = store.get(LK, '') === '1';
const btn = (id, f) => { const b = document.createElement('button'); b.id = id; b.addEventListener('click', f); document.getElementById('sizeBtn').before(b); return b; };
const pb = btn('skinBtn', () => side.on ? side.close() : panel.open('pick')); pb.innerHTML = '<svg class="i" viewBox="0 0 24 24"><rect x="4" y="4" width="7" height="7" rx="1.5"/><rect x="13" y="4" width="7" height="7" rx="1.5"/><rect x="4" y="13" width="7" height="7" rx="1.5"/><circle cx="16.5" cy="16.5" r="3.5"/></svg>'; 
const lb = btn('lockBtn', () => { locked = !locked; store.set(LK, locked ? '1' : '0'); show(); });
const show = () => { pb.title = L('换款式', 'Skins'); document.body.classList.toggle('locked', locked); lb.innerHTML = `<svg class="i" viewBox="0 0 24 24"><rect x="5" y="11" width="14" height="9" rx="2"/><path d="${locked ? 'M8 11V7a4 4 0 0 1 8 0v4' : 'M8 11V7a4 4 0 0 1 7.5-2'}"/></svg>`; lb.title = locked ? L('已锁住，点一下解锁', 'Locked. Click to unlock') : L('锁住位置和大小', 'Lock position and size'); }; show();
/* locked: a press never reaches the window drag or the edges; the buttons still work */
for (const n of ['mousedown', 'pointerdown', 'touchstart']) window.addEventListener(n, e => { const c = s => e.target.closest && e.target.closest(s); if (c('.rank') || c('.sz') && n === 'mousedown') { e.stopImmediatePropagation(); return; } if (locked && !c('button')) { e.stopImmediatePropagation(); if (n !== 'touchstart') e.preventDefault(); } }, true);
/* the wheel scales it, proportions kept */
let tm = 0;
window.addEventListener('wheel', e => {
  if (locked || !big() || !cur || (e.target.closest && e.target.closest('.rank,.sidep'))) return; e.preventDefault();
  sizer.to((sizer.w || sizer.now()) * (e.deltaY < 0 ? 1.05 : 1 / 1.05)); clearTimeout(tm); tm = setTimeout(() => sizer.done(), 500);
}, { passive: false });
/* the corner to pull: bottom right, seen whenever the pointer is on the widget. The drawing keeps its proportions, the top
   left corner stays. The page follows the pointer itself, so it also works with the skin list open. */
const grip = document.createElement('div'); grip.className = 'grip'; grip.title = L('按住拖动，调大小', 'Drag to resize'); grip.innerHTML = '<svg viewBox="0 0 24 24"><path d="M20 9 9 20M20 15l-5 5"/></svg>'; document.getElementById('w').append(grip);
grip.addEventListener('mousedown', e => { e.preventDefault(); e.stopPropagation(); });
grip.addEventListener('pointerdown', e => {
  if (e.button !== 0 || locked || !cur) return; e.preventDefault(); e.stopPropagation(); grip.setPointerCapture(e.pointerId); document.body.classList.add('sizing'); tops.out(true);
  const x = e.screenX, y = e.screenY, w0 = sizer.now(), q = cur.h / cur.w;
  /* the corner follows the pointer, whichever way it went further: sideways or down */
  const move = v => { const a = v.screenX - x, b = (v.screenY - y) / q; sizer.to(w0 + (Math.abs(a) > Math.abs(b) ? a : b), 'NW'); };
  const up = () => { grip.removeEventListener('pointermove', move); document.body.classList.remove('sizing'); sizer.done(); };
  grip.addEventListener('pointermove', move); grip.addEventListener('pointerup', up, { once: true }); grip.addEventListener('pointercancel', up, { once: true });
});
new ResizeObserver(stage).observe(main);
SH.tele.on(v => { if (!SH.tele.simulated || SH.engineTest) miles.add(v); });
addEventListener('pagehide', () => { if (miles.ready) store.set(MK, JSON.stringify(miles.days)); });
})();
