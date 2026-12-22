// Every device in the game. make(type, era, opt) returns a Dev: an ordered list of build steps plus the finished 3D object.
// how many rear cameras a device can have; one is all you got before the modern era
const camMax = (k, e) => k !== 'phone' && k !== 'tablet' || e < 4 ? 0 : e === 4 ? k === 'phone' ? 3 : 2 : 5;
// Screen size [w, h, x, y, r] for the player's bezel choice inside a w by h front. Margins that hold buttons or a speaker stay.
const BEZ = [0, .02, .05, .1, .17];
const bezel = (D, s, w, h, min = 0, R = 0) => { const k = D.opt.bz; if (D.e < 3) return s; D.can_bz = 1; if (!k) return s; const f = Math.max(BEZ[k], min), y = s[3] || 0, t = h / 2 - y - s[1] / 2, b = h / 2 + y - s[1] / 2, q = m => m > .15 ? Math.max(m, f) : f, T_ = q(t), B__ = q(b); return [w - f * 2, h - T_ - B__, 0, (B__ - T_) / 2, Math.max(.015, Math.min(T_, B__) > .15 ? s[4] || .015 : Math.max(s[4] || .015, R - f * .8))]; };
class Dev {
  constructor(type, e, opt = {}) {
    const cm = camMax(type, e); if (opt.cams > cm) opt = {...opt, cams: cm};
    this.type = type; this.e = e; this.f = opt.f || 0; // f = form variant (phones have 4 per era)
    this.E = ERAS[e]; this.opt = opt; this.g = opt.g || [0, 0, 0, 0]; this.rk = opt.rs == null ? 1 : opt.rs;
    this.root = new T.Group(); this.steps = []; this.parts = []; this.spins = []; this.screens = []; this.holos = []; this.fold = null; this.sealed = false; this.seed = e * 11 + type.length * 5;
    this.view = {yaw: 0, pitch: -.35}; this.fin = {yaw: PI, pitch: -.3}; this.extra = new T.Group(); this.extra.visible = false; this.root.add(this.extra);
    const c = opt.color || this.E.body, f = opt.fin, d = [0, [0, .6], [0, .22], [.1, .14], [.85, .35], [.4, .5], [0, .2], 'x', [.6, .18]][e], q = f || d;
    this.body = q === 'x' ? mat(c, .05, .08, {transparent: true, opacity: .42, side: 2, depthWrite: false}) : mat(c, q[0], q[1]);
    const F = FRAMES[opt.fr]; this.trim = F ? mat(opt.trim || F[0], F[1], F[2]) : mat(opt.trim || this.E.trim, e === 1 ? 0 : .8, .3);
  }
  part(name, o, pos, x = {}) {
    const key = name, nm = this.opt.nm; if (nm) for (const [re, k] of [[/^(Display panel|Left display|Touch screen|Light field panel)/, 'disp'], [/^(Memory$|Memory stick A)/, 'ram'], [/(Video|Graphics|Reality) card/, 'gpu'], [/^(Hard drive|Storage|SSD|Storage crystal|Disc drive)$/, 'store'], [/^(Camera|Image sensor|Camera gimbal)$/, 'cam'], [/^(Speaker|Woofer)$/, 'audio'], [/^(Heatsink|Cooler|Liquid cooler|Heat pipe and fan)$/, 'cool'], [/^(Power supply|Power module)$/, 'batt'], [/CPU$|processor$|^Audio chip|^Flight chip/, 'chip'], [/^(Back cover|Back glass|Bottom cover|Top shell|Top cover)$/, 'shell']]) if (nm[k] && re.test(name)) name = nm[k] + (k === 'shell' ? ' back' : '');
    if (o instanceof Bag) o = o.build();
    const p = {name, key, obj: o, home: new T.Vector3(...pos), i: this.parts.length, gut: this._g, ...x}; o.position.copy(p.home); o.userData.part = p;
    o.traverse(m => { if (m.userData.screen) this.screens.push(m.userData.screen); if (m.userData.spin) this.spins.push(m.userData.spin); m.userData.p = p; });
    const bb = new T.Box3().setFromObject(o); p.size = bb.getSize(new T.Vector3()); p.c = bb.getCenter(new T.Vector3()).sub(p.home);
    this.root.add(o); this.parts.push(p);
    if (!x.base) this.steps.push({t: 'place', name, p, view: x.view, tip: x.tip}); return p;
  }
  base(name, o, pos = [0, 0, 0]) { return this.part(name, o, pos, {base: 1}); }
  _multi(t, name, objs, x) { const g = new T.Group(); objs.forEach(o => g.add(o)); this.root.add(g); const p = {name, obj: g, home: new T.Vector3(), i: this.parts.length, gut: this._g, cab: t === 'cable', tool: 1, c: new T.Vector3(), size: new T.Vector3(1, 1, 1)}; this.parts.push(p); this.steps.push({t, name, p, items: objs, ...x}); return p; }
  screws(name, pts, r = .06, x = {}) {
    if (this.e > 6) name = name.replace('Screw', 'Lock');
    const o = pts.map(q => { const b = screwObj(r, this.e).build(); o3(b, q); return b; });
    return this._multi('screw', name, o, {pts, ...x});
  }
  solder(name, pts, closed, x = {}) {
    const cur = new T.CatmullRomCurve3(pts.map(q => new T.Vector3(...q)), !!closed, 'catmullrom', .05), n = 26, path = cur.getSpacedPoints(closed ? n : n - 1).slice(0, n);
    const len = cur.getLength(), r = Math.max(.02, Math.min(.034, len / n * .42)), me = new T.Mesh(solderGeo(path, r, !!closed), this.e > 5 ? glow(this.E.glow, 1.5) : solderM); me.material.side = 2;
    return this._multi('solder', this.e > 5 ? name.replace('Solder', 'Fuse') : name, [me], {path, r, closed: !!closed, ...x});
  }
  cable(name, a, b, col = '#d3392f', r = .028, x = {}) {
    // ribbons, flex and data cables are flat; mains and CPU power cables are bundles; the rest are single wires
    const flat = /ribbon|flex|display|drive cable|floppy|antenna/i.test(name) || /battery/i.test(name) && this.e > 2; if (flat) { if (col === '#d3392f' || col === '#c98a2b') col = this.e > 3 ? '#2a2723' : '#c98a2b'; r = -r; } else if (/power cable/i.test(name)) r = 1 + r * .55;
    const W = Math.abs(r > 1 ? (r - 1) * 2 : r), P = x.port ? PORTS[x.port] : flat ? {w: W * 5.7, h: .07, n: 8, rows: 1} : /power/i.test(name) ? PORTS.pow : /battery/i.test(name) ? PORTS.jst : PORTS.wire, m = flat ? flexMat(col) : mat(col, 0, .45);
    // plugs sit square on the board, with the cable coming out of the side that faces where it is going
    const snap = (p, q, ax) => { const X = q[0] - p[0], Y = q[1] - p[1], h = ax ? ax === 'x' : Math.abs(X) > Math.abs(Y); return h ? (X >= 0 ? 0 : PI) : (Y >= 0 ? PI / 2 : -PI / 2); }, da = x.da == null ? snap(a, b, x.axa) : x.da, db = x.db == null ? snap(b, a, x.axb) : x.db, out = P.h / 2 + .06;
    const me = new T.Mesh(cableGeo(a, b, r, .28, da, db, out), m); me.castShadow = true; const pm = x.pm || (flat ? mat('#3a3d44', 0, .5) : white), sm = x.sm || (flat ? mat('#d9d4c6', 0, .5) : mat('#e8e2d0', 0, .55)), at = (o, q, g, dz = 0) => { o.rotation.z = g - PI / 2; o3(o, [q[0], q[1], q[2] + dz]); return o; };
    const plugs = [at(plugObj(P, pm), a, da), at(plugObj(P, pm), b, db)], sk = at(portObj(P, sm), b, db, -.012), sa = at(portObj(P, sm), a, da, -.012);
    const p = this._multi('cable', name, [me, ...plugs, sk, sa], {a, b, r, m, da, db, out, ...x}); return p;
  }
  paint(mode, name, w, h, pos, front) {
    const nx = Math.max(4, Math.round(w / Math.max(w, h) * 9)), ny = Math.max(4, Math.round(h / Math.max(w, h) * 9)), cells = [];
    for (let i = 0; i < nx; i++) for (let j = 0; j < ny; j++) cells.push([pos[0] + ((i + .5) / nx - .5) * w, pos[1] + ((j + .5) / ny - .5) * h]);
    const s = Math.min(w / nx, h / ny), ge = new T.SphereGeometry(s * (mode === 'paste' ? .66 : .3), 8, 6); ge.scale(1, 1, mode === 'paste' ? .14 : .05);
    const im = new T.InstancedMesh(ge, mode === 'paste' ? mat(this.e > 5 ? this.E.glow : '#b9bdc4', .2, .5) : mat('#d8cdb6', 0, 1), cells.length); im.frustumCulled = false;
    const M4 = new T.Matrix4(); const set = (i, k) => { const q = k ? 1 : 0; M4.makeScale(q, q, q); M4.setPosition(cells[i][0] + (mode === 'paste' ? 0 : s * .3 * Math.sin(i * 9)), cells[i][1] + (mode === 'paste' ? 0 : s * .3 * Math.cos(i * 5)), pos[2]); im.setMatrixAt(i, M4); im.instanceMatrix.needsUpdate = true; };
    cells.forEach((c, i) => set(i, mode === 'paste'));
    this._multi(mode, name, [im], {cells, set, s, w, h, pos, view: front ? 'front' : null, ex0: 1});
  }
  // hide internals behind a closed cover so thin devices look clean
  seal(on) { if (this.sealed === on || this.type === 'pc' || this.type === 'drone') return; this.sealed = on; const clear = this.body.transparent; this.parts.forEach(p => { if (p.cab && !(clear && p.flap) || p.gut && p.name !== 'Camera' && p.name !== (this.opt.nm || {}).cam && (!clear || /shield/i.test(p.name))) p.obj.visible = !on; }); }
  boot(pos, view = 'front') { this.pwr = pos; this.steps.push({t: 'boot', name: 'Power on', pos, view}); return this; }
  holo(o, x, y, z) { o.position.set(x, y, z * .75); o.children.forEach(c => c.scale.setScalar(.72)); o.visible = false; this.root.add(o); this.holos.push(o); }
  // k 0..1: switch screens and lights on
  power(k) { this.screens.forEach(s => s.emissiveIntensity = k * (this.e === 1 ? .8 : 1)); this.holos.forEach(h => { h.visible = k > .02; h.scale.setScalar(Math.max(.01, k)); }); }
  tick(t, k) { if (this.anim) this.anim(t, k); if (k > 0) { this.spins.forEach(s => s.rotation.z = t * 9); this.holos.forEach((h, i) => { h.rotation.y = t * .9; h.children.forEach((c, j) => { if (j) c.rotation.x = t * (.5 + j * .3); }); }); } }
  explode(k) { const n = this.parts.length; this.parts.forEach(p => { const d = p.view === 'front' ? -1 : 1; p.obj.position.set(p.home.x + (p.ex ? p.ex[0] * k : 0), p.home.y + (p.ex ? p.ex[1] * k : 0), p.home.z + d * k * (p.xi ?? p.i) * 3.4 / n * (p.ex ? .3 : 1)); }); }
  dispose() { this.root.traverse(o => { if (o.geometry) o.geometry.dispose(); }); this.screens.forEach(s => s.dispose()); }
}
const clamp_ = (v, a, b) => Math.max(a, Math.min(b, v)), o3 = (o, q) => { o.position.set(...q); return o; };
const turnY = (o, a) => { o.rotation.y = a; return o; };
const hole = (w, h, r, x = 0, y = 0) => shift(rr(w, h, r), x, y), hcirc = (R, x = 0, y = 0) => shift(ngon(R, 32), x, y);
function holoObj(c, s = .5, kind = 0) { const g = new T.Group(), m = mat(c, 0, .3, {emissive: c, emissiveIntensity: 1.2, transparent: true, opacity: .55, wireframe: true, depthWrite: false}); g.add(new T.Mesh(kind ? new T.TorusKnotGeometry(s * .5, s * .16, 60, 8) : new T.IcosahedronGeometry(s, 1), m)); for (let i = 0; i < 3; i++) { const r = new T.Mesh(new T.TorusGeometry(s * (1.2 + i * .16), .012, 6, 50), glow(c, 1.8)); r.rotation.y = i; g.add(r); } return g; }

