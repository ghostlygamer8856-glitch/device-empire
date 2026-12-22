// The company: state, products, production, demand, rivals, regions, contracts, missions. No DOM in here.
const now = () => Date.now(), HOUR = 3600e3;
// What a healthy company is worth near the end of each era. You are a garage for a long time and only get big around Modern and Near Future.
const WE = [0, 1.2e4, 2.2e5, 3e6, 3e7, 5e8, 8e9, 1e11, 1.2e12];
const U = e => [0, 40, 110, 400, 2e3, 1.5e4, 1.5e5, 1.5e6, 1.5e7][e];           // size of a small bonus in an era
const U0 = e => 40 * Math.pow(11, e - 1), NW0 = [1e3, 2e4, 2.5e6, 2.7e8, 1e10, 6.5e11, 1.2e13, 3e14, 5e15], NW1 = [1e3, ...WE.slice(1)];
// Prices were once set for a world where everybody became a trillionaire. This turns such a price into a sensible one.
const nw = x => { if (!(x > 1e3)) return x; let i = 0; while (i < 7 && x > NW0[i + 1]) i++; const v = Math.exp(Math.log(NW1[i]) + Math.log(x / NW0[i]) / Math.log(NW0[i + 1] / NW0[i]) * Math.log(NW1[i + 1] / NW1[i])), p = Math.pow(10, Math.floor(Math.log10(v)) - 1); return Math.round(v / p) * p; };
const PB = [0, 129, 199, 399, 649, 999, 1499, 2999, 7999];                 // base phone price per era
const basePrice = M => PB[M.e] * M.v * (M.k === 'phone' ? 1 : .9);
// Share of the phone market's size each division has
const CATW = {phone: 1, pc: .5, console: .42, laptop: .62, handheld: .34, camera: .34, music: .3, tablet: .55, watch: .42, earbuds: .4, headset: .45, drone: .32, tv: .5, speaker: .3};
// Slots a device really has: no camera or storage in the earliest phones, no storage card in early handhelds and cameras
const USE_ = {}, uses = (k, e) => USE_[k + e] || (USE_[k + e] = (() => { const u = {...USES[k]}; if (e < 3 && ['phone', 'handheld', 'camera'].includes(k)) delete u.store; if (k === 'phone' && e === 1) delete u.cam; return u; })());
const HASOS = {phone: 1, pc: 1, console: 1, laptop: 1, handheld: 1, tablet: 1, watch: 1, headset: 1, tv: 1};
const REGIONS = [
 {k:'home',n:'Home city',w:1,c:0,e:1,like:'shell',s:0},{k:'coast',n:'The coast',w:.7,c:9e3,e:1,like:'audio',s:45},{k:'north',n:'North America',w:1.3,c:9e4,e:2,like:'chip',s:180},{k:'europe',n:'Europe',w:1.4,c:6e5,e:2,like:'cam',s:420},
 {k:'south',n:'South America',w:1.1,c:7e6,e:3,like:'batt',s:900},{k:'asia',n:'East Asia',w:2,c:6e7,e:4,like:'disp',s:1500},{k:'india',n:'South Asia',w:2,c:5e8,e:4,like:'batt',s:2400},{k:'africa',n:'Africa',w:1.7,c:5e9,e:5,like:'batt',s:3000},
 {k:'oceania',n:'Oceania',w:.8,c:4e10,e:5,like:'cam',s:3600},{k:'moon',n:'The Moon',w:2.2,c:4e12,e:7,like:'shell',s:5400},{k:'mars',n:'Mars',w:3.5,c:6e13,e:8,like:'chip',s:7200}];
REGIONS.forEach(r => r.c = nw(r.c));
const REGN = Object.fromEntries(REGIONS.map(r => [r.k, r]));
const CLIENTS = ['Brightline Mobile','Tallwave Telecom','Bright Futures School','City Hall','Skyport Duty Free','Gadget Harbor','Parcel Pals','Night Bus Co','Grand Hotel Group','Mountain Rescue','The Opera House','Fern Hospital'];
const STAFF = [
 {k:'res',n:'Researchers',d:'+25% research points each',c:300,g:1.75},{k:'asm',n:'Factory workers',d:'+5% factory speed each',c:500,g:1.8},{k:'sale',n:'Salespeople',d:'+4% demand each',c:700,g:1.85},
 {k:'sup',n:'Support team',d:'Clear returned units on their own',c:1200,g:2.1},{k:'des',n:'Designers',d:'+6% launch hype and commission pay each',c:900,g:1.9},{k:'test',n:'Crash testers',d:'Drop, sink and crush your devices for you. Every level makes them better and faster',c:800,g:1.9},{k:'fix',n:'Scavengers',d:'Find gems over time',c:4000,g:3}];
const PERKS = [
 {k:'cash',n:'Old money',d:'+50% revenue forever',x:20,c:2},{k:'rp',n:'Big brain',d:'+50% research points forever',x:20,c:2},{k:'fast',n:'Time bender',d:'Research and building finish 15% faster',x:6,c:3},
 {k:'crew',n:'Loyal crew',d:'One more building crew',x:2,c:5},{k:'lab',n:'Second lab',d:'One more research slot from the start',x:2,c:6},{k:'shelf',n:'Wide shelves',d:'Sell one more product at a time',x:3,c:4},
 {k:'hands',n:'Muscle memory',d:'Skip assembly for any device you have built before',x:1,c:4},{k:'notes',n:'Old notes',d:'Research costs 10% fewer points',x:4,c:3},{k:'head',n:'Head start',d:'Start one era later, with everything before it researched',x:4,c:8},
 {k:'seed',n:'Trust fund',d:'Start with 12× more cash',x:4,c:3},{k:'fame',n:'Famous founder',d:'Start with 15 more brand',x:3,c:4},{k:'night',n:'Night owls',d:'Earn 10% more while away',x:5,c:2}];
