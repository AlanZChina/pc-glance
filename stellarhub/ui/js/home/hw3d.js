/* 电脑硬件的 3D 小模型。全部用代码画，没有用任何现成素材。一块画布画所有模型（每个模型占页面上一个格子）。 */
import * as THREE from '../../vendor/three.module.min.js';
const PI = Math.PI, TAU = PI * 2;
const V = (x, y, z) => new THREE.Vector3(x, y, z);
/* 纹理：几张小图现画，所有零件共用，占不了多少内存 */
let seed = 7; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647, TX = {};
const tile = (n, rx, ry, draw, z = 512) => TX[n] ??= (() => { const c = mk(z, z); seed = 7; draw(c.getContext('2d'), z); const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(rx, ry); t.anisotropy = 8; return t; })();
/* 拉丝：一根根横着的细丝，深浅不一 */
const brushed = () => tile('brushed', .22, .62, (g, z) => { g.fillStyle = '#c4c4c4'; g.fillRect(0, 0, z, z); for (let i = 0; i < 5200; i++) { const v = 105 + rnd() * 150 | 0, w = 40 + rnd() * 420, x = rnd() * z, y = rnd() * z; g.fillStyle = `rgba(${v},${v},${v},${.06 + rnd() * .2})`; g.fillRect(x, y, w, 1); g.fillRect(x - z, y, w, 1); } });
/* 磨砂：塑料外壳上的细颗粒 */
const grain = () => tile('grain', 1.5, 1.5, (g, z) => { const d = g.createImageData(z, z); for (let i = 0; i < d.data.length; i += 4) { const v = 128 + (rnd() - .5) * 150; d.data[i] = d.data[i + 1] = d.data[i + 2] = v; d.data[i + 3] = 255; } g.putImageData(d, 0, 0); g.globalAlpha = .5; g.drawImage(g.canvas, 1, 1); g.drawImage(g.canvas, -1, 0); });
/* 电路板：走线、过孔 */
const traces = () => tile('traces', .36, .36, (g, z) => {
  g.fillStyle = '#b4b4b4'; g.fillRect(0, 0, z, z); g.lineCap = 'round'; g.lineJoin = 'round';
  for (let b = 0; b < 26; b++) { const n = 2 + (rnd() * 6 | 0), x = rnd() * z, y = rnd() * z, l = 50 + rnd() * 150, k = 30 + rnd() * 70, d = rnd() < .5 ? 1 : -1, v = rnd() < .5; for (let i = 0; i < n; i++) for (const ox of [0, -z]) for (const oy of [0, -z]) { const o = i * 7; g.strokeStyle = '#f4f4f4'; g.lineWidth = 3; g.beginPath(); const P = [[0, o], [l + (d > 0 ? -o * .4 : o * .4), o], [l + k + (d > 0 ? -o * .4 : o * .4), o + k * d], [l + k + 120, o + k * d]]; P.forEach(([a, c], j) => g[j ? 'lineTo' : 'moveTo']((v ? c : a) + x + ox, (v ? a : c) + y + oy)); g.stroke(); } }
  for (let i = 0; i < 90; i++) { const x = rnd() * z, y = rnd() * z; g.fillStyle = '#ffffff'; g.beginPath(); g.arc(x, y, 4.4, 0, TAU); g.fill(); g.fillStyle = '#3c3c3c'; g.beginPath(); g.arc(x, y, 1.9, 0, TAU); g.fill(); }
});
/* 金属带拉丝和会拉长的高光，塑料带细颗粒和一层清漆 */
const mat = (color, rough = .5, metal = 0, o = {}) => {
  const tx = o.map || o.plain ? {} : metal >= .7 ? { metalness: 1, map: brushed(), roughness: Math.min(1, rough * 1.7), roughnessMap: brushed(), bumpMap: brushed(), bumpScale: 1.6, anisotropy: .45, clearcoat: .35, clearcoatRoughness: .08 } : o.tx === 'pcb' ? { map: traces(), bumpMap: traces(), bumpScale: 1.4, clearcoat: .8, clearcoatRoughness: .16 } : { bumpMap: grain(), bumpScale: .55, clearcoat: .3, clearcoatRoughness: .28 };
  const q = { ...o }; delete q.plain; delete q.tx; const m = new THREE.MeshPhysicalMaterial({ color, roughness: rough, metalness: metal, ...tx, ...q }); if (!o.map) m.onBeforeCompile = glide; return m;
};
/* 一道斜着的亮带：零件一转它就滑过去。金属上亮，塑料上淡 */
const GL = { value: new THREE.Vector4(.15, 3, .5, 0) };
function glide(s) {
  s.uniforms.uGL = GL; s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nuniform vec4 uGL;').replace('#include <opaque_fragment>', `float gp = (-vViewPosition.x * .82 - vViewPosition.y * .57) / uGL.y + normal.x * 1.7 - normal.y * .5 - uGL.x;
  float gb = smoothstep(.17, .02, abs(gp)) + .45 * smoothstep(.05, .01, abs(gp - .25)); outgoingLight += vec3(1., .995, .98) * gb * uGL.z * mix(.1, .62, metalnessFactor) * (1. - .55 * roughnessFactor);
  #include <opaque_fragment>`);
}
/* 玻璃：只画反光，不画玻璃本身，背后是什么都不会变灰 */
/* cap：反光最亮到多少，压在数字上的玻璃用，数字永远看得清 */
export const film = (rough = .04, k = 1, cap = 0) => { const m = new THREE.MeshPhysicalMaterial({ color: 0x000000, roughness: rough, metalness: 0, clearcoat: 1, clearcoatRoughness: rough, specularIntensity: k, transparent: true, depthWrite: false, side: THREE.DoubleSide, blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneMinusSrcAlphaFactor }); m.onBeforeCompile = s => { s.fragmentShader = s.fragmentShader.replace('#include <premultiplied_alpha_fragment>', `gl_FragColor.a = max(gl_FragColor.r, max(gl_FragColor.g, gl_FragColor.b));${cap ? ` { float c = ${cap.toFixed(3)}, a = gl_FragColor.a; if (a > c * .5) { float q = c * (1. - .5 * exp(1. - a / (c * .5))); gl_FragColor *= q / a; } }` : ''}`); }; m.customProgramCacheKey = () => 'film' + cap; return m; };
const mk = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; };
/* text is set on its baseline, MID below the middle: Safari's own 'middle' puts large figures higher than Chrome's */
const FONT = '"Segoe UI Variable Display","Segoe UI","Microsoft YaHei UI",-apple-system,"PingFang SC",sans-serif', MID = .276;

/* ---------- 形状 ---------- */
function rr(w, h, r) {
  const s = new THREE.Shape(), x = -w / 2, y = -h / 2;
  s.moveTo(x + r, y); s.lineTo(x + w - r, y); s.absarc(x + w - r, y + r, r, -PI / 2, 0); s.lineTo(x + w, y + h - r); s.absarc(x + w - r, y + h - r, r, 0, PI / 2);
  s.lineTo(x + r, y + h); s.absarc(x + r, y + h - r, r, PI / 2, PI); s.lineTo(x, y + r); s.absarc(x + r, y + r, r, PI, PI * 1.5); return s;
}
const hole = (x, y, r) => { const p = new THREE.Path(); p.absarc(x, y, r, 0, TAU, true); return p; };
function slab(shape, d, b = .012, seg = 3, curve = 40) {
  b = Math.min(b, d / 2 - .001);
  const g = new THREE.ExtrudeGeometry(shape, { depth: d - 2 * b, bevelEnabled: b > 0, bevelThickness: b, bevelSize: b, bevelOffset: -b, bevelSegments: seg, curveSegments: curve }); g.translate(0, 0, b); return g;
}
const box = (w, h, d, r = .02, b = .012) => slab(rr(w, h, Math.min(r, w / 2 - .001, h / 2 - .001)), d, b);
const mesh = (g, m, x = 0, y = 0, z = 0) => { const o = new THREE.Mesh(g, m); o.position.set(x, y, z); return o; };
function tex(c) { const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t; }
/* 贴纸：在一块平面上画字 */
function decal(w, h, draw, o = {}) {
  const k = o.k || 260, c = mk(Math.round(w * k), Math.round(h * k)), g = c.getContext('2d'); draw(g, c.width, c.height);
  if (o.flat) return new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ map: tex(c), transparent: true, toneMapped: false, polygonOffset: true, polygonOffsetFactor: -2 })); /* 印刷的标签：不吃灯光，字清楚 */
  return new THREE.Mesh(new THREE.PlaneGeometry(w, h), mat(0xffffff, o.rough ?? .55, o.metal ?? 0, { map: tex(c), transparent: true, polygonOffset: true, polygonOffsetFactor: -2, ...(o.m || {}) }));
}
const say = (g, s, x, y, px, weight = 600, col = '#fff', align = 'left', sp = 0) => { g.font = `${weight} ${px}px ${FONT}`; g.fillStyle = col; g.textAlign = align; g.textBaseline = 'alphabetic'; g.letterSpacing = sp + 'px'; g.fillText(s, x, y + px * MID); };
/* 写牌子：按牌子库里的字形和颜色。返回占的宽度 */
function logo(g, k, x, y, px, dark = 1, align = 'left', max = 1e9) {
  const f = q => { g.font = `${k.i ? 'italic ' : ''}${k.w || 700} ${q}px ${FONT}`; g.letterSpacing = (k.s || 0) * q + 'px'; return g.measureText(k.t).width; };
  let w = f(px); if (w > max) { px *= max / w; w = f(px); } g.fillStyle = dark ? (k.d || '#fff') : k.c; g.textAlign = align; g.textBaseline = 'alphabetic'; g.fillText(k.t, x, y + px * MID); return w;
}
const line = (g, s, x, y, px, w, col, align, max) => { g.font = `${w} ${px}px ${FONT}`; g.letterSpacing = '0px'; const q = g.measureText(s).width; say(g, s, x, y, q > max ? px * max / q : px, w, col, align); };
/* 地上的软影子 */
let SH;
function shadow(w, d, op = .34) {
  if (!SH) { const c = mk(256, 256), g = c.getContext('2d'), q = g.createRadialGradient(128, 128, 0, 128, 128, 128); q.addColorStop(0, 'rgba(20,24,34,1)'); q.addColorStop(.45, 'rgba(20,24,34,.55)'); q.addColorStop(1, 'rgba(20,24,34,0)'); g.fillStyle = q; g.fillRect(0, 0, 256, 256); SH = tex(c); }
  const m = new THREE.Mesh(new THREE.PlaneGeometry(w, d), new THREE.MeshBasicMaterial({ map: SH, transparent: true, opacity: op, depthWrite: false })); m.rotation.x = -PI / 2; m.renderOrder = -1; return m;
}

