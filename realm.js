// Conquest: the kingdom map between battles. Nineteen regions, four houses, one march a season.
// REALM holds the rules and knows nothing about the screen. Everything below it draws and listens.
const REGIONS = [
  { id: 'grey', n: 'Greyfell', x: 52, y: 52, map: 'tors', home: 'tor', fx: 'stone', g: 'Villagers gather stone 15% faster' },
  { id: 'gap', n: 'The Gap', x: 148, y: 44, dy: 10, map: 'tors', fx: 'towers', g: 'Towers and Halls shoot 25% harder' },
  { id: 'moss', n: 'Mossing', x: 244, y: 56, map: 'weald', fx: 'villager', g: 'Start each battle with 2 more villagers' },
  { id: 'harr', n: 'Harrowood', x: 346, y: 50, map: 'weald', home: 'bough', fx: 'wood', g: 'Villagers gather wood 15% faster' },
  { id: 'ltor', n: 'Low Tors', x: 58, y: 148, map: 'tors', with: 'tor', fx: 'build', g: 'Buildings cost 15% less' },
  { id: 'tin', n: 'Tinmoor', x: 158, y: 136, dy: 10, map: 'tors', fx: 'sword', g: 'Infantry gains 10% health and attack' },
  { id: 'bell', n: 'Bellwick', x: 250, y: 150, map: 'vale', fx: 'heal', g: 'Soldiers heal faster on your land' },
  { id: 'holl', n: 'Hollin', x: 342, y: 142, map: 'weald', with: 'bough', fx: 'archer', g: 'Archers gain 10% health and attack' },
  { id: 'stak', n: 'Stakeford', x: 70, y: 244, map: 'fords', res: [0, 200, 0, 0], g: 'Start each battle with 200 more wood' },
  { id: 'carr', n: 'Carrow', x: 202, y: 240, map: 'vale', tax: 30, crown: 1, g: 'Whoever holds it can be crowned' },
  { id: 'fair', n: 'Tallow Fair', x: 332, y: 238, map: 'vale', tax: 28, g: 'Pays more than twice the usual tax' },
  { id: 'drov', n: 'Drovers', x: 56, y: 340, map: 'vale', with: 'mare', fx: 'horse', g: 'Cavalry gains 10% health and attack' },
  { id: 'mill', n: 'Millbrook', x: 150, y: 334, map: 'fords', res: [200, 0, 0, 0], g: 'Start each battle with 200 more food' },
  { id: 'bone', n: 'Bone Road', x: 246, y: 344, map: 'fords', res: [0, 0, 150, 0], g: 'Start each battle with 150 more gold' },
  { id: 'ledg', n: 'Ledgerstone', x: 344, y: 336, map: 'tors', with: 'gild', fx: 'siege', g: 'Siege engines gain 10% health and attack' },
  { id: 'long', n: 'Long Grass', x: 56, y: 434, map: 'vale', home: 'mare', fx: 'food', g: 'Villagers gather food 15% faster' },
  { id: 'bram', n: 'Bramble', x: 152, y: 430, map: 'weald', fx: 'land', g: 'Your borders reach 15% farther' },
  { id: 'quay', n: 'Lode Quay', x: 250, y: 438, map: 'fords', fx: 'start', g: 'Start each battle with 150 more of everything' },
  { id: 'gild', n: 'Gildwater', x: 346, y: 430, map: 'fords', home: 'gild', fx: 'gold', g: 'Villagers gather gold 15% faster' }
];
const RG = Object.fromEntries(REGIONS.map(r => [r.id, r])), SEASONS = ['Spring', 'Summer', 'Autumn', 'Winter'];
// the shapes: each region takes the ground nearest to it, and the borders are then roughened
const LAND = (() => {
  const pts = REGIONS.map(r => [r.x, r.y]), r0 = rngOf(41), sea = []; for (let i = 0; i < 9; i++) sea.push([i * 50 + r0() * 20 - 10, -42 + r0() * 16], [i * 50 + r0() * 20 - 10, 522 - r0() * 16]); for (let i = 0; i < 9; i++) sea.push([-40 + r0() * 16, i * 58 + r0() * 20], [440 - r0() * 16, i * 58 + r0() * 20]); const all = [...pts, ...sea], adj = {}, path = {}, memo = {};
  const rough = (p, q, key) => { const a = [p, q].sort((u, v) => Math.round(u[0] - v[0]) || u[1] - v[1]), flip = a[0] !== p; let l = memo[key]; if (!l) { const r = rngOf(key * 7919 + 13); l = a; for (let k = 0; k < 3; k++) { const o = []; for (let i = 0; i < l.length - 1; i++) { const [u, v] = [l[i], l[i + 1]], d = Math.hypot(v[0] - u[0], v[1] - u[1]), j = (r() - .5) * .34; o.push(u, [(u[0] + v[0]) / 2 - (v[1] - u[1]) * j, (u[1] + v[1]) / 2 + (v[0] - u[0]) * j]); if (d < 6) o.pop(); } o.push(l[l.length - 1]); l = o; } memo[key] = l; } return flip ? l.slice().reverse() : l; };
  pts.forEach((p, i) => {
    let poly = [[-200, -200, -1], [600, -200, -1], [600, 700, -1], [-200, 700, -1]]; // each corner carries the neighbour across the side that starts there
    all.forEach((q, j) => { if (j === i) return; const mx = (p[0] + q[0]) / 2, my = (p[1] + q[1]) / 2, nx = q[0] - p[0], ny = q[1] - p[1], s = v => (v[0] - mx) * nx + (v[1] - my) * ny, out = []; poly.forEach((a, k) => { const b = poly[(k + 1) % poly.length], sa = s(a), sb = s(b), cut = () => { const t = sa / (sa - sb); return [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t]; }; if (sa <= 0) { out.push(a); if (sb > 0) out.push([...cut(), j]); } else if (sb <= 0) out.push([...cut(), a[2]]); }); poly = out; });
    const id = REGIONS[i].id; adj[id] = []; let d = ''; poly.forEach((a, k) => { const b = poly[(k + 1) % poly.length], j = a[2]; if (j >= 0 && j < pts.length && Math.hypot(a[0] - b[0], a[1] - b[1]) > 14) adj[id].push(REGIONS[j].id); const key = Math.min(i, j) * 1000 + Math.max(i, j); for (const v of rough(a, b, key).slice(0, -1)) d += `${d ? 'L' : 'M'}${v[0].toFixed(1)} ${v[1].toFixed(1)}`; }); path[id] = d + 'Z';
  });
  return { adj, path };
})();

