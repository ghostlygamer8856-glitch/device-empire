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
// Points of an outline inset by g: {w,h,r} | {R,n,rot} | g => [[x,y]...]. Same point count for every g, counter-clockwise.
function ringPts(o, g = 0) {
  if (typeof o === 'function') return o(g); const p = [];
  if (o.R) { const n = o.n || 48; for (let i = 0; i < n; i++) { const a = (o.rot || 0) + i / n * PI * 2; p.push([Math.cos(a) * (o.R - g), Math.sin(a) * (o.R - g)]); } return p; }
  const w = o.w / 2 - g, h = o.h / 2 - g, r = Math.max(.003, Math.min(o.r - g, w - .001, h - .001)), k = o.k || 8;
  for (let c = 0; c < 4; c++) for (let i = 0; i <= k; i++) { const a = (c + i / k) * PI / 2; p.push([(c % 3 ? -1 : 1) * (w - r) + Math.cos(a) * r, (c < 2 ? 1 : -1) * (h - r) + Math.sin(a) * r]); } return p;
}
// Skin an outline through a side profile [[inset, z], ...] running from the front (-z) to the back. Turns sharper than 34 degrees stay crisp, softer ones are smoothed.
// cap: 1 closes the first ring, 2 the last, 3 both. This is what gives machined, chamfered and pillowed edges.
function skin(b, o, prof, mt, x = 0, y = 0, z = 0, {cap = 3, rx, ry, rz, cr = .6} = {}) {
  prof = prof.filter((q, i) => !i || Math.hypot(q[0] - prof[i - 1][0], q[1] - prof[i - 1][1]) > 1e-4);
  const R = prof.map(q => ringPts(o, q[0])), N = R[0].length, P = [], M = [], U = [], per = [0]; for (let i = 0; i < N; i++) per.push(per[i] + Math.hypot(R[0][(i + 1) % N][0] - R[0][i][0], R[0][(i + 1) % N][1] - R[0][i][1]));
  const nz = (a, c) => { const l = Math.hypot(a, c) || 1; return [a / l, c / l]; }, seg = prof.slice(1).map((q, i) => nz(q[0] - prof[i][0], q[1] - prof[i][1]));
  const tan = R.map(r => { const e = r.map((p, i) => nz(r[(i + 1) % N][0] - p[0], r[(i + 1) % N][1] - p[1])); return i => { const a = e[(i + N - 1) % N], c = e[i % N]; return a[0] * c[0] + a[1] * c[1] > .8 ? [nz(a[0] + c[0], a[1] + c[1])] : [c, a]; }; });
  let run = 0;
  for (let j = 0; j < seg.length; j++) { const s = seg[j], mix = k => { const t = seg[k]; return t && s[0] * t[0] + s[1] * t[1] > Math.cos(cr) ? nz(s[0] + t[0], s[1] + t[1]) : s; }, n0 = mix(j - 1), n1 = mix(j + 1), len = Math.hypot(prof[j + 1][0] - prof[j][0], prof[j + 1][1] - prof[j][1]);
    for (let i = 0; i < N; i++) { const v = (jj, ii, n, end) => { const p = R[jj][ii % N], T_ = tan[jj](ii % N), t = end && T_[1] || T_[0]; P.push(p[0], p[1], prof[jj][1]); M.push(t[1] * n[1], -t[0] * n[1], n[0]); U.push(per[ii], run + (jj > j ? len : 0)); }; v(j, i, n0, 0); v(j, i + 1, n0, 1); v(j + 1, i + 1, n1, 1); v(j, i, n0, 0); v(j + 1, i + 1, n1, 1); v(j + 1, i, n1, 0); } run += len; }
  const end = (r, zz, s) => { const v = r.map(p => new T.Vector2(p[0], p[1])); for (const f of T.ShapeUtils.triangulateShape(v, [])) for (const i of s > 0 ? f : [f[2], f[1], f[0]]) { P.push(v[i].x, v[i].y, zz); M.push(0, 0, s); U.push(v[i].x, v[i].y); } };
  if (cap & 1) end(R[0], prof[0][1], -1); if (cap & 2) end(R[R.length - 1], prof[prof.length - 1][1], 1);
  const ge = new T.BufferGeometry(); [['position', P, 3], ['normal', M, 3], ['uv', U, 2]].forEach(([k, a, s]) => ge.setAttribute(k, new T.Float32BufferAttribute(a, s))); return b.add(ge, mt, x, y, z, rx, ry, rz);
}
// plane showing one cell of an n x n picture atlas
function tplane(b, w, h, mt, x, y, z, c, n = 4, rz = 0, front) { const g = new T.PlaneGeometry(w, h), u = g.attributes.uv; for (let i = 0; i < 4; i++) u.setXY(i, (c % n + .02 + u.getX(i) * .96) / n, 1 - ((c / n | 0) + .98 - u.getY(i) * .96) / n); return b.add(g, mt, x, y, z, 0, front ? PI : 0, rz); }
// chip lids, shield cans, connectors: one shared picture for every board
const chipTops = () => texMat('chipTops', 512, 512, (g) => {
  const r = rng(41), q = 128; g.fillStyle = '#1b1c1f'; g.fillRect(0, 0, 512, 512); g.textAlign = 'left';
  const T1 = ['MX2210', 'PM8871', 'QN5530', 'RF7092', 'AU3411', 'WL18X', 'NV04G8', 'SD5520', 'TP6641', 'LX90'];
  for (let i = 0; i < 16; i++) { const x = i % 4 * q, y = (i >> 2) * q; g.save(); g.translate(x, y); g.beginPath(); g.rect(0, 0, q, q); g.clip();
    if (i >= 4 && i < 7) { const k = g.createLinearGradient(0, 0, q, q); k.addColorStop(0, '#c9cdd2'); k.addColorStop(.5, '#b0b5bb'); k.addColorStop(1, '#c4c8cd'); g.fillStyle = k; g.fillRect(0, 0, q, q); g.strokeStyle = '#8b9097'; g.lineWidth = 3; g.strokeRect(5, 5, 118, 118); if (i === 4) { g.fillStyle = '#5b6067'; for (let a = 0; a < 6; a++) for (let c = 0; c < 6; c++) { g.beginPath(); g.arc(22 + a * 17, 22 + c * 17, 3.4, 0, 7); g.fill(); } } if (i === 5) { g.fillStyle = '#f1f1ec'; g.fillRect(16, 26, 96, 76); g.fillStyle = '#222'; for (let a = 0; a < 9; a++) for (let c = 0; c < 9; c++) if (r() < .5) g.fillRect(22 + a * 5, 34 + c * 5, 5, 5); g.font = F(15, 700); g.fillText('SN 40', 72, 50); g.fillText('REV C', 72, 70); g.font = F(12); g.fillText('0771', 72, 90); } if (i === 6) { g.strokeStyle = '#9399a0'; g.beginPath(); g.moveTo(5, 45); g.lineTo(60, 45); g.lineTo(60, 123); g.moveTo(60, 80); g.lineTo(123, 80); g.stroke(); } }
    else if (i === 7) { g.fillStyle = '#c9ced4'; g.fillRect(0, 0, q, q); g.strokeStyle = '#8d9299'; g.lineWidth = 5; rrs_(g, 10, 10, 108, 108, 40); g.fillStyle = '#555'; g.font = F(26, 700); g.textAlign = 'center'; g.fillText('26.0', 64, 72); }
    else if (i === 8 || i === 9) { g.fillStyle = '#101113'; g.fillRect(0, 0, q, q); g.fillStyle = '#d9ac4c'; for (let k = 0; k < 14; k++) { g.fillRect(8 + k * 8.2, 8, 4.5, 34); g.fillRect(8 + k * 8.2, 86, 4.5, 34); } g.fillStyle = '#26282c'; g.fillRect(6, 50, 116, 28); }
    else if (i === 10) { g.fillStyle = '#4b4d52'; g.fillRect(0, 0, q, q); g.fillStyle = '#33353a'; g.beginPath(); g.arc(64, 64, 50, 0, 7); g.fill(); g.fillStyle = '#c8cacd'; g.font = F(40, 700); g.textAlign = 'center'; g.fillText('2R2', 64, 78); }
    else { g.fillStyle = ['#1c1d20', '#222327', '#18191b', '#1f2023'][i % 4]; g.fillRect(0, 0, q, q); g.strokeStyle = '#2d2f34'; g.lineWidth = 3; g.strokeRect(3, 3, 122, 122); g.fillStyle = '#a9adb3'; g.beginPath(); g.arc(20, 20, 5, 0, 7); g.fill(); g.font = F(25, 700); g.fillText(T1[i % 10], 16, 62, 100); g.font = F(17); g.fillText('9' + (r() * 900 | 0) + 'KD', 16, 84); g.fillText('SG ' + (r() * 90 | 0), 16, 104); } g.restore(); }
}, {roughness: .5, metalness: .15});
function rrs_(g, x, y, w, h, r) { g.beginPath(); g.moveTo(x + r, y); g.arcTo(x + w, y, x + w, y + h, r); g.arcTo(x + w, y + h, x, y + h, r); g.arcTo(x, y + h, x, y, r); g.arcTo(x, y, x + w, y, r); g.closePath(); g.stroke(); }
// solder mask, copper, vias, pads and silkscreen
function traces(col, seed) {
  return texMat('pcb' + col + seed, 512, 512, (g, w) => {
    const r = rng(seed * 99 + 7), light = lum(col) > .55, hi = light ? 'rgba(40,110,130,.30)' : 'rgba(255,255,255,.13)', lo = light ? 'rgba(20,60,80,.10)' : 'rgba(0,0,0,.22)';
    g.fillStyle = col; g.fillRect(0, 0, w, w); g.fillStyle = lo; for (let i = 0; i < 9; i++) g.fillRect(r() * w, r() * w, 40 + r() * 130, 30 + r() * 100);
    g.lineCap = g.lineJoin = 'round'; g.strokeStyle = hi; const via = (x, y, s = 3.4) => { g.fillStyle = '#d5ab52'; g.beginPath(); g.arc(x, y, s, 0, 7); g.fill(); g.fillStyle = '#15171a'; g.beginPath(); g.arc(x, y, s * .45, 0, 7); g.fill(); };
    for (let i = 0; i < 34; i++) { const n = 1 + (r() * 6 | 0), v = r() < .5, L = [40 + r() * 120, 20 + r() * 50, 30 + r() * 120], sx = r() < .5 ? 1 : -1, sy = r() < .5 ? 1 : -1; let X = r() * w, Y = r() * w; g.lineWidth = n < 2 ? 4 : 2; for (let k = 0; k < n; k++) { let x = X + (v ? 0 : k * 7), y = Y + (v ? k * 7 : 0); g.beginPath(); g.moveTo(x, y); via(x, y, 2.6); if (v) x += L[0] * sx; else y += L[0] * sy; g.lineTo(x, y); x += L[1] * sx; y += L[1] * sy; g.lineTo(x, y); if (v) x += L[2] * sx; else y += L[2] * sy; g.lineTo(x, y); g.stroke(); via(x, y, 2.6); } }
    for (let i = 0; i < 90; i++) via(r() * w, r() * w, 1.8 + r() * 2);
    g.fillStyle = '#c9a24e'; for (let i = 0; i < 26; i++) { const x = r() * w, y = r() * w, n = 2 + (r() * 5 | 0); for (let k = 0; k < n; k++) g.fillRect(x + k * 9, y, 5, 9); }
    g.fillStyle = g.strokeStyle = light ? '#48606c' : 'rgba(240,244,246,.8)'; g.lineWidth = 1.4; g.font = F(13); g.textAlign = 'left'; for (let i = 0; i < 26; i++) { const x = r() * 470, y = 12 + r() * 490; g.fillText('RCUQLJ'[i % 6] + (100 + r() * 800 | 0), x, y); if (i % 3 === 0) g.strokeRect(x, y + 5, 22 + r() * 26, 14); }
    g.font = F(17, 700); g.fillText('MAIN PCB  REV ' + 'ABC'[seed % 3], 40, 300); g.fillText('94V-0', 330, 470);
  }, {roughness: .38, metalness: .1});
}
// flat face with the outline's shape, pictures stretched to fit
function face(b, pts, mt, z, back, w, h) { const g = new T.ShapeGeometry(new T.Shape(pts.map(p => new T.Vector2(p[0], p[1]))), 1), P = g.attributes.position, u = g.attributes.uv; for (let i = 0; i < P.count; i++) u.setXY(i, P.getX(i) / w + .5, P.getY(i) / h + .5); return b.add(g, mt, 0, 0, z, 0, back ? PI : 0); }
// circuit board with components; keep=[[x,y,halfW,halfH]] stays clear; shp = optional outline (g => points) for boards that follow a case
function pcb(w, h, e, seed, keep = [], dens = 1, shp) {
  const b = bag(), r = rng(seed * 31 + e * 7), E = ERAS[e], n1 = Math.min(w, h) * .05;
  // default outline: rounded with small routed notches on the long sides
  const o = shp || (g => { const a = w / 2 - g, c = h / 2 - g, q = Math.min(.05, n1), k = Math.min(.12, h * .08), y0 = h * (.18 + seed % 3 * .06); return [[a - q, -c], [a, -c + q], [a, y0 - k], [a - q * .7, y0 - k + q * .7], [a - q * .7, y0 + k - q * .7], [a, y0 + k], [a, c - q], [a - q, c], [-a + q, c], [-a, c - q], [-a, -y0 + k], [-a + q * .7, -y0 + k - q * .7], [-a + q * .7, -y0 - k + q * .7], [-a, -y0 - k], [-a, -c + q], [-a + q, -c]]; });
  skin(b, o, [[0, -.024], [0, .024]], mat(shp ? '#b9ab72' : E.pcb, 0, .6), 0, 0, 0, {cap: 0}); face(b, ringPts(o, 0), traces(E.pcb, seed % 3), .024, 0, w, h); face(b, ringPts(g => ringPts(o, g).map(p => [-p[0], p[1]]).reverse(), 0), traces(E.pcb, 1), -.024, 1, w, h);
  const ins = (x, y) => { if (!shp) return 1; const P = ringPts(o, .03); let c = 0; for (let i = 0, j = P.length - 1; i < P.length; j = i++) if ((P[i][1] > y) !== (P[j][1] > y) && x < (P[j][0] - P[i][0]) * (y - P[i][1]) / (P[j][1] - P[i][1]) + P[i][0]) c ^= 1; return c; };
  const free = (x, y, a, c) => Math.abs(x) + a < w / 2 - .03 && Math.abs(y) + c < h / 2 - .03 && (!shp || ins(x - a, y - c) && ins(x + a, y - c) && ins(x - a, y + c) && ins(x + a, y + c)) && keep.every(k => Math.abs(x - k[0]) > a + k[2] || Math.abs(y - k[1]) > c + k[3]);
  const used = keep.slice(), put = (a, c, f) => { for (let t = 0; t < 16; t++) { let x = (r() - .5) * w, y = (r() - .5) * h; if (free(x, y, a, c) && used.every(k => Math.abs(x - k[0]) > a + k[2] + .015 || Math.abs(y - k[1]) > c + k[3] + .015)) { used.push([x, y, a, c]); f(x, y); return; } } };
  const A = Math.min(1.6, Math.sqrt(w * h)), n = k => Math.round(k * w * h * dens / Math.max(.35, A * A * .55)), U = A * .11, top = chipTops(), leg = e < 4, can = mat('#b9bec4', .85, .38), tan = mat('#b49a76', 0, .6);
  const chip = (x, y, a, c, t, m, cell) => { b.box(a * 2, c * 2, t, m, x, y, .024 + t / 2); tplane(b, a * 2, c * 2, top, x, y, .0255 + t, cell); };
  if (e > 2 && e < 7) for (let i = 0; i < Math.min(3, 1 + n(.8)); i++) { const a = U * (1 + r() * .7), c = U * (.8 + r() * .6); put(a + .02, c + .02, (x, y) => chip(x, y, a, c, .055, can, 4 + (i + seed) % 3)); } // shield cans
  for (let i = 0; i < Math.min(9, 2 + n(3)); i++) { const a = U * (.5 + r() * .7), c = leg ? U * (.45 + r() * .4) : a * (.7 + r() * .5); put(a + .03, c + .03, (x, y) => {
    if (e > 6 && i % 3 === 1) { b.box(a * 2, c * 2, .04, ic, x, y, .044).box(a * 1.5, c * 1.5, .012, glow(E.glow, .8), x, y, .068); return; } chip(x, y, a, c, .045, ic, [0, 1, 2, 3, 11, 12, 13, 14, 15][(i + seed) % 9]);
    if (leg) { const p = Math.max(3, a * 2 / .055 | 0); for (let j = 0; j < p; j++) for (const s of [-1, 1]) b.box(.02, .034, .014, solderM, x - a + (j + .5) * a * 2 / p, y + s * (c + .014), .033); } else b.box(a * 2 + .02, c * 2 + .02, .006, solderM, x, y, .028); }); }
  for (let i = 0; i < Math.min(4, 1 + n(1)); i++) put(.13, .05, (x, y) => { b.box(.24, .075, .035, dark, x, y, .042); tplane(b, .24, .075, top, x, y, .0605, 8 + i % 2); }); // board connectors
  for (let i = 0; i < Math.min(12, n(4)); i++) put(.045, .045, (x, y) => { if (e < 4 && i % 4 === 3) { b.rbox(.085, .045, .05, .022, steel, x, y, .05, .008); return; } if (e < 4) b.cyl(.036, .1, mat(i % 3 ? '#23262d' : '#2a3f8f', .1, .35), x, y, .075, 'z', 14).cyl(.031, .004, mat('#cfd3d8', .9, .3), x, y, .126, 'z', 14).box(.05, .004, .002, dark, x, y, .129).box(.004, .05, .002, dark, x, y, .129); else { b.box(.078, .07, .045, mat('#55585e', .3, .5), x, y, .047); tplane(b, .076, .068, top, x, y, .0705, 10); } });
  for (let i = 0; i < Math.min(60, n(24)); i++) put(.024, .015, (x, y) => { const v = i % 2; b.box(v ? .022 : .026, v ? .026 : .022, .018, i % 3 ? tan : ic, x, y, .034); for (const s of [-1, 1]) b.box(v ? .022 : .009, v ? .009 : .022, .0195, solderM, x + (v ? 0 : s * .0165), y + (v ? s * .0165 : 0), .034); });
  if (!shp) for (const sx of [-1, 1]) for (const sy of [-1, 1]) b.ring(.036, .009, gold, sx * (w / 2 - .065), sy * (h / 2 - .065), .025).cyl(.026, .004, dark, sx * (w / 2 - .065), sy * (h / 2 - .065), .026, 'z', 14);
  return b;
}
function socket(b, x, y, s) { // land pattern: frame, corner marks and a grid of pads
  const m = texMat('landgrid', 256, 256, (g, w) => { g.fillStyle = '#2b2e33'; g.fillRect(0, 0, w, w); g.fillStyle = '#e0b454'; for (let i = 0; i < 15; i++) for (let j = 0; j < 15; j++) if (i < 3 || i > 11 || j < 3 || j > 11 || i > 5 && i < 9 && j > 5 && j < 9) { g.beginPath(); g.arc(18 + i * 15.7, 18 + j * 15.7, 5, 0, 7); g.fill(); } }, {metalness: .5, roughness: .35});
  b.rbox(s * 1.16, s * 1.16, .03, .02, mat('#3a3d42', .3, .5), x, y, .04, .006); return b.plane(s * 1.06, s * 1.06, m, x, y, .0565);
}
function cpu(s, e, g = 0) {
  const b = bag(), E = ERAS[e], tone = ['#c3c8ce', '#8f9aa6', '#d9ac4c', '#e46fb0'][g];
  if (e < 3) { // black package with bent legs
    b.rbox(s * .86, s * .86, .07, .02, ic, 0, 0, .02, .012); const n = 11; for (let i = 0; i < n; i++) for (const q of [-1, 1]) { const u = (i - (n - 1) / 2) * s * .072; b.box(s * .034, s * .08, .014, steel, u, q * s * .46, -.008).box(s * .08, s * .034, .014, steel, q * s * .46, u, -.008); }
    b.plane(s * .78, s * .78, texMat('qfp' + e + g + E.chip, 256, 256, c => { c.fillStyle = '#1b1c1f'; c.fillRect(0, 0, 256, 256); c.fillStyle = tone; c.beginPath(); c.arc(28, 28, 9, 0, 7); c.fill(); c.textAlign = 'left'; c.font = F(58, 700); c.fillText('MK' + e + '-G' + g, 26, 112, 210); c.font = F(26); c.fillText(E.chip.slice(0, 18), 26, 150, 210); c.fillText('9' + (e * 37 + g * 11) + ' TW 4401', 26, 184); c.fillText('© ' + E.y, 26, 218); }, {roughness: .5}), 0, 0, .0565); return b; }
  b.rbox(s, s, .036, .02, mat(e < 6 ? '#1f5a3a' : E.pcb, 0, .45), 0, 0, 0, .005); b.box(.045, .045, .005, gold, -s * .44, s * .44, .02);
  for (let i = 0; i < 9; i++) for (const q of [-1, 1]) if (e < 7) b.box(.03, .018, .016, mat('#b49a76', 0, .6), -s * .36 + i * s * .09, q * s * .455, .025).box(.018, .03, .016, mat('#b49a76', 0, .6), q * s * .455, -s * .36 + i * s * .09, .025);
  if (e < 7) { const lid = [mat('#c3c8ce', .95, .32), mat('#aab4bf', 1, .2), gold, mat('#e46fb0', 1, .2)][g]; b.rbox(s * .82, s * .82, .05, .04, lid, 0, 0, .04, .016);
    b.plane(s * .62, s * .62, texMat(['lid', e, g, E.chip].join('|'), 256, 256, c => { c.clearRect(0, 0, 256, 256); c.fillStyle = e === 6 ? '#0b7f8b' : '#2a2d33'; c.textAlign = 'left'; c.font = F(62, 700); c.fillText('MK' + e, 14, 80); c.font = F(28, 600); c.fillText(E.chip.slice(0, 20), 14, 118, 230); c.font = F(20); c.fillText('G' + g + '  S' + (e * 713 + g * 91) + 'L', 14, 148); c.fillText('X' + e + '40B 77', 14, 174); const r = rng(e * 9 + g); for (let i = 0; i < 9; i++) for (let j = 0; j < 9; j++) if (r() < .52) c.fillRect(186 + i * 6, 186 + j * 6, 6, 6); }, {transparent: true, metalness: .3, roughness: .5}), 0, 0, .0665);
    if (e === 6) b.ring(s * .37, .008, glow(E.glow, 1.4), 0, 0, .066); }
  else { b.cyl(s * .42, .04, gold, 0, 0, .035, 'z', 40); for (let i = 0; i < 24; i++) { const a = i / 24 * PI * 2; b.box(.012, s * .06, .02, dark, Math.sin(a) * s * .38, Math.cos(a) * s * .38, .048, 0, 0, -a); }
    if (e === 7) { b.add(new T.OctahedronGeometry(s * .2), glow(E.glow, 1.4), 0, 0, .14); for (let i = 0; i < 3; i++) b.ring(s * (.33 - i * .05), .01, gold, 0, 0, .075 + i * .045); } else { b.ball(s * .2, glow(E.glow, 1.3), 0, 0, .13); for (let i = 0; i < 3; i++) b.ring(s * .3, .009, gold, 0, 0, .13, i * 1.05, i * .7); } }
  return b;
}
function cell(w, h, d, e, g = 0) {
  const b = bag(), E = ERAS[e], cap = [900, 1200, 1450, 3000, 5200, 9000, '1 GW', 'ANTI'][e - 1] + (e < 7 ? ' mAh' : ''), v = h > w;
  if (e < 7) {
    const [bg, fg, ac] = [0, ['#2b4f8e', '#f4f1e6', '#e9c53a'], ['#e9ecef', '#23262c', '#2f6fc0'], ['#d6d9dc', '#26292e', '#d0402f'], ['#e4e5e6', '#33363b', '#3a7bd0'], ['#1d1e21', '#c9ccd0', '#e08a2c'], ['#f1f3f5', '#2c4a50', '#39c6d0']][e], W = v ? 320 : 512, H = v ? 512 : 320;
    const lab = texMat(['cell', E.cell, e, v, w > h * 1.9 || h > w * 1.9].join('|'), W, H, c => { const r = rng(e * 5 + 1); c.fillStyle = bg; c.fillRect(0, 0, W, H); c.fillStyle = ac; c.fillRect(0, 0, W, H * .035); c.fillStyle = fg; c.textAlign = 'left'; const x = W * .08, u = W * (v ? .92 : .55) / 10; c.font = F(u * 1.55, 700); c.fillText(cap, x, H * .06 + u * 1.7, W * .84); c.font = F(u * .78, 600); c.fillText(E.cell, x, H * .06 + u * 2.8, W * .84); c.font = F(u * .5); ['Rechargeable cell   3.8 V   ' + (e * 4 + .4) + ' Wh', 'Charge limit 4.35 V', 'Caution: do not crush, open or heat.', 'Replace only with the same type.', 'Dispose of properly. Keep dry.', 'Model BT-' + e + '40   Lot 77' + e + 'C'].forEach((t, i) => c.fillText(t, x, H * .06 + u * (3.9 + i * .68), W * .84));
      const y = H - u * 2.1; for (let i = 0; i < 44; i++) c.fillRect(x + i * u * .1, y, (i * 7 % 3 + 1) * u * .032, u * .95); for (let i = 0; i < 11; i++) for (let j = 0; j < 11; j++) if (r() < .5) c.fillRect(W - x - u * 1.5 + i * u * .13, y + j * u * .13 - u * .3, u * .13, u * .13); c.strokeStyle = fg; c.lineWidth = u * .07; c.beginPath(); c.arc(W * .62, y + u * .4, u * .42, 0, 7); c.moveTo(W * .62 - u * .25, y + u * .65); c.lineTo(W * .62 + u * .25, y + u * .15); c.stroke(); }, {roughness: e === 6 ? .3 : .45, metalness: e === 3 || e === 4 ? .35 : .05});
    skin(b, {w, h, r: .05, k: 3}, [[.03, -d / 2], [0, -d / 2 + .03], [0, d / 2 - .03], [.03, d / 2]], mat(bg, .2, .45)); b.plane(w - .07, h - .07, lab, 0, 0, d / 2 + .003);
    if (e < 3) for (let i = 0; i < 3; i++) b.box(.05, .02, .04, gold, -w * .2 + i * .1, h / 2, 0); else { b.box(w * .98, .07, .012, mat('#c58a25', .1, .4), 0, h / 2 - .05, d / 2 + .004).box(w * .34, .05, .03, mat(E.pcb, 0, .5), w * .1, h / 2 + .01, d / 2 - .02); b.box(.1, .16, .006, mat(e === 5 ? '#e8e9ea' : '#46a35c', 0, .6), -w * .3, -h / 2 + .06, d / 2 + .008).box(.1, .012, .008, dark, -w * .3, -h / 2 + .1, d / 2 + .008); }
    if (e === 6) for (let i = 0; i < 4; i++) b.rbox(w * .05, .03, .012, .01, glow(E.glow, 1.3), w * (.12 + i * .08), h * .36, d / 2 + .003, .003);
  } else { const L = Math.max(w, h), R = Math.min(w, h), c = e === 7 ? '#8fb6ff' : E.glow, r2 = Math.min(d * .42, R * .22); skin(b, {w, h, r: .1, k: 4}, [[.02, -d / 2], [0, -d / 2 + .02], [0, -d * .12], [.03, -d * .06]], dark); b.plane(w * .9, h * .9, decal([E.cell, cap], '#9a8f6a', 256, 256, 'center', 30), 0, 0, -d * .055);
    for (const s of [-1, 1]) { const o = s * R * .25; b.cyl(r2 * .5, L * .7, glow(c, 1.4), v ? o : 0, v ? 0 : o, d * .1, v ? 'y' : 'x', 14); b.cyl(r2, L * .74, glass(c, .22), v ? o : 0, v ? 0 : o, d * .1, v ? 'y' : 'x', 18); for (const q of [-1, 1]) b.cyl(r2 * 1.08, .07, gold, v ? o : q * L * .38, v ? q * L * .38 : o, d * .1, v ? 'y' : 'x', 18); for (let i = 0; i < 3; i++) { const u = (i / 2 - .5) * L * .4; b.add(new T.TorusGeometry(r2, .008, 6, 20), gold, v ? o : u, v ? u : o, d * .1, v ? PI / 2 : 0, v ? 0 : PI / 2); } } }
  return b;
}
// coated glass seen from the front: engraved ring, stepped barrel, purple and green reflections
const lensFace = e => _m['lens' + (e > 5 ? ERAS[e].glow : '')] || (_m['lens' + (e > 5 ? ERAS[e].glow : '')] = new T.MeshPhysicalMaterial({roughness: .18, metalness: .1, clearcoat: 1, clearcoatRoughness: .03, map: canvasTex('lens' + (e > 5 ? ERAS[e].glow : ''), 256, 256, g => {
  const c = 128, disc = (r, f) => { g.fillStyle = f; g.beginPath(); g.arc(c, c, r, 0, 7); g.fill(); }, rad = (r, ...s) => { const k = g.createRadialGradient(c - r * .25, c - r * .25, r * .05, c, c, r); s.forEach((q, i) => k.addColorStop(i / (s.length - 1), q)); return k; };
  disc(128, '#0c0d0f'); g.fillStyle = '#8d9299'; g.font = F(13, 600); g.textAlign = 'center'; const t = 'APO  26 mm  1:1.8      ASPH  48 MP      '; for (let i = 0; i < t.length; i++) { g.save(); g.translate(c, c); g.rotate(i / t.length * PI * 2); g.fillText(t[i], 0, -110); g.restore(); }
  disc(100, '#1d1f23'); disc(96, '#090a0c'); for (let i = 0; i < 5; i++) disc(92 - i * 6, i % 2 ? '#0a0b0e' : '#191b20'); disc(66, rad(66, '#4a3f8f', '#1e2352', '#0a0d24', '#06070f')); disc(42, rad(42, '#20407a', '#151a3e', '#05060c')); disc(20, '#020204');
  g.globalAlpha = .75; g.lineCap = 'round'; g.lineWidth = 9; g.strokeStyle = '#8a6cff'; g.beginPath(); g.arc(c, c, 54, 3.5, 4.5); g.stroke(); g.lineWidth = 5; g.strokeStyle = '#4fd0b0'; g.beginPath(); g.arc(c, c, 38, .4, 1.3); g.stroke(); g.fillStyle = '#e6ecff'; g.beginPath(); g.ellipse(c - 24, c - 30, 9, 6, -.7, 0, 7); g.fill(); g.globalAlpha = .5; g.beginPath(); g.arc(c + 20, c + 24, 4, 0, 7); g.fill(); g.globalAlpha = 1;
  if (e > 5) { g.strokeStyle = ERAS[e].glow; g.lineWidth = 3; g.beginPath(); g.arc(c, c, 82, 0, 7); g.stroke(); } })}));