// Release shows bought with rebirth tokens. Each one keeps the effects of the ones before it.
const SHOWS = [{n:'Main hall',c:0,h:0,d:'Spotlights, a drum roll and a silk cloth'},{n:'Laser storm',c:3,h:15,d:'Fans of lasers sweep the whole room'},{n:'Fireworks arena',c:6,h:30,d:'Flame jets on stage and fireworks overhead'},{n:'Drone swarm',c:10,h:50,d:'Glowing drones circle the stage, then draw a star'},{n:'Orbital stage',c:16,h:80,d:'Held in space, with a planet behind you'},{n:'Golden gala',c:28,h:130,d:'Everything at once, in solid gold'}];
const ADS = [{n:'No campaign',c:0,h:0,d:'Word of mouth only'},{n:'Posters',c:25,h:.5,d:'Bus stops and shop windows'},{n:'TV spot',c:110,h:1.1,d:'Thirty loud seconds'},{n:'Celebrity deal',c:420,h:2,d:'Someone famous holds it'},{n:'Take over the city',c:1500,h:3.2,d:'Every screen, everywhere'}];

const SAVEV = 9; // the save format. saves.js turns older ones into this one
const fresh = () => ({v: SAVEV, t: now(), cash: 50, rp: 0, rare: 2, era: 1, life: 0, tot: 0, res: {}, labs: [], rq: [], jobs: [], pr: [], pid: 1, q: {}, mus: {}, staff: {}, tc: {off: 0, id: null, k: '', end: 0}, lines: [], km: {}, bs: 0, gar: {tap: 0, help: 0}, ls: 0, loan: 0, inv: 0, acc: {}, bf: 0, bd: 0, mk: null, disc: 0, born: 0, reg: {home: 1}, store: {}, brand: 5, users: 0, ret: 0, riv: freshRiv(), star: 0, rk: 0, np: {}, war: null, hit: 0, duel: null, dcd: 0, nid: 0, nr: 0, nev: 0, mks: 0, yl: {}, yn: 0, fol: 0, tut: 0, tips: {}, rs: {},
  yap: {fw: {}, dm: [], nx: 0, id: 1, poll: null, pc: 0, want: null, lv: 0, gv: 0, cr: {}, job: [], fu: [], ans: {}, tc: 0, n: 0, bio: '', lk: ''},
  fix: {on: 0, s: 3, q: [], nx: 0, id: 1, up: {}, jk: null, own: null, ja: 0, n: 0, cur: 0}, ai: {on: 0, name: '', v: 0, gpu: 1, pw: 0, tr: 60, plan: 'sub', m: null, job: null, ft: {}, cw: {}, ev: 0, ea: 0, good: 0, best: 0}, app: {on: 0, name: '', cut: 30, trust: 65, lib: 0, up: {}, mine: [], id: 1, n: 0, job: null, sub: [], nx: 0, seen: 0, good: 0, bad: 0, run: 0, nb: {}, nf: {}, xp: {}, feat: 0, ev: 0, ea: 0, best: 0},
  con: [], deals: [], orders: [], mis: [], hq: {t: 0, it: [], fl: 0, wl: 0}, trend: null, boost: null, eraAt: now(), evAt: now() + 300e3, repAt: 0, gift: 0, shows: 0, lk: {}, brandName: '', best: 0, news: [], hist: [], ach: {}, claimed: {}, leg: 0, perk: {}, st: {b: 0, f: 0, r: 0, o: 0, p: 0, l: 0, sold: 0, con: 0, mis: 0, tr: 0, key: 0}, set: {q: 1, snd: 1}, xp: 0, lv: 0, sp: 0, sk: {}, tl: {}, tro: {}, aw: null, ed: {}, trips: [], day: {n: 0, d: ''}});
let S = fresh();
const sf = k => S.staff[k] || 0, pk = k => S.perk[k] || 0, fx = k => Tree.sum(k), has = f => Tree.flag(f);
const eraModels = e => MODELS.filter(m => m.e === e), eraSet = e => eraModels(e).every(m => S.mus[m.id]);
const hqTier = () => OFFICE[S.hq.t], hqSum = k => S.hq.it.reduce((a, i) => { const f = FURN_[i.k]; return a + (f.b === k ? f.v : 0); }, 0);

// ---- what research has unlocked
const OWN = {};
function nodeOf(kind, id) { if (!OWN.m) { for (const k of ['m', 'p', 'os', 'app', 'ex']) OWN[k] = {}; Tree.nodes.forEach(n => ['m', 'p', 'os', 'app', 'ex'].forEach(k => [].concat(n[k] || []).forEach(i => OWN[k][i] = n.id))); } return OWN[kind][id]; }
// Phones come with their era, other kinds once their division is open. Folding phones also need the hinge
const FOLDS = {phone5: 'tphone5hinge', phone5b: 'tphone5hinge', phone6b: 'tphone6hinge'};
const hasModel = id => { const M = MOD[id]; return M.e <= S.era && (M.k === 'phone' ? !FOLDS[id] || hasEx(FOLDS[id]) : !!S.res[M.k + DEV[M.k].a]); };
const styleOf = m => m.e === 8 ? 'Beyond' : ERAS[m.e].y, autoName = id => { const b = MOD[id].n; let n = b, i = 1; while (live().some(p => p.mid !== id && p.name === n)) n = b + ' ' + ++i; return n; };
// every type you can build, each with all of its looks, newest first
const types = () => { const T = {}; MODELS.forEach(m => { if (hasModel(m.id)) (T[m.n] = T[m.n] || {n: m.n, k: m.k, l: []}).l.unshift(m); }); return Object.values(T).sort((a, b) => (b.k === 'phone') - (a.k === 'phone') || b.l[0].e - a.l[0].e || basePrice(b.l[0]) - basePrice(a.l[0])); };
const hasPart = id => { const p = part(id); return p.v === 0 ? p.e <= S.era : !!S.res[nodeOf('p', id)]; };
const hasEx = id => !!S.res[nodeOf('ex', id)];
const hasOS = id => OS_[id].v === 0 ? OS_[id].e <= S.era : !!S.res[nodeOf('os', id)], hasApp = id => APP_[id].i < 2 ? APP_[id].e <= S.era : !!S.res[nodeOf('app', id)];