/* ---------- 风扇 ---------- */
function blades(n, r0, r1, o = {}) {
  const P = [], I = [], U = [], nu = 14, nv = 8, sweep = o.sweep ?? .62, th = .018;
  for (let b = 0; b < n; b++) for (let side = 0; side < 2; side++) {
    const base = P.length / 3;
    for (let i = 0; i <= nu; i++) for (let j = 0; j <= nv; j++) {
      const u = i / nu, v = j / nv * 2 - 1, r = r0 + (r1 - r0) * u, half = (TAU / n) * (.40 + .06 * Math.sin(u * PI)) * (1 - .1 * u * u);
      const a = b * TAU / n + sweep * Math.pow(u, 1.35) + v * half, pitch = (o.pitch ?? .17) * (1 - .35 * u);
      P.push(Math.cos(a) * r, Math.sin(a) * r, v * pitch + .05 * (1 - v * v) + (side ? -th : th)); U.push(u * 1.2, v * .5);
    }
    for (let i = 0; i < nu; i++) for (let j = 0; j < nv; j++) { const a = base + i * (nv + 1) + j, c = a + nv + 1; side ? I.push(a, a + 1, c, a + 1, c + 1, c) : I.push(a, c, a + 1, a + 1, c, c + 1); }
  }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(U, 2)); g.setIndex(I); g.computeVertexNormals(); return g;
}
function rotor(r1, m, o = {}) {
  const g = new THREE.Group(), hub = o.hub ?? .37;
  g.add(new THREE.Mesh(blades(o.n ?? 9, hub * r1 * .97, r1, o), m.blade));
  if (o.ring) g.add(new THREE.Mesh(new THREE.TorusGeometry(r1 * .985, .022, 10, 90), m.blade));
  return g;
}
function hubCap(r, m, d = .3) {
  const p = [[0, d], [r * .82, d], [r * .95, d - .02], [r, d - .08], [r, -.12], [0, -.12]].reverse().map(q => new THREE.Vector2(q[0], q[1]));
  const g = new THREE.LatheGeometry(p, 64); g.rotateX(PI / 2); return new THREE.Mesh(g, m);
}
/* 轴心上的转数：不跟着转 */
function hubText(r, big, small, z) { const m = decalAt(r * 1.8, r * 1.8, (g, w, h) => { say(g, big, w / 2, h * (small ? .43 : .5), h * (small ? .38 : big.length > 4 ? .36 : .44), 700, '#fff', 'center'); if (small) say(g, small, w / 2, h * .73, h * .2, 500, '#aeb6c2', 'center'); }, 0, 0, z, { k: 330, flat: 1 }); m.material.depthWrite = false; m.userData.say = t => { if (t === big) return 0; big = t; const c = m.material.map.image, g = c.getContext('2d'); g.clearRect(0, 0, c.width, c.height); say(g, big, c.width / 2, c.height * (small ? .43 : .5), c.height * (small ? .38 : big.length > 4 ? .36 : .44), 700, '#fff', 'center'); m.material.map.needsUpdate = true; return 1; }; return m; }
export function caseFan(o = {}) {
  const G = new THREE.Group(), frame = mat(o.frame ?? 0x2b2f37, .55, .05), blade = mat(o.blade ?? 0xe9edf3, .3, 0, { side: THREE.DoubleSide, clearcoat: 1, clearcoatRoughness: .12 }), hub = mat(o.hub ?? 0x20242b, .35, .1, { clearcoat: .5 });
  const s = rr(2.36, 2.36, .24); s.holes.push(hole(0, 0, 1.08)); for (const x of [-1, 1]) for (const y of [-1, 1]) s.holes.push(hole(x * 1, y * 1, .085));
  G.add(mesh(slab(s, .5, .03, 3, 64), frame, 0, 0, -.25));
  G.add(new THREE.Mesh(new THREE.TorusGeometry(1.085, .022, 10, 96), mat(o.accent ?? 0x3b414c, .4, .1)).translateZ(.24));
  for (const a of [.5, 1.57, 2.64, 3.7, 4.71, 5.8]) { const b = mesh(new THREE.BoxGeometry(.72, .07, .05), frame, Math.cos(a) * .7, Math.sin(a) * .7, -.2); b.rotation.z = a; G.add(b); }
  const R = rotor(1.03, { blade }, { n: 9, hub: .5 }); G.add(R); G.add(hubCap(.52, hub, .22)); if (o.rpm) { const t = hubText(.52, o.rpm, o.unit ?? '', .226); G.add(t); G.userData.say = t.userData.say; } G.userData.spin = [R]; return G;
}
/* 显卡上的一个风扇，单独拿出来放一格 */
export function gpuFan(o = {}) {
  const G = new THREE.Group(), frame = mat(0x2a2e36, .5, .15), blade = mat(0x4a5261, .34, .25, { side: THREE.DoubleSide, clearcoat: 1, clearcoatRoughness: .14 }), s = rr(2.36, 2.36, .3); s.holes.push(hole(0, 0, 1.06));
  G.add(mesh(slab(s, .42, .05, 4, 64), frame, 0, 0, -.2)); G.add(new THREE.Mesh(new THREE.TorusGeometry(1.07, .018, 10, 96), mat(o.accent ?? 0x8b93a0, .35, .7)).translateZ(.225)); G.add(mesh(box(2.2, 2.2, .1, .2), mat(0x7f8794, .4, .8), 0, 0, -.36));
  const R = rotor(1.02, { blade }, { n: 11, hub: .5, ring: true, pitch: .14, sweep: .5 }); G.add(R); G.add(hubCap(.52, mat(0x1d2026, .35, .1, { clearcoat: .6 }), .2)); if (o.rpm) { const t = hubText(.52, o.rpm, o.unit ?? '', .206); G.add(t); G.userData.say = t.userData.say; } G.userData.spin = [R]; return G;
}
/* 水泵：圆头，玻璃下面一圈叶轮在转，两根水管 */
export function pump(o = {}) {
  const G = new THREE.Group(), body = mat(0x23272f, .42, .15), metal = mat(0xc9ced6, .28, .9), imp = mat(o.blade ?? 0xe9edf3, .35, 0, { side: THREE.DoubleSide });
  const p = [[0, -.5], [1.1, -.5], [1.14, -.46], [1.14, .16], [1.1, .24], [.98, .27], [.96, .16], [.95, .06], [0, .06]].map(q => new THREE.Vector2(q[0], q[1])); const lg = new THREE.LatheGeometry(p, 96); lg.rotateX(PI / 2); G.add(new THREE.Mesh(lg, body));
  G.add(new THREE.Mesh(new THREE.TorusGeometry(1.03, .03, 12, 110), metal).translateZ(.262));
  const R = new THREE.Group(); for (let i = 0; i < 16; i++) { const b = mesh(box(.085, .36, .1, .03, .02), imp, Math.cos(i * TAU / 16) * .755, Math.sin(i * TAU / 16) * .755, .08); b.rotation.z = i * TAU / 16 - PI / 2 + .62; R.add(b); } G.add(R);
  G.add(hubCap(.54, mat(0x20242b, .35, .1, { clearcoat: .5 }), .24)); if (o.rpm) { const t = hubText(.54, o.rpm, o.unit ?? '', .246); G.add(t); G.userData.say = t.userData.say; }
  const glass = new THREE.Mesh(new THREE.CircleGeometry(.96, 80), film(.03, 1, .34)); glass.position.z = .22; G.add(glass);
  const hose = mat(0x16181d, .72, 0);
  if (o.hose !== false) for (const s of [-1, 1]) { const c = new THREE.CatmullRomCurve3([V(s * .42, 1.0, -.2), V(s * .44, 1.3, -.2), V(s * .52, 1.62, -.34), V(s * .7, 1.95, -.7)]); G.add(new THREE.Mesh(new THREE.TubeGeometry(c, 30, .16, 18), hose)); const f = mesh(new THREE.CylinderGeometry(.2, .2, .22, 28), metal, s * .42, 1.16, -.2); G.add(f); }
  G.userData.spin = [R]; return G;
}
/* 一整套水冷：散热排上 n 个风扇，两根水管连到水泵 */
export function aio(o = {}) {
  const G = new THREE.Group(), n = o.fans ?? 2, black = mat(0x22262d, .5, .2), W = n * 2.4 + .5, spin = [];
  const rad = new THREE.Group(); rad.add(mesh(box(W, 2.44, .62, .08, .03), black, 0, 0, -.95));
  const fin = new THREE.InstancedMesh(new THREE.BoxGeometry(.02, 2.1, .5), mat(0x3b414b, .5, .5), 60), m4 = new THREE.Matrix4(); for (let i = 0; i < 60; i++) { m4.setPosition((i / 59 - .5) * (W - .5), 0, -.62); fin.setMatrixAt(i, m4); } rad.add(fin);
  for (let i = 0; i < n; i++) { const f = caseFan(o); f.position.set((i - (n - 1) / 2) * 2.4, 0, 0); rad.add(f); spin.push(f.userData.spin[0]); }
  G.add(rad); const p = pump({ ...o, hose: false }), k = o.k ?? .82, px = W / 2 + 1.75, py = -.2; p.scale.setScalar(k); p.position.set(px, py, 0); G.add(p); spin.push(p.userData.spin[0]);
  const hose = mat(0x16181d, .75), metal = mat(0xc9ced6, .28, .9);
  for (const s of [0, 1]) { const y = .62 - s * .5, c = new THREE.CatmullRomCurve3([V(W / 2 - .1, y, -.7), V(W / 2 + .3, y + .16, -.72), V(px - .5 + s * .38, 1.45 - s * .18, -.55), V(px - .2 + s * .42, 1.02, -.26), V(px - .2 + s * .42, .6, -.2)]); G.add(new THREE.Mesh(new THREE.TubeGeometry(c, 50, .13, 18), hose)); const f = new THREE.Mesh(new THREE.CylinderGeometry(.17, .17, .16, 24), metal); f.rotation.z = PI / 2; f.position.set(W / 2 + .05, y, -.7); G.add(f); }
  G.userData.spin = spin; return G;
}
/* ---------- 显卡 ---------- */
export function gpu(o = {}) {
  const G = new THREE.Group(), N = o.fans ?? 3, L = N * 2.12 + .22, H = 2.5, dark = mat(0x2a2e36, .5, .15), plate = mat(o.plate ?? 0xb9bfc9, .32, .85), blade = mat(0x454c59, .34, .25, { side: THREE.DoubleSide, clearcoat: 1, clearcoatRoughness: .14 }), hub = mat(0x1d2026, .35, .1, { clearcoat: .6 });
  const s = rr(L, H, .16), xs = [...Array(N)].map((_, i) => (i - (N - 1) / 2) * 2.1); xs.forEach(x => s.holes.push(hole(x, 0, .99)));
  G.add(mesh(slab(s, .46, .05, 4, 64), dark, 0, 0, .1)); const T = .92; G.add(mesh(box(L - .02, T, .05, .03, .015).rotateX(-PI / 2), dark, 0, H / 2 - .04, .1));
  /* 风扇之间的金属饰板 */
  const wing = (x, f) => { const q = new THREE.Shape(); q.moveTo(-.46, 0); q.quadraticCurveTo(-.16, -.16, 0, -.55); q.quadraticCurveTo(.16, -.16, .46, 0); q.lineTo(-.46, 0); const m = mesh(slab(q, .05, .012), plate, x, f * (H / 2 - .07), .54); m.scale.y = f; return m; };
  for (let i = 0; i < N - 1; i++) for (const f of [1, -1]) { const m = wing((xs[i] + xs[i + 1]) / 2, f); if (f < 0) { m.scale.y = 1; m.rotation.z = PI; } G.add(m); }
  G.userData.spin = [];
  xs.forEach((x, i) => { const r = rotor(.95, { blade }, { n: 11, hub: o.rpm ? .46 : .34, ring: true, pitch: .14, sweep: .5 }); r.position.set(x, 0, .32); G.add(r); const q = o.rpm ? .45 : .33, h = hubCap(q, hub, .22); h.position.set(x, 0, .32); G.add(h); if (o.rpm) { const t = hubText(q, o.rpm[i], '转', .546); t.position.x = x; G.add(t); } G.userData.spin.push(r); });
  /* 散热片、电路板、背板 */
  const fin = new THREE.InstancedMesh(new THREE.BoxGeometry(.022, H - .3, .52), mat(0xaeb4be, .4, .9), 74), m4 = new THREE.Matrix4(); for (let i = 0; i < 74; i++) { m4.setPosition((i / 73 - .5) * (L - .3), 0, -.16); fin.setMatrixAt(i, m4); } G.add(fin);
  G.add(mesh(box(L - .7, H - .1, .06, .06), mat(0x14191f, .6), -.2, 0, -.48)); G.add(mesh(box(L - .04, H - .04, .07, .12), mat(0x3a3f48, .4, .5), 0, 0, -.6));
  /* 金手指和挡板 */
  G.add(decalAt(1.7, .2, (g, w, h) => { g.fillStyle = '#17361f'; g.fillRect(0, 0, w, h); g.fillStyle = '#d9ab4a'; for (let i = 0; i < 40; i++) if (i !== 9) g.fillRect(i * w / 40 + 1, h * .12, w / 40 - 3, h * .88); }, -L / 2 + 1.75, -H / 2 - .1, -.42));
  G.add(mesh(box(.06, H + .36, 1.15, .02), mat(0xcdd2d9, .3, .95), -L / 2 - .06, -.06, -.6));
  /* 顶边：左边是哪家做的，右边是什么芯片 */
  const top = decal(L - .3, .56, (g, w, h) => {
    const k = o.b, s = o.series ?? 'GEFORCE RTX'; let used = 0; if (k) used = logo(g, k, w * .035, h * .53, h * (N > 1 ? .74 : .6), 1, 'left', w * (N > 1 ? .46 : .9));
    if (N > 1 || !k) { g.font = `600 ${h * .46}px ${FONT}`; g.letterSpacing = h * .05 + 'px'; g.fillStyle = '#dfe4ea'; g.textAlign = k ? 'right' : 'center'; g.textBaseline = 'alphabetic'; g.fillText(s, k ? w * .97 : w / 2, h * (.53 + .46 * MID), w * .9 - used); }
  }, { k: 230 }); top.rotation.x = -PI / 2; top.position.set(0, H / 2 + .014, .2); G.add(top);
  G.add(mesh(new THREE.BoxGeometry(L - .1, .02, .05), new THREE.MeshBasicMaterial({ color: o.led ?? 0x76b900 }), 0, H / 2 + .012, .54));
  if (o.b?.a) xs.forEach(x => G.add(new THREE.Mesh(new THREE.TorusGeometry(1.0, .016, 8, 90), mat(o.b.a, .4, .2)).translateX(x).translateZ(.565)));
  return G;
}
function decalAt(w, h, draw, x, y, z, o) { const d = decal(w, h, draw, o); d.position.set(x, y, z); return d; }

