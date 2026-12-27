/* 牌子库：认出零件是哪家的、什么型号，模型照着换标志、颜色和字。
   只写字样和颜色，不放任何厂商的原版图标文件。认不出的不猜，模型上只写型号。
   显卡厂商编号核对自公开的 PCI ID 表（pci-ids.ucw.cz，2026-12-25）。 */

/* t 标志上的字  z 中文名  c 浅底上的颜色  d 深底上的颜色  w 粗细  i 斜体  s 字距（占字高）  a 点缀色  k 散热片颜色 */
const b = (t, z, c = '#16181c', o = {}) => ({ t, z, c, d: '#fff', w: 700, i: 0, s: 0, a: 0x8b93a0, k: 'dark', ...o });
export const B = {
  /* 芯片 */
  intel: b('intel', '英特尔', '#0068b5', { d: '#5bb4f5', a: 0x0068b5 }),
  amd: b('AMD', 'AMD', '#16181c', { w: 800, a: 0xed1c24 }),
  nvidia: b('NVIDIA', '英伟达', '#5c9100', { d: '#86d100', w: 800, a: 0x76b900 }),
  apple: b('Apple', '苹果', '#16181c', { w: 600, a: 0xa9b0ba }),
  qualcomm: b('Snapdragon', '高通骁龙', '#d5001c', { d: '#ff5a5f', a: 0xd5001c }),
  /* 显卡、主板、整机 */
  asus: b('ASUS', '华硕', '#00539b', { w: 800, i: 1, s: .06, a: 0x2f86d8 }),
  msi: b('msi', '微星', '#e4002b', { w: 800, i: 1, a: 0xe4002b }),
  gigabyte: b('GIGABYTE', '技嘉', '#16181c', { w: 800, a: 0xff6400 }),
  colorful: b('COLORFUL', '七彩虹', '#16181c', { w: 800, s: .04, a: 0xe60033 }),
  galax: b('GALAX', '影驰', '#16181c', { w: 700, s: .12, a: 0xb07cff, k: 'white' }),
  zotac: b('ZOTAC', '索泰', '#16181c', { w: 800, d: '#ffc20e', s: .05, a: 0xffc20e }),
  palit: b('PALIT', '同德', '#16181c', { w: 800, a: 0x3f8fd6 }),
  gainward: b('GAINWARD', '耕升', '#16181c', { w: 800, i: 1, a: 0xd63a2f }),
  inno3d: b('INNO3D', '映众', '#16181c', { w: 800, a: 0xd8dde4 }),
  pny: b('PNY', '必恩威', '#16181c', { w: 800, s: .04 }),
  sapphire: b('SAPPHIRE', '蓝宝石', '#0a4ea2', { w: 700, s: .06, d: '#9cc8ff', a: 0x2b7de0 }),
  xfx: b('XFX', '讯景', '#16181c', { w: 800, i: 1, a: 0xd8dde4 }),
  powercolor: b('PowerColor', '撼讯', '#c8102e', { w: 700, a: 0xe0232e }),
  dataland: b('DATALAND', '迪兰', '#c8102e', { w: 700, a: 0xe0232e }),
  his: b('HIS', 'HIS', '#16181c', { w: 800 }),
  asrock: b('ASRock', '华擎', '#16181c', { w: 700, a: 0x5fb7c9 }),
  evga: b('EVGA', 'EVGA', '#16181c', { w: 800, s: .06 }),
  leadtek: b('Leadtek', '丽台', '#16181c', { w: 700 }),
  sparkle: b('SPARKLE', '撼与', '#16181c', { w: 800, a: 0x2f86d8 }),
  gunnir: b('GUNNIR', '蓝戟', '#0b5fc0', { w: 800, d: '#7fbcff', a: 0x2f86d8 }),
  manli: b('Manli', '万丽', '#16181c', { w: 700 }),
  yeston: b('YESTON', '盈通', '#16181c', { w: 800, a: 0xf59ac0, k: 'white' }),
  maxsun: b('MAXSUN', '铭瑄', '#16181c', { w: 800, a: 0xe8a13a }),
  biostar: b('BIOSTAR', '映泰', '#16181c', { w: 800 }),
  visiontek: b('VisionTek', 'VisionTek', '#16181c', { w: 700 }),
  dell: b('DELL', '戴尔', '#0076ce', { w: 700, a: 0x0076ce }),
  hp: b('hp', '惠普', '#0096d6', { w: 700, i: 1, a: 0x0096d6 }),
  lenovo: b('Lenovo', '联想', '#e2231a', { w: 700, a: 0xe2231a }),
  acer: b('acer', '宏碁', '#5f9a1a', { w: 600, d: '#9ad64a', a: 0x83b81a }),
  /* 内存、硬盘 */
  adata: b('ADATA', '威刚', '#1b2f7a', { w: 800, i: 1 }),
  xpg: b('XPG', '威刚 XPG', '#c5202b', { w: 800, i: 1 }),
  kingston: b('Kingston', '金士顿', '#c8102e', { w: 700, i: 1 }),
  fury: b('FURY', '金士顿 FURY', '#c8102e', { w: 800, i: 1, a: 0xc8102e }),
  corsair: b('CORSAIR', '海盗船', '#16181c', { w: 700, s: .1, a: 0xf2d43c }),
  gskill: b('G.SKILL', '芝奇', '#c8102e', { w: 800, a: 0xc8102e, k: 'silver' }),
  crucial: b('crucial', '英睿达', '#16181c', { w: 700 }),
  micron: b('micron', '美光', '#16181c', { w: 700, i: 1 }),
  samsung: b('SAMSUNG', '三星', '#1428a0', { w: 800, s: .05 }),
  hynix: b('SK hynix', '海力士', '#d5312c', { w: 700 }),
  team: b('TEAMGROUP', '十铨', '#16181c', { w: 700, s: .04, k: 'white' }),
  patriot: b('PATRIOT', '博帝', '#16181c', { w: 800, i: 1 }),
  lexar: b('Lexar', '雷克沙', '#16181c', { w: 700, k: 'silver' }),
  klevv: b('KLEVV', '科赋', '#16181c', { w: 700, s: .1, k: 'white' }),
  geil: b('GeIL', '金邦', '#16181c', { w: 800 }),
  apacer: b('Apacer', '宇瞻', '#16181c', { w: 700 }),
  gloway: b('Gloway', '光威', '#c8102e', { w: 700, k: 'white' }),
  kingbank: b('KINGBANK', '金百达', '#16181c', { w: 800, k: 'silver' }),
  asgard: b('Asgard', '阿斯加特', '#16181c', { w: 700, k: 'silver' }),
  netac: b('Netac', '朗科', '#0b5fc0', { w: 800, i: 1 }),
  predator: b('PREDATOR', '宏碁掠夺者', '#16181c', { w: 800, s: .06, a: 0x2bb7c4 }),
  biwin: b('BIWIN', '佰维', '#16181c', { w: 800 }),
  tigo: b('tigo', '金泰克', '#16181c', { w: 800 }),
  juhor: b('JUHOR', '玖合', '#16181c', { w: 800 }),
  vcolor: b('v-color', '全何', '#16181c', { w: 700 }),
  ramaxel: b('RAMAXEL', '记忆科技', '#16181c', { w: 700 }),
  nanya: b('NANYA', '南亚', '#16181c', { w: 700 }),
  cxmt: b('CXMT', '长鑫', '#16181c', { w: 800 }),
  thermaltake: b('Thermaltake', '曜越', '#16181c', { w: 600 }),
  spower: b('SP', '广颖', '#16181c', { w: 800 }),
  mushkin: b('mushkin', 'Mushkin', '#16181c', { w: 700 }),
  wd: b('WD', '西数', '#00539b', { w: 800 }),
  wdblack: b('WD_BLACK', '西数黑盘', '#16181c', { w: 800 }),
  sandisk: b('SanDisk', '闪迪', '#d5001c', { w: 800, d: '#ff5a4a' }),
  seagate: b('SEAGATE', '希捷', '#4f9a2f', { w: 700, d: '#8bd46a' }),
  toshiba: b('TOSHIBA', '东芝', '#e60000', { w: 800, s: .04 }),
  kioxia: b('KIOXIA', '铠侠', '#16181c', { w: 700, s: .1 }),
  hgst: b('HGST', 'HGST', '#16181c', { w: 800 }),
  solidigm: b('SOLIDIGM', 'Solidigm', '#16181c', { w: 700, s: .04 }),
  zhitai: b('致态 ZHITAI', '致态', '#16181c', { w: 700 }),
  ymtc: b('YMTC', '长江存储', '#16181c', { w: 800 }),
  greatwall: b('Great Wall', '长城', '#123f86', { w: 700 }),
  fanxiang: b('FANXIANG', '梵想', '#16181c', { w: 800 }),
  aigo: b('aigo', '爱国者', '#c8102e', { w: 800 }),
  hiksemi: b('HIKSEMI', '海康存储', '#16181c', { w: 800 }),
  dahua: b('dahua', '大华', '#c8102e', { w: 700 }),
  teclast: b('Teclast', '台电', '#16181c', { w: 700 }),
  transcend: b('Transcend', '创见', '#c8102e', { w: 700 }),
  plextor: b('PLEXTOR', '浦科特', '#16181c', { w: 800 }),
  liteon: b('LITEON', '建兴', '#16181c', { w: 800 }),
  sabrent: b('SABRENT', 'Sabrent', '#16181c', { w: 800 }),
  lacie: b('LaCie', '莱斯', '#16181c', { w: 700 }),
};