// Board, chip, battery, cables and small modules laid out along the long side of a rectangle.
// o.k < 1 flattens everything for thin devices (heights shrink, layout stays)
function guts(D, o) { D._g = 1; const k = o.k || 1; if (k < 1) { const P0 = D.part, M0 = D._multi, z = v => o.z + (v - o.z) * k; D.part = (n, ob, p, x) => Dev.prototype.part.call(D, n, squash(ob, k), [p[0], p[1], z(p[2])], x); for (const f of ['screws', 'solder', 'cable']) D[f] = (n, a, b, ...r) => f === 'cable' ? Dev.prototype.cable.call(D, n, [a[0], a[1], z(a[2])], [b[0], b[1], z(b[2])], ...r) : Dev.prototype[f].call(D, n, a.map(q => [q[0], q[1], z(q[2])]), b, ...r); guts_(D, o); for (const f of ['part', 'screws', 'solder', 'cable']) delete D[f]; } else guts_(D, o); D._g = 0; }
function squash(o, k) { if (o instanceof Bag) o = o.build(); o.traverse(m => { if (m.isMesh) m.geometry.scale(1, 1, k); m.position.z *= k; if (m.userData.comps) m.userData.comps.k = k; }); return o; }
function motor(r, e) { // coin motor, or a linear haptic engine from era 4
  const b = bag(); if (e < 4) { skin(b, {R: r, n: 30}, [[.01, -.045], [0, -.035], [0, .03], [.012, .045]], steel); b.cyl(r * .3, .004, dark, 0, 0, .046).box(r * .5, r * .9, .02, mat('#c98a2b', 0, .5), 0, -r * 1.05, -.03); for (const s of [-1, 1]) b.cyl(.01, r * .8, mat(s > 0 ? '#c8372c' : '#25457e', 0, .5), s * .025, -r * .9, -.01, 'y', 6); return b; }
  skin(b, {w: r * 2.4, h: r * 1.7, r: .03, k: 3}, [[.012, -.05], [0, -.038], [0, .038], [.012, .05]], mat('#c3c8ce', .95, .3)); b.plane(r * 1.6, r * .9, decal(['HAPTIC', 'X-AXIS 150 Hz'], '#4a4f56', 256, 128), 0, 0, .051); for (const s of [-1, 1]) b.rbox(r * .3, r * .5, .02, .03, steel, s * r * 1.3, 0, -.035, .004); return b; }
