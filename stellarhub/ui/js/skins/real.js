/* Widget skins · 3D: the stand, the twin fans, the glass tanks, the small tower and the chips. The models are the ones of
   Home (js/home/hw3d.js, hwskin.js) and are only loaded when one of these is chosen. They show the parts of this PC, turn
   with the pointer, and the fans run at their real speed. Without WebGL the four figures stand there as plain text.
   Part of a modified StellarHub (GPL-3.0). */
'use strict';
(() => {
const { ok, L } = SH.skins, D = 'pywebview-drag-region', url = f => new URL('js/home/' + f, document.baseURI).href, KEY = ['cpu', 'gpu', 'ram', 'vram'];
let hw = null, solo = null, root = null, run = 0, scale = 0;
/* what is in this PC: the copy from last time at once, the measured one when it comes */
async function parts() {
  if (hw) return hw; try { hw = JSON.parse(localStorage.getItem('skin.hw') || 'null'); } catch { /* none kept */ }
  const ask = SH.fakeHW ? Promise.resolve({ hw: SH.fakeHW }) : SH.engine('system', 'pc_info'), got = ask.then(p => { const h = p && p.hw; if (h) { try { localStorage.setItem('skin.hw', JSON.stringify(h)); } catch { /* not kept */ } hw = h; } return hw || {}; }).catch(() => hw || {});
  return hw || Promise.race([got, new Promise(r => setTimeout(() => r({}), 6000))]);
}
function spec(K, h) {
  const v = SH.tele.v, own = K.appleOf(h.cpu), name = own ? h.cpu : h.gpu, G = name ? K.gpuOf(name, h.gpuPnp || '') : null, one = G && G.soc, gb = Math.round(v.vramTotal || 0), M = one ? K.unified(name, v.ramTotal) : G ? K.memOf(G.model, gb, v.gpuBus || 0, G.laptop) : {}, C = K.cpuOf(h.cpu || ''), R = (h.ram && h.ram.length ? h.ram : [{ gb: 0, type: '', speed: 0, form: 'dimm' }]).slice(0, 2), t = SH.tele;
  const gf = i => { const l = (t.v.fanGpuRpms || []).filter(x => x > 0); return l.length ? l[i % l.length] : t.v.fanGpuRpm || (t.v.gpu > 20 ? 900 + t.v.gpu * 9 : 0); }, cf = () => { const f = ((t.v.board || {}).fans || []).find(([n, r]) => /cpu/i.test(n) && r > 0); return f ? f[1] : t.v.fanCpu || 700 + (t.v.cpu || 0) * 12; };
  return {
    names: [L('处理器', 'CPU'), L('显卡', 'GPU'), L('内存', 'RAM'), L('显存', 'VRAM')], watt: L(' 瓦', ' W'), cpu: { b: C.b, l: C.l, s: C.s, f: C.f, v: C.v }, mac: !!one, gpu: one ? { b: G.chip, l: [one.n], v: one.v, f: 'soc', die: 1, cores: h.gpuCores || 0 } : { b: G && G.b, series: G ? G.series : '', fans: Math.min(3, (v.fanGpuRpms || []).length || 2), led: G && G.chip && G.chip.a },
    ram: R.map(r => { const b = K.ramOf(r.maker, r.part); if (r.form === 'chip') return { b, form: 'chip', l: [r.type || 'RAM', r.gb ? r.gb + ' GB' : ''] }; return { b, form: r.form === 'dimm' ? 'dimm' : 'so', sink: r.form === 'dimm' && !!b && (r.speed || 0) > (/DDR5/i.test(r.type) ? 5600 : 3200), cap: r.gb ? r.gb + 'GB' : '', spd: [r.type, r.speed].filter(Boolean).join('-') }; }),
    vram: { n: Math.min(12, M.n || 6), each: M.each ? M.each + ' GB' : '', die: one ? one.n + (one.v && ' ' + one.v) : G ? G.model.replace(/ (Laptop|GPU).*/i, '') : 'GPU', fill: .4 }, rpm: gf, rpm2: i => i ? gf(0) : cf(),
  };
}
const say = d => { const m = d.more, q = k => m[k] && m[k][0] !== '—' ? m[k][0] : ''; return [[q('down') && '↓ ' + q('down'), q('up') && '↑ ' + q('up'), q('ping') && L('延迟 ', 'Ping ') + q('ping')].filter(Boolean).join('　'), d.perDay === null ? '' : d.perDay.toFixed(1) + L(' 度/天', ' kWh/day')]; };
const view = d => ({ cpu: d.cpu, gpu: d.gpu, ram: d.ram, vram: d.vram, foot: say(d) });
/* zones: [left, top, width, height] in %, what each part takes; a press there opens who is using it */
const skin = (id, name, w, h, sw, Z, V, bare) => SH.skins.add({
  id, name, w, h, sw, fps: 30,
  html: c => `<div class="r3 ${D}"><canvas class="${D}"></canvas><div class="r3b" hidden>${KEY.map(k => `<span><i>${{ cpu: 'CPU', gpu: 'GPU', ram: L('内存', 'RAM'), vram: L('显存', 'VRAM') }[k]}</i><b data-n="${k}">—</b></span>`).join('')}</div>${Object.entries(Z).map(([k, [x, y, a, b]]) => `<span class="r3z ${D}" data-top="${k.replace(/\d/, '')}" style="left:${x}%;top:${y}%;width:${a}%;height:${b}%"></span>`).join('')}</div><div class="r3f${bare ? ' bare' : ''}">${bare ? '' : c.more}${c.odo('od')}</div>`,
  async mount(r, d) {
    const me = ++run; root = r; scale = 0; const box = r.querySelector('.r3'), cv = box.querySelector('canvas');
    box.addEventListener('pointermove', e => { const b = box.getBoundingClientRect(); if (solo) solo.lean((e.clientY - b.top) / b.height - .5, (e.clientX - b.left) / b.width - .5); }); r.addEventListener('pointerleave', () => { if (solo) { solo.lean(0, 0); solo.near = ''; } }); r.addEventListener('pointerenter', () => { if (solo) solo.sweep(); });
    r.querySelectorAll('.r3z').forEach(z => { z.addEventListener('pointerenter', () => { if (solo) solo.near = z.dataset.top; }); z.addEventListener('click', () => { if (solo) solo.sweep(); }); });
    try {
      const [H, S, K, h] = await Promise.all([import(url('hw3d.js')), import(url('hwskin.js')), import(url('brands.js')), parts()]); if (run !== me) return;
      const o = spec(K, h), s = new H.Solo(cv, () => S.SKINS[id](o), { ...V, lost: () => { if (run === me) plain(); } }); if (run !== me) return s.dispose(); solo = s; solo.set(view(d)); box.classList.add('up');
    } catch (e) { console.warn('3D', e); if (run === me) plain(); }
  },
  unmount() { run++; if (solo) solo.dispose(); solo = root = null; },
  paint(d) { if (solo) solo.set(view(d)); else if (root) KEY.forEach(k => { const x = d[k], b = root.querySelector(`[data-n=${k}]`), p = x.p ?? x.k; if (b) b.textContent = ok(p) ? Math.round(p * 100) + '%' : '—'; }); },
  frame(dt) {
    if (!solo) return; const c = solo.canvas, b = c.getBoundingClientRect(), k = b.width / (c.clientWidth || 1) * (devicePixelRatio || 1); if (Math.abs(k - scale) > .01) { scale = k; solo.size(c.clientWidth, c.clientHeight, Math.max(1.5, Math.min(2.5, k))); }
    solo.frame(dt, SH.effInt && SH.effInt() === 'min');
  },
});
const plain = () => { if (solo) solo.dispose(); solo = null; if (root) { root.querySelector('.r3b').hidden = false; root.querySelector('canvas').hidden = true; } };
skin('shelf', ['展台', 'The stand'], 640, 268, ['#f2f3f6', '#1f86f2', '#9b5be8'], { cpu: [2, 2, 24, 96], gpu: [26, 2, 27, 96], ram: [53, 2, 24, 96], vram: [77, 2, 21, 96] }, { rx: .13, pad: 1.03 });
skin('twin', ['双风扇', 'Twin fans'], 600, 314, ['#1b1f26', '#1f86f2', '#9b5be8'], { cpu: [0, 0, 37.5, 100], ram: [38, 0, 12, 100], vram: [50, 0, 12, 100], gpu: [62.5, 0, 37.5, 100] }, { pad: 1.03 });
skin('tanks', ['玻璃水箱', 'Glass tanks'], 560, 334, ['#1c1f26', '#2dbd63', '#f2951d'], { cpu: [2, 0, 24, 100], gpu: [26, 0, 24, 100], ram: [50, 0, 24, 100], vram: [74, 0, 24, 100] }, { pad: 1.04, rx: .03 });
skin('tower', ['小主机', 'Small tower'], 620, 300, ['#f3f4f7', '#0e1116', '#1f86f2'], { cpu0: [2, 4, 40, 50], gpu0: [2, 54, 40, 42], cpu: [52, 6, 46, 18], gpu: [52, 24, 46, 16], ram: [52, 40, 46, 16], vram: [52, 56, 46, 16] }, { rx: .05, pad: 1.05 }, true);
skin('chips', ['芯片', 'The chips'], 600, 340, ['#26735c', '#4f7bff', '#ff3b22'], { cpu: [0, 0, 50, 78], gpu: [50, 0, 50, 78], ram: [0, 78, 50, 22], vram: [50, 78, 50, 22] }, { pad: 1.1 });
})();
