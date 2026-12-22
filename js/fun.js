// Fan levels for every kind of device, the brainstorm game, and the show when a new era begins.
// ---- fan levels: every kind of device collects fans as you sell it. Each level needs four times as many sales and earns a bit more.
const FANN = ['Unknown', 'Noticed', 'Liked', 'Popular', 'Loved', 'Famous', 'Must-have', 'Iconic', 'Legendary', 'Historic', 'World-changing'], FANMAX = 16;
const fanNeed = l => 10 * Math.pow(4, l), fanLv = k => { const u = (S.km || {})[k] || 0; return u < 10 ? 0 : Math.min(FANMAX, 1 + Math.floor(Math.log(u / 10) / Math.log(4) + 1e-9)); }, fanName = l => FANN[Math.min(l, FANN.length - 1)];
const fanMul = p => 1 + .03 * fanLv(MOD[p.mid].k), FANUP = [];
function fanAdd(p, n) {
  const k = MOD[p.mid].k, a = fanLv(k); S.km[k] = (S.km[k] || 0) + n; const b = fanLv(k); if (b <= a) return;
  let g = 0; for (let l = a + 1; l <= b; l++) g += l % 5 ? 1 : 3; const rp = Math.max(1, Math.round(RPU() * .2 * (b - a))); S.rare += g; S.rp += rp;
  const o = FANUP.find(x => x.k === k); if (o) { o.l = b; o.g += g; o.rp += rp; } else FANUP.push({k, l: b, g, rp, id: p.mid});
}
const fanBar = p => { const k = MOD[p.mid].k, l = fanLv(k), u = S.km[k] || 0, lo = l ? fanNeed(l - 1) : 0, hi = fanNeed(l), top = l >= FANMAX; return `<div class="fan"><div><b>${DEV[k].n}: ${fanName(l)}</b><span>${l ? `Level ${l}, +${l * 3}% income` : 'No fans yet'}</span></div><i class="fb"><u style="width:${top ? 100 : clamp((u - lo) / (hi - lo) * 100, 2, 100)}%"></u></i><small>${top ? 'Highest level' : `${fmt(Math.max(1, Math.ceil(hi - u)))} more sold for the next level`}</small></div>`; };
// A card slides in at the top. It never needs a tap, only one shows at a time, and tapping it opens more
const NOTES = []; let noteAt = 0;
const slide = (pic, small, big, sub, act) => { if (NOTES.length < 4) NOTES.push({pic, small, big, sub, act}); };
function fanTick() {
  while (FANUP.length) { const f = FANUP.shift(); NOTES.unshift({fan: 1, pic: () => thumb(f.id), small: `Fan level ${f.l}. ${DEV[f.k].n} now earn +${f.l * 3}%`, big: `${DEV[f.k].n}: ${fanName(f.l)}`, sub: `+${f.g} gem${f.g > 1 ? 's' : ''}, +${fmt(f.rp)} RP`, act: 'goto:prod:sell'}); }
  if (!NOTES.length || now() < noteAt || UI.ui !== 'home' || !$('#modal').hidden) return; noteAt = now() + 9e3; const n = NOTES.shift(), e = $('#fanup');
  e.dataset.a = n.act; e.onclick = () => e.classList.remove('on'); e.innerHTML = `${n.pic()}<span><b>${n.big}</b><span>${n.small}</span>${n.sub ? `<small>${n.sub}</small>` : ''}</span>`; e.classList.remove('on'); void e.offsetWidth; e.classList.add('on'); UI.fill(); n.fan ? Snd.good(4) : Snd.tick(); buzz(20); clearTimeout(UI.ft_); UI.ft_ = setTimeout(() => e.classList.remove('on'), 5e3);
  if (n.fan && UI.tab === 'prod') UI.soft();
}