const REALM = {
  GOAL: 11, WAVES: [1.8, 4.2, 6.6, 9], HOLD: 11,
  // what the map will sell you. from: regions you need before anyone will answer the call
  SHOP: [{ u: 'spear', n: 3, c: 30, from: 0 }, { u: 'sword', n: 3, c: 40, from: 0 }, { u: 'archer', n: 3, c: 45, from: 3 }, { u: 'knight', n: 2, c: 60, from: 6 }],
  fresh(house, diff, seed) {
    const R = { v: 1, house, diff, seed, season: 0, gold: 40, host: { spear: 3, sword: 2 }, own: {}, fort: {}, riv: {}, plan: [], queue: [], war: null, wars: 0, log: [], over: null, at: 0, won: 0 }; for (const r of REGIONS) { R.own[r.id] = r.home || r.with || null; R.fort[r.id] = r.home ? 1 : 0; } R.fort.carr = 2;
    for (const h of Object.keys(HOUSES)) if (h !== house) R.riv[h] = { host: 5 + tough(diff), truce: 0, dead: 0 }; this.plan(R); return R;
  },
  good: R => R && R.v === 1 && HOUSES[R.house] && R.own && R.riv && R.host && Array.isArray(R.plan) && Array.isArray(R.queue) ? R : null,
  rnd(R) { R.seed = R.seed + 0x6D2B79F5 | 0; return rngOf(R.seed)(); },
  lands: (R, h) => REGIONS.filter(r => R.own[r.id] === h).map(r => r.id),
  n(R, h) { return this.lands(R, h).length; },
  tax: id => RG[id].tax || (RG[id].home ? 18 : 12),
  income(R) { return this.lands(R, R.house).reduce((n, id) => n + this.tax(id), 0); },
  room(R) { return Math.min(16, 6 + this.n(R, R.house)); },
  size: h => Object.values(h).reduce((a, b) => a + b, 0),
  worth: h => Object.keys(h).reduce((n, t) => n + U[t].cost.reduce((a, b) => a + b, 0) / 65 * h[t], 0),
  // the more you hold, the later the age you start in
  age: n => n >= 10 ? 3 : n >= 5 ? 2 : 1,
  might(R) { return this.worth(R.host) + this.n(R, R.house) * .3; },
  defence(R, id) { const o = R.own[id], away = o && o !== R.house && R.plan.some(p => p.h === o && p.to !== id); return 3 + 2.5 * R.fort[id] + (o === R.house ? this.worth(R.host) : o ? (away ? .2 : .6) * R.riv[o].host : R.season * .12); },
  targets(R) { const s = new Set(); for (const id of this.lands(R, R.house)) for (const k of LAND.adj[id]) { const o = R.own[k]; if (o !== R.house && !(o && R.riv[o].truce)) s.add(k); } return s; },
  odds(a, d) { return clamp(a * a / (a * a + d * d), .05, .92); },
  lead(R) { let b = R.house, n = 0; for (const h of Object.keys(HOUSES)) { const k = this.n(R, h); if (k > n) { n = k; b = h; } } return b; },
  // every rival decides in the open where it will march when the season ends
  plan(R) {
    R.plan = []; const lead = this.lead(R); let onYou = 0; const cap = tough(R.diff) > 0 ? 2 : 1;
    for (const h of Object.keys(R.riv).sort(() => this.rnd(R) - .5)) {
      const q = R.riv[h]; if (q.dead) continue; let best = null, bs = .35;
      for (const from of this.lands(R, h)) for (const to of LAND.adj[from]) {
        const o = R.own[to]; if (o === h || (o === R.house && (q.truce || onYou >= cap))) continue; const d = this.defence(R, to) * (o === R.house ? .75 : 1); if (q.host < d * .85) continue;
        let s = Math.min(1.2, q.host / d * .5) + this.rnd(R) * .5; if (!o) s += .25; if (RG[to].crown) s += .45; if (o === lead && this.n(R, o) > 4) s += .2 + tough(R.diff) * .15; if (o === R.house) s += tough(R.diff) * .18 + (this.n(R, o) >= 8 ? .5 : 0); if (RG[to].home === h) s += .5; if (R.plan.some(p => p.to === to)) s -= .3; if (s > bs) { bs = s; best = { h, from, to }; }
      }
      if (best) { R.plan.push(best); if (R.own[best.to] === R.house) onYou++; }
    }
  },
  say(R, t) { R.log.push(t); }, nm: h => HOUSES_TEXT[h].name.replace('House ', ''),
  take(R, id, h) { const was = R.own[id]; R.own[id] = h; R.fort[id] = Math.max(0, R.fort[id] - 1); if (was && was !== R.house && !this.n(R, was)) { R.riv[was].dead = 1; R.riv[was].host = 0; this.say(R, `${HOUSES_TEXT[was].name} has lost its last region and is finished.`); } },
  // ---------- your move ----------
  march(R, to) { const joined = R.plan.filter(p => p.to === to).map(p => p.h), o = R.own[to]; R.log = []; R.war = { id: ++R.wars, k: 'attack', to, owner: o, foes: [...(o ? [] : ['free']), ...(o ? [o] : []), ...joined.filter(h => h !== o)] }; return R.war; },
  buy(R, i) { const s = this.SHOP[i]; if (R.gold < s.c) return 'Not enough marks'; if (this.size(R.host) + s.n > this.room(R)) return 'No room in the host'; if (this.n(R, R.house) < s.from) return `Needs ${s.from} regions`; R.gold -= s.c; R.host[s.u] = (R.host[s.u] || 0) + s.n; return ''; },
  fortCost: (R, id) => [50, 90][R.fort[id]],
  fortify(R, id) { const c = this.fortCost(R, id); if (!c || R.gold < c || R.own[id] !== R.house) return false; R.gold -= c; R.fort[id]++; return true; },
  truceCost(R, h) { return 30 + this.n(R, h) * 8; },
  truceBad(R, h) { if (this.n(R, R.house) >= 8) return 'You are too close to the crown. Nobody will deal'; if (Object.values(R.riv).some(q => q.truce)) return 'One truce at a time'; return R.gold < this.truceCost(R, h) ? 'Not enough marks' : ''; },
  truce(R, h) { if (this.truceBad(R, h)) return false; R.gold -= this.truceCost(R, h); R.riv[h].truce = 4; R.plan = R.plan.filter(p => !(p.h === h && R.own[p.to] === R.house)); return true; },
  // ---------- how a battle ends ----------
  // left: what is still standing of the host, or null when captains fought and the losses are to be rolled
  settle(R, won, left) {
    const w = R.war, n = RG[w.to].n, rolled = k => { const o = {}; for (const t in R.host) { let c = 0; for (let i = 0; i < R.host[t]; i++) if (this.rnd(R) > k) c++; if (c) o[t] = c; } return o; }; R.host = left ? this.trim(R, left, w.k === 'attack' && won ? 1 : 0) : rolled(won ? .3 : .65); R.war = null; R.plan = R.plan.filter(p => p.to !== w.to);
    for (const h of w.foes) if (R.riv[h]) R.riv[h].host *= won ? .45 : .8;
    if (w.k === 'attack') { if (won) { R.won++; this.take(R, w.to, R.house); R.gold += 20; this.say(R, `You took ${n}, and 20 marks with it.`); } else { const j = w.foes.filter(h => h !== 'free' && h !== w.owner); this.say(R, `Your march on ${n} failed.`); if (j.length && (!w.owner || this.rnd(R) < .5)) { this.take(R, w.to, j[0]); this.say(R, `${this.nm(j[0])} took ${n} instead.`); } } this.end(R); }
    else { if (won) this.say(R, `You held ${n}.`); else { this.take(R, w.to, w.foes[0]); this.say(R, `${this.nm(w.foes[0])} took ${n} from you.`); } this.next(R); }
  },
  trim(R, h, more) { const room = Math.min(16, this.room(R) + more), l = []; for (const t in h) for (let i = 0; i < h[t]; i++) l.push(t); l.sort((a, b) => this.worth({ [b]: 1 }) - this.worth({ [a]: 1 })); const o = {}; for (const t of l.slice(0, room)) o[t] = (o[t] || 0) + 1; return o; },
  // ---------- the season turns ----------
  end(R) {
    const at = {}; for (const p of R.plan) {
      const o = R.own[p.to], q = R.riv[p.h]; if (q.dead || o === p.h || R.own[p.from] !== p.h) continue; if (o === R.house) { if (!q.truce) (at[p.to] = at[p.to] || []).push(p.h); continue; }
      const d = this.defence(R, p.to) * (.75 + this.rnd(R) * .5), a = q.host * (.8 + this.rnd(R) * .5), n = RG[p.to].n; if (a > d) { q.host *= .72; if (o) R.riv[o].host *= .75; this.take(R, p.to, p.h); this.say(R, `${this.nm(p.h)} took ${n}${o ? ` from ${this.nm(o)}` : ''}.`); } else { q.host *= .55; this.say(R, `${this.nm(p.h)} failed to take ${n}.`); }
    }
    R.plan = []; R.queue = Object.keys(at).map(to => ({ k: 'defend', to, owner: R.house, foes: at[to] })); this.next(R);
  },
  next(R) {
    if (this.check(R)) return; const w = R.queue.shift(); if (w) { R.war = { id: ++R.wars, ...w }; return; }
    R.season++; R.gold += this.income(R); R.host = this.trim(R, R.host, 0); for (const h in R.riv) { const q = R.riv[h], n = this.n(R, h); if (q.truce) q.truce--; if (!q.dead) q.host = Math.min([20, 26, 34, 16][R.diff], 9 + n * 2.2, q.host + (1.3 + n * .5) * [.9, 1.1, 1.35, .75][R.diff]); } if (!this.size(R.host)) { R.host = { spear: 3 }; this.say(R, 'Three stragglers made it home. They are your host now.'); } this.plan(R);
  },
  check(R) { const me = this.n(R, R.house); if (!me) R.over = { won: 0, by: null }; else if (me >= this.GOAL && R.own.carr === R.house || Object.values(R.riv).every(q => q.dead)) R.over = { won: 1 }; else for (const h in R.riv) if (R.own.carr === h && this.n(R, h) >= this.GOAL) R.over = { won: 0, by: h }; if (R.over) { R.queue = []; R.plan = []; } return !!R.over; },
  captains(R) { const w = R.war, me = this.might(R) * .8, foe = w.foes.reduce((n, h) => n + (h === 'free' || h === w.owner ? 0 : R.riv[h].host * .9), 0); return w.k === 'attack' ? this.odds(me, this.defence(R, w.to) + foe) : this.odds(this.defence(R, w.to) * .85, foe); },
  // ---------- turning a war into a battle ----------
  column(w, age, n0 = 18) { const mix = age > 2 ? ['sword', 'archer', 'knight', 'spear'] : age > 1 ? ['spear', 'archer', 'sword', 'skirm'] : ['spear', 'sword'], u = {}; for (let i = 0; w > .4 && i < n0; i++) { const t = mix[i % mix.length]; u[t] = (u[t] || 0) + 1; w -= this.worth({ [t]: 1 }); } return u; },
  gifts(R, h) { const l = this.lands(R, h).map(id => RG[id]), res = [250, 200, 100, 100]; for (const r of l) if (r.res) r.res.forEach((v, i) => { res[i] += v; }); return { fx: l.filter(r => r.fx).map(r => r.fx), res }; },
  battle(R) {
    const w = R.war, r = RG[w.to], mine = this.n(R, R.house), def = w.k === 'defend', age = this.age(mine), g = this.gifts(R, R.house), base = ['hall', 'village', 'fort'], kind = { tors: 'tor', weald: 'bough', fords: 'gild', vale: 'mare' }[r.map];
    const you = { house: R.house, team: 0, human: 1, name: HOUSES_TEXT[R.house].name, age, fx: g.fx, res: def ? g.res.map(v => v + 100) : g.res, base: def ? base[R.fort[w.to]] : 'hall', units: { villager: 5 + (age - 1) * 4 + (def ? 3 : 0), scout: 1, ...R.host } };
    const foes = w.foes.map((h, i) => {
      if (def) return { house: h, team: 1, name: HOUSES_TEXT[h].name, age: this.age(this.n(R, h)), fx: this.gifts(R, h).fx, base: 'none' };
      if (h === 'free') { const a = r.crown ? 2 : Math.min(2, age); return { house: kind, team: i + 1, name: `${r.n} militia`, lord: 'free', col: '#aab0bd', age: a, maxAge: r.crown ? 3 : 2, strength: .8 + tough(R.diff) * .1, style: 'hold', base: base[R.fort[w.to]], units: { villager: 6 + (a - 1) * 4, ...this.column(this.defence(R, w.to), a) } }; }
      const n = this.n(R, h), a = this.age(n), q = this.gifts(R, h), own = h === w.owner; return { house: h, team: i + 1, name: HOUSES_TEXT[h].name, age: a, fx: q.fx, res: q.res, strength: clamp(.9 + n * .025, .9, 1.15), style: RIVAL_LORDS[h].style, base: own ? base[Math.max(a > 1 ? 1 : 0, R.fort[w.to])] : 'hall', units: { villager: 5 + (a - 1) * 5, scout: 1, ...this.column(own ? this.defence(R, w.to) : R.riv[h].host * .8, a) } };
    });
    return { skirmish: !def, size: def ? 60 : [0, 60, 72, 80][foes.length], seed: R.seed ^ w.id * 99991, map: r.map, diff: R.diff, relics: def ? 0 : 2 + foes.length, wonders: false, players: [you, ...foes], realm: { id: w.id, k: w.k, to: w.to, n: r.n, sent: 0, foes: def ? w.foes.map(h => ({ w: R.riv[h].host, age: this.age(this.n(R, h)) })) : [] } };
  },
  // a host needs roofs, or nobody can be trained until the houses are up
  settleIn(s) { const p = s.P[s.me]; for (const q of s.P) if (q.lord === 'free') q.dif = s.diff === 3 ? 3 : Math.max(0, s.diff - 1); // farmers, not a rival house
     for (let i = 0; i < 4 && p.cap < p.pop + 6; i++) { const c = s.nearSpot(p.i, 'house', p.home[0], p.home[1], 5, 14, true); if (!c) break; s.addB(p.i, 'house', c[0], c[1], 1); s.link(); s.popAll(); } s.claimAll(); s.look(); return s; },
  // once a game second. Rivals give up with their last Hall; a defence is a clock and four assaults
  second(s) {
    const q = s.o.realm; if (s.over) return null; if (q.k === 'attack') { for (const p of s.P) if (p.i !== s.me && p.alive && p.lost > 3) s.fall(p); return null; }
    if (s.P[s.me].lost > 20) { s.win(-1, 'fall'); return null; } const min = s.t / 60, last = q.sent >= this.WAVES.length; if (min >= this.HOLD || (last && !s.units.some(u => u.w && u.hp > 0))) { s.win(0, 'goals'); return null; }
    if (!last && min >= this.WAVES[q.sent]) { const k = q.sent++; q.foes.forEach((f, i) => { const un = this.column(Math.max(2, f.w * (.55 + k * .5) * [1.5, 2.7, 3.1, 1.1][s.diff] / Math.sqrt(q.foes.length)), f.age, 45); if (f.age > 2 && k > 1) un.ram = k - 1; s.wave(i + 1, un, s.me); }); return k + 1; } return null;
  },
  left(s) { const o = {}; for (const u of s.units) if (u.o === s.me && u.hp > 0 && isMil(u.t) && u.t !== 'scout' && u.t !== 'lord' && U[u.t].cls[0] !== 'siege') o[u.t] = (o[u.t] || 0) + 1; return o; }
};