/* ---------- 芯片在跑：点阵一闪一闪，连线上有光跑过去。占用越高越快越密，颜色跟温度走 ---------- */
const HEAT = [[45, 0x22b8f0], [60, 0x3f86ff], [72, 0x9a6bff], [80, 0xff9a2e], [88, 0xff5a26], [97, 0xff1f12]].map(([t, c]) => [t, new THREE.Color(c)]);
export function heat(t, out = new THREE.Color()) { t = t ?? 45; if (t <= HEAT[0][0]) return out.copy(HEAT[0][1]); for (let i = 1; i < HEAT.length; i++) if (t <= HEAT[i][0]) return out.copy(HEAT[i - 1][1]).lerp(HEAT[i][1], (t - HEAT[i - 1][0]) / (HEAT[i][0] - HEAT[i - 1][0])); return out.copy(HEAT[HEAT.length - 1][1]); }
export function pulse(w, h, o = {}) {
  const U = { uT: { value: 0 }, uL: { value: .3 }, uC: { value: new THREE.Color(0x22b8f0) }, uR: { value: 0 }, uG: { value: new THREE.Vector2(Math.round(w * (o.n ?? 9)), Math.round(h * (o.n ?? 9))) }, uM: { value: new THREE.Vector4(...(o.hole ?? [0, 0, 0, 0])) }, uA: { value: o.base ?? .16 }, uK: { value: o.ink ? 1 : 0 } };
  const G = new THREE.Group(), head = 'uniform float uT, uL, uR, uA, uK; uniform vec3 uC; uniform vec2 uG; uniform vec4 uM; varying vec2 vU; varying float vS; float H(vec2 p){ p = fract(p * vec2(123.34, 345.45)); p += dot(p, p + 34.345); return fract(p.x * p.y); } float hole(vec2 u){ if (uM.z <= 0.) return 1.; vec2 q = abs(u - uM.xy) / uM.zw; return smoothstep(.72, 1.18, max(q.x, q.y)); }';
  const base = { uniforms: U, transparent: true, depthWrite: false, toneMapped: false, polygonOffset: true, polygonOffsetFactor: -1, polygonOffsetUnits: -2 };
  const dots = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.ShaderMaterial({ ...base, vertexShader: 'varying vec2 vU; varying float vS; void main(){ vU = uv; vS = 0.; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }', fragmentShader: head + `void main(){
    vec2 q = vU * uG, id = floor(q), f = fract(q) - .5; float s = H(id), rate = mix(.5, 7.5, uL * uL), t = uT * rate + s * 13., on = step(H(id + floor(t) * .731), mix(.05, 1., pow(uL, 1.25))), e = on * (.35 + .65 * exp(-3.2 * fract(t)));
    float run = uL * .45 * pow(.5 + .5 * sin(id.x * .9 + id.y * 1.7 - uT * mix(2., 16., uL)), 6.); float d = 1. - smoothstep(.2, .32, length(f)); d = max(d, e * .5 * (1. - smoothstep(.1, .62, length(f)))); float k = hole(vU);
    float glow = uR * smoothstep(.85, .05, length((vU - .5) * vec2(1.05, 1.15))); vec3 c = mix(uC * 1.12, vec3(1.), uK > .5 ? 0. : .6 * e); float a = d * clamp(uA + e + run, 0., 1.) * mix(.18, 1., k);
    a = max(a, glow * mix(.62, .86, .5 + .5 * sin(uT * 3.2)) * .92); gl_FragColor = vec4(mix(vec3(1., .12, .05), c, clamp(d * k + (1. - glow), 0., 1.)), a); }` })); G.add(dots);
  /* 神经网络：随机的结点，连到最近的几个 */
  seed = 11; const N = o.nodes ?? 46, P = []; for (let i = 0; P.length < N && i < 4000; i++) { const x = (rnd() - .5) * w * .94, y = (rnd() - .5) * h * .94; if (P.every(q => Math.hypot(q[0] - x, q[1] - y) > Math.sqrt(w * h / N) * .62)) P.push([x, y]); }
  const E = new Set(); P.forEach((a, i) => P.map((b, j) => [Math.hypot(a[0] - b[0], a[1] - b[1]), j]).sort((x, y) => x[0] - y[0]).slice(1, 4).forEach(([, j]) => E.add(Math.min(i, j) + '_' + Math.max(i, j)))); const pos = [], uv = [], sd = [], uw = [], idx = [], q = (o.line ?? .02);
  for (const e of E) { const [a, b] = e.split('_').map(i => P[i]), l = Math.hypot(b[0] - a[0], b[1] - a[1]), nx = -(b[1] - a[1]) / l * q, ny = (b[0] - a[0]) / l * q, n = pos.length / 3, r = rnd(); for (const [p0, t] of [[a, 0], [b, 1]]) for (const k of [-1, 1]) { pos.push(p0[0] + nx * k, p0[1] + ny * k, 0); uv.push(t, k); uw.push(p0[0] / w + .5, p0[1] / h + .5); sd.push(r); } idx.push(n, n + 2, n + 1, n + 1, n + 2, n + 3); }
  for (const a of P) { const n = pos.length / 3, r = rnd(), z = q * 3.1; for (const [x, y] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) { pos.push(a[0] + x * z, a[1] + y * z, .002); uv.push(x + 10, y); uw.push(a[0] / w + .5, a[1] / h + .5); sd.push(r); } idx.push(n, n + 1, n + 2, n + 1, n + 3, n + 2); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setAttribute('aS', new THREE.Float32BufferAttribute(sd, 1)); g.setAttribute('aW', new THREE.Float32BufferAttribute(uw, 2)); g.setIndex(idx);
  const net = new THREE.Mesh(g, new THREE.ShaderMaterial({ ...base, vertexShader: 'attribute float aS; attribute vec2 aW; varying vec2 vU, vW; varying float vS; void main(){ vU = uv; vS = aS; vW = aW; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }', fragmentShader: 'varying vec2 vW;' + head + `void main(){ float sp = mix(.35, 3.4, uL), t = uT * sp + vS * 9., k = mix(.12, 1., hole(vW)), a;
    if (vU.x > 5.) { float r = length(vec2(vU.x - 10., vU.y)); a = (1. - smoothstep(.6, 1., r)) * (.45 + .55 * step(H(vec2(vS, floor(t * 1.6))), mix(.15, 1., uL)) * exp(-2. * fract(t * 1.6))); }
    else { float on = step(H(vec2(vS * 7., floor(t))), mix(.2, 1., uL)), d = fract(t) * 1.3 - vU.x; a = .34 + on * smoothstep(.42, 0., d) * step(0., d); } gl_FragColor = vec4(mix(uC * 1.15, vec3(1.), uK > .5 ? 0. : clamp(a - .45, 0., .8)), a * k * (uK > .5 ? .75 : 1.)); }` })); net.position.z = .004; if (o.net !== 0) G.add(net);
  let l = .3, lt = .3, tt = 45, tc = 45; G.userData.load = (f, t) => { lt = Math.max(0, Math.min(1, f ?? 0)); tt = t ?? 45; }; G.userData.tick = dt => { l += (lt - l) * Math.min(1, dt * 3); tc += (tt - tc) * Math.min(1, dt * 2); U.uT.value = (U.uT.value + dt) % 900; U.uL.value = l; heat(tc, U.uC.value); U.uR.value = Math.max(0, Math.min(1, (tc - 74) / 24)); return true; };
  G.userData.now = () => [l, tc]; return G;
}
/* ---------- 苹果芯片：处理器、显卡、内存在同一块基板上。盖着金属盖的是处理器，掀开盖子、露出一格格核心的是显卡 ---------- */
const SOC = { '': [3.4, 2.5, 1.98, 2.06, -.58, [[1.12, .54], [1.12, -.54]], .86, .96], Pro: [3.7, 2.5, 1.86, 2.06, 0, [[-1.38, 0], [1.38, 0]], .62, 1.7], Max: [3.9, 2.6, 2.0, 2.16, 0, [[-1.46, .56], [-1.46, -.56], [1.46, .56], [1.46, -.56]], .66, 1.0], Ultra: [4.5, 2.6, 2.6, 2.16, 0, [-1.05, -.35, .35, 1.05].flatMap(y => [[-1.76, y * .86], [1.76, y * .86]]), .62, .52] };
function soc(o) {
  const G = new THREE.Group(), v = o.v || '', [W, H, w0, h0, x0, M, mw, mh] = SOC[v] || SOC[''], n = (o.l || [''])[0], full = n + (v && ' ' + v);
  G.add(mesh(slab(rr(W, H, .1), .11, .015), mat(0x1f4a45, .5, .05, { tx: 'pcb' })));
  const mem = mat(0x1a1c20, .42, .1, { clearcoat: .5 }), cap = mat(0xb98b4f, .5, .3); for (const [x, y] of M) { G.add(mesh(box(mw, mh, .13, .03, .012), mem, x, y, .11)); G.add(decalAt(mw * .8, .13, (g, w, h) => { g.globalAlpha = .55; say(g, 'MEMORY', w / 2, h / 2, h * .8, 600, '#cfd5dd', 'center'); }, x, y - mh / 2 + .13, .254, { flat: 1, k: 300 })); }
  for (let i = 0; i < 9; i++) for (const s of [-1, 1]) G.add(mesh(new THREE.BoxGeometry(.09, .05, .04), cap, x0 + (i - 4) * w0 * .105, s * (H / 2 - .1), .13));
  if (!o.die) {
    const lid = mat(0xd9dde3, .24, .96); G.add(mesh(slab(rr(w0, h0, .12), .08, .02, 4), lid, x0, 0, .11)); G.add(mesh(slab(rr(w0 - .16, h0 - .16, .1), .1, .04, 5), lid, x0, 0, .19));
    G.add(decalAt(w0 - .3, h0 - .3, (g, w, h) => { const c = '#33373e'; logo(g, { ...o.b, c }, w * .06, h * .14, h * .15, 0, 'left', w * .8); g.letterSpacing = '0px'; line(g, n, w * .05, h * (v ? .48 : .56), h * .44, 700, c, 'left', w * .9); if (v) line(g, v.toUpperCase(), w * .06, h * .84, h * .17, 600, c, 'left', w * .8); }, x0, 0, .336, { rough: .45, metal: .4 }));
    if (o.fx) { const p = pulse(w0 - .22, h0 - .22, { n: 11, ink: 1, net: 0, base: .1, hole: [.42, .5, .5, .5] }); p.position.set(x0, 0, .332); G.add(p); G.userData.load = p.userData.load; G.userData.tick = p.userData.tick; }
    return G;
  }
  G.add(mesh(box(w0, h0, .1, .05), mat(0x2a2f38, .35, .7), x0, 0, .11)); G.add(mesh(box(w0 - .14, h0 - .14, .05, .02, .006), mat(0x0d1016, .3, .3, { plain: 1 }), x0, 0, .2));
  G.add(decalAt(w0 - .3, .42, (g, w, h) => line(g, full + ' GPU', 0, h * .52, h * .74, 700, '#ffffff', 'left', w), x0, h0 / 2 - .35, .262, { flat: 1, k: 360 }));
  const N = Math.max(4, Math.min(96, o.cores || { Pro: 16, Max: 32, Ultra: 64 }[v] || (n === 'M1' ? 8 : 10))), aw = w0 - .3, ah = h0 - .78, col = [...Array(N)].map((_, i) => i + 1).filter(c => Math.ceil(N / c) * c - N < c).sort((a, b) => { const f = c => Math.abs(Math.log(aw / c / (ah / Math.ceil(N / c)))) + (Math.ceil(N / c) * c - N) * .25; return f(a) - f(b); })[0], row = Math.ceil(N / col), cw = aw / col, ch = ah / row;
  const T = new THREE.InstancedMesh(new THREE.PlaneGeometry(cw * .84, ch * .84), new THREE.MeshBasicMaterial({ toneMapped: false }), N), m4 = new THREE.Matrix4(), off = new THREE.Color(0x3a2a55), lit = new THREE.Color(0xb27cff), q = new THREE.Color(), s = new Float32Array(N).fill(.2); let f = .3, t = 0;
  for (let i = 0; i < N; i++) { m4.setPosition(x0 - aw / 2 + cw * (i % col + .5), -.24 + ah / 2 - ch * (Math.floor(i / col) + .5), .262); T.setMatrixAt(i, m4); T.setColorAt(i, off); } G.add(T);
  /* as many cores light up as the graphics work asks for, each breathing on its own */
  G.userData.load = x => { f = Math.max(0, Math.min(1, x ?? 0)); }; G.userData.tick = dt => { t += dt; for (let i = 0; i < N; i++) { const a = Math.max(0, Math.min(1, f * N - i)), to = a * (.8 + .2 * Math.sin(t * (2 + f * 5) + i * 1.9)); s[i] += (to - s[i]) * Math.min(1, dt * 5); T.setColorAt(i, q.copy(off).lerp(lit, s[i])); } T.instanceColor.needsUpdate = true; return true; };
  return G;
}
/* ---------- 处理器 ---------- */
export function cpu(o = {}) {
  if (o.f === 'soc') return soc(o);
  const G = new THREE.Group(), f = o.f ?? 'lga', ihs = mat(0xd9dde3, .26, .96), k = o.b, L = o.l ?? ['', ''], ink = '#3d4249';
  const gold = (x, y, r = 0) => { const d = decalAt(.2, .2, (g, w, h) => { g.fillStyle = '#e2b454'; g.beginPath(); g.moveTo(0, h); g.lineTo(w, h); g.lineTo(0, 0); g.fill(); }, x, y, .114); d.rotation.z = r; G.add(d); };
  const face = (w0, h0, z, c = ink, dark = 0) => decalAt(w0, h0, (g, w, h) => { if (k) { g.save(); logo(g, { ...k, c: dark ? k.c : ink }, w * .08, h * .21, h * .2, dark, 'left', w * .84); g.restore(); } line(g, L[0], w * .08, h * (L[1] ? .5 : .56), h * .15, 700, c, 'left', w * .86); if (L[1]) line(g, L[1], w * .08, h * .69, h * .15, 600, c, 'left', w * .86); if (o.s) say(g, o.s, w * .08, h * .88, h * .075, 500, dark ? '#8d95a1' : '#6b7078', 'left', 2);
    g.fillStyle = c; const s = h * .15, x0 = w * .8, y0 = h * .78; for (let i = 0; i < 9; i++) for (let j = 0; j < 9; j++) if ((i * 7 + j * 13 + i * j * 5) % 3 || !i || j === 8) g.fillRect(x0 + i * s / 9, y0 + j * s / 9, s / 9 + .5, s / 9 + .5); }, 0, 0, z, { rough: .45, metal: dark ? 0 : .4 });
  if (f === 'lga') {
    const W = 3.0, H = 2.5; G.add(mesh(slab(rr(W, H, .06), .11, .015), mat(0x26735c, .5, .05, { tx: 'pcb' })));
    const sk = new THREE.Shape(), a = 1.34, c = 1.08, e = 1.18; [[-a, -c], [-.7, -c], [-.7, -e], [.7, -e], [.7, -c], [a, -c], [a, c], [.7, c], [.7, e], [-.7, e], [-.7, c], [-a, c]].forEach((q, i) => i ? sk.lineTo(...q) : sk.moveTo(...q)); sk.closePath();
    G.add(mesh(slab(sk, .1, .03, 4), ihs, 0, 0, .11)); G.add(mesh(slab(rr(2.36, 1.98, .1), .16, .05, 5), ihs, 0, 0, .19)); G.add(face(2.3, 1.9, .356)); gold(-W / 2 + .13, -H / 2 + .13);
    for (let i = 0; i < 5; i++) G.add(mesh(new THREE.BoxGeometry(.05, .09, .03), mat(0xb98b4f, .5, .3), W / 2 - .09, -.3 + i * .15, .12));
  } else if (f === 'am5') { /* 四边有缺口，缺口里露出小电容 */
    const W = 2.76; G.add(mesh(slab(rr(W, W, .06), .11, .015), mat(0x246350, .5, .05, { tx: 'pcb' }))); const q = 1.24, n = .2, s = new THREE.Shape(), P = [], side = [[-q, q], [-.86, q], [-.86, q - n], [-.32, q - n], [-.32, q], [.32, q], [.32, q - n], [.86, q - n], [.86, q]];
    for (let r = 0; r < 4; r++) for (const [x, y] of side) { const a = -r * PI / 2, c = Math.round(Math.cos(a)), d = Math.round(Math.sin(a)); P.push([x * c - y * d, x * d + y * c]); } P.forEach((t, i) => i ? s.lineTo(...t) : s.moveTo(...t)); s.closePath(); G.add(mesh(slab(s, .24, .05, 4), ihs, 0, 0, .1));
    for (const x of [-.72, -.59, -.46, .46, .59, .72]) for (const r of [0, 1, 2, 3]) { const m = mesh(new THREE.BoxGeometry(.07, .12, .05), mat(0xc9a064, .5, .3)), a = r * PI / 2; m.position.set(x * Math.cos(a) - 1.15 * Math.sin(a), x * Math.sin(a) + 1.15 * Math.cos(a), .135); m.rotation.z = a; G.add(m); }
    G.add(face(2.0, 1.9, .346)); gold(-W / 2 + .13, -W / 2 + .13);
  } else if (f === 'am4') { const W = 2.76; G.add(mesh(slab(rr(W, W, .06), .11, .015), mat(0x246350, .5, .05, { tx: 'pcb' }))); G.add(mesh(slab(rr(2.42, 2.42, .16), .24, .06, 5), ihs, 0, 0, .1)); G.add(face(2.2, 2.1, .346)); gold(-W / 2 + .13, -W / 2 + .13); }
  else { const W = 3.1, H = 2.4; G.add(mesh(slab(rr(W, H, .08), .12, .015), mat(0x24557a, .5, .05, { tx: 'pcb' }))); G.add(mesh(slab(rr(2.5, 1.86, .05), .14, .02), mat(0x23262c, .3, .3, { clearcoat: .5 }), 0, 0, .12)); G.add(face(2.4, 1.8, .266, '#eef1f5', 1)); gold(-W / 2 + .13, -H / 2 + .13); }
  if (o.fx) { const z = { lga: [2.3, 1.92, .352], am5: [2.1, 2.1, .342], am4: [2.3, 2.3, .342], bga: [2.4, 1.78, .262] }[f], p = pulse(z[0], z[1], { n: 11, ink: f !== 'bga', net: 0, base: .1, hole: [.42, .5, .46, .46] }); p.position.z = z[2]; G.add(p); G.userData.load = p.userData.load; G.userData.tick = p.userData.tick; }
  return G;
}
/* ---------- 内存条 ---------- */
export function ram(o = {}) {
  const so = o.form !== 'dimm', W = so ? 3.48 : 5.4, H = so ? 1.5 : 1.5, G = new THREE.Group(), s = new THREE.Shape(), nx = so ? .28 : .35, x = W / 2, y = H / 2;
  s.moveTo(-x, -y); s.lineTo(nx - .05, -y); s.lineTo(nx - .05, -y + .2); s.absarc(nx, -y + .2, .05, PI, 0, true); s.lineTo(nx + .05, -y); s.lineTo(x, -y); s.lineTo(x, -y + .42); s.absarc(x, -y + .5, .08, -PI / 2, PI / 2, true); s.lineTo(x, y); s.lineTo(-x, y); s.lineTo(-x, -y + .58); s.absarc(-x, -y + .5, .08, PI / 2, -PI / 2, true); s.closePath();
  G.add(mesh(slab(s, .07, .006, 2), mat(o.pcb ?? 0x278a5b, .5, .05, { tx: 'pcb' }), 0, 0, -.035));
  const chip = mat(0x1b1d21, .55, .05); const n = o.sink ? 0 : 4; for (let i = 0; i < n; i++) { const cx = (i - (n - 1) / 2) * W * .235 + (i < 2 ? -.06 : .06); G.add(mesh(box(.56, .74, .07, .02, .01), chip, cx, .22, .035)); }
  for (let i = 0; i < 22; i++) if (i < 11 || i > 12) G.add(mesh(new THREE.BoxGeometry(.05, .035, .025), mat(0xc49a5a, .5, .3), -W * .45 + i * W * .9 / 21, -.27, .05));
  G.add(decalAt(W * .955, .22, (g, w, h) => { const N = 64; for (let i = 0; i < N; i++) { const px = i * w / N, c = (px / w - .5) * W * .955; if (Math.abs(c - nx) < .08) continue; g.fillStyle = '#e0b355'; g.fillRect(px + 1, 0, w / N - 2.4, h); } }, 0, -y + .125, .037, { rough: .3, metal: .7 }));
  const k = o.b, cap = o.cap ?? '32GB', spd = o.spd ?? 'DDR5-4800';
  if (o.sink) { const C = { dark: 0x24282f, white: 0xeceef2, silver: 0xb9bfc9, red: 0xa3242b }[k?.k || 'dark'], lt = k?.k === 'white' || k?.k === 'silver', sh = new THREE.Shape(), a = W / 2 - .06; [[-a, -.42], [a, -.42], [a, .62], [a - .5, .92], [.4, .92], [.1, .78], [-a + .7, .78], [-a, .5]].forEach((q, i) => i ? sh.lineTo(...q) : sh.moveTo(...q)); sh.closePath();
    G.add(mesh(slab(sh, .34, .03, 3), mat(C, .58, .35), 0, 0, -.17)); G.add(mesh(new THREE.BoxGeometry(W - .5, .05, .02), mat(k?.a ?? 0x8b93a0, .4, .2), 0, -.3, .18));
    G.add(decalAt(W - .4, .78, (g, w, h) => { const u = k ? logo(g, k, w * .02, h * .48, h * .62, !lt, 'left', w * .6) : 0; void u; say(g, cap, w * .985, h * .3, h * .34, 700, lt ? '#16181c' : '#fff', 'right'); say(g, spd, w * .985, h * .7, h * .25, 600, lt ? '#4a4f59' : '#c3c9d2', 'right'); }, 0, .2, .176, { flat: 1, k: 300 })); return G; }
  G.add(decalAt(W * .60, .56, (g, w, h) => { g.fillStyle = '#eff1f4'; g.fillRect(0, 0, w, h); if (k) logo(g, k, w * .045, h * .3, h * .4, 0, 'left', w * .5); g.letterSpacing = '0px'; say(g, cap, w * .045, h * .74, h * .36, 700, '#16181c'); say(g, spd, w * .37, h * .74, h * .27, 600, '#16181c'); g.fillStyle = '#16181c'; for (let i = 0, x = w * .58; x < w * .95; i++) { const q = 1.5 + (i * 7 % 5); g.fillRect(x, h * .12, q, h * .3); x += q + 2 + (i * 3 % 4); } }, 0, .24, .125, { flat: 1, k: 340 }));
  return G;
}
/* ---------- 显存：核心和它周围的颗粒，亮起来的就是用掉的 ---------- */
export function vram(o = {}) {
  const G = new THREE.Group(), W = 3.3, H = 2.7;
  G.add(mesh(slab(rr(W, H, .1), .1, .015), mat(0x223447, .5, .1, { tx: 'pcb' }), 0, 0, -.1));
  G.add(decalAt(W - .06, H - .06, (g, w, h) => { g.strokeStyle = 'rgba(150,185,215,.16)'; g.lineWidth = 3; for (let i = 0; i < 26; i++) { const y = h * (.06 + i * .036); g.beginPath(); g.moveTo(w * .03, y); g.lineTo(w * .22, y); g.lineTo(w * .3, h * .5 + (y - h * .5) * .5); g.lineTo(w * .7, h * .5 + (y - h * .5) * .5); g.lineTo(w * .78, y); g.lineTo(w * .97, y); g.stroke(); } }, 0, 0, .003));
  G.add(mesh(box(1.34, 1.34, .1, .04), mat(0x1e5a49, .5), 0, 0, 0)); G.add(mesh(box(.92, .8, .07, .02, .008), mat(0x4a515d, .3, .6), 0, 0, .1));
  G.add(decalAt(.86, .3, (g, w, h) => line(g, o.die ?? 'RTX 5070', w / 2, h / 2, h * .6, 700, '#fff', 'center', w * .94), 0, 0, .172, { k: 420, flat: 1 }));
  const n = o.n ?? 6, m = Math.ceil(n / 2), on = new THREE.Color(o.on ?? 0xf2951d), pos = [...Array(n)].map((_, i) => { const c = i < m ? 0 : 1, q = c ? n - m : m; return [c ? 1.2 : -1.2, ((i % m) - (q - 1) / 2) * Math.min(.78, 2.5 / q)]; }), z = Math.min(.62, 2.5 / m - .1);
  const glow = new THREE.MeshBasicMaterial({ color: on }), cells = pos.map(([x, y]) => {
    G.add(mesh(box(.62, z, .13, .03), mat(0x22252b, .45), x, y, 0)); const l = mesh(box(.54, z - .08, .02, .02, .005), glow, x, y, .13); G.add(l);
    const t = ['#2a1700', '#cfd5dd'].map(c => { const d = decalAt(.56, z * .5, (g, w, h) => say(g, o.each ?? '2 GB', w / 2, h / 2, Math.min(h * .72, w * .34), 700, c, 'center'), x, y, .158, { k: 420, flat: 1 }); G.add(d); return d; }); return { l, y, t, h: z - .08 };
  });
  G.userData.fill = (f, c) => { glow.color.set(c); cells.forEach((q, i) => { const v = Math.max(0, Math.min(1, f * n - i)); q.l.visible = v > .02; q.l.scale.y = Math.max(.02, v); q.l.position.y = q.y - q.h / 2 * (1 - v); q.t[0].visible = v > .5; q.t[1].visible = v <= .5; }); }; G.userData.fill(o.fill ?? .5, on);
  return G;
}
/* ---------- 硬盘 ---------- */
const label = (o, dark) => (g, w, h) => { const k = o.b, m = o.m || ''; if (k) { logo(g, k, w * .04, h * .33, h * .4, dark, 'left', w * .9); line(g, m, w * .04, h * .77, h * .22, 600, dark ? '#d6dae0' : '#2a2d33', 'left', w * .9); } else line(g, m, w * .04, h * .5, h * .3, 700, dark ? '#fff' : '#16181c', 'left', w * .9); };
export function nvme(o = {}) {
  const G = new THREE.Group(), W = 3.9, H = 1.08, s = new THREE.Shape(), x = W / 2, y = H / 2;
  s.moveTo(-x, -y); s.lineTo(x, -y); s.lineTo(x, -.13); s.absarc(x, 0, .13, -PI / 2, PI / 2, true); s.lineTo(x, y); s.lineTo(-x, y); s.lineTo(-x, .3); s.lineTo(-x + .2, .3); s.lineTo(-x + .2, .2); s.lineTo(-x, .2); s.closePath();
  G.add(mesh(slab(s, .06, .006, 2), mat(o.pcb ?? 0x20262e, .5, .1, { tx: 'pcb' }), 0, 0, -.03));
  G.add(decalAt(.2, H * .94, (g, w, h) => { g.fillStyle = '#e0b355'; for (let i = 0; i < 26; i++) { const q = i / 26; if (q > .19 && q < .34) continue; g.fillRect(0, q * h, w, h / 26 - 2.4); } }, -x + .1, 0, .032, { rough: .3, metal: .7 }));
  const chip = mat(0x1c1e23, .5); G.add(mesh(box(.42, .5, .06, .02, .008), chip, -1.42, .1, .03)); for (let i = 0; i < 5; i++) G.add(mesh(new THREE.BoxGeometry(.06, .05, .04), mat(0xc49a5a, .5, .3), -1.52 + i * .1, -.36, .05));
  G.add(mesh(box(2.9, H - .1, .09, .03, .012), o.light ? mat(0xe9ebef, .55) : mat(0x23272e, .36, .7), .36, 0, .03));
  G.add(decalAt(2.84, H - .16, label(o, !o.light), .36, 0, .124, { rough: .5, metal: .3, flat: o.light }));
  return G;
}
/* 2.5 寸固态 */
export function sata(o = {}) {
  const G = new THREE.Group(), W = 2.9, H = 2.05; G.add(mesh(slab(rr(W, H, .08), .24, .03, 4), mat(0x2b2f36, .38, .6, { clearcoat: .2 }), 0, 0, -.24)); G.add(mesh(new THREE.BoxGeometry(.05, .9, .1), mat(0xd9ab4a, .35, .7), -W / 2 - .02, -.3, -.12));
  G.add(mesh(new THREE.BoxGeometry(W - .3, .045, .012), mat(o.b?.a ?? 0x8b93a0, .4, .2), 0, -H / 2 + .2, .003)); G.add(decalAt(W - .2, 1.2, (g, w, h) => { label(o, 1)(g, w, h); }, 0, .28, .004, { rough: .5 })); return G;
}
/* 3.5 寸机械盘 */
export function hdd35(o = {}) {
  const G = new THREE.Group(), W = 3.9, H = 2.7, al = mat(0x9da5b1, .42, .9); G.add(mesh(slab(rr(W, H, .1), .62, .04, 4), mat(0x8f97a3, .42, .85), 0, 0, -.7)); G.add(mesh(slab(rr(W - .12, H - .12, .16), .1, .03, 4), al, 0, 0, -.1));
  G.add(new THREE.Mesh(new THREE.TorusGeometry(.98, .02, 10, 90), mat(0x9aa2ae, .3, .9)).translateX(-.6)); for (const x of [-1, 1]) for (const y of [-1, 0, 1]) G.add(mesh(new THREE.CylinderGeometry(.075, .075, .03, 20).rotateX(PI / 2), mat(0x6d7581, .3, .9), x * (W / 2 - .2), y * (H / 2 - .2), .008));
  G.add(decalAt(W - .75, 1.55, (g, w, h) => { g.fillStyle = '#eceef2'; g.beginPath(); g.roundRect(0, 0, w, h, h * .05); g.fill(); g.fillStyle = '#' + (o.b?.a ?? 0x8b93a0).toString(16).padStart(6, '0'); g.fillRect(0, h * .9, w, h * .1); g.save(); g.scale(1, .86); label(o, 0)(g, w, h); g.restore(); }, 0, .02, .012, { flat: 1 })); return G;
}
export function hdd(o = {}) {
  const G = new THREE.Group(), W = 2.9, H = 2.05, D = .44; G.add(mesh(slab(rr(W, H, .2), D, .05, 5), mat(0x1c1f25, .45, .1, { clearcoat: .35 }), 0, 0, -D));
  G.add(decalAt(W - .06, H - .06, (g, w, h) => { g.save(); g.beginPath(); g.roundRect(0, 0, w, h, h * .09); g.clip(); g.fillStyle = '#2f343d'; g.fillRect(0, 0, w, h * .5); g.strokeStyle = '#1b1e24'; g.lineWidth = h * .03; for (let i = -12; i < 30; i++) { g.beginPath(); g.moveTo(i * h * .08, h * .5); g.lineTo(i * h * .08 + h * .5, 0); g.stroke(); } g.restore(); if (o.b) { logo(g, { ...o.b, d: '#f4f6f8' }, w * .08, h * .7, h * .2, 1, 'left', w * .8); line(g, o.m || '', w * .08, h * .88, h * .105, 500, '#c3c9d2', 'left', w * .74); } else line(g, o.m || '', w * .08, h * .75, h * .15, 600, '#f4f6f8', 'left', w * .8); g.fillStyle = '#eef1f5'; g.beginPath(); g.arc(w * .92, h * .9, h * .016, 0, TAU); g.fill(); }, 0, 0, .003));
  return G;
}
/* U 盘 */
export function stick(o = {}) {
  const G = new THREE.Group(); G.add(mesh(slab(rr(2.7, 1.0, .2), .34, .06, 5), mat(0x2a2e36, .4, .15, { clearcoat: .8 }), .35, 0, -.34)); G.add(mesh(box(.86, .68, .24, .03), mat(0xc9ced6, .28, .95), -1.4, 0, -.29));
  for (const y of [-.15, .15]) G.add(mesh(new THREE.BoxGeometry(.14, .14, .01), mat(0x1b1d21, .6), -1.5, y, -.046)); G.add(mesh(new THREE.TorusGeometry(.12, .035, 12, 40), mat(0xc9ced6, .3, .95), 1.46, 0, .0));
  G.add(decalAt(1.9, .8, (g, w, h) => label(o, 1)(g, w, h), .22, 0, .004, { flat: 1 })); return G;
}
export function reader(o = {}) {
  const G = new THREE.Group(); G.add(mesh(slab(rr(2.0, 1.25, .16), .42, .05, 5), mat(0x2a2e36, .42, .15, { clearcoat: .4 }), -.35, 0, -.42));
  G.add(mesh(box(.62, .62, .26, .02), mat(0xc9ced6, .28, .95), -1.62, 0, -.34)); G.add(mesh(new THREE.BoxGeometry(.03, .4, .1), mat(0x2f6fd0, .5), -1.94, 0, -.18));
  const s = new THREE.Shape(); [[-.8, -.55], [.62, -.55], [.62, .3], [.4, .55], [-.8, .55]].forEach((q, i) => i ? s.lineTo(...q) : s.moveTo(...q)); s.closePath(); G.add(mesh(slab(s, .1, .02), mat(0x15181d, .5), 1.12, 0, -.24));
  G.add(decalAt(.94, .84, (g, w, h) => { g.fillStyle = '#1b66c9'; g.fillRect(0, 0, w, h); say(g, 'SD', w * .1, h * .3, h * .34, 800); say(g, o.cap ?? '128 GB', w * .1, h * .74, h * .22, 600); }, 1.16, 0, -.135));
  G.add(mesh(new THREE.CylinderGeometry(.045, .045, .02, 20).rotateX(PI / 2), new THREE.MeshBasicMaterial({ color: 0x35c46a }), -1.1, -.4, .005)); return G;
}

