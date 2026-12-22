// Every device in the game. make(type, era, opt) returns a Dev: an ordered list of build steps plus the finished 3D object.
class Dev {
  constructor(type, e, opt = {}) {
    this.type = type; this.e = e; this.f = opt.f || 0; // f = form variant (phones have 4 per era)
    this.E = ERAS[e]; this.opt = opt; this.g = opt.g || [0, 0, 0, 0]; this.rk = opt.rs == null ? 1 : opt.rs;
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

const D3 = mat('#33363d', .3, .5);

function make(type, e, opt = {}) { // era palette is patched while building so custom colours reach every part
  const keep = ERAS[e], nm = opt.nm || {}; ERAS[e] = {...keep, glow: opt.glow || keep.glow, pcb: opt.pcb || keep.pcb, chip: nm.chip || keep.chip, cell: nm.batt || keep.cell}; curWall = opt.wall || 0; let D; try { D = new Dev(type, e, opt); B[type](D); } finally { ERAS[e] = keep; curWall = 0; } D.box = new T.Box3(); D.parts.forEach(p => { if (!p.tool) { p.box = new T.Box3().setFromObject(p.obj); D.box.union(p.box); } }); D.size = D.box.getSize(new T.Vector3()); D.mid = D.box.getCenter(new T.Vector3()); if (D.extra.on) D.extra.userData.always = 1; return D; }