// ---- brainstorm: tap every idea when its ring closes. Good timing earns research points
const IDEAS = ['Rounder corners', 'Fewer screws', 'More screws', 'A louder click', 'Two of them', 'A smaller box', 'It folds?', 'Free stickers', 'A nicer beep', 'Hide the seam', 'Bigger numbers', 'It glows', 'A secret button', 'No button', 'Warmer white', 'Less beige', 'More beige', 'A lid', 'Softer edges', 'A tiny fan', 'Name it Kevin', 'Waterproof pocket', 'It hums', 'A longer cable', 'Magnets', 'Better glue', 'Cat mode', 'A second lid', 'Thinner', 'Slightly thicker'];
const Brain = {
  N: 12, wait: 24e4,
  start() {
    if (this.on) return; const c = Math.min(1, .8 + .03 * S.era), life = 1.05 / c, gap = .78 / c;
    UI.modal(`<div class="hero" style="margin:0"><h2>Brainstorm</h2><b id="brc"></b></div><div id="brs"><p>Tap each idea when the ring touches it</p></div>`);
    const box = $('#brs'), W = box.clientWidth, H = box.clientHeight, L = [], pool = IDEAS.slice().sort(() => Math.random() - .5), t0 = performance.now() + 1100; let made = 0, done = 0, sc = 0, run = 0, best = 0, perf = 0, lx = W / 2, ly = H / 2; this.on = 1;
    const word = (o, t, k) => { const b = document.createElement('b'); b.className = 'brw ' + k; b.textContent = t; b.style.left = clamp(o.x, 62, W - 62) + 'px'; b.style.top = o.y + 'px'; box.append(b); setTimeout(() => b.remove(), 800); };
    const close = (o, q) => { if (o.d) return; o.d = 1; done++; const off = Math.abs(q - o.hit); if (off < .1) { sc += 1; perf++; run++; word(o, o.n, 'p'); Snd.good(Math.min(8, run)); buzz(14); } else if (off < .26) { sc += .6; run++; word(o, q < o.hit ? 'A bit early' : 'A bit late', ''); Snd.snap(); } else { run = 0; word(o, 'Forgot it', 'm'); Snd.bad(); } best = Math.max(best, run); $('#brc').textContent = run > 1 ? run + ' in a row' : ''; o.e.classList.add(off < .26 ? 'hit' : 'mis'); setTimeout(() => o.e.remove(), 260); };
    const tap = e => { e.preventDefault(); const r = box.getBoundingClientRect(), x = e.clientX - r.left, y = e.clientY - r.top, q = (performance.now() - t0) / 1000, o = L.filter(o => !o.d && Math.hypot(o.x - x, o.y - y) < 48).sort((a, b) => a.hit - b.hit)[0]; if (o) close(o, q); }; box.addEventListener('pointerdown', tap);
    const go = p => {
      if (!this.on) return; if (!box.isConnected || $('#modal').hidden) { this.on = 0; return; } const q = (p - t0) / 1000;
      while (made < this.N && q > made * gap) { let x, y, g = 0; do { x = 44 + Math.random() * (W - 88); y = 44 + Math.random() * (H - 88); } while (++g < 40 && (Math.hypot(x - lx, y - ly) < 84 || L.some(o => !o.d && Math.hypot(x - o.x, y - o.y) < 92))); lx = x; ly = y; if (!made) { const t = box.querySelector('p'); if (t) t.remove(); } const e = document.createElement('div'); e.className = 'bri'; e.innerHTML = `<i></i><span><svg viewBox="0 0 24 24"><path d="M9 18h6M10 21h4M8 14.500a6 6 0 118 0c-.7.6-1 1.300-1 2H9c0-.7-.3-1.400-1-2z"/></svg></span>`; e.style.left = x + 'px'; e.style.top = y + 'px'; box.append(e); L.push({x, y, e, n: pool[made], at: made * gap, hit: made * gap + life}); made++; }
      L.forEach(o => { if (o.d) return; const f = clamp((q - o.at) / life, 0, 1.2); o.e.firstChild.style.transform = `scale(${1 + 1.7 * Math.max(0, 1 - f)})`; o.e.style.opacity = Math.min(1, f * 5); if (q > o.hit + .27) close(o, q); });
      if (done >= this.N) { this.on = 0; setTimeout(() => this.end(sc, perf, best), 600); return; } requestAnimationFrame(go);
    }; requestAnimationFrame(go);
  },
  end(sc, perf, best) {
    const f = sc / this.N, rp = Math.max(1, Math.round(RPU() * (.25 + 1.35 * f))), g = perf === this.N ? gainRare(3) : 0; S.rp += rp; S.bs = now() + this.wait; S.st.brain = Math.max(S.st.brain || 0, best); addXp(6); Save.local(); f > .5 ? Snd.good(5) : Snd.tick();
    UI.modal(`<h2>${f > .92 ? 'Pure genius' : f > .7 ? 'Great session' : f > .4 ? 'Some good ones' : 'It was a long day'}</h2><div class="big3"><div><b>${fmt(rp)}</b><small>RP earned</small></div><div><b>${perf}</b><small>perfect of ${this.N}</small></div><div><b>${best}</b><small>in a row</small></div></div>${g ? `<p class="ok">Every single one was perfect. +${g} gems</p>` : ''}<button class="btn go big" data-a="close">Write it all down</button><small>The team needs a break. Come back in ${dur(this.wait / 1000)}.</small>`); UI.nav(); if (UI.tab !== 'research') UI.soft();
  }
};
const brainOk = () => S.st.l > 0 && (S.bs || 0) < now();
const brainCard = () => S.st.l ? `<button class="brb" data-a="brain"><svg viewBox="0 0 24 24"><path d="M9 18h6M10 21h4M8 14.500a6 6 0 118 0c-.7.6-1 1.300-1 2H9c0-.7-.3-1.400-1-2z"/></svg><span><b>Brainstorm for RP</b><small data-t="${S.bs || 0}" data-z="A quick timing game">${brainOk() ? 'A quick timing game' : dur((S.bs - now()) / 1000)}</small></span></button>` : '';