// ---- design maths: stats 0-10, score 0-100
const partPow = (p, e) => Math.max(.4, p.p - 4.2 * (e - p.e));
// Free parts can take a device to about 90. The last stretch, up to 100, is what the gem parts are for
const KTOP = {camera: .94, music: .95, earbuds: .93, speaker: .94, drone: .97}, scoreOf = raw => clamp_(raw <= 75 ? raw : raw <= 120 ? 75 + (raw - 75) / 3 : 90 + (raw - 120) * .9, 1, 100);
function judge(k, e, parts, q = .85, os, apps, ex) {
  const XT = (ex || []).map(i => EXTRA[i]).filter(Boolean), X = XT.filter(x => !x.sl), TX = XT.filter(x => x.sl);
  const u = uses(k, e), P = Object.keys(u).map(c => part(parts[c])), pw = {}; P.forEach(p => pw[p.c] = partPow(p, e));
  const draws = P.filter(p => ['chip', 'gpu', 'disp', 'ram', 'cam'].includes(p.c)).map(p => p.d), hot = P.filter(p => p.c === 'chip' || p.c === 'gpu').map(p => p.d), av = a => a.reduce((x, y) => x + y, 0) / a.length;
  const st = {}; Object.keys(u).forEach(c => st[c] = pw[c]); st.batt = clamp_(4.5 + pw.batt - av(draws), 0, 10); if (u.cool) { st.cool = clamp_(4.5 + pw.cool - av(hot), 0, 10); if (st.cool < 4) { const t = .75 + st.cool * .06; st.chip *= t; if (st.gpu) st.gpu *= t; } } st.shell = pw.shell * .5 + q * 5; X.forEach(x => { if (st[x.f] != null) st[x.f] = clamp_(st[x.f] + 1.6 - .5 * (e - x.e), 0, 10); }); TX.forEach(x => { if (st[x.f] != null) st[x.f] = clamp_(st[x.f] + .6 * techFresh(x, e), 0, 12); });
  let W = 0, s = 0; for (const c in u) { W += u[c]; s += u[c] * st[c]; } let soft = 0;
  if (HASOS[k]) { const O = OS_[os] || OSES.find(o => o.e === e && !o.v); soft = clamp_(O.soft - 4 * (e - O.e) + (apps || []).reduce((a, i) => a + Math.max(0, APP_[i].soft - .5 * (e - APP_[i].e)), 0) * .8, 0, 10); st.soft = soft; W += 2.5; s += 2.5 * soft; }
  const mk = {}; P.forEach(p => { if (p.v < 4) mk[p.v] = (mk[p.v] || 0) + 1; }); const set = Object.keys(mk).length <= 1;
  const raw = (KTOP[k] || 1) * (s / W * 10 * (.72 + .28 * q) * (set ? 1.05 : 1) * 1.08 + X.reduce((a, x) => a + Math.max(.3, 1.4 - .4 * (e - x.e)), 0) + 4 * Math.min(1, TX.reduce((a, x) => a + techFresh(x, e), 0) / Math.max(1, techOf(k, e, 'phone4').length))), score = scoreOf(raw);
  const cost = (P.reduce((a, p) => a + p.k * Math.pow(5, p.e - e), 0) + (st.soft ? .015 * (OS_[os] ? OS_[os].v : 0) : 0) * 1.1 + .16) * (1 - Math.min(55, fx('cost') + fx('cx:' + k) + 2 * sk('hag') + 3 * S.bf + (X.some(x => x.f === 'cheap') ? 8 : 0)) / 100);
  return {st, raw, score, cost, set, hot: u.cool && st.cool < 4, thirsty: st.batt < 3.5};
}
const defParts = (k, e) => Object.fromEntries(Object.keys(uses(k, e)).map(c => { let b = partId(c, Math.min(e, S.era), 0), bp = -1; for (const v of [0, 1, 3, BRUTUS, SPECV[k]]) { const id = partId(c, e, v); if (hasPart(id) && part(id).p > bp) { bp = part(id).p; b = id; } } return [c, b]; }));
const exSlots = () => S.era > 5 ? 4 : S.era > 2 ? 3 : 2, exOf = (k, e) => EXTRAS.filter(x => !x.sl && x.k === k && x.e <= e && x.e > e - 3), exHas = (l, f) => (l || []).some(i => EXTRA[i] && !EXTRA[i].sl && EXTRA[i].f === f), defTech = (k, e, id) => techOf(k, e, id).map(s => s.it.filter(x => x.e <= e && hasEx(x.id)).pop()).filter(Boolean).map(x => x.id),
  defEx = (k, e, id) => exOf(k, e).filter(x => hasEx(x.id)).sort((a, b) => b.e - a.e).slice(0, exSlots()).map(x => x.id).concat(defTech(k, e, id)),
  addOns = l => l.filter(i => EXTRA[i] && !EXTRA[i].sl), exFit = l => addOns(l).slice(0, exSlots()).concat(l.filter(i => EXTRA[i] && EXTRA[i].sl));
const defOS = e => OSES.filter(o => o.e === Math.min(e, S.era) && hasOS(o.id)).pop().id, osSlots = id => OS_[id].slots;
const defApps = (e, os) => APPS.filter(a => a.e <= e && a.e > e - 2 && hasApp(a.id)).sort((a, b) => (b.soft - (e - b.e) * .5) - (a.soft - (e - a.e) * .5)).slice(0, osSlots(os)).map(a => a.id);
const fairPrice = (M, score) => basePrice(M) * (.55 + .9 * score / 100) * (1 + fx('price') / 100);
const pJudge = p => { const M = MOD[p.mid]; return judge(M.k, M.e, p.parts, p.q, p.os, p.apps, p.ex); };
function refreshProduct(p) { const M = MOD[p.mid], j = pJudge(p); p.score = j.score; p.cost = basePrice(M) * j.cost; p.fair = fairPrice(M, j.score) * (exHas(p.ex, 'price') ? 1.06 : 1); p.pf = p.pf || 1; p.price = p.fair * p.pf; p.like = j.st; p.tough = toughOf(p.tst); p.want = p.want || 0; }
const live = () => S.pr.filter(p => !p.end), P_ = id => S.pr.find(p => p.id === +id), maxProducts = () => 3 + fx('products') + pk('shelf');

