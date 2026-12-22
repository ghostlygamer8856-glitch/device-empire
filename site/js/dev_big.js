// PCs, laptops, consoles, TVs, speakers.
function monitor(e, kind, w = 2.2) {
  const h = w * (e < 3 ? .76 : .58), b = bag(), c = e < 2 ? mat('#cfc9b8', 0, .6) : e === 2 ? mat('#e8edf1', 0, .3) : e > 6 ? gold : e === 6 ? white : dark, g = new T.Group();
  if (e < 3) { b.rbox(w + .3, h + .32, .4, .1, c, 0, 0, -.2, .05).rbox(w * .8, h * .85, .8, .2, c, 0, 0, -.75, .1).cyl(.45, .2, c, 0, -h / 2 - .22, -.4, 'y'); b.cyl(.04, .03, glow('#7be36b'), w * .45, -h / 2 - .08, .01); }
  else { b.rbox(w + .08, h + .1, .08, .05, c, 0, 0, -.06, .02).box(.14, .5, .08, c, 0, -h / 2 - .2, -.12).rbox(.9, .5, .06, .1, c, 0, -h / 2 - .45, -.1, .02, PI / 2); }
  g.add(b.build()); const s = screen(w, h, e, kind); s.position.z = .012; g.add(s); g.userData.s = s.userData.screen; return g;
}

function pad(e, c) { // game controller lying flat, top toward +Z
  const b = bag(), g = e > 6 ? glow(ERAS[e].glow, 1.3) : 0;
  if (e === 1) b.rbox(1.5, .7, .18, .1, c, 0, 0, 0, .04); else { b.rbox(1.35, .75, .26, .3, c, 0, .05, 0, .08); for (const s of [-1, 1]) b.rbox(.42, .95, .28, .2, c, s * .6, -.18, -.02, .09, 0, 0, s * .3); }
  b.box(.3, .09, .06, dark, -.48, .1, .12).box(.09, .3, .06, dark, -.48, .1, .12); ['#e2402f', '#3f8cff', '#f2cf2e', '#3fae5a'].slice(0, e === 1 ? 2 : 4).forEach((k, i) => { const a = i * PI / 2; b.cyl(.065, .08, g || mat(k, 0, .3), .48 + Math.cos(a) * .14, .1 + Math.sin(a) * .14, .13); });
  if (e > 1) for (const s of [-1, 1]) b.cyl(.07, .16, dark, s * .24, -.14, .16).cyl(.12, .04, rubber, s * .24, -.14, .24); return b.build();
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