/* 显卡：厂商编号（设备号里 SUBSYS 后四位） */
const SUB = { '1043': 'asus', '807d': 'asus', '1462': 'msi', '1458': 'gigabyte', '7377': 'colorful', '1b4c': 'galax', '19da': 'zotac', '1569': 'palit', '10b0': 'gainward', '1771': 'inno3d', '196e': 'pny', '1da2': 'sapphire', '1682': 'xfx', '1eae': 'xfx', '148c': 'powercolor', '1e7b': 'dataland', '1787': 'his', '17af': 'his', '1849': 'asrock', '3842': 'evga', '107d': 'leadtek', '172f': 'sparkle', '1ef7': 'gunnir', '1dd5': 'manli', '1ed3': 'yeston', '6688': 'maxsun', '1565': 'biostar', '1545': 'visiontek', '1028': 'dell', '103c': 'hp', '17aa': 'lenovo', '1025': 'acer', '10de': 'nvidia', '1002': 'amd', '8086': 'intel' };
/* 内存：主板报的厂商名或厂商代码，再不行看料号开头 */
const RAM = [[/^(ax[45]u|ax[45]s)/i, 'xpg', 1], [/a-?data|04cb/i, 'adata'], [/^kf[345]/i, 'fury', 1], [/kingston|0198/i, 'kingston'], [/corsair|029e/i, 'corsair'], [/g[. ]?skill|04cd/i, 'gskill'], [/crucial|859b|059b/i, 'crucial'], [/micron|802c|^2c00/i, 'micron'], [/samsung|80ce|^ce00/i, 'samsung'], [/hynix|80ad|^ad00/i, 'hynix'], [/team|04ef/i, 'team'], [/patriot|8502/i, 'patriot'], [/lexar/i, 'lexar'], [/klevv|essencore/i, 'klevv'], [/geil|golden emperor/i, 'geil'], [/apacer/i, 'apacer'], [/gloway/i, 'gloway'], [/king ?bank/i, 'kingbank'], [/asgard/i, 'asgard'], [/netac/i, 'netac'], [/predator|^bl\.9b/i, 'predator'], [/biwin/i, 'biwin'], [/kimtigo|^tigo/i, 'tigo'], [/juhor/i, 'juhor'], [/v-?color/i, 'vcolor'], [/ramaxel/i, 'ramaxel'], [/nanya/i, 'nanya'], [/cxmt|changxin/i, 'cxmt'], [/thermaltake/i, 'thermaltake'], [/silicon power/i, 'spower'], [/mushkin/i, 'mushkin'], [/colorful/i, 'colorful'], [/galax/i, 'galax'], [/pny/i, 'pny'], [/transcend/i, 'transcend'], [/maxsun/i, 'maxsun'], [/lenovo/i, 'lenovo'], [/^(hp|hewlett)/i, 'hp'],
  [/^cm[khtwrs]/i, 'corsair', 1], [/^f[45]-/i, 'gskill', 1], [/^(kvr|khx|kcp)/i, 'kingston', 1], [/^(bl|ct)\d/i, 'crucial', 1], [/^m(3|4)\d\d/i, 'samsung', 1], [/^hm[aci]/i, 'hynix', 1], [/^mt[ac]\d/i, 'micron', 1], [/^ad[45]/i, 'adata', 1]];