// ---- demand
const priceFactor = (price, fair) => { const x = price / fair; return x <= 1 ? 1 + .55 * (1 - x) : Math.pow(.5, Math.pow((x - 1) / .27, 1.5)); };
const trendMul = k => { const t = S.trend; return t && t.until > now() ? (t.hot === k ? 1.7 : t.cold === k ? .75 : 1) : 1; };
// parts grow with your permanent bonuses, so margins stay like a real company's
const partMul = () => revMul() / boostMul() * discMul();
const boostMul = () => S.boost && S.boost.until > now() ? S.boost.x : 1;
function revMul() { let g = (1 + .01 * Object.keys(S.ach).length) * (1 + .5 * pk('cash')) * (1 + .5 * S.st.p) * (1 - .1 * S.inv) * (1 + hqSum('inc') / 100) * (1 + .3 * S.hq.t) * (1 + .004 * Object.keys(S.rs).length); for (let e = 1; e <= 8; e++) if (eraSet(e)) g *= 1.15; return g * boostMul() * prideMul(); }
const regionMul = like => REGIONS.reduce((a, r) => S.reg[r.k] ? a + r.w * (1 + .15 * (S.store[r.k] || 0) * (1 + fx('store') / 100)) * (like ? .85 + .035 * (like[r.like] == null ? 4 : like[r.like]) : 1) : a, 0);
// A new company has to be discovered. Shops and buyers only trust a name once enough people own something from it: about ten million sales.
// However hard you push, the big names own the early years, so there is a ceiling in every era.
const KMAX = [0, .035, .06, .1, .2, .45, .8, 1, 1], known = () => { const k = clamp_(Math.pow(Math.log10(S.ls + 1) / 7, 3.4), .012, 1), m = KMAX[S.era]; return m * (1 - Math.exp(-k / m)); };
// Every era has its best years. Spending grows while the technology is new, then people start waiting for the next big thing.
const EMIN = [0, 25, 30, 50, 75, 110, 150, 200, 1e9], wave = (m = (now() - S.eraAt) / 6e4) => { const b = EMIN[S.era] || 60, up = 1 + 1.4 * (1 - Math.exp(-Math.max(0, m) / (b * .7))); return m < b ? up : Math.max(.2, up * (.1 + .9 * Math.exp(-(m - b) / (b * .8)))); }, fading = () => S.era < 8 && (now() - S.eraAt) / 6e4 > EMIN[S.era] * 1.25;
// what everybody together spends on phones in one second, in your home city
const MK = [0, 2400, 4500, 1.2e4, 4.5e4, 1.7e5, 8e5, 4e6, 2.2e7];
// There are only so many buyers in an era. Past this many dollars a second every extra bit of growth is worth less, so the way to get big is the next era
const FULL = [0, 75, 420, 5e3, 6.5e4, 1.6e6, 3e7, 5.5e8, 1e10];
// Followers bring buyers: every milestone is +2% sales
const YTIERS = [1e3, 1e4, 1e5, 1e6, 1e7, 1e8, 1e9, 1e10], yTier = () => { const f = S.users * .35 + S.fol; return YTIERS.filter(t => f >= t).length; };
// A product sells best when it is new, then slows down until you bring out the next version
const ageMul = p => .6 + .4 * Math.exp(-Math.max(0, now() - (p.at || now()) - 6e5) / 1.5e6);
// Wages, rent and shops, as a part of what you sell
const runRate = () => S.lines.length ? Math.min(.15, .02 + .0012 * STAFF.reduce((a, t) => a + sf(t.k), 0) + .004 * S.lines.length + .002 * Object.values(S.store).reduce((a, x) => a + x, 0) + .008 * S.hq.t) : 0;
// Selling devices is the main business in every era. Later on people buy more of them, and spend less per head on extras.
const SIDES = [1, 1, 1, .8, .4, .14, .06, .035, .025], side = () => SIDES[S.era];
let FLOW = {sell: 0, parts: 0, run: 0};
// units per second everybody together buys in category k
// Everything that brings in buyers helps, but each extra bit helps a little less: even a giant cannot sell more than people want
const crowd = m => Math.pow(m, .7);
const eraDemand = k => MK[S.era] / PB[S.era] * CATW[k] * wave() * crowd((1 + aiWant()) * (1 + .02 * yTier()) * (1 + fx('demand') / 100) * (1 + .04 * sf('sale')) * (1 + .04 * sk('sell')) * (1 + S.brand / 100) * (1 + fx('dm:' + k) / 100)) * trendMul(k) * (has('trade') ? 1.15 : 1);
function market() { // who sells what right now
  const by = {}, V = {by, share: 0, riv: {}}, F = rivalField(), K = known(); live().forEach(p => (by[MOD[p.mid].k] = by[MOD[p.mid].k] || []).push(p)); if (!by.phone) by.phone = [];
  for (const k in by) {
    let comp = .1; if (k === 'phone') comp += F.sum; else comp += .8 + .1 * S.era;
    const l = by[k].map(p => ({p, A: K * Math.pow(p.score / 100, 2.4) * priceFactor(p.price, p.fair) * (1 + p.hype) * (exHas(p.ex, 'want') ? 1.1 : 1) * toughMul(p) * ageMul(p) * starMul() * (1 + S.brand / 100) * Math.pow(.3, S.era - MOD[p.mid].e)})).sort((a, b) => b.A - a.A); l.forEach((x, i) => x.A *= [1, .5, .28, .16, .1][Math.min(i, 4)]);
    const sum = l.reduce((a, x) => a + x.A, 0) + comp, D = eraDemand(k); l.forEach(x => { x.p.want = D * x.A / sum * crowd(regionMul(x.p.like)) * PB[S.era] / PB[MOD[x.p.mid].e]; if (!S.lines.length) x.p.want = Math.max(x.p.want, .03); });
    if (k === 'phone') { V.share = l.reduce((a, x) => a + x.A, 0) / sum; for (const r in F.out) V.riv[r] = F.out[r] / sum; }
  }
  let T = 0; for (const k in by) by[k].forEach(p => T += p.want * p.price); T /= wave(); if (T > FULL[S.era]) { const f = Math.pow(FULL[S.era] / T, .75); for (const k in by) by[k].forEach(p => p.want *= f); } V.full = T / FULL[S.era]; return V;
}

