// The 3D workbench: rendering, camera, and every hands-on assembly action.
const $ = s => document.querySelector(s), clamp = (v, a, b) => Math.max(a, Math.min(b, v)), V3 = (x, y, z) => new T.Vector3(x, y, z);
const Snd = {
  on: true, c: null,
  tone(f, d = .1, type = 'sine', v = .12, to, at = 0) { if (!this.on) return; try { const c = this.c || (this.c = new (window.AudioContext || window.webkitAudioContext)()); if (c.state === 'suspended') c.resume(); const o = c.createOscillator(), g = c.createGain(), t = c.currentTime + at; o.type = type; o.frequency.setValueAtTime(f, t); if (to) o.frequency.exponentialRampToValueAtTime(to, t + d); g.gain.setValueAtTime(v, t); g.gain.exponentialRampToValueAtTime(.0008, t + d); o.connect(g).connect(c.destination); o.start(t); o.stop(t + d + .02); } catch (e) {} },
  snap() { this.tone(900, .05, 'square', .06, 300); this.tone(180, .09, 'triangle', .22, 90, .02); }, tick() { this.tone(1400, .02, 'square', .03, 900); }, bad() { this.tone(200, .22, 'sawtooth', .07, 80); },
  good(n = 0) { this.tone(620 + n * 40, .1, 'sine', .1); this.tone(930 + n * 60, .16, 'sine', .1, 0, .07); }, fizz() { this.tone(2400 + Math.random() * 1800, .03, 'sawtooth', .014, 900); }, rub() { this.tone(300 + Math.random() * 200, .04, 'triangle', .04, 180); },
  boot(e) { [[523, 659], [523, 659, 784], [440, 660, 880], [392, 587, 784, 1175], [330, 494, 740, 988], [523, 784, 1046, 1568], [262, 523, 1046, 2093], [131, 392, 1175, 1760]][e - 1].forEach((f, i) => this.tone(f, .5, e < 3 ? 'square' : 'sine', e < 3 ? .04 : .11, 0, i * .13)); }, cash() { this.tone(1200, .06, 'square', .04); this.tone(1700, .14, 'square', .04, 0, .06); }
};
const buzz = n => { try { navigator.vibrate && navigator.vibrate(n); } catch (e) {} };

