// The wiring that makes a device real: every screen, fan, card, keyboard and speaker is plugged into something.
// Cables are laid between the parts themselves, so both ends always sit on the part they belong to.
function wireUp(D) {
  const e = D.e, P = re => D.parts.find(p => !p.tool && re.test(p.key)), B = p => { const c = p.home.clone().add(p.c), s = p.size; return {x: c.x, y: c.y, z: c.z, w: s.x, h: s.y, x0: c.x - s.x / 2, x1: c.x + s.x / 2, y0: c.y - s.y / 2, y1: c.y + s.y / 2, z0: c.z - s.z / 2, z1: c.z + s.z / 2, hz: p.home.z}; }, U = PI / 2;
  // lay a cable just before the step that would cover it. `ex` cables are done for you in simple mode
  const lay = (before, name, a, b, col, r, x = {}) => {
    const n = D.parts.length, m = D.steps.length, g = D._g; D._g = x.out ? 0 : 1; const p = D.cable(name, a, b, col, r, x); D._g = g; const st = D.steps.splice(m), i = D.steps.findIndex(s => before.test(s.name) || s.p && before.test(s.p.key || '')); if (i < 0) { D.steps.push(...st); return p; }
    D.steps.splice(i, 0, ...st); const at = D.parts.indexOf(D.steps[i + 1].p); if (at >= 0) { D.parts.splice(n); D.parts.splice(at, 0, p); } st[0].ex_ = p.auto = x.must ? 0 : 1; return p;
  };
  const M = P(/^(Main board|Charging board|Flight board)$/), m = M && B(M), bz = m && m.hz + Math.min(.05, (m.z1 - m.z0) * .5 + .012); if (!m) return; const F_ = D.f || '';
  if (D.type === 'laptop') {
    const k = B(P(/^(Keyboard|Touch deck)$/)), f = P(/^Heat pipe/), y = m.y0 + m.h * .22; lay(/^(Ni-MH|Li-ion|Li-po|Fast-charge|Silicon) battery|cell$/, e === 6 ? 'Touch deck ribbon' : 'Keyboard ribbon', [Math.max(k.x0 + .12, m.x0 - .3), y, bz], [m.x0 + .16, y, bz], '#c98a2b', .03, {must: 1});
    if (f) { const q = B(f); lay(/^(Ni-MH|Li-ion|Li-po|Fast-charge|Silicon) battery|cell$/, 'Fan cable', [m.x1 + .16, m.y0 + .1, q.z1], [m.x1 - .42, m.y0 + .07, bz], '#1c1d20', .018); }
  } else if (D.type === 'console') {
    const h = B(P(/^Heatsink$/)); if (e > 1) lay(/^Top shell$/, 'Fan cable', [h.x + .1, h.y0 + .05, h.z1 - .02], [h.x + .1, Math.max(m.y0 + .12, h.y0 - .34), bz], '#1c1d20', .02);
  } else if (D.type === 'tv') {
    const s = P(/^Speaker$/), pw = B(P(/^Power supply$/)), pn = B(P(/^(Display|Light field) panel$/)); if (s) { const q = B(s), side = q.w > 1.5 ? Math.min(q.x1 - .15, m.x1 + .2) : q.x; lay(/^Back cover$/, 'Speaker wire', [side, q.y, q.z1], q.x < m.x - m.w / 2 && q.w < 1.5 ? [m.x0 + .22, m.y1 - .1, bz] : [m.x1 - .12, m.y0 + .2, bz], '#d3392f', .022); }
    if (e === 3 || e === 4) lay(/^Back cover$/, 'Backlight cable', [pw.x, pw.y1 + .42, Math.min(pw.z1, pn.z1) + .02], [pw.x, pw.y1 - .1, pw.z1], '#eceef0', .022);
  } else if (D.type === 'camera') {
    const s = B(P(/^Image sensor$/)); lay(new RegExp('^' + D.E.cell.replace(/[^\w ]/g, '.') + '$'), 'Sensor ribbon', [Math.min(s.x1 - .1, m.x0 - .12), s.y + .3, s.z1 + .02], [m.x0 + .16, s.y + .3, bz], '#c98a2b', .03, {must: 1});
  } else if (D.type === 'handheld') {
    const k = P(/^(Button board|Sticks and buttons)$/); if (k) { const q = B(k), y = m.y + m.h * .22, wide = q.x1 > m.x1 + .06; lay(/^(Shield plate|Field shield)$/, 'Button ribbon', wide ? [Math.min(q.x1 - .06, m.x1 + .2), y, bz] : [m.x1 - .1, m.y0 - .2, bz], wide ? [m.x1 - .16, y, bz] : [m.x1 - .1, m.y0 + .14, bz], '#c98a2b', .024); }
  } else if (D.type === 'phone') {
    const s = P(/^Slide key/), h = P(/^Hinge spine$/), roll = P(/^Screen roller$/), cell = P(new RegExp('^' + D.E.cell.replace(/[^\w ]/g, '.') + '$')), c = cell && B(cell);
    if (s) lay(/^Shield plate$/, 'Slider ribbon', [m.x1 - .09, c.y0 - .1, bz], [m.x1 - .09, m.y0 + .14, bz], '#c98a2b', .02, {must: 1});
    if (h) { const q = B(h), up = q.w > q.h; lay(/^Folding half$/, 'Hinge flex cable', up ? [-.5, q.y, q.z1] : [q.x, m.y + .28, q.z1], up ? [-.5, m.y1 - .14, bz] : [m.x1 - .16, m.y + .28, bz], '#c98a2b', .035, {must: 1}); }
    for (const w of ['Left', 'Right']) { const q = P(new RegExp('^' + w + ' panel$')); if (q) { const b = B(q), sg = w === 'Left' ? -1 : 1; lay(/^Back glass$|camera ribbon/, w + ' screen flex', [sg * (Math.min(Math.abs(b.x0), Math.abs(b.x1)) + .16), m.y + .25, b.z1], [sg * (m.x1 - m.x - .16), m.y + .25, bz], '#c98a2b', .03, {must: 1}); } }
    if (roll) { const q = B(roll), sg = q.x > m.x ? 1 : -1; lay(/^Shield plate$/, 'Roller motor wire', [sg > 0 ? Math.max(q.x0, m.x1) + .1 : Math.min(q.x1, m.x0) - .1, m.y + .3, bz + .03], [sg > 0 ? m.x1 - .14 : m.x0 + .14, m.y + .3, bz], '#1c1d20', .016); }
  } else if (D.type === 'pc') pcWires(D, lay, P, B, m);
  D.parts.forEach((p, i) => p.i = i); if (D.flap) D.flap.rib.p.xi = D.flap.lid.i - .5;
}
function pcWires(D, lay, P, B, m) {
  const e = D.e, old = e < 6, side = /^(Side|Glass) panel$/, U = PI / 2, bz = m.hz + .1, R = m.x1 - .07 - (e < 6 ? .0 : .0), s = B(P(/^Power (supply|module)$/)), c = B(P(/^Power supply cover$/)), g = B(P(/^(Video|Graphics|Reality) card$/)), k = B(P(/cooler$|^Cooler$|chandelier$|cage$/i)), d = B(P(/^(Hard drive|SSD|Storage crystal)$/)), u = B(P(/cpu$|chip$|core$/i)), top = s.y > m.y, G = D.E.glow;
  const dk = '#1b1c20', wh = '#f2f3f5', pw = e < 3 ? '#d6b32a' : e === 5 ? wh : e > 5 ? G : dk, pm = e < 3 || e > 4 ? white : mat('#2b2e34', 0, .5), sm = e > 4 ? white : mat(e < 3 ? '#e9e6da' : '#24262b', 0, .5), dkm = mat('#24262b', 0, .5);
  // where a cable can leave the power supply: its right side, or through the top of the shroud
  const out = i => e === 5 ? [[.74, c.y1 + .05, 0], [-.98, c.y1 + .05, -.28], [.88, c.y1 + .05, .3], [.66, c.y1 + .05, .28]][i] : [s.x1 + .06, s.y + [-.12, .2, .06, .2][i] * (old ? 1 : .6), s.z + [.05, .3, .32, -.12][i] * (old ? 1 : .5)], da = e === 5 ? U : 0;
  lay(side, 'Board power cable', out(0), [R, m.y + .4, bz + .02], pw, .04, {port: 'atx', da, axb: 'x', pm, sm, must: 1});
  if (e > 2 && old) lay(side, 'CPU power cable', e === 3 ? [m.x0 + .26, s.y0 - .05, .05] : e === 4 ? [m.x0 + .14, s.y1 + .05, .1] : out(1), [m.x0 + .26, m.y1 - .12, bz], pw, .03, {port: 'pow', da: e === 3 ? -U : U, db: e === 3 ? U : -U, pm, sm});
  if (e > 2 && old) lay(side, 'Graphics power cable', out(2), [Math.min(g.x1 - .22, .4), g.y1 + .03, g.z1 - .1], pw, .026, {port: 'pow', da, db: U, pm, sm});
  const dy = e < 3 ? -.38 : e === 3 ? -.62 : -.42, low = d.y < m.y;
  lay(side, 'Drive cable', [d.x0 + .18, e < 4 ? d.y0 - .02 : low ? d.y0 + .12 : d.y1 - .1, e < 4 ? .28 : d.z1 + .02], [R, m.y + dy, bz], e < 3 ? '#8b9096' : '#b03a34', e < 3 ? .055 : .02, {port: e < 3 ? 'ide' : 'sata', axb: 'x', sm: e < 3 ? mat('#2b5fb0', 0, .5) : mat('#b03a34', 0, .5), pm: e < 3 ? dkm : dark, must: 1});
  if (old) lay(side, 'Drive power cable', out(3), [d.x1 - .16, e < 4 ? d.y1 + .02 : d.y1 - .08, e < 4 ? .28 : d.z1 + .02], e < 3 ? '#c23a2f' : pw, .022, {port: 'wire', da, db: U, pm, sm});
  const o = P(/^(Disc|Floppy) drive$/); if (o) { const q = B(o); lay(side, e === 1 ? 'Floppy cable' : 'Disc cable', [q.x0 + .2, q.y0 - .03, .26], [R, m.y + (e < 3 ? -.02 : -.24), bz], e < 3 ? '#8b9096' : '#b03a34', e < 3 ? .045 : .02, {port: e < 3 ? 'ide' : 'sata', axb: 'x', sm: e < 3 ? dkm : mat('#b03a34', 0, .5), pm: e < 3 ? dkm : dark}); }
  if (e < 7) { const x = u.x + .16, y0 = e === 5 ? u.y - .2 : k.y0; lay(side, e === 5 ? 'Pump cable' : 'Fan cable', [x, y0 + .03, e === 5 ? u.z1 + .3 : e === 4 ? u.z1 + .5 : k.z - .02], [x + .12, y0 - .2, bz], dk, .016, {da: -U, db: U}); }
  const f = P(/^Front fan$/); if (f) { const q = B(f); lay(side, 'Case fan cable', [q.x0 - .04, Math.min(q.y0 + .2, 1), .12], [R, m.y + .82, bz], dk, .016, {axa: 'x', axb: 'x'}); }
  if (old) { const y = e === 5 ? m.y0 + .07 : m.y0 + .2, w = B(D.parts[0]); lay(side, 'Power button wires', [Math.min(1.16, w.x1 - .16), e > 3 ? m.y0 + .1 : m.y0 + .02, .22], [R, y, bz], '#4a7bd0', .014, {axa: 'x', axb: 'x'}); }
}