// ---- production. A line's power is measured in dollars of base price per second.
const linePow = lv => 60 * Math.pow(1.5, lv - 1), lineCost = i => linePow(S.lines[i]) * 16, // crews hurry when buyers are waiting: the further behind you are, the faster every upgrade is done
  behind = () => clamp_(S.load || 0, 1, 6), lineSec = (i, n = 1) => Math.min(1200, 3 * Math.pow(1.13, S.lines[i] + n - 1)) * (1 + .15 * (n - 1)) / behind(),
  // the plan behind the "keep up" button: which lines need how many levels until everybody gets a device
  keepUp = () => { const free = S.lines.map((l, i) => i).filter(i => !jobFor('line', i)), L = [...S.lines], add = {}, sum = () => L.reduce((a, l) => a + linePow(l), 0), goal = sum() * (S.load || 0) * 1.25; S.jobs.forEach(j => { if (j.k === 'line') L[j.id] += j.n || 1; }); let c = 0, short = 0; for (let g = 0; g < 400 && free.length && sum() < goal; g++) { const i = free.reduce((a, b) => L[b] < L[a] ? b : a); if (!add[i] && Object.keys(add).length >= crews() - S.jobs.length) { const o = Object.keys(add); if (!o.length) break; const k = +o.reduce((a, b) => L[b] < L[a] ? b : a), p = linePow(L[k]) * 16; if (c + p > S.cash) { short = 1; break; } c += p; add[k]++; L[k]++; continue; } const p = linePow(L[i]) * 16; if (c + p > S.cash) { short = 1; break; } c += p; add[i] = (add[i] || 0) + 1; L[i]++; } return {add, c, short, n: Object.values(add).reduce((a, x) => a + x, 0), to: sum() / Math.max(1e-9, goal / 1.25)}; };
const newLv = () => S.lines.length ? Math.max(1, Math.min(...S.lines) - 1) : 1, newLineCost = () => S.lines.length ? linePow(newLv()) * 60 : 3500 * Math.pow(3, S.era - 1);
// The garage: what your own hands and a few friends can make. Hands stay useful later through better tools.
const factoryPow = () => S.lines.reduce((a, l) => a + linePow(l), 0) * (1 + fx('speed') / 100) * (1 + .05 * sf('asm')) * (1 + hqSum('spd') / 100) * (1 + .06 * S.bf) * (1 + .04 * sk('lead')) * (1 + .05 * aiLv('bot'));
const tapPow = () => Math.max(TOOLS[S.gar.tap].p, factoryPow() * .12) * (1 + fx('hand') / 200) * (1 + .2 * sk('hands')), helpPow = () => 5 * S.gar.help * (1 + .3 * sk('lead')) * Math.pow(3, S.era - 1), helpCost = () => 140 * Math.pow(1.7, S.gar.help), makePow = () => factoryPow() + helpPow();
const discMul = () => S.disc > now() ? .8 : 1;
const tapFor = () => live().filter(p => !p.pause).sort((a, b) => a.stock / Math.max(.001, a.want) - b.stock / Math.max(.001, b.want))[0];
function handMake() { const p = tapFor(); if (!p) return {no: 'Launch a device first'}; if (p.stock > Math.max(4, p.want * 90)) return {no: 'The shelf is full. Let some sell first.'}; let u = tapPow() / basePrice(MOD[p.mid]); const c = u * p.cost * partMul(); if (c > S.cash) return {no: 'You need money for parts. Try the repair desk.'}; S.cash -= c; FLOW.parts += c / 8; const a = Math.floor(p.made + 1e-6); p.stock += u; p.made += u; S.st.hand = (S.st.hand || 0) + u; return {p, one: Math.floor(p.made + 1e-6) > a}; }
const maxLines = () => 1 + fx('lines');
const bufferSec = () => 30 + fx('buffer');
let NET = 0, VIEW = {share: 0, riv: {}, by: {}}, SOLD = [];
function simulate(dt, eff = 1) {
  VIEW = market(); const L = live(), mul = revMul(); let cap = makePow() * dt, want_ = 0, need = 0, spare = 0, cash0 = S.cash, svc = 0, f1 = 0, f2 = 0, rr = runRate(), pm = partMul();
  L.forEach(p => { const b = basePrice(MOD[p.mid]); all = p.pause ? 0 : Math.max(0, p.want * dt + (p.want * bufferSec() - p.stock) * Math.min(1, dt / 8)) * b; p.n_ = Math.min(all, p.want * dt * b); p.x_ = all - p.n_; if (!p.pause) want_ += p.want * dt * b; need += p.n_; spare += p.x_; });
  // buyers come first, and only what is left over fills the shelves
  const k = need > cap ? cap / need : 1, k2 = spare ? clamp_((cap - need) / spare, 0, 1) : 0; S.load = cap ? want_ / cap : 0;
  L.forEach(p => {
    let u = (p.n_ * k + p.x_ * k2) / basePrice(MOD[p.mid]); const pc_ = p.cost * pm, c = u * pc_; if (c > S.cash) u *= Math.max(0, S.cash / c) * .98; S.cash -= u * pc_; f2 += u * pc_; const d = S.deals[0]; if (d && !d.done && MOD[p.mid].k === d.k && p.score >= d.min) { const g = Math.min(u * .4, d.n - d.got); d.got += g; u -= g; } p.stock += u; p.made += u;
    const s = Math.min(p.stock, p.want * dt) * eff; p.stock -= s; p.sold += s; const r = s * p.price * mul * edMul(p) * fanMul(p); p.rev += r; f1 += r; S.cash += r * (1 - rr); S.life += r; S.tot += r; S.st.sold += s; S.ls += s; fanAdd(p, s); if (S.loan > 0) { const b = Math.min(S.loan, r * .25); S.loan -= b; S.cash -= b; if (S.loan < .01) { S.loan = 0; news('The bank loan is paid off'); } } S.users += s; S.ret += s * Math.pow(1 - p.q, 1.5) * .25 * (1 - Math.min(80, fx('defect')) / 100) * (1 - .005 * (p.tough || 0)); p.hype *= Math.exp(-dt / (170 * (1 + fx('hype') / 200))); p.out = p.stock < p.want * .5 && p.want > 0; miss('sell', s); miss('earn', r); if (dt < 1) SOLD.push([p.id, s, r]);
  });
  { const q = Math.min(1, dt / 8); FLOW.sell += (f1 / dt - FLOW.sell) * q; FLOW.parts += (f2 / dt - FLOW.parts) * q; FLOW.run = FLOW.sell * rr; }
  S.users *= Math.exp(-dt / 1800); if (has('services')) { svc = svcRate() * dt * eff; earn(svc); miss('earn', svc); }
  const ac = accRate() * dt * eff; if (ac) earn(ac); extraSim(dt, eff); if (S.bf && S.bd < 2 + S.bf) S.bd = Math.min(2 + S.bf, S.bd + dt * S.bf / 240);
  const tgt = clamp_(6 + 60 * Math.pow(VIEW.share, .7) + 4 * S.era - Math.min(25, retRate() * 60), 0, 100); if (S.st.l) S.brand += (tgt - S.brand) * Math.min(1, dt / (tgt > S.brand ? 420 : 900)); if (sf('sup')) S.ret *= Math.exp(-dt * sf('sup') / 500);
  S.rp += rps() * dt * eff; S.cash = Math.max(0, S.cash); const rate = (S.cash - cash0) / dt; NET += (rate - NET) * Math.min(1, dt / 6); return S.cash - cash0;
}
const svcRate = () => { const ap = new Set(live().flatMap(p => p.apps || [])); let s = 0; ap.forEach(a => s += APP_[a].svc); return S.users * PB[S.era] * side() * 2.2e-5 * s * (1 + fx('service') / 100) * revMul(); };
const accRate = () => { let v = 0; ACCS.forEach(a => v += a.v * (S.acc[a.k] || 0)); return v ? S.users * PB[S.era] * side() * 2.4e-6 * v * revMul() : 0; }, accCost = a => nw(a.c * Math.pow(9, a.e - 1) * 5) * Math.pow(1.9, S.acc[a.k] || 0);
const retRate = () => S.ret / Math.max(20, S.users); // share of customers with a broken device
const rps = () => (1 + .06 * aiLv('lab')) * .32 * Math.pow(7.3, S.era - 1) * (1 + .25 * sf('res')) * (1 + .08 * sk('smart')) * (1 + fx('rp') / 100) * (1 + .5 * pk('rp')) * (1 + .25 * S.st.p) * (1 + hqSum('rp') / 100);
const income = () => Math.max(NET, U(S.era) * (S.lines.length ? .06 : .02));
const earn = c => { S.cash += c; S.life += c; S.tot += c; };
const gainRare = n => { n = Math.round(n * (1 + fx('bolts') / 100)) + (Math.random() < .12 * sk('luck') ? 1 : 0); S.rare += n; return n; };
const des = () => 1 + .06 * sf('des') + .05 * sk('charm');
const RPM = [0, 1, 1.6, 3.5, 8, 18, 40, 85, 150], RPU = () => 12 * Math.pow(8, S.era - 1) * RPM[S.era]; // cost of an ordinary research node

