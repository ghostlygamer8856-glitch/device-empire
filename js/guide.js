// Help for new players: a tour that points at the next button, a card the first time each kind of bench work comes up, simple mode, and the how to play pages.
const TOUR = [
  {ui: 'studio', s: '[data-a="assemble"]', t: 'Build your first phone', d: 'You can change parts and colors here. For now, just tap Assemble and put it together.', ok: () => S.st.b > 0 || UI.ui === 'build', must: 1},
  {ui: 'launch', s: '#price', t: 'Set your price', d: 'Slide right to earn more on each phone. Too high, and fewer people buy it.', ok: () => S.st.l > 0},
  {ui: 'launch', s: '[data-a="launch"]', t: 'Time to show it off', d: 'Launch the phone so people can buy it.', ok: () => S.st.l > 0, must: 1},
  {tab: 'bench', s: '#mk', t: 'Make more to sell', d: 'Tap or hold this. Every phone you make goes on the shelf and sells by itself.', ok: () => (S.st.hand || 0) >= 3},
  {s: '#nav [data-a="tab:research"]', t: 'Get better tech', d: 'RP is your research money. Spend it here on new parts and devices.', ok: () => S.labs.length || Object.keys(S.res).length, go: 'research'},
  {tab: 'research', t: 'Pick a project', d: 'Tap a yellow one, then Start. It takes real time and keeps going while you are away.', ok: () => S.labs.length || Object.keys(S.res).length, low: 1},
  {tab: 'bench', s: '[data-a="newline"]', t: 'Your first big goal', d: 'Save up for a factory line. After that, phones make themselves.', ok: () => S.lines.length},
  {s: '#nav [data-a="tab:prod"]', t: 'Company', d: 'Change prices, upgrade the factory and hire people here.', go: 'prod'},
  {s: '#nav [data-a="tab:yap"]', t: 'Yapper', d: 'The app everybody is on. Read what people say, answer messages and get followers.', go: 'yap'},
  {s: '#nav [data-a="tab:apps"]', t: 'Apps', d: 'Everything else is in here: goals, rivals, your HQ and more. New apps show up as you grow. A red number means something is waiting.', go: 'apps'}
];
const HOWTO = {
  place: ['Placing a part', 'Put your finger on the part at the bottom and drag it onto the glowing shape. Let go when the shape turns green. If it is the wrong way round, tap the part to turn it.'],
  screw: ['Screws', 'Hold your finger on a screw. A white line moves around the ring. Let go while it is in the green.'], solder: ['Soldering', 'Put your finger on the yellow ring and follow the line. It does not have to be perfect.'], cable: ['Plugging in a cable', 'Grab the loose plug and follow the arrow to its socket. It turns the right way by itself.'],
  print: ['Solder paste', 'Drag the red bar down over the board.'], mount: ['Placing chips', 'Drag each chip from the bottom to the spot with the same shape. Tap a chip to turn it.'], reflow: ['Hot air', 'Hold your finger on the board and move it around until every chip shines.'], probe: ['Testing the board', 'Tap each ring. If one is dead, hold your finger on it to fix it.'],
  close: ['Closing the back', 'The camera is built into the back. Put your finger on the open back and drag it over the device, like closing a book.'],
  paste: ['Thermal paste', 'Rub your finger over the chip until it is covered.'], peel: ['Peeling the film', 'Grab the yellow tab and pull it across the screen.'], unscrew: ['Opening it up', 'Hold your finger on each screw until it pops out.'], pull: ['Taking a part out', 'Put your finger on the shaking part and drag it away.'], unplug: ['Unplugging', 'Grab the plug and pull it out along the arrow.'], find: ['Finding the fault', 'Drag to look around, then tap the part that sparks.'], boot: ['Switch it on', 'Tap the ring to press the power button.']
};
const HELP = [
  ['bench', 'Building', 'Pick a device, choose its parts and put it together. A cleaner build scores higher and breaks less often. The first time you build something, it also gives extra RP.'],
  ['sell', 'Selling', 'Launched devices sell by themselves as long as they are in stock. A high score, a fair price, ads and a good brand all bring more buyers. Old devices slow down, so launch new ones. Each era only has so many buyers, so the way to earn a lot more is to reach the next one.'],
  ['fans', 'Fan levels', 'Every kind of device collects fans as you sell it. Each level adds 3% to what that kind earns and gives gems and RP. The bar is on every product in Company.'],
  ['brain', 'Brainstorm', 'A short timing game on the Build and Research screens. Tap each idea when the ring touches it. The better your timing, the more RP you get.'],
  ['fac', 'Factory', 'Lines make your devices for you, even while you are away. The percent next to your income shows how busy the factory is. Over 100% it turns yellow: buyers want more than you can make, so tap it and upgrade a line.'],
  ['research', 'Research', 'Spend RP on new parts, devices and upgrades. Each project takes real time. Next era shows the five main projects you need to move on. You also need some device tech from this era, and the bar at the top counts it. Any kind of device counts, and it never takes gems. The black buttons below them open a tree for each kind of device, with one row for every kind of part. Software has apps, and Company makes your factory, sales and lab better. Projects that cost gems are always optional, and their parts give you the highest scores.'],
  ['fix', 'Repairs', 'Customers bring broken devices from Y2K on. Run tests, compare the results, then pick what is wrong. A repair pays a part of what the device costs, and careful work earns a tip, RP and gems. Old wrecks can be restored and kept for income.'],
  ['app', 'App Store', 'From Smartphone Dawn on you can open a store. Make apps in the studio, match the topic to the kind of app, and use your notebook to improve. At the review desk, let good apps in and turn bad ones away.'],
  ['ai', 'AI Lab', 'From the Modern era on you can train AI. Bigger models need more racks and time. Good data means fewer wrong answers, and that earns trust. Racks also run the AI in your devices and your AI coworkers, so decide what matters. Watch the power bill.'],
  ['world', 'Rivals', 'Other brands own the market when you start, and the big ones are hard to beat for a long time. They copy you, start price wars and take your shelf space. Your rank and star rating are in the Rivals app. Challenge a brand near your rank to a head to head.'],
  ['yap', 'Yapper', 'Your followers bring buyers. Answer messages in your inbox, ask fans what they want, go live, or pay a creator to review your newest device. Build what fans voted for and it sells much better.'],
  ['money', 'Money', 'The Money app shows where every dollar comes from and goes. Parts are your biggest cost. Wages and rent grow with your company. Devices sell best when they are new.'],
  ['hq', 'HQ', 'Furniture gives small bonuses. A bigger building gives a big one.'],
  ['empire', 'Rebirth', 'From era 3 you can start over with permanent bonuses and tokens. You go through the early eras much faster the next time.']
];
// simple mode hides pages until they are useful
const tabOn = (g, k) => !S.set.easy || UI.sub[g] === k || !({'prod:acc': !S.lines.length, 'prod:bank': !S.lines.length, 'prod:team': !S.st.l, 'prod:fix': S.era < 2, 'prod:app': S.era < 3, 'prod:ai': S.era < 5, 'world:regions': !has('regions'), 'world:con': !has('contracts'), 'world:shop': S.era < 2, 'world:trips': !S.lines.length, 'empire:ceo': !S.lv, 'empire:awards': S.st.l < 2, 'empire:rebirth': S.era < 3}[g + ':' + k]);