function guts_(D, o) {
  const e = D.e, L = o.h >= o.w, len = L ? o.h : o.w, wid = L ? o.w : o.h, ox = o.x || 0, oy = o.y || 0, z = o.z, k0 = o.k || 1;
  const P = (u, v, w = 0) => L ? [ox + v * wid, oy + u * len, z + w] : [ox + u * len, oy + v * wid, z + w], Q = (a, b) => L ? [b * wid, a * len] : [a * len, b * wid];
  const [bw, bh] = Q(.44, .96), s = Math.min(bw, bh) * .4, b0 = P(.27, 0, .05), cp = P(.19, .06, .05), rel = [cp[0] - b0[0], cp[1] - b0[1]];
  const camP = P(.41, -.27, .16), cr = Math.min(wid * .17, .24);
  const keep = [[...rel, s * .72, s * .72]]; if (o.cam) keep.push([camP[0] - b0[0], camP[1] - b0[1], cr * 1.1, cr * 1.1]);
  D.part('Main board', socket(pcb(bw, bh, e, D.seed, keep), ...rel, s), b0);
  D.part(D.E.chip, cpu(s, e, D.g[0]), [cp[0], cp[1], z + .13], {spin: 1});
  const k = s * .62; D.solder('Solder the chip', [[-k, -k], [k, -k], [k, k], [-k, k]].map(q => [cp[0] + q[0], cp[1] + q[1], z + .1]), 1);
  const [cw, ch] = Q(.42, .92), bd = Math.min(o.d * .62, .32); const bp = P(-.17, 0, bd / 2 + .02);
  D.part(D.E.cell, cell(cw, ch, bd, e, D.g[2]), bp);
  D.cable('Battery cable', P(-.02, .3, bd + .02), P(.09, .34, .1));
  if (o.bottom !== 0) { const [sw, sh] = Q(.09, .5); D.part('Speaker', speaker(L ? sw : sh, L ? sh : sw, e), P(-.44, -.2, .07), L ? {} : {}); if (!L) D.parts[D.parts.length - 1].obj.rotation.z = PI / 2; }
  if (o.motor) { D.part('Vibration motor', motor(Math.min(wid * .1, .17), e), P(-.44, .28, .07)); }
  if (o.flex) D.cable('Display flex cable', P(-.4, .02, .1), P(.08, -.36, .1), e > 5 ? D.E.glow : '#c98a2b', .035);
  if (o.cam === 2) D.clip = [camP[0], camP[1], z + .1 * (k0 < 1 ? k0 : 1)];
  if (o.cam === 1) { const b = bag(); skin(b, {w: cr * 2.1, h: cr * 2.1, r: .04, k: 3}, [[.01, -.1], [0, -.09], [0, -.02], [.02, 0]], mat('#55585e', .7, .4)); b.box(cr * .9, cr * .6, .012, mat('#c98a2b', .1, .4), cr * .6, -cr * 1.2, -.09).box(cr * .8, cr * .3, .03, dark, cr * .6, -cr * 1.45, -.08); lens(b, cr * .85, .16, 0, 0, 0, e); D.part('Camera', b, camP); }
  if (o.shield !== 0) { const [w2, h2] = Q(.2, .9), c = P(.19, 0, .2); const sb = bag(), sm = e > 6 ? gold : mat('#b9bec5', .95, .36), g3 = Math.min(w2, h2); skin(sb, {w: w2, h: h2, r: .04, k: 4}, [[0, -.05], [0, .004], [.012, .016]], sm); for (const q of [-1, 1]) L ? sb.box(w2 * .012, h2 * .5, .002, dark, q * w2 * .3, 0, .0165) : sb.box(w2 * .5, h2 * .012, .002, dark, 0, q * h2 * .3, .0165);
    sb.plane(g3 * .62, g3 * .31, label('SHIELD', 'EMI ' + e + '  DO NOT REMOVE', '#dfe1e3', '#33363c'), L ? 0 : -w2 * .2, L ? h2 * .2 : 0, .0185); sb.rbox(L ? w2 * .5 : g3 * .7, L ? g3 * .6 : h2 * .5, .012, .02, mat('#2b2c30', 0, .95), L ? 0 : w2 * .2, L ? -h2 * .2 : 0, .02, .003); D.part(e > 6 ? 'Field shield' : 'Shield plate', sb, c); const i = Q(.085, .4); D.screws('Screw down the shield', [[-1, -1], [1, 1], [1, -1], [-1, 1]].slice(0, o.sc || 4).map(q => [c[0] + q[0] * i[0], c[1] + q[1] * i[1], c[2] + .02]), Math.min(.05, wid * .035)); }
}
// The player can move, stretch and reshape the camera bump. base is where the bump sits from the factory [x, y, w, h], r0 the lens size.
const FRAMES = [0, 0, ['#8a9098', .35, .45], ['#e3e7ec', 1, .1], ['#c3c8cf', .9, .34], ['#948d84', .85, .42], ['#f4f2ed', 0, .15], ['#26282c', .45, .5], ['#e6c35a', 1, .15]];
const camOwn = l => !!(l.cx || l.cy || l.cl || (l.cw || 1) !== 1 || (l.ch || 1) !== 1 || (l.cz || 1) !== 1 || l.cp > 3);
function camPlan(D, o, W, base, r0) {
  const l = D.opt, n = l.cams, st = l.cp || 0, hw = o.R ? o.R - .06 : o.w / 2 - .07, hh = o.R ? o.R - .06 : o.h / 2 - .07; let w = Math.min(base[2] * (l.cw || 1), hw * 2), h = Math.min(base[3] * (l.ch || 1), hh * 2), x = base[0] + (l.cx || 0), y = base[1] + (l.cy || 0); const round = st === 2 || st === 6;
  w = Math.max(.34, w); h = Math.max(.34, h); if (round) w = h = Math.min(Math.max(w, h) + (l.cw || l.ch ? 0 : .12), hw * 2, hh * 2); if (st === 3) { w = Math.min(W, hw * 2); x = 0; }
  const gap = o.R ? 0 : Math.max(0, (o.r || 0) - .12) * .3; if (o.R) { const d = Math.hypot(x, y), m = Math.max(0, hw - Math.hypot(w, h) / 2 * (round ? .72 : 1)); if (d > m) { x *= m / (d || 1); y *= m / (d || 1); } } else { const mx = Math.max(0, hw - w / 2 - (st === 3 ? 0 : gap)), my = Math.max(0, hh - h / 2 - gap); x = clamp_(x, -mx, mx); y = clamp_(y, -my, my); }
  const ring = (m, a0) => Array.from({length: m}, (_, i) => [Math.cos(a0 + i / m * PI * 2), Math.sin(a0 + i / m * PI * 2)]), line = f => Array.from({length: n}, (_, i) => f(n > 1 ? 1 - 2 * i / (n - 1) : 0)); let k = l.cl || (w > h * 1.75 ? 2 : h > w * 1.75 ? 1 : 0), U;
  if (n === 1) U = [[0, 0]]; else if (k === 1) U = line(t => [0, t]); else if (k === 2) U = line(t => [-t, 0]); else if (k === 3) U = n === 2 ? [[-.7, .7], [.7, -.7]] : n === 3 ? [[0, .9], [-.9, -.8], [.9, -.8]] : [[0, 1], [-1, -1], [1, -1], [0, -.35], [0, -1]].slice(0, n); else if (k === 4) U = ring(n, PI / 2); else if (k === 5) U = line(t => [-t, t]); else { const L = CAMS[n], X = L.map(q => q[0]), Y = L.map(q => q[1]), f = (v, A) => { const a = Math.min(...A), b = Math.max(...A); return b - a < .01 ? 0 : (v - a) / (b - a) * 2 - 1; }; U = L.map(q => [f(q[0], X), f(q[1], Y)]); }
  let r = Math.min(r0 * (l.cz || 1), (Math.min(w, h) / 2 - .05) / 1.25); const at = q => { const m = r * 1.28 + .045, s = round ? .74 : 1; return [x + q[0] * Math.max(0, w / 2 * s - m * (round ? .74 : 1)), y + q[1] * Math.max(0, h / 2 * s - m * (round ? .74 : 1))]; };
  for (let i = 0; i < 14; i++) { const P = U.map(at); let d = 9; P.forEach((a, j) => P.forEach((b, m) => { if (m > j) d = Math.min(d, Math.hypot(a[0] - b[0], a[1] - b[1])); })); if (d >= r * 2.3) break; r *= .88; }
  const rr_ = st === 4 ? .035 : st === 5 ? Math.min(w, h) / 2 : st === 3 ? .22 : Math.min(.24, Math.min(w, h) * .32);
  return {list: U.map(q => [...at(q), r]), plate: st === 1 ? 0 : [x, y, w, h, round ? 2 : rr_], shape: st === 6 ? {R: w / 2, n: 6, rot: PI / 6} : null, box: [x, y, w, h]};
}
// Paints single parts. Every part has one or two main materials, found by how much of it they cover.
const TINT = {}; function tintParts(D, map) {
  D.parts.forEach(p => { const c = map[p.cab ? 'Cables' : p.key]; if (!c || p.tool && !p.cab) return; const A = new Map(); (p.cab ? [p.obj.children[0]] : [p.obj]).forEach(o => o.traverse(m => { if (!m.isMesh || !m.material || m.material.map || m.userData.screen || m.material.transparent && m.material.opacity < .5) return; const M = m.material; if (M.emissive && M.emissiveIntensity && M.emissive.getHex() && !p.cab) return; const P = m.geometry.attributes.position, I = m.geometry.index, n = I ? I.count : P.count; let s = 0; const a = new T.Vector3(), b = new T.Vector3(), d = new T.Vector3(); for (let i = 0; i < n; i += 3) { a.fromBufferAttribute(P, I ? I.getX(i) : i); b.fromBufferAttribute(P, I ? I.getX(i + 1) : i + 1).sub(a); d.fromBufferAttribute(P, I ? I.getX(i + 2) : i + 2).sub(a); s += b.cross(d).length(); } A.set(M, (A.get(M) || 0) + s); }));
    const L = [...A].sort((x, y) => y[1] - x[1]).map(x => x[0]); [0, 1].forEach(i => { const M = L[i], h = c[i]; if (!M || !h) return; const k = M.uuid + h; let N = TINT[k]; if (!N) { N = TINT[k] = M.clone(); N.color.set(h); N.metalness = Math.min(M.metalness, .55); } p.obj.traverse(m => { if (m.isMesh && m.material === M) m.material = N; }); }); });
}
// The rear cameras live in the back plate. inner is the height of its inside face, dep how deep the module may go.
function camBlock(D, b, list, inner, dep) {
  const X0 = Math.min(...list.map(q => q[0] - q[2])) - .05, X1 = Math.max(...list.map(q => q[0] + q[2])) + .05, Y0 = Math.min(...list.map(q => q[1] - q[2])) - .05, Y1 = Math.max(...list.map(q => q[1] + q[2])) + .05, w = X1 - X0, h = Y1 - Y0, x = (X0 + X1) / 2, y = (Y0 + Y1) / 2, n = list.length, nm = D.opt.nm && D.opt.nm.cam;
  skin(b, {w, h, r: .05, k: 3}, [[.014, -dep], [0, -dep + .012], [0, -.002], [.01, 0]], mat('#5d6168', .75, .4), x, y, inner); b.rbox(w - .07, h - .07, .008, .03, mat('#33363c', .3, .5), x, y, inner - dep - .001, .002);
  list.forEach(q => b.cyl(q[2] * .8, .014, steel, q[0], q[1], inner - dep - .008, 'z', 28).cyl(q[2] * .62, .016, mat('#17191d', .2, .4), q[0], q[1], inner - dep - .009, 'z', 28).cyl(q[2] * .16, .018, gold, q[0], q[1], inner - dep - .01, 'z', 14));
  const side = x > .25 ? 1 : -1, ex = side < 0 ? X0 : X1; b.rbox(.07, Math.min(h * .8, .5), .03, .01, mat('#c98a2b', .1, .4), ex + side * .02, y, inner - dep * .6, .004); if (n > 1 || nm) b.plane(Math.min(w * .9, .5), Math.min(w * .9, .5) * .2, decal([nm || n + ' CAMERAS'], '#e6e8ec', 256, 52), x, Y0 + .055, inner - dep - .012, 1); return {side, p: [ex + side * .05, y, inner - dep * .6], c: [x, y, inner - dep - .01], n};
}
// The back lies open next to the device while its camera ribbon is plugged in, then folds over like a book.
function camFlap(D, lid, k) {
  if (!D.clip) return; const c = lid.home.clone().add(lid.c), hx = c.x + k.side * (lid.size.x / 2 + .03), g = D._g; D._g = 0; const m = [lid.home.x + k.p[0], lid.home.y + k.p[1], lid.home.z + k.p[2]], dir = k.side < 0 ? PI : 0, rp = D.cable(k.nm || 'Connect the camera ribbon', m, D.clip, '#c98a2b', .026 + k.n * .008, {da: dir, db: dir, flap: 1}); D._g = g; rp.flap = 1; rp.xi = lid.i - .5; const rib = D.steps.pop(); rib.items[1].visible = rib.items[4].visible = false; rib.a0 = m; D.steps.pop();
  D.flap = {scr: k.scr, lid, rib, hx, hz: lid.home.z, side: k.side, k: 0, m: [lid.home.x + k.c[0], lid.home.y + k.c[1], lid.home.z + k.c[2]]}; ribShape(D); D.steps.push(rib, {t: 'close', name: 'Close the back', p: lid, flap: 1, pos: [c.x, c.y, c.z]});
}
// k 1 is wide open, 0 is shut
function flapTo(D, k, off = 0) {
  const F_ = D.flap, r = F_.rib, a = k * PI * .9, M = new T.Matrix4().makeTranslation(F_.hx + F_.side * off, 0, F_.hz + .07 * Math.min(1, k * 4)).multiply(new T.Matrix4().makeRotationY(a * F_.side)).multiply(new T.Matrix4().makeTranslation(-F_.hx, 0, -F_.hz)), o = F_.lid.obj; F_.k = k; o.position.copy(F_.lid.home).applyMatrix4(M); o.quaternion.setFromRotationMatrix(M); const p = new T.Vector3(...r.a0).applyMatrix4(M), d = new T.Vector3(F_.side, 0, 0).applyQuaternion(o.quaternion); r.a = [p.x, p.y, p.z]; r.da = [d.x, d.y, d.z]; return r;
}
// with the back shut the ribbon lies flat between the camera and the board, out of the way
function ribShape(D) {
  const F_ = D.flap, r = F_.rib, m = r.items[0]; m.geometry.dispose(); if (F_.k > .06) { m.geometry = cableShape(r, r.b, r.db); return; }
  const g = Math.atan2(r.b[1] - F_.m[1], r.b[0] - F_.m[0]); m.geometry = cableGeo(F_.m, r.b, r.r, .01, [Math.cos(g), Math.sin(g), 0], g + PI, .04);
}
const cableShape = (s, e, db, hf) => cableGeo(s.a, e, s.r, .28, s.da, db, s.out, hf);
// Lay every cable over what was installed before it.
function routeCables(D) {
  if (D.routed) return; D.routed = 1; const st = D.steps.filter(s => s.t === 'cable'); if (!st.length) return; D.root.updateWorldMatrix(true, true); const inv = D.root.matrixWorld.clone().invert(), b = new T.Box3(); D.parts.forEach(p => { if (!p.tool) b.union(new T.Box3(p.home.clone().add(p.c).addScaledVector(p.size, -.5), p.home.clone().add(p.c).addScaledVector(p.size, .5))); }); const H = new HeightMap(b);
  for (const p of D.parts) { if (p.lid) continue; if (!p.tool) { H.add(p.obj, inv); continue; } const s = st.find(q => q.p === p); if (!s) continue; s.hf = H.at(Math.max(s.a[2], s.b[2]) + 1); if (s.flap) continue; const m = s.items[0]; m.geometry.dispose(); m.geometry = cableShape(s, s.b, s.db, s.hf); H.add(m, inv); }
}
const FL = d => -d / 2 + .1; // inner floor height of a shell of depth d