/* 硬盘：看型号名字 */
const DISK = [[/xpg|gammix|spectrix/i, 'xpg'], [/a-?data|^su\d{3}|legend \d/i, 'adata'], [/samsung|^mz[-a-z0-9]{4}/i, 'samsung'], [/wd[_ ]?black|^wds\d+t\dx/i, 'wdblack'], [/sandisk/i, 'sandisk'], [/^wd|western digital|my passport|elements/i, 'wd'], [/lacie/i, 'lacie'], [/seagate|^st\d{3,}|barracuda|ironwolf|firecuda/i, 'seagate'], [/toshiba|^dt0|^hdw|^mq0|^mg\d/i, 'toshiba'], [/kioxia|exceria/i, 'kioxia'], [/hgst|hitachi|^h[tud]s\d/i, 'hgst'], [/kingston|^sa400|^skc|^snv|^sfy|^snvs/i, 'kingston'], [/crucial|^ct\d+(mx|bx|p\d|t\d)/i, 'crucial'], [/micron|^mtfd/i, 'micron'], [/solidigm|^ssdpf/i, 'solidigm'], [/intel|^ssdpe|^ssdsc/i, 'intel'], [/hynix|^hf[ms]\d/i, 'hynix'], [/zhitai|致态|tiplus|^ztss/i, 'zhitai'], [/ymtc/i, 'ymtc'], [/great ?wall/i, 'greatwall'], [/lexar/i, 'lexar'], [/netac/i, 'netac'], [/fanxiang/i, 'fanxiang'], [/aigo/i, 'aigo'], [/hiksemi|hikvision|^hs-ssd/i, 'hiksemi'], [/dahua|^dhi/i, 'dahua'], [/colorful/i, 'colorful'], [/galax/i, 'galax'], [/gloway/i, 'gloway'], [/king ?bank/i, 'kingbank'], [/asgard/i, 'asgard'], [/teclast/i, 'teclast'], [/t-?force|team|^tm8/i, 'team'], [/pny|^cs\d{4}/i, 'pny'], [/corsair|^force mp|^mp\d00/i, 'corsair'], [/transcend|^ts\d+g/i, 'transcend'], [/silicon ?power|^spcc/i, 'spower'], [/patriot|viper/i, 'patriot'], [/predator/i, 'predator'], [/acer/i, 'acer'], [/biwin/i, 'biwin'], [/apacer/i, 'apacer'], [/^hp /i, 'hp'], [/lenovo/i, 'lenovo'], [/gigabyte|aorus|^gp-/i, 'gigabyte'], [/spatium|^msi/i, 'msi'], [/plextor|^px-/i, 'plextor'], [/lite-?on/i, 'liteon'], [/klevv/i, 'klevv'], [/tigo/i, 'tigo'], [/juhor/i, 'juhor'], [/maxsun/i, 'maxsun'], [/sabrent/i, 'sabrent'], [/mushkin/i, 'mushkin']];
const BOARD = [[/asus/i, 'asus'], [/micro-star|^msi/i, 'msi'], [/gigabyte/i, 'gigabyte'], [/asrock/i, 'asrock'], [/colorful/i, 'colorful'], [/biostar/i, 'biostar'], [/maxsun/i, 'maxsun'], [/galax/i, 'galax'], [/evga/i, 'evga'], [/nzxt/i, ''], [/dell|alienware/i, 'dell'], [/^hp|hewlett/i, 'hp'], [/lenovo/i, 'lenovo'], [/acer/i, 'acer'], [/intel/i, 'intel']];
const get = id => (id && B[id] ? { id, ...B[id] } : null);

