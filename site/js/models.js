// Every device in the game. make(type, era, opt) returns a Dev: an ordered list of build steps plus the finished 3D object.
class Dev {
  constructor(type, e, opt = {}) {
    this.type = type; this.e = e; this.E = ERAS[e]; this.opt = opt; this.g = opt.g || [0, 0, 0, 0]; this.rk = opt.rs == null ? 1 : opt.rs;
    this.root = new T.Group(); this.steps = []; this.parts = []; this.spins = []; this.screens = []; this.holos = []; this.fold = null; this.sealed = false; this.seed = e * 11 + type.length * 5;
    this.view = {yaw: 0, pitch: -.35}; this.fin = {yaw: PI, pitch: -.3}; this.extra = new T.Group(); this.extra.visible = false; this.root.add(this.extra);
    const c = opt.color || this.E.body, f = opt.fin, d = [0, [0, .6], [0, .22], [.1, .14], [.85, .35], [.4, .5], [0, .2], 'x', [.6, .18]][e], q = f || d;
    this.body = q === 'x' ? mat(c, .05, .08, {transparent: true, opacity: .42, side: 2, depthWrite: false}) : mat(c, q[0], q[1]);
    this.trim = mat(opt.trim || this.E.trim, e === 1 ? 0 : .8, .3);
  }
  part(name, o, pos, x = {}) {
    const nm = this.opt.nm; if (nm) for (const [re, k] of [[/^(Display panel|Left display|Touch screen|Light field panel)/, 'disp'], [/^(Memory$|Memory stick A)/, 'ram'], [/(Video|Graphics|Reality) card/, 'gpu'], [/^(Hard drive|Storage|SSD|Storage crystal|Disc drive)$/, 'store'], [/^(Camera|Image sensor|Camera gimbal)$/, 'cam'], [/^(Speaker|Woofer)$/, 'audio'], [/^(Heatsink|Cooler|Liquid cooler|Heat pipe and fan)$/, 'cool'], [/^(Power supply|Power module)$/, 'batt'], [/CPU$|processor$|^Audio chip|^Flight chip/, 'chip'], [/^(Back cover|Back glass|Bottom cover|Top shell|Top cover)$/, 'shell']]) if (nm[k] && re.test(name)) name = nm[k] + (k === 'shell' ? ' back' : '');
    if (o instanceof Bag) o = o.build();
    const p = {name, obj: o, home: new T.Vector3(...pos), i: this.parts.length, gut: this._g, ...x}; o.position.copy(p.home); o.userData.part = p;
    o.traverse(m => { if (m.userData.screen) this.screens.push(m.userData.screen); if (m.userData.spin) this.spins.push(m.userData.spin); m.userData.p = p; });
    const bb = new T.Box3().setFromObject(o); p.size = bb.getSize(new T.Vector3()); p.c = bb.getCenter(new T.Vector3()).sub(p.home);
    this.root.add(o); this.parts.push(p);
    if (!x.base) this.steps.push({t: 'place', name, p, view: x.view, tip: x.tip}); return p;
  }
  base(name, o, pos = [0, 0, 0]) { return this.part(name, o, pos, {base: 1}); }
  _multi(t, name, objs, x) { const g = new T.Group(); objs.forEach(o => g.add(o)); this.root.add(g); const p = {name, obj: g, home: new T.Vector3(), i: this.parts.length, gut: this._g, cab: t === 'cable', tool: 1, c: new T.Vector3(), size: new T.Vector3(1, 1, 1)}; this.parts.push(p); this.steps.push({t, name, p, items: objs, ...x}); return p; }
  screws(name, pts, r = .06, x = {}) {
    if (this.e > 6) name = name.replace('Screw', 'Lock');
    const o = pts.map(q => { const b = bag().cyl(r, .05, this.e > 6 ? gold : steel, 0, 0, .025, 'z', 18).cyl(r * .45, .12, steel, 0, 0, -.05, 'z', 8).box(r * 1.3, r * .28, .012, dark, 0, 0, .049).box(r * .28, r * 1.3, .012, dark, 0, 0, .049).build(); o3(b, q); return b; });
    return this._multi('screw', name, o, {pts, ...x});
  }
  solder(name, pts, closed, x = {}) {
    const cur = new T.CatmullRomCurve3(pts.map(q => new T.Vector3(...q)), !!closed, 'catmullrom', .05), n = 26, path = cur.getSpacedPoints(closed ? n : n - 1).slice(0, n);
    const len = cur.getLength(), m = this.e > 5 ? glow(this.E.glow, 1.5) : solderM, ge = new T.SphereGeometry(Math.max(.022, Math.min(.05, len / n * .5)), 8, 6); ge.scale(1.15, 1.15, .7);
    return this._multi('solder', this.e > 5 ? name.replace('Solder', 'Fuse') : name, path.map(v => { const k = new T.Mesh(ge, m); k.position.copy(v); return k; }), {path, ...x});
  }
  cable(name, a, b, col = '#d3392f', r = .028, x = {}) {
    const m = mat(col, 0, .5), me = new T.Mesh(cableGeo(a, b, r), m); me.castShadow = true;
    const plugs = [a, b].map(q => { const k = bag().box(.12, .1, .06, white, 0, 0, 0).build(); o3(k, q); return k; });
    const p = this._multi('cable', name, [me, ...plugs], {a, b, r, m, ...x}); return p;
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
  seal(on) { if (this.sealed === on || this.type === 'pc' || this.type === 'drone') return; this.sealed = on; const clear = this.body.transparent; this.parts.forEach(p => { if (p.cab || p.gut && p.name !== 'Camera' && p.name !== (this.opt.nm || {}).cam && (!clear || /shield/i.test(p.name))) p.obj.visible = !on; }); }
  boot(pos, view = 'front') { this.pwr = pos; this.steps.push({t: 'boot', name: 'Power on', pos, view}); return this; }
  holo(o, x, y, z) { o.position.set(x, y, z * .75); o.children.forEach(c => c.scale.setScalar(.72)); o.visible = false; this.root.add(o); this.holos.push(o); }
  // k 0..1: switch screens and lights on
  power(k) { this.screens.forEach(s => s.emissiveIntensity = k * (this.e === 1 ? .8 : 1)); this.holos.forEach(h => { h.visible = k > .02; h.scale.setScalar(Math.max(.01, k)); }); }
  tick(t, k) { if (k > 0) { this.spins.forEach(s => s.rotation.z = t * 9); this.holos.forEach((h, i) => { h.rotation.y = t * .9; h.children.forEach((c, j) => { if (j) c.rotation.x = t * (.5 + j * .3); }); }); } }
  explode(k) { const n = this.parts.length; this.parts.forEach(p => { const d = p.view === 'front' ? -1 : 1; p.obj.position.set(p.home.x + (p.ex ? p.ex[0] * k : 0), p.home.y + (p.ex ? p.ex[1] * k : 0), p.home.z + d * k * p.i * 3.4 / n * (p.ex ? .3 : 1)); }); }
  dispose() { this.root.traverse(o => { if (o.geometry) o.geometry.dispose(); }); this.screens.forEach(s => s.dispose()); }
}
const clamp_ = (v, a, b) => Math.max(a, Math.min(b, v)), o3 = (o, q) => { o.position.set(...q); return o; };
const turnY = (o, a) => { o.rotation.y = a; return o; };
const hole = (w, h, r, x = 0, y = 0) => shift(rr(w, h, r), x, y), hcirc = (R, x = 0, y = 0) => shift(ngon(R, 32), x, y);
function holoObj(c, s = .5, kind = 0) { const g = new T.Group(), m = mat(c, 0, .3, {emissive: c, emissiveIntensity: 1.2, transparent: true, opacity: .55, wireframe: true, depthWrite: false}); g.add(new T.Mesh(kind ? new T.TorusKnotGeometry(s * .5, s * .16, 60, 8) : new T.IcosahedronGeometry(s, 1), m)); for (let i = 0; i < 3; i++) { const r = new T.Mesh(new T.TorusGeometry(s * (1.2 + i * .16), .012, 6, 50), glow(c, 1.8)); r.rotation.y = i; g.add(r); } return g; }

// Board, chip, battery, cables and small modules laid out along the long side of a rectangle.
function guts(D, o) { D._g = 1; guts_(D, o); D._g = 0; }
function guts_(D, o) {
  const e = D.e, L = o.h >= o.w, len = L ? o.h : o.w, wid = L ? o.w : o.h, ox = o.x || 0, oy = o.y || 0, z = o.z;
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
  if (o.motor) { D.part('Vibration motor', bag().cyl(wid * .1, .09, steel, 0, 0, 0).cyl(wid * .05, .1, copper, 0, 0, 0), P(-.44, .28, .07)); }
  if (o.flex) D.cable('Display flex cable', P(-.4, .02, .1), P(.08, -.36, .1), e > 5 ? D.E.glow : '#c98a2b', .035);
  if (o.cam) { const b = bag().rbox(cr * 2.1, cr * 2.1, .08, .05, dark, 0, 0, -.06, .01); lens(b, cr * .85, .16, 0, 0, 0, e); D.part('Camera', b, camP); }
  if (o.shield !== 0) { const [w2, h2] = Q(.2, .9), c = P(.19, 0, .2); D.part(e > 6 ? 'Field shield' : 'Shield plate', bag().rbox(w2, h2, .03, .04, e > 6 ? gold : mat('#b9bec5', .95, .38), 0, 0, 0, .008).plane(w2 * .55, w2 * .275, label('SHIELD', 'EMI ' + e, '#b9bec5', '#3a3e45'), 0, 0, .018), c); const i = Q(.085, .4); D.screws('Screw down the shield', [[-1, -1], [1, 1], [1, -1], [-1, 1]].slice(0, o.sc || 4).map(q => [c[0] + q[0] * i[0], c[1] + q[1] * i[1], c[2] + .02]), Math.min(.05, wid * .035)); }
}
const FL = d => -d / 2 + .1; // inner floor height of a shell of depth d

// ---- hinged pair used by flip phone, dual handheld and laptop: base below, lid above
function lidPart(D, name, o, d, sw, sh, sx, kind, extra) {
  const g = new T.Group(), b = shell(o, d, .08, D.body, [hole(sw, sh, .05)]); b.ext(outline(o, .02), .05, D.body, 0, 0, d / 2 - .01, .015); if (extra) extra(b); if (D.type === 'laptop') backArt(D, b, o, d / 2 + .018);
  const m = b.build(); m.position.y = o.h / 2 + .04; g.add(m); const s = screen(sw, sh, D.e, kind); s.rotation.y = PI; s.position.set(0, o.h / 2 + .04, -d / 2 + .03); g.add(s);
  const hb = bag().cyl(d * .42, o.w * .5, D.trim, 0, 0, 0, 'x'); g.add(hb.build());
  const p = D.part(name, g, [0, 0, 0], {big: 1}); return p;
}
function keys(w, h, nx, ny, e, d = .12, big) {
  const b = bag().rbox(w, h, .04, .04, rubber, 0, 0, .05, .005), r = rng(e), kw = w / nx, kh = h / ny, km = e < 2 ? mat('#d9d6cc', 0, .6) : e === 2 ? mat('#f3f6f8', 0, .3) : e < 6 ? mat('#24262b', .1, .5) : e === 6 ? white : glass(ERAS[e].glow, .6);
  for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) { if (big && j === 0 && i > 2 && i < nx - 3) { if (i === 3) b.rbox(kw * (nx - 6) * .95, kh * .8, d, .03, km, 0, (j - (ny - 1) / 2) * kh, -d / 2 + .04, .015); continue; } const x = (i - (nx - 1) / 2) * kw, y = (j - (ny - 1) / 2) * kh; b.rbox(kw * .84, kh * .8, d, Math.min(kw, kh) * .2, i === nx - 1 && j === ny - 1 ? mat('#d9493a', 0, .5) : km, x, y, -d / 2 + .04, .015); b.box(kw * .22, kh * .14, .006, e > 6 ? glow(ERAS[e].glow, 1.5) : e < 3 || e === 6 ? dark : white, x + kw * .1, y + kh * .1, -d + .035); }
  return b;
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

B.phone = D => {
  const e = D.e;
  if (e === 1) {
    const o = {w: 1.55, h: 1.95, r: .3}, d = .42, y = -1.02, b = shell(o, d, .08, D.body, [hole(1.25, 1.3, .1, 0, -.15)]); b.cyl(.09, .5, D.trim, .55, 1.02, .05, 'y').rbox(.5, .1, .05, .04, D.trim, 0, .7, -d / 2 + .02);
    const g = new T.Group(), m = b.build(); m.position.y = y; g.add(m); D.base('Lower shell', g);
    D.part('Keypad', keys(1.2, 1.25, 3, 4, 1, .16), [0, y - .15, -d / 2 + .06]);
    guts(D, {w: 1.32, h: 1.7, y, z: FL(d), d: .3, motor: 1});
    const l = lidPart(D, 'Screen lid', {w: 1.55, h: 1.75, r: .3}, .3, 1.05, .95, 0, 'os', b => { b.rbox(.7, .4, .03, .08, D.trim, 0, .2, .17, .008).box(.5, .02, .06, dark, 0, .72, -.15); });
    D.cable('Hinge ribbon', [0, -.3, .1], [0, .25, .12], '#c98a2b', .04);
    D.part('Antenna', bag().cyl(.05, .5, dark, 0, .25, 0, 'y').cyl(.075, .35, rubber, 0, .6, 0, 'y'), [.55, .02, .05]);
    const o2 = {...o, y}; backCover(D, o2, d, b => b.rbox(.9, .5, .02, .06, D.trim, 0, -.2, .05, .005)); D.screws('Screw the case shut', corners(.6, .82, d / 2 + .07, y), .055);
    D.paint('polish', 'Wipe the screen', 1.05, .95, [0, .915, -.16], 1); D.boot([.5, y + .72, -d / 2]); D.fold = t => l.obj.rotation.x = -t * .5; D.fin = {yaw: PI + .35, pitch: -.35};
  } else if (e === 2) {
    let sl; slab(D, {w: 1.75, h: 3, d: .36, r: .4, s: [1.4, 1.75, 0, .4], front: b => { b.rbox(.5, .22, .05, .1, D.trim, 0, -.85, -.18); b.ring(.2, .03, D.trim, 0, -.85, -.2); for (const s of [-1, 1]) b.rbox(.3, .12, .05, .05, D.trim, s * .5, -.85, -.18); b.box(.4, .03, .02, dark, 0, 1.38, -.18); }, back: camBump(D, [[0, 1, .2]]),
      mid: () => { const k = keys(1.4, .85, 3, 4, 2, .1), g = new T.Group(); g.add(bag().rbox(1.68, 1.15, .1, .3, D.trim, 0, 0, .1).build(), k.build()); sl = D.part('Slide keypad', g, [0, -.75, .02], {ex: [0, -1]}); }});
    D.fold = t => sl.obj.position.y = -.75 - t * 1.0;
  } else if (e === 3) slab(D, {w: 1.75, h: 3.1, d: .3, r: .36, s: [1.52, 2.05, 0, .1, .04], front: b => { b.cyl(.17, .05, dark, 0, -1.24, -.15).rbox(.13, .13, .01, .03, steel, 0, -1.24, -.18, .002); b.rbox(.4, .05, .03, .02, steel, 0, 1.34, -.15, .005); }, back: camBump(D, [[.55, 1.2, .14]])});
  else if (e === 4) slab(D, {w: 1.8, h: 3.4, d: .22, r: .32, s: [1.66, 2.95, 0, .06, .08], front: b => b.rbox(.4, .13, .03, .06, steel, 0, -1.56, -.1, .005), back: camBump(D, [[.55, 1.3, .16], [.55, .92, .16]], [.55, 1.11, .44, .86, .2])});
  else if (e === 5) book(D, 1.55, 3.3, .2, 'os', 'Folding half');
  else if (e === 6) { let s; slab(D, {w: 1.8, h: 3.4, d: .26, r: .3, s: [1.64, 3.2], back: camBump(D, [[0, 1.2, .24]], [0, 1.2, .8, .6, .28]), mid: () => { const g = new T.Group(), q = screen(1.0, 3.18, 6, 'music'); q.rotation.y = PI; q.position.set(-.45, 0, -.05); g.add(q, bag().rbox(.16, 3.36, .24, .07, D.trim, 0, 0, 0, .03).cyl(.07, 3.2, gold, -.03, 0, .02, 'y').build()); s = D.part('Screen roller', g, [.93, 0, 0], {ex: [1, 0]}); }}); D.fold = t => s.obj.position.x = .93 + t * .8; }
  else if (e === 7) { slab(D, {w: 1.8, h: 3.3, d: .24, r: .2, s: [1.6, 3], front: b => { for (const s of [-1, 1]) b.cyl(.03, 3, gold, s * .86, 0, 0, 'y'); }, back: b => { b.ring(.35, .02, gold, 0, .9, .06); b.cyl(.28, .03, glow(D.E.glow, 1), 0, .9, .05); }}); D.holo(holoObj('#8fb6ff', .5), 0, .3, -.95); }
  else { slab(D, {w: 1.9, h: 3.3, d: .32, r: .92, s: [1.55, 2.7, 0, 0, .75], back: veins(D, 1.6, 2.6, .06), sp: [[0, -1.5, .235], [0, 1.5, .235]]}); D.holo(holoObj('#ff5fa8', .34, 1), 0, 0, -.8); }
};

B.tablet = D => {
  const e = D.e, i = e - 3, d = [.26, .16, .14, .1, .14, .24][i] + .06;
  slab(D, {w: 2.8, h: 3.7, d, r: [.3, .22, .2, .14, .08, 1.3][i], s: [[2.25, 2.95], [2.5, 3.3], [2.62, 3.5], [2.7, 3.6], [2.6, 3.5], [2.2, 3.1, 0, 0, 1]][i], front: b => { if (e < 5) b.cyl(.13, .03, e === 3 ? dark : steel, 0, e === 3 ? -1.66 : -1.75, -d / 2, 'z'); if (e === 7) for (const s of [-1, 1]) b.cyl(.035, 3.5, gold, s * 1.36, 0, 0, 'y'); },
    guts: {}, back: e === 8 ? veins(D, 2.2, 3, .06) : camBump(D, e > 4 ? [[1, 1.45, .16], [.65, 1.45, .12]] : [[1.1, 1.5, .12]], e > 4 ? [.85, 1.45, .8, .44, .2] : 0),
    mid: () => { if (e === 5 || e === 6) D.part(e === 5 ? 'Stylus magnets' : 'Kickstand coil', bag().rbox(.12, 2, .06, .03, e === 5 ? steel : copper, 0, 0, 0), [1.22, 0, -d / 2 + .12]); }});
  if (e === 5) { D.extra.add(o3(bag().cyl(.05, 2.6, white, 0, 0, 0, 'y').cyl(.05, .2, dark, 0, -1.4, 0, 'y', 20, .01).build(), [1.62, 0, 0])); D.extra.on = 1; }
  if (e > 6) D.holo(holoObj(D.E.glow, .6, e === 8), 0, .2, -1.1);
};

B.laptop = D => {
  const e = D.e, w = 3.2, h = 2.05, d = [.46, .36, .28, .2, .22, .18, .18, .2][e - 1], y = -h / 2 - .04, r = clamp_([.06, .4, .1, .16, .1, .2, .05, .6][e - 1] * D.rk, .02, .62), o = {w, h, r, y}, duo = e === 6;
  const kh = duo ? 1.7 : e === 1 ? .95 : 1.05, ky = duo ? 0 : .3, b = shell(o, d, .08, D.body, [hole(duo ? 2.95 : 2.75, kh, .05, 0, ky)]);
  if (!duo) { if (e === 1) b.ball(.16, mat('#2f6fb5', 0, .2), 0, -.62, -d / 2 + .02).rbox(.8, .16, .04, .05, D.trim, 0, -.88, -d / 2); else b.rbox(1.1, .5, .02, .06, e < 4 ? D.trim : mat('#8f959d', .4, .3), 0, -.64, -d / 2 - .002, .004); }
  for (let i = 0; i < 4; i++) b.box(.02, .13, .07, dark, -w / 2, .1 + i * .22, .02);
  const g = new T.Group(), m = b.build(); m.position.y = y; g.add(m); D.base('Keyboard deck', g);
  if (duo) { const s = screen(3, 1.75, 6, 'music'); s.rotation.y = PI; D.part('Touch deck', new T.Group().add(s, bag().rbox(3, 1.75, .02, .05, steel, 0, 0, .02, .004).build()), [0, y + ky, -d / 2 + .04]); }
  else D.part('Keyboard', keys(2.7, 1, 12, 5, e, e < 3 ? .14 : .08, 1), [0, y + ky, -d / 2 + .05]);
  const z = FL(d) + .02; const bw = 1.75;
  D.part('Main board', socket(pcb(bw, .95, e, D.seed, [[-.15, 0, .3, .3], [.68, 0, .16, .4]]), -.15, 0, .38), [-.55, y + .45, z + .02]);
  D.part(D.E.chip, cpu(.38, e, D.g[0]), [-.7, y + .45, z + .1], {spin: 1}); D.paint('paste', e > 5 ? 'Spread cryo gel' : 'Spread thermal paste', .3, .3, [-.7, y + .45, z + .17]);
  const hp = bag().rbox(.55, .5, .05, .05, copper, 0, 0, 0).tube([[.1, .1, .02], [.5, .25, .02], [1.1, .2, .02], [1.7, .2, .02]], .035, copper).kid(fan(.27, e, .1, e > 5 ? D.E.glow : 0), 1.85, .05, 0); D.part('Heat pipe and fan', hp, [-.7, y + .45, z + .2]);
  D.screws('Screw down the cooler', [[-.92, y + .25, z + .23], [-.48, y + .65, z + .23]], .04);
  const rm = ram(.75, e, .1); D.part('Memory', new T.Group().add(turnY(rm.build(), PI / 2 * .9)), [.13, y + .45, z + .1], {spin: 1});
  D.part(D.E.cell, cell(2.1, .72, Math.max(.1, d * .4), e, D.g[2]), [-.35, y - .52, z + .08]); D.part(e < 4 ? 'Hard drive' : 'Storage', driveBox(e, .6, .62, .12), [1.12, y - .52, z + .08]);
  D.cable('Battery cable', [.4, y - .2, z + .15], [.1, y + .05, z + .08]);
  const l = lidPart(D, 'Screen lid', {w, h: 2.05, r}, Math.max(.12, d * .5), e === 1 ? 2.3 : e === 8 ? 2.45 : 2.95, e === 1 ? 1.65 : e === 8 ? 1.6 : 1.82, 0, 'desk', b => { b.cyl(.2, .02, e > 6 ? glow(D.E.glow, 1.3) : D.trim, 0, 0, Math.max(.12, d * .5) / 2 + .02); });
  D.cable('Display ribbon', [-.9, -.25, .06], [-.9, .25, .06], '#c98a2b', .04);
  backCover(D, o, d, b => { for (let i = 0; i < 9; i++) b.box(.5, .025, .01, dark, 1, .2 + i * .06, .046); for (const q of corners(1.3, .85, .06)) b.cyl(.09, .04, rubber, ...q); }, [], 'Bottom cover'); D.screws('Screw the bottom shut', [...corners(1.45, .6, d / 2 + .07, y), [0, y - .9, d / 2 + .07], [0, y + .9, d / 2 + .07]], .05);
  D.paint('polish', 'Wipe the screen', 2.8, 1.75, [0, 1.06, -.12], 1); D.boot([-1.35, y + .9, -d / 2]); D.fold = t => l.obj.rotation.x = -t * 1.25; D.fin = {yaw: PI + .35, pitch: -1.0};
  if (e > 6) D.holo(holoObj(D.E.glow, .35, e === 8), 0, y + .2, -.9);
};

function monitor(e, kind, w = 2.2) {
  const h = w * (e < 3 ? .76 : .58), b = bag(), c = e < 2 ? mat('#cfc9b8', 0, .6) : e === 2 ? mat('#e8edf1', 0, .3) : e > 6 ? gold : e === 6 ? white : dark, g = new T.Group();
  if (e < 3) { b.rbox(w + .3, h + .32, .4, .1, c, 0, 0, -.2, .05).rbox(w * .8, h * .85, .8, .2, c, 0, 0, -.75, .1).cyl(.45, .2, c, 0, -h / 2 - .22, -.4, 'y'); b.cyl(.04, .03, glow('#7be36b'), w * .45, -h / 2 - .08, .01); }
  else { b.rbox(w + .08, h + .1, .08, .05, c, 0, 0, -.06, .02).box(.14, .5, .08, c, 0, -h / 2 - .2, -.12).rbox(.9, .5, .06, .1, c, 0, -h / 2 - .45, -.1, .02, PI / 2); }
  g.add(b.build()); const s = screen(w, h, e, kind); s.position.z = .012; g.add(s); g.userData.s = s.userData.screen; return g;
}

B.pc = D => {
  const e = D.e, round = e > 6, w = e < 6 ? 2.6 : 2.5, h = e < 6 ? 3.1 : 2.5, d = [1.15, 1.1, 1.15, 1.2, 1.25, 1.2, 1.2, 1.2][e - 1];
  const o = e === 7 ? {R: 1.62, n: 6, rot: PI / 6} : e === 8 ? {R: 1.55, n: 56} : {w, h, r: clamp_([.05, .4, .05, .08, .1, .45][e - 1] * D.rk, .02, .7)}, bodyIn = e === 1 && !D.opt.color ? mat('#cfc9b8', 0, .6) : D.body;
  const b = shell(o, d, .08, bodyIn, [], e < 6 ? mat(e < 3 ? '#a9adb3' : '#22252a', .7, .45) : 0), fx = w / 2 + .02;
  if (e < 6) { // front face on +X
    if (e < 3) { b.rbox(.95, .32, .04, .03, bodyIn, fx, 1.15, 0, .01, 0, PI / 2).box(.02, .03, .8, dark, fx + .025, 1.15, 0).box(.03, .1, .55, dark, fx, .72, 0).box(.04, .05, .12, bodyIn, fx + .02, .7, -.15); for (let i = 0; i < 7; i++) b.box(.02, .03, .7, dark, fx, -.6 - i * .1, 0); b.cyl(.11, .06, D.trim, fx + .02, .25, 0, 'x').cyl(.03, .04, glow('#7be36b'), fx + .02, .25, .25, 'x'); }
    else { for (let i = 0; i < 24; i++) b.box(.015, .035, d * .8, i % 2 ? dark : D.trim, fx, -1.2 + i * .1, 0); b.box(.03, 2.6, .03, glow(e === 3 ? '#3f8cff' : D.E.glow, 1.5), fx + .01, 0, d * .42); b.cyl(.09, .05, steel, fx, 1.38, 0, 'x'); }
    for (const y of [-1, 1]) for (const z of [-1, 1]) b.box(.4, .06, .12, rubber, y * .9, -h / 2 - .03, z * d * .32);
  } else if (e === 6) { b.box(.02, 1.4, .06, glow(D.E.glow, 1.5), w / 2, 0, 0); for (const s of [-1, 1]) b.rbox(.3, .16, .8, .06, rubber, s * .7, -h / 2 - .05, 0); }
  else { b.box(1.7, .12, d * .9, gold, 0, -1.5, 0); for (let i = 0; i < 6; i++) { const a = i / 6 * PI * 2; b.cyl(.035, d, gold, Math.cos(a) * 1.35, Math.sin(a) * 1.35, 0); } }
  D.base('Case', b);
  const z = -d / 2 + .1, S = e < 6 ? 1 : .8, bx = e < 6 ? -.28 : -.12, by = e < 6 ? -.3 : -.1, bw = 1.75 * S, bh = 2.1 * S, cx = bx - .15 * S, cy = by + .45 * S;
  const psu = bag().rbox(1.05 * S, .62 * S, .7, .04, e < 3 ? steel : e > 6 ? gold : dark, 0, 0, 0, .015); psu.plane(.7 * S, .35 * S, label(['200 W', '300 W', '550 W', '750 W', '1200 W', '5 kW', '1 MW', '1 TW'][e - 1], 'POWER', '#f3d23c', '#1c1d21'), 0, 0, .354);
  D.part('Main board', socket(pcb(bw, bh, e, D.seed, [[-.15 * S, .45 * S, .4 * S, .4 * S], [.5 * S, .45 * S, .22 * S, .5 * S], [-.1, -.35 * S, .75 * S, .12]], 1.3), -.15 * S, .45 * S, .46 * S), [bx, by, z + .04]);
  D.screws('Screw in the board', corners(bw / 2 - .07, bh / 2 - .07, z + .07).map(q => [q[0] + bx, q[1] + by, q[2]]), .05);
  D.part(e < 6 ? 'Power supply' : 'Power module', psu, e < 6 ? [-.72, 1.15, 0] : [-.35, .86, .1]);
  D.part(e < 4 ? D.E.chip.replace('Mobile SoC', 'Quad-core CPU') : e < 6 ? 'Desktop CPU' : D.E.chip, cpu(.46 * S, e, D.g[0]), [cx, cy, z + .12], {spin: 1});
  D.paint('paste', e > 5 ? 'Spread cryo gel' : 'Spread thermal paste', .36 * S, .36 * S, [cx, cy, z + .2]);
  if (e === 5) { const p = bag().cyl(.32, .2, dark, 0, 0, 0, 'z', 36).ring(.28, .025, glow(D.E.glow, 1.7), 0, 0, .1); p.tube([[.2, .1, .05], [.55, .5, .35], [.9, .9, .2], [1.3, 1.1, 0]], .055, rubber).tube([[.2, -.1, .05], [.75, .3, .4], [1.1, .8, .2], [1.35, .9, 0]], .055, rubber); D.part('Liquid cooler', p, [cx, cy, z + .32]); }
  else if (e < 7) { const s = sink(.72 * S, .72 * S, e < 3 ? .3 : .5, e); s.kid(fan(.33 * S, e, .12, e > 3 ? D.E.glow : 0), 0, 0, e < 3 ? .22 : .32); D.part('Cooler', s, [cx, cy, z + (e < 3 ? .36 : .46)]); }
  else { const c = bag(); for (let i = 0; i < 4; i++) c.cyl(.42 - i * .08, .03, gold, 0, 0, i * .14, 'z', 36); for (let i = 0; i < 6; i++) { const a = i * PI / 3; c.cyl(.014, .45, gold, Math.cos(a) * .16, Math.sin(a) * .16, .22); } c.ball(.12, glow(D.E.glow, 1.8), 0, 0, .5); D.part(e === 7 ? 'Cryo chandelier' : 'Gravity cage', c, [cx, cy, z + .24]); }
  D.part('Memory stick A', ram(.95 * S, e), [bx + .42 * S, by + .45 * S, z + .22]); D.part('Memory stick B', ram(.95 * S, e), [bx + .56 * S, by + .45 * S, z + .22]);
  const gp = bag().box(1.5 * S, .05, .6, mat(D.E.pcb, 0, .5), 0, 0, 0); if (e < 3) { for (let i = 0; i < 7; i++) gp.box(.16, .04, .14, ic, -.55 + i * .18, .04, (i % 2 - .5) * .24); } else { gp.rbox(1.52 * S, .24 * S, .58, .06, e > 6 ? gold : e === 6 ? white : dark, 0, .15 * S, .02, .02); gp.box(1.2 * S, .03, .03, glow(D.E.glow, 1.6), 0, .16 * S, .32); gp.kid(fan(.24 * S, e, .06), -.35 * S, .15 * S, .33); gp.kid(fan(.24 * S, e, .06), .35 * S, .15 * S, .33); } gp.box(.04, .3 * S, .62, steel, -.77 * S, .1, 0);
  D.part(e < 3 ? 'Video card' : e < 7 ? 'Graphics card' : 'Reality card', gp, [bx + .02, by - .42 * S, z + .4], {ex: [0, 0]});
  const dx = e < 6 ? .92 : .72; if (e < 6) { D.part(e < 4 ? 'Hard drive' : 'SSD', driveBox(e, .55, .6, .2), [dx, .1, -.1]); if (e < 4) { const q = bag().rbox(.65, .3, .8, .03, steel, 0, 0, 0, .01).box(.03, .2, .7, D.trim, .33, 0, 0); D.part(e === 1 ? 'Floppy drive' : 'Disc drive', q, [.9, 1.1, 0]); } else D.part('Front fan', new T.Group().add(turnY(fan(.42, e, .16, D.E.glow), PI / 2)), [1.1, 1, .05]); }
  else D.part('Storage crystal', driveBox(e, .5, .5, .2), [dx, -.55, 0]);
  D.solder('Solder the power rail', [[bx - bw * .4, by - bh * .42, z + .1], [bx, by - bh * .42, z + .1], [bx + bw * .3, by - bh * .38, z + .1]]);
  D.cable('Board power cable', e < 6 ? [-.4, .85, .2] : [-.1, .65, .3], [bx + .76 * S, by + .1, z + .1], e < 3 ? '#e3b62c' : e === 5 ? '#f2f3f5' : e > 5 ? D.E.glow : '#1b1c20', .045); D.cable('Drive cable', [dx, e < 6 ? -.2 : -.4, .1], [bx + .7 * S, by - .75 * S, z + .1], '#d3392f', .04);
  backCover(D, o, d, b => { if (e < 4) for (let i = 0; i < 8; i++) b.box(.8, .035, .01, dark, -.3, .7 - i * .09, .047); if (e > 5) b.ring(.7, .02, glow(D.E.glow, 1.4), 0, 0, .05); }, [], e < 4 ? 'Side panel' : 'Glass panel', e < 4 ? bodyIn : glass(e === 5 ? '#ffffff' : '#a9c4e8', .2));
  D.screws('Screw on the panel', round ? [0, 1, 2, 3].map(i => [Math.cos(i * PI / 2 + .8) * 1.28, Math.sin(i * PI / 2 + .8) * 1.28, d / 2 + .08]) : corners(w / 2 - .13, h / 2 - .13, d / 2 + .08), .06);
  D.view.pitch = -.3; D.boot(e < 6 ? [fx + .05, e < 3 ? .25 : 1.38, 0] : [e === 6 ? w / 2 : 0, 0, e === 6 ? 0 : d / 2 + .1], 'fin'); D.fin = {yaw: -.62, pitch: .12, r: 3.1};
  const m = monitor(e, 'desk'); m.position.set(-2.7, .1, .5); m.rotation.y = .5; D.extra.add(m); D.screens.push(m.userData.s); if (round) D.holo(holoObj(D.E.glow, .3, e === 8), cx, cy, d / 2 + .5);
};

function pad(e, c) { // game controller lying flat, top toward +Z
  const b = bag(), g = e > 6 ? glow(ERAS[e].glow, 1.3) : 0;
  if (e === 1) b.rbox(1.5, .7, .18, .1, c, 0, 0, 0, .04); else { b.rbox(1.35, .75, .26, .3, c, 0, .05, 0, .08); for (const s of [-1, 1]) b.rbox(.42, .95, .28, .2, c, s * .6, -.18, -.02, .09, 0, 0, s * .3); }
  b.box(.3, .09, .06, dark, -.48, .1, .12).box(.09, .3, .06, dark, -.48, .1, .12); ['#e2402f', '#3f8cff', '#f2cf2e', '#3fae5a'].slice(0, e === 1 ? 2 : 4).forEach((k, i) => { const a = i * PI / 2; b.cyl(.065, .08, g || mat(k, 0, .3), .48 + Math.cos(a) * .14, .1 + Math.sin(a) * .14, .13); });
  if (e > 1) for (const s of [-1, 1]) b.cyl(.07, .16, dark, s * .24, -.14, .16).cyl(.12, .04, rubber, s * .24, -.14, .24); return b.build();
}
B.console = D => {
  const e = D.e, d = [.7, 1, .6, .55, .7, .5, .6, .8][e - 1], o = [{w: 3, h: 2.2, r: .18}, {w: 2.4, h: 2.4, r: .22}, {w: 3, h: 2.1, r: .6}, {w: 3.1, h: 2.2, r: .03}, {w: 3.2, h: 2, r: .5}, {R: 1.4, n: 56}, {R: 1.55, n: 6}, {R: 1.5, n: 8, rot: PI / 8}][e - 1]; if (o.r) o.r = clamp_(o.r * D.rk, .02, .95);
  const w = o.R ? o.R * 1.62 : o.w - .24, h = o.R ? o.R * 1.5 : o.h - .24, Y = -(o.R ? o.R * (o.n === 6 ? .866 : .97) : o.h / 2), z = FL(d), c = !D.opt.color ? {1: mat('#c5c6cd', 0, .6), 2: mat('#6b4bb8', 0, .3), 4: mat('#1c1d21', .1, .4), 5: mat('#f1f3f5', 0, .35)}[e] || D.body : D.body;
  const b = shell(o, d, .08, c); if (e < 6) { for (const s of [-1, 1]) { b.rbox(.38, .05, .2, .02, dark, s * .5, Y, -.02, .01); } b.cyl(.05, .04, glow(e === 1 ? '#ff5040' : D.E.glow), w * .4, Y, .05, 'y'); if (e > 3) b.box(w * .9, .02, .02, glow(e === 4 ? '#3f8cff' : D.E.glow, 1.6), 0, Y - .005, d * .2); } else b.ring(o.R * (o.n === 6 ? .92 : 1), .025, glow(D.E.glow, 1.5), 0, 0, 0);
  D.base('Bottom shell', b);
  const bw = w * .6, bh = h * .92, bx = -w * .19, cx = bx, cy = h * .16, s = .46;
  D.part('Main board', socket(pcb(bw, bh, e, D.seed, [[0, cy, .38, .38]]), 0, cy, s), [bx, 0, z + .04]); D.screws('Screw in the board', corners(bw / 2 - .07, bh / 2 - .07, z + .07).map(q => [q[0] + bx, q[1], q[2]]), .045);
  D.part(e < 3 ? D.E.chip : e < 6 ? 'Game processor' : D.E.chip, cpu(s, e, D.g[0]), [cx, cy, z + .12], {spin: 1}); const k = .3; D.solder('Solder the processor', [[-k, -k], [k, -k], [k, k], [-k, k]].map(q => [cx + q[0], cy + q[1], z + .1]), 1);
  D.paint('paste', e > 5 ? 'Spread cryo gel' : 'Spread thermal paste', .34, .34, [cx, cy, z + .2]);
  const hs = sink(.75, .75, .2, e); if (e > 2 && e < 7) hs.kid(fan(.32, e, .08), 0, 0, .13); D.part('Heatsink', hs, [cx, cy, z + .29]);
  D.part('Power supply', bag().rbox(w * .32, h * .4, .26, .04, e > 6 ? gold : e < 3 ? steel : dark, 0, 0, 0).plane(w * .28, w * .14, label('AC 100-240', 'POWER', '#f3d23c', '#1c1d21'), 0, 0, .134), [w * .33, h * .26, z + .15]);
  if (e === 1) D.part('Cartridge slot', bag().rbox(1.1, .36, .3, .04, dark, 0, 0, 0).box(.95, .1, .32, gold, 0, 0, 0), [bx, -h * .3, z + .22]); else if (e < 6) { const q = discDrive(Math.min(.46, h * .24), e); D.part('Disc drive', q, [w * .3, -h * .22, z + .14]); } else D.part('Storage crystal', driveBox(e, w * .3, h * .3, .2), [w * .31, -h * .2, z + .15]);
  D.cable('Power cable', [w * .33, h * .05, z + .3], [bx + bw * .4, -h * .06, z + .1], '#e3b62c', .04); D.cable('Drive cable', [w * .2, -h * .38, z + .2], [bx + bw * .3, -h * .38, z + .1], e > 5 ? D.E.glow : '#8f959d', .045);
  backCover(D, o, d, b => {
    if (e === 1) { b.box(1.2, .3, .02, dark, 0, .1, .045); b.rbox(1.05, .22, .75, .04, mat('#5b5f69', 0, .6), 0, .1, .3, .02); b.add(new T.PlaneGeometry(.85, .45), label('JUMP DAD', '64 MEG', '#e2402f', '#fff'), 0, -.015, .4, PI / 2); for (const s of [-1, 1]) b.rbox(.35, .16, .08, .05, s < 0 ? mat('#d9493a', 0, .4) : D.trim, s * 1, -.7, .07); for (let i = 0; i < 6; i++) b.box(.8, .03, .02, dark, 0, .5 + i * .08, .045); }
    if (e === 2) { b.cyl(.92, .08, D.trim, 0, .1, .07, 'z', 48).cyl(.5, .1, c, 0, .1, .08, 'z', 40).ring(.92, .02, steel, 0, .1, .1); b.rbox(.4, .14, .06, .05, D.trim, .85, -1.02, .07); }
    if (e === 3) { b.ring(.36, .035, steel, .9, -.3, .05).cyl(.24, .05, glow('#7be36b', 1), .9, -.3, .05); for (let i = 0; i < 12; i++) b.box(.03, 1, .02, dark, -1 + i * .09, 0, .045); }
    if (e === 4) { b.box(3.1, .02, .1, dark, 0, .25, .01); b.box(3.08, 1.05, .03, mat('#2c2e33', .1, .15), 0, .8, .045); for (let i = 0; i < 16; i++) b.box(.02, .8, .02, dark, .1 + i * .08, -.4, .045); }
    if (e === 5) { const q = rr(3.5, 2.35, .7); b.ext(q, .08, c, 0, 0, .12, .035); b.rbox(2.6, .5, .05, .2, dark, 0, 0, .17, .01).box(2.2, .03, .02, glow(D.E.glow, 1.6), 0, .28, .17); }
    if (e === 6) b.cyl(.9, .06, D.trim, 0, 0, .06, 'z', 48).cyl(.3, .04, glow(D.E.glow, 1.6), 0, 0, .08, 'z', 40);
    if (e > 6) { b.ring(.8, .04, gold, 0, 0, .07).cyl(.7, .04, glow(D.E.glow, 1), 0, 0, .05, 'z', 48); for (let i = 0; i < o.n; i++) { const a = o.rot ? o.rot + i * PI * 2 / o.n : i * PI * 2 / o.n; b.box(.5, .04, .03, gold, Math.cos(a) * 1.12, Math.sin(a) * 1.12, .06, 0, 0, a); } }
  }, [], 'Top shell', c);
  D.screws('Screw the case shut', o.R ? [0, 1, 2, 3].map(i => [Math.cos(i * PI / 2 + .52) * 1.2, Math.sin(i * PI / 2 + .52) * 1.2, d / 2 + .08]) : corners(o.w / 2 - .16, o.h / 2 - .16, d / 2 + (e === 5 ? .2 : .08)), .055);
  D.boot([w * .4, Y, .05], 'fin'); D.fin = {yaw: .3, pitch: -.85, r: 3.2}; const tv = monitor(e, 'game', 2.8); tv.rotation.x = PI / 2; tv.position.set(0, 1.9, 1.3); D.extra.add(tv, o3(pad(e, c), [.1, Y - .8, -.1])); D.screens.push(tv.userData.s);
  if (e > 6) D.holo(holoObj(D.E.glow, .55, e === 8), 0, 0, 1);
};

function dpad(b, x, y, z, e) { b.box(.42, .14, .12, dark, x, y, z).box(.14, .42, .12, dark, x, y, z); }
function abxy(b, x, y, z, e, n = 4) { const m = ['#e2402f', '#f2cf2e', '#3fae5a', '#3f8cff']; for (let i = 0; i < n; i++) { const a = i * PI * 2 / n + (n === 2 ? .5 : 0); b.cyl(.085, .13, e > 6 ? glow(ERAS[e].glow, 1.2) : mat(m[i], 0, .3), x + Math.cos(a) * .17, y + Math.sin(a) * .17, z); } }
function stick(b, x, y, z) { b.cyl(.17, .04, D3, x, y, z + .06).cyl(.07, .16, steel, x, y, z).cyl(.13, .05, rubber, x, y, z - .08); }
const D3 = mat('#33363d', .3, .5);
B.handheld = D => {
  const e = D.e;
  if (e === 2) slab(D, {w: 1.95, h: 3.2, d: .5, r: .22, s: [1.4, 1.25, 0, .75, .03], kind: 'game', holes: [hole(1.6, .75, .1, 0, -.6)], controls: () => { const b = bag().rbox(1.65, .8, .04, .1, rubber, 0, 0, .04); dpad(b, .45, 0, -.08); abxy(b, -.45, 0, -.08, 2, 2); D.part('Button board', b, [0, -.6, -.19]); }, front: b => { b.rbox(1.65, .03, .02, .01, dark, 0, 1.46, -.25, .002); for (let i = 0; i < 5; i++) b.rbox(.04, .4, .02, .02, dark, -.35 - i * .11, -1.25, -.25, .003, 0, 0, -.4); }, guts: {cam: 0}, pwr: [.9, 1.2, 0]});
  else if (e === 3) { const o = {w: 2.8, h: 1.7, r: .2}, d = .36, y = -.9, b = shell(o, d, .08, D.body, [hole(1.4, 1.1, .04, 0, 0), hole(.5, 1.1, .1, -1.05), hole(.5, 1.1, .1, 1.05)]), g = new T.Group(), m = b.build(); m.position.y = y; g.add(m); D.base('Lower shell', g);
    const s = screen(1.45, 1.15, 3, 'music'); s.rotation.y = PI; D.part('Touch screen', new T.Group().add(s, bag().rbox(1.5, 1.18, .02, .03, steel, 0, 0, .02).build()), [0, y, -d / 2 + .04]); const c = bag(); for (const q of [-1, 1]) c.rbox(.54, 1.14, .04, .1, rubber, q * 1.05, 0, .04); dpad(c, 1.05, .1, -.06); abxy(c, -1.05, .1, -.06, 3); D.part('Button board', c, [0, y, -d / 2 + .06]);
    guts(D, {w: 2.55, h: 1.45, y, z: FL(d) + .03, d: .26, flex: 1}); const l = lidPart(D, 'Upper screen', {w: 2.8, h: 1.7, r: .2}, .22, 2, 1.3, 0, 'game'); D.cable('Hinge ribbon', [0, -.3, .1], [0, .3, .1], '#c98a2b', .04); backCover(D, {...o, y}, d, b => b.rbox(.7, .12, .02, .03, dark, 0, .7, .05, .005)); D.screws('Screw the case shut', corners(1.25, .68, d / 2 + .07, y), .05);
    D.paint('polish', 'Wipe the screen', 2, 1.3, [0, .89, -.13], 1); D.boot([-1.2, y - .65, -d / 2]); D.fold = t => l.obj.rotation.x = -t * .75; D.fin = {yaw: PI + .3, pitch: -.7}; }
  else if (e === 6) { book(D, 1.6, 2.5, .24, 'game', 'Flex half'); for (const s of [-1, 1]) { const b = bag().rbox(.4, 2.4, .3, .18, D.trim, 0, 0, 0, .06); stick(b, 0, .5 * s, -.2); s < 0 ? abxy(b, 0, .4, -.18, 6) : dpad(b, 0, -.4, -.16); D.extra.add(o3(b.build(), [s * 1.86, 0, 0])); } D.fold = null; D.extra.on = 1; }
  else { const i = e - 4, w = 3.4, h = [1.55, 1.7, 0, 1.6, 1.9][i], d = .34; const ctl = () => { const b = bag(); for (const s of [-1, 1]) b.rbox(.5, 1.2, .04, .1, rubber, s * 1.33, 0, .04); stick(b, 1.33, .32, -.06); stick(b, -1.33, -.32, -.06); dpad(b, 1.33, -.3, -.06); abxy(b, -1.33, .28, -.06, e); D.part('Sticks and buttons', b, [0, 0, -d / 2 + .06]); };
    slab(D, {w, h, d, r: [.3, .4, 0, .78, .94][i], s: [2, h - .3, 0, 0, .06], kind: 'game', holes: [hole(.46, 1.15, .2, -1.33), hole(.46, 1.15, .2, 1.33)], controls: ctl, guts: {cam: 0}, back: b => { if (e < 7) { for (let k = 0; k < 8; k++) b.box(.05, .4, .012, dark, -.3 + k * .09, .3, .047); if (e === 5) for (const s of [-1, 1]) b.rbox(.5, 1.4, .12, .2, D.trim, s * 1.35, 0, .08, .05); } else veins(D, 2.6, 1.4, .06)(b); }, pwr: [-1.5, h / 2 - .02, 0]}); if (e > 6) D.holo(holoObj(D.E.glow, .4, e === 8), 0, 0, -.9); }
};

B.camera = D => {
  const e = D.e, i = e - 2, w = [2.7, 2.8, 2.9, 2.2, 2.6, 0][i], h = [1.7, 1.8, 1.9, 1.8, 2.6, 0][i], d = [.7, .8, .8, .8, .6, .7][i], o = e === 7 ? {R: 1.45, n: 56} : {w, h, r: [.3, .35, .16, .3, .5][i]}, z = FL(d), W = w || 2.3, H = h || 2.3, lx = e === 5 ? -.4 : 0, ly = e === 5 ? .25 : 0;
  const b = shell(o, d, .08, D.body, e === 6 ? [] : [hcirc(.5, lx, ly)]); if (e < 5) { b.rbox(W * .3, .16, .4, .06, D.trim, W * .28, H / 2 + .05, 0, .03, PI / 2 * 0).cyl(.15, .14, steel, -W * .32, H / 2 + .06, 0, 'y').rbox(.5, .22, .05, .04, mat('#fff6da', 0, .2, {emissive: '#fff6da', emissiveIntensity: .25}), W * .28, H * .33, -d / 2, .01); if (e === 4) b.rbox(.9, .34, .6, .08, D.body, 0, H / 2 + .12, 0, .04).rbox(.5, 1.7, .2, .15, rubber, W * .42, 0, -d / 2 + .02, .06); }
  D.base('Camera body', b);
  D.part('Image sensor', bag().rbox(.8, .7, .05, .04, mat(D.E.pcb), 0, 0, 0).rbox(.55, .42, .03, .02, mat('#3a2f7c', .8, .08), 0, 0, -.035, .004).box(.6, .47, .02, gold, 0, 0, -.02), [lx, ly, z + .08], {spin: 1});
  guts(D, {w: W - .3, h: H - .28, z: z + .12, d: .4, flex: 1, bottom: e < 5 ? 1 : 0});
  const L = bag(); if (e === 6) { for (let k = 0; k < 7; k++) { const a = k * PI / 3; lens(L, .3, .2, k ? Math.cos(a) * .68 : 0, k ? Math.sin(a) * .68 : 0, 0, e, -1); } } else { const n = e === 5 ? 1 : e === 3 ? 4 : 3; for (let k = 0; k < n; k++) { const r = .66 - k * .05; L.cyl(r, .24, k % 2 ? dark : D.trim, 0, 0, -k * .22, 'z', 44); if (k === 1) for (let q = 0; q < 30; q++) L.box(.03, .03, .2, rubber, Math.cos(q * PI / 15) * r, Math.sin(q * PI / 15) * r, -k * .22); } lens(L, .56 - n * .02, .12, 0, 0, -n * .22 + .05, e, -1); }
  D.part(e > 5 ? 'Lens array' : 'Lens', L, [lx, ly, -d / 2 - .1], {view: 'front', big: 1});
  const g = new T.Group(), sw = Math.min(1.7, W * .62), sh = Math.min(1.2, H * .6), s = screen(sw, sh, e, 'cam'); s.position.set(W * -.1, 0, .055); g.add(s); const c = lidPlate(o, .09, D.body); if (e !== 7) { c.cyl(.16, .05, D.trim, W * .36, 0, .06).cyl(.07, .07, dark, W * .36, 0, .07); for (const q of [-1, 1]) c.cyl(.06, .05, dark, W * .36, q * .4, .06); } g.add(c.build()); D.part('Back with screen', g, [0, 0, d / 2 + .03], {big: 1, lid: 1});
  D.screws('Screw the case shut', o.R ? corners(.92, .92, d / 2 + .07) : corners(W / 2 - .16, H / 2 - .13, d / 2 + .07), .05); D.paint('polish', e === 6 ? 'Wipe the lenses' : 'Wipe the lens', e === 6 ? 1.7 : .9, e === 6 ? 1.7 : .9, [lx, ly, -d / 2 - (e === 6 ? .25 : e === 5 ? .24 : e === 3 ? .92 : .7)], 1); D.boot(o.R ? [0, 1.4, 0] : [-W * .32, H / 2 + .1, 0]); D.fin = {yaw: PI + .5, pitch: -.12}; if (e === 7) D.holo(holoObj(D.E.glow, .5), 0, 0, -1.6);
};

B.music = D => {
  const e = D.e;
  if (e === 2) { const o = {R: 1.6, n: 60}, d = .46; const b = shell(o, d, .08, D.body); b.box(.5, .1, .16, D.trim, 0, -1.58, 0); for (let i = 0; i < 4; i++) b.cyl(.07, .06, dark, -.5 + i * .33, -1.56 + Math.abs(i - 1.5) * .04, .1, 'y'); D.base('Lower shell', b);
    guts(D, {w: 2, h: 2.3, z: FL(d), d: .2, bottom: 0, shield: 0}); D.part('Disc drive', discDrive(.95, 2), [0, 0, .06]); D.screws('Screw in the drive', corners(.88, .88, .13), .05); D.cable('Drive ribbon', [.3, -.95, .12], [.75, -1.05, -.05], '#c98a2b', .035);
    const g = new T.Group(), s = screen(.9, .3, 2, 'music'); s.position.set(0, -1.15, .06); g.add(s, lidPlate(o, .08, D.body, [hcirc(.8)]).cyl(.82, .03, glass('#d9f1ff', .3), 0, 0, 0, 'z', 48).ring(.82, .03, D.trim, 0, 0, .03).build()); D.part('Lid', g, [0, 0, d / 2 + .03], {big: 1, lid: 1}); D.paint('polish', 'Wipe the lid', 1.6, 1.6, [0, 0, d / 2 + .1]); D.boot([-.5, -1.6, .1], 'fin'); D.fin = {yaw: .2, pitch: -.6}; return; }
  if (e === 3) return slab(D, {w: 1.85, h: 3.1, d: .36, r: .2, s: [1.5, 1.2, 0, .75, .04], kind: 'music', plate: D.opt.color ? 0 : white, front: b => b.cyl(.66, .05, mat('#dfe3e7', 0, .35), 0, -.7, -.18, 'z', 48).cyl(.24, .07, white, 0, -.7, -.18, 'z', 36), guts: {cam: 0}});
  if (e === 4) return slab(D, {w: 2.2, h: 2.3, d: .36, r: .3, s: [1.95, 2.05, 0, 0, .15], kind: 'music', guts: {cam: 0, flex: 0}, back: b => b.rbox(1.4, 1.8, .1, .2, D.trim, 0, -.1, .12, .03)});
  if (e === 5) return slab(D, {w: 1.9, h: 3.2, d: .42, r: .08, s: [1.65, 2.3, 0, .3, .03], kind: 'music', front: b => { b.cyl(.2, .26, gold, -1.02, 1.1, 0, 'x', 40); for (let i = 0; i < 3; i++) b.rbox(.38, .16, .06, .04, D.trim, (i - 1) * .5, -1.22, -.2, .01); b.cyl(.1, .06, gold, .5, 1.6, 0, 'y').cyl(.1, .06, gold, .15, 1.6, 0, 'y'); }, guts: {cam: 0}});
  slab(D, {w: 2.6, h: 2.6, o: {R: 1.6, n: 6, rot: PI / 2}, d: .5, r: .2, gw: 2.1, gh: 2.3, s: [1.5, 1.7, 0, 0, .3], kind: 'music', guts: {cam: 0}, sp: [[0, -1.3, .32], [0, 1.3, .32]], back: b => b.ring(.7, .03, glow(D.E.glow, 1.5), 0, 0, .06)}); D.holo(holoObj(D.E.glow, .4), 0, 0, -.9);
};

B.watch = D => {
  const e = D.e, i = e - 4, d = [.5, .52, .3, .46, .5][i], o = [{w: 1.75, h: 2, r: .5}, {w: 2, h: 2.15, r: .4}, {w: 1.4, h: 2.4, r: .3}, {R: 1.08, n: 56}, {R: 1.05, n: 56}][i], w = o.R ? 2.1 : o.w, h = o.R ? 2.1 : o.h, q = o.R ? .74 : 1;
  const st = e === 5 ? mat('#f0772b', 0, .85) : e > 6 ? gold : e === 6 ? glass(D.E.glow, .5) : rubber, sw = w * (o.R ? .6 : .72); const strap = s => { const b = bag(), sh = new T.Shape(); sh.moveTo(-sw / 2, 0); sh.lineTo(sw / 2, 0); sh.lineTo(sw * .38, 1.25); sh.quadraticCurveTo(0, 1.42, -sw * .38, 1.25); sh.lineTo(-sw / 2, 0); if (s < 0) for (let k = 0; k < 4; k++) sh.holes.push(hcirc(.055, 0, .5 + k * .19)); if (e > 6) { for (let k = 0; k < 5; k++) b.rbox(sw * (1 - k * .05), .2, .12, .06, st, 0, s * (.1 + k * .24), 0, .03); } else { b.ext(sh, .1, st, 0, 0, 0, .03, 0, 0, s < 0 ? PI : 0); if (s > 0) b.rbox(sw * .9, .2, .08, .06, steel, 0, 1.3, 0, .02); } return b; };
  const sg = o.R ? [1.45, 1.45, 0, 0, .7] : [w - .24, h - .24, 0, 0, o.r * .75];
  slab(D, {w, h, d, r: o.r || .3, o: o.R ? o : {}, s: sg, kind: 'watch', gw: w * q, gh: h * q, front: b => { b.cyl(.13, .14, gold, -w / 2 - .06, h * .16, 0, 'x', 24); if (o.R) for (let k = 0; k < 12; k++) { const a = k * PI / 6; b.box(.03, .09, .02, gold, Math.sin(a) * .9, Math.cos(a) * .9, -d / 2 - .005, 0, 0, -a); } if (e === 5) b.rbox(.08, .4, .1, .03, mat('#f0772b', 0, .5), w / 2 + .03, 0, 0, .02); },
    guts: {cam: 0, bottom: 0, flex: 0, sc: 2}, mid: () => { }, back: b => { b.cyl(.55, .06, dark, 0, 0, .06, 'z', 40).ring(.55, .02, steel, 0, 0, .07); for (let k = 0; k < 4; k++) b.cyl(.09, .02, k % 2 ? glow('#5fe06b', 1.4) : mat('#802020', .3, .1), Math.cos(k * PI / 2) * .28, Math.sin(k * PI / 2) * .28, .095); }, sp: o.R ? [[-.62, -.62, d / 2 + .07], [.62, .62, d / 2 + .07]] : corners(w / 2 - .2, h / 2 - .2, d / 2 + .07).slice(0, 2), pwr: [-w / 2 - .1, h * .16, 0]});
  const end = D.steps.splice(-2); D.part('Upper strap', strap(1), [0, h / 2 - .04, 0], {ex: [0, .8], big: 1}); D.part('Lower strap', strap(-1), [0, -h / 2 + .04, 0], {ex: [0, -.8], big: 1}); D.steps.push(...end); if (e > 6) D.holo(holoObj(D.E.glow, .35, e === 8), 0, 0, -.8);
};

B.earbuds = D => {
  const e = D.e, i = e - 4, c = !D.opt.color && e < 6 ? (e === 4 ? white : mat('#26282d', .1, .3)) : D.body, o = [{w: 2.3, h: 2.1, r: .6}, {w: 2.7, h: 1.9, r: .5}, {w: 2.6, h: 2, r: .95}, {R: 1.35, n: 8, rot: PI / 8}, {R: 1.3, n: 56}][i], d = .85, z = FL(d), W = o.R ? 2.1 : o.w - .3, H = o.R ? 1.9 : o.h - .3;
  D.base('Case shell', shell(o, d, .1, c).cyl(.04, .04, glow('#5fe06b'), 0, -(o.R ? 1.28 : o.h / 2), .1, 'y'));
  D.part('Charging coil', (() => { const b = bag(); for (let k = 0; k < 7; k++) b.ring(.2 + k * .055, .02, copper, 0, 0, 0); return b.cyl(.13, .03, dark, 0, 0, 0); })(), [0, 0, z + .03]);
  D.part('Charging board', socket(pcb(W * .9, H * .42, e, D.seed, [[-.3, 0, .25, .25]]), -.3, 0, .3), [0, H * .24, z + .12]); D.part('Audio chip', cpu(.3, e, D.g[0]), [-.3, H * .24, z + .2], {spin: 1}); D.solder('Solder the chip', [[-.2, -.2], [.2, -.2], [.2, .2], [-.2, .2]].map(q => [-.3 + q[0], H * .24 + q[1], z + .17]), 1);
  D.part(D.E.cell, cell(W * .8, H * .36, .2, e, D.g[2]), [0, -H * .26, z + .18]); D.cable('Battery cable', [.3, -.12, z + .32], [.45, .22, z + .16]);
  const wells = [hcirc(.36, -.48, .1), hcirc(.36, .48, .1)]; const cr = lidPlate(o.R ? {...o, R: o.R - .1} : {w: o.w - .2, h: o.h - .2, r: o.r - .1}, .08, e > 6 ? gold : D.trim, wells); for (const s of [-1, 1]) cr.cyl(.35, .04, dark, s * .48, .1, -.12).cyl(.04, .05, gold, s * .48 - .1, .1, -.1).cyl(.04, .05, gold, s * .48 + .1, .1, -.1); D.part('Bud cradle', cr, [0, 0, d / 2 - .12]); D.screws('Screw in the cradle', [[0, -.6, d / 2 - .07], [0, .72, d / 2 - .07]], .05);
  const bud = s => { const b = bag(); if (e === 8) { b.ball(.3, c, 0, 0, .1).ball(.16, glow(D.E.glow, 1.6), 0, 0, .32); b.tube([[0, -.2, .1], [s * .1, -.5, .15], [s * .02, -.75, .1]], .025, glow(D.E.glow, 1.5)); return b; } b.add(new T.SphereGeometry(.31, 24, 18), c, 0, 0, .1); b.cyl(.17, .22, mat('#3a3d44', 0, .9), 0, 0, -.1, 'z', 24, .13); b.cyl(.13, .03, e > 5 ? glow(D.E.glow, 1.4) : steel, 0, 0, .41); if (e === 4) b.add(new T.CapsuleGeometry(.1, .6, 6, 14), c, 0, -.38, .2); if (e === 5) b.rbox(.24, .75, .16, .11, c, 0, -.3, .26, .05).rbox(.1, .3, .01, .04, D.trim, 0, -.35, .345, .003); if (e === 6) b.ring(.33, .03, glow(D.E.glow, 1.3), 0, 0, .1); if (e === 7) b.add(new T.TorusGeometry(.42, .04, 8, 30, 4), gold, 0, -.05, .1, 0, 0, s); return b; };
  D.part('Left bud', bud(-1), [-.48, .1, d / 2 - .02], {ex: [-.4, 0]}); D.part('Right bud', bud(1), [.48, .1, d / 2 - .02], {ex: [.4, 0]});
  const ly = o.R ? 1.25 : o.h / 2, lg = new T.Group(), lo = o, lm = lidPlate(lo, .1, c, [], 0).ext(outline(lo, .12), .06, mat('#8a9098', .5, .5), 0, 0, -.06, .01).build(); lm.position.set(0, (o.R ? 1.25 : o.h / 2) + .08, .05); lg.add(lm, bag().cyl(.06, 1, steel, 0, 0, 0, 'x').build()); lg.position.y = 0; const l = D.part('Case lid', lg, [0, ly, d / 2], {big: 1});
  D.paint('polish', 'Wipe the case', 1.5, .5, [0, -.65, d / 2 + .02]); D.boot([0, -(o.R ? 1.3 : o.h / 2), .1], 'fin'); D.fold = t => l.obj.rotation.x = t * .7; D.fin = {yaw: .2, pitch: -.7}; if (e > 6) D.holo(holoObj(D.E.glow, .35, e === 8), 0, .1, 1.2);
};

B.headset = D => {
  const e = D.e, slim = e === 6, w = 3.1, h = [1.7, 1, 1.5, 1.3][e - 5], d = [1, .36, .6, .6][e - 5], o = {w, h, r: h * .45}, z = FL(d), c = e === 5 && !D.opt.color ? white : D.body;
  const b = shell(o, d, .08, c); if (e === 5) { b.rbox(2.8, 1.4, .1, .6, dark, 0, 0, -d / 2 - .02, .04); for (const q of corners(1.1, .48, 0)) lens(b, .13, .1, q[0], q[1], -d / 2 - .06, 5, -1); } else { b.rbox(w - .12, h - .12, .06, h * .4, mat(e === 6 ? '#0b2a30' : e === 7 ? '#8fb6ff' : '#34102a', .7, .08), 0, 0, -d / 2 - .01, .02).box(w * .7, .03, .02, glow(D.E.glow, 1.7), 0, h * .3, -d / 2 - .045); }
  if (e > 6) for (let k = 0; k < 5; k++) b.add(new T.ConeGeometry(.08, .35 + .2 * (2 - Math.abs(k - 2)), 5), gold, (k - 2) * .55, h / 2 + .2, 0); D.base('Visor shell', b);
  D.part('Main board', socket(pcb(1.1, h * .7, e, D.seed, [[0, 0, .24, .24]]), 0, 0, .3), [0, 0, z + .03]); D.part(D.E.chip, cpu(.3, e, D.g[0]), [0, 0, z + .11], {spin: 1}); D.solder('Solder the chip', [[-.2, -.2], [.2, -.2], [.2, .2], [-.2, .2]].map(q => [q[0], q[1], z + .08]), 1);
  for (const s of [-1, 1]) { const g = new T.Group(), sc = screen(.82, h * .6, e, 'game'); sc.position.z = .03; g.add(sc, bag().rbox(.88, h * .66, .05, .06, steel, 0, 0, 0).build()); D.part(s < 0 ? 'Left display' : 'Right display', g, [s * .86, 0, z + .12]); }
  D.cable('Left display cable', [-.5, h * .22, z + .16], [-.25, h * .25, z + .08], '#c98a2b', .03); D.cable('Right display cable', [.5, h * .22, z + .16], [.25, h * .25, z + .08], '#c98a2b', .03);
  D.part(D.E.cell, cell(slim ? .5 : .46, h * .62, .14, e, D.g[2]), [0, 0, z + .28]);
  for (const s of [-1, 1]) { const l = bag().cyl(Math.min(.42, h * .36), .16, dark, 0, 0, 0, 'z', 40).cyl(Math.min(.37, h * .31), .17, mat('#a9c8ff', .5, .04, {transparent: true, opacity: .55}), 0, 0, .01, 'z', 40).ring(Math.min(.4, h * .34), .03, e > 6 ? gold : steel, 0, 0, .08); D.part(s < 0 ? 'Left lens' : 'Right lens', l, [s * .86, 0, d / 2 - (slim ? 0 : .12)]); }
  const f = outline({w: w - .05, h: h - .04, r: h * .42}); f.holes.push(hole(w - .5, h - .36, h * .3)); D.part(slim ? 'Nose frame' : 'Face cushion', bag().ext(f, slim ? .08 : .28, slim ? D.trim : rubber, 0, 0, 0, .03), [0, 0, d / 2 + (slim ? .05 : .14)], {big: 1}); D.screws('Screw in the frame', [[-1.4, 0, d / 2 + (slim ? .1 : .29)], [1.4, 0, d / 2 + (slim ? .1 : .29)]], .05);
  const arm = bag(), m = e > 6 ? gold : slim ? D.body : mat('#3a3d44', 0, .8); if (slim) for (const s of [-1, 1]) arm.rbox(1.9, .16, .08, .06, m, s * 1.52, .2, .95, .03, 0, PI / 2).box(.06, .06, 1.2, glow(D.E.glow, 1), s * 1.57, .2, .95); else { const n = 26; for (let k = 0; k <= n; k++) { const a = k / n * PI; arm.box(.09, .3, .26, k % 13 === 0 ? steel : m, Math.cos(a) * 1.58, .05, Math.sin(a) * 1.75, 0, -a); } if (e === 5) { for (let k = 0; k <= 16; k++) { const a = .1 + k / 16 * 1.5; arm.box(.34, .06, .2, m, 0, .1 + Math.sin(a * 2 * 1) * .95, k / 16 * 1.7, 0); } for (const s of [-1, 1]) arm.cyl(.32, .2, dark, s * 1.5, -.1, .8, 'x'); } }
  D.part(slim ? 'Side arms' : 'Head strap', arm, [0, 0, d / 2 - .1], {big: 1}); D.paint('polish', 'Wipe the visor', w - .5, h - .3, [0, 0, -d / 2 - .08], 1); D.boot([1.2, h / 2, 0]); D.fin = {yaw: PI + .55, pitch: .15, r: 2.4}; D.holo(holoObj(D.E.glow, .4, e === 8), 0, 0, -d / 2 - 1.1);
};

B.drone = D => {
  const e = D.e, n = [4, 6, 4, 3][e - 5], o = e === 8 ? {R: .85, n: 48} : e === 7 ? {R: .85, n: 8, rot: PI / 8} : {w: 1.25, h: 1.7, r: .4}, d = .55, z = FL(d), R = 1.62, a0 = n === 4 ? PI / 4 : PI / 2, at = i => [Math.cos(a0 + i * PI * 2 / n) * R, Math.sin(a0 + i * PI * 2 / n) * R];
  const b = shell(o, d, .08, D.body); for (let i = 0; i < n; i++) { const [x, y] = at(i), a = a0 + i * PI * 2 / n; if (e < 7) b.rbox(1.15, .15, .13, .06, D.trim, x * .63, y * .63, 0, .03, 0, 0, a).cyl(.19, .2, D.body, x, y, 0).cyl(.03, .3, dark, x, y, -.2); else b.ring(.42, .05, gold, x, y, 0).tube([[x * .4, y * .4, 0], [x * .55, y * .55, .15], [x * .75, y * .75, 0]], .035, gold); b.cyl(.04, .03, glow(i < n / 2 ? '#5fe06b' : '#ff5040'), x * .8, y * .8, -.08); } D.base('Frame', b);
  const s = .3; D.part('Flight board', socket(pcb(.95, .8, e, D.seed, [[0, 0, .24, .24]]), 0, 0, s), [0, .3, z + .04]); D.part(e < 6 ? 'Flight chip' : D.E.chip, cpu(s, e, D.g[0]), [0, .3, z + .12], {spin: 1}); D.solder('Solder the motor wires', [[-.4, .05, z + .1], [-.2, -.02, z + .1], [.2, -.02, z + .1], [.4, .05, z + .1]]);
  D.part(D.E.cell, cell(.85, .52, .26, e, D.g[2]), [0, -.38, z + .16]); D.cable('Battery cable', [.25, -.15, z + .3], [.35, .12, z + .1]);
  for (let i = 0; i < Math.min(n, 4); i++) { const j = n === 6 ? i * 1.5 | 0 : i, [x, y] = at(j); D.cable('Motor wire ' + (i + 1), [x * .28, y * .28, z + .15], [x * .82, y * .82, .1], ['#d3392f', '#e3b62c', '#3f8cff', '#eceef0'][i], .025); }
  backCover(D, o, d, b => { b.ring(.3, .02, glow(D.E.glow, 1.3), 0, .2, .05); if (e < 7) for (let i = 0; i < 4; i++) b.box(.5, .03, .012, dark, 0, -.3 - i * .08, .046); }, [], 'Top cover'); D.screws('Screw on the cover', o.R ? corners(.5, .5, d / 2 + .07) : corners(.45, .68, d / 2 + .07), .045);
  for (let i = 0; i < n; i++) { const [x, y] = at(i), g = new T.Group(); if (e < 7) { const p = bag().cyl(.09, .1, steel, 0, 0, 0); for (const q of [0, PI]) { const sh = new T.Shape(); sh.moveTo(.05, -.03); sh.quadraticCurveTo(.4, -.13, .68, -.03); sh.quadraticCurveTo(.4, .06, .05, .04); const ge = new T.ExtrudeGeometry(sh, {depth: .02, bevelEnabled: false}); ge.rotateX(.25); ge.rotateZ(q); p.add(ge, e === 6 ? glass(D.E.glow, .6) : dark); } const r = p.build(); g.add(r); g.userData.spin = r; } else { const r = bag().cyl(.36, .05, glow(D.E.glow, 1.2), 0, 0, 0, 'z', 36).ring(.24, .03, gold, 0, 0, .04).build(); g.add(r); } D.part((e < 7 ? 'Propeller ' : 'Ion ring ') + (i + 1), g, [x, y, .16], {ex: [x * .3, y * .3]}); }
  const c = bag().rbox(.5, .2, .1, .05, D.trim, 0, 0, .12).cyl(.05, .2, steel, 0, 0, .02).rbox(.42, .4, .36, .12, dark, 0, 0, -.18, .05); lens(c, .16, .12, 0, 0, -.38, e, -1); D.part('Camera gimbal', c, [0, .1, -d / 2 - .12], {view: 'front'}); D.boot([0, .2, d / 2 + .08], 'fin'); D.fin = {yaw: .4, pitch: -.75}; if (e > 6) D.holo(holoObj(D.E.glow, .35, e === 8), 0, 0, 1);
};

B.tv = D => {
  const e = D.e, w = 3.5, h = [2.7, 2.7, 2.3, 2.2, 2.2, 2.2, 2.2, 2.4][e - 1], d = [1.3, 1, .4, .26, .26, .2, .22, .3][e - 1], tube = e < 3, sw = tube ? 2.5 : 3.3, sh = tube ? 1.95 : h - .22;
  slab(D, {w, h, d, r: [.14, .3, .1, .06, .05, .3, .04, 1][e - 1], s: [sw, sh, tube ? .32 : 0, tube ? .1 : .02, [.25, .2, .02, .02, .02, .2, .02, .8][e - 1]], kind: e < 3 ? 'game' : e === 3 || e === 6 ? 'cam' : 'game', gw: 2.9, gh: h - .3, guts: {cam: 0},
    front: b => { if (tube) { for (let i = 0; i < 2; i++) b.cyl(.17, .1, dark, -1.38, .8 - i * .5, -d / 2 - .02).box(.03, .28, .04, steel, -1.38, .8 - i * .5, -d / 2 - .08); for (let i = 0; i < 9; i++) b.box(.4, .025, .02, dark, -1.38, -.2 - i * .08, -d / 2 - .005); } else b.rbox(.3, .05, .03, .02, steel, 0, -h / 2 + .06, -d / 2, .004); if (e === 5) for (const q of [[0, h / 2, w, .1], [0, -h / 2, w, .1]]) b.box(q[2], q[3], d + .06, mat('#a8794c', 0, .6), q[0], q[1], 0); },
    back: b => { if (tube) b.rbox(2.3, 1.9, .5, .3, D.body, 0, 0, .28, .1).cyl(.4, .25, D.body, 0, 0, .6); else if (e < 7) { b.rbox(1.6, .8, .06, .06, dark, 0, -.4, .07, .01); for (let i = 0; i < 5; i++) b.box(.12, .08, .02, steel, -.5 + i * .25, -.4, .11); } }, sp: tube ? [[-1.5, -1.1, d / 2 + .075], [1.5, -1.1, d / 2 + .075]] : 0, pwr: [-w / 2 + .1, -h / 2, 0]});
  const x = bag(); if (tube) x.tube([[0, h / 2, .2], [.4, h / 2 + .6, .2], [.9, h / 2 + 1.1, .2]], .02, steel).tube([[0, h / 2, .2], [-.4, h / 2 + .6, .2], [-.9, h / 2 + 1.1, .2]], .02, steel).ball(.14, dark, 0, h / 2, .2); else if (e < 7) { for (const s of [-1, 1]) x.box(.08, .4, .08, D.trim, s * 1, -h / 2 - .18, 0, 0, 0, s * .3).rbox(.1, .8, .05, .04, D.trim, s * 1.07, -h / 2 - .38, 0, .01, PI / 2); } else x.ring(w * .42, .04, gold, 0, -h / 2 - .1, 0, PI / 2); D.extra.add(x.build()); D.extra.on = 1; D.fin = {yaw: PI + .35, pitch: .05}; if (e > 6) D.holo(holoObj(D.E.glow, .5, e === 8), 0, 0, -1.2);
};
B.speaker = D => {
  const e = D.e, o = [{w: 2, h: 3, r: .5}, {R: 1.4, n: 56}, {w: 2.2, h: 2.6, r: 1}, {R: 1.45, n: 6, rot: PI / 6}, {R: 1.4, n: 56}][e - 4], d = [1, .9, 1, .9, 1][e - 4], z = FL(d), tall = !!o.w; if (o.r) o.r = clamp_(o.r * D.rk, .02, .98); const wy = tall ? -.5 : 0, wr = tall ? .72 : .95, W = tall ? o.w - .26 : 1.9, H = tall ? o.h - .4 : 1.9;
  const hs = [hcirc(wr, 0, wy)]; if (tall) hs.push(hcirc(.34, 0, .78)); const b = shell(o, d, .1, D.body, hs); b.ring(wr + .03, .035, D.trim, 0, wy, -d / 2); if (tall) b.ring(.36, .025, D.trim, 0, .78, -d / 2); D.base('Cabinet', b);
  const cone = r => { const q = bag().cyl(r * .5, .22, dark, 0, 0, .1).ring(r * .92, r * .08, rubber, 0, 0, -.04).add(new T.CylinderGeometry(r * .3, r * .9, .16, 40, 1, true).rotateX(PI / 2), mat('#3a3d44', .1, .7, {side: 2}), 0, 0, .02).ball(r * .26, e > 5 ? glow(D.E.glow, 1.2) : D.trim, 0, 0, .04); for (let i = 0; i < 24; i++) { const a = i * PI / 12; q.box(.02, r * .5, .01, dark, Math.cos(a) * r * .6, Math.sin(a) * r * .6, -.01, 0, 0, a + PI / 2); } return q; };
  D.part('Woofer', cone(wr), [0, wy, -d / 2 + .1], {view: 'front', big: 1}); D.screws('Screw in the woofer', [0, 1, 2, 3].map(i => [Math.cos(i * PI / 2 + .78) * wr * .8, Math.sin(i * PI / 2 + .78) * wr * .8 + wy, z + .16]), .05); if (tall) D.part('Tweeter', cone(.34), [0, .78, -d / 2 + .1], {view: 'front'});
  guts(D, {w: W, h: H, z: z + .32, d: .4, cam: 0, bottom: 0}); D.cable('Speaker wire', [0, wy + wr * .3, z + .4], [.5, H * .3, z + .4], '#d3392f', .035);
  D.part('Light ring', bag().ring(tall ? .6 : 1.05, .04, glow(D.E.glow, 1.7), 0, 0, 0), [0, tall ? 0 : 0, d / 2 - .06]); backCover(D, o, d, b => { for (let i = 0; i < 3; i++) b.cyl(.07, .05, dark, -.3 + i * .3, tall ? -o.h * .4 : -1, .06); });
  D.screws('Screw the back on', tall ? corners(o.w / 2 - .35, o.h / 2 - .5, d / 2 + .08).slice(0, 2) : [[-.9, .6, d / 2 + .08], [.9, .6, d / 2 + .08]], .055); D.boot([0, tall ? o.h / 2 - .1 : 1.2, -d / 2]); D.fin = {yaw: PI + .5, pitch: .1}; if (e > 6) D.holo(holoObj(D.E.glow, .4, e === 8), 0, 0, -1.4);
};

function make(type, e, opt = {}) { // era palette is patched while building so custom colours reach every part
  const keep = ERAS[e], nm = opt.nm || {}; ERAS[e] = {...keep, glow: opt.glow || keep.glow, pcb: opt.pcb || keep.pcb, chip: nm.chip || keep.chip, cell: nm.batt || keep.cell}; curWall = opt.wall || 0; let D; try { D = new Dev(type, e, opt); B[type](D); } finally { ERAS[e] = keep; curWall = 0; } D.box = new T.Box3(); D.parts.forEach(p => { if (!p.tool) { p.box = new T.Box3().setFromObject(p.obj); D.box.union(p.box); } }); D.size = D.box.getSize(new T.Vector3()); D.mid = D.box.getCenter(new T.Vector3()); if (D.extra.on) D.extra.userData.always = 1; return D; }