// ---- hinged pair used by flip phone, dual handheld and laptop: base below, lid above
function lidPart(D, name, o, d, sw, sh, sx, kind, extra) {
  const g = new T.Group(), b = shell(o, d, .08, D.body, [hole(sw, sh, .05)]); b.ext(outline(o, .02), .05, D.body, 0, 0, d / 2 - .01, .015); if (extra) extra(b); if (D.type === 'laptop') backArt(D, b, o, d / 2 + .018);
  const m = b.build(); m.position.y = o.h / 2 + .04; g.add(m); const s = screen(sw, sh, D.e, kind); s.rotation.y = PI; s.position.set(0, o.h / 2 + .04, -d / 2 + .03); g.add(s);
  const hb = bag().cyl(d * .42, o.w * .5, D.trim, 0, 0, 0, 'x'); g.add(hb.build());
  const p = D.part(name, g, [0, 0, 0], {big: 1}); return p;
}
const QW = ['1234567890-=', 'QWERTYUIOP[]', 'ASDFGHJKL;\'', 'ZXCVBNM,./'];
// Keypad with printed legends. o: {m cap material, ink legend colour, base plate material or 0, r corner factor, gap, cap(i, j) => material}
function keys(w, h, nx, ny, e, d = .12, big, o = {}) {
  const b = bag(), kw = w / nx, kh = h / ny, gx = o.gap || (big ? .9 : .86), gy = o.gap || .84, lit = e > 6, km = o.m || (e < 2 ? surf('grain', '#d6d3c8', 0, .6) : e === 2 ? mat('#f3f6f8', 0, .3) : e < 6 ? mat('#24262b', .1, .5) : e === 6 ? white : glass(ERAS[e].glow, .5)), alt = big && e < 2 ? surf('grain', '#a9a79c', 0, .6) : km, ink = o.ink || (lit ? '#ffffff' : e < 3 || e === 6 ? '#24262b' : '#e8ecf0'), sp = i => big && ny > 3 && i > 2 && i < nx - 3;
  if (o.base !== 0) b.rbox(w + .02, h + .02, .04, .04, o.base || rubber, 0, 0, .05, .005);
  const one = (W, H, x, y, m) => { const r = Math.min(W, H) * (o.r || .18); skin(b, {w: W, h: H, r, k: 3}, big && e > 2 ? [[.012, -d], [0, -d + .012], [0, .03]] : [[Math.min(.035, H * .14), -d], [Math.min(.022, H * .09), -d + .008], [.004, -d * .5], [0, .03]], m, x, y, .04, {cap: 1, cr: .9}); };
  for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) { const x = (i - (nx - 1) / 2) * kw, y = (j - (ny - 1) / 2) * kh; if (j === 0 && sp(i)) { if (i === 3) one(kw * (nx - 6) * .97, kh * gy, 0, y, km); continue; } one(kw * gx, kh * gy, x, y, o.cap && o.cap(nx - 1 - i, ny - 1 - j) || (i < 1 || i === nx - 1 || j === 0 ? alt : km)); }
  const Z = 512 / Math.max(w, h), leg = texMat(['keys', w, h, nx, ny, ink, big, o.set || ''].join('|'), w * Z | 0, h * Z | 0, (g, W, H) => { g.clearRect(0, 0, W, H); g.fillStyle = g.strokeStyle = ink; g.textAlign = 'center'; const cw = W / nx, ch = H / ny, q = Math.min(cw, ch);
    for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) { const x = (i + .5) * cw, y = (j + .5) * ch, put = (t, s = .46, dx = 0, dy = 0) => { g.font = F(q * s, 600); g.fillText(t, x + dx * cw, y + q * s * .36 + dy * ch, cw * .8); };
      if (nx === 3) { if (o.set === 'nav') continue; const t = '123456789*0#'[j * 3 + i], l = ['', 'abc', 'def', 'ghi', 'jkl', 'mno', 'pqrs', 'tuv', 'wxyz', '', '+', ''][j * 3 + i]; const wd = cw > ch * 1.35; put(t || '', .58, wd && l ? -.16 : 0, wd ? 0 : l ? -.1 : 0); if (l) put(l, .27, wd ? .18 : 0, wd ? .04 : .24); continue; }
      const top = ny === 5 ? 0 : 1, row = big && j === ny - 1 ? null : QW[ny < 4 ? j + 1 : ny === 5 ? j : j]; if (row === null) { if (j === ny - 1 && i > 2 && i < nx - 3) continue; put(['Ctrl', 'Fn', 'Alt'][i] || ['Alt', '<', '>'][i - nx + 3], .3); continue; } if (!row) { put(['ctrl', 'sym', ',', '', '', '', '', '.', 'alt', 'del'][i] || '', .32); continue; }
      const len = Math.min(row.length, nx - (j > 1 && nx > 10 ? 1 : 0)), off = nx > 10 && (ny < 4 ? j + 1 : j) > 1 ? 1 : 0, c = row[i - off]; if (i < off) put((ny < 4 ? j + 1 : j) === 2 ? 'Caps' : 'Shift', .28); else if (c) put(c, .46); else put(['Del', 'Del', 'Enter', 'Shift'][Math.min(3, ny < 4 ? j + 1 : j)], .28); } }, {transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, ...(e > 4 && !o.dull ? {emissive: ink, emissiveIntensity: .35} : {})});
  return b.plane(w, h, leg, 0, 0, -d + .0385, 1);
}
function backCover(D, o, d, extra, holes = [], name = 'Back cover', m = D.body) { const b = lidPlate(o, .09, m, holes); if (extra) extra(b); if (!holes.length) backArt(D, b, o, .0475); D.part(name, b, [0, o.y || 0, d / 2 + .03], {big: 1, lid: 1}); }
const corners = (w, h, z, y = 0) => [[-w, -h + y, z], [w, h + y, z], [w, -h + y, z], [-w, h + y, z]];

