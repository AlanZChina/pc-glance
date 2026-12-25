/* Widget skin · Digital watch, seven-segment digits. Part of a modified StellarHub (GPL-3.0). */
'use strict';
(() => {
const K = SH.kit, D = 'pywebview-drag-region';
/* segments a to g of a 32 x 60 digit, and which ones each figure lights */
const SEG = ['4,1 28,1 23,7 9,7', '30,3 30,28 27,30 24,27 24,9', '30,57 30,32 27,30 24,33 24,51', '4,59 28,59 23,53 9,53', '2,57 2,32 5,30 8,33 8,51', '2,3 2,28 5,30 8,27 8,9', '6,30 9,27 23,27 26,30 23,33 9,33'];
const ON = { 0: 'abcdef', 1: 'bc', 2: 'abged', 3: 'abgcd', 4: 'fgbc', 5: 'afgcd', 6: 'afgedc', 7: 'abc', 8: 'abcdefg', 9: 'abcdfg', '-': 'g', ' ': '' };
const digit = `<svg class="dg" viewBox="0 0 32 60">${SEG.map(p => `<polygon points="${p}"/>`).join('')}</svg>`;
const show = (es, s) => { s = s.padStart(es.length); es.forEach((e, i) => { const l = ON[s[i]] || ''; [...e.children].forEach((p, j) => p.classList.toggle('on', l.includes('abcdefg'[j]))); }); };
const half = (n, k) => `<div class="hf ${D}" data-top="${k}" data-e="${k}"><i>${n}</i><div class="dd">${digit.repeat(3)}<u>%</u></div><div class="r"><b class="l-w">—</b><b class="l-t">—</b></div></div>`;
const mem = (n, k) => `<div class="mm ${D}" data-top="${k}" data-m="${k}"><i>${n}</i><span>${'<s></s>'.repeat(12)}</span><b>—</b></div>`;
let E = [], M = [];
SH.skins.add({
  id: 'lcd', name: ['电子表', 'Digital watch'], w: 500, h: 236, sw: ['#1b1d1f', '#b9c4a6', '#20261c'],
  html: ({ L, odo }) => `<div class="cs ${D}"><div class="hd1 ${D}"><span>PC GLANCE</span><em></em></div><div class="lc ${D}">${half('CPU', 'cpu')}${half('GPU', 'gpu')}${mem(L('内存', 'RAM'), 'ram')}${mem(L('显存', 'VRAM'), 'vram')}</div>${odo('od')}</div>`,
  mount(r, d) {
    E = [...r.querySelectorAll('.hf')].map(e => ({ e, d: d[e.dataset.e], g: [...e.querySelectorAll('.dg')], w: e.querySelector('.l-w'), t: e.querySelector('.l-t') })); this.wd = r.querySelector('.hd1 em');
    M = [...r.querySelectorAll('.mm')].map(e => ({ e, d: d[e.dataset.m], s: [...e.querySelectorAll('s')], b: e.querySelector('b') })); this.lc = r.querySelector('.lc');
  },
  paint(d) {
    for (const o of E) { const n = K.n(o.d); show(o.g, n === '—' ? '-' : n); K.set(o.w, K.w(o.d)); K.set(o.t, K.t(o.d)); o.e.dataset.lv = K.tone(o.d); }
    for (const { e, d: x, s, b } of M) { e.dataset.lv = x.lv; const n = Math.round((x.k || 0) * 12); s.forEach((h, i) => h.classList.toggle('on', i < n)); K.set(b, K.gb(x) + K.of(x)); }
    const w = Math.max(K.tone(d.cpu), K.tone(d.gpu)); this.lc.dataset.lv = w; const a = K.tone(d.cpu) >= K.tone(d.gpu) ? d.cpu : d.gpu; K.set(this.wd, w ? `${a === d.cpu ? 'CPU' : 'GPU'} ${K.word(a)}` : '');
  },
});
})();
