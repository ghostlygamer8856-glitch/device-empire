// 3D parts kit. Convention: a device is built from its back, so +Z is the open side and the finished front faces -Z.
if ('enabled' in THREE.ColorManagement) THREE.ColorManagement.enabled = true; if ('legacyMode' in THREE.ColorManagement) THREE.ColorManagement.legacyMode = false; // true-to-hex colours
const T = THREE, PI = Math.PI;
const rng = s => () => { s |= 0; s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
const _m = {}, _t = {};
// Glossy non-metals automatically get a clear coat, so plastic, paint and glass reflect like the real thing.
function mat(c, m = 0, r = .5, x) { const key = c + m + '|' + r + (x ? JSON.stringify(x) : ''); if (_m[key]) return _m[key]; const coat = m < .5 && r <= .3 && !(x && (x.transparent || x.emissive)); return _m[key] = coat ? new T.MeshPhysicalMaterial({color: c, metalness: m, roughness: Math.max(r, .25), clearcoat: 1, clearcoatRoughness: r * .5, ...x}) : new T.MeshStandardMaterial({color: c, metalness: m, roughness: r, ...x}); }
// Surface textures. ExtrudeGeometry UVs are in world units, so these tile at real scale on rbox/ext/shell parts.
function surfTex(kind) {
  const t = canvasTex('surf' + kind, 256, 256, (g, w) => {
    const r = rng(kind.length * 77 + 5), im = g.createImageData(w, w), d = im.data;
    for (let y = 0; y < w; y++) { const row = r(); for (let x = 0; x < w; x++) { let v = kind === 'brushed' ? 110 + row * 100 + r() * 45 : kind === 'grain' ? 95 + r() * 120 : kind === 'fabric' ? 70 + ((x >> 2) + (y >> 2) & 1) * 90 + r() * 60 : kind === 'carbon' ? (((x >> 4) + (y >> 4)) & 1 ? 60 + (x & 15) * 9 : 60 + (y & 15) * 9) : 128 + 60 * Math.sin(x * .37 + 3 * Math.sin(y * .11)) * Math.sin(y * .31 + 2 * Math.sin(x * .17)) + r() * 40; const i = (y * w + x) * 4; d[i] = d[i + 1] = d[i + 2] = v; d[i + 3] = 255; } } g.putImageData(im, 0, 0);
  }); t.wrapS = t.wrapT = T.RepeatWrapping; t.repeat.set(1.2, 1.2); t.encoding = T.LinearEncoding; return t;
}
// surf('grain'|'brushed'|'fabric'|'carbon'|'leather', colour, metalness, roughness)
function surf(kind, c, m = 0, r = .6, x) { const key = 'S' + kind + c + m + r + (x ? JSON.stringify(x) : ''); if (_m[key]) return _m[key]; const t = surfTex(kind); return _m[key] = new T.MeshStandardMaterial({color: c, metalness: m, roughness: Math.min(1, r * 1.5), roughnessMap: t, bumpMap: t, bumpScale: {grain: .0025, brushed: .0008, fabric: .012, carbon: .004, leather: .01}[kind] || .003, ...x}); }
// Printed text on a transparent plane: decal(['Model A1', 'Made here'], '#999', 512, 128) returns a material for bag().plane()
function decal(lines, col = '#aab0b8', w = 512, h = 128, align = 'center', px) { return texMat(['dec', lines.join('/'), col, w, h, align, px].join('|'), w, h, g => { g.clearRect(0, 0, w, h); g.fillStyle = col; g.textAlign = align; const p = px || h / (lines.length + .6); g.font = F(p * .86, 600); lines.forEach((t, i) => g.fillText(t, align === 'center' ? w / 2 : 6, p * (i + 1), w - 12)); }, {transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2}); }
const glow = (c, i = 1.6) => mat(c, 0, .4, {emissive: c, emissiveIntensity: i});
const glass = (c = '#cfe8ff', o = .28) => mat(c, .1, .06, {transparent: true, opacity: o, depthWrite: false, side: 2});
const steel = mat('#c3c8ce', .95, .3), dark = mat('#17181b', .1, .55), gold = mat('#e5b54a', 1, .28), copper = mat('#c9763f', 1, .32), white = mat('#eef0f2', 0, .45), rubber = mat('#222428', 0, .9), ic = mat('#1c1d21', .1, .5), solderM = mat('#dfe3e8', 1, .18);

function canvasTex(key, w, h, draw) {
  if (_t[key]) return _t[key];
  const c = document.createElement('canvas'); c.width = w; c.height = h;
  draw(c.getContext('2d'), w, h);
  const t = new T.CanvasTexture(c); t.encoding = T.sRGBEncoding; t.anisotropy = 4;
  return _t[key] = t;
}
function texMat(key, w, h, draw, x = {}) { return _m['t' + key] || (_m['t' + key] = new T.MeshStandardMaterial({map: canvasTex(key, w, h, draw), roughness: .55, ...x})); }
const F = (px, w = 600) => `${w} ${px}px "Saira Semi Condensed",sans-serif`;
function label(a, b, bg, fg, w = 256, h = 128) {
  return texMat(['L', a, b, bg, fg, w, h].join('|'), w, h, (g) => {
    g.fillStyle = bg; g.fillRect(0, 0, w, h); g.fillStyle = fg; g.textAlign = 'center';
    g.font = F(h * .25, 700); g.fillText(a, w / 2, h * .42, w * .88); g.font = F(h * .13); g.fillText(b, w / 2, h * .64, w * .88);
    g.fillRect(w * .1, h * .76, w * .8, 2); for (let i = 0; i < 26; i++) g.fillRect(w * .3 + i * w * .016, h * .82, (i * 7 % 3 + 1) * w * .004, h * .11);
  });
}

// ---- shapes
function rr(w, h, r, s = new T.Shape()) {
  r = Math.min(r, w / 2 - .001, h / 2 - .001); const x = w / 2, y = h / 2;
  s.moveTo(-x + r, -y); s.lineTo(x - r, -y); s.quadraticCurveTo(x, -y, x, -y + r); s.lineTo(x, y - r); s.quadraticCurveTo(x, y, x - r, y);
  s.lineTo(-x + r, y); s.quadraticCurveTo(-x, y, -x, y - r); s.lineTo(-x, -y + r); s.quadraticCurveTo(-x, -y, -x + r, -y); return s;
}
function ngon(R, n, rot = 0, s = new T.Shape()) { for (let i = 0; i <= n; i++) { const a = rot + i / n * PI * 2; s[i ? 'lineTo' : 'moveTo'](Math.cos(a) * R, Math.sin(a) * R); } return s; }
function shift(path, x, y) { const p = new T.Path(path.getPoints(8).map(v => new T.Vector2(v.x + x, v.y + y))); return p; }
// outline factory: o={w,h,r} | {R,n}; g insets it
const outline = (o, g = 0, s) => o.R ? ngon(o.R - g, o.n || 48, o.rot || 0, s) : rr(o.w - 2 * g, o.h - 2 * g, Math.max(.01, o.r - g * .8), s);

class Bag {
  constructor() { this.m = new Map(); this.kids = []; }
  add(geo, mt, x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0) {
    const g = geo.index ? geo.toNonIndexed() : geo;
    g.applyMatrix4(new T.Matrix4().compose(new T.Vector3(x, y, z), new T.Quaternion().setFromEuler(new T.Euler(rx, ry, rz)), new T.Vector3(1, 1, 1)));
    if (!this.m.has(mt)) this.m.set(mt, []); this.m.get(mt).push(g); return this;
  }
  box(w, h, d, mt, x, y, z, rx, ry, rz) { return this.add(new T.BoxGeometry(w, h, d), mt, x, y, z, rx, ry, rz); }
  ext(shape, d, mt, x = 0, y = 0, z = 0, b = 0, rx, ry, rz) {
    b = Math.min(b, d * .49);
    const g = new T.ExtrudeGeometry(shape, {depth: d - 2 * b, bevelEnabled: b > 0, bevelThickness: b, bevelSize: b, bevelOffset: -b, bevelSegments: 3, curveSegments: 7});
    g.translate(0, 0, -(d - 2 * b) / 2); return this.add(g, mt, x, y, z, rx, ry, rz);
  }
  rbox(w, h, d, r, mt, x, y, z, b = .02, rx, ry, rz) { return this.ext(rr(w, h, r), d, mt, x, y, z, b, rx, ry, rz); }
  cyl(r, h, mt, x, y, z, ax = 'z', n = 28, r2 = r) { const g = new T.CylinderGeometry(r2, r, h, n); if (ax === 'z') g.rotateX(PI / 2); if (ax === 'x') g.rotateZ(PI / 2); return this.add(g, mt, x, y, z); }
  ring(R, r, mt, x, y, z, rx, ry, rz) { return this.add(new T.TorusGeometry(R, r, 10, 44), mt, x, y, z, rx, ry, rz); }
  ball(r, mt, x, y, z, n = 18) { return this.add(new T.SphereGeometry(r, n, n * .7 | 0), mt, x, y, z); }
  plane(w, h, mt, x, y, z, front) { return this.add(new T.PlaneGeometry(w, h), mt, x, y, z, 0, front ? PI : 0); }
  tube(pts, r, mt) { return this.add(new T.TubeGeometry(new T.CatmullRomCurve3(pts.map(p => new T.Vector3(...p))), 24, r, 7), mt); }
  kid(o, x = 0, y = 0, z = 0) { o.position.set(x, y, z); this.kids.push(o); return this; }
  build() {
    const G = new T.Group();
    for (const [mt, l] of this.m) {
      const n = l.reduce((a, g) => a + g.attributes.position.count, 0), out = new T.BufferGeometry();
      for (const [k, s] of [['position', 3], ['normal', 3], ['uv', 2]]) { const A = new Float32Array(n * s); let o = 0; for (const g of l) { A.set(g.attributes[k].array, o); o += g.attributes[k].array.length; } out.setAttribute(k, new T.BufferAttribute(A, s)); }
      l.forEach(g => g.dispose());
      const me = new T.Mesh(out, mt); me.castShadow = !mt.transparent; me.receiveShadow = !mt.transparent; G.add(me);
    }
    this.kids.forEach(k => G.add(k)); return G;
  }
}
const bag = () => new Bag();

// Open tray: walls plus a front plate that can have holes cut in it. Front plate sits at z=-d/2.
function shell(o, d, wall, mt, holes = [], plateMat) {
  const b = bag(), w = outline(o); w.holes.push(outline(o, wall, new T.Path())); b.ext(w, d, mt, 0, 0, 0, Math.min(.035, wall * .3));
  const p = outline(o, wall * .5); holes.forEach(h => p.holes.push(h)); b.ext(p, .05, plateMat || mt, 0, 0, -d / 2 + .03, 0); return b;
}
const lidPlate = (o, d, mt, holes = [], z = 0) => { const p = outline(o); holes.forEach(h => p.holes.push(h)); return bag().ext(p, d, mt, 0, 0, z, d * .35); };

// ---- electronics
function traces(col, seed) {
  return texMat('pcb' + col + seed, 256, 256, (g, w) => {
    const r = rng(seed * 99 + 7), light = parseInt(col.slice(1, 3), 16) > 150;
    g.fillStyle = col; g.fillRect(0, 0, w, w); g.lineWidth = 2; g.strokeStyle = light ? 'rgba(30,120,140,.35)' : 'rgba(255,255,255,.16)';
    for (let i = 0; i < 46; i++) { let x = r() * w, y = r() * w; g.beginPath(); g.moveTo(x, y); for (let j = 0; j < 3; j++) { const l = r() * 60; if (r() < .5) x += r() < .5 ? l : -l; else y += r() < .5 ? l : -l; g.lineTo(x, y); const q = 9 * (r() < .5 ? 1 : -1); x += q; y += q; g.lineTo(x, y); } g.stroke(); g.fillStyle = '#d8b25a'; g.beginPath(); g.arc(x, y, 3, 0, 7); g.fill(); }
    g.fillStyle = light ? '#456' : 'rgba(255,255,255,.65)'; g.font = F(11); for (let i = 0; i < 14; i++) g.fillText('RCUQL'[i % 5] + (r() * 90 | 0), r() * 230, r() * 250);
  }, {roughness: .42});
}
// circuit board with scattered components; keep=[[x,y,halfW,halfH]] stays clear
function pcb(w, h, e, seed, keep = [], dens = 1) {
  const b = bag(), r = rng(seed * 31 + e * 7), E = ERAS[e];
  b.rbox(w, h, .05, .05, mat(E.pcb, 0, .5), 0, 0, 0, .008); b.plane(w - .04, h - .04, traces(E.pcb, seed % 3), 0, 0, .027); b.plane(w - .04, h - .04, traces(E.pcb, 1), 0, 0, -.027, 1);
  const free = (x, y, a, c) => Math.abs(x) + a < w / 2 - .03 && Math.abs(y) + c < h / 2 - .03 && keep.every(k => Math.abs(x - k[0]) > a + k[2] || Math.abs(y - k[1]) > c + k[3]);
  const used = keep.slice(), put = (a, c, f) => { for (let t = 0; t < 12; t++) { const x = (r() - .5) * w, y = (r() - .5) * h; if (free(x, y, a, c) && used.every(k => Math.abs(x - k[0]) > a + k[2] + .015 || Math.abs(y - k[1]) > c + k[3] + .015)) { used.push([x, y, a, c]); f(x, y); return; } } };
  const A = Math.min(1.6, Math.sqrt(w * h)), n = k => Math.round(k * w * h * dens / Math.max(.35, A * A * .55));
  const U = A * .11;
  for (let i = 0; i < Math.min(9, 2 + n(3)); i++) { const a = U * (.55 + r() * .8), c = U * (.5 + r() * .5); put(a + .03, c + .03, (x, y) => {
    b.rbox(a * 2, c * 2, .05, .012, i % 4 === 3 ? steel : e > 6 && i % 3 === 1 ? glow(E.glow, .9) : ic, x, y, .05, .008);
    const p = Math.max(3, a * 2 / .05 | 0); for (let j = 0; j < p; j++) for (const s of [-1, 1]) b.box(.018, .03, .012, solderM, x - a + (j + .5) * a * 2 / p, y + s * (c + .012), .032);
    b.cyl(.012, .004, white, x - a * .75, y + c * .6, .077, 'z', 8); }); }
  for (let i = 0; i < Math.min(12, n(4)); i++) put(.045, .045, (x, y) => { if (e < 4) b.cyl(.036, .1, mat(r() < .5 ? '#2a3f8f' : '#222', .2, .4), x, y, .075, 'z', 14).cyl(.03, .004, steel, x, y, .127, 'z', 14); else b.box(.07, .06, .05, i % 2 ? mat('#6d6f75', .6, .4) : mat('#c8a86a', .2, .5), x, y, .05); });
  for (let i = 0; i < Math.min(44, n(16)); i++) put(.025, .015, (x, y) => { b.box(.026, .022, .018, i % 3 ? mat('#b49a76', 0, .6) : ic, x, y, .034).box(.01, .022, .019, solderM, x - .017, y, .034).box(.01, .022, .019, solderM, x + .017, y, .034); });
  for (const sx of [-1, 1]) for (const sy of [-1, 1]) b.ring(.035, .01, gold, sx * (w / 2 - .065), sy * (h / 2 - .065), .028);
  return b;
}
function socket(b, x, y, s) { b.rbox(s * 1.16, s * 1.16, .03, .02, mat('#3a3d42', .3, .5), x, y, .04, .006); const n = 7; for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) b.box(s * .06, s * .06, .01, gold, x + (i / (n - 1) - .5) * s * .85, y + (j / (n - 1) - .5) * s * .85, .058); return b; }
function cpu(s, e, g = 0) {
  const b = bag(), E = ERAS[e], lid = [steel, mat('#aab4bf', 1, .2), gold, mat('#e46fb0', 1, .2)][g];
  b.rbox(s, s, .04, .02, mat(E.pcb, 0, .5), 0, 0, 0, .006); b.box(.05, .05, .005, gold, -s * .42, s * .42, .022);
  if (e < 6) { b.rbox(s * .76, s * .76, .05, .03, lid, 0, 0, .04, .012); b.plane(s * .62, s * .4, label(['', '16', '32', 'SoC', 'A64', '3nm'][e], 'MK' + e + ' G' + g, g > 1 ? '#caa040' : '#b9bfc6', '#23262b', 128, 80), 0, 0, .067); for (let i = 0; i < 6; i++) b.box(.04, .025, .02, mat('#b49a76', 0, .6), -s * .36 + i * s * .144, -s * .44, .03); }
  else if (e === 6) { b.rbox(s * .8, s * .8, .06, .06, white, 0, 0, .045, .015); for (let i = 0; i < 3; i++) b.ring(s * (.12 + i * .09), .01, glow(E.glow, 2), 0, 0, .078); b.cyl(s * .05, .02, glow(E.glow, 3), 0, 0, .078); }
  else if (e === 7) { b.cyl(s * .4, .04, gold, 0, 0, .04); b.add(new T.OctahedronGeometry(s * .22), glow(E.glow, 1.7), 0, 0, .15); for (let i = 0; i < 3; i++) b.ring(s * (.36 - i * .05), .012, gold, 0, 0, .08 + i * .05); }
  else { b.cyl(s * .42, .04, gold, 0, 0, .04); b.ball(s * .22, glow(E.glow, 1.6), 0, 0, .15); for (let i = 0; i < 3; i++) b.ring(s * .33, .011, gold, 0, 0, .15, i * 1.05, i * .7); }
  return b;
}
function cell(w, h, d, e, g = 0) {
  const b = bag(), E = ERAS[e], cap = [900, 1200, 1450, 3000, 5200, 9000, '1 GW', 'ANTI'][e - 1] + (e < 7 ? ' mAh' : '');
  const tl = Math.min(w * .86, h * .8);
  const lab = (bg, fg) => b.plane(tl, tl * .5, label(cap, ERAS[e].cell, bg, fg), 0, 0, d / 2 + .004);
  if (e < 3) { b.rbox(w, h, d, .05, mat(e === 1 ? '#2b2d33' : '#3266b4', 0, .5), 0, 0, 0, .025); lab(e === 1 ? '#e9c53a' : '#f3f5f7', '#1c1d22'); for (let i = 0; i < 3; i++) b.box(.05, .02, .03, gold, -w * .2 + i * .1, h / 2, 0); }
  else if (e < 6) { b.rbox(w, h, d, .06, mat(e === 4 ? '#d9dcdf' : '#1f2125', .3, .5), 0, 0, 0, .03); lab(e === 4 ? '#d9dcdf' : '#1f2125', e === 4 ? '#333' : '#dfe3e8'); b.box(w * .5, .05, .02, mat('#d99b2c', 0, .5), 0, h / 2 - .02, d / 2 + .002); }
  else if (e === 6) { b.rbox(w, h, d, .08, white, 0, 0, 0, .03); const n = 5; for (let i = 0; i < n; i++) b.rbox(w * .7, h * .05, .02, h * .02, glow(E.glow, 1.4), 0, (i - 2) * h * .13, d / 2, .004); }
  else { const v = h > w, L = Math.max(w, h), R = Math.min(w, h); b.rbox(w, h, d * .4, .08, dark, 0, 0, -d * .3, .02); const c = e === 7 ? '#8fb6ff' : E.glow, rr2 = Math.min(d * .42, R * .3);
    for (const s of [-1, 1]) { const o = s * R * .23; b.cyl(rr2 * .55, L * .7, glow(c, 1.7), v ? o : 0, v ? 0 : o, d * .1, v ? 'y' : 'x', 14); b.cyl(rr2, L * .74, glass(c, .22), v ? o : 0, v ? 0 : o, d * .1, v ? 'y' : 'x', 16); for (let i = 0; i < 4; i++) { const u = (i / 3 - .5) * L * .72; b.ring(rr2, .014, gold, v ? o : u, v ? u : o, d * .1, v ? PI / 2 : 0, v ? 0 : PI / 2); } } }
  return b;
}
function lens(b, r, d, x, y, z, e, dir = 1) { // dir 1 looks toward +Z
  b.cyl(r, d, e > 6 ? gold : steel, x, y, z, 'z', 32).cyl(r * .84, d * 1.04, dark, x, y, z, 'z', 32);
  const q = z + dir * d * .53; b.ring(r * .6, r * .05, mat('#444a55', .8, .3), x, y, q); b.cyl(r * .52, .012, mat('#0b1030', .7, .05), x, y, q, 'z', 28); b.cyl(r * .3, .016, mat('#3b2a86', .8, .08), x, y, q, 'z', 24); b.cyl(r * .12, .02, e > 5 ? glow(ERAS[e].glow, 2) : mat('#9fb8ff', .5, .1), x + r * .12, y + r * .14, q, 'z', 12); return b;
}
function speaker(w, h, e) { const b = bag().rbox(w, h, .1, .03, mat('#2b2e33', .3, .5), 0, 0, 0, .012); const n = Math.max(3, w / .07 | 0); for (let i = 0; i < n; i++) b.rbox(.03, h * .55, .012, .012, e > 5 ? glow(ERAS[e].glow, .8) : steel, (i - (n - 1) / 2) * w * .84 / n, 0, .052, .003); return b; }
function fan(r, e, d = .14, col) {
  const g = new T.Group(), f = bag(), c = col ? glow(col, 1.3) : mat(e < 3 ? '#2d2f33' : '#1d1f24', .1, .5);
  const n = e > 3 ? 9 : 7; for (let i = 0; i < n; i++) { const a = i / n * PI * 2; const s = new T.Shape(); s.moveTo(.05, -.03); s.quadraticCurveTo(r * .5, -r * .24, r * .88, -r * .1); s.lineTo(r * .84, r * .22); s.quadraticCurveTo(r * .4, r * .16, .05, .05); const ge = new T.ExtrudeGeometry(s, {depth: .012, bevelEnabled: false, curveSegments: 4}); ge.rotateX(.45); ge.rotateZ(a); f.add(ge, c); }
  f.cyl(r * .27, d * .9, col ? dark : c, 0, 0, 0).cyl(r * .2, d * .94, label('FAN', '12V', '#e8eaec', '#222', 64, 64), 0, 0, 0); const rot = f.build(); g.add(rot);
  const s = rr(r * 2.1, r * 2.1, r * .25); s.holes.push(ngon(r * .95, 36, 0, new T.Path())); g.add(bag().ext(s, d, mat('#26282d', .1, .6), 0, 0, 0, .01).build()); g.userData.spin = rot; return g;
}
function sink(w, h, d, e, n = 14) { const b = bag().box(w, h, .06, copper, 0, 0, -d / 2 + .03), m = e < 3 ? mat('#aeb4bb', .9, .35) : e === 3 ? mat('#23262b', .7, .4) : e > 6 ? gold : steel; for (let i = 0; i < n; i++) b.box(w / n * .4, h, d - .06, m, (i - (n - 1) / 2) * w / n, 0, .03); if (e > 2 && e < 7) for (const s of [-1, 1]) b.cyl(.035, w * 1.04, copper, 0, s * h * .28, d * .2, 'x', 12); return b; }
function ram(h, e, d = .3) { const b = bag().box(.045, h, d, mat(ERAS[e].pcb, 0, .5), 0, 0, 0); for (let i = 0; i < 6; i++) b.box(.075, h * .11, d * .5, ic, 0, (i - 2.5) * h * .155, 0); b.box(.05, h * .94, .035, gold, 0, 0, -d / 2 + .01); if (e > 3) b.box(.09, h, d * .3, e > 4 ? glow(ERAS[e].glow, 1.2) : mat('#c43d4e', .6, .3), 0, 0, d * .42); return b; }
function driveBox(e, w, h, d) { const b = bag(); if (e < 3) { b.box(w, h, d, steel, 0, 0, 0).plane(w * .8, h * .6, label('HDD ' + [0, '540 MB', '20 GB'][e], '5400 RPM', '#f3f3ee', '#222'), 0, 0, d / 2 + .003); b.cyl(h * .1, .01, dark, w * .36, h * .3, d / 2); } else if (e < 6) { b.rbox(w, h, d * .5, .03, e === 5 ? dark : mat('#30343a', .7, .4), 0, 0, 0, .01).plane(w * .8, h * .55, label(['500 GB', '1 TB', '4 TB'][e - 3], e === 3 ? 'SATA' : 'SSD', '#c43d4e', '#fff'), 0, 0, d * .25 + .003); } else { b.rbox(w, h, d * .5, .05, glass(ERAS[e].glow, .35), 0, 0, 0, .01); for (let i = 0; i < 5; i++) b.box(w * .1, h * .7, d * .3, glow(ERAS[e].glow, 1), (i - 2) * w * .17, 0, 0); } return b; }
function discDrive(r, e) { const b = bag().rbox(r * 2.1, r * 2.1, .12, .08, mat('#54585f', .7, .4), 0, 0, 0, .015); b.cyl(r * .94, .02, dark, 0, 0, .06, 'z', 40).cyl(r * .2, .08, steel, 0, 0, .08).box(r * .16, r * .5, .05, copper, r * .45, -r * .1, .08); const d = bag().cyl(r * .88, .012, mat('#cfd6ff', 1, .12), 0, 0, 0, 'z', 48).cyl(r * .3, .014, mat('#f0f2f5', .3, .3), 0, 0, 0, 'z', 24).build(); b.kid(d, 0, 0, .085); return b; }
function cableGeo(a, b, r = .028, lift = .28) { const A = new T.Vector3(...a), B = new T.Vector3(...b), l = Math.min(lift, A.distanceTo(B) * .4 + .04), p = A.clone().lerp(B, .25), q = A.clone().lerp(B, .75); p.z += l; q.z += l; return new T.TubeGeometry(new T.CatmullRomCurve3([A, p, q, B]), 18, r, 7); }