const B = {};
function slab(D, c) { // generic candybar device with a front screen
  const {w, h, d, s, kind = 'os'} = c, r = clamp_(c.r * D.rk, .02, Math.min(w, h) / 2 - .02), o = {w, h, r, ...c.o}, e = D.e, sx = s[2] || 0, sy = s[3] || 0;
  const b = shell(o, d, .07, D.body, [hole(s[0], s[1], s[4] ? clamp_(s[4] * D.rk, .01, Math.min(s[0], s[1]) * .48) : Math.min(r * .7, .2), sx, sy), ...(c.holes || [])], c.plate); if (c.front) c.front(b);
  D.base('Front frame', b);
  const sg = new T.Group(), sr = s[4] ? clamp_(s[4] * D.rk, .01, Math.min(s[0], s[1]) * .48) : Math.min(r * .7, .2), sc = screen(s[0] + .04, s[1] + .04, e, kind, sr); sc.rotation.y = PI; sc.position.z = -.02; sg.add(sc); sg.add(bag().rbox(s[0] + .06, s[1] + .06, .03, sr, mat('#6f757e', .8, .4), 0, 0, .01, .006).build());
  D.part(e > 6 ? 'Light field panel' : 'Display panel', sg, [sx, sy, -d / 2 + .04]);
  if (c.controls) c.controls();
  guts(D, {w: (c.gw || w) - .22, h: (c.gh || h) - .24, x: c.gx || 0, y: c.gy || 0, z: FL(d), d: d - .1, cam: 1, motor: 1, flex: 1, ...c.guts});
  if (c.mid) c.mid();
  if (c.back !== 0) backCover(D, o, d, c.back, c.backHoles, e > 3 ? 'Back glass' : 'Back cover');
  D.screws('Screw the case shut', c.sp || (h > w ? [[-w * .36, -h / 2 + .1, d / 2 + .075], [w * .36, -h / 2 + .1, d / 2 + .075]] : [[-w / 2 + .12, -h * .3, d / 2 + .075], [w / 2 - .12, -h * .3, d / 2 + .075]]), .045);
  D.paint('polish', 'Wipe the screen', s[0], s[1], [sx, sy, -d / 2 - .01], 1);
  D.boot(c.pwr || [w / 2 - .02, h * .2, 0]);
}
const CAMS = [0, [[0, 0]], [[0, 0], [0, -.38]], [[0, 0], [0, -.38], [-.38, -.19]], [[0, 0], [0, -.38], [-.38, 0], [-.38, -.38]], [[0, 0], [0, -.36], [-.36, 0], [-.36, -.36], [-.18, -.18]]];
const camBump = (D, list, plate) => b => { const e = D.e, n = D.opt.cams; if (n) { const L = CAMS[n], x0 = list[0][0], y0 = list[0][1], xs = L.map(q => q[0]), ys = L.map(q => q[1]), cx = (Math.min(...xs)) / 2, cy = (Math.min(...ys)) / 2, sx = x0 ? 0 : -cx, pw = -cx * 2 + .46, ph = -cy * 2 + .46, st = D.opt.cp; list = L.map(q => [x0 + sx + q[0], y0 + q[1], n > 4 ? .13 : .16]); const px = x0 + sx + cx, py = y0 + cy; plate = st === 1 ? 0 : st === 2 ? [px, py, Math.max(pw, ph) + .16, Math.max(pw, ph) + .16, 2] : st === 3 ? [0, py, 1.5, ph, ph / 2] : [px, py, pw, ph, .14]; } if (plate) b.rbox(plate[2], plate[3], .08, plate[4] || .12, e > 4 && e < 7 ? D.trim : dark, plate[0], plate[1], .06, .02); list.forEach(q => lens(b, q[2], .1, q[0], q[1], .12, e)); if (plate) b.cyl(.04, .02, mat('#fff3c9', 0, .3), plate[0] + plate[2] * .32, plate[1] - plate[3] * .32, .11); };

