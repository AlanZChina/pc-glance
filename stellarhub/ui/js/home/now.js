/* StellarHub (modified version, GPL-3.0) · the "Overview" Home view: everything the PC tells, on one page that never scrolls.
   One plain sentence; the processor, the graphics card, the memory and the video memory, each with its own part drawn as
   it is in this PC (3D in the 3D look: js/home/hw3d.js; flat in the others: js/home/hwflat.js; make and model from
   js/home/brands.js); the programs behind them as blocks; every fan in a cell of its own at its real speed; the disks as
   water tanks; and a strip with the network, electricity and the rest.
   What a PC does not report is left out, never guessed: a laptop or normal mode simply shows fewer cells. */
'use strict';
(() => {
const { $, $$, esc, ic, state, anim, EASE } = SH, t = SH.t, T = SH.tele;
const gv = v => (SH.gpuSel ? SH.gpuSel.view(v) : v), num = x => x !== null && x !== undefined && !Number.isNaN(x);
const pct = x => (x >= 9.95 || x === 0 ? Math.round(x) : x.toFixed(1)) + '%', size = m => m >= 1024 ? SH.fmt1(m / 1024) + ' GB' : Math.round(m) + ' MB';
const comp = id => SH.PC.components.find(c => c.id === id) || {}, short = s => String(s || '').replace(/\((R|TM)\)/gi, '').replace(/^(Intel|NVIDIA|AMD)\s+/i, '').replace(/\b(GeForce|Processor|CPU)\b/g, '').replace(/@.*$/, '').replace(/\s+/g, ' ').trim();
const gig = x => SH.fmt1(x) + ' GB', ghz = x => x.toFixed(x >= 10 ? 1 : 2) + ' GHz', rpm = n => t('{n} rpm', { n: SH.fmtInt(n) });
const HW = () => SH.PC.hw || {};
/* the memory's speed as the PC information has it ("4800 MT/s", "5600 MHz") */
const ramSpeed = () => { for (const [, x] of comp('ram').rows || []) if (/MT\/s|MHz/i.test(x)) return String(x); return ''; };
SH.icons.add({
  corebig: '<rect x="4" y="4" width="16" height="16" rx="3"/><rect x="8" y="8" width="8" height="8" rx="1.4" fill="currentColor"/>',
  coresmall: '<rect x="4" y="4" width="16" height="16" rx="3"/><path d="M8.7 8.7h.01M15.3 8.7h.01M8.7 15.3h.01M15.3 15.3h.01" stroke-width="3.6"/>' });
/* f: 0 to 1; b: the large number; kv: the rows beside it (value, name); bad, warn: where the colour changes */
const K = [
  { k: 'cpu', ic: 'cpu', n: t('Processor'), who: t('Using the processor'), cell: pct, f: v => num(v.cpu) ? v.cpu / 100 : null, warn: .75, bad: .92, model: () => short(comp('cpu').title),
    kv: v => { const b = v.board || {}; return [num(v.cpuTemp) && [Math.round(v.cpuTemp) + ' °C', t('Temperature')], num(v.cpuPower) && [Math.round(v.cpuPower) + ' W', t('Power')], num(v.clockBig) ? [ghz(v.clockBig), t('Big cores')] : num(v.cpuFreq) && [ghz(v.cpuFreq), t('Clock')], num(v.clockSmall) && [ghz(v.clockSmall), t('Small cores')], num(b.hot) && [b.hot + ' °C', t('Hottest core')], num(v.fanCpu) && [rpm(v.fanCpu), t('Fan')]]; } },
  { k: 'gpu', ic: 'gpu', n: t('Graphics'), who: t('Using the graphics card'), cell: pct, f: v => num(gv(v).gpu) ? gv(v).gpu / 100 : null, warn: .85, bad: .97, model: () => short(comp('gpu').title),
    kv: v => { const g = gv(v); return [num(g.gpuTemp) && [Math.round(g.gpuTemp) + ' °C', t('Temperature')], num(g.gpuPower) && [Math.round(g.gpuPower) + (num(v.gpuLimit) ? ` / ${v.gpuLimit} W` : ' W'), t('Power')], num(g.gpuClock) && [ghz(g.gpuClock), t('Clock')], num(v.fanGpuRpm) ? [v.fanGpuRpm ? rpm(v.fanGpuRpm) : t('Idle'), t('Fan')] : num(g.fanGpu) && [Math.round(g.fanGpu) + '%', t('Fan')]]; } },
  { k: 'ram', ic: 'ram', n: t('Memory'), who: t('Using the memory'), cell: size, f: v => num(v.ram) && v.ramTotal ? v.ram / v.ramTotal : null, warn: .8, bad: .92, model: () => ramSpeed(),
    kv: v => num(v.ram) ? [[gig(v.ram), t('In use')], [gig(Math.max(0, v.ramTotal - v.ram)), t('Free')], num(v.ramCommit) && num(v.ramCommitLimit) && [`${Math.round(v.ramCommit)} / ${Math.round(v.ramCommitLimit)}`, t('Committed'), t('Memory the programs asked Windows for, and the most Windows can give. Close to the limit, programs start to fail.')], num(v.ramCache) && [gig(v.ramCache), t('Cache')]] : [] },
  { k: 'vram', ic: 'layers', n: t('Video memory'), who: t('Using the video memory'), cell: size, f: v => { const g = gv(v); return num(g.vram) && g.vramTotal ? g.vram / g.vramTotal : null; }, warn: .85, bad: .95, model: () => { const m = gv(T.v).gpuMemClock; return num(m) ? ghz(m) : ''; },
    kv: v => { const g = gv(v); return num(g.vram) ? [[gig(g.vram), t('In use')], [gig(Math.max(0, (g.vramTotal || 0) - g.vram)), t('Free')], num(v.gpuEnc) && [v.gpuEnc + '%', t('Encoding')], num(v.gpuDec) && [v.gpuDec + '%', t('Decoding')]] : []; } },
];
const FAKE = [['ffmpeg', 1, 31, 0, 1660, 0], ['Google Chrome', 62, 21, 3.2, 2540, 212], ['Python', 27, 12, 42, 5440, 2694], ['Godot Engine', 4, 8.1, 7.4, 5260, 1439], ['Visual Studio Code', 18, 5.8, .4, 2140, 96], ['Microsoft Edge', 21, 2.3, 3.5, 1204, 411], ['Desktop Window Manager', 1, 1.6, 2.7, 214, 1022], ['Discord', 7, 1.1, .6, 640, 180], ['Spotify', 6, .7, .2, 420, 74], ['Steam', 9, .5, 0, 380, 60], ['WhatsApp', 4, .2, .1, 310, 41], ['OneDrive', 2, .1, 0, 140, 0]];
let root = null, sel = 'cpu', data = null, timer = 0, busy = false, cards = [], off = null, ask = null, hotT = 0;
/* graphics built into the processor: a chip, and without memory of its own there is no memory card to show */
const inside = n => /graphics|iris|uhd|vega|\d{3}M$/i.test(n) && !/\b[AB]\d{3}\b|RX Vega/i.test(n);
const list = () => K.filter(m => m.k !== 'vram' && m.k !== 'gpu' || SH.PC.components.some(c => c.id === 'gpu')).filter(m => m.k !== 'vram' || !SH.sharedVram() && !(inside(HW().gpu || comp('gpu').title || '') && !(gv(T.v).vramTotal >= 1)));
const seen = () => root && root.isConnected && state.view === 'home' && !document.hidden;

/* ---- the sentence: the one thing worth knowing first ---- */
const names = (k, n = 2) => { const l = (data || []).filter(g => g[k] > 0).sort((a, b) => b[k] - a[k]), tot = l.reduce((s, g) => s + g[k], 0); return l.slice(0, n).filter((g, i) => !i || g[k] > tot * .15).map(g => g.n); };
function verdict(v) {
  const g = gv(v), f = Object.fromEntries(K.map(m => { const h = (cards.find(c => c.m.k === m.k) || { h: [] }).h.slice(-3); return [m.k, h.length ? h.reduce((a, b) => a + b, 0) / h.length : m.f(v) ?? 0]; })), who = k => { const l = names(k); return l.length ? (l.length > 1 ? t('{a} and {b} are using the most.', { a: l[0], b: l[1] }) : t('{a} is using the most.', { a: l[0] })) : ''; };
  if ((v.cpuTemp ?? 0) >= 95 || (g.gpuTemp ?? 0) >= 88) return ['bad', t('Temperature too high'), t('Make sure the fans turn and the vents are clear.')];
  if (f.ram >= .92) return ['bad', t('Memory is almost full'), `${who('ram')} ${t('Close what you don\'t need and it will feel faster.')}`, 'ram'];
  if (f.cpu >= .9) return ['bad', t('The processor is at full load'), who('cpu'), 'cpu'];
  if (f.vram >= .95) return ['warn', t('Video memory is almost full'), who('vram'), 'vram'];
  if (f.gpu >= .85) return ['warn', t('The graphics card is at full load'), who('gpu'), 'gpu'];
  if (f.gpu >= .45 && f.gpu >= f.cpu) return ['busy', t('The graphics card is at work'), who('gpu'), 'gpu'];
  if (f.cpu >= .4) return ['busy', t('The processor is busy'), who('cpu'), 'cpu'];
  return ['ok', t('Running smoothly'), t('Plenty of power to spare.')];
}
const RANK = { ok: 0, busy: 1, warn: 2, bad: 3 };
let said = '', saidAt = 0, saidLv = 0, mine = 0;
function say(v) {
  const [lv, a, b, k] = verdict(v), now = Date.now();
  /* a sentence stays five seconds: it is read, not chased. Something worse is said at once */
  if (a !== said && now - saidAt < 5000 && saidAt && RANK[lv] <= saidLv) return; saidLv = RANK[lv];
  /* the list below follows the sentence, until the user points at a gauge */
  if (k && k !== sel && now - mine > 60000 && !ask && !root.matches(':hover') && cards.some(c => c.m.k === k)) pick(k);
  const box = $('.nw-say', root); if (a !== said) { said = a; saidAt = now; $('h1', box).textContent = a; box.dataset.lv = lv; anim(box, [{ opacity: .2 }, { opacity: 1 }], { d: 320 }); }
  const p = $('p', box); if (p.textContent !== b) { p.textContent = b; p.title = b; } box.dataset.k = k || '';
}

/* ---- gauges ---- */
const BARS = 30, PTS = 40;
/* the number runs to its new value; the first time from zero, with the ring */
function number(c, f) {
  if (f === null) { c.b.textContent = '—'; c.x = null; return; } const to = f * 100, from = c.x ?? 0; c.x = to; if (c.wait) return;
  const show = x => { const n = Math.round(x); if (n !== c.n) { c.n = n; c.b.innerHTML = `${n}<small>%</small>`; } }; cancelAnimationFrame(c.raf);
  const d = c.first ? 1100 : 500; c.first = false; if (SH.effInt() === 'min' || state.lite && d < 1000 || Math.abs(to - from) < 1.5) return show(to);
  const t0 = performance.now(), step = now => { const k = Math.max(0, Math.min(1, (now - t0) / d)), e = 1 - Math.pow(1 - k, 3); show(from + (to - from) * e); if (k < 1 && c.el.isConnected) c.raf = requestAnimationFrame(step); }; c.raf = requestAnimationFrame(step);
}
/* the curve of the last 40 readings. It slides one step to the left while the next reading comes, so it never jumps */
function line(c, f) {
  const p = c.pts, W = 200, H = 44, dx = W / (PTS - 2); while (p.length < PTS - 1) p.push(f); p.push(f); if (p.length > PTS) p.shift(); if (!c.path.getClientRects().length) return;
  const y = x => (H - 3 - Math.min(1, x) * (H - 7)).toFixed(1), n = p.length, X = i => (W + dx - (n - 1 - i) * dx).toFixed(1); let s = `M${X(0)} ${y(p[0])}`;
  for (let i = 1; i < n; i++) { const m = ((+X(i - 1)) + (+X(i))) / 2; s += `C${m.toFixed(1)} ${y(p[i - 1])} ${m.toFixed(1)} ${y(p[i])} ${X(i)} ${y(p[i])}`; }
  c.path.setAttribute('d', s); c.fill.setAttribute('d', `${s}L${X(n - 1)} ${H}L${X(0)} ${H}Z`); if (c.mv) c.mv.cancel();
  if (SH.effInt() !== 'min') c.mv = c.svg.animate([{ transform: 'none' }, { transform: `translateX(${(-100 / (PTS - 1)).toFixed(3)}%)` }], { duration: Math.max(500, +state.settings.teleRate || 1000), easing: 'linear', fill: 'forwards' });
}
const put = (e, h) => { if (e && e._h !== h) { e._h = h; e.innerHTML = h; } }, text = (e, s) => { if (e && e.textContent !== s) e.textContent = s; };
const lvOf = (m, f) => f === null ? 'ok' : f >= m.bad ? 'bad' : f >= m.warn ? 'warn' : 'ok';
function readCards() {
  if (!seen()) return; const v = T.v, g = gv(v);
  for (const c of cards) {
    const f = c.m.f(v), lv = lvOf(c.m, f);
    while (c.h.length < BARS - 1) c.h.push(f ?? 0); c.h.push(f ?? 0); if (c.h.length > BARS) c.h.shift();
    number(c, f); const kv = c.m.kv(v).filter(Boolean); put(c.s, kv.slice(0, c.room || 4).map(([a, b, x]) => `<span${x ? ` title="${x}"` : ''}><i>${b}</i><b>${a}</b></span>`).join('')); if (!K0 || !c.titled) { const md = c.m.model(); if (md) text(c.md, md); }
    if (c.el.dataset.lv !== lv) c.el.dataset.lv = lv; text(c.wd, lv === 'bad' ? t('Almost full') : lv === 'warn' ? t('Getting high') : t('Plenty left'));
    if (c.cores) drawCores(c, v); else { line(c, f ?? 0); c.bars.forEach((e, i) => { const x = c.h[i - (BARS - c.h.length)]; e.style.transform = `scaleY(${Math.max(.03, x || 0).toFixed(3)})`; }); }
  }
  if (eng) { /* the parts: how busy and how warm */
    const q = k => cards.find(c => c.m.k === k), cp = q('cpu'), gp = q('gpu'), vr = q('vram');
    if (cp) eng.load(cp.hw, (v.cpu || 0) / 100, v.cpuTemp ?? 45); if (gp) { eng.load(gp.hw, (g.gpu || 0) / 100, g.gpuTemp ?? 45); eng.speed(gp.hw, gpuFans(v).map(x => x[1])); } if (vr) { const f = K[3].f(v) ?? 0; eng.fill(vr.hw, f, f >= K[3].warn ? 0xf2951d : 0x33b45c); }
  }
  say(v); readRest();
}
/* every core a bar: the big ones first and wider, the small ones after them. A processor with one kind of core has one group */
function drawCores(c, v) {
  const l = v.threads || [], kd = v.coreKinds && v.coreKinds.length === l.length ? v.coreKinds : null, big = [], small = []; l.forEach((x, i) => (kd && !kd[i] ? small : big).push([i, x]));
  const hc = HW().cores || 0, key = big.length + '/' + small.length + '/' + hc; if (c.key !== key) {
    c.key = key; const g = (a, cls, n) => a.length ? `<span class="cg ${cls}" style="flex:${a.length * (cls === 'cbig' && small.length ? 1.55 : 1)} 1 0"><i>${ic(cls === 'csm' ? 'coresmall' : 'corebig')}${n}</i><span class="cb">${a.map(([i]) => `<s><u data-i="${i}"></u></s>`).join('')}</span></span>` : '';
    c.cores.innerHTML = g(big, 'cbig', small.length ? t('{n} big cores', { n: hc > small.length && hc - small.length <= big.length ? hc - small.length : big.length }) : hc && hc < big.length ? t('{a} cores, {b} threads', { a: hc, b: big.length }) : t('{n} threads', { n: big.length })) + g(small, 'csm', t('{n} small cores', { n: small.length })); c.us = $$('u', c.cores);
  }
  c.us.forEach(u => { const x = l[+u.dataset.i] || 0; u.style.transform = `scaleY(${Math.max(.03, x).toFixed(2)})`; const h = x >= .9 ? '1' : '0'; if (u.dataset.h !== h) u.dataset.h = h; });
}

/* ---- the parts of this PC, by make and model ---- */
let K0 = null, eng = null, engKind = '', made = '';
const zh = () => (SH.i18n && SH.i18n.lang || 'zh') === 'zh', load = f => import(new URL('js/home/' + f, document.baseURI).href);
const want = () => SH.hw3d && SH.hw3d() ? '3d' : 'flat';
/* the drawing engine for the look in use; without WebGL (or when the graphics chip lets go of it) the flat one */
async function engine() {
  const kind = want(); if (eng && engKind === kind) return eng; const box = root;
  if (!K0) K0 = await load('brands.js'); let e = null, was = kind;
  if (kind === '3d') { try { const H = await load('hw3d.js'); if (root === box) e = new H.Cells({ lost: () => { SH.no3d = true; if (root) build(true); } }); } catch (x) { console.warn('3D', x); SH.no3d = true; was = 'flat'; } }
  if (!e && root === box) { const F = await load('hwflat.js'); if (root === box) e = new F.Flat(); }
  if (root !== box || !e) { if (e) e.dispose(); return null; }
  if (eng) eng.dispose(); eng = e; engKind = want() === '3d' && e.flat ? 'flat' : was; made = ''; eng.still = still(); document.documentElement.dataset.hwd = e.flat ? 'flat' : '3d'; return eng;
}
const num2 = s => +(String(s || '').match(/[\d.]+/) || [0])[0];
/* what the engine measured (pc_info's hw); a PC it knows less about falls back to the plain names */
function parts() {
  const h = HW(), g = gv(T.v), ch = SH.gpuSel && SH.gpuSel.multi && SH.gpuSel.multi() ? SH.gpuSel.chosen(SH.gpuSel.list()) : null, cn = h.cpu || comp('cpu').title || '', gn = ch ? ch.name : h.gpu || comp('gpu').title || '', main = !ch || ch.name === h.gpu, C = K0.cpuOf(cn), gb = Math.round(g.vramTotal || 0);
  const G = gn ? K0.gpuOf(gn, main ? h.gpuPnp || '' : '') : null, lap = G && (G.laptop || /laptop|notebook/i.test(SH.PC.type || '') && !/\b(RTX|GTX|RX|Arc) ?\w*\d{3,4}/i.test(gn) || SH.PC.type === 'laptop'), M = G ? K0.memOf(G.model, gb, main ? T.v.gpuBus : 0, lap) : null;
  let R = (h.ram || []).map(r => ({ ...r })); if (!R.length) { const rows = comp('ram').rows || [], mk = (rows.find(([, x]) => /^[A-Z][\w .-]+$/i.test(x) && !/\d/.test(x)) || [])[1] || '', q = rows.map(([, x]) => String(x).match(/(\d+)\s*×\s*(\d+)\s*GB/)).find(Boolean), n = q ? Math.min(8, +q[1]) : 1; R = Array.from({ length: n }, () => ({ maker: mk, part: '', gb: q ? +q[2] : num2(comp('ram').title), speed: num2(ramSpeed()), type: (String(comp('ram').title).match(/(LP)?DDR\d\w?/i) || [''])[0], form: SH.PC.type === 'laptop' ? 'so' : 'dimm', slot: '' })); }
  return { C, G, M, R, lap, gb };
}
const slotOf = s => (String(s).match(/([A-H]\d)\s*$/i) || String(s).match(/DIMM\s*#?(\d+)/i) || [, ''])[1].toUpperCase();
/* one cell each; a cell is only built again when its part changes */
function build(again) {
  engine().then(e => {
    if (!e || !root) return; const px = SH.lookId() === 'pixel' ? 1.5 : 0; if (!e.flat && (e.px || 0) !== px) { e.px = px; e.pack = true; e.wake(); } const p = parts(), v = T.v, q = k => cards.find(c => c.m.k === k), key = JSON.stringify([p.C.z, p.G && p.G.z, p.R, p.gb, gpuFans(v).length, p.M]); if (key === made && !again) return; made = key; P0 = p;
    const c = q('cpu'), g = q('gpu'), m = q('ram'), r = q('vram'), set = (el, spec) => e.part(el, engKind + JSON.stringify(spec), spec), head = (x, s, tag) => { x.titled = true; put(x.md, (tag ? `<u class="nw-tag" style="--tg:${tag[1]}">${tag[0]}</u>` : '') + esc(s)); x.md.title = s; };
    if (c) { set(c.hw, { t: 'cpu', o: { b: p.C.b, l: p.C.l, s: p.C.s, f: p.C.f, v: p.C.v, fx: 1 } }); head(c, zh() ? p.C.z : short(HW().cpu || comp('cpu').title)); }
    if (g && p.G) {
      const G = p.G, fans = gpuFans(v).length, gn = HW().gpu || comp('gpu').title || '', chip = p.lap || inside(gn), nm = G.model.replace(/ (Laptop|Mobile)\b.*/i, ''), two = G.series ? [G.series, nm.replace(/^(RTX|ARC)\s+/i, m => G.series.toUpperCase().endsWith(m.trim().toUpperCase()) ? '' : m)] : (nm.match(/^(.*graphics)\s*(.*)$/i) || [0, nm, '']).slice(1).filter(Boolean);
      set(g.hw, G.soc ? { t: 'cpu', o: { b: G.chip, l: [G.soc.n], v: G.soc.v, f: 'soc', die: 1, cores: HW().gpuCores || 0 } } : chip ? { t: 'cpu', o: { b: G.chip, l: two, s: p.lap && G.series ? 'LAPTOP' : '', f: 'bga', fx: 1 } } : { t: 'gpu', o: { b: G.b, series: G.series, fans: Math.min(3, fans || 2), led: G.chip && G.chip.a } });
      const own = inside(gn); head(g, own ? G.model : zh() ? G.z : [G.b && G.b.t, G.model].filter(Boolean).join(' '), G.chip && [zh() ? own ? '核显' : G.tag : G.chip.t, { nvidia: '#4f8a00', amd: '#d11f2b', intel: '#0068b5', apple: '#3a3f47' }[G.chip.id] || '#555']);
    }
    if (m) {
      const R = p.R, sol = R.length > 4 && R.every(x => x.form && !/^(so|dimm)$/.test(x.form)) || R.length && R.every(x => x.form === 'chip'), one = R[0] || {}, B = K0.ramOf(one.maker, one.part), tot = R.reduce((a, x) => a + (x.gb || 0), 0), shown = sol ? [{ ...one, gb: tot }] : R.slice(0, 8), spd = x => [x.type, x.speed].filter(Boolean).join('-');
      if (m.sticks !== shown.length || m.hw.children.length !== shown.length) { [...m.hw.children].forEach(x => e.drop(x.firstChild)); m.sticks = shown.length; m.hw.innerHTML = shown.map(() => '<span class="sl"><span class="hw"></span><u></u></span>').join(''); m.hw.dataset.n = shown.length > 4 ? 'many' : shown.length; }
      const same = new Set(shown.map(x => slotOf(x.slot))).size < shown.length; shown.forEach((x, i) => { const s = m.hw.children[i], b = K0.ramOf(x.maker, x.part); set(s.firstChild, sol ? { t: 'cpu', o: { b: b, l: [x.type || 'RAM', `${x.gb} GB`], s: '', f: 'bga' } } : { t: 'ram', o: { b, form: x.form === 'dimm' ? 'dimm' : 'so', sink: x.form === 'dimm' && !!b && (x.speed || 0) > (/DDR5/i.test(x.type) ? 5600 : 3200), cap: x.gb ? x.gb + 'GB' : '', spd: spd(x) } }); text(s.lastChild, sol || same ? '' : slotOf(x.slot)); });
      head(m, [B ? (zh() ? B.z : B.t) : '', sol || !one.gb ? (tot ? tot + ' GB' : '') : t('{n} × {size} GB', { n: R.length, size: one.gb }), spd(one)].filter(Boolean).join(' · '));
    }
    if (r && p.G) { const M = p.M; set(r.hw, { t: 'vram', o: { n: Math.min(12, M.n || Math.max(2, Math.min(8, Math.round((p.gb || 8) / 2)))), each: M.each ? M.each + ' GB' : '', die: p.G.model.replace(/ (Laptop|GPU).*/i, ''), fill: .3 } }); head(r, [M.type, M.n ? t('{n} chips × {size} GB', { n: M.n, size: M.each }) : p.gb ? p.gb + ' GB' : ''].filter(Boolean).join(' · ')); }
    made = key; restT = 0; readCards(); if (again !== true && first3d) { const f = first3d; first3d = null; f(); }
  }).catch(x => { console.error(x); made = ''; });
}
let P0 = null, first3d = null;

/* ---- programs: blocks as large as what each one takes ---- */
function pick(k) {
  if (sel === k) return; sel = k; if (ask) askOff(); cards.forEach(c => { const on = c.m.k === k; c.el.classList.toggle('on', on); c.el.setAttribute('aria-selected', on); });
  $$('.nw-seg [data-k]', root).forEach(e => e.classList.toggle('on', e.dataset.k === k)); $('.nw-list', root).dataset.k = k; text($('.nw-who', root), K.find(m => m.k === k).who); paint(true);
}
/* what Windows itself runs has no name a person would know */
const OURS = { system: () => t('Windows itself'), registry: () => t('Windows registry'), 'memory compression': () => t('Windows memory saver'), memcompression: () => t('Windows memory saver') };
const KEEP = /^(system|registry|dwm|csrss|wininit|winlogon|services|lsass|svchost|explorer|smss|memcompression|memory compression|stellarhub|pc-glance|fontdrvhost|sihost|audiodg|msmpeng|secure system|vmmem.*)(\.exe)?$/i;
const icons = new Map(), soft = new Map(); let tiles = new Map(), order = [];
/* squarified: every block as square as it can be */
function lay(l, x, y, w, h, out) {
  if (!l.length) return; const tot = l.reduce((s, i) => s + i.a, 0), side = Math.min(w, h), area = w * h; let best = 1e9, k = 1, sum = l[0].a, s = 0;
  for (let i = 0; i < l.length; i++) { s += l[i].a; const th = s / tot * area / side, worst = Math.max(...l.slice(0, i + 1).map(q => { const z = q.a / s * side; return Math.max(z / th, th / z); })); if (worst > best) break; best = worst; k = i + 1; sum = s; }
  const th = sum / tot * area / side; let o = 0; for (const q of l.slice(0, k)) { const z = q.a / sum * side; out.push(w <= h ? [q, x + o, y, z, th] : [q, x, y + o, th, z]); o += z; }
  if (w <= h) lay(l.slice(k), x, y + th, w, h - th, out); else lay(l.slice(k), x + th, y, w - th, h, out);
}
function paint(moved) {
  if (!root || !data) return; const box = $('.nw-tm', root), W = box.clientWidth + 6, H = box.clientHeight + 6; if (W < 60 || H < 40) return; const v = T.v, g = gv(v), pc = sel === 'cpu' || sel === 'gpu', m = K.find(q => q.k === sel);
  const used = pc ? (sel === 'cpu' ? v.cpu : g.gpu) || 0 : ((sel === 'ram' ? v.ram : g.vram) || 0) * 1024, full = pc ? 100 : Math.max(1, (sel === 'ram' ? v.ramTotal : g.vramTotal || 1) * 1024);
  /* the sizes follow smoothed figures, so the blocks do not jump with every reading; the text is the reading itself */
  const l = []; for (const x of data) { const id = sel + x.key, s = soft.has(id) && !moved ? soft.get(id) * .55 + x[sel] * .45 : x[sel]; soft.set(id, s); if (x[sel] > 0) l.push({ x, s }); } l.sort((a, b) => b.s - a.s);
  const sum = l.reduce((a, q) => a + q.s, 0), all = Math.max(used, sum) || 1, max = Math.max(4, Math.min(14, Math.floor(W * H / 8800))), top = l.filter((q, i) => i < max && q.s / all > (i < 4 ? .004 : .013)); if (!top.length) { $('.nw-none', root).hidden = false; text($('.nw-none', root), pc && used <= 2 ? t('Nothing is using it right now.') : t('Checking…')); tiles.forEach(e => e.remove()); tiles.clear(); return; } $('.nw-none', root).hidden = true;
  /* two programs of nearly the same size keep their places */
  const at = new Map(order.map((k, i) => [k, i])); top.sort((a, b) => { const d = b.s - a.s; return Math.abs(d) < .16 * Math.max(a.s, b.s) && at.has(a.x.key) && at.has(b.x.key) ? at.get(a.x.key) - at.get(b.x.key) : d; }); order = top.map(q => q.x.key);
  const mineS = top.reduce((a, q) => a + q.s, 0), rest = Math.max(0, all - mineS), items = top.map(q => ({ a: Math.max(q.s, mineS * .012), q })); if (rest / all > .02) items.push({ a: Math.min(rest, mineS * .2), q: null });
  const o = []; lay(items, 0, 0, W, H, o); const keep = new Set();
  /* blocks only glide when none of them would pass over another on the way; otherwise they take their new places at once */
  const cross = (() => {
    const l = o.map(([i, x, y, w, h]) => { const e = tiles.get(i.q ? i.q.x.key : '~'), b = [x, y, w - 6, h - 6]; return { a: e && e._p || b, b }; });
    for (const f of [.25, .5, .75, 1]) {
      const m = l.map(q => q.a.map((v, n) => v + (q.b[n] - v) * f));
      for (let i = 0; i < m.length; i++) for (let j = i + 1; j < m.length; j++) { const p = m[i], q = m[j]; if (Math.min(p[0] + p[2], q[0] + q[2]) - Math.max(p[0], q[0]) > 3 && Math.min(p[1] + p[3], q[1] + q[3]) - Math.max(p[1], q[1]) > 3) return true; }
    }
    return false;
  })();
  box.classList.toggle('snap', cross);
  o.forEach(([i, x, y, w, h], n) => {
    const p = i.q && i.q.x, key = p ? p.key : '~'; keep.add(key); let e = tiles.get(key); const fresh = !e;
    if (!e) { e = document.createElement('div'); e.className = 'tl'; e.innerHTML = p ? `<span class="ti"></span><b></b><small></small><button class="tx" data-end aria-label="${t('Close {name}', { name: esc(p.n) })}" title="${t('Close {name}', { name: esc(p.n) })}">${ic('x')}</button>` : `<b>${t('Others')}</b><small></small>`; tiles.set(key, e); box.append(e); if (!still()) anim(e, [{ opacity: 0, transform: 'scale(.86)' }, { opacity: 1, transform: 'none' }], { d: 320, fill: 'none' }); }
    w -= 6; h -= 6; const d = Math.min(w, h), nm = w > 84 && h > 66, vl = w > 46 && h > 44, s = Math.round(Math.max(18, Math.min(104, d * (nm ? .47 : .56)))), f = Math.max(12.5, Math.min(21, d * .118)), b = [x, y, w, h].map(z => z.toFixed(1)).join();
    if (e._b !== b) { if (cross && !fresh && !still()) anim(e, [{ opacity: .25 }, { opacity: 1 }], { d: 260, fill: 'none' }); e._b = b; e._p = [x, y, w, h]; e.style.cssText = `left:${x.toFixed(1)}px;top:${y.toFixed(1)}px;width:${w.toFixed(1)}px;height:${h.toFixed(1)}px;--s:${s}px;--f:${f.toFixed(1)}px`; } if (fresh) void e.offsetWidth; e._g = p;
    const cl = 'tl ' + (!p ? 'z' : n < 1 ? 'a' : n < 4 ? 'b' : 'c') + (p && KEEP.test(p.exe) ? ' keep' : '') + (nm ? h > s + f * 2.7 + 34 ? ' w2' : '' : ' nn') + (vl ? '' : ' nv'); if (e.className !== cl) e.className = cl;
    const raw = p ? p[sel] : Math.max(0, used - l.filter(q => keep.has(q.x.key) || at.has(q.x.key)).reduce((a, q) => a + (keep.has(q.x.key) ? q.x[sel] : 0), 0)), pt = raw / full * 100;
    if (p) { const src = p.ic || icons.get(p.key); put($('.ti', e), src ? `<img src="${src}" alt="" draggable="false">` : `<i>${esc(p.n.slice(0, 1).toUpperCase())}</i>`); text($('b', e), p.n); e.title = `${p.n}${p.k > 1 ? ' · ' + t('{n} processes', { n: p.k }) : ''}`; }
    text($('small', e), m.cell(raw) + (!pc && w > 118 && pt >= .1 ? ` · ${pt >= 9.95 ? Math.round(pt) : pt.toFixed(1)}%` : ''));
  });
  tiles.forEach((e, k) => { if (!keep.has(k)) { tiles.delete(k); if (still()) e.remove(); else anim(e, [{ opacity: 1 }, { opacity: 0, transform: 'scale(.9)' }], { d: 180 }).finished.then(() => e.remove()).catch(() => e.remove()); } });
}
async function poll() {
  clearTimeout(timer); if (!root) return;
  if (seen() && !busy) {
    busy = true; let r = null; try { r = T.simulated ? { list: (SH.fakeTop || FAKE).map(([n, k, cpu, gpu, ram, vram]) => { const j = 1 + (Math.random() - .5) * .16; return { key: n.toLowerCase(), n, exe: n + '.exe', k, cpu: cpu * j, gpu: gpu * j, ram: ram * (1 + (j - 1) / 8), vram: vram * (1 + (j - 1) / 8) }; }) } : await SH.call('widget_top', 'all', [...icons.keys()]); } catch (e) { console.error(e); }
    busy = false; if (root && r && r.list) { data = r.list; for (const g of data) { if (OURS[g.key]) g.n = OURS[g.key](); if (g.ic) icons.set(g.key, g.ic); } if (!ask) paint(); say(T.v); }
  }
  if (root) timer = setTimeout(poll, state.lite ? 5000 : 2500);
}
/* closing a program: asked at the foot of the blocks, which stand still meanwhile */
function askEnd(e) {
  askOff(); const g = e._g; if (!g) return; ask = g; e.classList.add('ask'); const q = $('.nw-q', root); q.innerHTML = `<span>${t('Close {name}? Unsaved work in it will be lost.', { name: esc(g.n) })}</span><button class="btn sm danger" data-yes>${t('Close')}</button><button class="btn sm sec" data-no>${t('Cancel')}</button>`; q.hidden = false; anim(q, [{ opacity: 0, transform: 'translateY(12px)' }, { opacity: 1, transform: 'none' }], { d: 200 }); $('[data-no]', q).focus();
}
const askOff = () => { ask = null; if (!root) return; $$('.tl.ask', root).forEach(e => e.classList.remove('ask')); $('.nw-q', root).hidden = true; };
async function end() {
  const g = ask; askOff(); if (!g) return; const r = T.simulated ? { killed: 1 } : await SH.engine('monitor', 'end_process', g.exe);
  if (r && r.killed) { data = data.filter(x => x.key !== g.key); paint(); SH.toast(t('{name} is closed.', { name: g.n })); } else SH.toast(r && r.denied && !state.admin ? t('Windows did not allow closing {name}: try administrator mode.', { name: g.n }) : t('Could not close {name}.', { name: g.n }), { kind: 'error' });
}

/* ---- today: electricity (counted by the desktop widget: watts x time, a row per day), network and free space ---- */
const day = d => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
let restT = 0;
function miles() {
  const out = {}, add = o => { for (const k in o || {}) if (Array.isArray(o[k])) out[k] = Math.max(out[k] || 0, ((+o[k][0] || 0) + (+o[k][1] || 0)) / 1000); };
  if (T.simulated) return Object.fromEntries([1.1, 3.4, 5.2, 2.6, 4.8, 6.1, 3.9].map((x, i) => [day(new Date(Date.now() - i * 864e5)), x]));
  add(state.settings.engineMiles); try { add(JSON.parse(localStorage.getItem('eng.miles') || '{}')); } catch { /* the copy in the settings is enough */ }
  return out;
}
/* ---- fans and temperatures ---- */
/* the names LibreHardwareMonitor gives a motherboard's sensors, in plain words; an unknown one keeps its own */
const NAMES = [[/^fan( \d+)?$/i, m => t('Fan') + (m[1] || '')], [/^cpu (opt|optional)/i, () => t('Processor fan 2')], [/^cpu fan/i, () => t('Processor fan')], [/pump|aio/i, () => t('Pump')], [/^chipset fan|^pch fan/i, () => t('Chipset fan')], [/^(?:system|chassis|case|sys)[ _]*fan ?#?(\d*)/i, m => t('Case fan {n}', { n: m[1] }).trim()], [/^fan ?#?(\d+)/i, m => t('Fan {n}', { n: m[1] })],
  [/^vrm|mos/i, () => t('VRM')], [/^(chipset|pch)/i, () => t('Chipset')], [/^(system|motherboard|mainboard)/i, () => t('Board')], [/^cpu socket/i, () => t('CPU socket')], [/^pcie/i, () => t('Card slot')], [/^m\.?2/i, () => t('M.2 slot')], [/^temperature ?#?(\d+)/i, m => t('Sensor {n}', { n: m[1] })]];
const nice = n => { for (const [re, f] of NAMES) { const m = re.exec(n); if (m) return f(m); } return n; };
const still = () => SH.effInt() === 'min';
/* every fan of the graphics card on its own; a driver that only knows a percentage gives that */
function gpuFans(v) {
  const g = gv(v), l = (v.fanGpuRpms || []).filter(num), nm = i => l.length > 1 ? t('GPU {n}', { n: i + 1 }) : t('Graphics card fan'), main = !(SH.gpuSel && SH.gpuSel.multi && SH.gpuSel.multi()) || g === v || g.fanGpu === v.fanGpu;
  if (l.length && main) return l.map((r, i) => [nm(i), r, String(r), 'gpuFan']); if (num(v.fanGpuRpm) && main) return [[nm(0), v.fanGpuRpm, String(v.fanGpuRpm), 'gpuFan']]; return num(g.fanGpu) ? [[nm(0), g.fanGpu * 25, Math.round(g.fanGpu) + '%', 'gpuFan']] : [];
}
function fans(v) {
  const b = (v.board || {}).fans || [], pump = b.some(([n, r]) => /pump|aio/i.test(n) && r > 0), l = b.map(([n, r]) => [pump && /^cpu fan/i.test(n) ? t('Cooler') : nice(n), r, String(r), /pump|aio/i.test(n) ? 'pump' : 'caseFan']);
  if (!l.length && num(v.fanCpu)) l.push([t('Processor fan'), v.fanCpu, String(v.fanCpu), 'caseFan']); return l.concat(gpuFans(v));
}
/* [name, °C, where it gets warm, where it is too hot] */
function temps(v) {
  const g = gv(v), b = v.board || {}, o = [num(v.cpuTemp) && [t('Processor'), v.cpuTemp, 80, 95], num(g.gpuTemp) && [t('Graphics'), g.gpuTemp, 78, 88], num(b.hotBig) && [t('Big cores'), b.hotBig, 85, 98], num(b.hotSmall) && [t('Small cores'), b.hotSmall, 85, 98], num(g.gpuHotspot) && [t('Graphics hot spot'), g.gpuHotspot, 90, 105], num(g.gpuMemTemp) && [t('Video memory'), g.gpuMemTemp, 88, 100]].filter(Boolean);
  for (const [n, x] of b.temps || []) if (!/^cpu( core)?$/i.test(n)) o.push([nice(n), x, 75, 95]);
  for (const d of v.disks || []) if (num(d.temp)) o.push([t('Disk {l}', { l: d.vols.map(x => x.l).join(' ') }), d.temp, 65, 78]); return o;
}
let fanEls = [], tempEls = [], diskEls = [], fanKey = '';
/* rows are kept and only their figures change */
function rows(box, els, n, html) { while (els.length > n) { const e = els.pop(); if (eng) $$('.hw', e).forEach(x => eng.drop(x)); e.remove(); } while (els.length < n) { const e = document.createElement('div'); e.innerHTML = html; const f = e.firstElementChild; box.append(f); els.push(f); } }
/* so many rows that each fan gets the largest square there is */
function grid(n, w, h, foot) { let best = [1, 0]; for (let r = 1; r <= Math.min(3, n); r++) { const c = Math.ceil(n / r), s = Math.min((w - (c - 1) * 8) / c, (h - (r - 1) * 8) / r - foot); if (s > best[1] * 1.04) best = [r, s]; } const r = best[0], per = Array.from({ length: r }, (_, i) => Math.floor(n / r) + (i >= r - n % r ? 1 : 0)), gcd = (a, b) => b ? gcd(b, a % b) : a, L = per.reduce((a, b) => a * b / gcd(a, b), 1); return { L, span: per.flatMap(c => Array(c).fill(L / c)) }; }
function readFans(v) {
  const box = $('.nw-fan', root), fb = $('.nf', box), tb = $('.nt', box), F = fans(v).slice(0, 12), Q = temps(v), none = !F.length && !Q.length && !SH.has('admin'), askA = SH.has('admin') && !state.admin && (!(v.board || {}).fans || !num(v.cpuTemp)), CT = SH.cpuTemp, askD = !askA && state.admin && !num(v.cpuTemp) && !!CT && CT.offering() && CT.status && CT.status.state === 'not_installed', askN = askA ? 'a' : askD ? 'd' : '';
  if ((box.style.display === 'none') !== none) { box.style.display = none ? 'none' : ''; box.parentNode.style.gridTemplateColumns = none ? '1.42fr 1.24fr' : ''; } const ab = $('.nw-ask', box); if (ab.dataset.k !== askN) { ab.dataset.k = askN; ab.hidden = !askN; if (askN) ab.innerHTML = ic(askA ? 'shield' : 'download') + `<span><b>${askA ? t('Show the CPU temperature and every fan') : t('The CPU temperature needs one free driver')}</b><i>${askA ? t('Click here, then choose Yes in the Windows prompt') : t('Click here to install it')}</i></span>`; } const no = !F.length; if (box.classList.contains('nofan') !== no) box.classList.toggle('nofan', no); text($('.nw-fn', box), no ? '' : t('Speed in rpm'));
  rows(fb, fanEls, F.length, '<div class="f"><span class="hw"></span><i></i></div>'); const gk = [F.length, fb.clientWidth, fb.clientHeight].join(); if (F.length && gk !== fanKey) { fanKey = gk; fb.classList.toggle('many', F.length > 5); const G = grid(F.length, fb.clientWidth, fb.clientHeight, 20); fb.style.gridTemplateColumns = `repeat(${G.L},minmax(0,1fr))`; fanEls.forEach((e, i) => { e.style.gridColumn = `span ${G.span[i]}`; }); }
  F.forEach(([n, r, s, k], i) => { const e = fanEls[i], h = e.firstChild; text(e.lastChild, r > 0 || F.length > 5 ? n : `${n} · ${t('Idle')}`); if (!eng) return; const acc = k === 'gpuFan' && P0 && P0.G && P0.G.b ? P0.G.b.a : undefined; eng.part(h, engKind + k + acc, { t: k, o: { rpm: '0', accent: acc } }); eng.speed(h, [r]); eng.say(h, s); });
  const cols = 5, room = (tb.clientHeight > 74 || no ? Math.max(1, Math.floor((tb.clientHeight + 7) / 44)) : 1) * cols; if (Q.length > room) Q.length = room; rows(tb, tempEls, Q.length, '<div class="q"><b></b><i></i></div>');
  Q.forEach(([n, x, w, h], i) => { const e = tempEls[i], lv = x >= h ? 'bad' : x >= w ? 'warn' : 'ok'; text(e.firstChild, Math.round(x) + '°'); text(e.lastChild, n); if (e.dataset.lv !== lv) e.dataset.lv = lv; });
}

/* ---- disks: a tank each, filled as far as the disk is ---- */
const KIND = { nvme: () => t('Fast SSD'), ssd: () => t('Ordinary SSD'), hdd: () => t('Hard disk'), stick: () => t('USB stick'), card: () => t('Memory card') }, tb = x => x >= 1000 ? (x / 1024).toFixed(2).replace(/\.?0+$/, '') + ' TB' : Math.round(x) + ' GB', mbs = x => x >= 10 ? Math.round(x) : SH.fmt1(x);
const kindOf = d => !KIND[d.kind] ? '' : d.ext && (d.kind === 'hdd' || d.kind === 'ssd') ? t(d.kind === 'hdd' ? 'External hard disk' : 'External SSD') : KIND[d.kind](), shape = d => ({ nvme: 'nvme', stick: 'stick', card: 'reader', hdd: d.ext ? 'hdd' : 'hdd35' })[d.kind] || (d.ext ? 'hdd' : 'sata');
/* how it is connected: an NVMe disk by its slot (each PCIe generation doubles the speed), the others by their cable */
const wire = d => d.pci ? `PCIe ${d.pci[0]}.0` : d.bus || '';
/* the most its connection carries; a USB disk has no such figure, so the fastest this page has seen it */
let peak = {}; try { peak = JSON.parse(localStorage.getItem('nw.peak') || '{}'); } catch { /* starts over */ }
function fastest(d) {
  if (d.pci) { const x = ({ 1: .25, 2: .5, 3: .985, 4: 1.969, 5: 3.938, 6: 7.56 })[d.pci[0]] * d.pci[1]; if (x) return t('up to {n} GB/s', { n: x.toFixed(1) }); }
  if (/sata/i.test(d.bus || '') && !d.ext && d.kind !== 'hdd') return t('up to {n} MB/s', { n: 600 }); const s = Math.max(d.read || 0, d.write || 0), k = d.name || d.n; if (s > (peak[k] || 0) * 1.03 && s > 5) { peak[k] = Math.round(s); try { localStorage.setItem('nw.peak', JSON.stringify(peak)); } catch { /* only for this session */ } }
  return peak[k] > 5 ? t('peak {n} MB/s', { n: peak[k] }) : '';
}
function readDisks(v) {
  const box = $('.nd', root), l = (v.disks && v.disks.length ? v.disks : num(v.diskTotal) && v.diskTotal ? [{ name: '', kind: '', temp: null, read: v.diskRead, write: v.diskWrite, vols: [{ l: SH.caps.os === 'windows' ? 'C' : '', used: v.diskUsed, total: v.diskTotal }] }] : []).slice(0, 8), n = l.length;
  if (box._n !== n) { box._n = n; box.style.gridTemplate = n < 3 ? `repeat(${n || 1},minmax(0,1fr))/minmax(0,1fr)` : `repeat(${Math.ceil(n / 2)},minmax(0,1fr))/repeat(2,minmax(0,1fr))`; } const each = box.clientHeight / Math.max(1, n < 3 ? n : Math.ceil(n / 2)), low = each < 118, tiny = each < 68; if (box.classList.contains('tiny') !== tiny) box.classList.toggle('tiny', tiny); if (box.classList.contains('low') !== low) box.classList.toggle('low', low);
  rows(box, diskEls, n, `<div class="d"><p class="a"><b></b><i></i></p><span class="hw"></span><span class="ub"><u></u></span><p class="m"><i></i><em></em></p></div>`);
  l.forEach((d, i) => {
    const e = diskEls[i], us = d.vols.reduce((a, x) => a + x.used, 0), to = d.vols.reduce((a, x) => a + x.total, 0) || 1, f = us / to, lv = f >= .95 ? 'bad' : f >= .88 ? 'warn' : 'ok', [a, m] = $$('p', e), raw = (HW().disks || []).find(x => x.n === d.n), nm = raw && raw.name || d.name || '';
    if (n % 2 && n > 2 && i === n - 1) e.style.gridColumn = '1/-1'; else if (e.style.gridColumn) e.style.gridColumn = '';
    text($('b', a), d.vols.map(x => x.l ? t('Drive {l}', { l: x.l }) : SH.sysDriveName()).join(' ')); text($('i', a), tb(to)); put($('i', m), `<span>${t('In use')}</span> <b>${tb(us)}</b>`); put($('em', m), `<span>${t('Free')}</span> <b>${tb(to - us)}</b>`); const w = `scaleX(${Math.max(.01, Math.min(1, f)).toFixed(3)})`; if (e._w !== w) { e._w = w; $('u', e).style.transform = w; } if (e.dataset.lv !== lv) e.dataset.lv = lv;
    /* the rest is there for whoever wants it, on the mouse */
    e.title = [[nm, kindOf(d), wire(d)].filter(Boolean).join(' · '), [d.read >= .1 || d.write >= .1 ? t('reads {a} · writes {b} MB/s', { a: mbs(d.read), b: mbs(d.write) }) : '', fastest(d)].filter(Boolean).join(' · ')].filter(Boolean).join('\n');
    if (eng && K0) { const b = K0.diskOf(nm); const sh = shape(d), h = $('.hw', e); if (h.dataset.s !== sh) h.dataset.s = sh; eng.part(h, engKind + sh + nm, { t: shape(d), o: { b, m: K0.short(nm, b).replace(/ \d{4}$/, ''), light: !!b && b.id === 'greatwall' } }); }
  });
}

/* ---- the strip ---- */
const PENDS = [['junk', 'optimizer', 'clean', () => t('Can be cleaned'), n => `${SH.fmt1(n)} GB`, () => t('Nothing to clean')], ['apps', 'updater', 'overview', () => t('App updates'), n => t('{n} programs', { n }), () => t('All up to date')]];
function readStrip(v) {
  const g = gv(v), w = (num(v.cpuPower) ? v.cpuPower : 0) + (num(g.gpuPower) ? g.gpuPower : 0), m = miles(), now = m[day(new Date())] || 0, P = state.settings.pending || {}, rate = w * 24 / 1000, ping = num(v.ping) ? v.ping : null;
  const cell = (id, n, note, b, x = '', go = '') => `<${go ? 'button' : 'span'} class="c" data-c="${id}"${go}><i>${n}<small>${note}</small></i><b>${b}</b>${x}</${go ? 'button' : 'span'}>`, bar = f => `<span class="bar"><u style="transform:scaleX(${Math.max(.012, Math.min(1, f)).toFixed(3)})"></u></span>`;
  /* where the latency lies: up to 50 ms, up to 120, beyond */
  const at = ping === null ? 0 : ping < 50 ? ping / 50 / 3 : ping < 120 ? (1 + (ping - 50) / 70) / 3 : Math.min(.985, (2 + (ping - 120) / 180) / 3);
  put($('.nw-strip', root), [
    cell('net', t('Network speed'), num(v.link) ? t(v.linkWifi ? 'Wi-Fi link {n} Mb/s' : 'Cable link {n} Mb/s', { n: v.link }) : '', num(v.down) ? `<span>↓ ${mbs(v.down)}</span> <span>↑ ${mbs(v.up ?? 0)}</span> <em>Mb/s</em>` : '—', num(v.link) && num(v.down) ? bar((v.down + (v.up || 0)) / v.link) : ''),
    cell('ping', t('Latency'), ping === null ? '' : ping < 50 ? t('Fast') : ping < 120 ? t('Normal') : t('Slow, games may lag'), ping === null ? '—' : `${Math.round(ping)} <em>ms</em>`, ping === null ? '' : `<span class="sc"><u></u><u></u><u></u><s style="left:${(at * 100).toFixed(1)}%"></s></span>`),
    cell('kwh', t('Electricity today'), w ? t('About {n} kWh a day', { n: rate.toFixed(1) }) : '', `${now >= 10 ? now.toFixed(1) : now.toFixed(2)} <em>${t('kWh')}</em>`, w ? bar(now / Math.max(rate, now, .1)) : ''),
    cell('up', t('Up time'), num(v.battery) ? t('Battery {n}%', { n: v.battery }) : num(v.uptime) && v.uptime > 7 * 86400 ? t('Time for a restart') : '', num(v.uptime) ? SH.fmtUptime(v.uptime) : '—'),
    cell('proc', t('Running'), '', num(v.procs) ? t('{n} processes', { n: SH.fmtInt(v.procs) }) : '—'),
    ...PENDS.filter(([, go]) => SH.has(go)).map(([k, go, tab, n, f, none]) => { const e = P[k]; return cell(k, n(), '', e ? e.n ? f(e.n) : none() : t('Check now'), '', ` data-go="${go}" data-tab="${tab}"`); }),
  ].join(''));
}
function readRest() { if (!root || !seen()) return; const v = T.v; try { readFans(v); readDisks(v); readStrip(v); } catch (e) { if (!restT) { restT = 1; console.error(e); } } }

/* how many rows of figures fit beside each part */
function room() { for (const c of cards) { const h = c.s.parentNode.clientHeight - c.b.offsetHeight - 6, lh = parseFloat(getComputedStyle(c.s).lineHeight) + 3 || 21; c.room = Math.max(2, Math.min(6, Math.floor((h + 3) / lh))); } }
function enter(first) {
  const base = first ? 200 : 0, up = (el, i, o = {}) => el && anim(el, [{ opacity: 0, transform: `translateY(${o.y || 26}px) scale(${o.s || .975})` }, { opacity: 1, transform: 'none' }], { d: o.d || 700, delay: base + i, e: EASE.out, settle: 'drop' });
  up($('.nw-say', root), 0, { y: 14, s: 1 }); cards.forEach((c, i) => { up(c.el, 80 + i * 75); }); $$('.nw-low>.pan', root).forEach((e, i) => up(e, 380 + i * 75)); up($('.nw-strip', root), 600);
  cards.forEach((c, i) => setTimeout(() => runUp(c), SH.effInt() === 'min' ? 0 : (base + 240 + i * 75) * SH.motion()));
}
const runUp = c => { if (!root || !c.wait) return; c.wait = false; const f = c.m.f(T.v), x = c.x; c.x = 0; if (x !== null && x !== undefined) number(c, f); };
/* every part turns into place in its own cell */
function partsIn() { if (!eng || still()) return; let i = 0; for (const e of $$('.hw', root)) if (eng.m.has(e)) eng.enter(e, i++ * .045, 1.1, .8); }
function mount(wrap, ctx) {
  const l = list(); if (!l.some(m => m.k === sel)) sel = 'cpu'; document.documentElement.dataset.home = 'now'; fanEls = []; tempEls = []; diskEls = []; fanKey = ''; restT = 0; said = ''; saidAt = 0; saidLv = 0; mine = 0; data = null; ask = null; tiles = new Map(); order = []; made = '';
  wrap.innerHTML = `<div class="nw" style="--n:${l.length}"><div class="nw-say" data-lv="ok"><h1>${t('One moment…')}</h1><p> </p></div>
    <div class="nw-m" role="tablist">${l.map(m => `<div class="nw-g pan${m.k === sel ? ' on' : ''}" role="tab" tabindex="0" aria-selected="${m.k === sel}" data-k="${m.k}"><span class="nw-t">${m.n}<em></em></span><span class="${m.k === 'ram' ? 'hws' : 'hw'}"></span><span class="nw-v"><b>—</b><span class="nw-s"> </span></span><span class="nw-ft">${m.k === 'cpu' ? '<span class="nw-cores"></span>' : `<span class="nw-l">${t('The last minute')}<em></em></span><span class="nw-bars">${'<u></u>'.repeat(BARS)}</span><span class="nw-ln" aria-hidden="true"><svg viewBox="0 0 ${(200 * (PTS - 1) / (PTS - 2)).toFixed(2)} 44" preserveAspectRatio="none"><path class="f"/><path class="l"/></svg></span>`}</span></div>`).join('')}</div>
    <div class="nw-low"><div class="nw-list pan" data-k="${sel}"><h4><span class="nw-who">${K.find(m => m.k === sel).who}</span><em>${t('Bigger block, more in use')}</em><span class="nw-seg">${l.map(m => `<button data-k="${m.k}" class="${m.k === sel ? 'on' : ''}">${/^(zh|tw|ja|ko)$/.test(SH.i18n.lang) ? m.k === 'vram' ? t('VRAM') : m.n : m.k.toUpperCase()}</button>`).join('')}</span></h4><div class="nw-tm"></div><div class="nw-none">${t('Looking…')}</div><div class="nw-q" hidden></div></div>
      <div class="nw-fan pan"><h4 class="hf"><span>${t('Fans')}</span><em class="nw-fn"></em></h4><div class="nf"></div><h4 class="ht"><span>${t('Temperatures')}</span></h4><div class="nt"></div><button class="nw-ask" hidden></button></div>
      <div class="nw-dsk pan"><h4><span>${t('Your disks')}</span></h4><div class="nd"></div></div></div>
    <div class="nw-strip pan"></div></div>`;
  root = wrap.firstChild; cards = $$('.nw-g', root).map(el => ({ el, m: K.find(x => x.k === el.dataset.k), b: $('.nw-v>b', el), s: $('.nw-s', el), md: $('.nw-t em', el), wd: $('.nw-l em', el), hw: $('.hw,.hws', el), cores: $('.nw-cores', el), bars: $$('.nw-bars u', el), h: [], pts: [], svg: $('.nw-ln svg', el), path: $('.nw-ln .l', el), fill: $('.nw-ln .f', el), first: true, wait: true }));
  for (const c of cards) {
    /* a short wait, so crossing a card on the way to another does not flip the blocks */
    c.el.addEventListener('pointerenter', () => { clearTimeout(hotT); hotT = setTimeout(() => { mine = Date.now(); pick(c.m.k); }, 220); }); c.el.addEventListener('pointerleave', () => clearTimeout(hotT));
    c.el.addEventListener('focus', () => { mine = Date.now(); pick(c.m.k); }); c.el.addEventListener('click', () => { mine = Date.now(); pick(c.m.k); });
  }
  root.addEventListener('pointermove', e => { if (eng && e.pointerType === 'mouse') { lookXY = [e.clientX, e.clientY]; if (!lookAt) lookAt = setTimeout(() => { lookAt = 0; if (eng && lookXY) eng.look(...lookXY); }, 25); } }, { passive: true }); root.addEventListener('pointerleave', () => { lookXY = null; if (eng) eng.rest(); });
  root.addEventListener('click', e => { if (eng) { const c = e.target.closest('.nw-g,.nf .f,.nd .d'); if (c) $$('.hw', c).forEach((h, i) => { eng.swing(h, i * .06); eng.sweep(h); }); } const g = e.target.closest('.nw-strip [data-go]'); if (g) return SH.go(g.dataset.go, { tab: g.dataset.tab }); const ak = e.target.closest('.nw-ask'); if (ak) return ak.dataset.k === 'd' ? SH.cpuTemp.install() : SH.askAdminAlways && SH.askAdminAlways(); const h = e.target.closest('.nw-seg [data-k]'); if (h) { mine = Date.now(); return pick(h.dataset.k); } if (e.target.closest('[data-yes]')) return end(); if (e.target.closest('[data-no]')) return askOff(); const r = e.target.closest('[data-end]'); if (r) askEnd(r.closest('.tl')); });
  root.addEventListener('keydown', e => { if (e.key === 'Escape' && ask) { e.stopPropagation(); askOff(); } const i = cards.findIndex(c => c.el === document.activeElement); if (i >= 0 && (e.key === 'ArrowRight' || e.key === 'ArrowLeft')) { cards[(i + (e.key === 'ArrowRight' ? 1 : cards.length - 1)) % cards.length].el.focus(); e.preventDefault(); } });
  if (ro) ro.disconnect(); ro = new ResizeObserver(() => { if (!root) return; room(); fanKey = ''; readRest(); if (data && !ask) paint(true); }); for (const e of ['.nw-tm', '.nf', '.nw-v', '.nd']) ro.observe($(e, root));   /* another style or density moves things without a window resize */
  const intro = !!(ctx && ctx.intro), show = intro && !shown && want() === '3d' && !still() && SH.hwShow; let hold = null;
  /* until the parts are known the page says so; it is never just empty */
  if (show) { shown = true; root.classList.add('hush'); hold = document.createElement('div'); hold.className = 'nw-show'; hold.innerHTML = `<div class="nwc mid"><b>${t('Checking the system…')}</b></div>`; root.append(hold); }
  const go = () => { if (hold) hold.remove(); hold = null; };
  /* the disks are told a moment later than the rest: the show waits for them (2 s at most), so all of them are in it */
  const disksIn = async () => { for (let k = 0; k < 40 && root && !((SH.tele.v.disks || []).length); k++) await new Promise(r => setTimeout(r, 50)); /* and for the window to be seen: behind another one nothing is drawn, the show would play to nobody */ for (let n = 0; n < 3 && root; n++) await new Promise(r => requestAnimationFrame(r)); if (root) readCards(); };
  first3d = show ? () => disksIn().then(() => root && (go(), SH.hwShow({ eng, root, cards, parts: P0, fans: () => fanEls, disks: () => diskEls, zh: zh(), esc, reveal: () => { if (root) root.classList.remove('hush'); }, done: () => { if (root) cards.forEach(runUp); } }))) : partsIn;
  room(); off = T.on(readCards); build(); readCards(); poll(); if (show) setTimeout(() => { if (root && first3d) { first3d = null; go(); root.classList.remove('hush'); enter(true); } }, 15000); else enter(intro);
}
let ro = null, shown = false, lookAt = 0, lookXY = null;
function unmount() { if (ro) ro.disconnect(); ro = null; clearTimeout(timer); clearTimeout(hotT); if (typeof off === 'function') off(); off = null; if (eng) eng.dispose(); eng = null; engKind = ''; root = null; cards = []; tiles = new Map(); delete document.documentElement.dataset.home; }
const awake = () => { if (eng) { eng.still = still(); eng.play(state.view === 'home' && !document.hidden); } };
SH.on('view', d => { if (!root) return; awake(); if (d && d.to === 'home') { readCards(); poll(); } }); document.addEventListener('visibilitychange', () => { if (root) { awake(); if (!document.hidden) { readCards(); poll(); } } });
SH.on('power', () => { if (root) awake(); }); SH.on('look', () => { if (root) { build(true); requestAnimationFrame(() => { if (root && data) paint(true); }); } }); SH.on('setting', ({ key }) => { if (root && (key === 'intensity' || key === 'homeGpu')) { awake(); build(); } });

SH.homeVariant({ id: 'now', heavy: true, name: t('Overview'), short: t('Overview'), desc: t('Is the PC busy, and which programs are using it.'), mount, unmount, rebuild() { made = ''; build(true); }, pc() { if (root) { build(); readCards(); readRest(); } }, engine: () => eng, resize() { if (root) { room(); if (data) paint(true); readRest(); } }, onReturn() { awake(); readCards(); poll(); cards.forEach((c, i) => anim(c.el, [{ opacity: 0, transform: 'translateY(14px)' }, { opacity: 1, transform: 'none' }], { d: 420, delay: i * 45, e: EASE.out, settle: 'drop' })); } });
})();