function lens(b, r, d, x, y, z, e, dir = 1, mt) { // dir 1 looks toward +Z
  const o = {R: r, n: 44}, m = mt || (e > 6 ? gold : steel), h = d / 2, ry = dir < 0 ? PI : 0;
  skin(b, o, [[0, -h], [0, h - r * .07], [r * .05, h], [r * .12, h], [r * .15, h - Math.min(.02, d * .2)], [r * .5, h - Math.min(.021, d * .21)]], m, x, y, z, {cap: 1, ry}); b.add(new T.CircleGeometry(r * .86, 40), lensFace(e), x, y, z + dir * (h - Math.min(.012, d * .12)), 0, ry); return b;
}
function speaker(w, h, e) { // sealed box speaker with a mesh mouth, gasket and contact springs
  const m = texMat('spk', 256, 128, (g, a, c) => { g.fillStyle = '#26282c'; g.fillRect(0, 0, a, c); g.strokeStyle = '#3b3e44'; g.lineWidth = 4; g.strokeRect(6, 6, a - 12, c - 12); g.fillStyle = '#9ba0a7'; g.fillRect(24, 22, 148, 84); g.fillStyle = '#3a3d42'; for (let i = 0; i < 18; i++) for (let j = 0; j < 10; j++) { g.beginPath(); g.arc(30 + i * 8, 28 + j * 8, 2.5, 0, 7); g.fill(); } g.fillStyle = '#c9ccd0'; g.font = F(20, 700); g.textAlign = 'left'; g.fillText('SPK', 188, 52); g.font = F(15); g.fillText('8 ohm', 188, 74); g.fillText('0.7 W', 188, 94); }, {roughness: .5});
  const b = bag(), v = h > w, L = v ? h : w, S = v ? w : h; skin(b, {w, h, r: .035, k: 3}, [[.012, -.05], [0, -.038], [0, .038], [.012, .05]], mat('#2b2e33', .2, .5)); b.add(new T.PlaneGeometry(L * .95, S * .9), m, 0, 0, .0512, 0, 0, v ? PI / 2 : 0); for (const s of [-1, 1]) b.box(v ? .04 : .03, v ? .03 : .04, .03, gold, v ? s * .04 : -L * .46, v ? -L * .46 : s * .04, .05); if (e > 5) b.box(v ? .02 : L * .6, v ? L * .6 : .02, .012, glow(ERAS[e].glow, .8), v ? S * .4 : 0, v ? 0 : S * .4, .05); return b;
}
function fan(r, e, d = .14, col) {
  const g = new T.Group(), f = bag(), c = col ? glow(col, 1) : mat(e < 3 ? '#2d2f33' : '#1d1f24', .1, .45);
  const n = e > 3 ? 11 : 7; for (let i = 0; i < n; i++) { const a = i / n * PI * 2; const s = new T.Shape(); s.moveTo(r * .24, -.02); s.quadraticCurveTo(r * .55, -r * .26, r * .91, -r * .2); s.quadraticCurveTo(r * .95, -r * .02, r * .89, r * .16); s.quadraticCurveTo(r * .55, r * .02, r * .24, r * .12); const ge = new T.ExtrudeGeometry(s, {depth: .01, bevelEnabled: false, curveSegments: 5}); ge.rotateX(.5); ge.rotateZ(a); f.add(ge, c); }
  skin(f, {R: r * .3, n: 26}, [[0, -d * .42], [0, d * .38], [r * .05, d * .45]], col ? dark : c); f.cyl(r * .22, .004, label('FAN', '12V 0.2A', '#dfe2e5', '#222', 128, 128), 0, 0, d * .455, 'z', 26); const rot = f.build(); g.add(rot);
  const R = r * 1.05, s = rr(R * 2, R * 2, r * .18), F_ = mat('#24262a', .1, .55); s.holes.push(ngon(r * .96, 40, 0, new T.Path())); for (const a of [-1, 1]) for (const q of [-1, 1]) s.holes.push(shift(ngon(r * .08, 10), a * R * .85, q * R * .85)); const k = bag().ext(s, d, F_, 0, 0, 0, .01); for (let i = 0; i < 4; i++) { const a = i * PI / 2 + .5; k.box(r * .75, r * .07, .02, F_, Math.cos(a) * r * .6, Math.sin(a) * r * .6, -d * .46, 0, 0, a); } k.cyl(r * .3, .02, F_, 0, 0, -d * .46); g.add(k.build()); g.userData.spin = rot; return g;
}
function sink(w, h, d, e, n = 18) { // finned heatsink; heat pipes loop out of the sides from era 3
  const b = bag(), m = e < 3 ? mat('#aeb4bb', .9, .35) : e === 3 ? mat('#23262b', .7, .4) : e > 6 ? gold : mat('#ccd1d6', .95, .28); b.rbox(w, h, .06, .02, e < 3 ? m : copper, 0, 0, -d / 2 + .03, .01); for (let i = 0; i < n; i++) b.box(w / n * .28, h, d - .06, m, (i - (n - 1) / 2) * w / n, 0, .03); b.box(w * 1.01, h * .05, .012, m, 0, h * .3, d / 2).box(w * 1.01, h * .05, .012, m, 0, -h * .3, d / 2);
  if (e > 2 && e < 7) for (const s of [-1, 0, 1]) { const y = s * h * .28; b.tube([[-w * .3, y, -d / 2 + .05], [w * .46, y, -d / 2 + .06], [w * .56, y, -d * .15], [w * .54, y, d * .22], [w * .3, y, d * .26]], .028, copper); } return b; }