/* ---------- 整机：主板、水冷、内存、显卡、固态都在真的位置上 ---------- */
export function machine(o = {}) {
  const G = new THREE.Group(), A = G.userData.at = {}, spin = G.userData.spin = [], W = 4.9, H = 6.1, silver = mat(0xb4bac4, .36, .85), dark = mat(0x23272e, .5, .2), slot = mat(0x15181d, .55);
  const put = (m, x, y, z, k = 1) => { m.position.set(x, y, z); m.scale.setScalar(k); G.add(m); return m; }, mark = (n, x, y, z) => { const p = new THREE.Object3D(); p.position.set(x, y, z); G.add(p); A[n] = p; };
  put(mesh(slab(rr(W, H, .08), .08, .01), mat(0x1a1e25, .55, .1, { clearcoat: .3 })), 0, 0, -.08);
  put(decal(W - .1, H - .1, (g, w, h) => { g.strokeStyle = 'rgba(170,185,205,.13)'; g.lineWidth = 3; for (let i = 0; i < 46; i++) { const y = h * (.02 + i * .021), k = (i * 37 % 11) / 11; g.beginPath(); g.moveTo(w * k * .3, y); g.lineTo(w * (.35 + k * .2), y); g.lineTo(w * (.4 + k * .2), y + h * .02); g.lineTo(w * (.7 + k * .3), y + h * .02); g.stroke(); } say(g, 'PRO B860-P', w * .07, h * .955, h * .024, 700, '#c8ced8'); }, { k: 200 }), 0, 0, .004);
  put(mesh(box(.92, 2.5, .5, .1, .05), silver), -1.86, 1.55, 0); put(mesh(box(1.9, .5, .4, .08, .05), silver), -.35, 2.72, 0); for (let i = 0; i < 7; i++) put(mesh(new THREE.BoxGeometry(.94, .03, .02), dark), -1.86, .6 + i * .32, .5);
  put(mesh(box(1.25, 1.25, .16, .05), mat(0x9aa1ac, .4, .8)), -.35, 1.35, 0);
  const pm = put(pump({ hose: false, rpm: o.pump }), -.35, 1.35, .52, .66); spin.push(pm.userData.spin[0]);
  /* 内存：四条插槽，插了两条 */
  for (let i = 0; i < 4; i++) { const x = 1.12 + i * .26; put(mesh(box(.12, 2.72, .13, .02), slot), x, 1.4, 0); if (i % 2) { put(mesh(box(.08, 2.6, .66, .01, .004), mat(0x2c9a66, .5, 0, { clearcoat: .4 })), x, 1.4, .1); for (let j = 0; j < 4; j++) put(mesh(new THREE.BoxGeometry(.11, .5, .38), mat(0x1b1d21, .55)), x, .5 + j * .6, .42); } }
  /* 固态和芯片组 */
  const s1 = put(nvme(o.ssd1), -.35, -.2, .06, .5), s2 = put(nvme(o.ssd2), -.35, -.88, .06, .5); s1.rotation.z = 0; void s2;
  put(mesh(box(1.1, 1.0, .2, .06, .04), silver), 1.72, -.72, 0); for (const y of [-1.32, -2.75]) put(mesh(box(3.5, .2, .2, .03), slot), -.55, y, 0);
  put(mesh(box(.3, 1.2, .3, .03), slot), 2.25, 1.6, 0);
  /* 显卡竖着装在前面 */
  const g = put(gpu({ rpm: o.gpu }), .15, -2.35, 1.7, .84); g.rotation.x = .04; spin.push(...g.userData.spin);
  /* 水冷排在右边 */
  const n = o.fans ?? 2, rad = new THREE.Group(); rad.add(mesh(box(2.44, n * 2.4 + .5, .55, .08, .03), dark, 0, 0, -.92)); for (let i = 0; i < n; i++) { const f = caseFan({ rpm: o.rad }); f.position.y = ((n - 1) / 2 - i) * 2.4; rad.add(f); spin.push(f.userData.spin[0]); } rad.position.set(5.0, .3, .7); rad.rotation.y = -.34; G.add(rad);
  const hose = mat(0x14161a, .75); for (const q of [0, 1]) { const c = new THREE.CatmullRomCurve3([V(-.56 + q * .42, 1.95, .4), V(-.52 + q * .42, 2.42 - q * .12, .5), V(.25 + q * .3, 3.12 - q * .42, .95), V(1.9, 3.2 - q * .42, 1.0), V(3.3, 2.95 - q * .42, .45), V(4.0, 2.5 - q * .42, .0)]); G.add(new THREE.Mesh(new THREE.TubeGeometry(c, 60, .13, 18), hose)); }
  mark('cpu', -.35, 1.35, .8); mark('vrm', -1.86, 1.9, .5); mark('ram', 1.9, .75, .76); mark('ssd1', -1.0, -.2, .15); mark('ssd2', -1.0, -.88, .15); mark('gpu', -2.2, -1.9, 2.1); mark('pch', 2.0, -.72, .22); mark('board', -2.2, -1.2, .05); mark('rad', 5.4, 2.6, .5); mark('pump', -.7, 2.0, .7);
  return G;
}

