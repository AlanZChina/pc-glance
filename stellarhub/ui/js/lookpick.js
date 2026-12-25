/* Modified version of StellarHub (GPL-3.0) · the Style button beside the administrator one: every look one click away, with the
   widget that goes with it. The widget follows a change of look (setting widgetMatch); choosing a skin by hand leaves it be. */
'use strict';
(() => {
const { $, $$, state, anim, EASE } = SH, t = SH.t;
const LOOK = [['real', t('3D')], ['simple', t('Simple')], ['steel', t('Steel')], ['cute', t('Cute')], ['toon', t('Cel shaded')], ['ink', t('Ink wash')], ['batik', t('Batik')], ['west', t('Old West')], ['pixel', t('Pixel')]];
const pair = () => { const l = SH.lookId(); return l === 'real' ? 'shelf' : l === 'simple' ? (SH.resolveMode() === 'light' ? 'light' : 'dark') : l; };
const follow = () => state.settings.widgetMatch !== false;
function match() { const id = pair(); if (!follow() || state.settings.widgetSkin === id) return; SH.setSetting('widgetSkin', id); SH.call('widget_update', { widgetMode: state.settings.widgetMode, widgetSkin: id }); }
let ready = false; SH.on('boot', () => setTimeout(() => { ready = true; }, 1500));
SH.on('setting', ({ key }) => { if (ready && key === 'uiLook') setTimeout(match, 60); });
/* light or dark changed: the simple widget changes with the window; another skin stays */
SH.on('look', () => { if (ready && SH.lookId() === 'simple' && /^(light|dark)$/.test(state.settings.widgetSkin || '')) match(); });

const btn = $('#lookBtn'); let pop = null;
const mode = () => state.settings.colorMode || 'system';
function draw() {
  const on = SH.lookId();
  pop.innerHTML = `<div class="lp-g">${LOOK.map(([id, n]) => { const w = id === 'real' ? 'shelf' : id === 'simple' ? (SH.resolveMode() === 'light' ? 'light' : 'dark') : id; return `<button data-lp="${id}" class="lp-${id}${id === on ? ' on' : ''}" role="menuitemradio" aria-checked="${id === on}"><i><img src="img/skins/${w}.webp" alt=""></i><span>${n}</span></button>`; }).join('')}</div>
    <div class="lp-m"${on === 'simple' || on === 'real' ? '' : ' hidden'}>${[['system', t('Automatic')], ['light', t('Light')], ['dark', t('Dark')]].map(([v, l]) => `<button data-lm="${v}" class="${v === mode() ? 'on' : ''}">${l}</button>`).join('')}</div>
    <button class="lp-w" data-lw role="switch" aria-checked="${follow()}"><span>${t('The widget changes with it')}</span><span class="toggle${follow() ? ' on' : ''}"><i></i></span></button>`;
}
function close() { if (!pop) return; const p = pop; pop = null; btn.classList.remove('on'); btn.setAttribute('aria-expanded', 'false'); anim(p, [{ opacity: 1, transform: 'none' }, { opacity: 0, transform: 'translateY(-6px) scale(.98)' }], { d: 140 }).finished.then(() => p.remove()).catch(() => p.remove()); }
function open() {
  pop = document.createElement('div'); pop.className = 'lookpop'; pop.setAttribute('role', 'menu'); draw(); document.body.append(pop); const r = btn.getBoundingClientRect(); pop.style.top = r.bottom + 10 + 'px'; pop.style.right = Math.max(12, innerWidth - r.right - 60) + 'px';
  btn.classList.add('on'); btn.setAttribute('aria-expanded', 'true'); anim(pop, [{ opacity: 0, transform: 'translateY(-10px) scale(.97)' }, { opacity: 1, transform: 'none' }], { d: 260, e: EASE.out });
}
btn.addEventListener('click', () => pop ? close() : open());
addEventListener('pointerdown', e => { if (pop && !pop.contains(e.target) && !e.target.closest('#lookBtn')) close(); }, true);
addEventListener('keydown', e => { if (pop && e.key === 'Escape') { e.stopPropagation(); close(); btn.focus(); } }, true);
document.addEventListener('click', e => {
  if (!pop || !pop.contains(e.target)) return; const a = e.target.closest('[data-lp]'), m = e.target.closest('[data-lm]'), w = e.target.closest('[data-lw]');
  if (a) { SH.applySetting('uiLook', a.dataset.lp); setTimeout(match, 80); } else if (m) SH.applySetting('colorMode', m.dataset.lm); else if (w) { SH.setSetting('widgetMatch', !follow()); if (follow()) match(); } else return;
  SH.sound && SH.sound('tab_switch'); setTimeout(() => pop && draw(), 80);
});
})();