// ---- building crews and timed jobs
const crews = () => 2 + pk('crew'), rush = () => 1 / (1 + .15 * pk('fast'));
function addJob(k, id, sec, n) { S.jobs.push({k, id, ...(n > 1 ? {n} : {}), st: now(), end: now() + sec * rush() * 1000}); }
const jobFor = (k, id) => S.jobs.find(j => j.k === k && j.id === id), boltCost = s => s <= 30 ? 0 : Math.ceil(Math.pow(s / 60, .8) * 1.6);
function jobDone(j) { if (j.k === 'line') { S.lines[j.id] += j.n || 1; miss('line', j.n || 1); } if (j.k === 'bf') { S.bf++; S.pr.forEach(refreshProduct); if (S.bf === 1) { S.bd = 1; news('Your own circuit board factory opens'); } } if (j.k === 'region') { S.reg[j.id] = 1; news(`${REGN[j.id].n} is open for business`); } if (j.k === 'store') { S.store[j.id] = (S.store[j.id] || 0) + 1; miss('store', 1); } if (j.k === 'hq') { S.hq.t++; news(`Head office moves to the ${hqTier().n.toLowerCase()}`); } return j; }
function jobsTick() { const d = S.jobs.filter(j => j.end <= now()); if (d.length) { S.jobs = S.jobs.filter(j => j.end > now()); d.forEach(jobDone); } return d; }
const bfMax = 12, bfCost = () => nw(U0(S.era) * 160 * Math.pow(.55, S.era - 2)) * Math.pow(2.1, S.bf), bfSec = () => Math.min(3600, 60 * Math.pow(1.6, S.bf));
// ---- money men
const loanSize = () => Math.max(U(S.era) * 14, income() * 90), stakeGet = () => income() * 200 + U(S.era) * 6, stakeBack = () => income() * 520 + U(S.era) * 20;
function newMarket() { const r = income() * 60 + U(S.era) * 1.5, D = [{t: 'Bag of gems', d: '3 gems, no questions asked', c: r * 1.4, r: 3}, {t: 'Borrowed notes', d: 'A stack of research points', c: r * 1.6, p: .7}, {t: 'Parts coupon', d: 'Parts cost 20% less for 5 minutes', c: r * 1.2, x: 1}, {t: 'Mystery box', d: 'It rattles. Could be worth a lot, or nothing', c: r, m: 1}, {t: 'Flyer kids', d: 'Your newest device gets extra hype', c: r * 1.3, h: .8}, {t: 'Old toolbox', d: '8 gems and a smell of oil', c: r * 3.4, r: 8}]; if (S.bf) D.push({t: 'Spare circuit board', d: 'One board, ready to use', c: r * .8, b: 1}); D.sort(() => Math.random() - .5); S.mk = {until: now() + 300e3, l: D.slice(0, 3)}; }
const regionCost = r => r.c, storeCost = k => (REGN[k].c * .25 + 2500) * Math.pow(2.6, S.store[k] || 0), storeSec = k => Math.min(7200, 30 * Math.pow(2.1, S.store[k] || 0));
const staffCost = k => { const t = STAFF.find(x => x.k === k); return t.c * Math.pow(t.g * .9, sf(k)); };