/* Apple silicon: processor, graphics and memory are one package. n: M2, v: '', Pro, Max or Ultra */
export function appleOf(name) { const m = String(name || '').match(/^\s*Apple ([MA]\d+)(?: (Pro|Max|Ultra))?\b/i); return m ? { n: m[1].toUpperCase(), v: m[2] ? m[2][0].toUpperCase() + m[2].slice(1).toLowerCase() : '' } : null; }
/* its memory, for the picture: how many packages sit beside the chip */
export function unified(name, gb) { const a = appleOf(name), n = a ? { Max: 4, Ultra: 8 }[a.v] || 2 : 0, e = n && gb ? Math.round(gb) / n : 0; return { type: '', n, each: e >= 1 && Number.isInteger(e) ? e : 0, bus: 0 }; }
export function cpuOf(name) {
  const A = appleOf(name); if (A) return { b: get('apple'), l: [A.n, A.v], z: `苹果 ${A.n}${A.v && ' ' + A.v}`, s: '', f: 'soc', v: A.v };
  const n = name.replace(/\((R|TM)\)/gi, '').replace(/\s+/g, ' ').replace(/ (CPU )?@.*| \d+-Core Processor.*| (?:with|w\/) Radeon.*| Processor$/i, '').trim(); let m;
  if ((m = n.match(/Core Ultra (\d) (?:Processor )?(\d{3}\w*)( Plus)?/i))) return { b: get('intel'), l: ['CORE™ ULTRA ' + m[1], (m[2] + (m[3] || '')).toUpperCase()], z: `酷睿 Ultra ${m[1]} ${m[2]}${m[3] || ''}`, s: /^2\d\d(K|F|KF|S|T)?$/i.test(m[2]) ? 'LGA1851' : '', f: /^2\d\d(K|F|KF|S|T)?$/i.test(m[2]) ? 'lga' : 'bga' };
  if ((m = n.match(/Core (i\d)-(\d{4,5})(\w*)/i))) { const g = m[2].length > 4 ? +m[2].slice(0, 2) : +m[2][0], d = /^(K|F|KF|KS|S|T)?$/i.test(m[3]); return { b: get('intel'), l: ['CORE™ ' + m[1], m[2] + m[3]], z: `酷睿 ${m[1]}-${m[2]}${m[3]}`, s: !d ? '' : g >= 12 ? 'LGA1700' : g >= 10 ? 'LGA1200' : g >= 6 ? 'LGA1151' : '', f: d ? 'lga' : 'bga' }; }
  if ((m = n.match(/Ryzen (AI )?(Threadripper(?: PRO)?|\d)\s?(?:PRO )?(.*)/i))) { const x = m[3].trim(), g = +(x.match(/\d/) || [0])[0], d = /^\d{4}(X3D|XT|X|G|GE|F)?$/i.test(x); return { b: get('amd'), l: ['RYZEN ' + (m[1] || '') + m[2].toUpperCase(), x.toUpperCase()], z: `锐龙 ${m[1] || ''}${m[2]} ${x}`, s: d ? (g >= 7 ? 'AM5' : 'AM4') : '', f: d ? (g >= 7 ? 'am5' : 'am4') : 'bga' }; }
  if ((m = n.match(/Snapdragon.*?(X\w*(?: \w+)?)/i))) return { b: get('qualcomm'), l: [m[1].toUpperCase(), ''], z: `骁龙 ${m[1]}`, s: '', f: 'bga' };
  const v = /intel/i.test(n) ? 'intel' : /amd/i.test(n) ? 'amd' : ''; return { b: get(v), l: [n.replace(/intel|amd/gi, '').trim(), ''], z: n, s: '', f: 'lga' };
}
export function gpuOf(name, pnp = '') {
  const A = appleOf(name); if (A) { const s = A.n + (A.v && ' ' + A.v); return { chip: get('apple'), b: null, tag: '苹果', series: '', model: s + ' GPU', z: s + ' 图形处理器', laptop: false, soc: A }; }
  const v = (pnp.match(/VEN_(\w{4})/i) || [])[1]?.toLowerCase(), s = (pnp.match(/SUBSYS_\w{4}(\w{4})/i) || [])[1]?.toLowerCase(), n = name.replace(/\((R|TM)\)/gi, '').replace(/ Laptop GPU| Graphics$/i, '').trim();
  const chip = v === '10de' || /nvidia|geforce/i.test(n) ? 'nvidia' : v === '1002' || /radeon|amd/i.test(n) ? 'amd' : /apple/i.test(n) ? 'apple' : v === '8086' || /intel|\barc\b|iris|uhd|hd graphics|^HD \d/i.test(name) ? 'intel' : ''; let mk = SUB[s] || ''; if (s === '174b' && chip === 'amd') mk = 'sapphire';
  const model = n.replace(/nvidia|geforce|amd|radeon|intel/gi, '').trim(); return { chip: get(chip), b: get(mk), tag: { nvidia: 'N 卡', amd: 'A 卡', intel: 'I 卡', apple: '苹果' }[chip], series: { nvidia: /rtx/i.test(n) ? 'GEFORCE RTX' : 'GEFORCE', amd: 'RADEON', intel: /arc/i.test(n) ? 'INTEL ARC' : '' }[chip] || '', model, z: `${get(mk)?.z || ''} ${model}`.trim(), laptop: /laptop|mobile|\dM\b/i.test(name) };
}
export function ramOf(maker, part) { maker = String(maker || ''); part = String(part || '').trim(); for (const [r, id, p] of RAM) if (r.test(p ? part : maker)) return get(id); return null; }
export function diskOf(model = '') { for (const [r, id] of DISK) if (r.test(model)) return get(id); return null; }
export function boardOf(maker = '') { for (const [r, id] of BOARD) if (r.test(maker)) return get(id); return null; }
/* 型号里去掉已经写在标志上的牌子 */
export function short(model, k) { if (!k) return model; const w = ['Western Digital', 'A-DATA', 'WDC', k.t, k.id].map(s => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')).join('|'); return model.replace(new RegExp(`^(${w})[ _-]*`, 'i'), '').replace(/^(SSD|HDD) /i, '').trim() || model; }
export const LISTS = { gpu: [...new Set(Object.values(SUB))], ram: [...new Set(RAM.map(r => r[1]))], disk: [...new Set(DISK.map(r => r[1]))], board: [...new Set(BOARD.map(r => r[1]).filter(Boolean))] };

/* 显存：驱动读不到位宽（A 卡、I 卡、老卡）就按型号查。同一型号出过两种显存的，种类不写 */
const VM = [
  [/^RTX 50(90)/, 512, 7], [/^RTX 50(80|70 Ti)/, 256, 7], [/^RTX 5070/, 192, 7], [/^RTX 5060/, 128, 7], [/^RTX 5050/, 128, 6],
  [/^RTX 4090/, 384, '6X'], [/^RTX 40(80|70 Ti SUPER)/i, 256, '6X'], [/^RTX 4070 (Ti|SUPER)/i, 192, '6X'], [/^RTX 4070/, 192, 0], [/^RTX 4060/, 128, 6],
  [/^RTX 3090/, 384, '6X'], [/^RTX 3080 Ti/, 384, '6X'], [/^RTX 3080/, 0, '6X'], [/^RTX 3070 Ti/, 256, '6X'], [/^RTX 3070/, 256, 6], [/^RTX 3060 Ti/, 256, 0], [/^RTX 3060/, 0, 6], [/^RTX 3050/, 0, 6],
  [/^RTX 2080 Ti/, 352, 6], [/^RTX 20[78]0/, 256, 6], [/^RTX 2060/, 192, 6], [/^GTX 1660 (Ti|SUPER)/i, 192, 6], [/^GTX 1660/, 192, 5], [/^GTX 1650/, 128, 0], [/^GTX 1080 Ti/, 352, '5X'], [/^GTX 1080/, 256, '5X'], [/^GTX 1070/, 256, 5], [/^GTX 1060/, 192, 0], [/^GTX 1050/, 0, 5],
  [/^RX 9070 GRE/, 192, 6], [/^RX 9070/, 256, 6], [/^RX 9060/, 128, 6], [/^RX 7900 XTX/, 384, 6], [/^RX 7900 XT/, 320, 6], [/^RX 7900/, 256, 6], [/^RX 7800/, 256, 6], [/^RX 7700/, 192, 6], [/^RX 7600/, 128, 6], [/^RX 6[89]/, 256, 6], [/^RX 67[05]0 XT/, 192, 6], [/^RX 6700/, 160, 6], [/^RX 66/, 128, 6], [/^RX 6[45]/, 64, 6], [/^RX 5700/, 256, 6], [/^RX 5600/, 192, 6], [/^RX 5500/, 128, 6],
  [/^Arc B580/, 192, 6], [/^Arc B570/, 160, 6], [/^Arc A7[57]0/, 256, 6], [/^Arc A580/, 256, 6], [/^Arc A380/, 96, 6], [/^Arc A310/, 64, 6]];
export function memOf(model, gb, bus, laptop) {
  const m = String(model || '').replace(/\((TM|R)\)/gi, '').trim(), e = VM.find(([r]) => r.test(m)) || VM.find(([r]) => r.test('Arc ' + m)), k = laptop ? (/^RTX 50/.test(m) ? 7 : /^(RTX [234]0|RX [67])/.test(m) ? 6 : 0) : e ? e[2] : 0; bus = bus || (laptop || !e ? 0 : e[1]);
  let n = bus ? Math.round(bus / 32) : 0, each = n && gb ? Math.round(gb) / n : 0; if (each > 3) { n *= 2; each /= 2; } if (/^RTX 3090$/.test(m)) { n = 24; each = 1; } const ok = [.5, 1, 1.5, 2, 3].includes(each);
  return { type: k ? 'GDDR' + k : '', n: ok ? n : 0, each: ok ? each : 0, bus };
}