// ---- screens
function rrc(g, x, y, w, h, r) { g.beginPath(); g.moveTo(x + r, y); g.arcTo(x + w, y, x + w, y + h, r); g.arcTo(x + w, y + h, x, y + h, r); g.arcTo(x, y + h, x, y, r); g.arcTo(x, y, x + w, y, r); g.closePath(); g.fill(); }
const PAL = [0, ['#a9c47c', '#24331a'], ['#dff1ff', '#1c5fb0'], ['#0c1420', '#4f9bff'], ['#3a1d6e', '#ff7d6b'], ['#0d1b2a', '#ff8a3d'], ['#eafcff', '#0aa7b5'], ['#071433', '#8fb6ff'], ['#17061c', '#ff5fa8']];
let curWall = 0;
function drawOS(g, w, h, e, kind) {
  const [bg, fg] = curWall ? WALLS[curWall].slice(1) : PAL[e], r = rng(e * 13 + kind.length), S = Math.min(w, h), gr = g.createLinearGradient(0, 0, w, h);
  gr.addColorStop(0, bg); gr.addColorStop(1, e === 1 ? bg : curWall ? fg : e === 2 ? '#8cc7f2' : e === 6 ? '#b9e9f2' : fg + '77'); g.fillStyle = gr; g.fillRect(0, 0, w, h); g.fillStyle = fg; g.textAlign = 'center';
  const cols = ['#ff6a4d', '#ffc23d', '#39c07a', '#3f8cff', '#a765ff', '#ff6fb0', '#23c6d6', '#f2f4f7'];
  if (kind === 'game') {
    if (e < 3) { g.fillStyle = e === 1 ? '#9bbbf0' : '#7fd0ff'; g.fillRect(0, 0, w, h); g.fillStyle = '#4f9a3c'; g.fillRect(0, h * .78, w, h); g.fillStyle = '#8a5a2b'; for (let i = 0; i < 9; i++) g.fillRect(i * w / 9 + 2, h * .85, w / 9 - 4, h * .15); g.fillStyle = '#c98a3a'; g.fillRect(w * .5, h * .45, w * .24, h * .07); g.fillStyle = '#e2402f'; g.fillRect(w * .22, h * .62, S * .1, S * .16); g.fillStyle = '#ffdb4d'; for (let i = 0; i < 3; i++) { g.beginPath(); g.arc(w * (.54 + i * .08), h * .38, S * .03, 0, 7); g.fill(); } }
    else { const k = g.createLinearGradient(0, 0, 0, h); k.addColorStop(0, e > 6 ? '#1a0b3d' : '#254a86'); k.addColorStop(.6, e > 5 ? fg : '#ff9d5c'); k.addColorStop(.61, '#12202c'); k.addColorStop(1, '#0a1016'); g.fillStyle = k; g.fillRect(0, 0, w, h); g.fillStyle = '#fff3c4'; g.beginPath(); g.arc(w * .68, h * .42, S * .12, 0, 7); g.fill(); g.fillStyle = '#162a3b'; for (let i = 0; i < 6; i++) { g.beginPath(); g.moveTo(w * (i * .2 - .15), h * .62); g.lineTo(w * (i * .2), h * (.3 + r() * .2)); g.lineTo(w * (i * .2 + .17), h * .62); g.fill(); } g.strokeStyle = fg; g.lineWidth = 2; for (let i = -6; i < 7; i++) { g.beginPath(); g.moveTo(w / 2 + i * w * .04, h * .62); g.lineTo(w / 2 + i * w * .3, h); g.stroke(); } g.fillStyle = '#e2402f'; g.beginPath(); g.moveTo(w * .44, h * .9); g.lineTo(w * .5, h * .72); g.lineTo(w * .56, h * .9); g.fill(); }
    g.fillStyle = '#fff'; g.font = F(S * .08, 700); g.textAlign = 'left'; g.fillText('LV ' + e, w * .04, h * .12); return;
  }
  if (kind === 'watch') { g.strokeStyle = fg; g.lineWidth = S * .04; g.lineCap = 'round'; for (let i = 0; i < 3; i++) { g.strokeStyle = cols[i + 1]; g.beginPath(); g.arc(w / 2, h / 2, S * (.44 - i * .06), -1.57, .6 + i * 1.1); g.stroke(); } g.fillStyle = e === 6 ? '#123' : '#fff'; g.font = F(S * .2, 700); g.fillText('10:09', w / 2, h * .56); return; }
  if (kind === 'desk') {
    if (e === 1) { g.fillStyle = '#0a7d80'; g.fillRect(0, 0, w, h); }
    const W = (x, y, a, b, c) => { g.fillStyle = e < 3 ? '#c9ccd2' : e === 6 ? '#ffffffdd' : '#141a24dd'; rrc(g, x, y, a, b, e < 3 ? 2 : S * .025); g.fillStyle = c; rrc(g, x + 3, y + 3, a - 6, S * .07, e < 3 ? 1 : S * .018); g.fillStyle = e < 3 || e === 6 ? '#333' : '#dfe6ee'; for (let i = 0; i < 6; i++) g.fillRect(x + a * .07, y + S * .13 + i * S * .055, a * (.3 + r() * .5), S * .018); };
    W(w * .08, h * .1, w * .5, h * .56, cols[(e + 2) % 7]); W(w * .42, h * .3, w * .5, h * .5, cols[e % 7]);
    g.fillStyle = e < 3 ? '#c9ccd2' : '#0008'; if (e < 4) g.fillRect(0, h * .91, w, h * .09); else rrc(g, w * .24, h * .88, w * .52, h * .09, S * .03); for (let i = 0; i < 7; i++) { g.fillStyle = cols[i]; rrc(g, w * (.27 + i * .067), h * .9, S * .06, S * .06, S * .014); } return;
  }
  if (kind === 'music') { g.fillStyle = cols[e]; rrc(g, w * .18, h * .12, w * .64, Math.min(w * .64, h * .5), S * .04); g.fillStyle = '#fff'; g.beginPath(); g.arc(w / 2, h * .12 + Math.min(w * .32, h * .25), S * .14, 0, 7); g.fill(); g.fillStyle = e === 2 || e === 6 ? '#234' : '#fff'; g.font = F(S * .1, 700); g.fillText('Bench Beats', w / 2, h * .78); for (let i = 0; i < 24; i++) { const q = h * .09 * (.2 + r()); g.fillRect(w * (.12 + i * .032), h * .92 - q, w * .02, q); } return; }
  if (kind === 'cam') { const k = g.createLinearGradient(0, 0, 0, h); k.addColorStop(0, '#6fb7e8'); k.addColorStop(.6, '#fbd9a0'); k.addColorStop(.62, '#3c7a4a'); k.addColorStop(1, '#1d4a2b'); g.fillStyle = k; g.fillRect(0, 0, w, h); g.fillStyle = '#2c5b78'; g.beginPath(); g.moveTo(w * .1, h * .62); g.lineTo(w * .4, h * .25); g.lineTo(w * .7, h * .62); g.fill(); g.strokeStyle = '#fff'; g.lineWidth = 3; g.strokeRect(w * .35, h * .3, w * .3, h * .35); g.fillStyle = '#e2402f'; g.beginPath(); g.arc(w * .08, h * .12, S * .035, 0, 7); g.fill(); return; }
  if (e === 1) { g.font = F(S * .2, 700); g.fillText('12:45', w / 2, h * .45); g.font = F(S * .1); g.fillText('READY', w / 2, h * .66); for (let i = 0; i < 5; i++) { g.fillRect(w * .07 + i * S * .05, h * .16 - i * S * .016, S * .032, S * .03 + i * S * .016); g.fillRect(w * .74 + i * S * .04, h * .1, S * .03, S * .08); } g.fillText('Menu', w * .2, h * .92); g.fillText('Names', w * .76, h * .92); return; }
  g.font = F(S * .17, e > 3 ? 300 : 600); g.fillStyle = e === 2 || e === 6 ? '#12384a' : '#fff'; g.fillText('9:41', w / 2, h * .16);
  const nx = w > h ? 7 : 4, ny = Math.max(2, Math.round(nx * h / w * .62)), s = w / (nx + .8) * .72;
  if (e >= 7) { g.strokeStyle = fg; g.lineWidth = 2; for (let i = 0; i < 9; i++) { g.beginPath(); g.ellipse(w / 2, h * .52, S * .38, S * (.04 + i * .04), i * .35, 0, 7); g.stroke(); } g.fillStyle = '#fff'; g.beginPath(); g.arc(w / 2, h * .52, S * .07, 0, 7); g.fill(); }
  else for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) { const x = w * .5 + (i - (nx - 1) / 2) * s * 1.34 - s / 2, y = h * .24 + j * s * 1.36; if (y + s > h * .8) continue; g.fillStyle = cols[(i + j * 3 + e) % 8]; rrc(g, x, y, s, s, s * (e === 2 ? .06 : e === 3 ? .2 : e === 6 ? .5 : .3)); if (e === 3) { g.fillStyle = '#ffffff44'; rrc(g, x, y, s, s * .45, s * .18); } g.fillStyle = '#fffd'; g.beginPath(); g.arc(x + s / 2, y + s / 2, s * .2, 0, 7); g.fill(); }
  if (e < 7) { g.fillStyle = '#fff5'; rrc(g, w * .06, h * .85, w * .88, h * .11, S * .05); for (let i = 0; i < 4; i++) { g.fillStyle = cols[i + 1]; rrc(g, w * (.13 + i * .21), h * .87, Math.min(s, h * .07), Math.min(s, h * .07), s * .2); } }
}
// Lit screen. Material is per-device so it can be switched on.
function screen(w, h, e, kind, rad = .03) {
  const k = 640 / Math.max(w, h), cw = Math.max(32, w * k | 0), ch = Math.max(32, h * k | 0);
  const m = new T.MeshStandardMaterial({color: '#050608', roughness: .12, metalness: .2, emissive: '#fff', emissiveIntensity: 0, emissiveMap: canvasTex(['os', e, kind, cw, ch, curWall].join(), cw, ch, (g, a, b) => drawOS(g, a, b, e, kind)), transparent: e === 7, opacity: e === 7 ? .8 : 1, side: 2});
  const ge = new T.ShapeGeometry(rr(w, h, rad), 8), P = ge.attributes.position, uv = ge.attributes.uv; for (let i = 0; i < P.count; i++) uv.setXY(i, P.getX(i) / w + .5, P.getY(i) / h + .5);
  const me = new T.Mesh(ge, m); me.userData.screen = m; return me;
}