/* ---------- 舞台：一块画布，每个 [data-hw] 格子画一个模型 ---------- */
function studio(renderer) {
  const s = new THREE.Scene(), g = new THREE.SphereGeometry(16, 40, 24), P = g.attributes.position, C = []; for (let i = 0; i < P.count; i++) { const h = P.getY(i) / 16, v = h > 0 ? .3 + h * .16 : .3 + h * .24; C.push(v, v * 1.01, v * 1.04); } g.setAttribute('color', new THREE.Float32BufferAttribute(C, 3)); s.add(new THREE.Mesh(g, new THREE.MeshBasicMaterial({ vertexColors: true, side: THREE.BackSide })));
  const lamp = (w, h, x, y, z, k, tint = 0xffffff) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ color: new THREE.Color(tint).multiplyScalar(k), side: THREE.DoubleSide })); m.position.set(x, y, z); m.lookAt(0, 0, 0); s.add(m); };
  lamp(1.5, 7, -3.6, 8.6, 3, 9, 0xf4f8ff); lamp(.5, 7, -1.5, 9, 3.4, 7); lamp(3.2, 4, 4.6, 8, -1, 3.2); lamp(1.3, 9, -9, 2, 3.4, 13, 0xeaf3ff); lamp(1.1, 8, 9, 1.4, 3, 10, 0xfff3e2); lamp(5.5, .55, -1.5, 4.4, 9, 7); lamp(16, 4, 0, -7, 2, .1);
  const p = new THREE.PMREMGenerator(renderer), t = p.fromScene(s, .012).texture; p.dispose(); return t;
}
/* 一个零件配一个小场景：影子、灯、镜头。舞台和格子都用它 */
function scene(env, model, o) {
  const s = new THREE.Scene(); s.environment = env; const g = new THREE.Group(); g.add(model); g.rotation.set(o.rx ?? 0, o.ry ?? 0, o.rz ?? 0); s.add(g);
  const k = new THREE.DirectionalLight(0xffffff, 1.5); k.position.set(-3, 6, 6); s.add(k); const f = new THREE.DirectionalLight(0xdfe8ff, .5); f.position.set(5, 1, 4); s.add(f);
  const loose = []; g.traverse(x => { if (x.userData.loose) loose.push([x, x.parent]); }); loose.forEach(([x]) => x.removeFromParent()); /* 光晕不算大小 */ const bb = new THREE.Box3().setFromObject(g); loose.forEach(([x, q]) => q.add(x)); const c = bb.getCenter(V(0, 0, 0)), z = bb.getSize(V(0, 0, 0)); g.position.sub(c); if (o.shadow !== 0) { const w = shadow(z.x * 1.12, Math.max(z.z, .6) * 1.5, o.shadow ?? .3); w.position.y = -z.y / 2 - .04; s.add(w); }
  return { s, g, cam: new THREE.PerspectiveCamera(o.fov ?? 24, 1, .1, 100), size: z, pad: o.pad ?? 1.1, up: o.up ?? .16, drop: o.drop, model, spin: (model.userData.spin || []).map(m => ({ m, rpm: 0 })), bx: g.rotation.x, by: g.rotation.y, gx: o.gx ?? -.62 };
}
function aim(i, w, h) {
  const a = i.cam.aspect = w / h, t = Math.tan(i.cam.fov * PI / 360), d = Math.max(i.size.y * i.pad / 2 / t, i.size.x * i.pad / 2 / t / a) + i.size.z / 2, m = Math.hypot(i.size.x, i.size.y, i.size.z);
  i.cam.near = Math.max(.05, d - m); i.cam.far = d + m * 2; i.cam.position.set(0, d * i.up, d); i.cam.lookAt(0, i.size.y * (i.drop ?? -.03), 0); i.cam.updateProjectionMatrix(); i.cam.updateMatrixWorld();
}
const lit = (i, x = 0, k = .5) => GL.value.set(i.gx + x, Math.hypot(i.size.x, i.size.y) * .5, k, 0);
const alive = (i, dt) => i.model.userData.tick ? i.model.userData.tick(dt) : false;
/* Fans. How fast one is drawn turning follows the average of its last 30 seconds and changes gently, so it always runs evenly.
   turns: rpm -> turns per second on screen; slow enough that no blade passes the next one between two pictures (that looks like stutter) */