function book(D, w, h, d, kind, name) { // unfolds sideways, two screens
  const o = {w, h, r: .22}, e = D.e, x = w / 2 + .02;
  const b = shell(o, d, .07, D.body, [hole(w - .2, h - .16, .12, .03)]), g0 = new T.Group(), m = b.build(); m.position.x = -x; g0.add(m); const cs = screen(w - .06, h - .1, e, kind); cs.rotation.y = PI; cs.position.set(-x + .03, 0, -d / 2 + .02); g0.add(cs); D.base('Main half', g0);
  guts(D, {w: w - .22, h: h - .24, x: -x, y: 0, z: FL(d), d: d - .1, cam: 1, motor: 1, flex: 1});
  const g = new T.Group(), b2 = shell(o, d, .07, D.body, [hole(w - .2, h - .16, .12, -.03)]); b2.ext(outline(o, .02), .05, D.body, 0, 0, d / 2 - .01, .015); const k = b2.build(); k.position.x = x; g.add(k); const s = screen(w - .06, h - .1, e, kind); s.rotation.y = PI; s.position.set(x - .03, 0, -d / 2 + .02); g.add(s); g.add(bag().cyl(.07, h * .9, D.trim, 0, 0, d * .3, 'y').build());
  D.part(name, g, [0, 0, 0], {big: 1, ex: [1.4, 0]}); D.solder('Solder the hinge line', [[0, -h * .4, d * .3 + .08], [0, h * .4, d * .3 + .08]]);
  const c = lidPlate(o, .08, D.body); lens(c, .2, .1, w * .22, h * .36, .1, e); lens(c, .2, .1, w * .22, h * .22, .1, e); lens(c, .15, .1, w * .22, h * .1, .1, e); backArt(D, c, o, .043); D.part('Back glass', c, [-x, 0, d / 2 + .03], {big: 1, lid: 1});
  D.screws('Screw the case shut', [[-x - w * .36, -h / 2 + .1, d / 2 + .07], [-x + w * .36, -h / 2 + .1, d / 2 + .07]], .045); D.paint('polish', 'Wipe the screen', w * 2, h - .12, [0, 0, -d / 2 - .01], 1); D.boot([-w * 2 - .02, h * .2, 0]);
  D.fold = t => { g.rotation.y = -t * .75; }; // folds toward the front
}
const orb = (D, b, x, y, z, r = .1) => b.ball(r, glow(D.E.glow, 1.6), x, y, z);
const veins = (D, w, h, d) => b => { const r = rng(D.seed); for (let i = 0; i < 6; i++) { const y = -h * .4 + i * h * .15, p = []; for (let j = 0; j < 5; j++) p.push([(j / 4 - .5) * w * .8, y + (r() - .5) * .4, d]); b.tube(p, .016, glow(D.E.glow, 1.5)); } };