// ---------- the map on screen ----------
const RKEY = 'conquest-realm-1'; let Rm = null, rpick = null, rnew = { house: 'tor', diff: 0 };
const saveRealm = () => { if (!Rm) return; Rm.at = Date.now(); const t = JSON.stringify(Rm); LS.set(RKEY, t); Vault.write(RKEY, t); };
const loadRealm = () => { Rm = REALM.good(parse(LS.get(RKEY))); Vault.read(RKEY).then(t => { const r = t && REALM.good(parse(t)); if (r && (!Rm || r.at > Rm.at) && G.mode === 'title' && $('sheet').hidden) { Rm = r; drawTitle(); } }).catch(() => { }); };
const realmWord = () => !Rm || Rm.over ? 'Take the kingdom region by region' : `${SEASONS[Rm.season % 4]}, year ${(Rm.season / 4 | 0) + 1}. ${REALM.n(Rm, Rm.house)} of ${REGIONS.length} regions`;
const lordFace = h => h === 'mare' ? 'dagny' : h === 'bough' ? 'sefa' : h === 'tor' ? 'garrick' : 'osric';
// is the battle in the save slot the one this war is waiting for?
const warSaved = () => { const b = Rm && Rm.war && unlazy(); return !!b && String(typeof b.s === 'string' ? b.s : JSON.stringify(b.s)).includes(`"realm":{"id":${Rm.war.id},"k":"${Rm.war.k}","to":"${Rm.war.to}","n":"${RG[Rm.war.to].n}","at":${Rm.born || 0},`); };
const hostText = h => { const l = Object.keys(h).filter(t => h[t]).map(t => `${h[t]} ${h[t] > 1 ? many(t) : U[t].n.toLowerCase()}`); return l.length ? l.join(', ') : 'nobody'; };
const many = t => ({ spear: 'spearmen', sword: 'swordsmen', skirm: 'skirmishers' }[t] || U[t].n.toLowerCase() + 's');