function ram(h, e, d = .3) { // memory stick: chips, gold fingers, latch notches, heat spreader from era 4
  const b = bag().box(.03, h, d, mat(ERAS[e].pcb, 0, .5), 0, 0, 0), n = Math.max(4, h / .1 | 0); for (let i = 0; i < n; i++) { b.box(.07, h * .74 / n, d * .46, ic, 0, (i - (n - 1) / 2) * h * .92 / n, d * .06); } const p = h / .035 | 0; for (let i = 0; i < p; i++) if (Math.abs(i - p * .56) > 1) b.box(.036, .02, .05, gold, 0, (i - (p - 1) / 2) * h * .95 / p, -d / 2 + .026);
  if (e > 3) { const m = e > 6 ? gold : mat(e === 4 ? '#b5343f' : e === 5 ? '#26282d' : '#e8ebee', .6, .32); for (const s of [-1, 1]) b.box(.014, h, d * .72, m, s * .045, 0, d * .12).box(.018, h * .7, .02, dark, s * .046, 0, d * .1); b.box(.1, h * .98, d * .09, e > 4 ? glow(ERAS[e].glow, 1) : m, 0, 0, d * .5); } return b; }
function driveBox(e, w, h, d) {
  const b = bag();
  if (e < 3) { const L = mat('#b9bec4', .85, .38); skin(b, {w, h, r: .03, k: 2}, [[.01, -d / 2], [0, -d / 2 + .01], [0, d * .3], [.02, d * .3], [.02, d / 2 - .01], [.03, d / 2]], L); b.ring(Math.min(w, h) * .3, .008, L, 0, h * .08, d / 2 - .002).plane(w * .84, h * .56, label('HDD ' + [0, '540 MB', '20 GB'][e], 'CHS 1048/16/63  5400 RPM', '#eeeee6', '#222'), 0, h * .08, d / 2 + .004); for (const x of [-1, 1]) for (const y of [-1, 1]) b.cyl(.03, .012, dark, x * w * .44, y * h * .44, d / 2, 'z', 6); b.box(w * .7, .04, d * .4, dark, 0, -h / 2, -d * .15); }
  else if (e < 6) { const m2 = e === 5; skin(b, {w, h, r: .03, k: 3}, [[.012, -d * .25], [0, -d * .25 + .012], [0, d * .25 - .012], [.012, d * .25]], m2 ? mat('#101216', .2, .45) : mat('#3a3e45', .75, .38)); b.plane(w * .86, h * .6, label(['500 GB', '1 TB', '4 TB'][e - 3], e === 3 ? 'SATA 3 Gb/s' : e === 4 ? 'SSD 6 Gb/s' : 'NVMe 5.0', m2 ? '#17181c' : '#c43d4e', '#fff'), 0, h * .06, d * .25 + .003); b.box(w * .5, .035, d * .2, gold, 0, -h / 2, 0); for (const x of [-1, 1]) for (const y of [-1, 1]) b.cyl(.018, .004, steel, x * w * .45, y * h * .45, d * .25, 'z', 8); }
  else { skin(b, {w, h, r: .06, k: 5}, [[.03, -d * .25], [0, -d * .12], [0, d * .12], [.03, d * .25]], glass(ERAS[e].glow, .3)); for (let i = 0; i < 5; i++) b.box(w * .05, h * .66, d * .16, glow(ERAS[e].glow, .9), (i - 2) * w * .17, 0, 0); for (const s of [-1, 1]) b.box(w * .96, h * .07, d * .42, e > 6 ? gold : steel, 0, s * h * .44, 0); } return b; }