// ---- a new era: the year rolls over, the light changes, and the new devices walk in
const Era = {
  html(e) {
    const E = ERAS[e], O = ERAS[e - 1], l = eraModels(e).filter((m, i, a) => a.findIndex(x => x.k === m.k) === i).slice(0, 4);
    return `<div class="erax" data-erax="${e}" style="--a:${O.mat};--b:${E.mat};--d:${E.deep}"><i class="ers"></i><small>The year is</small><b class="ery">${E.y}</b><h2>${E.n}</h2><div class="erl">${l.map((m, i) => `<div style="animation-delay:${2.1 + i * .16}s">${thumb(m.id)}<span>${m.k === 'earbuds' ? 'Earbuds' : DEV1[m.k]}</span></div>`).join('')}</div><ul><li>${eraModels(e).length} new looks to build</li><li>${E.chip} and ${E.cell.replace(/^./, c => c.toLowerCase())}</li><li>Buyers expect more, so older devices sell less</li></ul><button class="btn go big" data-a="tab:bench">Build something new</button><button class="btn big" data-a="tab:research">See the new research</button></div>`;
  },
  run(b) { // rolls the year like an old counter
    const e = +b.dataset.erax, y = b.querySelector('.ery'), a = +ERAS[e - 1].y, z = +ERAS[e].y; if (matchMedia('(prefers-reduced-motion:reduce)').matches) return; const t0 = performance.now(); let last = '', tk = 0;
    const go = t => { if (!y.isConnected) return; const f = clamp((t - t0 - 250) / 1500, 0, 1), k = 1 - Math.pow(1 - f, 3), v = f >= 1 ? ERAS[e].y : isNaN(z) ? String(a + Math.floor(k * 7000)) : String(Math.round(a + (z - a) * k)); if (v !== last) { y.textContent = last = v; if (t - tk > 60) { tk = t; Snd.tick(); } } if (f < 1) requestAnimationFrame(go); else { y.classList.add('in'); Snd.boot(e); Snd.good(5); buzz(40); } }; requestAnimationFrame(go);
  }
};
const FunA = {brain() { if (!S.st.l) return; if (!brainOk()) { Snd.bad(); return UI.toast(`The team needs a break. ${dur((S.bs - now()) / 1000)} left`); } Brain.start(); }};
