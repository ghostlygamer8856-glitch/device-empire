// Game state and all the maths. No DOM in here.
const MS = [10, 25, 50, 100, 150, 200, 250, 300, 400, 500];
const fresh = () => ({v: 1, t: Date.now(), cash: 0, rp: 0, rare: 0, era: 1, life: 0, tot: 0, bp: {phone1: 1}, m: {}, tech: {}, staff: {}, riv: 0, orders: [], repAt: 0, trend: null, boost: null, adAt: 0, evAt: Date.now() + 240e3, ach: {}, leg: 0, perk: {}, mus: {}, pt: {}, hq: {t: 0, it: [], fl: 0, wl: 0}, claimed: {}, st: {b: 0, f: 0, r: 0, o: 0, p: 0, u: 0}, set: {q: 1, snd: 1}});
let S = fresh();
const L = (o, k) => (o[k] || 0), tl = k => L(S.tech, k), sf = k => L(S.staff, k), pk = k => L(S.perk, k);
const val = m => 40 * m.v * Math.pow(11, m.e - 1);
const eraModels = e => MODELS.filter(m => m.e === e), eraSet = e => eraModels(e).every(m => S.mus[m.id]);
const now = () => Date.now();
function trendMul(k) { const t = S.trend; return t && t.until > now() ? (t.hot === k ? 2 : t.cold === k ? .7 : 1) : 1; }
const boostMul = () => S.boost && S.boost.until > now() ? S.boost.x : 1;
function global_() { let g = (1 + .02 * Object.keys(S.ach).length) * (1 + .15 * S.riv) * (1 + hqSum('inc') / 100) * (1 + .3 * S.hq.t) * (1 + .5 * pk('cash')); for (let e = 1; e <= 8; e++) if (eraSet(e)) g *= 1.15; return g; }
const hqTier = () => OFFICE[S.hq.t];
const hqSum = k => S.hq.it.reduce((a, i) => { const f = FURN_[i.k]; return a + (f.b === k ? f.v : 0); }, 0);
// ---- design maths: stats 0-10, score 0-100, cost and fair price as multiples of the base value
const partPow = (p, e) => Math.max(.4, p.p - 4.2 * (e - p.e));
const hasPart = id => { const p = part(id); return p.v === 0 ? p.e <= S.era : !!S.pt[id]; };
function judge(k, e, parts, q = .85) {
  const u = USES[k], P = Object.keys(u).map(c => part(parts[c])), pw = {}; P.forEach(p => pw[p.c] = partPow(p, e));
  const draws = P.filter(p => ['chip', 'gpu', 'disp', 'ram', 'cam'].includes(p.c)).map(p => p.d), hot = P.filter(p => p.c === 'chip' || p.c === 'gpu').map(p => p.d), av = a => a.reduce((x, y) => x + y, 0) / a.length;
  const st = {}; Object.keys(u).forEach(c => st[c] = pw[c]); st.batt = clamp_(4.5 + pw.batt - av(draws), 0, 10); if (u.cool) { st.cool = clamp_(4.5 + pw.cool - av(hot), 0, 10); if (st.cool < 4) { const t = .75 + st.cool * .06; st.chip *= t; if (st.gpu) st.gpu *= t; } } st.shell = pw.shell * .5 + q * 5;
  let W = 0, s = 0; for (const c in u) { W += u[c]; s += u[c] * st[c]; } const mk = {}; P.forEach(p => mk[p.v] = (mk[p.v] || 0) + 1); const set = Math.max(...Object.values(mk)) === P.length;
  const score = clamp_(s / W * 10 * (.72 + .28 * q) * (set ? 1.05 : 1) * 1.08, 1, 100), cost = P.reduce((a, p) => a + p.k * Math.pow(6, p.e - e), 0) * Math.pow(.93, tl('deal'));
  return {st, score, cost, fair: .45 + 1.55 * score / 100, set, hot: u.cool && st.cool < 4, thirsty: st.batt < 3.5};
}
const demand = x => 1.42 / (1 + Math.exp(4.2 * (x - 1.18)));
const meta = k => Math.pow(1.2, tl('price')) * (1 + .04 * sf('sale')) * global_() * trendMul(k);
const unit = (M, j, pr) => Math.max(0, (pr * j.fair * demand(pr) - j.cost)) * val(M);
const defParts = (k, e) => Object.fromEntries(Object.keys(USES[k]).map(c => { let b = partId(c, Math.min(e, S.era), 0), bp = -1; for (let v = 0; v < 4; v++) { const id = partId(c, e, v); if (hasPart(id) && part(id).p > bp && v !== 2) { bp = part(id).p; b = id; } } return [c, b]; }));
const mj = id => { const r = S.m[id], M = MOD[id]; return judge(M.k, M.e, r.parts, r.q); };
const price = id => { const M = MOD[id], r = S.m[id]; return (r ? unit(M, mj(id), r.pr) : val(M)) * meta(M.k); };
const adMul = r => r.ad && r.ad.until > now() ? r.ad.x : 1;
const adCost = (i, id) => ADS[i].c * (val(MOD[id]) * .5 + income() * .12);
const partRp = id => { const p = part(id); return Math.round(24 * Math.pow(11.5, p.e - 1) * MAKERS[p.v].r); }, partRare = id => { const p = part(id); return MAKERS[p.v].rare * p.e; };
const miles = lv => MS.filter(x => lv >= x).length;
const rate = id => { const lv = S.m[id].lv; return .1 * lv * Math.pow(1.7 + .1 * tl('tick'), miles(lv)) * Math.pow(1.25, tl('belt')) * (1 + .04 * sf('asm')) * (1 + hqSum('spd') / 100) * adMul(S.m[id]); };
const lineInc = id => S.m[id] ? price(id) * rate(id) : 0;
const income = () => Object.keys(S.m).reduce((a, id) => a + lineInc(id), 0) * boostMul();
function lineCost(id, n = 1) { const c = val(MOD[id]) * 10 * Math.pow(.94, tl('cheap')), a = 1.2; return c * Math.pow(a, S.m[id].lv) * (Math.pow(a, n) - 1) / (a - 1); }
function maxBuy(id) { let n = 0; while (n < 200 && lineCost(id, n + 1) <= S.cash) n++; return n; }
const rps = () => sf('res') * .16 * Math.pow(1.35, tl('lab')) * Math.pow(3, S.era - 1) * (1 + .5 * pk('rp')) * (1 + hqSum('rp') / 100);
const bpCost = m => m.id === 'phone1' ? 0 : Math.round(24 * Math.pow(11.5, m.e - 1) * (.8 + .35 * eraModels(m.e).indexOf(m)));
const eraNeed = e => ({n: 4, cash: 40 * Math.pow(11, e - 1) * 1.5e4 * Math.pow(5.5, e - 1), rp: Math.round(450 * Math.pow(12.5, e - 1))});
const eraBuilt = e => eraModels(e).filter(m => S.m[m.id]).length;
const eraReady = () => { const n = eraNeed(S.era); return S.era < 8 && eraBuilt(S.era) >= n.n && S.cash >= n.cash && S.rp >= n.rp; };
const techCost = k => { const t = TECH.find(x => x.k === k); return Math.round(t.c * Math.pow(t.g, tl(k))); };
const staffCost = k => { const t = STAFF.find(x => x.k === k); return t.c * Math.pow(t.g, sf(k)); };
const rivCost = () => 40 * Math.pow(30, S.riv) * 3e4;
const earn = c => { S.cash += c; S.life += c; S.tot += c; };
function gainRare(n) { n *= 1 + pk('rare'); S.rare += n; return n; }
const des = () => 1 + .06 * sf('des');
function handReward(id, q, first) { const M = MOD[id]; return {cash: (price(id) * 7 + income() * 25 * q) * Math.pow(1.5, tl('craft')) * des() * (1 + hqSum('hand') / 100), rp: Math.round((20 * Math.pow(6, M.e - 1) * (first ? 1 : .4) * (.5 + q * .5) + rps() * 20) * (1 + .5 * pk('rp')))}; }
function legacyGain() { return S.era < 4 ? 0 : Math.floor((S.era - 3) * 4 + Math.max(0, Math.log10(S.life / 1e7 + 1)) * 1.5); }
function newOrder() { const pool = Object.keys(S.bp).filter(id => MOD[id].e >= S.era - 1); const id = pool[Math.random() * pool.length | 0] || 'phone1', o = {id, q: [.6, .7, .8, .9][Math.random() * 4 | 0], who: ['A school', 'A streamer', 'Your neighbor', 'A museum', 'A racing team', 'A space agency', 'A bakery', 'A film crew', 'A hospital', 'A very rich cat'][Math.random() * 10 | 0]}; const r = Math.random(); if (r < .4) o.col = 1 + (Math.random() * (COLORS.length - 1) | 0); else if (r < .8) { const M = MOD[id], c = Object.keys(USES[M.k]), op = c.flatMap(k => [1, 2, 3].map(v => partId(k, M.e, v))).filter(hasPart); if (op.length) o.pt = op[Math.random() * op.length | 0]; } else o.pat = 1 + (Math.random() * (PATS.length - 1) | 0); o.rare = 1 + (o.q >= .9 ? 1 : 0) + (o.pt ? 1 : 0); return o; }
const orderPay = o => (price(o.id) * 25 + income() * 90) * des() * (o.q >= .8 ? 1.4 : 1), orderRp = o => Math.round(14 * Math.pow(6, MOD[o.id].e - 1) + rps() * 45);
function rollTrend() { const ks = [...new Set(Object.keys(S.bp).map(i => MOD[i].k))]; const h = ks[Math.random() * ks.length | 0], r = ks.filter(k => k !== h); S.trend = {hot: h, cold: r.length > 1 ? r[Math.random() * r.length | 0] : null, until: now() + 240e3}; }
const ACH = [
 ...[[1, 'First light'], [10, 'Getting handy'], [30, 'Workshop regular'], [75, 'Master builder'], [150, 'Living at the bench']].map(([n, t]) => ({t, d: `Build ${n} device${n > 1 ? 's' : ''} by hand`, f: () => S.st.b >= n})),
 ...[[1, 'Flawless'], [10, 'Steady hands'], [40, 'Surgeon']].map(([n, t]) => ({t, d: `Build ${n} device${n > 1 ? 's' : ''} at 95% or better`, f: () => S.st.f >= n})),
 ...[[1, 'Fixer'], [10, 'Repair cafe'], [40, 'Right to repair']].map(([n, t]) => ({t, d: `Finish ${n} repair${n > 1 ? 's' : ''}`, f: () => S.st.r >= n})),
 ...[[1, 'Happy customer'], [10, 'Five stars'], [40, 'By appointment']].map(([n, t]) => ({t, d: `Complete ${n} order${n > 1 ? 's' : ''}`, f: () => S.st.o >= n})),
 ...[[1e4, 'Pocket money'], [1e6, 'Millionaire'], [1e9, 'Billionaire'], [1e12, 'Trillionaire'], [1e15, 'Too much money']].map(([n, t]) => ({t, d: `Earn $${fmt(n)} in total`, f: () => S.tot >= n})),
 ...[2, 3, 4, 5, 6, 7, 8].map(e => ({t: 'Welcome to ' + ERAS[e].n, d: 'Reach era ' + e, f: () => S.era >= e})),
 ...[[10, 'Small shelf'], [25, 'Big shelf'], [50, 'Whole wing'], [MODELS.length, 'Every device ever']].map(([n, t]) => ({t, d: `Collect ${n} different devices`, f: () => Object.keys(S.mus).length >= n})),
 ...[[25, 'Humming along'], [100, 'Mass production'], [250, 'Megafactory']].map(([n, t]) => ({t, d: `Get one line to level ${n}`, f: () => Object.values(S.m).some(m => m.lv >= n)})),
 ...[[1, 'Hostile takeover'], [4, 'Big fish'], [8, 'Monopoly']].map(([n, t]) => ({t, d: `Buy ${n} rival${n > 1 ? 's' : ''}`, f: () => S.riv >= n})),
 ...[[10, 'Parts bin'], [60, 'Parts warehouse'], [150, 'Parts empire']].map(([n, t]) => ({t, d: `Research ${n} parts`, f: () => Object.keys(S.pt).length >= n})),
 ...[[70, 'Good reviews'], [85, 'Critics love it'], [95, 'Perfect design']].map(([n, t]) => ({t, d: `Launch a device that scores ${n}`, f: () => (S.st.best || 0) >= n})),
 ...[[5, 'Home office'], [20, 'Interior designer'], [50, 'Dream campus']].map(([n, t]) => ({t, d: `Place ${n} things in your HQ`, f: () => S.hq.it.length >= n})),
 ...[[1, 'New address'], [5, 'Skyscraper'], [7, 'Out of this world']].map(([n, t]) => ({t, d: 'Move to the ' + OFFICE[n].n.toLowerCase(), f: () => S.hq.t >= n})),
 {t: 'Fresh start', d: 'Sell your company', f: () => S.st.p >= 1}, {t: 'Serial founder', d: 'Sell 5 companies', f: () => S.st.p >= 5}];
function fmt(n) { if (n < 1000) return n < 10 && n % 1 ? n.toFixed(1) : '' + Math.floor(n); const u = ['', 'K', 'M', 'B', 'T', 'Qa', 'Qi', 'Sx', 'Sp', 'Oc', 'No', 'Dc']; const i = Math.min(u.length - 1, Math.floor(Math.log10(n) / 3 + 1e-9)), v = n / Math.pow(1000, i); return (v < 10 ? v.toFixed(2) : v < 100 ? v.toFixed(1) : v >= 1e4 ? v.toExponential(1) : Math.floor(v)) + u[i]; }