function discDrive(r, e) { // spindle, laser sled on rails, disc
  const b = bag(); skin(b, {w: r * 2.1, h: r * 2.1, r: .08, k: 4}, [[.015, -.06], [0, -.045], [0, .045], [.015, .06]], mat('#8d9299', .85, .4)); b.cyl(r * .94, .02, dark, 0, 0, .06, 'z', 44); skin(b, {R: r * .2, n: 26}, [[0, .06], [0, .1], [.02, .12]], steel); for (const s of [-1, 1]) b.cyl(.014, r * .9, steel, r * .45 + s * r * .14, -r * .35, .078, 'y', 8); b.rbox(r * .36, r * .26, .05, .03, mat('#2d3036', .4, .4), r * .45, -r * .35, .085, .01).cyl(r * .055, .03, mat('#3b56c8', .6, .1), r * .45, -r * .35, .115); 
  const m = texMat('cdface', 256, 256, (g, w) => { const n = 72, H = [200, 260, 320, 40, 120, 190]; for (let i = 0; i < n; i++) { const a = i / n * PI * 2, k = (Math.sin(a * 2) + 1) / 2; g.fillStyle = `hsl(${(a * 115) % 360},${25 + k * 55}%,${62 + k * 24}%)`; g.beginPath(); g.moveTo(128, 128); g.arc(128, 128, 128, a, a + .1); g.fill(); } g.fillStyle = '#e6e8ec'; g.beginPath(); g.arc(128, 128, 42, 0, 7); g.fill(); g.fillStyle = '#24262a'; g.beginPath(); g.arc(128, 128, 16, 0, 7); g.fill(); }, {metalness: .8, roughness: .16});
  const d = bag().cyl(r * .88, .012, mat('#d5d8de', .8, .2), 0, 0, 0, 'z', 48); d.add(new T.CircleGeometry(r * .87, 48), m, 0, 0, .0075); d.cyl(r * .1, .03, steel, 0, 0, .012, 'z', 20); b.kid(d.build(), 0, 0, .085); return b; }