// ---- contracts, commissions, missions, trends
function newContract() { const ks = [...new Set(live().map(p => MOD[p.mid].k))], k = Math.random() < .65 || !ks.length ? 'phone' : ks[Math.random() * ks.length | 0], secs = 90 + Math.random() * 150, best = Math.max(30, ...live().filter(p => MOD[p.mid].k === k).map(p => p.score)), min = Math.round(clamp_(best * (.8 + Math.random() * .35), 25, 96)); const n = Math.max(5, Math.round(makePow() / PB[S.era] * secs * .3)); return {c: CLIENTS[Math.random() * CLIENTS.length | 0], k, n, min, pay: n * PB[S.era] * (k === 'phone' ? 1.5 : 1.7) * revMul() * (1 + .08 * sk('deal')), rare: 1 + (S.era >> 1), s: Math.round(secs * 2.6)}; }
function dealsTick() { const d = S.deals[0]; if (!d) return null; if (!d.end) d.end = now() + d.s * 1000; if (d.got >= d.n - .01) { S.deals.shift(); earn(d.pay); d.bolts = gainRare(d.rare); S.st.con++; S.brand = Math.min(100, S.brand + 1.5); miss('con', 1); news(`${d.c} gets its ${fmt(d.n)} devices on time`); return {ok: 1, d}; } if (now() > d.end) { S.deals.shift(); S.brand = Math.max(0, S.brand - 2); earn(d.pay * d.got / d.n * .5); return {ok: 0, d}; } return null; }
function newOrder() { const pool = MODELS.filter(m => hasModel(m.id) && m.e >= S.era - 1), id = (pool[Math.random() * pool.length | 0] || MOD.phone1).id, o = {id, q: [.6, .7, .8, .9][Math.random() * 4 | 0], who: ['A film star', 'A streamer', 'Your neighbor', 'A museum', 'A racing driver', 'An astronaut', 'A baker', 'A film crew', 'A surgeon', 'A very rich cat'][Math.random() * 10 | 0]}, r = Math.random(); if (r < .4) o.col = 1 + (Math.random() * (COLORS.length - 1) | 0); else if (r < .75) { const M = MOD[id], op = Object.keys(uses(M.k, M.e)).flatMap(k => [1, 2, 3].map(v => partId(k, M.e, v))).filter(hasPart); if (op.length) o.pt = op[Math.random() * op.length | 0]; } else o.pat = 1 + (Math.random() * (PATS.length - 1) | 0); o.rare = 1 + (o.q >= .9 ? 1 : 0) + (o.pt ? 1 : 0); return o; }
// somebody wants one made by hand, so they pay well over the shop price
const orderPay = o => basePrice(MOD[o.id]) * 1.5 * des() * (1 + .08 * sk('deal')) * (1 + fx('hand') / 100) * (1 + hqSum('hand') / 100) * (o.q >= .8 ? 1.4 : 1), orderRp = () => Math.round(RPU() * .5);
const MIS = [
 {k:'sell',t:n => `Sell ${fmt(n)} devices`,n:() => nice(Math.max(3, live().reduce((a, p) => a + Math.min(p.want || 0, 1e15), 0) * (100 + Math.random() * 120))),ok:() => live().length},{k:'earn',t:n => `Take in $${fmt(n)}`,n:() => nice(Math.max(60, income() * (120 + Math.random() * 120))),ok:() => live().length},{k:'hand',t:n => `Make ${n} device${n > 1 ? 's' : ''} yourself at the workbench`,n:() => 2 + (Math.random() * 4 | 0),ok:() => live().length},
 {k:'launch',t:n => `Launch ${n} new device${n > 1 ? 's' : ''}`,n:() => 1},{k:'score',t:n => `Launch something that scores ${n} or more`,n:() => Math.round(clamp_(Math.max(45, (S.st.best || 45) * (.85 + Math.random() * .2)), 40, 92)),max:1},{k:'node',t:n => `Finish ${n} research project${n > 1 ? 's' : ''}`,n:() => 1 + (Math.random() * 3 | 0)},
 {k:'line',t:n => `Upgrade factory lines ${n} time${n > 1 ? 's' : ''}`,n:() => 1 + (Math.random() * 3 | 0),ok:() => S.lines.length},{k:'fix',t:n => `Repair ${n} broken device${n > 1 ? 's' : ''}`,n:() => 1 + (Math.random() * 2 | 0)},{k:'q',t:n => `Build something at ${n}% quality`,n:() => [80, 85, 90, 95][Math.random() * 4 | 0],max:1},{k:'furn',t:n => `Add ${n} thing${n > 1 ? 's' : ''} to your HQ`,n:() => 1 + (Math.random() * 2 | 0)},{k:'con',t:() => 'Deliver a contract',n:() => 1,ok:() => has('contracts')}];
const MIS_ = Object.fromEntries(MIS.map(m => [m.k, m])), nice = n => { const p = Math.pow(10, Math.floor(Math.log10(n)) - 1); return Math.round(n / p) * p; };
function newMission() { const c = MIS.filter(m => (!m.ok || m.ok()) && !S.mis.some(x => x.k === m.k)), m = c[Math.random() * c.length | 0]; return {k: m.k, n: m.n(), have: 0}; }
function miss(k, v) { if (XPM[k]) addXp(XPM[k] * v); if (k === 'q') addXp(8 + v / 8); for (const m of S.mis) if (m.k === k) m.have = MIS_[k].max ? Math.max(m.have, v) : Math.min(m.n, m.have + v); }
function rollTrend() { const ks = [...new Set(live().map(p => MOD[p.mid].k).concat('phone'))], h = ks[Math.random() * ks.length | 0], r = ks.filter(k => k !== h); S.trend = {hot: h, cold: r.length > 1 ? r[Math.random() * r.length | 0] : null, until: now() + 240e3}; }
const legacyGain = () => S.era < 3 ? 0 : Math.floor((S.era - 2) * 4 + Math.max(0, Math.log10(S.life / 1e5 + 1)) * 1.8);
const officeCost = t => nw(U0(t + 1) * 2500), officeSec = t => [60, 300, 900, 1800, 3600, 5400, 7200][t], furnCost = (f, n) => nw(U0(f.e) * f.c * 2.2) * Math.pow(1.6, n);