export const turns = rpm => rpm > 0 ? Math.min(.85, .2 + .65 * rpm / 3200) : 0;
const raw = s => s.m.userData.rpm ?? s.rpm ?? 0, spins = i => i.spin.some(s => raw(s) > 0 || s.v > .004);
function spun(i, dt) {
  for (const s of i.spin) {
    const r = raw(s), h = s.h ??= []; s.c = (s.c ?? 1) + dt; if (r > 0 && !h.some(x => x > 0)) { h.length = 0; s.c = 1; } if (s.c >= 1) { s.c = 0; h.push(r); if (h.length > 30) h.shift(); }
    const to = turns(h.reduce((a, x) => a + x, 0) / h.length); s.v = s.v === undefined ? to : s.v + (to - s.v) * (1 - Math.exp(-dt / 3)); s.m.rotation.z -= s.v * TAU * dt;
  }
}
/* left alone, every part keeps moving a little: a slow look to each side */
const swayY = (t, k) => Math.sin(t * .95 + k) * .13, swayX = (t, k) => Math.sin(t * .7 + k * 1.7) * .045;
function engine(canvas, o) { const r = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, preserveDrawingBuffer: !!o.keep, powerPreference: 'low-power' }); r.toneMapping = THREE.ACESFilmicToneMapping; r.toneMappingExposure = o.exposure ?? .92; r.setScissorTest(true); return r; }
export class Stage {
  constructor(canvas, o = {}) { const r = this.r = engine(canvas, { keep: 1, ...o }); r.setPixelRatio(o.dpr ?? Math.min(2, devicePixelRatio)); this.env = studio(r); this.items = []; this.t = 0; }
  add(el, model, o = {}) { const i = scene(this.env, model, o); i.el = el; i.sway = o.sway ?? .06; i.k = Math.random() * 9; const q = [].concat(o.rpm ?? 0); i.spin.forEach((s, n) => { s.rpm = q[n] ?? q[0]; }); this.items.push(i); return this; }
  fit() { const c = this.r.domElement, w = c.clientWidth, h = c.clientHeight; if (this.w !== w || this.h !== h) { this.r.setSize(w, h, false); this.w = w; this.h = h; } }
  draw(dt = 0) {
    this.fit(); this.t += dt; const R = this.r.domElement.getBoundingClientRect(); this.r.setScissor(0, 0, this.w, this.h); this.r.setViewport(0, 0, this.w, this.h); this.r.clear();
    for (const i of this.items) { const b = i.el.getBoundingClientRect(); if (!b.width) continue; const x = b.left - R.left, y = R.bottom - b.bottom; i.box = b; aim(i, b.width, b.height); i.g.rotation.y = i.by + Math.sin(this.t * .5 + i.k) * i.sway; spun(i, dt); alive(i, dt); lit(i); this.r.setViewport(x, y, b.width, b.height); this.r.setScissor(x, y, b.width, b.height); this.r.render(i.s, i.cam); }
  }
  /* 模型上的一点落在页面的哪里（给引线用） */
  where(k, name) { const i = this.items[k], p = new THREE.Vector3(); i.s.updateMatrixWorld(); i.model.userData.at[name].getWorldPosition(p); p.project(i.cam); return [i.box.left + (p.x + 1) / 2 * i.box.width, i.box.top + (1 - p.y) / 2 * i.box.height]; }
  run() { let l = 0; const f = t => { if (!document.hidden && t - l > 30) { this.draw(Math.min(.05, (t - l) / 1000)); l = t; } requestAnimationFrame(f); }; requestAnimationFrame(f); }
}
/* ---------- 一块画布一个场景：桌面小组件用。没有东西在动就不画 ---------- */
export class Solo {
  constructor(canvas, make, o = {}) {
    this.canvas = canvas; this.r = engine(canvas, o); this.r.setScissorTest(false); this.env = studio(this.r); this.i = scene(this.env, make(), { sway: 0, up: .1, ry: 0, rx: 0, ...o }); this.time = 0; this.turn = Object.entries(this.i.model.userData.turn || {}).map(([k, m], n) => ({ k, m, n: n * 1.4, bx: m.rotation.x, by: m.rotation.y, rx: 0, ry: 0, w: 1 })); this.hold = this.turn.length > 0; this.at = this.i.model.userData.at || {}; this.rx = this.ry = this.tx = this.ty = 0; this.near = ''; this.t0 = 0; this.dirty = true; this.al = 1; this.frames = 0; this.big = new Map();
    canvas.addEventListener('webglcontextlost', e => { e.preventDefault(); if (!this.dead && o.lost) o.lost(); });
  }
  size(w, h, k) { this.r.setPixelRatio(k); this.r.setSize(w, h, false); this.w = w; this.h = h; this.dirty = true; }
  set(d) { if (this.i.model.userData.set(d)) this.dirty = true; }
  /* hold: the stand itself never moves, only the part under the pointer turns, and far */
  lean(x, y) { this.tx = x * (this.hold ? 1.1 : .34); this.ty = y * (this.hold ? 2.1 : .5); }
  sweep() { if (!(this.sw < 1)) this.sw = 0; }
  frame(dt, still) {
    if (!this.w || this.dead) return; const i = this.i; let go = this.dirty, gx = 0, gk = .5, ry = 0, k = 1; this.dirty = false;
    if (!still) {
      if (spins(i)) { spun(i, dt); go = true; } this.al += dt; if (i.model.userData.tick && this.al >= 1 / 20) { alive(i, Math.min(.12, this.al)); this.al = 0; go = true; }
      const e = 1 - Math.exp(-dt * 8); if (!this.hold && Math.abs(this.tx - this.rx) + Math.abs(this.ty - this.ry) > .001) { this.rx += (this.tx - this.rx) * e; this.ry += (this.ty - this.ry) * e; go = true; }
      if (this.sw < 1) { this.sw += dt / 1.2; const q = Math.min(1, this.sw); gx = -1.3 + 2.6 * q; gk = .5 + 1.1 * Math.sin(q * PI); go = true; } if (this.t0 < 1) { this.t0 += dt / 1.05; const z = 1 - Math.pow(1 - Math.min(1, this.t0), 4); ry = (1 - z) * -1.5; k = .55 + .45 * z; go = true; }
      for (const [n, m] of Object.entries(this.at)) { if (!m.isObject3D) continue; if (!this.big.has(m)) this.big.set(m, [m.scale.x, 1]); const b = this.big.get(m), to = n === this.near ? 1.055 : 1; if (Math.abs(b[1] - to) > .001) { b[1] += (to - b[1]) * e; m.scale.setScalar(b[0] * b[1]); go = true; } }
    }
    if (!still) {
      this.time += dt; go = true; const e = 1 - Math.exp(-dt * 7);
      if (this.hold) { for (const p of this.turn) { const on = p.k === this.near; p.rx += ((on ? this.tx : 0) - p.rx) * e; p.ry += ((on ? this.ty : 0) - p.ry) * e; p.w += ((on ? 0 : 1) - p.w) * e; p.m.rotation.x = p.bx + p.rx + swayX(this.time, p.n) * p.w; p.m.rotation.y = p.by + p.ry + ry + swayY(this.time, p.n) * p.w; } ry = 0; k = 1; }
      else { this.free = (this.free ?? 1) + ((this.tx || this.ty ? 0 : 1) - (this.free ?? 1)) * e; ry += swayY(this.time, 0) * .5 * this.free; }
    }
    /* without animations the levels still go to where the figures are, at once */
    if (still && go) for (let n = 0; n < 4; n++) alive(i, 1);
    if (!go) return; i.g.rotation.x = i.bx + this.rx; i.g.rotation.y = i.by + this.ry + ry; i.g.scale.setScalar(k); if (i.model.userData.sync) i.model.userData.sync(); aim(i, this.w, this.h); lit(i, gx, gk); this.r.render(i.s, i.cam); this.frames++;
  }
  dispose() { if (this.dead) return; this.dead = true; free(this.i.s); this.env.dispose(); this.r.dispose(); this.r.forceContextLoss(); }
}
/* ---------- 格子：一格一个零件，各有自己的小画布。没动的不重画：全都不动时一帧也不画 ---------- */
const kept = m => Object.values(TX).includes(m) || m === SH;
function free(o) { o.traverse(x => { if (x.geometry) x.geometry.dispose(); for (const m of [].concat(x.material || [])) { for (const k of ['map', 'bumpMap', 'roughnessMap']) if (m[k] && !kept(m[k])) m[k].dispose(); m.dispose(); } }); }
const MAKE = { cpu, gpu, ram, vram, caseFan, gpuFan, pump, nvme, sata, hdd35, hdd, reader, stick };
/* at rest every part faces the viewer squarely; it only turns when the page opens, on a click and with the mouse */
const front = pad => ({ ry: 0, rx: 0, up: .035, drop: -.015, pad });
const VIEW = { cpu: front(1.16), gpu: front(1.04), ram: front(1.06), vram: front(1.16), caseFan: front(1.1), gpuFan: front(1.1), pump: front(1.06), nvme: front(1.08), sata: front(1.12), hdd35: front(1.12), hdd: front(1.12), reader: front(1.12), stick: front(1.1) };
export class Cells {
  constructor(o = {}) {
    this.o = o; this.c = mk(16, 16); this.r = engine(this.c, o); this.r.setPixelRatio(1); this.env = studio(this.r); this.m = new Map(); this.q = []; this.on = true; this.fps = o.fps ?? 30; this.still = false; this.last = 0; this.id = 0; this.W = this.H = 0; this.frames = 0;
    this.ro = new ResizeObserver(() => { this.pack = true; this.wake(); }); this.c.addEventListener('webglcontextlost', e => { e.preventDefault(); if (!this.dead && o.lost) o.lost(); });
  }
  /* px: the pixel look draws small and shows it in blocks */
  dpr() { return this.px ? 1 / this.px : Math.min(this.o.dpr ?? 2, devicePixelRatio || 1); }
  /* make() 搭模型：排着队一个一个搭，页面不会卡住 */
  set(el, key, make, o = {}) {
    let i = this.m.get(el); if (i && i.key === key) { i.next = null; return i; } if (i && i.fix) { i.next = [key, make, o]; return i; } /* out in the opening show: changed when it is back */ const rpm = i && i.rpm; if (i) this.drop(el);
    const c = mk(1, 1); c.className = 'hwc'; el.append(c); i = { el, key, make, o, c, x: c.getContext('2d'), rx: 0, ry: 0, tx: 0, ty: 0, rpm, dirty: true, ready: false }; this.m.set(el, i); this.q.push(i); this.ro.observe(el);
    i.go = () => this.sweep(el); el.addEventListener('pointerenter', i.go); this.wake(); return i;
  }
  part(el, key, spec) { return this.set(el, key, () => MAKE[spec.t](spec.o), VIEW[spec.t]); }
  /* 开场：画布先借给大舞台，按大尺寸画；演完还回自己的格子 */
  lend(el, box, w, h) { const i = this.m.get(el); if (!i) return null; i.fix = [w, h]; this.quick = true; box.append(i.c); this.pack = true; this.wake(); return i.c; }
  back(el) { const i = this.m.get(el); if (!i || !i.fix) return; i.fix = null; this.quick = false; i.c.style.cssText = ''; el.append(i.c); this.pack = true; this.wake(); if (i.next) this.set(el, ...i.next); }
  /* draw at once, before the page is shown again: a canvas that changed its size never shows the old picture stretched */
  flush() { let n = 0; do { cancelAnimationFrame(this.id); this.id = 0; this.last = performance.now() - 30; this.tick(performance.now()); } while (this.q.length && ++n < 40); }
  /* how large the part itself is drawn in a room of w x h (pixels per unit) */
  unit(el, w, h) { const i = this.m.get(el); return i && i.ready ? Math.min(h / i.size.y, w / i.size.x) / i.pad : 0; }
  drop(el) { const i = this.m.get(el); if (!i) return; this.m.delete(el); this.q = this.q.filter(x => x !== i); this.ro.unobserve(el); el.removeEventListener('pointerenter', i.go); i.c.remove(); if (i.s) free(i.s); this.pack = true; }
  speed(el, list) { const i = this.m.get(el); if (!i) return; i.rpm = list; if (i.spin) { i.spin.forEach((s, n) => { s.rpm = list[n] ?? list[0] ?? 0; }); this.wake(); } }
  say(el, t) { const i = this.m.get(el); if (!i) return; i.txt = t; if (i.ready && i.model.userData.say && i.model.userData.say(t)) { i.dirty = true; this.wake(); } }
  fill(el, f, c) { const i = this.m.get(el); if (!i) return; i.lv = [f, c]; const k = Math.round(f * 200) + '/' + c; if (i.ready && i.lk !== k) { i.lk = k; i.model.userData.fill(f, c); i.dirty = true; this.wake(); } }
  load(el, f, t) { const i = this.m.get(el); if (!i) return; i.ld = [f, t]; if (i.ready && i.model.userData.load) { i.model.userData.load(f, t); this.wake(); } }
  data(el, d) { const i = this.m.get(el); if (!i) return; i.d = d; if (i.ready && i.model.userData.set) { if (i.model.userData.set(d)) i.dirty = true; this.wake(); } }
  sweep(el, delay = 0) { const i = this.m.get(el); if (!i || this.still || i.sw !== undefined && i.sw < 1) return; i.sw = -delay; this.wake(); }
  /* 出场：从背面转过来，由小变大 */
  enter(el, delay = 0, d = 1.05, turn = 3.6) { const i = this.m.get(el); if (!i || this.still) return; i.t0 = -delay; i.td = d; i.tu = turn; this.wake(); }
  /* the mouse moved: the parts of the card under it turn towards it and stay so while it is there; the others look at it a little */
  look(x, y) {
    if (this.still || !this.on) return; const W = innerWidth, H = innerHeight, c = v => Math.max(-1, Math.min(1, v)); this.busy = performance.now();
    for (const i of this.m.values()) {
      if (i.fix || !i.ready) continue; const b = (i.card || (i.card = i.el.closest('.nw-g,.f,.d') || i.el)).getBoundingClientRect(); if (!b.width) continue;
      const dx = x - b.left - b.width / 2, dy = y - b.top - b.height / 2, near = i.near = Math.abs(dx) < b.width / 2 && Math.abs(dy) < b.height / 2;
      i.ty = near ? c(dx / b.width * 2) * .55 : c(dx / W * 1.6) * .1; i.tx = near ? c(dy / b.height * 2) * .32 : c(dy / H * 1.6) * .06;
    }
    this.wake();
  }
  rest() { for (const i of this.m.values()) { i.tx = i.ty = 0; i.near = false; } this.wake(); }
  /* a click: one small swing to the side and back */
  swing(el, delay = 0) { const i = this.m.get(el); if (!i || this.still) return; i.wg = -delay; this.wake(); }
  has(el) { const i = this.m.get(el); return !!(i && i.ready); }
  play(on) { this.on = on; if (on) this.wake(); }
  wake() { if (!this.id && this.on && !this.dead) this.id = requestAnimationFrame(t => this.tick(t)); }
  layout() {
    this.pack = false; const k = this.dpr(), l = []; for (const i of this.m.values()) { const w = Math.round((i.fix ? i.fix[0] : i.el.clientWidth) * k), h = Math.round((i.fix ? i.fix[1] : i.el.clientHeight) * k); if (i.w !== w || i.h !== h) { i.w = w; i.h = h; i.dirty = true; if (w && h) { i.c.width = w; i.c.height = h; } } if (w > 1 && h > 1) l.push(i); }
    l.sort((a, b) => b.h - a.h); const area = l.reduce((s, i) => s + i.w * i.h, 0), W = Math.max(Math.ceil(Math.sqrt(area * 1.15)), ...l.map(i => i.w), 1); let x = 0, y = 0, row = 0;
    for (const i of l) { if (x + i.w > W) { x = 0; y += row; row = 0; } i.ax = x; i.ay = y; x += i.w; row = Math.max(row, i.h); } const H = y + row || 1; if (W !== this.W || H !== this.H) { this.W = W; this.H = H; this.r.setSize(W, H, false); }
  }
  build(i) { const model = i.make(); Object.assign(i, scene(this.env, model, i.o)); i.ready = i.dirty = true; if (i.rpm) this.speed(i.el, i.rpm); if (i.txt) this.say(i.el, i.txt); if (i.lv) this.fill(i.el, ...i.lv); if (i.ld) this.load(i.el, ...i.ld); if (i.d) this.data(i.el, i.d); if (this.o.built) this.o.built(i.el); }
  tick(now) {
    this.id = 0; if (this.dead || !this.on) return; if (document.hidden) { this.last = 0; setTimeout(() => this.wake(), 700); return; }
    /* pictures at even distances: counted in screen refreshes, a timer would come early or late (that is what stutter is) */
    if (1000 / (this.quick ? 60 : this.fps) - (now - this.last) > 5) return this.wake(); const dt = this.last ? Math.min(.1, (now - this.last) / 1000) : .016; this.last = now;
    if (this.q.length) { const i = this.q.shift(); if (this.m.get(i.el) === i) this.build(i); } if (this.pack) this.layout(); let more = this.q.length > 0; const l = [], off = this.still; this.time = (this.time || 0) + dt;
    for (const i of this.m.values()) {
      if (!i.ready || !(i.w > 1 && i.h > 1)) continue; let go = i.dirty; i.dirty = false;
      if (!off && spins(i)) { spun(i, dt); go = more = true; } if (!off && i.model.userData.tick) { more = true; i.al = (i.al ?? 1) + dt; if (i.al >= 1 / 19) { alive(i, Math.min(.12, i.al)); i.al = 0; go = true; } }
      const e = 1 - Math.exp(-dt * 9), a = (i.tx - i.rx) * e, b = (i.ty - i.ry) * e; if (Math.abs(i.tx - i.rx) + Math.abs(i.ty - i.ry) > .002) { i.rx += a; i.ry += b; go = more = true; }
      let gx = 0, gk = .5; if (i.sw !== undefined && i.sw < 1) { i.sw += dt / 1.15; go = more = true; const q = Math.max(0, Math.min(1, i.sw)); if (i.sw > 0 && q < 1) { gx = -1.3 + 2.6 * q; gk = .5 + 1.1 * Math.sin(q * PI); } }
      let ry = 0, k = 1; if (i.t0 !== undefined) { i.t0 += dt; go = more = true; const q = Math.max(0, Math.min(1, i.t0 / i.td)), z = 1 - Math.pow(1 - q, 4); ry = (1 - z) * -i.tu; k = i.tu > 2 ? .35 + .65 * z : .86 + .14 * z; i.g.visible = i.t0 > 0; if (q >= 1) i.t0 = undefined; }
      if (i.wg !== undefined) { i.wg += dt; go = more = true; const q = i.wg / 1.3; if (q >= 1) i.wg = undefined; else if (q > 0) ry += Math.sin(q * TAU * 1.25) * .5 * (1 - q) * (1 - q); }
      i.ph ??= (this.nth = (this.nth || 0) + 1) * 1.3; if (!off && !i.fix) { i.sy = (i.sy ?? 0) + ((i.near ? 0 : 1) - (i.sy ?? 0)) * (1 - Math.exp(-dt * 3)); go = more = true; }
      const sy = off || i.fix ? 0 : i.sy; ry += swayY(this.time, i.ph) * sy;
      if (go) { i.g.rotation.x = i.bx + i.rx + swayX(this.time, i.ph) * sy; i.g.rotation.y = i.by + i.ry + ry; i.g.scale.setScalar(k); l.push([i, gx, gk]); }
    }
    for (const [i, gx, gk] of l) { const y = this.H - i.ay - i.h; aim(i, i.w, i.h); lit(i, gx + (i.g.rotation.y - i.by) * .5, gk * (i.sw < 1 ? 1 : .35 + Math.min(.65, Math.abs(i.g.rotation.y) * 2.4 + Math.abs(i.g.rotation.x) * 2))); this.r.setViewport(i.ax, y, i.w, i.h); this.r.setScissor(i.ax, y, i.w, i.h); this.r.render(i.s, i.cam); }
    for (const [i] of l) { i.x.globalCompositeOperation = 'copy'; i.x.drawImage(this.c, i.ax, i.ay, i.w, i.h, 0, 0, i.w, i.h); } if (l.length) this.frames++;
    if (more) this.wake(); else this.last = 0;
  }
  dispose() { this.dead = true; cancelAnimationFrame(this.id); for (const el of [...this.m.keys()]) this.drop(el); this.ro.disconnect(); this.env.dispose(); this.r.dispose(); this.r.forceContextLoss(); }
}
export { logo, THREE, slab, rr, box, mesh, mat, decal, decalAt, say, hole, shadow, V };