const Coach = {
  tr: 0, // 1 while replaying the tour from settings
  start(i, replay) { this.tr = replay ? 1 : 0; S.tut = i; this.go(); },
  go() { const s = TOUR[S.tut]; if (this.tr && s && s.tab && UI.tab !== s.tab) UI.home(s.tab); this.tick(); },
  next() { const s = TOUR[S.tut]; if (!s) return; S.tut++; if (s.go && UI.tab !== s.go) { UI.home(s.go); if (S.tut === 5 && this.tr) this.tick(); } if (S.tut >= TOUR.length) return this.end(1); this.go(); },
  end(all) { S.tut = 99; this.tr = 0; this.hide(); if (all) { gainRare(3); Snd.good(4); UI.say('<h2>You know the basics</h2><p>Here are 3 gems to get going. If you get stuck, every page has a help button at the bottom.</p><button class="btn go big" data-a="close">Start my empire</button>'); } Save.local(); },
  hide() { const c = $('#coach'); if (!c.hidden) { c.hidden = true; this.k = ''; } },
  tick() {
    const c = $('#coach'); if (UI.ui === 'build') { if (!this.how) this.hide(); return; } this.how = 0; let s = TOUR[S.tut]; if (!s) return this.hide(); while (!this.tr && s && s.ok && s.ok()) s = TOUR[++S.tut]; if (!s) return this.end(1);
    if (!$('#modal').hidden || s.ui && UI.ui !== s.ui || !s.ui && UI.ui !== 'home' || s.tab && UI.tab !== s.tab) return this.hide(); const e = s.s && $(s.s); if (s.s && !e) return this.tr && S.tut === 6 ? this.next() : this.hide();
    const k = S.tut + UI.ui + UI.tab; if (e && this.k !== k && e.closest('main') && !UI.busy()) e.scrollIntoView({block: 'center'}); const r = e ? e.getBoundingClientRect() : null, box = r && r.width ? `${r.left - 6},${r.top - 6},${r.width + 12},${r.height + 12}` : ''; if (this.k === k && this.b === box && !c.hidden) return;
    if (this.k !== k) { c.innerHTML = `<i ${e ? '' : 'hidden'}></i><div><small>${S.tut + 1} of ${TOUR.length}</small><b>${s.t}</b><p>${s.d}</p><div><button data-a="tourend">Skip the tour</button>${s.must && !this.tr ? '' : `<button class="btn go" data-a="tournext">${S.tut === TOUR.length - 1 ? 'Done' : 'Next'}</button>`}</div></div>`; c.className = ''; } this.k = k; this.b = box; c.hidden = false;
    const b = c.lastChild, H = innerHeight, h = b.offsetHeight; if (r) { const i = c.firstChild; [i.style.left, i.style.top, i.style.width, i.style.height] = box.split(',').map(x => x + 'px'); const below = r.bottom + 18 + h < H; b.style.top = clamp(below ? r.bottom + 18 : r.top - h - 18, 64, H - h - 10) + 'px'; } else b.style.top = (s.low ? H - h - 136 : H / 2 - h / 2) + 'px';
  },
  // the first time a kind of work comes up on the bench
  step(t) { const h = HOWTO[t]; S.tips = S.tips || {}; if (!h || S.tips[t]) { if (this.how) { this.how = 0; this.hide(); } return; } S.tips[t] = 1; this.how = 1; const c = $('#coach'); c.className = 'how' + (['place', 'mount', 'cable', 'unplug'].includes(t) ? '' : ' low'); c.innerHTML = `<div><b>${h[0]}</b><p>${h[1]}</p><div><button class="btn go" data-a="howok">Got it</button></div></div>`; c.hidden = false; this.k = 'how'; }
};
const GuideUI = {
  sc_: 0, fg: 0, busy() { return this.fg > 0 || performance.now() - this.sc_ < 420; },
  // a redraw nobody asked for waits until the page is still, so it never fights your finger
  soft() { if (this.busy()) { this.sf = 1; return; } this.sf = 0; this.render(); },
  helpBtn() { const k = this.tab === 'prod' ? {fac: 'fac', fix: 'fix', app: 'app', ai: 'ai', bank: 'money'}[this.sub.prod] || 'sell' : this.tab === 'empire' && this.sub.empire !== 'rebirth' ? '' : this.tab; return HELP.some(h => h[0] === k) ? `<button class="hlp" data-a="help:${k}">How does this work?</button>` : ''; }
};
const GuideA = {
  tournext() { Snd.tick(); Coach.next(); }, tourend() { Coach.end(); }, howok() { Coach.how = 0; Coach.hide(); }, tour() { UI.close(); if (UI.ui !== 'home') return UI.toast('Finish this device first'); S.tips = {}; UI.home('bench'); Coach.start(3, 1); },
  easy() { S.set.easy = S.set.easy ? 0 : 1; UI.theme(); Snd.good(1); if (UI.ui === 'home') UI.render(); this.settings(); },
  help(k) { const l = HELP.slice().sort((a, b) => (b[0] === k) - (a[0] === k)); UI.modal(`<h2>How to play</h2>${l.map(h => `<details class="hp" ${h[0] === k ? 'open' : ''}><summary>${h[1]}</summary><p>${h[2]}</p></details>`).join('')}<button class="btn big" data-a="tour">Show me around</button><button class="btn go big" data-a="close">Got it</button>`); },
  // The best build you can make right now. The score stops at 100, so this looks at the uncapped one and also lifts the weakest stat:
  // otherwise a part that no longer moves the score, like the speaker, would end up being the cheapest one.
  best(mode) {
    const M = MOD[DR.id], k = M.k, e0 = M.e, slots = Object.keys(uses(k, e0)), own = {}, copy = o => ({...o});
    if (DR.os) { const l = OSES.filter(o => hasOS(o.id) && o.e <= e0 && o.e >= e0 - 1).sort((a, b) => b.soft - 4 * (e0 - b.e) - a.soft + 4 * (e0 - a.e)); if (l[0]) DR.os = l[0].id; DR.apps = APPS.filter(a => hasApp(a.id) && a.e <= e0 && a.e >= e0 - 1).sort((a, b) => b.e - a.e || b.soft - a.soft).slice(0, osSlots(DR.os)).map(a => a.id); }
    DR.ex = exOf(k, e0).filter(x => hasEx(x.id)).sort((a, b) => b.e - a.e).slice(0, exSlots()).map(x => x.id).concat(defTech(k, e0, M.id)); { const f = DR.ex.map(i => EXTRA[i]).find(x => x && x.sl === 'frame'); DR.look.fr = f ? f.e : 0; }
    for (const c of slots) { own[c] = this.ownParts(M, c); if (!own[c].length) own[c] = [DR.parts[c]]; }
    const val = P => { const j = judge(k, e0, P, .9, DR.os, DR.apps, DR.ex), st = Object.values(j.st).map(x => Math.min(x, 10)), lo = Math.min(...st); if (mode === 'money') return estimate(DR.id, j, DR.pf) * Math.max(.01, fairPrice(M, j.score) * DR.pf - basePrice(M) * j.cost) * (lo < 4 ? .8 + lo * .05 : 1); return j.raw + lo * 1.2 + st.reduce((a, x) => a + x, 0) * .35 - (j.hot ? 6 : 0) - (j.thirsty ? 6 : 0); };
    const strong = Object.fromEntries(slots.map(c => [c, own[c].reduce((a, b) => partPow(part(b), e0) > partPow(part(a), e0) ? b : a)])), starts = [strong, copy(DR.parts)]; for (let v = 0; v < 4; v++) starts.push(Object.fromEntries(slots.map(c => [c, own[c].find(i => part(i).v === v && part(i).e === e0) || strong[c]])));
    let top = -1e9, win = strong; for (const P of starts) { let v = val(P); for (let n = 0; n < 4; n++) { let moved = 0; for (const c of slots) for (const id of own[c]) { if (P[c] === id) continue; const was = P[c]; P[c] = id; const s = val(P); if (s > v + 1e-6) { v = s; moved = 1; } else P[c] = was; } if (!moved) break; } if (v > top) { top = v; win = copy(P); } }
    DR.parts = {...DR.parts, ...win}; const j = judge(k, e0, DR.parts, .9, DR.os, DR.apps, DR.ex); Snd.good(3); UI.toast(mode === 'money' ? 'Parts picked for the most profit' : `Best parts picked: ${Math.round(j.score)} of 100`); UI.redraw(); UI.render();
  },
  ownParts(M, c) { const L = []; for (let e = M.e; e >= Math.max(1, M.e - 2); e--) for (const v of PICKV(M.k)) { if (c === 'cam' && e === 1) continue; const id = partId(c, e, v); if (part(id) && (v === 0 || nodeOf('p', id)) && hasPart(id)) L.push(id); } return L; }
};
if (document.addEventListener) { const f = d => e => { GuideUI.fg = UI.fg = e.touches ? e.touches.length : 0; if (!d && UI.fg === 0) UI.sc_ = performance.now() - 250; }; document.addEventListener('touchstart', f(1), {passive: true, capture: true}); ['touchend', 'touchcancel'].forEach(t => document.addEventListener(t, f(0), {passive: true, capture: true})); document.addEventListener('scroll', () => { UI.sc_ = performance.now(); }, {passive: true, capture: true}); }