function fmt(n) { if (n < 1000) return n < 10 && n % 1 ? n.toFixed(1) : '' + Math.floor(n); const u = ['', 'K', 'M', 'B', 'T', 'Qa', 'Qi', 'Sx', 'Sp', 'Oc', 'No', 'Dc'], i = Math.min(u.length - 1, Math.floor(Math.log10(n) / 3 + 1e-9)), v = n / Math.pow(1000, i); return (v < 10 ? v.toFixed(2) : v < 100 ? v.toFixed(1) : v >= 1e4 ? v.toExponential(1) : Math.floor(v)) + u[i]; }
const G_ = (l, d, f) => l.map(([n, t]) => ({t, d: d(n), f: () => f() >= n})), s_ = n => n > 1 ? 's' : '';
const ACH = [
 ...G_([[1, 'Open for business'], [5, 'Product line'], [15, 'Always launching'], [40, 'Launch machine']], n => `Launch ${n} device${s_(n)}`, () => S.st.l),
 ...G_([[100, 'First hundred'], [1e4, 'Ten thousand hands'], [1e6, 'A million pockets'], [1e8, 'Household name'], [1e9, 'One each, for everyone']], n => `Sell ${fmt(n)} devices`, () => S.st.sold),
 ...G_([[1, 'First light'], [10, 'Getting handy'], [30, 'Workshop regular'], [75, 'Master builder']], n => `Assemble ${n} device${s_(n)} by hand`, () => S.st.b), ...G_([[1, 'Flawless'], [10, 'Steady hands'], [40, 'Surgeon']], n => `Assemble ${n} at 95% or better`, () => S.st.f),
 ...G_([[1, 'Fixer'], [10, 'Repair cafe'], [40, 'Right to repair']], n => `Finish ${n} repair${s_(n)}`, () => S.st.r), ...G_([[1, 'Happy customer'], [10, 'Made to order'], [30, 'By appointment']], n => `Complete ${n} commission${s_(n)}`, () => S.st.o), ...G_([[1, 'Signed'], [10, 'Bulk business'], [40, 'Supplier to the world']], n => `Deliver ${n} contract${s_(n)}`, () => S.st.con),
 ...G_([[5, 'On a mission'], [25, 'Mission control'], [100, 'Mission complete']], n => `Finish ${n} missions`, () => S.st.mis), ...G_([[1e4, 'Pocket money'], [1e6, 'Serious money'], [1e9, 'Billionaire'], [1e12, 'Trillionaire'], [1e14, 'Too much money']], n => `Earn $${fmt(n)} in total`, () => S.tot),
 ...[2, 3, 4, 5, 6, 7, 8].map(e => ({t: 'Welcome to ' + ERAS[e].n, d: 'Reach the ' + ERAS[e].n + ' era', f: () => S.era >= e})), ...G_([[25, 'Foot in the door'], [50, 'Market leader'], [80, 'Everyone has one']], n => `Reach ${n}% of the phone market`, () => mySlice() * 100),
 ...G_([[10, 'Curious'], [60, 'Lab rat'], [150, 'Nobel material'], [300, 'Knows everything']], n => `Finish ${n} research projects`, () => Object.keys(S.res).length), ...G_([[10, 'Small shelf'], [30, 'Big shelf'], [70, 'Whole wing'], [MODELS.length, 'Every device ever']], n => `Collect ${n} different devices`, () => Object.keys(S.mus).length),
 ...G_([[70, 'Good reviews'], [85, 'Critics love it'], [95, 'Perfect design']], n => `Launch a device that scores ${n}`, () => S.st.best || 0), ...G_([[50, 'Known around town'], [80, 'Beloved brand']], n => `Reach ${n} brand`, () => S.brand), ...G_([[3, 'Going places'], [6, 'Worldwide'], [11, 'Interplanetary']], n => `Sell in ${n} regions`, () => Object.keys(S.reg).length),
 ...G_([[1, 'Hostile takeover'], [3, 'Big fish'], [6, 'Monopoly']], n => `Buy ${n} rival${s_(n)}`, () => RIVALS.filter(R => S.riv[R.k].own).length), ...G_([[5, 'Home office'], [20, 'Interior designer'], [50, 'Dream campus']], n => `Have ${n} things in your HQ`, () => S.hq.it.length), ...G_([[3, 'Growing up'], [5, 'Skyscraper'], [7, 'Out of this world']], n => 'Move to the ' + OFFICE[n].n.toLowerCase(), () => S.hq.t),
 ...G_([[1, 'Born again'], [5, 'Cat with five lives'], [15, 'Eternal founder']], n => `Rebirth ${n} time${s_(n)}`, () => S.st.p), ...G_([[6, 'On a roll'], [12, 'One big brain']], n => `Get ${n} ideas in a row in a brainstorm`, () => S.st.brain || 0), ...G_([[5, 'Fan club'], [10, 'World tour']], n => `Reach fan level ${n} with any device`, () => Math.max(0, ...Object.keys(S.km).map(fanLv))), {t: 'Standing ovation', d: 'Hold a perfect keynote', f: () => S.st.key >= 5},
 ...G_([[10, 'Callused hands'], [100, 'Human factory'], [1000, 'Who needs robots']], n => `Make ${n} devices at your workbench`, () => S.st.hand || 0), ...G_([[1, 'Out of the garage'], [4, 'Assembly hall'], [8, 'Industrial zone']], n => `Own ${n} factory line${s_(n)}`, () => S.lines.length), ...G_([[1, 'Homemade boards'], [6, 'Board baron']], n => `Reach board factory level ${n}`, () => S.bf), ...G_([[3, 'Impulse buys'], [25, 'Merch machine']], n => `Buy ${n} accessory levels`, () => Object.values(S.acc).reduce((a, b) => a + b, 0)), ...G_([[1, 'Going once'], [10, 'Auction star']], n => `Win ${n} auction${s_(n)}`, () => S.st.auc || 0)];
// ---- rebirth: start over with permanent bonuses
function rebirth() {
  const o = S, n = fresh(), g = legacyGain(); for (const k of ['perk', 'shows', 'mus', 'ach', 'claimed', 'set', 'tot', 'brandName', 'lk', 'xp', 'lv', 'sp', 'sk', 'tl', 'tro', 'ed', 'day', 'trips', 'rs', 'tut', 'tips']) n[k] = o[k]; n.leg = o.leg + g; for (const k of ['name', 'nb', 'nf', 'xp', 'good', 'best']) n.app[k] = o.app[k]; for (const k of ['name', 'good', 'best']) n.ai[k] = o.ai[k]; for (const k of ['fw', 'bio', 'tc', 'n']) n.yap[k] = o.yap[k]; n.st = {...o.st, p: o.st.p + 1, l: 0}; n.rare = 2 + Math.floor(o.rare * .25); n.born = o.born; n.best = Math.max(o.best || 0, o.era); S = n;
  S.era = 1 + pk('head'); S.cash = 30 * Math.pow(12, pk('seed')) + (S.era > 1 ? WE[S.era - 1] * .4 : 0); S.brand = 5 + 15 * pk('fame'); Tree.nodes.forEach(x => { if (x.e < S.era) S.res[x.id] = 1; }); if (S.era > 1) { S.lines = [1 + (S.era - 1) * 4]; S.ls = WE[S.era - 1] / PB[S.era]; } REGIONS.forEach(r => { if (r.e < S.era) S.reg[r.k] = 1; }); Tree.dirty(); rivalJoin(1); return g;
}