const Bench = {
  mode: 'off', dev: null, W: 1, H: 1, rect: {top: 0, bottom: 0}, cur: {yaw: 0, pitch: 0, ex: 0, d: 14}, to: {yaw: 0, pitch: 0, ex: 0, d: 14}, zoom: 1, pw: 0, fo: 0, t: 0, tw: [], assist: {}, thumbs: {},
  init(cv) {
    const r = this.r = new T.WebGLRenderer({canvas: cv, antialias: true, alpha: true, powerPreference: 'high-performance'});
    r.outputEncoding = T.sRGBEncoding; r.toneMapping = T.ACESFilmicToneMapping; r.toneMappingExposure = 1.08; r.shadowMap.enabled = true; r.shadowMap.type = T.PCFSoftShadowMap;
    this.cam = new T.PerspectiveCamera(30, 1, .1, 80); this.scene = new T.Scene(); this.pivot = new T.Group(); this.pivot.rotation.order = 'XYZ'; this.inner = new T.Group(); this.pivot.add(this.inner); this.scene.add(this.pivot);
    // studio light boxes baked into a reflection map
    const es = new T.Scene(), bx = (w, h, d, x, y, z, c, i) => { const m = new T.Mesh(new T.BoxGeometry(w, h, d), new T.MeshBasicMaterial({color: new T.Color(c).multiplyScalar(i), side: 2})); m.position.set(x, y, z); es.add(m); };
    bx(20, 20, 20, 0, 0, 0, '#59606a', .3); bx(5.5, .2, 5.5, -1, 9.5, 2.5, '#ffffff', 6); bx(.2, 9, 1.6, -9.4, 1, 4.5, '#e6efff', 6); bx(.2, 9, 1.2, -9.4, 1, 1, '#e6efff', 3); bx(.2, 5, 4, 9.4, 1, 3, '#ffe6cb', 2.6); bx(7, 1, .2, 0, 5, 9.6, '#fff', 3.2); bx(1, 7, .2, 6, 0, 9.6, '#fff', 1.8); bx(9, .2, 9, 0, -9.5, 0, '#22252a', 1); bx(8, 3, .2, 0, 0, -9.6, '#15171b', 1);
    const pm = new T.PMREMGenerator(r); this.env = pm.fromScene(es, .03).texture; pm.dispose(); this.scene.environment = this.env;
    const L = new T.DirectionalLight('#fff4e4', 1.15); L.position.set(-3.5, 6, 9); L.castShadow = true; L.shadow.mapSize.set(1024, 1024); Object.assign(L.shadow.camera, {left: -5, right: 5, top: 5, bottom: -5, near: 1, far: 24}); L.shadow.bias = -.0012; L.shadow.normalBias = .02; L.shadow.radius = 5; this.L = L; this.scene.add(L, new T.HemisphereLight('#ffffff', '#5a6068', .16));
    this.ts = new T.Scene(); this.ts.environment = this.env; const L2 = new T.DirectionalLight('#fff4e4', 1.1); L2.position.set(-3, 5, 8); this.ts.add(L2, new T.HemisphereLight('#fff', '#666', .18)); this.tp = new T.Group(); this.ts.add(this.tp); this.tc = new T.PerspectiveCamera(26, 1, .1, 60);
    this.floorM = new T.MeshStandardMaterial({roughness: .92, color: '#fff'}); const f = new T.Mesh(new T.PlaneGeometry(26, 26), this.floorM); f.position.z = -3.6; f.receiveShadow = true; this.scene.add(f); this.floor = f;
    this.ghostM = new T.MeshBasicMaterial({color: '#ffffff', transparent: true, opacity: .3, depthWrite: false}); this.ghostM.depthTest = false;
    this.lineM = new T.LineBasicMaterial({color: '#ffe14d', depthTest: false, transparent: true});
    this.sp = []; const sg = new T.SphereGeometry(.035, 6, 5); for (let i = 0; i < 36; i++) { const m = new T.Mesh(sg, new T.MeshBasicMaterial({color: '#fff', transparent: true})); m.visible = false; m.v = V3(0, 0, 0); m.l = 0; this.scene.add(m); this.sp.push(m); }
    this.ray = new T.Raycaster(); this.bind(cv); let last = 0; const loop = n => { requestAnimationFrame(loop); const dt = Math.min(.05, (n - last) / 1000); last = n; if (this.r) this.frame(dt); }; requestAnimationFrame(loop);
    addEventListener('resize', () => this.resize());
  },
  quality(q) { this.q = q; this.r.setPixelRatio(Math.min(devicePixelRatio || 1, [1, 1.75, 2.5][q])); this.L.castShadow = q > 0; this.L.shadow.mapSize.set(...(q > 1 ? [2048, 2048] : [1024, 1024])); if (this.L.shadow.map) { this.L.shadow.map.dispose(); this.L.shadow.map = null; } this.resize(); },
  setEra(e) { // printed repair mat in the era's colour
    const E = ERAS[e]; this.floorM.map = canvasTex('mat' + e, 1024, 1024, (g, w) => { g.fillStyle = E.mat; g.fillRect(0, 0, w, w); g.strokeStyle = 'rgba(255,255,255,.13)'; g.lineWidth = 1.5; for (let i = 0; i <= 26; i++) { const p = i * w / 26; g.globalAlpha = i % 2 ? .5 : 1; g.beginPath(); g.moveTo(p, 0); g.lineTo(p, w); g.moveTo(0, p); g.lineTo(w, p); g.stroke(); } g.globalAlpha = 1; g.strokeStyle = 'rgba(255,255,255,.4)'; g.lineWidth = 3; g.fillStyle = 'rgba(255,255,255,.5)'; g.font = F(17, 700);
      for (const [x, y, a, b, s] of [[330, 250, 364, 524, ''], [330, 120, 170, 105, 'SCREWS'], [524, 120, 170, 105, 'CHIPS'], [330, 800, 364, 90, 'TOOLS']]) { rrs(g, x, y, a, b, 14); g.fillText(s, x + 14, y + 26); } for (let i = 0; i < 60; i++) g.fillRect(330 + i * 6, 784, 1.5, i % 5 ? 6 : 12); });
    this.floorM.needsUpdate = true; this.scene.background = new T.Color(E.deep); },
  hq: null, resize() { const c = this.r.domElement, W = c.clientWidth || innerWidth, H = c.clientHeight || innerHeight; if (W !== this.W || H !== this.H || 1) { this.W = W; this.H = H; this.r.setSize(W, H, false); this.cam.aspect = W / H; this.setRect(this.rect.top, this.rect.bottom); } if (this.dev) this.refit(); },
  setRect(top, bottom) { this.rect = {top, bottom}; const cy = (top + this.H - bottom) / 2; this.cam.setViewOffset(this.W, this.H, 0, this.H / 2 - cy, this.W, this.H); this.cam.updateProjectionMatrix(); if (this.dev) this.refit(); },
  fit(box, yaw, pitch) { const c = box.getCenter(V3()), m = new T.Matrix4().makeRotationFromEuler(new T.Euler(pitch, yaw, 0)), a = new T.Box3(); for (let i = 0; i < 8; i++) a.expandByPoint(V3(i & 1 ? box.max.x : box.min.x, i & 2 ? box.max.y : box.min.y, i & 4 ? box.max.z : box.min.z).sub(c).applyMatrix4(m)); const s = a.getSize(V3()), h = Math.max(120, this.H - this.rect.top - this.rect.bottom), ppu = Math.min(this.W * .9 / s.x, h * .9 / s.y, 230); return this.H / (2 * ppu * Math.tan(this.cam.fov * PI / 360)) + s.z * .4; },
  refit() { const D = this.dev, ex = this.to.ex > .3 || this.mode === 'idle' && !this.lit, fin = this.mode === 'show' || this.mode === 'idle' && this.lit || this.stepView === 'fin'; let b = (fin && D.extra.visible ? D.fbox : D.box).clone(); if (this.mode === 'build' && !ex && !fin) { b = new T.Box3(); D.parts.forEach(p => { if (p.box && (p.obj.visible || p.base || this.s && p === this.s.p || this.sealAt >= 0 && this.i > this.sealAt)) b.union(p.box); }); } if (ex) { b.max.z += 3; if (D.parts.some(p => p.view === 'front')) b.min.z -= 1.6; } this.to.d = this.fit(b, this.to.yaw, this.to.pitch); this.offT = b.getCenter(V3()).negate(); },
  look(v, ex) { const D = this.dev, q = v === 'front' ? {yaw: PI, pitch: -.12} : v === 'fin' ? D.fin : v || D.view; this.stepView = v; this.to.yaw = q.yaw; while (this.to.yaw - this.cur.yaw > PI) this.to.yaw -= 2 * PI; while (this.to.yaw - this.cur.yaw < -PI) this.to.yaw += 2 * PI; this.to.pitch = q.pitch; this.to.ex = ex || 0; this.zoom = 1; this.refit(); },
  clear() { this.ghost && this.pivotRemove(this.ghost); this.ghost = null; this.line && this.pivotRemove(this.line); this.line = null; if (this.dev) { this.inner.remove(this.dev.root); this.dev.dispose(); this.dev = null; } this.act = null; this.tw = []; },
  pivotRemove(o) { this.inner.remove(o); },
  load(type, e, opt) { this.clear(); const D = this.dev = make(type, e, opt); D.fbox = D.box.clone().expandByObject(D.extra); if (!D.extra.children.length) D.fbox = D.box.clone(); this.inner.add(D.root); this.pw = 0; this.fo = 0; this.foT = 0; this.lit = 0; return D; },
  idle(type, e, opt, lit) { this.mode = 'idle'; const D = this.load(type, e, opt); this.lit = lit; D.extra.visible = lit; this.foT = this.fo = lit ? 1 : 0; this.look(lit ? 'fin' : {yaw: .75, pitch: -.35}, lit ? 0 : .8); Object.assign(this.cur, {...this.to}); this.off = this.offT.clone(); this.spinT = 0; },
  tween(d, f, done) { this.tw.push({t: 0, d, f, done}); },

  // ---- build mode
  start(type, e, opt, cb) { const D = this.load(type, e, opt); this.mode = 'build'; this.cb = cb; this.i = -1; D.parts.forEach(p => { if (!p.base) p.obj.visible = false; }); this.look(); Object.assign(this.cur, {...this.to, d: this.to.d * 1.5}); this.off = this.offT.clone(); this.scores = []; this.next(); },
  studio(type, e, opt) { const keep = this.mode === 'studio' && this.key === type + e, c = {...this.cur}, t = {...this.to}, o = this.off, z = this.zoom; const D = this.load(type, e, opt); this.mode = 'studio'; this.key = type + e; D.extra.visible = !!D.extra.on; this.lit = 1; this.pw = 1; this.foT = this.fo = 0; if (keep) { Object.assign(this.cur, c); Object.assign(this.to, t); this.off = o; this.zoom = z; this.refit(); } else { this.look('fin'); Object.assign(this.cur, {...this.to}); this.off = this.offT.clone(); } },
  repair(type, e, opt, cb) { const D = this.load(type, e, opt); this.mode = 'build'; this.cb = cb; this.scores = []; const pool = D.parts.filter(p => !p.tool && !p.base), bad = pool[Math.random() * pool.length | 0], sc = D.steps.filter(s => s.t === 'screw').pop(); D.steps = [{t: 'find', name: 'Find the broken part', p: bad}, {t: 'place', name: 'Fit a new ' + bad.name.toLowerCase(), p: bad, swap: 1, view: bad.view}, ...(sc ? [{...sc, name: 'Tighten it back up'}] : []), D.steps[D.steps.length - 1]]; this.i = -1; this.look(D.view); Object.assign(this.cur, {...this.to}); this.off = this.offT.clone(); this.next(); },
  fault() { const D = this.dev, pool = D.parts.filter(p => !p.tool && !p.base), p = pool[Math.random() * pool.length | 0]; D.steps.splice(this.i, 0, {t: 'find', name: 'Find the loose part', p, loose: 1}); this.i--; this.next(); },
  next() {
    const D = this.dev; this.i++; const s = this.s = D.steps[this.i]; if (!s) return; this.act = {t: 0}; this.drag = null; const a = this.act;
    if (s.t === 'find') { this.look({yaw: .85, pitch: -.4}, 1); a.sp = 0; }
    else if (s.t !== 'find') this.look(s.view === 'front' ? 'front' : s.view === 'fin' ? 'fin' : null);
    if (s.t === 'place') {
      const o = s.p.obj; if (s.swap) D.parts.forEach(p => { if (p.i > s.p.i) p.obj.visible = false; }); o.visible = true; a.turn = s.p.spin ? 1 + (Math.random() * 3 | 0) : 0; o.rotation.z = a.rz0 = o.rotation.z; a.base = o.rotation.z; a.rot = a.turn; a.rv = a.turn; a.from = 0;
      const cp = q => { const n = q.isMesh ? new T.Mesh(q.geometry, this.ghostM) : new T.Group(); n.position.copy(q.position); n.quaternion.copy(q.quaternion); n.scale.copy(q.scale); n.renderOrder = 5; q.children.forEach(k => n.add(cp(k))); return n; }; const g = this.ghost = cp(o); g.position.copy(s.p.home); this.inner.add(g);
    } else if (s.items) {
      s.p.obj.visible = true;
      if (s.t === 'screw') { s.items.forEach(o => { o.visible = true; o.hz = o.hz ?? o.position.z; o.position.z = o.hz + .26; }); a.n = 0; a.p = 0; a.sc = []; }
      if (s.t === 'solder') { s.items.forEach(o => o.visible = false); a.n = 0; a.err = 0; a.ec = 0; const pts = s.path.concat(s.path.length ? [s.path[s.path.length - 1]] : []); this.line = new T.Line(new T.BufferGeometry().setFromPoints(pts), this.lineM); this.line.renderOrder = 6; this.inner.add(this.line); }
      if (s.t === 'cable') { a.e = V3(...s.a).add(V3(.1, -.12, .35)); this.cableTo(a.e); }
      if (s.t === 'paste' || s.t === 'polish') { a.done = new Set(); s.cells.forEach((c, i) => s.set(i, s.t === 'polish')); a.out = 0; }
    }
    this.sealAt = D.steps.findIndex(x => x.p && x.p.lid); this.cb.step(this.i, D.steps.length, s);
  },
  cableTo(v) { const s = this.s, m = s.items[0]; m.geometry.dispose(); m.geometry = cableGeo(s.a, [v.x, v.y, v.z], s.r); s.items[2].position.copy(v); },
  finish(score, word) {
    const s = this.s, wp = s.p ? this.inner.localToWorld((s.t === 'place' ? s.p.home.clone().add(s.p.c) : s.pts ? V3(...s.pts[s.pts.length - 1]) : s.b ? V3(...s.b) : s.pos ? V3(...s.pos) : s.path ? s.path[0].clone() : V3(0, 0, 0))) : V3(0, 0, 0);
    this.act = null; this.drag = null; if (this.ghost) { this.inner.remove(this.ghost); this.ghost = null; } if (this.line) { this.inner.remove(this.line); this.line.geometry.dispose(); this.line = null; }
    this.scores.push(score); this.burst(wp, score > .93 ? '#ffe14d' : '#ffffff', score > .93 ? 12 : 5); this.cb.score(score, word, this.scr(wp)); this.tween(.32, () => {}, () => this.next());
  },
  burst(p, c, n) { for (const m of this.sp) { if (n <= 0) break; if (m.l > 0) continue; n--; m.l = .5 + Math.random() * .3; m.visible = true; m.position.copy(p); m.material.color.set(c); m.v.set((Math.random() - .5) * 5, (Math.random() - .3) * 5, Math.random() * 4); } },
  scr(w) { const q = w.clone().project(this.cam); return {x: (q.x + 1) / 2 * this.W, y: (1 - q.y) / 2 * this.H}; },
  lscr(l) { return this.scr(this.inner.localToWorld(l.clone())); },
  ppu(z = 0) { return this.H / (2 * (this.cam.position.z - z) * Math.tan(this.cam.fov * PI / 360)); },
  at(x, y, z) { const v = V3(x / this.W * 2 - 1, 1 - y / this.H * 2, .5).unproject(this.cam).sub(this.cam.position); return this.cam.position.clone().addScaledVector(v, (z - this.cam.position.z) / v.z); },
  onPlane(x, y, lz) { this.inner.updateMatrixWorld(); const inv = this.inner.matrixWorld.clone().invert(), o = this.cam.position.clone().applyMatrix4(inv), p = this.at(x, y, 0).applyMatrix4(inv), d = p.sub(o); return o.addScaledVector(d, (lz - o.z) / d.z); },
  bootPt() { const p = this.lscr(V3(...this.s.pos)); return {x: clamp(p.x, 34, this.W - 34), y: clamp(p.y, 176, this.H - 60)}; }, // always reachable
  trayY() { return this.H - this.rect.bottom + Math.min(70, this.rect.bottom * .38); },

  bind(cv) {
    const P = new Map(); const pt = e => { const r = cv.getBoundingClientRect(); return {x: e.clientX - r.left, y: e.clientY - r.top}; };
    cv.addEventListener('pointerdown', e => { if (this.mode === 'off') return; if (this.mode === 'stage') { Show.tap(); return; } cv.setPointerCapture(e.pointerId); const q = pt(e); P.set(e.pointerId, q); q.x0 = q.x; q.y0 = q.y; q.t0 = performance.now(); if (P.size === 2) { const [a, b] = [...P.values()]; this.pinch = {d: Math.hypot(a.x - b.x, a.y - b.y), z: this.zoom}; if (this.drag) this.up(q, 1); this.orb = null; return; } if (this.mode === 'hq') { this.orb = q; return; } if (this.act && this.down(q)) this.drag = q; else this.orb = q; });
    cv.addEventListener('pointermove', e => { const p = P.get(e.pointerId); if (!p) return; const q = pt(e), dx = q.x - p.x, dy = q.y - p.y; p.x = q.x; p.y = q.y; if (this.pinch && P.size === 2) { const [a, b] = [...P.values()]; this.zoom = clamp(this.pinch.z * Math.hypot(a.x - b.x, a.y - b.y) / this.pinch.d, .6, 3); return; } if (this.drag) this.move(p); else if (this.orb && this.mode === 'hq') { HQ.yaw += dx * .008; HQ.pitch = clamp(HQ.pitch + dy * .005, .3, 1.35); } else if (this.orb) { this.to.yaw += dx * .009; this.to.pitch = clamp(this.to.pitch + dy * .007, -1.5, 1.5); this.spinT = -2; } });
    const up = e => { const p = P.get(e.pointerId); if (!p) return; P.delete(e.pointerId); if (P.size < 2) this.pinch = null; if (this.drag) { this.up(p); this.drag = null; } else if (this.orb && Math.hypot(p.x - p.x0, p.y - p.y0) < 9) this.mode === 'hq' ? HQ.tap(p) : this.tap(p); this.orb = null; };
    cv.addEventListener('pointerup', up); cv.addEventListener('pointercancel', up); cv.addEventListener('wheel', e => { e.preventDefault(); this.zoom = clamp(this.zoom * (1 - e.deltaY * .001), .6, 3); }, {passive: false});
  },
  down(q) {
    const s = this.s, a = this.act, near = (p, r) => Math.hypot(q.x - p.x, q.y - p.y) < r;
    if (s.t === 'place') { if (q.y > this.H - this.rect.bottom - 10 || near(this.lscr(s.p.obj.position.clone().add(s.p.c)), 70)) { a.held = 1; Snd.tick(); return 1; } }
    if (s.t === 'screw') { let b = -1, bd = 58; s.pts.forEach((p, i) => { if (a.sc[i] != null) return; const c = this.lscr(V3(...p)), d = Math.hypot(q.x - c.x, q.y - c.y); if (d < bd) { bd = d; b = i; } }); if (b >= 0) { if (a.k !== b) a.p = 0; a.k = b; a.hold = 1; return 1; } }
    if (s.t === 'solder') { const c = this.lscr(s.path[Math.min(a.n, s.path.length - 1)]); if (near(c, 62)) { this.move(q); return 1; } }
    if (s.t === 'cable' && near(this.lscr(a.e), 72)) { Snd.tick(); return 1; }
    if (s.t === 'paste' || s.t === 'polish') { const l = this.onPlane(q.x, q.y, s.pos[2]), m = 40 / this.ppu(); if (Math.abs(l.x - s.pos[0]) < s.w / 2 + m && Math.abs(l.y - s.pos[1]) < s.h / 2 + m) { this.move(q); return 1; } }
  },
  snapR() { return 40 + (this.assist.magnet || 0) * 13; },
  move(q) {
    const s = this.s, a = this.act; if (!a) return;
    if (s.t === 'place') { a.px = q.x; a.py = q.y; }
    if (s.t === 'solder') { const tol = 30 + (this.assist.iron || 0) * 9; let go = 1; while (go && a.n < s.path.length) { const c = this.lscr(s.path[a.n]), d = Math.hypot(q.x - c.x, q.y - c.y); if (d < tol) { a.err += d / tol; a.ec++; s.items[a.n].visible = true; s.items[a.n].scale.setScalar(.8 + Math.random() * .4); if (a.n % 2 === 0) { Snd.fizz(); this.burst(this.inner.localToWorld(s.path[a.n].clone()), this.dev.e > 5 ? this.dev.E.glow : '#ffd9a0', 1); } a.n++; } else go = 0; } if (a.n >= s.path.length) { buzz(15); Snd.good(); const k = a.err / a.ec; this.finish(clamp(1.16 - k * .42, .6, 1)); } }
    if (s.t === 'cable') { const b = V3(...s.b), t = this.lscr(b), d = Math.hypot(q.x - t.x, q.y - 34 - t.y), l = this.onPlane(q.x, q.y - 34, b.z + .15); a.e.copy(l); a.d = Math.min(d, Math.hypot(q.x - t.x, q.y - t.y)); this.cableTo(a.e); }
    if (s.t === 'paste' || s.t === 'polish') { const l = this.onPlane(q.x, q.y, s.pos[2]), br = Math.max(s.s * 1.05, 20 / this.ppu()); let hit = 0; s.cells.forEach((c, i) => { if (!a.done.has(i) && Math.hypot(c[0] - l.x, c[1] - l.y) < br) { a.done.add(i); s.set(i, s.t === 'paste'); hit = 1; } }); if (hit) Snd.rub(); if (Math.abs(l.x - s.pos[0]) > s.w * .75 || Math.abs(l.y - s.pos[1]) > s.h * .75) a.out++; this.cb.prog(a.done.size / s.cells.length); if (a.done.size >= s.cells.length * .9) { s.cells.forEach((c, i) => s.set(i, s.t === 'paste')); Snd.good(); this.finish(clamp(1 - a.out * .004, .75, 1)); } }
  },
  up(q, cancel) {
    const s = this.s, a = this.act; if (!a) return;
    if (s.t === 'place') {
      a.held = 0; const moved = Math.hypot(q.x - q.x0, q.y - q.y0); if (moved < 9) { if (a.turn) { a.rot = (a.rot + 1) % 4; Snd.tick(); } return; } if (cancel) return;
      if (a.d < this.snapR()) { if (a.rot) { Snd.bad(); buzz([30, 30, 30]); a.miss = (a.miss || 0) + 1; this.cb.hint('Wrong way round. Tap the part to turn it.'); return; } const sc = clamp(1.08 - a.d / this.snapR() * .42 - (a.miss || 0) * .1, .5, 1), o = s.p.obj, h = s.p.home, dir = s.view === 'front' ? -1 : 1; o.rotation.z = a.base; this.act = null; this.inner.remove(this.ghost); const f = o.position.clone(), sc0 = o.scale.x, up = h.clone().add(V3(0, 0, .5 * dir));
        this.tween(.1, k => { o.position.lerpVectors(f, up, k); o.scale.setScalar(sc0 + (1 - sc0) * k); }, () => this.tween(.09, k => o.position.lerpVectors(up, h, k * k), () => { o.position.copy(h); o.scale.setScalar(1); Snd.snap(); buzz(18); if (s.swap) this.dev.parts.forEach(p => p.obj.visible = true); this.finish(sc); })); }
    }
    if (s.t === 'screw') this.screwUp();
    if (s.t === 'cable') { if (a.d < this.snapR()) { a.e.set(...s.b); this.cableTo(a.e); Snd.snap(); buzz(18); this.finish(clamp(1.1 - a.d / this.snapR() * .4, .6, 1)); } else { a.e.set(...s.a).add(V3(.1, -.12, .35)); this.cableTo(a.e); } }
  },
  zone() { return [.78 - (this.assist.driver || 0) * .05, 1.02]; },
  screwUp(strip) {
    const s = this.s, a = this.act; a.hold = 0; const z = this.zone(); if (!strip && a.p < z[0]) return; const o = s.items[a.k]; o.position.z = o.hz; const sc = strip ? .45 : a.p <= z[1] ? 1 : .8; a.sc[a.k] = sc; a.p = 0; a.n++; this.cb.ring(null); if (strip) { Snd.bad(); this.cb.hint('Too tight! Let go in the green.'); } else { Snd.good(a.n); buzz(12); this.burst(this.inner.localToWorld(o.position.clone()), sc === 1 ? '#8df07a' : '#fff', 4); }
    if (a.n >= s.pts.length) this.finish(a.sc.reduce((x, y) => x + y, 0) / a.sc.length);
  },
  tap(q) {
    const s = this.s, a = this.act; if (this.mode === 'idle' || this.mode === 'show') { this.foT = this.foT ? 0 : 1; if (this.lit) Snd.tick(); return; } if (!a) return;
    if (s.t === 'boot') { const c = this.bootPt(); if (Math.hypot(q.x - c.x, q.y - c.y) < 75) { this.act = null; Snd.snap(); buzz(25); this.cb.boot(); } }
    if (s.t === 'find') { this.ray.setFromCamera(new T.Vector2(q.x / this.W * 2 - 1, 1 - q.y / this.H * 2), this.cam); const h = this.ray.intersectObjects(this.dev.parts.filter(p => !p.tool).map(p => p.obj), true)[0]; if (!h) return; const p = h.object.userData.p; if (p === s.p) { Snd.good(); buzz(20); this.scores.push(a.miss ? .8 : 1); this.act = null; this.to.ex = 0; this.cb.score(1, 'Found it!', q); if (s.loose) this.dev.steps.splice(this.i, 1), this.i--; this.tween(.7, () => {}, () => this.next()); } else { a.miss = (a.miss || 0) + 1; Snd.bad(); const o = p.obj; this.tween(.25, k => o.rotation.y = Math.sin(k * 18) * .12 * (1 - k), () => o.rotation.y = 0); this.cb.hint('The ' + p.name.toLowerCase() + ' is fine. Look for sparks.'); } }
  },
  reveal() { const D = this.dev; this.mode = 'show'; this.lit = 1; this.foT = 1; D.extra.visible = true; this.look('fin'); Snd.boot(D.e); for (let i = 0; i < 3; i++) this.tween(.2 + i * .3, () => {}, () => this.burst(V3((Math.random() - .5) * 3, 1 + Math.random(), 1), ['#ffe14d', '#ff7ad1', '#7be3ff'][i], 11)); },

  frame(dt) {
    if (this.mode === 'off') { this.pump(); return; } if (this.mode === 'stage') { Show.frame(dt, 1); return; } if (this.mode === 'hq') { this.t += dt; this.pump(); HQ.frame(dt); return; } const D = this.dev; if (!D) return; this.t += dt; const c = this.cur, t = this.to, k = 1 - Math.exp(-dt * 8), s = this.s, a = this.act;
    for (const w of [...this.tw]) { w.t += dt; const p = Math.min(1, w.t / w.d); w.f(p); if (p >= 1) { this.tw.splice(this.tw.indexOf(w), 1); w.done && w.done(); } }
    if (this.dev !== D) return;
    if (this.mode === 'idle' || this.mode === 'show') { this.spinT += dt; const f = this.lit ? D.fin : {yaw: .75, pitch: -.35}; if (this.spinT > 0) { t.yaw += (f.yaw + Math.sin(this.spinT * .5) * .45 - t.yaw) * dt * 2; t.pitch += (f.pitch - t.pitch) * dt * 2; } if (!this.lit) t.ex = .75 + Math.sin(this.t * .8) * .2; }
    c.yaw += (t.yaw - c.yaw) * k; c.pitch += (t.pitch - c.pitch) * k; c.ex += (t.ex - c.ex) * k; c.d += (t.d / this.zoom - c.d) * k; this.off.lerp(this.offT, k);
    this.pivot.rotation.set(c.pitch, c.yaw, 0); this.inner.position.copy(this.off); this.cam.position.set(0, 0, c.d); this.floor.scale.setScalar(Math.max(1, c.d / 13)); this.cam.updateMatrixWorld(); this.pivot.updateMatrixWorld(true);
    this.pw += ((this.lit ? 1 : 0) - this.pw) * dt * 3; this.fo += (this.foT - this.fo) * dt * 3.5; D.power(this.pw); D.tick(this.t, this.lit); if (c.ex > .003 || this._ex) { D.explode(c.ex); this._ex = c.ex > .003; } if (D.fold) D.fold(this.fo); D.seal(c.ex < .06 && t.ex < .1 && (this.lit || this.sealAt >= 0 && this.i > this.sealAt && !(s && s.swap)) ? true : false);
    if (a && s) { a.t += dt;
      if (s.t === 'place') { const p = s.p, o = p.obj, hc = p.home.clone().add(p.c), hw = this.inner.localToWorld(hc.clone()), pu = this.ppu(hw.z), mx = Math.max(p.size.x, p.size.y), tr = Math.min(1, 118 / (mx * pu)); let tgt, sc; if (a.held && a.px != null) { tgt = this.at(a.px, a.py - 48, hw.z + .3); sc = 1; const h = this.scr(hw), n = this.scr(this.inner.localToWorld(o.position.clone().add(p.c))); a.d = Math.hypot(h.x - n.x, h.y - n.y); } else { tgt = this.at(this.W / 2, this.trayY() + Math.sin(this.t * 2) * 3, Math.min(2, hw.z + 1.2)); sc = tr; a.d = 1e3; a.px = null; }
        const os = o.scale.x + (sc - o.scale.x) * Math.min(1, dt * 16); o.scale.setScalar(os); a.rv += (a.rot + (a.rot < a.rv - .5 ? 4 : 0) - a.rv) * Math.min(1, dt * 16); if (a.rv > 3.98 && !a.rot) a.rv = 0; o.rotation.z = a.base + a.rv * PI / 2; const l = this.inner.worldToLocal(tgt).sub(p.c.clone().multiplyScalar(os)); o.position.lerp(l, Math.min(1, dt * (a.held ? 24 : 12))); const ok = a.d < this.snapR(); if (ok && !a.ok) Snd.tick(); a.ok = ok; this.ghostM.color.set(ok ? (a.rot ? '#ff6a4d' : '#7dff6e') : '#ffffff'); this.ghostM.opacity = ok ? .6 : .26 + Math.sin(this.t * 5) * .12; this.cb.mark(null); }
      else if (s.t === 'screw') { if (a.hold) { const o = s.items[a.k]; a.p += dt * (1.05 + (this.assist.driver || 0) * .35); o.rotation.z -= dt * 15; o.position.z = o.hz + .26 * Math.max(0, 1 - a.p); if ((a.tk = (a.tk || 0) + dt) > .06) { a.tk = 0; Snd.tick(); } this.cb.ring(this.lscr(V3(...s.pts[a.k])), a.p, this.zone()); if (a.p > 1.2) { this.screwUp(1); this.drag = null; } } else { const n = s.pts.findIndex((p, i) => a.sc[i] == null); if (n >= 0) this.cb.mark(this.lscr(V3(...s.pts[n]))); if (a.k != null && a.p) this.cb.ring(this.lscr(V3(...s.pts[a.k])), a.p, this.zone()); } if (a.hold) this.cb.mark(null); }
      else if (s.t === 'solder') { this.cb.mark(this.lscr(s.path[Math.min(a.n, s.path.length - 1)])); this.lineM.opacity = .6 + Math.sin(this.t * 6) * .35; this.cb.prog(a.n / s.path.length); }
      else if (s.t === 'cable') this.cb.mark(this.drag ? this.lscr(V3(...s.b)) : Math.sin(this.t * 3) > 0 ? this.lscr(a.e) : this.lscr(V3(...s.b)));
      else if (s.t === 'boot') this.cb.mark(this.bootPt());
      else if (s.t === 'find') { this.cb.mark(null); if ((a.sp -= dt) < 0) { a.sp = .75 - (this.assist.scope || 0) * .28; const w = this.inner.localToWorld(s.p.obj.position.clone().add(s.p.c)); this.burst(w, '#ff5a3c', 3 + (this.assist.scope || 0) * 3); this.burst(w, '#ffe14d', 2); } s.p.obj.rotation.z = (s.p.r0 = s.p.r0 ?? s.p.obj.rotation.z) + Math.sin(this.t * 40) * .02; }
      else this.cb.mark(null);
    }
    for (const m of this.sp) if (m.l > 0) { m.l -= dt; m.v.y -= dt * 9; m.position.addScaledVector(m.v, dt); m.material.opacity = clamp(m.l * 3, 0, 1); if (m.l <= 0) m.visible = false; }
    if (this.mode !== 'build') this.pump(); this.r.setScissorTest(false); this.r.setViewport(0, 0, this.W, this.H); this.r.render(this.scene, this.cam);
  },
  // ---- thumbnails, drawn one per frame and cached
  q_: [], want(id, opt, cb) { const k = id + (opt ? JSON.stringify(opt) : ''); if (this.thumbs[k]) return cb(this.thumbs[k]); this.q_.push([k, id, opt, cb]); },
  pump() { const j = this.q_.shift(); if (!j) return; const [k, id, opt, cb] = j; if (!this.thumbs[k]) this.thumbs[k] = this.shot(id, opt); cb(this.thumbs[k]); },
  shot(id, opt, ex = 0, S = 176) {
    const m = MOD[id], D = make(m.k, m.e, {f: m.f, ...opt}), r = this.r, pr = r.getPixelRatio(), bg = this.L.castShadow; D.power(1); if (D.fold) D.fold(ex > 4 ? 0 : 1); D.extra.visible = !!(D.extra.on || ex === 2); if (ex === 1) D.explode(1); if (ex !== 1 && ex !== 3) D.seal(true); if (!D.extra.visible) D.root.remove(D.extra);
    const b = new T.Box3(); D.parts.forEach(p => { if (!p.tool) b.expandByObject(p.obj); }); if (D.extra.visible) b.expandByObject(D.extra); const c = b.getCenter(V3()), v = ex === 5 ? {yaw: PI + .2, pitch: -.2} : ex === 6 ? {yaw: .2, pitch: -.2} : ex === 1 ? {yaw: .85, pitch: -.4} : ex === 3 || ex === 4 ? {yaw: ex === 4 ? .3 : 0, pitch: -.35} : D.fin; D.root.position.copy(c).negate(); if (ex === 3) D.parts.forEach(p => { if (/cover|panel|shell|glass|shut|lid|Glass|Shield|shield| back/i.test(p.name) && !p.base && p.i > 3) p.obj.visible = false; });
    this.tp.rotation.set(v.pitch, v.yaw + (ex ? 0 : .25), 0); this.tp.clear(); this.tp.add(D.root); this.tp.updateMatrixWorld(true); const R = new T.Box3().setFromObject(this.tp).getSize(V3()); this.tc.position.z = Math.max(R.x, R.y) * .54 / Math.tan(13 * PI / 180) + R.z * .4; this.tc.updateMatrixWorld();
    const q = S / pr; r.setScissorTest(true); r.setScissor(0, 0, q, q); r.setViewport(0, 0, q, q); r.setClearAlpha(0); r.clear(); r.render(this.ts, this.tc); const cv = document.createElement('canvas'); cv.width = cv.height = S; cv.getContext('2d').drawImage(r.domElement, 0, r.domElement.height - S, S, S, 0, 0, S, S); r.setScissorTest(false); this.tp.clear(); D.dispose(); return ex ? cv : cv.toDataURL('image/png');
  }
};
function rrs(g, x, y, w, h, r) { g.beginPath(); g.moveTo(x + r, y); g.arcTo(x + w, y, x + w, y + h, r); g.arcTo(x + w, y + h, x, y + h, r); g.arcTo(x, y + h, x, y, r); g.arcTo(x, y, x + w, y, r); g.closePath(); g.stroke(); }
