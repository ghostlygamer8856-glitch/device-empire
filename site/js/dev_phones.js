// Phones: 4 forms per era (D.f = 0..3).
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