// ---- back art: pattern and logo printed on the outside
const lum = c => { const n = parseInt(c.slice(1), 16); return ((n >> 16) * .3 + (n >> 8 & 255) * .59 + (n & 255) * .11) / 255; };
function patMat(p, col) {
  return texMat('pat' + p + col, 384, 384, (g, w) => {
    const r = rng(p * 17); g.clearRect(0, 0, w, w); g.fillStyle = g.strokeStyle = col; g.lineWidth = 6;
    if (p === 1) for (let i = -8; i < 14; i++) { g.beginPath(); g.moveTo(i * 36, 0); g.lineTo(i * 36 + 18, 0); g.lineTo(i * 36 + 210, w); g.lineTo(i * 36 + 192, w); g.fill(); }
    if (p === 2) for (let i = 0; i < 24; i++) for (let j = 0; j < 24; j++) { g.globalAlpha = (i + j) % 2 ? .55 : .15; g.fillRect(i * 16, j * 16, 15, 7); g.globalAlpha = (i + j) % 2 ? .15 : .4; g.fillRect(i * 16, j * 16 + 8, 15, 7); }
    if (p === 3) for (let i = 0; i < 10; i++) for (let j = 0; j < 10; j++) { g.beginPath(); g.arc(i * 40 + (j % 2) * 20, j * 40 + 10, 9, 0, 7); g.fill(); }
    if (p === 4) for (let i = 0; i < 46; i++) { g.globalAlpha = .25 + r() * .6; g.beginPath(); g.ellipse(r() * w, r() * w, 20 + r() * 46, 12 + r() * 22, r() * 3, 0, 7); g.fill(); }
    if (p === 5) for (let j = 0; j < 14; j++) { g.beginPath(); for (let x = 0; x <= w; x += 8) g.lineTo(x, j * 30 + Math.sin(x / 34 + j * .5) * 12); g.stroke(); }
    if (p === 6) for (let i = 0; i < 8; i++) for (let j = 0; j < 8; j++) if ((i + j) % 2) g.fillRect(i * 48, j * 48, 48, 48);
    if (p === 7) for (let i = 0; i < 34; i++) { let x = (r() * 24 | 0) * 16, y = (r() * 24 | 0) * 16; g.lineWidth = 4; g.beginPath(); g.moveTo(x, y); for (let k = 0; k < 3; k++) { if (k % 2) x += (r() * 6 - 3 | 0) * 20; else y += (r() * 6 - 3 | 0) * 20; g.lineTo(x, y); } g.stroke(); g.beginPath(); g.arc(x, y, 7, 0, 7); g.fill(); }
    if (p === 8) for (let i = 0; i < 16; i++) { g.globalAlpha = .2 + r() * .6; g.lineWidth = 1 + r() * 7; let x = r() * w, y = -10; g.beginPath(); g.moveTo(x, y); while (y < w) { x += (r() - .4) * 60; y += r() * 50; g.lineTo(x, y); } g.stroke(); }
    if (p === 9) for (let i = 0; i < 42; i++) star(g, r() * w, r() * w, 6 + r() * 16);
    if (p === 10) { g.beginPath(); g.moveTo(0, w * .62); g.lineTo(w, w * .38); g.lineTo(w, w); g.lineTo(0, w); g.fill(); }
    if (p === 11) { g.beginPath(); g.moveTo(0, w); for (let i = 0; i < 9; i++) { g.quadraticCurveTo(i * 43 + 4, w * .6, i * 43 + 30, w * (.25 + r() * .3)); g.quadraticCurveTo(i * 43 + 26, w * .7, i * 43 + 43, w * .78); } g.lineTo(w, w); g.fill(); }
  }, {transparent: true, roughness: .4, polygonOffset: true, polygonOffsetFactor: -1});
}
function star(g, x, y, r) { g.beginPath(); for (let i = 0; i < 10; i++) { const a = i * PI / 5 - PI / 2, q = i % 2 ? r * .42 : r; g.lineTo(x + Math.cos(a) * q, y + Math.sin(a) * q); } g.closePath(); g.fill(); }
function emblem(g, k, x, y, r) { // simple bold marks
  g.save(); g.translate(x, y); g.lineWidth = r * .24; g.beginPath(); const P = (...a) => { for (let i = 0; i < a.length; i += 2) g.lineTo(a[i] * r, a[i + 1] * r); g.closePath(); g.fill(); };
  if (k === 1) P(.2, -1, -.6, .15, -.05, .15, -.2, 1, .6, -.2, .08, -.2); if (k === 2) { g.arc(0, 0, r * .78, 0, 7); g.stroke(); } if (k === 3) star(g, 0, 0, r);
  if (k === 4) { g.ellipse(0, r * .35, r * .68, r * .62, 0, 0, 7); g.fill(); g.beginPath(); g.ellipse(0, -r * .25, r * .38, r * .5, 0, 0, 7); g.fill(); g.beginPath(); g.ellipse(r * .3, -r * .88, r * .28, r * .12, -.6, 0, 7); g.fill(); }
  if (k === 5) P(-.9, .7, -.95, -.5, -.42, .05, 0, -.8, .42, .05, .95, -.5, .9, .7); if (k === 6) P(0, -.95, .75, -.1, 0, .95, -.75, -.1);
  if (k === 7) { P(-.8, -.95, -.25, -.5, .25, -.5, .8, -.95, .85, .3, .35, .85, -.35, .85, -.85, .3); } if (k === 8) P(0, -1, .38, -.4, .38, .3, .75, .8, .25, .62, 0, 1, -.25, .62, -.75, .8, -.38, .3, -.38, -.4);
  if (k === 9) { g.moveTo(0, r * .9); g.bezierCurveTo(-r * 1.5, -r * .2, -r * .6, -r * 1.2, 0, -r * .4); g.bezierCurveTo(r * .6, -r * 1.2, r * 1.5, -r * .2, 0, r * .9); g.fill(); }
  if (k === 10) { g.ellipse(0, 0, r, r * .58, 0, 0, 7); g.stroke(); g.beginPath(); g.arc(0, 0, r * .32, 0, 7); g.fill(); } g.restore();
}
// Set D.logoAt = [x, y, width, lift] before the back is made to put the logo on a clear spot (nothing in front of it).
function backArt(D, b, o, z, dir = 1, oy = 0) { // o outline
  const k = D.opt, w = o.R ? o.R * 2 : o.w, h = o.R ? o.R * 2 : o.h, base = k.color || D.E.body, auto = lum(base) > .55 ? '#23262c' : '#f1f3f5';
  if (k.pat) { const g = new T.ShapeGeometry(outline(o, .05), 7), P = g.attributes.position, uv = g.attributes.uv, M = Math.max(w, h); for (let i = 0; i < P.count; i++) uv.setXY(i, P.getX(i) / M + .5, P.getY(i) / M + .5); b.add(g, patMat(k.pat, k.patc || auto), 0, oy, z, 0, dir < 0 ? PI : 0); }
  if (k.logo || k.emb) { const s = Math.min(w, h) * .62, c = k.logoc || auto, m = texMat(['logo', k.logo, k.emb, c].join('|'), 384, 256, g => { g.fillStyle = g.strokeStyle = c; if (k.emb) emblem(g, k.emb, 192, k.logo ? 88 : 128, k.logo ? 66 : 96); if (k.logo) { g.font = F(k.emb ? 58 : 84, 700); g.textAlign = 'center'; g.fillText(k.logo, 192, k.emb ? 224 : 156, 368); } }, {transparent: true, metalness: .3, roughness: .3, polygonOffset: true, polygonOffsetFactor: -3}); const at = D.logoAt || [0, o.R ? 0 : -h * .06, s]; b.plane(at[2], at[2] * .667, m, at[0], oy + at[1], z + dir * (at[3] || .006), dir < 0); }
  return b;
}