// r > 0 round wire, r > 1 bundle of three wires (r - 1 each), r < 0 flat flex ribbon about 5 |r| wide
function cableGeo(a, b, r = .028, lift = .28) {
  const A = new T.Vector3(...a), B = new T.Vector3(...b), l = Math.min(r < 0 ? lift * .45 : lift, A.distanceTo(B) * .4 + .04), p = A.clone().lerp(B, .25), q = A.clone().lerp(B, .75); p.z += l; q.z += l; const S = new T.Vector3().subVectors(B, A); S.set(-S.y, S.x, 0); if (S.length() < .001) S.set(1, 0, 0); S.normalize();
  const cv = o => new T.CatmullRomCurve3([A, p, q, B].map(v => v.clone().addScaledVector(S, o)));
  if (r > 1) { r -= 1; const gs = [-1, 0, 1].map(i => new T.TubeGeometry(cv(i * r * 1.7), 18, r * .85, 6).toNonIndexed()), g = new T.BufferGeometry(); for (const [k, s] of [['position', 3], ['normal', 3], ['uv', 2]]) { const n = gs[0].attributes[k].array.length, F_ = new Float32Array(n * 3); gs.forEach((x, i) => F_.set(x.attributes[k].array, i * n)); g.setAttribute(k, new T.BufferAttribute(F_, s)); } return g; }
  if (r > 0) return new T.TubeGeometry(cv(0), 20, r, 8);
  const c = cv(0), n = 22, W = -r * 2.5, P = [], N = [], U = [], I = []; for (let i = 0; i <= n; i++) { const v = c.getPoint(i / n), t = c.getTangent(i / n), m = t.clone().cross(S); if (m.z < 0) m.negate(); for (const s of [-1, 1]) { P.push(v.x + S.x * W * s, v.y + S.y * W * s, v.z); N.push(m.x, m.y, m.z); U.push((s + 1) / 2, i / 6); } if (i < n) { const k = i * 2; I.push(k, k + 1, k + 2, k + 1, k + 3, k + 2); } }
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new T.Float32BufferAttribute(N, 3)); g.setAttribute('uv', new T.Float32BufferAttribute(U, 2)); g.setIndex(I); return g;
}
const flexMat = col => { const m = texMat('flex' + col, 64, 64, (g, w) => { const l = lum(col) < .3; g.fillStyle = col; g.fillRect(0, 0, w, w); g.fillStyle = l ? 'rgba(216,170,90,.5)' : 'rgba(120,60,10,.35)'; for (let i = 0; i < 9; i++) g.fillRect(6 + i * 6, 0, 2.4, w); g.fillStyle = l ? '#000' : 'rgba(255,255,255,.3)'; g.fillRect(0, 0, 2, w); g.fillRect(w - 2, 0, 2, w); }, {side: 2, roughness: .35}); m.map.wrapT = T.RepeatWrapping; return m; };
// real screw: bevelled pan head with a cross or star recess
const screwHead = k => texMat('scr' + k, 64, 64, (g) => { const c = g.createRadialGradient(24, 22, 4, 32, 32, 34); c.addColorStop(0, k > 1 ? '#f0cf80' : '#e6e9ed'); c.addColorStop(1, k > 1 ? '#b8892e' : '#969ca4'); g.fillStyle = c; g.fillRect(0, 0, 64, 64); g.fillStyle = '#15161a'; g.translate(32, 32); if (k) { g.beginPath(); for (let i = 0; i < 12; i++) { const a = i * PI / 6, q = i % 2 ? 10 : 18; g.lineTo(Math.cos(a) * q, Math.sin(a) * q); } g.fill(); } else { rrc(g, -19, -4.5, 38, 9, 3); rrc(g, -4.5, -19, 9, 38, 3); g.fillStyle = '#4b4f56'; g.beginPath(); g.arc(0, 0, 5, 0, 7); g.fill(); } }, {metalness: .75, roughness: .32});
function screwObj(r, e) { const b = bag(), m = e > 6 ? gold : steel; skin(b, {R: r, n: 20}, [[0, 0], [0, .024], [r * .1, .038], [r * .28, .046]], m, 0, 0, 0, {cap: 0}); b.add(new T.CircleGeometry(r * .73, 20), screwHead(e > 6 ? 2 : e > 3 ? 1 : 0), 0, 0, .0458); return b.cyl(r * .5, .12, m, 0, 0, -.05, 'z', 8); }
// ---- screens
function rrc(g, x, y, w, h, r) { g.beginPath(); g.moveTo(x + r, y); g.arcTo(x + w, y, x + w, y + h, r); g.arcTo(x + w, y + h, x, y + h, r); g.arcTo(x, y + h, x, y, r); g.arcTo(x, y, x + w, y, r); g.closePath(); g.fill(); }
const PAL = [0, ['#a9c47c', '#24331a'], ['#dff1ff', '#1c5fb0'], ['#0c1420', '#4f9bff'], ['#3a1d6e', '#ff7d6b'], ['#0d1b2a', '#ff8a3d'], ['#eafcff', '#0aa7b5'], ['#071433', '#8fb6ff'], ['#17061c', '#ff5fa8']];
let curWall = 0;
// App glyphs in a -1..1 box: 0 phone 1 message 2 mail 3 camera 4 music 5 browser 6 map 7 settings 8 photos 9 calendar 10 clock 11 weather 12 games 13 video 14 notes 15 health 16 shop 17 calculator 18 contact 19 folder
const APP = ['#35c759', '#2fa8ff', '#1f7cf2', '#8a9099', '#ff3b5c', '#2b8cff', '#4cb96a', '#7b828c', '#ff9f1a', '#f7f7f8', '#1f2126', '#4aa8f0', '#8450e6', '#e5322d', '#ffd23d', '#fb5f8f', '#13a5a0', '#33363c', '#c08a5a', '#5a8fd8'];
function glyph(g, k, x, y, s, c) {
  g.save(); g.translate(x, y); g.scale(s, s); g.fillStyle = g.strokeStyle = c; g.lineWidth = .17; g.lineCap = g.lineJoin = 'round'; const B = () => g.beginPath(), A = (X, Y, r, a = 0, b = 7) => { B(); g.arc(X, Y, r, a, b); }, L = (...p) => { B(); for (let i = 0; i < p.length; i += 2) g.lineTo(p[i], p[i + 1]); };
  if (k === 0) { g.lineWidth = .34; B(); g.moveTo(-.6, -.55); g.quadraticCurveTo(-.45, .45, .55, .6); g.stroke(); g.lineWidth = .46; L(-.58, -.55, -.42, -.32); g.stroke(); L(.55, .58, .32, .42); g.stroke(); }
  if (k === 1) { B(); g.ellipse(0, -.1, .78, .6, 0, 0, 7); g.fill(); L(-.55, .2, -.6, .75, -.05, .42); g.fill(); }
  if (k === 2) { rrc(g, -.78, -.52, 1.56, 1.04, .12); g.strokeStyle = 'rgba(0,40,110,.75)'; g.lineWidth = .1; L(-.7, -.42, 0, .14, .7, -.42); g.stroke(); }
  if (k === 3) { rrc(g, -.8, -.42, 1.6, 1, .18); rrc(g, -.35, -.66, .7, .4, .1); g.fillStyle = 'rgba(0,0,0,.6)'; A(0, .08, .36); g.fill(); g.fillStyle = c; A(0, .08, .2); g.fill(); }
  if (k === 4) { L(-.3, .5, -.3, -.6, .5, -.72, .5, .36); g.stroke(); B(); g.ellipse(-.48, .52, .24, .19, -.3, 0, 7); g.fill(); B(); g.ellipse(.32, .4, .24, .19, -.3, 0, 7); g.fill(); L(-.3, -.6, .5, -.72, .5, -.45, -.3, -.33); g.fill(); }
  if (k === 5) { g.lineWidth = .11; A(0, 0, .72); g.stroke(); B(); g.ellipse(0, 0, .32, .72, 0, 0, 7); g.stroke(); L(-.72, 0, .72, 0); g.stroke(); L(-.6, -.38, .6, -.38); g.stroke(); L(-.6, .38, .6, .38); g.stroke(); }
  if (k === 6) { A(0, -.2, .46); g.fill(); L(-.42, -.02, 0, .8, .42, -.02); g.fill(); g.fillStyle = '#d63a30'; A(0, -.2, .19); g.fill(); }
  if (k === 7) { for (let i = 0; i < 8; i++) { g.save(); g.rotate(i * PI / 4); g.fillRect(-.14, -.8, .28, .4); g.restore(); } g.lineWidth = .3; A(0, 0, .42); g.stroke(); }
  if (k === 8) { for (let i = 0; i < 6; i++) { g.save(); g.rotate(i * PI / 3); g.fillStyle = ['#ff5a4d', '#ffb02e', '#f4e04a', '#4cc56a', '#3f9bff', '#b35cf0'][i]; B(); g.ellipse(0, -.4, .23, .4, 0, 0, 7); g.fill(); g.restore(); } }
  if (k === 9) { g.fillStyle = '#e5322d'; g.font = F(.44, 700); g.textAlign = 'center'; g.fillText('TUE', 0, -.32); g.fillStyle = '#24262b'; g.font = F(1.1, 400); g.fillText('12', 0, .62); }
  if (k === 10) { g.fillStyle = '#fff'; A(0, 0, .78); g.fill(); g.strokeStyle = '#1b1c20'; g.lineWidth = .11; L(-.3, -.32, 0, 0, .34, -.3); g.stroke(); g.strokeStyle = '#ff7a1a'; g.lineWidth = .05; L(0, .18, 0, -.62); g.stroke(); }
  if (k === 11) { g.fillStyle = '#ffd23d'; A(.25, -.24, .42); g.fill(); g.fillStyle = '#fff'; A(-.32, .2, .3); g.fill(); A(.02, .06, .36); g.fill(); A(.38, .24, .26); g.fill(); g.fillRect(-.34, .2, .74, .3); }
  if (k === 12) { rrc(g, -.82, -.4, 1.64, .86, .4); g.fillStyle = 'rgba(40,10,90,.85)'; g.fillRect(-.56, -.05, .4, .13); g.fillRect(-.425, -.185, .13, .4); A(.28, .12, .11); g.fill(); A(.52, -.08, .11); g.fill(); }
  if (k === 13) { L(-.38, -.6, .62, 0, -.38, .6); g.fill(); }
  if (k === 14) { g.fillStyle = '#fff'; rrc(g, -.6, -.72, 1.2, 1.44, .1); g.fillStyle = '#c9a227'; for (let i = 0; i < 4; i++) g.fillRect(-.4, -.42 + i * .28, i === 3 ? .45 : .8, .09); }
  if (k === 15) { B(); g.moveTo(0, .7); g.bezierCurveTo(-1.3, -.2, -.5, -1, 0, -.32); g.bezierCurveTo(.5, -1, 1.3, -.2, 0, .7); g.fill(); }
  if (k === 16) { rrc(g, -.6, -.28, 1.2, .98, .12); g.lineWidth = .13; A(0, -.28, .33, PI, 0); g.stroke(); }
  if (k === 17) { for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++) { g.fillStyle = i > 1 ? '#ff9f1a' : '#dfe2e6'; A((i - 1) * .5, (j - 1) * .5, .19); g.fill(); } }
  if (k === 18) { A(0, -.3, .34); g.fill(); B(); g.ellipse(0, .62, .62, .45, 0, PI, 0); g.fill(); }
  if (k === 19) { rrc(g, -.74, -.56, .7, .4, .1); rrc(g, -.74, -.4, 1.48, 1, .12); } g.restore();
}
const APPN = ['Phone', 'Chat', 'Mail', 'Camera', 'Music', 'Web', 'Maps', 'Setup', 'Photos', 'Dates', 'Clock', 'Sky', 'Play', 'Video', 'Notes', 'Health', 'Shop', 'Calc', 'People', 'Files'];
function appIcon(g, e, k, x, y, s) { // top-left corner, size
  const c = APP[k], q = g.createLinearGradient(x, y, x, y + s); q.addColorStop(0, c); q.addColorStop(1, c);
  g.save(); if (e < 4) { g.shadowColor = 'rgba(0,0,0,.45)'; g.shadowBlur = s * .1; g.shadowOffsetY = s * .04; } const t = g.createLinearGradient(x, y, x, y + s); t.addColorStop(0, e === 4 ? c : tint(c, e < 4 ? .3 : .14)); t.addColorStop(1, e === 4 ? c : tint(c, e < 4 ? -.3 : -.12)); g.fillStyle = t; rrc(g, x, y, s, s, s * [0, .08, .16, .2, .1, .26, .5, .5, .5][e]); g.restore();
  if (e === 2 || e === 3) { const w = g.createLinearGradient(x, y, x, y + s * .55); w.addColorStop(0, 'rgba(255,255,255,.55)'); w.addColorStop(1, 'rgba(255,255,255,.08)'); g.fillStyle = w; g.beginPath(); g.moveTo(x + s * .06, y + s * .5); g.lineTo(x + s * .06, y + s * .2); g.quadraticCurveTo(x + s * .06, y + s * .05, x + s * .22, y + s * .05); g.lineTo(x + s * .78, y + s * .05); g.quadraticCurveTo(x + s * .94, y + s * .05, x + s * .94, y + s * .2); g.lineTo(x + s * .94, y + s * .42); g.quadraticCurveTo(x + s * .5, y + s * .58, x + s * .06, y + s * .5); g.fill(); }
  glyph(g, k, x + s / 2, y + s / 2, s * .37, '#fff');
}
const tint = (c, k) => { const n = parseInt(c.slice(1), 16), f = v => Math.round(k > 0 ? v + (255 - v) * k : v * (1 + k)); return `rgb(${f(n >> 16)},${f(n >> 8 & 255)},${f(n & 255)})`; };
// wallpaper, in the taste of its year
function paper(g, w, h, e, bg, fg) {
  const S = Math.min(w, h), r = rng(e * 13 + 3), lin = (c0, c1, x = 0) => { const k = g.createLinearGradient(0, 0, x, h); k.addColorStop(0, c0); k.addColorStop(1, c1); return k; }, orb = (x, y, R, c, a = .8) => { const k = g.createRadialGradient(x, y, 0, x, y, R); k.addColorStop(0, c); k.addColorStop(1, 'rgba(0,0,0,0)'); g.globalAlpha = a; g.fillStyle = k; g.fillRect(0, 0, w, h); g.globalAlpha = 1; };
  if (e === 2 && !curWall) { g.fillStyle = lin('#2f7fd6', '#c9ecff'); g.fillRect(0, 0, w, h); g.fillStyle = 'rgba(255,255,255,.75)'; for (let i = 0; i < 12; i++) { const x = (i % 3 * .36 + .1) * w + r() * 20, y = h * (.2 + (i % 4) * .07); g.beginPath(); g.ellipse(x, y, S * (.05 + r() * .1), S * .035, 0, 0, 7); g.fill(); } g.fillStyle = lin('#8fd84a', '#2f8a2a'); g.beginPath(); g.moveTo(0, h * .76); g.quadraticCurveTo(w * .4, h * .55, w, h * .74); g.lineTo(w, h); g.lineTo(0, h); g.fill(); return; }
  g.fillStyle = lin(bg, e < 4 ? tint(bg, .1) : curWall ? fg : bg, w * .4); g.fillRect(0, 0, w, h);
  if (e < 4) { orb(w * .5, h * .95, Math.max(w, h) * .75, fg, .75); g.globalAlpha = .1; g.fillStyle = '#fff'; for (let i = 0; i < 7; i++) { g.beginPath(); g.moveTo(w * .5, h * 1.1); g.lineTo(w * (i * .22 - .3), 0); g.lineTo(w * (i * .22 - .18), 0); g.fill(); } g.globalAlpha = 1; }
  else if (e === 4) { const n = 6; for (let i = 0; i < n; i++) { g.globalAlpha = .2 + i * .06; g.fillStyle = i % 2 ? fg : tint(fg, -.35); g.beginPath(); g.moveTo(w * (i * .2 - .5), h); g.lineTo(w * (i * .24 + .1), h * (.35 + r() * .3)); g.lineTo(w * (i * .3 + .5), h); g.fill(); } g.globalAlpha = 1; }
  else if (e === 5) { for (let i = 0; i < 5; i++) { const y = h * (.34 + i * .14), k = g.createLinearGradient(0, y - h * .1, w, y + h * .3); k.addColorStop(0, i % 2 ? fg : tint(fg, .35)); k.addColorStop(.55, i % 2 ? '#b0407a' : fg); k.addColorStop(1, bg); g.fillStyle = k; g.globalAlpha = .82; g.beginPath(); g.moveTo(0, y); g.bezierCurveTo(w * .35, y - h * .2, w * .55, y + h * .2, w, y - h * .07); g.lineTo(w, h); g.lineTo(0, h); g.fill(); } g.globalAlpha = 1; }
  else if (e === 6) { orb(w * .8, h * .2, S * .9, '#c9b8ff', .8); orb(w * .1, h * .6, S, '#8fe6ea', .9); orb(w * .8, h * .95, S * .9, '#ffd2c2', .8); if (curWall) orb(w * .5, h * .5, S, fg, .7); }
  else { orb(w * .5, h * .42, S * .95, e === 7 ? '#2f56c9' : '#7a1f63', .75); orb(w * .7, h * .85, S * .8, fg, .3); g.fillStyle = '#fff'; for (let i = 0; i < 70; i++) { g.globalAlpha = r() * .7; g.beginPath(); g.arc(r() * w, r() * h, .5 + r() * 1.3, 0, 7); g.fill(); } g.globalAlpha = 1; }
}
function bars(g, w, h, e, tx) { // status bar
  const S = Math.min(w, h), q = S * (e < 4 ? .06 : .052), y = e < 4 ? 0 : S * .025; if (e < 4) { g.fillStyle = e === 2 ? 'rgba(10,40,90,.55)' : 'rgba(0,0,0,.6)'; g.fillRect(0, 0, w, q * 1.35); } const b = y + q * 1.05; g.fillStyle = tx; g.font = F(q, 600); const T_ = '9:41', m = S * (e < 5 ? .03 : .075);
  if (e < 4) { for (let i = 0; i < 4; i++) g.fillRect(m + i * q * .32, b - q * (.25 + i * .17), q * .22, q * (.25 + i * .17)); g.textAlign = 'left'; if (e === 3) { g.fillText('HOMENET', m + q * 1.6, b); g.textAlign = 'center'; g.fillText(T_, w / 2, b); } else g.fillText('HOMENET', m + q * 1.6, b); } else { g.textAlign = 'left'; g.fillText(T_, m, b); for (let i = 0; i < 4; i++) g.fillRect(w - m - q * 3.5 + i * q * .3, b - q * (.25 + i * .15), q * .2, q * (.25 + i * .15)); g.lineWidth = q * .13; g.strokeStyle = tx; for (let i = 1; i < 3; i++) { g.beginPath(); g.arc(w - m - q * 1.75, b, q * i * .33, -2.3, -.84); g.stroke(); } }
  g.strokeStyle = tx; g.lineWidth = Math.max(1, q * .09); g.strokeRect(w - m - q * 1.05, b - q * .62, q * .95, q * .56); g.fillRect(w - m - q * .97, b - q * .54, q * .62, q * .4); g.fillRect(w - m - q * .08, b - q * .44, q * .08, q * .2);
}
function drawOS(g, w, h, e, kind) {
  const [bg, fg] = curWall ? WALLS[curWall].slice(1) : PAL[e], r = rng(e * 13 + kind.length), S = Math.min(w, h), tx = e === 1 ? fg : lum(bg) > .6 ? '#17303a' : '#fff', cols = ['#ff6a4d', '#ffc23d', '#39c07a', '#3f8cff', '#a765ff', '#ff6fb0', '#23c6d6', '#f2f4f7'];
  g.textAlign = 'center'; const card = (x, y, a, b, q = .06, c) => { g.fillStyle = c || (e === 6 || lum(bg) > .6 ? 'rgba(255,255,255,.62)' : 'rgba(255,255,255,.16)'); rrc(g, x, y, a, b, S * q); };
  if (kind === 'game') {
    if (e < 3) { g.fillStyle = e === 1 ? '#9bbbf0' : '#6fc4ff'; g.fillRect(0, 0, w, h); g.fillStyle = '#fff'; for (let i = 0; i < 3; i++) { g.fillRect(w * (.08 + i * .33), h * (.2 + i % 2 * .1), S * .18, S * .04); g.fillRect(w * (.11 + i * .33), h * (.2 + i % 2 * .1) - S * .03, S * .1, S * .04); } g.fillStyle = '#7fc46a'; g.beginPath(); g.ellipse(w * .75, h * .8, w * .25, h * .16, 0, 0, 7); g.fill(); g.fillStyle = '#4f9a3c'; g.fillRect(0, h * .78, w, h); const t = w / 12; for (let i = 0; i < 12; i++) for (let j = 0; j < 3; j++) { g.fillStyle = (i + j) % 2 ? '#9a6533' : '#855429'; g.fillRect(i * t, h * .83 + j * t * .7, t - 1.5, t * .7 - 1.5); } g.fillStyle = '#c98a3a'; for (let i = 0; i < 3; i++) g.fillRect(w * .5 + i * S * .09, h * .47, S * .085, S * .085); const p = S * .02, A = ['..rrrr..', '.rrrrrr.', '..sss...', '.sksk...', '..sss...', '.bbbbbb.', 'sbbbbbbs', '..bbbb..', '..b..b..', '.kk..kk.']; A.forEach((l, j) => [...l].forEach((c, i) => { if (c !== '.') { g.fillStyle = {r: '#e2402f', s: '#f6c79a', k: '#3a2516', b: '#2f56c9'}[c]; g.fillRect(w * .2 + i * p, h * .78 - (10 - j) * p, p + .5, p + .5); } })); g.fillStyle = '#ffdb4d'; for (let i = 0; i < 3; i++) { g.beginPath(); g.ellipse(w * .5 + S * (.04 + i * .09), h * .38, S * .022, S * .032, 0, 0, 7); g.fill(); } }
    else { const k = g.createLinearGradient(0, 0, 0, h); k.addColorStop(0, e > 6 ? '#1a0b3d' : '#1f3f78'); k.addColorStop(.58, e > 5 ? fg : '#ff9d5c'); k.addColorStop(.61, '#12202c'); k.addColorStop(1, '#0a1016'); g.fillStyle = k; g.fillRect(0, 0, w, h); const q = g.createRadialGradient(w * .68, h * .42, 0, w * .68, h * .42, S * .5); q.addColorStop(0, 'rgba(255,245,205,.95)'); q.addColorStop(.22, 'rgba(255,240,190,.9)'); q.addColorStop(.26, 'rgba(255,220,160,.35)'); q.addColorStop(1, 'rgba(255,200,140,0)'); g.fillStyle = q; g.fillRect(0, 0, w, h * .61); for (let L = 0; L < 2; L++) { g.fillStyle = L ? '#12222f' : '#3b4a6b'; for (let i = 0; i < 8; i++) { const x = w * (i * .16 - .1 + L * .05); g.beginPath(); g.moveTo(x, h * .62); g.lineTo(x + w * .12, h * (.32 + L * .1 + r() * .16)); g.lineTo(x + w * .26, h * .62); g.fill(); } } g.fillStyle = '#20262e'; g.beginPath(); g.moveTo(w * .46, h * .62); g.lineTo(w * .54, h * .62); g.lineTo(w * .98, h); g.lineTo(w * .02, h); g.fill(); g.strokeStyle = fg; g.lineWidth = S * .012; for (const s of [-1, 1]) { g.beginPath(); g.moveTo(w * (.5 + s * .04), h * .62); g.lineTo(w * (.5 + s * .48), h); g.stroke(); } g.fillStyle = '#fff'; for (let i = 0; i < 4; i++) { const y = .66 + i * i * .03, a = .004 + i * .006; g.fillRect(w * (.5 - a), h * y, w * a * 2, h * (.015 + i * .012)); }
      const cw = S * .3, cx = w * .5, cy = h * .86; g.fillStyle = '#b3241c'; rrc(g, cx - cw / 2, cy - cw * .2, cw, cw * .3, cw * .07); g.fillStyle = '#e2402f'; rrc(g, cx - cw * .4, cy - cw * .4, cw * .8, cw * .28, cw * .1); g.fillStyle = '#14202c'; rrc(g, cx - cw * .33, cy - cw * .36, cw * .66, cw * .17, cw * .05); g.fillStyle = '#ffd36b'; g.fillRect(cx - cw * .45, cy - cw * .12, cw * .16, cw * .07); g.fillRect(cx + cw * .29, cy - cw * .12, cw * .16, cw * .07); g.fillStyle = '#0c0f13'; g.fillRect(cx - cw * .46, cy + cw * .08, cw * .2, cw * .12); g.fillRect(cx + cw * .26, cy + cw * .08, cw * .2, cw * .12);
      g.fillStyle = 'rgba(0,0,0,.45)'; rrc(g, w * .03, h * .9 - S * .02, S * .26, S * .1, S * .02); g.fillStyle = '#fff'; g.font = F(S * .075, 700); g.textAlign = 'left'; g.fillText('186', w * .03 + S * .02, h * .9 + S * .055); g.font = F(S * .035); g.fillText('KM/H', w * .03 + S * .15, h * .9 + S * .055); }
    g.fillStyle = '#fff'; g.font = F(S * .075, 700); g.textAlign = 'left'; g.fillText(e < 3 ? 'x 07' : 'LAP 2/3', w * .04, h * .04 + S * .075); g.textAlign = 'right'; g.fillText(e < 3 ? '012450' : '1st', w * .96, h * .04 + S * .075); g.textAlign = 'center'; return;
  }
  if (kind === 'cam') { const k = g.createLinearGradient(0, 0, 0, h); k.addColorStop(0, '#5aa6df'); k.addColorStop(.6, '#fbd9a0'); k.addColorStop(.62, '#3c7a4a'); k.addColorStop(1, '#1d4a2b'); g.fillStyle = k; g.fillRect(0, 0, w, h); for (let L = 0; L < 3; L++) { g.fillStyle = ['#7ea1b8', '#4d7890', '#2c5b63'][L]; g.beginPath(); g.moveTo(0, h * .63); for (let i = 0; i <= 8; i++) g.lineTo(w * i / 8, h * (.34 + L * .09 + r() * .16)); g.lineTo(w, h * .63); g.fill(); } g.fillStyle = 'rgba(200,230,245,.85)'; g.beginPath(); g.ellipse(w * .6, h * .8, w * .32, h * .07, 0, 0, 7); g.fill();
    g.strokeStyle = 'rgba(255,255,255,.35)'; g.lineWidth = 1; for (let i = 1; i < 3; i++) { g.strokeRect(w * i / 3, -2, .1, h + 4); g.strokeRect(-2, h * i / 3, w + 4, .1); } g.strokeStyle = '#ffe14d'; g.lineWidth = S * .008; const a = S * .12, cx = w * .46, cy = h * .46; for (const s of [-1, 1]) for (const t of [-1, 1]) { g.beginPath(); g.moveTo(cx + s * a, cy + t * a * .5); g.lineTo(cx + s * a, cy + t * a); g.lineTo(cx + s * a * .5, cy + t * a); g.stroke(); } g.fillStyle = 'rgba(0,0,0,.4)'; g.fillRect(0, h - S * .11, w, S * .11); g.fillStyle = '#fff'; g.font = F(S * .058, 600); g.fillText('1/250   F2.8   ISO 100', w / 2, h - S * .035); g.fillStyle = '#e2402f'; g.beginPath(); g.arc(w * .06, S * .09, S * .025, 0, 7); g.fill(); g.fillStyle = '#fff'; g.textAlign = 'left'; g.fillText('00:12', w * .06 + S * .05, S * .11); return; }
  if (e === 1) { // passive LCD: one ink colour on a tinted panel
    g.fillStyle = bg; g.fillRect(0, 0, w, h); g.fillStyle = 'rgba(0,0,0,.05)'; for (let i = 0; i < w; i += 5) g.fillRect(i, 0, 1, h); for (let i = 0; i < h; i += 5) g.fillRect(0, i, w, 1); g.fillStyle = g.strokeStyle = fg;
    if (kind === 'desk') { g.fillRect(0, 0, w, S * .1); g.fillStyle = bg; g.textAlign = 'left'; g.font = F(S * .075, 700); g.fillText('Desk   File   Edit   Tools', w * .03, S * .075); g.fillStyle = g.strokeStyle = fg; const n = w > h ? 4 : 3, q = S * .17; ['Notes', 'Mail', 'Dates', 'Calc', 'Files', 'Phone', 'Fax', 'Setup'].slice(0, w > h * 1.6 ? 8 : 6).forEach((t, i) => { const c = w > h * 1.6 ? 4 : 3, x = w * (i % c + .5) / c, y = h * .27 + (i / c | 0) * h * .38; g.lineWidth = S * .014; g.strokeRect(x - q * .6, y - q * .5, q * 1.2, q); glyph(g, [14, 2, 14, 17, 19, 0, 2, 7][i], x, y, q * .36, fg); g.fillStyle = fg; g.font = F(S * .065, 600); g.fillText(t, x, y + q * .95); g.textAlign = 'center'; }); g.fillRect(0, h * .91, w, 2); g.font = F(S * .06, 600); g.fillText('12:45   Tue 12 Nov 1996', w / 2, h * .975); return; }
    const u = Math.min(S, h * 1.1); g.font = F(u * .1, 700); for (let i = 0; i < 5; i++) { g.fillRect(w * .05, h * .8 - i * h * .115, u * (.03 + i * .012), h * .07); g.fillRect(w * .95 - u * (.03 + i * .012), h * .8 - i * h * .115, u * (.03 + i * .012), h * .07); } g.fillText('HOMENET', w / 2, h * .22); if (h > w * .5) { g.font = F(u * .24, 700); g.fillText('12:45', w / 2, h * .52); g.font = F(u * .09, 600); g.fillText('Tue 12 Nov', w / 2, h * .67); } g.font = F(u * .105, 700); g.fillText('Menu', w * .3, h * .93); g.fillText('Names', w * .7, h * .93); glyph(g, 1, w * .84, h * .2, u * .045, fg); return; }
  paper(g, w, h, e, bg, fg);
  if (kind === 'watch') { g.lineCap = 'round'; g.lineWidth = S * .035; for (let i = 0; i < 3; i++) { const R = S * (.44 - i * .05); g.strokeStyle = 'rgba(255,255,255,.14)'; g.beginPath(); g.arc(w / 2, h / 2, R, 0, 7); g.stroke(); g.strokeStyle = cols[[0, 2, 6][i]]; g.beginPath(); g.arc(w / 2, h / 2, R, -1.57, 2.6 - i * 1.1); g.stroke(); } g.fillStyle = tx; g.font = F(S * .21, 600); g.fillText('10:09', w / 2, h * .55); g.font = F(S * .06, 600); g.fillText('TUE 12', w / 2, h * .38); glyph(g, 15, w / 2 - S * .08, h * .655, S * .032, '#ff5a78'); g.fillStyle = tx; g.fillText('72', w / 2 + S * .03, h * .675); return; }
  if (kind === 'cover') { g.fillStyle = 'rgba(0,0,0,.25)'; g.fillRect(0, 0, w, h); g.fillStyle = '#fff'; g.font = F(S * .3, e > 3 ? 400 : 700); g.fillText('9:41', w / 2, h * .5, w * .86); g.font = F(S * .11, 600); g.fillText('Tue 12 Nov', w / 2, h * .5 + S * .16); const y = h * .5 + S * .3; glyph(g, 1, w / 2 - S * .14, y, S * .045, '#fff'); glyph(g, 0, w / 2, y, S * .045, '#fff'); glyph(g, 4, w / 2 + S * .14, y, S * .045, '#fff'); return; }
  if (kind === 'desk') {
    const W = (x, y, a, b, c, t) => { g.save(); g.shadowColor = 'rgba(0,0,0,.4)'; g.shadowBlur = S * .03; g.fillStyle = e < 3 ? '#eef1f4' : e === 6 ? '#ffffffee' : '#171d28f2'; rrc(g, x, y, a, b, e < 4 ? 4 : S * .022); g.restore(); const H = S * .06; g.fillStyle = e < 4 ? c : e === 6 ? '#e6ecef' : '#222a37'; rrc(g, x, y, a, H, e < 4 ? 4 : S * .022); if (e < 4) { g.fillStyle = '#d8402f'; g.fillRect(x + a - H * .8, y + H * .2, H * .6, H * .6); g.fillStyle = '#fff'; } else { ['#ff5f57', '#febc2e', '#28c840'].forEach((q, i) => { g.fillStyle = q; g.beginPath(); g.arc(x + H * (.5 + i * .42), y + H * .5, H * .14, 0, 7); g.fill(); }); g.fillStyle = e === 6 ? '#345' : '#cfd6df'; } g.font = F(S * .032, 600); g.textAlign = 'left'; g.fillText(t, x + (e < 4 ? H * .3 : H * 1.8), y + H * .68); g.textAlign = 'center'; };
    W(w * .07, h * .12, w * .5, h * .6, '#2f6fd0', 'Notes.txt'); g.fillStyle = e < 3 || e === 6 ? '#555c66' : '#9fb0c4'; for (let i = 0; i < 9; i++) { g.fillStyle = e > 3 && e !== 6 ? cols[(i * 3 + 2) % 7] : '#7b838d'; const n = 1 + (r() * 3 | 0); let x = w * (.1 + (i % 4 ? .02 : 0)); for (let k = 0; k <= n; k++) { const a = w * (.03 + r() * .08); g.fillRect(x, h * .24 + i * h * .048, a, h * .014); x += a + w * .01; } }
    W(w * .42, h * .28, w * .5, h * .52, '#3a9a5c', 'Photos'); const px = w * .435, py = h * .28 + S * .075, pw = w * .47, ph = h * .52 - S * .09, k = g.createLinearGradient(0, py, 0, py + ph); k.addColorStop(0, '#4f8fd0'); k.addColorStop(.6, '#f7c68b'); k.addColorStop(1, '#3a5a4a'); g.fillStyle = k; g.fillRect(px, py, pw, ph); g.fillStyle = '#2c4a63'; g.beginPath(); g.moveTo(px, py + ph * .8); g.lineTo(px + pw * .3, py + ph * .35); g.lineTo(px + pw * .5, py + ph * .62); g.lineTo(px + pw * .72, py + ph * .28); g.lineTo(px + pw, py + ph * .75); g.lineTo(px + pw, py + ph); g.lineTo(px, py + ph); g.fill();
    if (e < 4) { const q = g.createLinearGradient(0, h * .925, 0, h); q.addColorStop(0, e === 2 ? '#3f86ea' : '#3a4250'); q.addColorStop(1, e === 2 ? '#1d4fae' : '#101318'); g.fillStyle = q; g.fillRect(0, h * .925, w, h * .075); g.fillStyle = e === 2 ? '#3fa53a' : '#2a6fc0'; rrc(g, 0, h * .925, w * .11, h * .075, h * .02); g.fillStyle = '#fff'; g.font = F(h * .045, 700); g.fillText('Start', w * .055, h * .978); g.fillText('9:41', w * .95, h * .978); for (let i = 0; i < 4; i++) appIcon(g, e, [5, 2, 4, 19][i], w * (.14 + i * .05), h * .935, h * .055); }
    else { g.fillStyle = 'rgba(0,0,0,.35)'; g.fillRect(0, 0, w, h * .04); g.fillStyle = '#fff'; g.font = F(h * .028, 600); g.textAlign = 'left'; g.fillText('Desk   File   Edit   View   Window', w * .02, h * .03); g.textAlign = 'right'; g.fillText('Tue 9:41', w * .98, h * .03); g.textAlign = 'center'; const s = h * .075, n = 9; card(w / 2 - n * s * .6 - s * .15, h * .885, n * s * 1.2 + s * .1, s * 1.3, .03, 'rgba(255,255,255,.28)'); for (let i = 0; i < n; i++) appIcon(g, Math.min(e, 5), [5, 2, 1, 8, 4, 9, 14, 13, 7][i], w / 2 + (i - n / 2) * s * 1.2 + s * .1, h * .885 + s * .15, s); } return; }
  if (kind === 'music') { const a = w > h ? h * .56 : Math.min(w * .72, h * .46), wide = w > h * 1.25, x = wide ? w * .07 : (w - a) / 2, y = wide ? h * .16 : h * .11; const k = g.createLinearGradient(x, y, x + a, y + a); k.addColorStop(0, '#ff8a3d'); k.addColorStop(.5, '#e0408a'); k.addColorStop(1, '#3a2a9c'); g.fillStyle = k; rrc(g, x, y, a, a, S * .03); g.save(); g.beginPath(); g.rect(x, y, a, a); g.clip(); g.strokeStyle = 'rgba(255,255,255,.55)'; g.lineWidth = a * .02; for (let i = 0; i < 7; i++) { g.beginPath(); g.arc(x + a * .5, y + a * .62, a * (.08 + i * .08), PI, 0); g.stroke(); } g.fillStyle = '#ffe9b0'; g.beginPath(); g.arc(x + a * .5, y + a * .62, a * .07, 0, 7); g.fill(); g.restore();
    const cx = wide ? (x + a + w) / 2 : w / 2, q = wide ? S * .1 : S * .085, ty = wide ? h * .34 : y + a + q * 1.3, cw = wide ? w - x - a - w * .12 : w * .8; g.fillStyle = tx; g.font = F(q, 700); g.fillText('Bench Beats', cx, ty, cw); g.font = F(q * .65); g.globalAlpha = .75; g.fillText('The Solder Kings', cx, ty + q, cw); g.globalAlpha = 1; const by = ty + q * 1.8; g.fillStyle = tx; g.globalAlpha = .3; rrc(g, cx - cw / 2, by, cw, S * .012, 2); g.globalAlpha = 1; rrc(g, cx - cw / 2, by, cw * .4, S * .012, 2); g.beginPath(); g.arc(cx - cw * .1, by + S * .006, S * .016, 0, 7); g.fill(); const py = by + q * 1.5, tri = (X, d, s) => { g.beginPath(); g.moveTo(X - d * s * .5, py - s * .6); g.lineTo(X + d * s * .6, py); g.lineTo(X - d * s * .5, py + s * .6); g.fill(); }; if (py + q * .6 < h) { g.fillRect(cx - q * .3, py - q * .5, q * .2, q); g.fillRect(cx + q * .1, py - q * .5, q * .2, q); for (const d of [-1, 1]) { tri(cx + d * q * 1.6, d, q * .6); tri(cx + d * q * 2.1, d, q * .6); } } return; }
  // ---- phone and tablet home screens
  const wide = w > h, tight = Math.max(w, h) / S < 1.35, nx = wide ? tight ? 5 : 7 : e === 2 ? 3 : 4, m = S * .06, lab = e < 6;
  if (e >= 7) { g.save(); g.translate(w / 2, h * .46); g.strokeStyle = fg; for (let i = 0; i < 14; i++) { g.globalAlpha = .16 + i * .035; g.lineWidth = 1.2; g.beginPath(); g.ellipse(0, 0, S * .36, S * (.03 + i * .024), i * .22, 0, 7); g.stroke(); } g.globalAlpha = 1; const k = g.createRadialGradient(0, 0, 0, 0, 0, S * .16); k.addColorStop(0, '#fff'); k.addColorStop(.25, fg); k.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = k; g.beginPath(); g.arc(0, 0, S * .16, 0, 7); g.fill(); g.restore(); g.fillStyle = '#fff'; g.font = F(S * .15, 300); g.fillText('9:41', w / 2, h * .17); g.font = F(S * .048, 400); g.globalAlpha = .75; g.fillText(e === 7 ? '12 Nov 2070   orbit clear' : 'we are listening', w / 2, h * .17 + S * .075); g.globalAlpha = 1; for (let i = 0; i < 4; i++) { const x = w / 2 + (i - 1.5) * S * .19, y = h * .83; g.strokeStyle = 'rgba(255,255,255,.35)'; g.lineWidth = 1.5; g.beginPath(); g.arc(x, y, S * .068, 0, 7); g.stroke(); glyph(g, [0, 1, 6, 4][i], x, y, S * .032, '#fff'); } return; }
  bars(g, w, h, e, e < 4 ? '#fff' : tx); let y = S * .1; const ic = e === 2 ? [0, 1, 4, 3, 12, 2, 9, 18, 7, 19, 10, 17] : [1, 9, 8, 3, 11, 10, 6, 13, 14, 16, 15, 12, 17, 7, 18, 19];
  if (e === 2) { g.fillStyle = '#fff'; g.strokeStyle = 'rgba(0,40,90,.7)'; g.lineWidth = 3; g.font = F(S * .15, 700); y = S * .23; if (h > S * .95) { g.strokeText('9:41', w / 2, y); g.fillText('9:41', w / 2, y); y += S * .05; } else y = S * .12; }
  if (e === 4 && !wide) { g.fillStyle = '#fff'; g.font = F(S * .23, 300); g.fillText('9:41', w / 2, h * .17); g.font = F(S * .055, 400); g.fillText('TUESDAY, 12 NOVEMBER', w / 2, h * .17 + S * .085); y = h * .17 + S * .15; }
  if (e === 5 && !tight) { const a = wide ? h * .3 : (w - m * 3) / 2, b = wide ? a : a * .86, wx = m; card(wx, y, a, b); g.fillStyle = tx; g.textAlign = 'left'; g.font = F(a * .3, 400); g.fillText('21\u00b0', wx + a * .1, y + b * .4); g.font = F(a * .105, 600); g.fillText('Partly cloudy', wx + a * .1, y + b * .62); g.fillText('H 24  L 13', wx + a * .1, y + b * .8); glyph(g, 11, wx + a * .77, y + b * .27, a * .13, '#fff'); const c = m * 2 + a; card(c, y, a, b); g.lineCap = 'round'; for (let i = 0; i < 2; i++) { const X = c + a * (.29 + i * .42), Y = y + b * .5, R = a * .15; g.lineWidth = a * .045; g.strokeStyle = 'rgba(255,255,255,.25)'; g.beginPath(); g.arc(X, Y, R, 0, 7); g.stroke(); g.strokeStyle = cols[2 + i * 4]; g.beginPath(); g.arc(X, Y, R, -1.57, 1.8 + i * 1.6); g.stroke(); glyph(g, i ? 4 : 10, X, Y, a * .065, tx); g.textAlign = 'center'; g.fillStyle = tx; g.font = F(a * .1, 600); g.fillText(i ? '88%' : '54%', X, y + b * .87); } y += b + S * .05; }
  if (e === 6) { g.fillStyle = tx; g.textAlign = 'left'; const mm = S * .08; if (!tight) { g.font = F(S * .1, 400); g.fillText('Good morning', mm, y + S * .13); g.font = F(S * .05, 400); g.globalAlpha = .7; g.fillText('Tuesday 12, light rain at noon', mm, y + S * .2, w - mm * 2); g.globalAlpha = 1; y += S * .26; } card(mm, y, w - mm * 2, S * .2, .1); const k = g.createRadialGradient(mm + S * .1, y + S * .09, 0, mm + S * .1, y + S * .1, S * .065); k.addColorStop(0, '#fff'); k.addColorStop(.5, '#39d0dc'); k.addColorStop(1, '#7a6be0'); g.fillStyle = k; g.beginPath(); g.arc(mm + S * .1, y + S * .1, S * .062, 0, 7); g.fill(); g.fillStyle = tx; g.font = F(S * .052, 600); g.fillText('Ask me anything', mm + S * .19, y + S * .115); y += S * .26; g.textAlign = 'center'; }
  const dockH = e === 2 ? S * .1 : S * (wide ? .17 : .24), bot = h - dockH - (e === 5 ? S * .05 : 0), s = (w - m * 2) / nx * (wide ? .5 : .66), st = (w - m * 2) / nx, ry = s * (lab ? 1.42 : 1.3); let n = 0; const rows = Math.max(1, Math.min(e === 4 ? 3 : 4, Math.floor((bot - y) / ry))), y0 = e === 2 || e === 3 ? y + Math.max(0, (bot - y - rows * ry) * .3) : e === 4 ? bot - rows * ry : y;
  for (let j = 0; j < rows; j++) for (let i = 0; i < nx; i++) { const k = ic[n++ % ic.length], x = m + st * (i + .5) - s / 2, Y = y0 + j * ry; appIcon(g, e, k, x, Y, s); if (lab) { g.save(); if (e < 4) { g.shadowColor = '#000'; g.shadowBlur = 3; } g.fillStyle = e < 4 ? '#fff' : tx; g.font = F(s * .235, 600); g.fillText(APPN[k], x + s / 2, Y + s * 1.25); g.restore(); } }
  if (e === 2) { g.fillStyle = 'rgba(10,40,90,.6)'; g.fillRect(0, h - dockH, w, dockH); g.fillStyle = '#fff'; g.font = F(dockH * .6, 700); g.textAlign = 'left'; g.fillText('Menu', S * .04, h - dockH * .3); g.textAlign = 'right'; g.fillText('Names', w - S * .04, h - dockH * .3); return; }
  if (e === 3) { const k = g.createLinearGradient(0, bot, 0, h); k.addColorStop(0, 'rgba(255,255,255,.4)'); k.addColorStop(.5, 'rgba(160,170,185,.35)'); k.addColorStop(.51, 'rgba(60,66,78,.5)'); k.addColorStop(1, 'rgba(20,24,30,.6)'); g.fillStyle = k; g.fillRect(0, bot, w, h); } else if (e > 4) card(m * .7, bot, w - m * 1.4, dockH - (e === 6 ? S * .04 : 0), e === 6 ? .11 : .09);
  const D_ = [0, 2, 5, 4, 3, 13, 8], sd = Math.min(s, dockH * .7); for (let i = 0; i < nx; i++) appIcon(g, e, D_[i], m + st * (i + .5) - sd / 2, bot + (dockH - (e === 6 ? S * .04 : 0) - sd) / 2, sd); if (e === 5) { g.fillStyle = tx; rrc(g, w / 2 - S * .17, h - S * .024, S * .34, S * .011, S * .005); }
}
// Lit screen (rad: corner radius, or a Shape). Material is per-device so it can be switched on.
function screen(w, h, e, kind, rad = .03) {
  const k = 640 / Math.max(w, h), cw = Math.max(32, w * k | 0), ch = Math.max(32, h * k | 0);
  const m = new T.MeshStandardMaterial({color: '#050608', roughness: .12, metalness: .2, emissive: '#fff', emissiveIntensity: 0, emissiveMap: canvasTex(['os', e, kind, cw, ch, curWall].join(), cw, ch, (g, a, b) => drawOS(g, a, b, e, kind)), transparent: e === 7, opacity: e === 7 ? .8 : 1, side: 2});
  const ge = new T.ShapeGeometry(rad.getPoints ? rad : rr(w, h, rad), 8), P = ge.attributes.position, uv = ge.attributes.uv; for (let i = 0; i < P.count; i++) uv.setXY(i, P.getX(i) / w + .5, P.getY(i) / h + .5);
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