function openRealm() { if (!Rm || Rm.over) return newRealm(); rpick = Rm.war ? Rm.war.to : rpick && RG[rpick] ? rpick : null; realmSheet(); }
function newRealm() {
  const draw = () => `<p class="lede">Four houses, nineteen regions and one empty throne. Hold Carrow and ten more regions and the crown is yours. Your rivals want it too, and will take it if you let them.</p><h3 class="h">Your house</h3><div class="grid">${Object.keys(HOUSES).map(h => `<button class="pick ${rnew.house === h ? 'on' : ''}" data-h="${h}"><span class="sw" style="background:${HOUSES[h].c}"></span><b>${HOUSES_TEXT[h].name}</b><small>Starts in ${REGIONS.find(r => r.home === h).n}</small><ul>${HOUSES[h].perk.map(p => `<li>${p}</li>`).join('')}</ul></button>`).join('')}</div><h3 class="h">Difficulty</h3><div class="grid">${LEVELS.map(i => [DIFF[i], i]).map(([d, i]) => `<button class="pick ${rnew.diff === i ? 'on' : ''}" data-d="${i}"><b>${d.n}</b><span class="tag">${d.tag}</span></button>`).join('')}</div><h3 class="h">How it works</h3><p class="lede">March on one region each season. Lead the battle yourself, or send your captains and take your chances. Soldiers who live march with you next time, and every region you hold makes the next battle easier. Defeats stand.</p>`;
  sheet('Conquest', draw(), 'Raise the banner', (k, b) => { if (k === 'pick') { if (b.dataset.h) rnew.house = b.dataset.h; if (b.dataset.d) rnew.diff = +b.dataset.d; const e = $('sheet').querySelector('.in'), y = e.scrollTop; e.innerHTML = draw(); e.scrollTop = y; } if (k === 'go') { Rm = REALM.fresh(rnew.house, rnew.diff, Math.random() * 1e9 | 0); Rm.born = Date.now(); rpick = null; saveRealm(); realmSheet(); } }, 'Back');
}
// small ink drawings that say what the ground is like
const GLYPH = { tors: '<path d="M-15 6L-6-7l5 7 5-10L15 6M4-10l-2 6 4 1"/>', weald: '<path d="M-10 6v-3M0 7V3M10 6v-3M-14 3q4-14 8 0zM-4.500 3Q0-14 4.500 3zM6 3q4-14 8 0z"/>', fords: '<path d="M-15-4q4-5 8 0t8 0 8 0 6-1M-13 3q4-5 8 0t8 0 8 0"/>', vale: '<path d="M-13 5q1-7-3-9M-11 5q0-8 3-10M-1 5q1-7-3-9M1 5q0-8 3-10M11 5q1-7-3-9M13 5q0-8 3-10"/>' };
function realmMap() {
  const R = Rm, can = R.war || R.over ? new Set() : REALM.targets(R), col = id => R.own[id] ? HOUSES[R.own[id]].c : '#d8c79d', arrow = p => {
    const a = RG[p.from], b = RG[p.to], dx = b.x - a.x, dy = b.y - a.y, d = Math.hypot(dx, dy), ux = dx / d, uy = dy / d, x0 = a.x + ux * 24, y0 = a.y + uy * 24, x1 = b.x - ux * 22, y1 = b.y - uy * 22, mx = (x0 + x1) / 2 - uy * 13, my = (y0 + y1) / 2 + ux * 13, tx = x1 - mx, ty = y1 - my, t = Math.hypot(tx, ty), vx = tx / t, vy = ty / t, c = HOUSES[p.h].c, line = `M${x0} ${y0}Q${mx} ${my} ${x1 - vx * 8} ${y1 - vy * 8}`, head = `M${x1 + vx * 3} ${y1 + vy * 3}L${x1 - vx * 11 - vy * 9} ${y1 - vy * 11 + vx * 9}L${x1 - vx * 11 + vy * 9} ${y1 - vy * 11 - vx * 9}Z`;
    return `<g class="arrow"><path d="${line}" stroke="#131d49" stroke-width="10"/><path d="${head}" fill="${c}" stroke="#131d49" stroke-width="5" stroke-linejoin="round" paint-order="stroke"/><path d="${line}" stroke="${c}" stroke-width="5.500"/></g>`; };
  return `<svg id="rmap" viewBox="2 -4 396 488" role="group" aria-label="Map of the kingdom"><g fill="none" stroke="#3a4fa8" stroke-width="9" stroke-linejoin="round">${REGIONS.map(r => `<path d="${LAND.path[r.id]}"/>`).join('')}</g>${REGIONS.map(r => `<path class="rg${can.has(r.id) ? ' can' : ''}" data-r="${r.id}" d="${LAND.path[r.id]}" fill="${col(r.id)}" tabindex="0" role="button" aria-label="${r.n}, ${R.own[r.id] ? HOUSES_TEXT[R.own[r.id]].name : 'free'}"/>`).join('')}${rpick ? `<path class="pickd" d="${LAND.path[rpick]}"/>` : ''}<g pointer-events="none">${REGIONS.map(r => `<g transform="translate(${r.x} ${r.y + (r.dy || 0)})"><g class="glyph" transform="translate(0 -17)">${GLYPH[r.map]}</g>${r.crown ? '<path d="M-13-9l-3-14 8 6 8-10 8 10 8-6-3 14z" fill="#f0bb3c" stroke="#131d49" stroke-width="2.500" stroke-linejoin="round" transform="translate(0 -3)"/>' : ''}${Array.from({ length: R.fort[r.id] }, (_, i) => `<path d="M-5 5v-10h3v2h1.300v-2h1.400v2H2v-2h3V5z" transform="translate(${(i - (R.fort[r.id] - 1) / 2) * 14} 20)" fill="#fbf0d6" stroke="#131d49" stroke-width="1.600"/>`).join('')}</g>`).join('')}${R.plan.map(arrow).join('')}${REGIONS.map(r => `<text x="${r.x}" y="${r.y + 9 + (r.dy || 0)}">${r.n}</text>`).join('')}</g></svg>`;
}
const pct = p => `${Math.round(p * 20) * 5}%`;
function realmInfo() {
  const R = Rm, H = HOUSES_TEXT, btn = (a, t, s, o = {}) => `<button data-a="${a}" class="${o.main ? 'main' : ''}" ${o.off ? 'disabled' : ''}>${t}${s ? `<small>${s}</small>` : ''}</button>`;
  if (R.war) {
    const w = R.war, r = RG[w.to], on = warSaved(), who = w.foes.map(h => h === 'free' ? 'the local militia' : H[h].name), list = who.length > 1 ? who.slice(0, -1).join(', ') + ' and ' + who[who.length - 1] : who[0];
    return `<h3>${w.k === 'attack' ? 'Battle for' : 'Defend'} ${r.n}</h3><p>${w.k === 'attack' ? `You face ${list}.${w.foes.length > 1 ? ' They will fight each other too.' : ''}` : `${list[0].toUpperCase() + list.slice(1)} ${w.foes.length > 1 ? 'are' : 'is'} at the border. Hold for ${REALM.HOLD} minutes, or break all four assaults.`} Your host: ${hostText(R.host)}.</p><div class="act">${on ? btn('back', 'Return to the battle', '', { main: 1 }) : btn('lead', 'Lead the battle', 'Your skill decides it', { main: 1 })}${on ? '' : btn('send', 'Send your captains', `About ${pct(REALM.captains(R))} to win`)}${on ? '' : w.k === 'attack' ? btn('call', 'Call it off', 'The season is not spent') : btn('yield', `Give up ${r.n}`, 'Your host is spared')}</div>`;
  }
  const s = REALM.SHOP, room = REALM.room(R) - REALM.size(R.host);
  if (!rpick) return `<h3>${R.log.length ? 'This season' : R.season ? 'A quiet season' : 'The kingdom is open'}</h3>${R.log.length ? `<ul class="news">${R.log.map(t => `<li>${esc(t)}</li>`).join('')}</ul>` : `<p>Tap a region next to yours to march on it. Arrows show where your rivals march when the season ends.</p>`}${R.warn ? `<p class="bad">${esc(R.warn)}</p>` : ''}<h3>Your host</h3><p>${(t => t[0].toUpperCase() + t.slice(1))(hostText(R.host))}. ${room > 0 ? `Your land can feed ${room} more.` : 'Your land can feed no more.'}</p><div class="act shop">${s.map((q, i) => btn('buy' + i, `${q.n} ${many(q.u)}`, REALM.n(R, R.house) < q.from ? `Needs ${q.from} regions` : `${q.c} marks`, { off: REALM.n(R, R.house) < q.from || R.gold < q.c || room < q.n })).join('')}</div><div class="act">${btn('quit', 'Abandon this conquest')}</div>`;
  const r = RG[rpick], o = R.own[rpick], can = REALM.targets(R).has(rpick), comers = R.plan.filter(p => p.to === rpick), away = o && o !== R.house && R.plan.find(p => p.h === o), fc = REALM.fortCost(R, rpick), d = REALM.defence(R, rpick), walls = ['No walls', 'Walled village', 'Fortress'][R.fort[rpick]]; let t = `<h3>${r.n}</h3><p><b style="color:${o ? HOUSES[o].c : '#d8c79d'}">${o ? o === R.house ? 'Yours' : H[o].name : 'Free land'}</b>. ${MAPS[r.map].n}. ${walls}. Tax ${REALM.tax(rpick)} marks.</p><p class="gift">${r.g}.</p>`;
  if (comers.length) t += `<p class="bad">${comers.map(p => H[p.h].name).join(' and ')} will march here when the season ends.</p>`; let a = '';
  if (o === R.house) a = fc ? btn('fort', R.fort[rpick] ? 'Build a fortress' : 'Build walls', `${fc} marks. Stronger defence, better start`, { off: R.gold < fc }) : '';
  else { if (can) a += btn('march', `March on ${r.n}`, `${d < 6 ? 'Lightly' : d < 11 ? 'Well' : 'Heavily'} defended${away ? '. Their host is away' : ''}`, { main: 1 }); else if (!(o && R.riv[o].truce)) t += '<p>Too far to reach. You can only march on a neighbour.</p>'; if (o) { const q = R.riv[o]; if (q.truce) t += `<p>Truce for ${q.truce} more season${q.truce > 1 ? 's' : ''}.</p>`; else { const bad = REALM.truceBad(R, o); a += btn('truce', `Buy a truce with ${H[o].name}`, bad || `${REALM.truceCost(R, o)} marks, four seasons`, { off: !!bad }); } } }
  return t + `<div class="act">${a}</div>`;
}
function realmSheet() {
  const R = Rm; { const top = Object.keys(R.riv).find(h => R.own.carr === h && REALM.n(R, h) >= REALM.GOAL - 3); R.warn = top ? `${HOUSES_TEXT[top].name} holds Carrow and ${REALM.n(R, top) - 1} more regions. At ten more they are crowned.` : ''; }
  sheet('Conquest', `<div class="realm"><div>${realmMap()}</div><div id="rinfo">${realmInfo()}</div></div>`, R.war ? '' : 'End the season', (k, b) => { if (k === 'x') return; if (k === 'go') { R.log = []; REALM.end(R); rpick = R.war ? R.war.to : null; return realmOn(); } realmAct(b.dataset.a); }, 'Back');
  const s = $('sheet'), me = REALM.n(R, R.house), hd = s.querySelector('header'), bar = document.createElement('div'); bar.id = 'rbar'; bar.innerHTML = `<span>${SEASONS[R.season % 4]}, year ${(R.season / 4 | 0) + 1}</span><span>${IC.gold}${R.gold}<small>+${REALM.income(R)}</small></span><span>${IC.army}${REALM.size(R.host)}/${REALM.room(R)}</span><span>${IC.flag}${me}/${REALM.GOAL}</span>`; hd.after(bar);
  const tap = e => { const p = e.target.closest('[data-r]'); if (R.war) return; const was = rpick; rpick = p ? (p.dataset.r === rpick ? null : p.dataset.r) : null; if (was === rpick) return; Snd.start(); Snd.play('tap'); realmDraw(); }; const m = s.querySelector('.realm > div'); m.onclick = tap; m.onkeydown = e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); tap(e); } };
}
const realmDraw = () => { const e = $('sheet').querySelector('.in'), y = e ? e.scrollTop : 0; realmSheet(); $('sheet').querySelector('.in').scrollTop = y; };
// after anything that moves the story on: save, then show the map or the ending
function realmOn() { saveRealm(); if (!Rm.over) return realmSheet(); closeSheet(); drawTitle(); const o = Rm.over, n = Rm.wars, t = `${Math.floor((Rm.season) / 4) + 1} year${Rm.season > 3 ? 's' : ''}, ${n} battle${n === 1 ? '' : 's'}.`; Snd.play(o.won ? 'age' : 'lose'); card({ h: o.won ? 'Crowned at Carrow' : o.by ? `${HOUSES_TEXT[o.by].name} takes the crown` : 'Your house has fallen', html: o.by ? `<div class="who">${face(lordFace(o.by))}<p style="color:#1b2450;font-size:17px">${esc(RIVAL_LORDS[o.by].taunts.win[0])}</p></div>` : '', t: o.won ? `The bells ring, the crown fits badly, and nobody dares mention it. The kingdom is yours. ${t}` : o.by ? `Carrow and ten regions were enough. You were in the building, near the back. ${t}` : `Not one region left to stand on. ${t}`, ch: [{ t: 'Start a new conquest', main: 1, f: newRealm }, { t: 'Main menu' }] }); }
function realmAct(a) {
  const R = Rm; if (!a) return; if (a.startsWith('buy')) { const why = REALM.buy(R, +a[3]); Snd.play(why ? 'no' : 'ready'); saveRealm(); return realmDraw(); }
  if (a === 'fort') { Snd.play(REALM.fortify(R, rpick) ? 'built' : 'no'); saveRealm(); return realmDraw(); } if (a === 'truce') { const h = R.own[rpick]; if (REALM.truce(R, h)) { R.log = [`${HOUSES_TEXT[h].name} agreed to a truce. It lasts four seasons.`]; rpick = null; Snd.play('holy'); } saveRealm(); return realmDraw(); }
  if (a === 'march') { REALM.march(R, rpick); saveRealm(); return realmDraw(); } if (a === 'call') { R.war = null; saveRealm(); return realmDraw(); }
  if (a === 'send') { const w = R.war, won = REALM.rnd(R) < REALM.captains(R), was = { ...R.host }; REALM.settle(R, won, null); saveRealm(); const lost = Object.keys(was).reduce((n, t) => n + Math.max(0, was[t] - (R.host[t] || 0)), 0); Snd.play(won ? 'age' : 'lose'); rpick = R.war ? R.war.to : null; closeSheet(); return card({ h: won ? 'Your captains won' : 'Your captains lost', t: `${won ? w.k === 'attack' ? `${RG[w.to].n} is yours.` : `${RG[w.to].n} held.` : w.k === 'attack' ? `${RG[w.to].n} threw them back.` : `${RG[w.to].n} is lost.`}${lost ? ` ${lost} of your host did not come home.` : ' Everyone came home.'}`, ch: [{ t: 'Back to the map', main: 1, f: realmOn }] }); }
  if (a === 'yield') { const w = R.war; REALM.settle(R, false, { ...R.host }); rpick = R.war ? R.war.to : null; return realmOn(); }
  if (a === 'lead') return ask(startRealmBattle); if (a === 'back') { closeSheet(); return resume(); }
  if (a === 'quit') return card({ h: 'Abandon this conquest?', t: 'Your regions, host and marks will be gone.', ch: [{ t: 'Keep fighting', main: 1, f: realmSheet }, { t: 'Abandon it', f: () => { Rm = null; try { localStorage.removeItem(RKEY); } catch { } Vault.write(RKEY, ''); closeSheet(); drawTitle(); newRealm(); } }] });
}
function startRealmBattle() {
  const o = REALM.battle(Rm), { id, k, to, n, ...rest } = o.realm; o.realm = { id, k, to, n, at: Rm.born || 0, ...rest }; const s = REALM.settleIn(new Sim(o)); begin(s);
  speak([['hob', k === 'attack' ? 'The host is with you and the villagers are not far behind. Break their last Hall and the region is ours.' : 'They will come four times, each worse than the last. Build, train, and keep the Hall standing.']]);
}
// ---------- hooks the battle calls ----------
function realmSecond() { const k = REALM.second(S); if (!k) return; Snd.play('horn'); Snd.heat = .8; toast(['The first assault is on its way', 'The second assault is on its way', 'The third assault is on its way', 'The last assault is on its way. Break it and you win'][k - 1], true, [S.P[1].home[0], S.P[1].home[1]]); }
const realmTitle = () => `${S.o.realm.k === 'attack' ? 'Battle for' : 'Defence of'} ${S.o.realm.n}`;
function realmGoal() { const q = S.o.realm; if (q.k === 'defend') { const nx = REALM.WAVES[q.sent]; return `Hold ${q.n}<small>${mmss(Math.max(0, REALM.HOLD * 60 - S.t))} left${nx ? `, assault ${q.sent + 1} in ${mmss(Math.max(0, nx * 60 - S.t))}` : ''}</small>`; } const n = S.P.filter(p => p.i !== S.me && p.alive).length; return `Take ${q.n}<small>${n} enem${n === 1 ? 'y' : 'ies'} left</small>`; }
function realmGoals() { const q = S.o.realm; sheet(realmTitle(), `<p class="lede">${q.k === 'attack' ? `Destroy every enemy Hall to take ${q.n}. Holding ${DOM_PCT}% of the land for ${DOM_MIN} minutes also wins.` : `Keep your Hall standing for ${REALM.HOLD} minutes, or break all four assaults.`} Soldiers who live stay in your host, as many as your land can feed.</p><h3 class="h">Your regions give you</h3><ul class="goals">${Rm ? REALM.lands(Rm, Rm.house).map(id => `<li>${IC.ok}<span>${RG[id].g}<small>${RG[id].n}</small></span></li>`).join('') : ''}</ul>`, '', null, 'Back'); }
// true if the battle belonged to the conquest in hand
function realmFinish(won, why, stats) {
  const q = S.o.realm, w = Rm && Rm.war, left = REALM.left(S), back = () => { toTitle(); if (Rm) realmOn(); }; if (!w || w.id !== q.id || (Rm.born || 0) !== q.at) return card({ h: won ? 'Victory' : 'Defeat', html: `<p class="t">This battle was part of a conquest you have since left.</p>${stats}`, ch: [{ t: 'Main menu', main: 1, f: toTitle }] });
  REALM.settle(Rm, won, left); saveRealm(); rpick = Rm.war ? Rm.war.to : null; const t = won ? q.k === 'attack' ? `${q.n} is yours. ${RG[q.to].g}.` : `${q.n} held. They will think twice next time.` : q.k === 'attack' ? `${q.n} stays out of reach. ${why}` : `${q.n} is lost. ${why}`;
  card({ h: won ? 'Victory' : 'Defeat', html: `<p class="t">${esc(t)}</p><p class="t" style="font-size:16px">${REALM.size(left) ? `Your host now: ${hostText(Rm.host)}.` : 'None of your host came home.'}</p>${stats}`, ch: [{ t: 'Back to the map', main: 1, f: back }] });
}