// Extra hand work added to every device: fill the circuit board before it goes in, and peel the film off the screen at the end.
const COMPN = {ic: ['Memory chip', 'Power chip', 'Radio chip', 'Sound chip', 'Timer chip'], core: ['Light core'], can: ['Shield can'], con: ['Connector'], cap: ['Capacitor'], coil: ['Coil'], xtal: ['Crystal']};
function handWork(D) {
  let B_ = null; const i = D.steps.findIndex(s => s.t === 'place' && s.view !== 'front' && (B_ = null, s.p.obj.traverse(m => { if (!B_ && m.userData.comps && m.userData.comps.list.length > 2) B_ = m; }), B_));
  if (i >= 0) { const p = D.steps[i].p, c = B_.userData.comps, cap = {ic: 4, core: 2, can: 2, con: 2, cap: 3, coil: 3, xtal: 1}, n = {}, pick = c.list.slice().sort((x, y) => y.a * y.c - x.a * x.c).filter(q => (n[q.kind] = (n[q.kind] || 0) + 1) <= cap[q.kind]).slice(0, 12), m = {}; pick.forEach(q => { const l = COMPN[q.kind]; q.n = l[(m[q.kind] = (m[q.kind] || 0) + 1) % l.length]; });
    const solo = {p, g: B_, pick, list: c.list, w: c.w, h: c.h, k: (c.k || 1) * B_.scale.z}, st = (t, name) => ({t, name, p, solo}); D.steps.splice(i, 0, st('print', D.e > 6 ? 'Spread the bonding gel' : 'Spread the solder paste'), st('mount', 'Fill the circuit board'), st('reflow', D.e > 6 ? 'Set it with the beam' : 'Melt it with hot air'), st('probe', 'Test the board')); D.board = solo; }
  const j = D.steps.findIndex(s => s.t === 'polish'); if (j >= 0) { const s = D.steps[j]; D.steps.splice(j + 1, 0, {t: 'peel', name: 'Peel off the film', p: s.p, w: s.w, h: s.h, pos: s.pos, view: s.view}); }
}

const D3 = mat('#33363d', .3, .5);

function make(type, e, opt = {}) { trimCache(); // era palette is patched while building so custom colours reach every part
  const keep = ERAS[e], nm = opt.nm || {}; ERAS[e] = {...keep, glow: opt.glow || keep.glow, pcb: opt.pcb || keep.pcb, chip: nm.chip || keep.chip, cell: nm.batt || keep.cell}; curWall = opt.wall || 0; let D; try { D = new Dev(type, e, opt); B[type](D); wireUp(D); } finally { ERAS[e] = keep; curWall = 0; } handWork(D); if (opt.pcol) tintParts(D, opt.pcol); if (type === 'pc' || type === 'drone') routeCables(D); D.box = new T.Box3(); D.parts.forEach(p => { if (!p.tool) { p.box = new T.Box3().setFromObject(p.obj); D.box.union(p.box); } }); D.size = D.box.getSize(new T.Vector3()); D.mid = D.box.getCenter(new T.Vector3()); if (D.extra.on) D.extra.userData.always = 1; return D; }
