// The design screen: one Parts tab with everything you unlocked, a camera editor you can pull around, and a color for every single part.
const TINTNO = /^(Main board|Circuit board|Case)$/;
const slotName = (c, k) => c === 'batt' && ['pc', 'console', 'tv'].includes(k) ? 'Power' : c === 'batt' ? 'Battery' : CATS[c].n;
const StudioUI = {
  // every slot of this device: its parts, its tech, and the add-ons
  slots_(M) { return [...Object.keys(uses(M.k, M.e)).map(c => ({k: c, t: 'part', n: slotName(c, M.k)})), ...techOf(M.k, M.e, M.id).map(s => ({k: 't_' + s.s, t: 'tech', n: s.n, s})), {k: 'add', t: 'add', n: 'Add-ons'}]; },
  slotIds(M, s) {
    if (s.t === 'part') { const L = []; for (let e = M.e; e >= Math.max(1, M.e - 2); e--) for (const v of PICKV(M.k)) { const id = partId(s.k, e, v); if (s.k === 'cam' && e === 1 || v && !nodeOf('p', id)) continue; if (hasPart(id) || e === M.e) L.push(id); } return L.sort(byPart(M.e)); }
    if (s.t === 'tech') return s.s.it.filter(x => x.e <= M.e && (hasEx(x.id) || x.e >= M.e - 1)).sort((a, b) => b.e - a.e).map(x => x.id);
    return exOf(M.k, M.e).sort((a, b) => hasEx(b.id) - hasEx(a.id) || b.e - a.e).map(x => x.id);
  },
  partsTab(M) {
    const L = this.slots_(M); let cur = L.find(s => s.k === this.sub.slot); if (!cur) { cur = L[0]; this.sub.slot = cur.k; }
    const fitted = s => { if (s.t === 'part') return part(DR.parts[s.k]).n; if (s.t === 'tech') { const x = DR.ex.map(i => EXTRA[i]).find(x => x && x.sl === s.s.s); return x ? x.n : 'Basic'; } const n = addOns(DR.ex).length; return `${n} of ${exSlots()} fitted`; };
    const fresh1 = s => this.slotIds(M, s).filter(i => S.np[i]).length, tile = s => { const n = fresh1(s), basic = s.t === 'tech' && fitted(s) === 'Basic'; return `<button class="sl" data-a="slot:${s.k}" aria-pressed="${s === cur}"><small>${s.n}</small><b class="${basic ? 'dim' : ''}">${fitted(s)}</b>${n ? `<i class="nw_">${n} new</i>` : ''}</button>`; };
    const grp = (t, n) => { const l = L.filter(s => s.t === t); return l.length ? (n ? `<div class="lab">${n}</div>` : '') + `<div class="slg">${l.map(tile).join('')}</div>` : ''; };
    const ids = this.slotIds(M, cur), isNew = i => S.np[i] ? '<i class="nw_">New</i>' : ''; let list;
    if (cur.t === 'part') {
      const top = ids.filter(hasPart).sort((a, b) => partPow(part(b), M.e) - partPow(part(a), M.e))[0]; let later = 0, le = 9; for (let e = M.e + 1; e <= S.era; e++) for (const v of PICKV(M.k)) { const i = partId(cur.k, e, v); if (v && nodeOf('p', i) && hasPart(i)) { later++; le = Math.min(le, e); } }
      list = sorter('part', ['Best first', 'Cheapest first', 'Least power use']) + `<div class="exs">${ids.map(id => { const p = part(id), own = hasPart(id); return `<button class="pt ${own ? '' : 'lk'}" data-a="${own ? 'pick:' + id : 'gopart:' + id}" aria-pressed="${DR.parts[cur.k] === id}"><b>${own ? '' : ic_('lock')}${p.n}</b>${pips(p, M.e)}<small>${own ? id === top ? '<b class="ok">Your strongest</b>' : MAKERS[p.v].s : 'Tap to research'}</small>${isNew(id)}</button>`; }).join('')}</div>` + (later ? `<p>You own ${later} newer ${later === 1 ? 'one' : 'ones'} too. ${later === 1 ? 'It fits' : 'They fit'} devices from ${ERAS[le].n} on.</p>` : '');
    } else if (cur.t === 'tech') {
      const on = DR.ex.find(i => EXTRA[i] && EXTRA[i].sl === cur.s.s);
      list = `<p>${cur.s.d}. The newest one for this era counts the most.</p><div class="exs"><button class="pt" data-a="tech:${cur.s.s}:" aria-pressed="${!on}"><b>Basic</b><small>Nothing special</small></button>${ids.map(id => { const x = EXTRA[id], own = hasEx(id), f = techFresh(x, M.e); return `<button class="pt ${own ? '' : 'lk'}" data-a="${own ? `tech:${cur.s.s}:${id}` : 'gonode:ex:' + id}" aria-pressed="${on === id}"><b>${own ? '' : ic_('lock')}${x.n}</b><small>${exWord(x)}${f < 1 ? ', but a bit old' : ''}</small><small>${own ? ERAS[x.e].n : 'Tap to research'}</small>${isNew(id)}</button>`; }).join('')}</div>`;
    } else list = `<div class="exs">${ids.map(id => { const x = EXTRA[id], own = hasEx(id); return `<button class="pt ${own ? '' : 'lk'}" data-a="${own ? 'ex:' + id : 'gonode:ex:' + id}" aria-pressed="${DR.ex.includes(id)}"><b>${own ? '' : ic_('lock')}${x.n}</b><small>${exWord(x)}</small><small>${own ? x.d : 'Tap to research'}</small>${isNew(id)}</button>`; }).join('')}</div>`;
    setTimeout(() => { let c = 0; if (UI.ui === 'studio' && UI.sub.studio === 'parts' && UI.sub.slot === cur.k) ids.forEach(i => { if (S.np[i]) { delete S.np[i]; c = 1; } }); }, 1500);
    return wantNote() + grp('part', '') + grp('tech', 'Tech') + grp('add', '') + `<h2 id="slotl">${cur.n}</h2>${list}`;
  },
  // ---- cameras and logo: a picture of the back that you can pull around
  camTab(M, chips, lab) {
    const l = DR.look, own = l.cams > 0;
    return lab('Rear cameras') + chips('cams', ['Factory', '1', '2', '3', '4', '5'].slice(0, camMax(M.k, M.e) + 1)) + (Bench.dev && Bench.dev.can_cm ? `<p>Drag the bump to move it. Pull the yellow corner to stretch it. You can also do both right on the ${DEV1[M.k].toLowerCase()} above.</p>${this.pad('cam')}<button class="btn big" data-a="camreset">Put it back</button>` + lab('Bump shape') + `<div class="sc" data-keep="chcp">${[[0, 'Soft square'], [4, 'Sharp square'], [2, 'Circle'], [5, 'Pill'], [6, 'Hexagon'], [3, 'Full bar'], [1, 'No bump']].map(([i, n]) => `<button class="chip" data-a="camk:cp:${i}" aria-pressed="${own && l.cp === i}">${n}</button>`).join('')}</div>` + lab('Lens layout') + `<div class="sc" data-keep="chcl">${['Auto', 'Column', 'Row', 'Triangle', 'Ring', 'Diagonal'].map((n, i) => `<button class="chip" data-a="camk:cl:${i}" aria-pressed="${own && l.cl === i}">${n}</button>`).join('')}</div>` + lab('Lens size') + `<input type="range" id="ccz" min="0.6" max="2" step="0.1" value="${l.cz}" aria-label="Lens size">` : '<p>This one has a camera built into its body, so only the number of lenses can change.</p>');
  },
  pad(m) { return `<div class="padw"><div class="pad" id="pad" data-m="${m}"></div></div>`; },
  drawPad() {
    const el = $('#pad'), D = Bench.dev; if (!el || !D) return; const m = el.dataset.m, P = m === 'cam' ? D.plan : null, G = D.lgo, o = m === 'cam' ? D._bo : G && G.o; if (!o) { el.innerHTML = ''; el.style.height = 0; return; }
    const W = o.R ? o.R * 2 : o.w, H = o.R ? o.R * 2 : o.h, k = Math.min(230 / H, Math.min(300, el.parentNode.clientWidth - 8) / W), px = v => (v * k).toFixed(1) + 'px'; PAD.k = k; const box = (b, cls, r, inner = '') => `<div class="${cls}" style="left:${px(b[0] + W / 2 - b[2] / 2)};top:${px(H / 2 - b[1] - b[3] / 2)};width:${px(b[2])};height:${px(b[3])};border-radius:${r}">${inner}</div>`, l = DR.look, st = l.cp;
    el.style.cssText = `width:${px(W)};height:${px(H)};border-radius:${o.R ? '50%' : px(o.r || 0)};background:${l.color || D.E.body}`;
    let h = ''; if (G && (l.logo || l.emb)) h += box(G.box, 'pl' + (m === 'logo' ? ' on' : ''), '6px', m === 'logo' ? '<u></u>' : '');
    if (m === 'cam') { if (P) h += box(P.box, st === 6 ? 'pb hx' : 'pb on', st === 2 ? '50%' : st === 5 ? '999px' : st === 4 ? '3px' : '22%', st === 6 ? '<s></s><u></u>' : '<u></u>') + P.list.map(q => box([q[0], q[1], q[2] * 2, q[2] * 2], 'pc', '50%')).join(''); else h += '<span>Pick how many cameras first</span>'; } el.innerHTML = h;
  },
  colorParts(sw, lab) {
    const D = Bench.dev; if (!D) return ''; const names = [...new Set(D.parts.filter(p => !p.tool && !TINTNO.test(p.key)).map(p => p.key))]; if (D.parts.some(p => p.cab)) names.push('Cables'); if (names.length < 2) return ''; if (!names.includes(this.pk)) this.pk = ''; const c = DR.look.pcol && DR.look.pcol[this.pk] || ['', ''];
    const row = i => `<div class="sc sws" data-keep="swp${i}">${COLORS.map((q, n) => `<button class="sw" style="background:${q[1] || '#fff'}" data-a="pcol:${i}:${q[1]}" aria-pressed="${(c[i] || '') === q[1]}" aria-label="${q[0]}">${n ? '' : 'Auto'}</button>`).join('')}<label class="sw" style="background:conic-gradient(red,#ff0,#0f0,#0ff,#00f,#f0f,red)" aria-label="Pick any color"><input type="color" data-pcol="${i}" value="${c[i] || '#ff8800'}"></label></div>`;
    return lab('Color every part') + `<p>Pick a part here, or tap it on the opened-up device above.</p><div class="sc" data-keep="pcn">${names.map(n => `<button class="chip" data-a="pk:${n}" aria-pressed="${n === this.pk}">${DR.look.pcol && DR.look.pcol[n] ? '<i class="cd_" style="background:' + (DR.look.pcol[n][0] || DR.look.pcol[n][1]) + '"></i>' : ''}${n}</button>`).join('')}</div>${this.pk ? lab(this.pk + ', main color') + row(0) + lab('Second color') + row(1) : ''}<div class="ads2" style="margin-top:12px"><button class="btn" data-a="insides">${this.apart ? 'Close it up' : 'Open it up'}</button><button class="btn" data-a="pcolx" ${DR.look.pcol ? '' : 'disabled'}>Reset part colors</button></div>`;
  }
};
// ---- dragging, on the picture and on the 3D device
const PAD = {k: 1, st: null, at: 0, to: 0,
  begin(m, x, y) {
    const D = Bench.dev, near = (b, p) => Math.abs(x - b[0]) < b[2] / 2 + p && Math.abs(y - b[1]) < b[3] / 2 + p, corner = b => Math.hypot(x - b[0] - b[2] / 2, y - b[1] + b[3] / 2) < .17;
    if (m === 'cam' && D.plan) { const b = D.plan.box, sz = corner(b); if (sz || near(b, .1)) { this.st = {m: 'cam', sz, b: [...b], x, y, base: D.plan.base}; return 1; } }
    if (m === 'logo' && D.lgo && (DR.look.logo || DR.look.emb)) { const b = D.lgo.box, sz = corner(b); if (sz || near(b, .12)) { this.st = {m: 'logo', sz, b: [...b], x, y, base: D.lgo.base}; return 1; } } return 0;
  },
  go(x, y) {
    const s = this.st, l = DR.look, r3 = v => Math.round(v * 1000) / 1000; if (!s) return; const dx = x - s.x, dy = y - s.y;
    if (s.m === 'logo') { if (s.sz) l.ls = r3(clamp((s.b[2] + dx * 2) / .8 / s.base[2], .35, 2)); else { l.lx = r3(s.b[0] + dx - s.base[0]) || .001; l.ly = r3(s.b[1] + dy - s.base[1]); } }
    else if (s.sz) { const x0 = s.b[0] - s.b[2] / 2, y0 = s.b[1] + s.b[3] / 2, w = clamp(s.b[2] + dx, .34, 3), h = clamp(s.b[3] - dy, .34, 4); l.cw = r3(w / s.base[2]); l.ch = r3(h / s.base[3]); if (l.cp === 2 || l.cp === 6) l.cw = l.ch = r3(Math.max(w, h) / Math.max(s.base[2], s.base[3])); if (l.cp !== 3) l.cx = r3(x0 + w / 2 - s.base[0]); l.cy = r3(y0 - h / 2 - s.base[1]); }
    else { l.cx = r3(s.b[0] + dx - s.base[0]) || .001; l.cy = r3(s.b[1] + dy - s.base[1]); }
    this.show();
  },
  // rebuild while the finger moves, as often as this phone can keep up with
  show(end) { const t = performance.now(); clearTimeout(this.to); if (!end && t < this.at) { this.to = setTimeout(() => this.show(1), this.at - t); return; } const s = this.st; UI.redraw(); this.at = performance.now() + Math.max(30, (performance.now() - t) * 1.6); if (!s) UI.drawPad(); },
  end() { if (!this.st) return; this.st = null; this.show(1); Snd.snap(); buzz(10); }
};
document.addEventListener('pointerdown', e => { const el = e.target.closest && e.target.closest('#pad'); if (!el) return; const r = el.getBoundingClientRect(), f = q => [(q.clientX - r.left - r.width / 2) / PAD.k, -(q.clientY - r.top - r.height / 2) / PAD.k]; if (!PAD.begin(el.dataset.m, ...f(e))) return; e.preventDefault(); const mv = q => { if (q.pointerId === e.pointerId) PAD.go(...f(q)); }, up = q => { if (q.pointerId !== e.pointerId) return; removeEventListener('pointermove', mv); removeEventListener('pointerup', up); removeEventListener('pointercancel', up); PAD.end(); }; addEventListener('pointermove', mv); addEventListener('pointerup', up); addEventListener('pointercancel', up); });
// where a finger touches the back of the 3D device, in the device's own measurements
Bench.edit = {
  at(q) { const D = Bench.dev, m = UI.sub.studio === 'cams' ? 'cam' : 'logo', z = m === 'cam' ? D.plan && D.plan.z : D.lgo && D.lgo.z; if (z == null || m === 'logo' && D.lgo.dir < 0) return null; const R = Bench.ray; R.setFromCamera(new THREE.Vector2(q.x / Bench.W * 2 - 1, 1 - q.y / Bench.H * 2), Bench.cam); const lp = m === 'cam' ? D.plan.p : D.lgo.p, M = (lp ? lp.obj : D.root).matrixWorld.clone().invert(), a = R.ray.origin.clone().applyMatrix4(M), d = R.ray.direction.clone().transformDirection(M); if (d.z > -.15) return null; const t = (z - a.z) / d.z, p = a.addScaledVector(d, t); return [p.x, p.y, m]; },
  down(q) { if (UI.ui !== 'studio' || !['cams', 'logo'].includes(UI.sub.studio) || !Bench.dev) return 0; const p = this.at(q); return p && PAD.begin(p[2], p[0], p[1]) ? 1 : 0; },
  move(q) { const p = this.at(q); if (p) PAD.go(p[0], p[1]); }, up() { PAD.end(); },
  tap(q) { if (UI.ui !== 'studio' || UI.sub.studio !== 'color' || !UI.apart) return 0; const R = Bench.ray; R.setFromCamera(new THREE.Vector2(q.x / Bench.W * 2 - 1, 1 - q.y / Bench.H * 2), Bench.cam); const h = R.intersectObjects(Bench.dev.parts.filter(p => p.obj.visible && (!p.tool || p.cab)).map(p => p.obj), true)[0]; if (!h) return 0; const p = h.object.userData.p || Bench.dev.parts.find(p => { let o = h.object; while (o) { if (o === p.obj) return 1; o = o.parent; } }), k = p && (p.cab ? 'Cables' : p.key); if (!k || TINTNO.test(k)) return 0; A.pk(k); return 1; }
};
const StudioA = {
  slot(k) { UI.sub.slot = k; Snd.tick(); UI.render(); const e = $('#slotl'); if (e) e.scrollIntoView({block: 'nearest', behavior: 'smooth'}); const P = $('#pane'), r = e && e.getBoundingClientRect(), b = P.getBoundingClientRect(); if (r && r.top > b.bottom - 190) P.scrollBy({top: r.top - b.top - 60, behavior: 'smooth'}); },
  tech(s, id) { DR.ex = DR.ex.filter(i => !(EXTRA[i] && EXTRA[i].sl === s)); if (id) DR.ex.push(id); if (s === 'frame') { DR.look.fr = id ? EXTRA[id].e : 0; UI.redraw(); } Snd.snap(); UI.render(); },
  // from a finished research project straight to the design screen, with the new thing fitted
  useit(nid) {
    const n = Tree.by[nid], ex = n.ex && EXTRA[n.ex], p = n.p && part(n.p[0]), sp = p && MAKERS[p.v].k, e = ex ? ex.e : p.e, ok = MODELS.filter(m => hasModel(m.id) && (ex ? m.k === ex.k : sp ? m.k === sp : uses(m.k, m.e)[p.c]) && m.e >= e && m.e <= e + 2 && !(ex && ex.sl === 'hinge' && m.k === 'phone' && !HINGED.includes(m.id)));
    if (!ok.length) return UI.toast(`You need a device from ${ERAS[e].n} or later first`); const L = live().map(q => q.mid), m = ok.sort((a, b) => (L.includes(b.id) - L.includes(a.id)) || a.e - b.e || (b.k === 'phone') - (a.k === 'phone'))[0]; UI.close(); UI.studioOpen(m.id);
    if (ex) { if (ex.sl) { DR.ex = DR.ex.filter(i => !(EXTRA[i] && EXTRA[i].sl === ex.sl)); DR.ex.push(ex.id); if (ex.sl === 'frame') DR.look.fr = ex.e; } else if (!DR.ex.includes(ex.id)) { if (addOns(DR.ex).length >= exSlots()) DR.ex.splice(DR.ex.indexOf(addOns(DR.ex)[0]), 1); DR.ex.push(ex.id); } UI.sub.slot = ex.sl ? 't_' + ex.sl : 'add'; } else { n.p.forEach(i => { const c = part(i).c; if (DR.parts[c]) DR.parts[c] = i; }); UI.sub.slot = p.c; }
    UI.redraw(); StudioA.slot(UI.sub.slot); UI.toast(`${n.n} is fitted to the ${mName(m.id)}`);
  },
  camk(k, v) { const l = DR.look; if (!l.cams) l.cams = Math.min(3, camMax(MOD[DR.id].k, MOD[DR.id].e)); l[k] = +v; Snd.snap(); UI.redraw(); UI.render(); },
  camreset() { Object.assign(DR.look, {cx: 0, cy: 0, cw: 1, ch: 1, cz: 1, cl: 0, cp: 0}); Snd.snap(); UI.redraw(); UI.render(); }, logoreset() { Object.assign(DR.look, {lx: 0, ly: 0, ls: 1}); Snd.snap(); UI.redraw(); UI.render(); },
  pk(k) { UI.pk = k; if (!UI.apart) StudioA.insides(); Snd.tick(); UI.render(); const b = $('#pane .chip[data-a="pk:' + k + '"]'); if (b) b.scrollIntoView({block: 'nearest', inline: 'center'}); },
  pcol(i, c) { const l = DR.look, m = {...l.pcol}, a = [...(m[UI.pk] || ['', ''])]; a[+i] = c || ''; if (a[0] || a[1]) m[UI.pk] = a; else delete m[UI.pk]; l.pcol = Object.keys(m).length ? m : null; Snd.snap(); UI.redraw(); UI.render(); },
  pcolx() { DR.look.pcol = null; UI.redraw(); UI.render(); },
  insides() { UI.apart = !UI.apart; Bench.lit = UI.apart ? 0 : 1; if (UI.apart) Bench.look({yaw: .75, pitch: -.35}, .8); else Bench.look('fin'); UI.render(); }
};
document.addEventListener('change', e => { const t = e.target; if (DR && t.id === 'ccz') { if (!DR.look.cams) DR.look.cams = Math.min(3, camMax(MOD[DR.id].k, MOD[DR.id].e)); DR.look.cz = +t.value; UI.redraw(); UI.render(); } if (DR && t.dataset.pcol) StudioA.pcol(t.dataset.pcol, t.value); });
