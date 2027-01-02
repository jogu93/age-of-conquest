// The simulation: map, economy, movement, sight, land and war. Knows nothing about drawing or touch.
const DT = .1, clamp = (v, a, b) => v < a ? a : v > b ? b : v, rngOf = s => () => { s |= 0; s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
const D8 = [[1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [1, -1], [-1, 1], [-1, -1]];
const GUARD = 9; // how far from the middle of their area defenders will meet an enemy
const isMil = t => t !== 'villager' && t !== 'monk';

class Sim {
  // ---------- setting up ----------
  constructor(o) {
    if (!o) return;
    this.o = o; const N = this.N = o.size, M = N * N; this.rs = (o.rs ?? Math.random() * 4294967296) | 0;
    this.t = 0; this.tick = 0; this.nid = 1; this.units = []; this.blds = []; this.proj = []; this.relics = []; this.sites = []; this.ev = []; this.over = null;
    this.ter = new Uint8Array(M); this.h = new Float32Array((N + 1) * (N + 1)); this.rk = new Uint8Array(M); this.ra = new Int16Array(M);
    this.terr = new Int8Array(M).fill(-1); this.seen = new Uint8Array(M);
    this.diff = o.diff || 0; this.me = 0; this.dom = null;
    this.P = o.players.map((q, i) => ({ i, house: q.house, team: q.team, name: q.name, lord: q.lord, col: q.col || HOUSES[q.house].c, human: !!q.human, res: (q.res || [250, 200, 100, 100]).slice(), age: q.age || 1, maxAge: q.maxAge || 4, tech: {}, chart: [], fx: q.fx || [], strength: q.strength || 1, style: q.style || 'boom', alive: true, none: q.base === 'none', lost: 0, mkt: [1, 1, 1, 1], st: {}, pop: 0, cap: 0, land: 0, stats: { kills: 0, lost: 0, trained: 0, built: 0, razed: 0, got: [0, 0, 0, 0], made: {} } }));
    this.P.forEach(p => { if (p.house === 'gild' && o.skirmish) p.res[2] += 100; if (p.fx.includes('start')) p.res = p.res.map(r => r + 150); });
    this.init(); genMap(this, o);
    this.setup = 1; o.players.forEach((q, i) => this.found(i, q)); this.setup = 0; this.link();
    this.P.forEach(p => this.restat(p)); this.claimAll(); this.popAll(); this.look();
  }
  // chance. Two phones in one battle draw the same numbers in the same order, so only the simulation may call this
  rnd() { let s = this.rs = this.rs + 0x6D2B79F5 | 0, t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }
  // for the interface: ask something that draws on chance without using any up
  peek(f) { const s = this.rs; try { return f(); } finally { this.rs = s; } }
  init() {
    const M = this.N * this.N; this.occ = new Int32Array(M); this.fo = new Int32Array(M); this.vis = new Uint8Array(M); this.byId = new Map(); this.cw = Math.ceil(this.N / 3); this.cell = Array.from({ length: this.cw * this.cw }, () => []);
    this.g = new Float32Array(M); this.stamp = new Int32Array(M); this.par = new Int32Array(M); this.sn = 0; this.hp = []; this.bud = 0; this.resV = 1; this.terV = 1; this.bldV = 1;
  }
  link() { this.byId.clear(); this.occ.fill(0); this.fo.fill(0); for (const u of this.units) this.byId.set(u.id, u); for (const b of this.blds) { this.byId.set(b.id, b); this.stampB(b, b.id); } this.hash(); }
  stampB(b, v) { const a = B[b.t].walk ? this.fo : this.occ, N = this.N; for (let y = b.y; y < b.y + b.s; y++) for (let x = b.x; x < b.x + b.s; x++) a[y * N + x] = v; }
  found(i, q) {
    const s = this.starts[i], p = this.P[i], N = this.N; p.home = [s.x, s.y]; if (q.base === 'none') return;
    const H = this.addB(i, 'hall', s.x - 1, s.y - 1, 1); this.claimAll();
    const spot = (t, d) => { const c = this.nearSpot(i, t, s.x, s.y, d, 14, true); if (c) return this.addB(i, t, c[0], c[1], 1); };
    const lv = q.base === 'fort' ? 2 : q.base === 'village' ? 1 : 0;
    if (!p.human || q.age > 1) { const extra = (q.age - 1) * 2 + lv * 2; for (let k = 0; k < extra; k++) spot('house', 5); }
    if (q.age > 1 || lv) { for (const t of ['mill', 'lumber', 'mine']) { const c = this.campSpot(i, t); if (c) this.addB(i, t, c[0], c[1], 1); } spot('barracks', 5); this.link(); }
    if (q.age > 1 && !lv && !p.human) spot('smith', 5);
    if (lv && q.age > 1) { spot('range', 5); spot(p.house === 'mare' ? 'stable' : 'smith', 5); }
    if (q.age > 2) { spot('range', 5); spot('stable', 5); if (!p.human) { spot('siege', 5); spot('smith', 5); } }
    if (q.age > 2 && lv) spot('castle', 5);
    if (lv === 2) {
      const R = 9, wt = q.age > 2 ? 'wall' : 'palisade', x0 = clamp(s.x - R, 1, N - 2), x1 = clamp(s.x + R, 1, N - 2), y0 = clamp(s.y - R, 1, N - 2), y1 = clamp(s.y + R, 1, N - 2);
      for (let x = x0; x <= x1; x++) for (let y = y0; y <= y1; y++) if (x === x0 || x === x1 || y === y0 || y === y1) { const k = y * N + x; if (!this.occ[k] && !this.fo[k] && !this.rk[k] && this.ter[k] === 0) { const mid = (x === s.x || y === s.y); this.addB(i, mid ? 'gate' : wt, x, y, 1); } }
      for (const [x, y] of [[x0 + 2, y0 + 2], [x1 - 2, y0 + 2], [x0 + 2, y1 - 2], [x1 - 2, y1 - 2]]) { const c = this.nearSpot(i, 'tower', x, y, 0, 3, true); if (c) this.addB(i, 'tower', c[0], c[1], 1); }
    }
    this.link(); const un = q.units || { villager: p.human ? 4 : 4 + (q.age - 1) * 5 + lv * 2, scout: 1, spear: lv * 4, archer: q.age > 1 ? lv * 4 : 0 };
    let n = 0; for (const t in un) for (let k = 0; k < un[t] + (t === 'villager' && p.fx.includes('villager') ? 2 : 0); k++) { const a = n++ * .7, r = 2.9 + n * .06; const f = this.freeNear(s.x + .5 + cos(a) * r, s.y + .5 + sin(a) * r, i); this.addU(i, t, f[0], f[1]); }
  }
  // ---------- adding and removing ----------
  addU(o, t, x, y) { const p = this.P[o]; if (!p.st[t]) this.restat(p); const u = { id: this.nid++, o, t, x, y, hp: p.st[t].hp, k: 'idle', f: this.rnd() * 6.28, cd: 0, at: -9, mv: 0, px: x, py: y, th: this.rnd() * .6 }; if (t === 'villager') u.ca = 0; this.units.push(u); this.byId.set(u.id, u); return u; }
  addB(o, t, x, y, done) { const d = B[t], b = { id: this.nid++, o, t, x, y, s: d.s, cx: x + d.s / 2, cy: y + d.s / 2, p: done ? 1 : 0, hp: 1, q: [], cd: 0, sk: 1 << o, age: this.P[o].age }; if (!this.P[o].bs) this.restat(this.P[o]); b.hp = done ? this.bhp(b) : Math.max(1, this.bhp(b) * .08); if (d.hold) b.g = []; if (t === 'farm') b.food = this.P[o].mod.farmfood; this.blds.push(b); this.byId.set(b.id, b); this.stampB(b, b.id); this.bldV++; return b; }
  bhp(b) { const p = this.P[b.o], tough = p.house === 'tor' && ['wall', 'tower', 'castle', 'gate', 'palisade'].includes(b.t) ? 1.2 : 1; return B[b.t].hp * (1 + p.mod.bhp) * tough; }
  // everything that changes unit numbers is folded in here
  restat(p) {
    const m = p.mod = { civhp: 0, civarm: 0, civspd: 0, carry: 0, farm: 0, farmfood: FARM_FOOD, food: 0, wood: 0, gold: 0, stone: 0, melee: 0, arm: 0, parm: 0, shot: 0, range: 0, infhp: 0, infatk: 0, archhp: 0, archatk: 0, cavhp: 0, cavatk: 0, cavspd: 0, claim: 0, tithe: 0, fair: 0, bhp: 0, barm: 0, heal: 0, mend: 0, tower: 0, siege: 0 };
    const add = o => { for (const k in o) m[k] += o[k]; }; add(HMOD[p.house]); for (const k in p.tech) if (p.tech[k]) add(T[k].m);
    const c = k => p.chart.includes(k), f = k => p.fx.includes(k); if (c('plough')) m.farmfood *= 1.5; if (c('march')) m.claim += .15; if (c('pilgrim')) m.tithe += 1; if (f('land')) m.claim += .15; if (f('towers')) m.tower += .25; if (f('heal')) m.mend += 1; for (const r of RES) if (f(r)) m[r] += .15; if (f('food')) m.farm += .15;
    p.bs = 1;
    for (const t in U) {
      const u = U[t], s = { hp: u.hp, atk: u.atk, arm: u.arm.slice(), spd: u.spd, r: u.r || 0, los: u.los, rof: u.rof }, is = k => u.cls.includes(k); let hm = 1, am = 1;
      if (is('civ')) { s.hp += m.civhp; s.arm[0] += m.civarm; s.arm[1] += m.civarm; s.spd *= 1 + m.civspd; }
      else if (!is('monk') && !is('siege')) { s.arm[0] += m.arm; s.arm[1] += m.arm + m.parm; if (u.r) { s.atk += m.shot; s.r += m.range; s.los += m.range; } else s.atk += m.melee; }
      if (is('inf')) { hm += m.infhp; s.atk += m.infatk; if (p.house === 'tor') hm += .15; if (f('sword')) { hm += .1; am += .1; } }
      if (is('arch')) { hm += m.archhp; s.atk += m.archatk; if (p.house === 'bough') { s.r += .6; s.los += 1; } if (f('archer')) { hm += .1; am += .1; } }
      if (is('cav')) { hm += m.cavhp; s.atk += m.cavatk; s.spd *= 1 + m.cavspd; if (f('horse')) { hm += .1; am += .1; } }
      if (is('siege')) { hm += m.siege; am += m.siege; if (f('siege')) { hm += .1; am += .1; } }
      if (c('iron') && !is('civ')) { hm += .12; am += .12; }
      s.hp = Math.round(s.hp * hm); s.atk *= am; s.am = am; p.st[t] = s;
    }
  }
  cost(o, id) {
    const p = this.P[o]; let c = (U[id] || B[id] || T[id]).cost.slice(), k = 1;
    if (U[id]) { const q = U[id].cls; if (p.house === 'mare' && q.includes('cav')) k *= .8; if (p.house === 'bough' && q.includes('arch')) k *= .85; if (p.house === 'gild' && q.includes('siege')) k *= .85; if (p.chart.includes('coin') && isMil(id)) k *= .88; }
    if (B[id]) { if (p.fx.includes('build')) k *= .85; if (id === 'farm' && p.chart.includes('plough')) k *= .5; if ((id === 'tower' || id === 'castle') && p.chart.includes('march')) k *= .7; }
    return k === 1 ? c : c.map(v => Math.round(v * k));
  }
  can(o, c) { const r = this.P[o].res; return c.every((v, i) => r[i] >= v); }
  pay(o, c, k = 1) { const r = this.P[o].res; c.forEach((v, i) => { r[i] = Math.max(0, r[i] - v * k); }); }
  ally(a, b) { return this.P[a].team === this.P[b].team; }
  // ---------- ground ----------
  hAt(x, y) { const N = this.N, w = N + 1, a = clamp(x, 0, N - .001), b = clamp(y, 0, N - .001), i = a | 0, j = b | 0, u = a - i, v = b - j, h = this.h; return (h[j * w + i] * (1 - u) + h[j * w + i + 1] * u) * (1 - v) + (h[(j + 1) * w + i] * (1 - u) + h[(j + 1) * w + i + 1] * u) * v; }
  tile(x, y) { const N = this.N; return x < 0 || y < 0 || x >= N || y >= N ? -1 : (y | 0) * N + (x | 0); }
  open(k, o) { if (k < 0 || this.ter[k] === 1 || this.rk[k]) return false; const b = this.occ[k]; if (!b) return true; const q = this.byId.get(b); return !!q && !!B[q.t].gate && q.p >= 1 && this.ally(q.o, o); }
  freeNear(x, y, o, max = 12) { const N = this.N, cx = clamp(x | 0, 0, N - 1), cy = clamp(y | 0, 0, N - 1); if (this.open(cy * N + cx, o)) return [x, y]; for (let r = 1; r < max; r++) { let best = null, bd = 1e9; for (let j = -r; j <= r; j++) for (let i = -r; i <= r; i++) { if (Math.max(Math.abs(i), Math.abs(j)) !== r) continue; const a = cx + i, b = cy + j; if (a < 0 || b < 0 || a >= N || b >= N || !this.open(b * N + a, o)) continue; const d = hypot(a + .5 - x, b + .5 - y); if (d < bd) { bd = d; best = [a + .5, b + .5]; } } if (best) return best; } return [x, y]; }
  // can a building stand here? returns '' or the reason it can't
  siteBad(o, t, x, y) {
    const d = B[t], N = this.N, p = this.P[o]; if (x < 1 || y < 1 || x + d.s > N - 1 || y + d.s > N - 1) return 'Too close to the map edge'; let own = 0, lo = 9, hi = -9;
    for (let j = y; j < y + d.s; j++) for (let i = x; i < x + d.s; i++) {
      const k = j * N + i; if (p.human && !this.setup && !(this.seen[k] & 1 << o)) return 'Explore there first'; if (this.ter[k]) return 'Too wet to build';
      const oc = this.occ[k]; if (oc && t === 'gate') { const q = this.byId.get(oc); if (!(q && q.o === o && B[q.t].wall && !B[q.t].gate && q.p >= 1)) return 'Something\u2019s in the way'; } else if (this.rk[k] || oc || this.fo[k]) return 'Something\u2019s in the way';
      const te = this.terr[k]; if (te === o) own++; else if (te >= 0) return this.ally(te, o) ? 'That is your ally\u2019s land' : 'That land belongs to ' + this.P[te].name; const h = this.h[j * (N + 1) + i]; lo = Math.min(lo, h); hi = Math.max(hi, h);
    }
    if (!own && !d.free) return 'Outside your land. Build a Watchtower to claim more'; if (hi - lo > 1.1 && d.s > 1) return 'Too steep'; return '';
  }
  nearSpot(o, t, x, y, r0, r1, gap) {
    const s = B[t].s, N = this.N; x |= 0; y |= 0; for (let r = r0; r <= r1; r++) { const c = []; for (let j = -r; j <= r; j++) for (let i = -r; i <= r; i++) if (Math.max(Math.abs(i), Math.abs(j)) === r) c.push([x + i, y + j]); for (let i = c.length - 1; i > 0; i--) { const j = this.rnd() * (i + 1) | 0; [c[i], c[j]] = [c[j], c[i]]; }
      out: for (const [a, b] of c) { if (this.siteBad(o, t, a, b)) continue; if (gap) for (let j = b - 1; j <= b + s; j++) for (let i = a - 1; i <= a + s; i++) { const k = this.tile(i, j); if (k < 0 || this.occ[k] || this.rk[k] === 3 || this.rk[k] === 4 || this.rk[k] === 2) continue out; } return [a, b]; } } return null;
  }
  // best place for a drop-off: lots of what it takes in close by, and no other drop-off near
  campSpot(o, t, unclaimed) {
    const N = this.N, want = t === 'lumber' ? [1] : t === 'mine' ? [3, 4] : [2, 5], ri = t === 'lumber' ? 1 : t === 'mine' ? 2 : 0, home = this.P[o].home, key = t === 'mine' && this.P[o].wantStone ? 4 : 3; let best = null, bs = t === 'lumber' ? 5 : 1.5;
    const ds = this.blds.filter(b => b.o === o && B[b.t].drop && B[b.t].drop[ri]);
    for (let y = 2; y < N - 3; y++) for (let x = 2; x < N - 3; x++) {
      const te = this.terr[y * N + x]; if (unclaimed ? te !== -1 : te !== o) continue; if (this.rk[y * N + x]) continue; let n = 0;
      for (let j = -2; j <= 3; j++) for (let i = -2; i <= 3; i++) { const k = this.tile(x + i, y + j); if (k >= 0 && want.includes(this.rk[k])) n += t === 'mine' ? (this.rk[k] === key ? 1.2 : .5) : 1; } if (n < bs) continue;
      let near = 99; for (const b of ds) near = Math.min(near, hypot(b.cx - x - 1, b.cy - y - 1)); if (near < (b => 4.5)()) continue;
      const sc = n - hypot(x - home[0], y - home[1]) * (t === 'lumber' ? .35 : .15); if ((best && sc <= best[2]) || this.siteBad(o, unclaimed ? 'tower' : t, x, y)) continue; best = [x, y, sc];
    } return best;
  }
  // ---------- path finding: A* to within reach of a rectangle. Soldiers may plan through enemy walls, at a price ----------
  path(u, x0, y0, x1, y1, reach, cap = Math.max(5000, this.N * this.N * .7)) {
    const N = this.N, g = this.g, st = this.stamp, par = this.par, sn = ++this.sn, H = this.hp; let hn = 0; const mil = isMil(u.t) && u.k !== 'explore', o = u.o, sx = clamp(u.x | 0, 0, N - 1), sy = clamp(u.y | 0, 0, N - 1), s = sy * N + sx;
    const ho = (x, y) => { const dx = x < x0 ? x0 - x : x > x1 ? x - x1 : 0, dy = y < y0 ? y0 - y : y > y1 ? y - y1 : 0; return dx > dy ? dx + dy * .414 : dy + dx * .414; };
    const near = (x, y) => { const dx = x < x0 ? x0 - x : x > x1 ? x - x1 : 0, dy = y < y0 ? y0 - y : y > y1 ? y - y1 : 0; return reach <= 1 ? Math.max(dx, dy) <= reach : hypot(dx, dy) <= reach; };
    const push = (k, f) => { let i = hn++; while (i) { const q = i - 1 >> 1; if (H[q * 2 + 1] <= f) break; H[i * 2] = H[q * 2]; H[i * 2 + 1] = H[q * 2 + 1]; i = q; } H[i * 2] = k; H[i * 2 + 1] = f; };
    const pop = () => { const r = H[0]; hn--; if (hn) { const k = H[hn * 2], f = H[hn * 2 + 1]; let i = 0; for (;;) { let c = i * 2 + 1; if (c >= hn) break; if (c + 1 < hn && H[c * 2 + 3] < H[c * 2 + 1]) c++; if (H[c * 2 + 1] >= f) break; H[i * 2] = H[c * 2]; H[i * 2 + 1] = H[c * 2 + 1]; i = c; } H[i * 2] = k; H[i * 2 + 1] = f; } return r; };
    g[s] = 0; st[s] = sn; par[s] = -1; push(s, ho(sx, sy)); let best = s, bh = ho(sx, sy), n = 0, ok = false; const C = this.closed || (this.closed = new Int32Array(N * N));
    while (hn) {
      const k = pop(); if (C[k] === sn) continue; C[k] = sn; const x = k % N, y = k / N | 0; if (near(x, y)) { best = k; ok = true; break; } const hh = ho(x, y); if (hh < bh) { bh = hh; best = k; } if (++n > cap) break;
      for (let d = 0; d < 8; d++) {
        const a = x + D8[d][0], b = y + D8[d][1]; if (a < 0 || b < 0 || a >= N || b >= N) continue; const q = b * N + a; if (C[q] === sn) continue; let c = d < 4 ? 1 : 1.414;
        if (!this.open(q, o)) { const oc = this.occ[q]; if (!mil || !oc || this.rk[q] || d > 3) continue; const bb = this.byId.get(oc); if (!bb || this.ally(bb.o, o)) continue; c += 22 + bb.hp / 90; }
        else if (d > 3 && (!this.open(y * N + a, o) || !this.open(b * N + x, o))) continue;
        if (this.ter[q] === 2) c += .6; const ng = g[k] + c; if (st[q] === sn && g[q] <= ng) continue; st[q] = sn; g[q] = ng; par[q] = k; push(q, ng + ho(a, b));
      }
    }
    this.bud -= n; const r = []; for (let k = best; k !== s && k >= 0; k = par[k]) r.push(k); r.reverse();
    // pull the string tight
    const out = []; let i = 0, cx = u.x, cy = u.y; while (i < r.length) { let j = Math.min(r.length - 1, i + 9); while (j > i && !this.clear(cx, cy, r[j] % N + .5, (r[j] / N | 0) + .5, o)) j--; out.push(r[j]); cx = r[j] % N + .5; cy = (r[j] / N | 0) + .5; i = j + 1; }
    u.path = out; u.pi = 0; u.ok = ok; return ok;
  }
  clear(x0, y0, x1, y1, o) { const d = hypot(x1 - x0, y1 - y0), n = Math.ceil(d * 3), nx = -(y1 - y0) / d * .28, ny = (x1 - x0) / d * .28; for (let i = 1; i <= n; i++) { const x = x0 + (x1 - x0) * i / n, y = y0 + (y1 - y0) * i / n; if (!this.open(this.tile(x + nx, y + ny), o) || !this.open(this.tile(x - nx, y - ny), o)) return false; } return true; }
  hash() { for (const c of this.cell) c.length = 0; const w = this.cw; for (const u of this.units) if (!u.in) this.cell[clamp(u.y / 3 | 0, 0, w - 1) * w + clamp(u.x / 3 | 0, 0, w - 1)].push(u); }
  around(x, y, r, f) { const w = this.cw, a = clamp((x - r) / 3 | 0, 0, w - 1), b = clamp((x + r) / 3 | 0, 0, w - 1), c = clamp((y - r) / 3 | 0, 0, w - 1), d = clamp((y + r) / 3 | 0, 0, w - 1); for (let j = c; j <= d; j++) for (let i = a; i <= b; i++) for (const u of this.cell[j * w + i]) f(u); }
  // ---------- line of sight: rays walk outward and stop at trees and hillsides ----------
  rays(R) { const q = Sim.R || (Sim.R = {}); if (q[R]) return q[R]; const out = [], n = Math.ceil(R * 7); for (let i = 0; i < n; i++) { const a = i / n * 6.2832, l = []; let px = 0, py = 0; for (let d = .5; d <= R; d += .5) { const x = Math.round(cos(a) * d), y = Math.round(sin(a) * d); if (x === px && y === py) continue; l.push(x, y); px = x; py = y; } out.push(l); } return q[R] = out; }
  sight(x, y, R, bit, high, woods) {
    const N = this.N, v = this.vis, se = this.seen, cx = x | 0, cy = y | 0, w = N + 1, h0 = this.h[cy * w + cx] + (high ? 3.2 : .75), k0 = cy * N + cx; v[k0] |= bit; se[k0] |= bit;
    for (const l of this.rays(R)) for (let i = 0; i < l.length; i += 2) { const a = cx + l[i], b = cy + l[i + 1]; if (a < 0 || b < 0 || a >= N || b >= N) break; const k = b * N + a; v[k] |= bit; se[k] |= bit; if (!high && !woods && this.rk[k] === 1) break; if (this.h[b * w + a] > h0) break; }
  }
  look() {
    this.vis.fill(0); const bit = this.P.map(p => this.P.reduce((a, q) => q.team === p.team ? a | 1 << q.i : a, 0));
    for (const b of this.blds) { const d = B[b.t]; if (b.p < 1) this.sight(b.cx, b.cy, 2, bit[b.o], 0, 1); else this.sight(b.cx, b.cy, d.los + (b.t === 'hall' ? 0 : 0), bit[b.o], d.s > 2 || b.t === 'tower', 1); }
    for (const u of this.units) if (!u.in) this.sight(u.x, u.y, Math.round(this.P[u.o].st[u.t].los), bit[u.o], 0, this.P[u.o].house === 'bough');
    const N = this.N, v = this.vis; for (const b of this.blds) if (!b.walled) { for (let y = b.y; y < b.y + b.s; y++) for (let x = b.x; x < b.x + b.s; x++) b.sk |= v[y * N + x]; }
  }
  sees(o, x, y) { const k = this.tile(x, y); return k >= 0 && (this.vis[k] & 1 << o) > 0; }
  seesB(o, b) { return this.sees(o, b.cx, b.cy) || this.sees(o, b.x, b.y) || this.sees(o, b.x + b.s - .1, b.y + b.s - .1) || this.sees(o, b.x + b.s - .1, b.y) || this.sees(o, b.x, b.y + b.s - .1); }
  // ---------- land: every finished building pushes a border out; the strongest push owns the tile ----------
  claimAll() {
    const N = this.N, M = N * N, best = new Float32Array(M), t = new Int8Array(M).fill(-1), old = this.terr;
    for (const b of this.blds) { const c = B[b.t].claim; if (!c || b.p < 1) continue; const p = this.P[b.o], r = c * (1 + (p.mod ? p.mod.claim : 0)) + (b.t === 'hall' ? (p.age - 1) * 1.2 : 0), pow = 1 + r * .12; for (let y = Math.max(0, b.cy - r | 0); y < Math.min(N, b.cy + r + 1); y++) for (let x = Math.max(0, b.cx - r | 0); x < Math.min(N, b.cx + r + 1); x++) { const d = hypot(x + .5 - b.cx, y + .5 - b.cy); if (d > r) continue; const k = y * N + x; if (this.ter[k] === 1) continue; const s = pow * (1 - d / r) + (old[k] === b.o ? .12 : 0) + .01; if (s > best[k]) { best[k] = s; t[k] = b.o; } } }
    this.terr = t; let land = 0; this.P.forEach(p => { p.land = 0; }); for (let k = 0; k < M; k++) { if (this.ter[k] !== 1) land++; if (t[k] >= 0) this.P[t[k]].land++; } this.landAll = land; this.terV++;
  }
  pct(team) { let n = 0; for (const p of this.P) if (p.team === team) n += p.land; return n / this.landAll * 100; }
  popAll() { for (const p of this.P) { p.pop = 0; p.cap = 0; } for (const u of this.units) if (!u.w && u.t !== 'lord') this.P[u.o].pop++; for (const b of this.blds) { if (b.p >= 1 && B[b.t].pop) this.P[b.o].cap += B[b.t].pop; } for (const p of this.P) p.cap = Math.min(POP_MAX, p.cap); }
  // ---------- orders ----------
  stop(u) { u.k = 'idle'; u.path = null; u.tg = 0; u.hx = u.hy = undefined; u.next = null; u.pa = u.q = u.qw = undefined; u.pace = 0; }
  spread(us, x, y) { const out = [], used = new Set(); const N = this.N, o = us.length ? us[0].o : 0, big = us.length > 1; let r = 0; const q = []; while (q.length < us.length && r < 14) { for (let j = -r; j <= r; j++) for (let i = -r; i <= r; i++) if (Math.max(Math.abs(i), Math.abs(j)) === r) { const a = (x | 0) + i, b = (y | 0) + j; if (a >= 0 && b >= 0 && a < N && b < N && this.open(b * N + a, o)) q.push(big ? [a + .5, b + .5] : [x, y]); } r++; } q.sort((a, b) => hypot(a[0] - x, a[1] - y) - hypot(b[0] - x, b[1] - y)); const rank = u => U[u.t].cls.includes('siege') || u.t === 'monk' ? 2 : U[u.t].r ? 1 : 0; return us.slice().sort((a, b) => rank(a) - rank(b) || a.id - b.id).map((u, i) => [u, q[Math.min(i, q.length - 1)] || [x, y]]); }
  move(us, x, y, atk) {
    us = us.filter(u => !u.in); const inLine = this.ranks(us), rest = us.filter(u => !inLine.includes(u)), put = (u, p) => { this.stop(u); u.k = atk && (isMil(u.t) || u.t === 'monk') ? 'amove' : 'move'; u.x1 = p[0]; u.y1 = p[1]; u.ff = undefined; if (u.gd) u.gd = { x: p[0], y: p[1], c: [x, y] }; };
    for (const [u, p] of this.spread(rest, x, y)) put(u, p); if (!inLine.length) return; const m = this.mid(inLine), f = hypot(x - m[0], y - m[1]) > 1.5 ? atan2(x - m[0], y - m[1]) : this.heading(inLine), l = this.slots(inLine, x, y, f); let slow = 0, least = 9;
    for (const [u, p] of l) { const v = this.sp(u).spd; slow = Math.max(slow, hypot(p[0] - u.x, p[1] - u.y) / v); least = Math.min(least, v); }
    // whoever is nearer or faster slows down, so that everyone arrives together. Marching past enemies is a dash, each at full speed
    for (const [u, p] of l) { const d = hypot(p[0] - u.x, p[1] - u.y); put(u, p); u.ff = f; if (atk && slow > 0) u.pace = clamp(d / slow, least * .7, this.sp(u).spd); }
  }
  // ---------- formations. u.sh: 0 or nothing, cavalry on the sides; 1, cavalry in front; 2, no formation ----------
  ranks(us) { const l = us.filter(u => this.P[u.o].human && (isMil(u.t) || u.t === 'monk') && u.sh !== 2); return l.length > 1 ? l : []; }
  mid(us) { let x = 0, y = 0; for (const u of us) { x += u.x; y += u.y; } return [x / us.length, y / us.length]; }
  heading(us) { let x = 0, y = 0; for (const u of us) { const f = u.ff ?? u.f ?? 0; x += sin(f); y += cos(f); } return hypot(x, y) < .01 ? 0 : atan2(x, y); }
  // a place for everyone, facing f: infantry, then archers, then the lord and monks, then siege
  slots(us, x, y, f) {
    const N = this.N, o = us[0].o, sh = us[0].sh === 1 ? 1 : 0, c = this.nearest(us, x, y), fx = sin(f), fy = cos(f), fwd = u => u.x * fx + u.y * fy, lat = u => u.x * fy - u.y * fx, g = [[], [], [], [], []];
    for (const u of us) { const k = U[u.t].cls; g[k[0] === 'siege' ? 4 : u.t === 'monk' || u.t === 'lord' ? 3 : U[u.t].r ? 2 : k[0] === 'cav' ? 1 : 0].push(u); }
    const cav = g[1], foot = us.length - cav.length, flank = !sh && foot > 0, wide = clamp(Math.ceil(Math.sqrt((foot || cav.length) * 2.4)), 3, 10), out = []; let d = 0, W = 0;
    const rows = (l, gap) => { l.sort((a, b) => fwd(b) - fwd(a) || a.id - b.id); const w = Math.max(2, Math.round(wide * .9 / gap)); for (let i = 0; i < l.length; i += w) { const r = l.slice(i, i + w).sort((a, b) => lat(a) - lat(b) || a.id - b.id); r.forEach((u, j) => out.push([u, (j - (r.length - 1) / 2) * gap, -d])); W = Math.max(W, (r.length - 1) * gap / 2); d += gap; } };
    if (!flank) rows(cav, 1.25); rows(g[0], .9); rows(g[2], .9); rows(g[3], 1); rows(g[4], 1.5);
    if (flank) { cav.sort((a, b) => lat(a) - lat(b) || a.id - b.id); const h = cav.length >> 1, files = cav.length > 6 ? 2 : 1; [cav.slice(0, h), cav.slice(h)].forEach((l, s) => l.sort((a, b) => fwd(b) - fwd(a) || a.id - b.id).forEach((u, i) => out.push([u, (s ? 1 : -1) * (W + 1.3 + i % files * 1.25), -(i / files | 0) * 1.25]))); }
    let back = 0; for (const q of out) back = Math.min(back, q[2]); // the tapped spot is the middle of the block
    // only ground that can be walked to from there
    const sn = ++this.sn, st = this.stamp, q = [this.tile(c[0], c[1])], used = new Set(), R = Math.max(7, W + 5, -back + 4); st[q[0]] = sn; for (let i = 0; i < q.length; i++) { const a = q[i] % N, b = q[i] / N | 0; for (let e = 0; e < 4; e++) { const s = a + D8[e][0], t = b + D8[e][1], k = t * N + s; if (s < 0 || t < 0 || s >= N || t >= N || st[k] === sn || hypot(s + .5 - c[0], t + .5 - c[1]) > R || !this.open(k, o)) continue; st[k] = sn; q.push(k); } }
    const late = [], res = []; for (const [u, l, w] of out) { const v = w - back / 2, p = [c[0] + fx * v + fy * l, c[1] + fy * v - fx * l], k = this.tile(p[0], p[1]); if (k >= 0 && st[k] === sn) { used.add(k); res.push([u, p]); } else late.push([u, p]); }
    for (const [u, p] of late) { let b = -1, bd = 1e9; for (const k of q) if (!used.has(k)) { const e = hypot(k % N + .5 - p[0], (k / N | 0) + .5 - p[1]); if (e < bd) { bd = e; b = k; } } used.add(b); res.push([u, b < 0 ? c : [b % N + .5, (b / N | 0) + .5]]); } return res;
  }
  // the spot itself if the group can walk there (enemy buildings count as passable: soldiers break through), or else the closest they can get
  nearest(us, x, y) {
    const N = this.N, o = us[0].o, c = this.freeNear(x, y, o), to = this.tile(c[0], c[1]), m = this.mid(us); let u = us[0], d = 1e9; for (const q of us) { const e = hypot(q.x - m[0], q.y - m[1]); if (e < d) { d = e; u = q; } }
    const sn = ++this.sn, st = this.stamp, q = [this.tile(u.x, u.y)]; if (q[0] < 0) return c; st[q[0]] = sn; let b = q[0], bd = 1e9;
    for (let i = 0; i < q.length; i++) { const k = q[i], a = k % N, e = k / N | 0; if (k === to) return c; if (this.open(k, o)) { const h = hypot(a + .5 - x, e + .5 - y); if (h < bd) { bd = h; b = k; } } for (let j = 0; j < 4; j++) { const s = a + D8[j][0], t = e + D8[j][1], n = t * N + s; if (s < 0 || t < 0 || s >= N || t >= N || st[n] === sn) continue; if (!this.open(n, o)) { const w = this.occ[n] && !this.rk[n] && this.byId.get(this.occ[n]); if (!w || this.ally(w.o, o)) continue; } st[n] = sn; q.push(n); } }
    return [b % N + .5, (b / N | 0) + .5];
  }
  // pick a formation and fall in: here, or wherever they are already walking to
  form(us, k) { us = us.filter(u => !u.in && (isMil(u.t) || u.t === 'monk')); if (![0, 1, 2].includes(k)) return; for (const u of us) u.sh = k; const l = us.filter(u => !u.pa && ['idle', 'move', 'amove'].includes(u.k) && !u.tg); if (k === 2 || l.length < 2) return; let x = 0, y = 0; for (const u of l) { const p = this.bound(u); x += p[0]; y += p[1]; } this.move(l, x / l.length, y / l.length, l.some(u => u.k !== 'move')); }
  bound(u) { return u.k === 'move' || u.k === 'amove' ? [u.x1, u.y1] : u.gd ? [u.gd.x, u.gd.y] : [u.x, u.y]; }
  // back and forth between here and there, together, fighting whoever turns up
  patrol(us, x, y) { us = us.filter(u => !u.in && (isMil(u.t) || u.t === 'monk')); if (!us.length) return; const g = this.nid++; x = clamp(x, .5, this.N - .5); y = clamp(y, .5, this.N - .5);
    const go = (u, a, b, v) => { this.stop(u); u.hold = false; u.gd = u.ff = undefined; u.k = 'amove'; u.x1 = b[0]; u.y1 = b[1]; u.pa = { g, a, b, leg: 1, w: 0 }; u.pace = v; }, l = this.ranks(us), m = l.length ? this.mid(l) : 0;
    for (const [u, p] of this.spread(us.filter(u => !l.includes(u)), x, y)) go(u, [u.x, u.y], [p[0], p[1]], 0); if (!m) return; const f = atan2(x - m[0], y - m[1]), there = this.slots(l, x, y, f), here = new Map(this.slots(l, m[0], m[1], f)), v = Math.min(...l.map(u => this.sp(u).spd)); for (const [u, p] of there) go(u, here.get(u), p, v);
  }
  // at one end: wait for the slower ones, then turn round
  turn(u) { const p = u.pa; u.mv = 0; if (!p.w) p.w = this.t; if (this.t - p.w < 1.5 || (this.t - p.w < 15 && this.units.some(q => q.pa && q.pa.g === p.g && q.pa.leg === p.leg && !q.pa.w && q.hp > 0))) return; p.leg = 1 - p.leg; p.w = 0; const to = p.leg ? p.b : p.a; u.x1 = to[0]; u.y1 = to[1]; u.path = null; }
  // how far off its beat a patrolling soldier has strayed
  astray(u) { const { a, b } = u.pa, x = b[0] - a[0], y = b[1] - a[1], k = clamp(((u.x - a[0]) * x + (u.y - a[1]) * y) / (x * x + y * y || 1), 0, 1); return hypot(a[0] + x * k - u.x, a[1] + y * k - u.y); }
  // 0 chase, 1 hold still, 2 defend: guard the ground here, or wherever they are walking to
  stance(us, k) {
    us = us.filter(u => isMil(u.t) || u.t === 'monk'); for (const u of us) { u.hold = k === 1; if (k !== 2) u.gd = undefined; if (k === 1) this.stop(u); } if (k !== 2 || !us.length) return; this.guard(us);
  }
  guard(us) { const at = us.map(u => { if (u.pa) this.stop(u); return this.bound(u); }); let x = 0, y = 0; for (const p of at) { x += p[0]; y += p[1]; } x /= us.length; y /= us.length; us.forEach((u, i) => { u.gd = { x: at[i][0], y: at[i][1], c: [x, y] }; u.hx = u.hy = undefined; }); }
  // on guard: meet anyone who comes into the area, then go back to the same place in the line
  onGuard(u) {
    const g = u.gd, c = g.c, off = (q, r) => hypot(q.x - c[0], q.y - c[1]) > r, e = u.tg && this.byId.get(u.tg);
    if (e && e.hp > 0 && !e.s && !e.in && !this.ally(e.o, u.o) && !off(e, GUARD + 3) && !off(u, GUARD + 4) && this.sees(u.o, e.x, e.y)) { u.fx = undefined; if (this.fight(u, e, 1) >= 0) return; }
    if (u.tg) { u.tg = 0; u.path = null; }
    if ((u.th -= DT) <= 0) { u.th = .5; const d = U[u.t]; let b = null, bs = 1e9; if (d.only !== 'bld' && !off(u, GUARD + 2)) this.around(c[0], c[1], GUARD, q => { if (q.hp <= 0 || this.ally(q.o, u.o) || off(q, GUARD) || !this.sees(u.o, q.x, q.y)) return; let s = hypot(q.x - u.x, q.y - u.y); if (d.vs) for (const k of U[q.t].cls) if (d.vs[k]) s -= d.vs[k] * .15; if (d.rmin && s < d.rmin) s += 20; if (s < bs) { bs = s; b = q; } }); if (b) { u.tg = b.id; u.path = null; return; } }
    if (!u.path && hypot(u.x - g.x, u.y - g.y) < .35) { if (u.ff !== undefined) u.f = u.ff; u.fx = undefined; return; }
    u.fx = g.x; u.fy = g.y; if (this.go(u, g.x | 0, g.y | 0, g.x | 0, g.y | 0, 0)) { u.fx = undefined; if (hypot(u.x - g.x, u.y - g.y) > .35) { g.x = u.x; g.y = u.y; } }
  }
  attack(us, e) { for (const u of us) { if (u.in) continue; if (u.t === 'monk') { if (e.s) continue; this.stop(u); u.k = 'conv'; u.tg = e.id; u.ch = 0; continue; } if (U[u.t].only === 'bld' && !e.s) { this.stop(u); u.k = 'amove'; u.x1 = e.x; u.y1 = e.y; continue; } this.stop(u); u.k = 'atk'; u.tg = e.id; } }
  gather(us, k) { if (!this.rk[k]) return; const taken = new Set(); for (const u of us) { if (u.t !== 'villager' || u.in) continue; let g = k; if (taken.has(k)) { g = this.findRes(u, this.rk[k], k % this.N, k / this.N | 0, 6, taken) ?? k; } taken.add(g); this.stop(u); u.k = 'gather'; u.gi = g; u.gk = this.rk[g]; } }
  farm(u, b) { this.stop(u); u.k = 'farm'; u.tg = b.id; b.w = u.id; }
  build(us, b) { for (const u of us) if (u.t === 'villager' && !u.in) { this.stop(u); u.k = 'build'; u.tg = b.id; } }
  todo(b, o) { return b.hp > 0 && this.ally(b.o, o) && (b.p < 1 || b.hp < this.bhp(b) * .995); }
  // add buildings to the end of each villager's list. Whoever isn't building yet starts on the first
  chain(us, l) { for (const u of us) { if (u.t !== 'villager' || u.in) continue; const at = u.k === 'build' && this.byId.get(u.tg), busy = at && this.todo(at, u.o), q = busy && u.q || []; for (const b of l) if (!(busy && b === at) && !q.includes(b.id) && q.length < 80) q.push(b.id); if (busy) { u.q = q; continue; } const f = this.byId.get(q.shift()); if (f) { this.build([u], f); u.q = q; } } }
  garrison(us, b) { for (const u of us) if (!U[u.t].cls.includes('siege') && !u.in) { const keep = u.k; this.stop(u); u.k = 'enter'; u.tg = b.id; u.was = keep === 'gather' || keep === 'farm' ? keep : 0; } }
  leave(b) { this.P[b.o].bell = 0; if (!b.g) return; for (const id of b.g) { const u = this.byId.get(id); if (!u) continue; u.in = 0; const a = this.rnd() * 6.28, f = this.freeNear(b.cx + cos(a) * (b.s / 2 + .7), b.cy + sin(a) * (b.s / 2 + .7), u.o); u.x = u.px = f[0]; u.y = u.py = f[1]; u.k = 'idle'; u.path = null; if (u.gd) u.gd = { x: u.x, y: u.y, c: [b.cx, b.cy] }; if (u.t === 'villager' && u.gk) this.again(u); } b.g = []; }
  // the bell: everyone who works runs to the nearest Hall, tower or castle with room
  bell(o) { const room = new Map(); for (const u of this.units) { if (u.o !== o || u.t !== 'villager' || u.in) continue; let best = null, bd = 1e9; for (const b of this.blds) if (b.o === o && b.g && b.p >= 1) { const n = room.get(b.id) ?? b.g.length; if (n >= B[b.t].hold) continue; const d = hypot(b.cx - u.x, b.cy - u.y); if (d < bd) { bd = d; best = b; } } if (best) { room.set(best.id, (room.get(best.id) ?? best.g.length) + 1); this.garrison([u], best); } } this.P[o].bell = 1; }
  allOut(o) { this.P[o].bell = 0; for (const b of this.blds) if (b.o === o && b.g && b.g.length) this.leave(b); for (const u of this.units) if (u.o === o && u.k === 'enter') { this.stop(u); this.again(u); } }
  place(o, t, x, y, us) {
    const why = this.siteBad(o, t, x, y); if (why) return why; const p = this.P[o]; if (B[t].age > p.age && t !== 'hall') return 'Not in this age'; const c = this.cost(o, t); if (!this.can(o, c)) return 'Not enough ' + RES[c.findIndex((v, i) => v > p.res[i])]; this.pay(o, c);
    if (t === 'gate') { const q = this.byId.get(this.occ[y * this.N + x]); if (q) this.drop(q, true); } const b = this.addB(o, t, x, y, 0); this.shove(b); if (us) this.build(us, b); return b;
  }
  shove(b) { if (B[b.t].walk) return; for (const u of this.units) if (!u.in && u.x > b.x - .2 && u.y > b.y - .2 && u.x < b.x + b.s + .2 && u.y < b.y + b.s + .2) { const f = this.freeNear(u.x, u.y, u.o); u.x = f[0]; u.y = f[1]; u.path = null; } }
  // why: '' if it can be queued
  queueBad(b, id) {
    const p = this.P[b.o], d = U[id] || T[id]; if (b.p < 1) return 'Not finished yet'; if (b.q.length >= 8) return 'Queue is full';
    if (id[0] === '@') { const a = p.age + 1; if (a > p.maxAge) return 'This is the last age in this chapter'; if (this.agingUp(b.o)) return 'Already on the way'; if (this.preCount(b.o) < 2) return `Build 2 types of ${AGES[p.age]} building first`; const c = AGE_COST[a]; return this.can(b.o, c) ? '' : 'Not enough ' + RES[c.findIndex((v, i) => v > p.res[i])]; }
    if (d.age > p.age) return `Needs the ${AGES[d.age]}`; if (T[id]) { if (p.tech[id]) return 'Done'; if (d.req && !p.tech[d.req]) return `Needs ${T[d.req].n}`; if (this.blds.some(q => q.o === b.o && q.q.some(e => e.id === id))) return 'Already in progress'; } const c = this.cost(b.o, id); if (!this.can(b.o, c)) return 'Not enough ' + RES[c.findIndex((v, i) => v > p.res[i])]; return '';
  }
  agingUp(o) { return this.blds.some(q => q.o === o && q.q.some(e => e.id[0] === '@')); }
  preCount(o) { const s = new Set(); for (const b of this.blds) if (b.o === o && b.p >= 1 && PREREQ[this.P[o].age] && PREREQ[this.P[o].age].includes(b.t)) s.add(b.t); return s.size; }
  queue(b, id) {
    const why = this.queueBad(b, id); if (why) return why; const p = this.P[b.o]; let c, t; if (id[0] === '@') { c = AGE_COST[p.age + 1]; t = AGE_T[p.age + 1]; } else { c = this.cost(b.o, id); t = (U[id] || T[id]).t; if (U[id]) { if (p.house === 'mare' && U[id].cls.includes('cav')) t *= .8; if (b.t === 'barracks' && p.chart.includes('spear')) t *= .8; } } this.pay(b.o, c); b.q.push({ id, c, t, p: 0 }); return '';
  }
  unqueue(b, i) { const e = b.q.splice(i, 1)[0]; if (e) this.pay(b.o, e.c, -1); }
  trade(o, r, buy) { const p = this.P[o], fee = (p.house === 'gild' ? .15 : .28) - (p.mod.fair ? .1 : 0), k = p.mkt[r]; if (buy) { const g = Math.round(100 * k * (1 + fee)); if (p.res[2] < g) return 'Not enough gold'; p.res[2] -= g; p.res[r] += 100; p.mkt[r] = Math.min(3, k + .04); } else { if (p.res[r] < 100) return 'Not enough ' + RES[r]; p.res[r] -= 100; p.res[2] += Math.round(100 * k * (1 - fee)); p.mkt[r] = Math.max(.25, k - .04); } return ''; }
  price(o, r, buy) { const p = this.P[o], fee = (p.house === 'gild' ? .15 : .28) - (p.mod.fair ? .1 : 0); return Math.round(100 * p.mkt[r] * (buy ? 1 + fee : 1 - fee)); }
  // ---------- the clock ----------
  step() {
    if (this.over) { this.t += DT; this.tick++; this.fly(); return; }
    this.t += DT; this.tick++; this.bud = 14000; if (this.tick % 4 === 0) this.look(); this.hash();
    for (const u of this.units) { u.px = u.x; u.py = u.y; } for (let i = 0; i < this.units.length; i++) { const u = this.units[i]; if (u.hp > 0) this.unit(u); }
    for (let i = 0; i < this.blds.length; i++) { const b = this.blds[i]; if (b.hp > 0) this.bld(b); } this.fly();
    if (this.dirty) { this.dirty = 0; this.units = this.units.filter(u => u.hp > 0); this.blds = this.blds.filter(b => b.hp > 0); }
    if (this.reclaim && this.tick % 5 === 0) { this.reclaim = 0; this.claimAll(); } if (this.tick % 10 === 0) this.second(); if (this.ev.length > 400) this.ev.splice(0, 200);
  }
  second() {
    this.lords = this.units.filter(u => u.t === 'lord'); for (const p of this.P) if (p.back && this.t >= p.back && p.alive && this.blds.some(b => b.o === p.i && b.t === 'hall' && b.p >= 1)) { p.back = 0; const u = this.gift(p.i, { lord: 1 })[0]; u.hp *= .5; this.ev.push({ k: 'lordBack', o: p.i, id: u.id }); }
    this.popAll(); const relic = this.P.map(() => 0); for (const r of this.relics) if (r.in) { const b = this.byId.get(r.in); if (b) { r.o = b.o; relic[b.o]++; } else { r.in = 0; } }
    for (const p of this.P) {
      p.relics = relic[p.i]; if (!p.alive || p.none) continue; const g = p.land * TITHE * (1 + p.mod.tithe) + relic[p.i] * RELIC_GOLD * (p.chart.includes('pilgrim') ? 2 : 1); p.res[2] += g; p.tithe = g * 60; if (p.res[0] < 60 && !this.units.some(u => u.o === p.i && u.t === 'villager')) p.res[0] += 1;
      if (this.blds.some(b => b.o === p.i && b.t === 'hall' && b.p >= 1)) { p.lost = 0; } else { p.lost++; if (p.lost === 1) this.ev.push({ k: 'hallless', o: p.i }); if (p.lost > REFOUND || !this.units.some(u => u.o === p.i) ) this.fall(p); }
    }
    for (const u of this.units) { const s = this.P[u.o].st[u.t]; if (u.hp < s.hp && this.terr[this.tile(u.x, u.y)] === u.o && !u.in) { const m = this.P[u.o].mod.mend, hero = u.t === 'lord'; if (this.t - (u.hurt || -99) > 8) u.hp = Math.min(s.hp, u.hp + (hero ? 1.5 : .3) + m * .9); } if (u.in && u.hp < s.hp) u.hp = Math.min(s.hp, u.hp + 2.5); }
    for (const b of this.blds) if (b.t === 'wonder' && b.p >= 1) { b.held = (b.held || 0) + 1; if (b.held >= WONDER_MIN * 60) this.win(this.P[b.o].team, 'wonder'); }
    const teams = [...new Set(this.P.filter(p => p.alive && !p.none).map(p => p.team))];
    Modes.tick(this); if (this.o.skirmish && Modes.of(this) !== 'waves') { let lead = null; if (Modes.of(this) === 'classic') for (const q of this.P) if (q.alive && q.land / this.landAll * 100 >= DOM_PCT) lead = q.team; if (lead == null) this.dom = null; else if (!this.dom || this.dom.team !== lead) { this.dom = { team: lead, s: 0 }; this.ev.push({ k: 'dom', team: lead }); } else if (++this.dom.s >= DOM_MIN * 60) this.win(lead, 'land'); if (teams.length === 1) this.win(teams[0], 'war'); if (!teams.length) this.win(-1, 'fall'); }
    if (!this.o.two && !this.P[this.me].alive && !this.over) this.win(-1, 'fall');
  }
  win(team, how) { if (!this.over) { this.over = { team, how, t: this.t }; this.ev.push({ k: 'over', team, how }); } }
  fall(p) { if (!p.alive) return; p.alive = false; for (const u of this.units) if (u.o === p.i && !u.w) { u.hp = 0; this.kill(u, null, true); } for (const b of this.blds) if (b.o === p.i) { b.hp = 0; this.drop(b); } this.ev.push({ k: 'fallen', o: p.i }); }
  // ---------- units ----------
  dif(p) { return DIFF[p.dif ?? this.diff]; }
  sp(u) { return this.P[u.o].st[u.t]; }
  rectD(u, e) { if (!e.s) return Math.max(0, hypot(e.x - u.x, e.y - u.y) - .5); const dx = Math.max(e.x - u.x, 0, u.x - e.x - e.s), dy = Math.max(e.y - u.y, 0, u.y - e.y - e.s); return hypot(dx, dy); }
  // walk to within reach of something; true once there
  go(u, x0, y0, x1, y1, reach, sp) {
    if (u.path && (u.tx0 !== x0 || u.ty0 !== y0)) { const d = hypot(u.tx0 - x0, u.ty0 - y0); if (d > 1.5 || u.pi >= u.path.length) u.path = null; }
    if (!u.path) { if (this.bud < 0 || this.t < (u.wait || 0)) { u.mv = 0; return 0; } this.path(u, x0, y0, x1, y1, reach); u.tx0 = x0; u.ty0 = y0; u.st = this.t; u.sx = u.x; u.sy = u.y; }
    return this.walk(u, sp) ? (u.path = null, u.ok ? 1 : -1) : 0;
  }
  walk(u, sp) {
    const N = this.N; if (!u.path || u.pi >= u.path.length) { u.mv = 0; return true; } const k = u.path[u.pi]; let gx = k % N + .5, gy = (k / N | 0) + .5; if (u.pi === u.path.length - 1 && u.fx !== undefined && this.tile(u.fx, u.fy) === k) { gx = u.fx; gy = u.fy; }
    const dx = gx - u.x, dy = gy - u.y, d = hypot(dx, dy), here = this.tile(u.x, u.y); let v = (sp || this.sp(u).spd) * DT * (this.ter[here] === 2 ? .6 : 1); u.mv = 1;
    if (d <= v + .02) { u.x = gx; u.y = gy; u.pi++; if (u.pi >= u.path.length) { u.mv = 0; return true; } return false; }
    const nx = u.x + dx / d * v, ny = u.y + dy / d * v, nk = this.tile(nx, ny);
    if (nk !== here && !this.open(nk, u.o)) { const oc = this.occ[nk], b = oc && this.byId.get(oc); if (b && isMil(u.t) && u.k !== 'explore' && !this.ally(b.o, u.o)) { u.breach = b.id; u.mv = 0; return false; } if (this.open(here, u.o)) { /* caught on a corner: step back towards the middle of this tile and look again */ const ox = (here % N + .5 - u.x) * .4, oy = ((here / N | 0) + .5 - u.y) * .4; u.x += ox; u.y += oy; u.path = null; u.mv = 0; u.wait = this.t + .3; return false; } }
    u.x = nx; u.y = ny; u.f = atan2(dx, dy);
    if (this.t - u.st > 1.6) { if (hypot(u.x - u.sx, u.y - u.sy) < .35) { u.path = null; u.jam = (u.jam || 0) + 1; u.mv = 0; if (u.jam > 3) { u.jam = 0; return true; } return false; } u.jam = 0; u.st = this.t; u.sx = u.x; u.sy = u.y; }
    return false;
  }
  // soldiers shoulder past each other instead of standing in one spot
  nudge(u) { let ax = 0, ay = 0; const R = .46; this.around(u.x, u.y, R, q => { if (q === u) return; const dx = u.x - q.x, dy = u.y - q.y, d = hypot(dx, dy); if (d >= R) return; if (d < .01) { ax += sin(u.id * 9) * .3; ay += cos(u.id * 9) * .3; return; } const w = (R - d) / d * (q.mv && !u.mv ? .25 : .5) * (u.mv && !isMil(u.t) ? .3 : 1); ax += dx * w; ay += dy * w; }); if (!ax && !ay) return; const m = hypot(ax, ay), c = Math.min(m, .07) / m, x = u.x + ax * c, y = u.y + ay * c; if (this.open(this.tile(x, y), u.o)) { u.x = x; u.y = y; } }
  // pick a fight: nearest sensible enemy in sight
  seek(u, R) {
    const o = u.o, d = U[u.t]; let best = null, bs = 1e9; if (d.only !== 'bld') this.around(u.x, u.y, R, q => { if (q.hp <= 0 || this.ally(q.o, o)) return; const e = hypot(q.x - u.x, q.y - u.y); if (e > R || !this.sees(o, q.x, q.y)) return; let s = e; if (d.vs) for (const c of U[q.t].cls) if (d.vs[c]) s -= d.vs[c] * .15; if (q.t === 'villager') s += 1.5; if (d.rmin && e < d.rmin) s += 20; if (s < bs) { bs = s; best = q; } });
    if (best && d.cls[0] !== 'siege') return best; let bb = null, bd = 1e9; for (const b of this.blds) { if (this.ally(b.o, o) || b.hp <= 0) continue; const e = this.rectD(u, b); if (e > R || !(b.sk & 1 << o)) continue; let s = e + (B[b.t].wall ? 7 : b.t === 'farm' ? 4 : 0) - (B[b.t].shoot ? 2.5 : 0); if (s < bd) { bd = s; bb = b; } } if (d.cls[0] === 'siege' && bb && best) return bd < bs + 4 ? bb : best; return best || bb;
  }
  fight(u, e, chase) {
    const s = this.sp(u), d = U[u.t], far = this.rectD(u, e), reach = d.r ? s.r : .75; if (d.r && !this.sees(u.o, e.s ? clamp(u.x, e.x, e.x + e.s - .1) : e.x, e.s ? clamp(u.y, e.y, e.y + e.s - .1) : e.y) && !(e.s && e.sk & 1 << u.o)) { if (!chase) return 0; }
    if (far <= reach && !(d.rmin && far < d.rmin)) { u.path = null; u.mv = 0; u.f = atan2((e.s ? e.cx : e.x) - u.x, (e.s ? e.cy : e.y) - u.y); if (u.cd <= 0) { u.cd = s.rof; u.at = this.t; this.hit(u, e, s, d); } return 1; }
    if (!chase) return 0; const q = e.s ? [e.x, e.y, e.x + e.s - 1, e.y + e.s - 1] : [e.x | 0, e.y | 0, e.x | 0, e.y | 0]; const r = this.go(u, ...q, d.r ? Math.max(1, s.r - 1) : 1); if (r && !e.s && !d.r && far > reach && far < 1.8) { const a = atan2(e.x - u.x, e.y - u.y), v = s.spd * DT, x = u.x + sin(a) * v, y = u.y + cos(a) * v; if (this.open(this.tile(x, y), u.o)) { u.x = x; u.y = y; u.mv = 1; u.f = a; } } return r < 0 && far > reach + 1.2 ? -1 : 1;
  }
  hit(u, e, s, d) { const c = { o: u.o, id: u.id, atk: s.atk, vs: d.vs, am: s.am, pierce: d.pierce, x: u.x, y: u.y }; if (this.hero(u)) c.atk *= 1.15; if (d.r) { const q = e.s ? [e.cx, e.cy] : [e.x, e.y], D = hypot(q[0] - u.x, q[1] - u.y); this.proj.push({ x: u.x, y: u.y, x1: q[0], y1: q[1], t: 0, d: D / (d.splash ? 6.5 : 13) + .1, tg: d.splash ? 0 : e.id, sp: d.splash || 0, c, k: u.t === 'trebuchet' || u.t === 'catapult' ? 2 : u.t === 'skirm' ? 1 : 0 }); this.ev.push({ k: 'shot', x: u.x, y: u.y, big: !!d.splash }); } else { this.hurt(e, c); this.ev.push({ k: 'clash', x: e.s ? u.x : e.x, y: e.s ? u.y : e.y, b: !!e.s, ram: u.t === 'ram' }); } }
  hero(u) { if (!this.lords) return false; for (const l of this.lords) if (l.hp > 0 && !l.in && l.o === u.o && l !== u && hypot(l.x - u.x, l.y - u.y) < 6) return true; return false; }
  hurt(e, c) {
    if (e.hp <= 0) return; let a = c.atk; const isB = !!e.s, cls = isB ? ['bld'] : U[e.t].cls; if (c.vs) for (const k of cls) if (c.vs[k]) a += c.vs[k] * (c.am || 1); const arm = isB ? B[e.t].arm : this.sp(e).arm; let ar = arm[c.pierce ? 1 : 0] + (isB ? this.P[e.o].mod.barm : 0);
    if (!isB) { const dh = this.hAt(c.x, c.y) - this.hAt(e.x, e.y); if (dh > .45) a *= 1.25; else if (dh < -.45) a *= .85; } a = Math.max(1, a - ar); if (!isB && this.terr[this.tile(e.x, e.y)] === e.o) a *= .9; if (isB && e.p < 1) a *= 1.5;
    e.hp -= a; e.hurt = this.t; const p = this.P[e.o]; if (!p.al || this.t - p.al > 9) { p.al = this.t; this.ev.push({ k: 'alarm', o: e.o, x: isB ? e.cx : e.x, y: isB ? e.cy : e.y, t: e.t, by: c.o }); } p.hx = isB ? e.cx : e.x; p.hy = isB ? e.cy : e.y; p.hb = c.o;
    if (e.hp <= 0) { const k = this.P[c.o]; if (isB) { k.stats.razed++; this.drop(e, false, c.o); } else { k.stats.kills++; this.kill(e, c.o); } return; }
    if (!isB) { const q = this.byId.get(c.id); if (q && !q.s && !this.ally(q.o, e.o)) { if (isMil(e.t) && U[e.t].only !== 'bld' && (e.k === 'idle' || (e.k === 'amove' && !e.tg))) { if (e.k === 'idle') { if (e.hx === undefined) { e.hx = e.x; e.hy = e.y; } } e.tg = q.id; } else if (e.t === 'villager' && e.k === 'idle' && !U[q.t].r) { e.k = 'atk'; e.tg = q.id; } } }
  }
  kill(u, by, quiet) {
    this.dirty = 1; this.byId.delete(u.id); this.P[u.o].stats.lost++; const r = this.relics.find(r => r.by === u.id); if (r) { r.by = 0; r.x = u.x; r.y = u.y; } if (u.in) return; this.ev.push({ k: 'die', u: u.t, o: u.o, x: u.x, y: u.y, f: u.f, quiet });
    if (u.t === 'lord') { const p = this.P[u.o]; p.back = this.t + 75; this.ev.push({ k: 'lordFell', o: u.o }); }
  }
  drop(b, quiet, by) { b.hp = 0; this.dirty = 1; this.byId.delete(b.id); this.stampB(b, 0); this.bldV++; this.reclaim = 1; if (b.g) { const g = b.g; for (const id of g) { const u = this.byId.get(id); if (u) { u.in = 0; const f = this.freeNear(b.cx, b.cy, u.o); u.x = u.px = f[0]; u.y = u.py = f[1]; u.k = 'idle'; } } b.g = []; } for (const r of this.relics) if (r.in === b.id) { r.in = 0; r.x = b.cx; r.y = b.cy; } if (!quiet) this.ev.push({ k: 'raze', t: b.t, o: b.o, x: b.cx, y: b.cy, s: b.s, by }); }
  findRes(u, kind, x, y, R, skip) {
    // breadth first over walkable ground, so the answer can always be reached
    const N = this.N, sn = ++this.sn, st = this.stamp, q = []; let s = this.tile(x, y); const ok = k => kind === 9 ? this.rk[k] === 2 || this.rk[k] === 5 : this.rk[k] === kind; if (s < 0) return null; q.push(s); st[s] = sn; let n = 0; const lim = R * R * 3.5; while (n < q.length && n < lim) { const k = q[n++], a = k % N, b = k / N | 0; for (let d = 0; d < 8; d++) { const i = a + D8[d][0], j = b + D8[d][1]; if (i < 0 || j < 0 || i >= N || j >= N) continue; const c = j * N + i; if (st[c] === sn) continue; st[c] = sn; if (ok(c) && !(skip && skip.has(c)) && !(u.bad === c && this.t < u.badT)) { const t = this.terr[c]; if (t < 0 || this.ally(t, u.o) || n < 60) return c; } if (d < 4 && (this.open(c, u.o) || (this.occ[c] && Math.abs(i - (x | 0)) < 3 && Math.abs(j - (y | 0)) < 3))) q.push(c); } } return null;
  }
  crowd(k) { let n = 0; const N = this.N; this.around(k % N + .5, (k / N | 0) + .5, 1.6, q => { if (q.k === 'gather' && q.gi === k) n++; }); return n; }
  dropFor(u, r) { let best = null, bd = 1e9; for (const b of this.blds) if (b.o === u.o && b.p >= 1 && B[b.t].drop && B[b.t].drop[r]) { const d = this.rectD(u, b); if (d < bd) { bd = d; best = b; } } return best; }
  again(u) { if (u.gk === 9 || u.gk === undefined) { const f = this.byId.get(u.fm); if (f && f.t === 'farm' && (!f.w || f.w === u.id || !this.byId.get(f.w))) return this.farm(u, f); } if (u.gk) { const k = (u.gi >= 0 ? this.findRes(u, u.gk, u.gi % this.N, u.gi / this.N | 0, 9) : null) ?? this.findRes(u, u.gk, u.x, u.y, 12); if (k != null) { u.k = 'gather'; u.gi = k; u.gk = this.rk[k]; u.path = null; } else this.stop(u); } }
  put(u) { const p = this.P[u.o]; p.res[u.cr] += u.ca; p.stats.got[u.cr] += u.ca; u.ca = 0; }
  rate(u, kind) { const p = this.P[u.o], r = kind === 9 ? 0 : RK_RES[kind]; return (kind === 9 ? FARM_RATE * (1 + p.mod.farm) : GATHER[kind] * (1 + p.mod[RES[r]])) * (p.human ? 1 : this.dif(p).gather * p.strength); }
  unit(u) {
    if (u.in) return; u.cd -= DT; if (this.tick % 3 === u.id % 3) this.nudge(u);
    if (u.breach) { const b = this.byId.get(u.breach); if (!b || u.k === 'move' && !u.path) { u.breach = 0; u.path = null; } else if (this.rectD(u, b) < (U[u.t].r || 0) + 1.2) { this.fight(u, b, 0); if (U[u.t].r && this.rectD(u, b) > this.sp(u).r) u.breach = 0; return; } else u.breach = 0; }
    const f = this['u_' + u.k]; if (f) f.call(this, u); else u.k = 'idle';
  }
  u_idle(u) {
    u.mv = 0; if (u.t === 'villager') { if (u.ca && u.cr !== undefined && !this.P[u.o].human) { } return; } if (u.t === 'monk') return this.tend(u); if (u.gd) return this.onGuard(u);
    const e = u.tg && this.byId.get(u.tg); if (e && e.hp > 0 && !this.ally(e.o, u.o)) { const hx = u.hx ?? u.x, hy = u.hy ?? u.y; if (u.hold ? this.fight(u, e, 0) !== 1 : (hypot(u.x - hx, u.y - hy) > 9 || this.fight(u, e, 1) < 0 || (!e.s && !this.sees(u.o, e.x, e.y)))) { u.tg = 0; u.path = null; } return; }
    u.tg = 0; if ((u.th -= DT) <= 0) { u.th = .5; const q = this.seek(u, u.hold ? Math.max(this.sp(u).r, 1.5) : Math.max(6, this.sp(u).r + 1.5)); if (q && !(q.s && !u.w && this.P[u.o].human && !U[u.t].r)) { u.tg = q.id; if (u.hx === undefined) { u.hx = u.x; u.hy = u.y; } return; } }
    if (u.hx !== undefined) { if (hypot(u.x - u.hx, u.y - u.hy) < (u.ff === undefined ? .8 : .3)) { u.hx = u.hy = undefined; u.path = null; if (u.ff !== undefined) u.f = u.ff; } else { u.fx = u.hx; u.fy = u.hy; if (this.go(u, u.hx | 0, u.hy | 0, u.hx | 0, u.hy | 0, 0)) { u.hx = u.hy = u.fx = undefined; if (u.ff !== undefined) u.f = u.ff; } } }
  }
  tend(u) { // monks mend whoever is hurt nearby
    if ((u.th -= DT) > 0 && !u.tg) return; u.th = .6; let e = u.tg && this.byId.get(u.tg); if (!e || e.hp >= this.sp(e).hp || hypot(e.x - u.x, e.y - u.y) > 7) { e = null; let bd = 1e9; this.around(u.x, u.y, 6, q => { if (q !== u && this.ally(q.o, u.o) && q.hp < this.sp(q).hp && !U[q.t].cls.includes('siege')) { const d = hypot(q.x - u.x, q.y - u.y); if (d < bd) { bd = d; e = q; } } }); u.tg = e ? e.id : 0; if (!e) return; } u.f = atan2(e.x - u.x, e.y - u.y); e.hp = Math.min(this.sp(e).hp, e.hp + 2.6 * DT * (1 + this.P[u.o].mod.heal)); u.at = this.t; u.th = 0;
  }
  u_move(u) { u.fx = u.x1; u.fy = u.y1; if (this.go(u, u.x1 | 0, u.y1 | 0, u.x1 | 0, u.y1 | 0, 0)) { u.fx = undefined; this.stop(u); if (u.ff !== undefined) u.f = u.ff; } }
  // a scout on its own: heads for the nearest big patch nobody has seen, keeps clear of anything that shoots
  explore(us, on) { for (const u of us) if (u.t === 'scout' && !u.in && on !== (u.k === 'explore')) { this.stop(u); u.hold = false; u.gd = undefined; u.breach = 0; u.xd = on ? [] : undefined; u.x1 = u.xc = undefined; if (on) u.k = 'explore'; } }
  unseen(o, x, y) { const N = this.N, bit = 1 << o; let n = 0; for (let j = Math.max(0, y - 4); j <= Math.min(N - 1, y + 4); j++) for (let i = Math.max(0, x - 4); i <= Math.min(N - 1, x + 4); i++) if (!(this.seen[j * N + i] & bit)) n++; return n; }
  u_explore(u) {
    const o = u.o, N = this.N; if (!u.xd) u.xd = []; if (u.hp < this.sp(u).hp * .4) return this.scoutHome(u, 'hurt');
    const look = this.tick % 4 === u.id % 4; let bad = null, scare = null;
    if (look || u.x1 === undefined) { bad = this.perils(o); let sd = 0; for (const q of bad) { const d = q[2] - hypot(q[0] - u.x, q[1] - u.y); if (d > sd) { sd = d; scare = q; } } }
    if (look && scare && this.t > (u.xh || 0)) { // too close: turn round and ride straight away from it
      const d = hypot(u.x - scare[0], u.y - scare[1]) || 1, f = this.freeNear(clamp(u.x + (u.x - scare[0]) / d * 7, 2, N - 3), clamp(u.y + (u.y - scare[1]) / d * 7, 2, N - 3), o); if (u.xc !== undefined) u.xd.push(u.xc); u.xc = undefined; u.path = null; u.x1 = f[0]; u.y1 = f[1]; u.xh = this.t + 1.5;
    }
    if (u.x1 !== undefined && !(u.xc !== undefined && this.tick % 10 === u.id % 10 && this.unseen(o, u.x1 | 0, u.y1 | 0) < 5)) { if (!this.go(u, u.x1 | 0, u.y1 | 0, u.x1 | 0, u.y1 | 0, 1)) return; if (u.xc !== undefined) u.xd.push(u.xc); }
    if (this.bud < 0) { u.mv = 0; return; } if (!bad) bad = this.perils(o);
    // how near the straight way there passes to trouble
    const risky = (x, y) => bad.some(q => { const ax = x - u.x, ay = y - u.y, k = clamp(((q[0] - u.x) * ax + (q[1] - u.y) * ay) / (ax * ax + ay * ay || 1), 0, 1); return hypot(u.x + ax * k - q[0], u.y + ay * k - q[1]) < q[2]; });
    const pals = this.units.filter(q => q !== u && q.o === o && q.k === 'explore' && q.x1 !== undefined); let best = null, bs = 0;
    for (let y = 2; y < N - 1; y += 3) for (let x = 2; x < N - 1; x += 3) {
      const n = this.unseen(o, x, y); if (n < 12 || u.xd.some(k => hypot(k % N - x, (k / N | 0) - y) < 4) || bad.some(q => hypot(q[0] - x, q[1] - y) < q[2] + 1)) continue;
      let v = n / (hypot(x - u.x, y - u.y) + 7); if (v <= bs) continue; for (const q of pals) if (hypot(q.x1 - x, q.y1 - y) < 14) v *= .4; if (risky(x, y)) v *= .15; if (v <= bs) continue; const f = this.freeNear(x + .5, y + .5, o, 4); if (!this.open(this.tile(f[0], f[1]), o)) continue; bs = v; best = [f[0], f[1], y * N + x];
    }
    u.path = null; if (!best) return this.scoutHome(u, 'done'); u.x1 = best[0]; u.y1 = best[1]; u.xc = best[2];
  }
  // what a scout should keep away from, as far as its side can tell: [x, y, how far]
  perils(o) { const l = []; for (const b of this.blds) if (B[b.t].shoot && b.p >= 1 && b.sk & 1 << o && !this.ally(b.o, o)) l.push([b.cx, b.cy, B[b.t].shoot.r + b.s / 2 + 1.5]); for (const q of this.units) if (isMil(q.t) && q.hp > 0 && !q.in && U[q.t].only !== 'bld' && !this.ally(q.o, o) && this.sees(o, q.x, q.y)) l.push([q.x, q.y, (U[q.t].r || 1) + 2.5]); return l; }
  scoutHome(u, why) { const h = this.P[u.o].home, f = this.freeNear(h[0] + 3, h[1] + 3, u.o); this.stop(u); u.xd = u.xc = undefined; u.k = 'move'; u.x1 = f[0]; u.y1 = f[1]; this.ev.push({ k: 'scouted', o: u.o, id: u.id, why, x: u.x, y: u.y }); }
  u_amove(u) {
    const there = () => { u.fx = u.x1; u.fy = u.y1; if (this.go(u, u.x1 | 0, u.y1 | 0, u.x1 | 0, u.y1 | 0, 0, u.pace)) { u.fx = undefined; if (u.pa) this.turn(u); else { this.stop(u); if (u.ff !== undefined) u.f = u.ff; } } }; if (u.t === 'monk') return there();
    if (u.pa) { const d = this.astray(u); if (d > 12) { if (!u.pa.far) { u.pa.far = 1; u.tg = 0; u.path = null; } } else if (d < 7) u.pa.far = 0; if (u.pa.far) return there(); }
    const e = u.tg && this.byId.get(u.tg); if (e && e.hp > 0 && !this.ally(e.o, u.o) && (e.s || this.sees(u.o, e.x, e.y)) && this.rectD(u, e) < Math.max(9, this.sp(u).r + 3)) { u.fx = undefined; if (this.fight(u, e, 1) >= 0) { if (e.s && (u.th -= DT) <= 0) { u.th = 1; const q = this.seek(u, 5); if (q && !q.s) { u.tg = q.id; u.path = null; } } return; } } if (u.tg) { u.tg = 0; u.path = null; }
    if ((u.th -= DT) <= 0) { u.th = .45; const q = this.seek(u, Math.max(6.5, this.sp(u).r + 1)); if (q && !(q.s && (B[q.t].wall && !u.only || u.pa && !U[u.t].only))) { u.tg = q.id; u.path = null; if (!u.pa) u.pace = 0; return; } }
    there();
  }
  u_atk(u) { const e = this.byId.get(u.tg); if (!e || e.hp <= 0 || this.ally(e.o, u.o) || (!e.s && !this.sees(u.o, e.x, e.y))) { const w = e && e.hp > 0; this.stop(u); if (w) { u.k = 'amove'; u.x1 = e.x; u.y1 = e.y; } else if (u.t === 'villager') this.again(u); return; } if (this.fight(u, e, 1) < 0) this.stop(u); }
  u_conv(u) {
    const e = this.byId.get(u.tg); if (!e || e.hp <= 0 || this.ally(e.o, u.o) || e.t === 'lord') return this.stop(u); if (this.t < (u.rest || 0)) { u.mv = 0; return; } const d = hypot(e.x - u.x, e.y - u.y), r = this.sp(u).r; if (d > r) { if (u.ch > 0 && d < r + 2.5) { u.ch += DT * .5; return; } u.ch = 0; if (this.go(u, e.x | 0, e.y | 0, e.x | 0, e.y | 0, r - 1) < 0) this.stop(u); return; }
    u.mv = 0; u.path = null; u.f = atan2(e.x - u.x, e.y - u.y); u.at = this.t; u.ch += DT; if (u.ch > 4.5 && this.rnd() < .022) { this.ev.push({ k: 'turned', x: e.x, y: e.y, o: u.o, from: e.o, t: e.t }); e.o = u.o; this.stop(e); e.w = 0; e.gk = undefined; const s = this.sp(e); e.hp = Math.min(e.hp, s.hp); u.rest = this.t + 28; this.stop(u); }
  }
  u_gather(u) {
    const r = RK_RES[u.gk], p = this.P[u.o]; if (u.ca && u.cr !== r) u.ca = 0; u.cr = r; const full = CARRY * (1 + p.mod.carry);
    if (u.ca >= full || (u.ca > 0 && u.home)) { const b = this.dropFor(u, r); if (!b) { u.mv = 0; return; } const a = this.go(u, b.x, b.y, b.x + b.s - 1, b.y + b.s - 1, 1); if (a) { if (a > 0 || this.rectD(u, b) < 1.6) { this.put(u); u.home = 0; } else u.wait = this.t + 2; } return; }
    const k = u.gi, N = this.N; if (!(k >= 0) || this.rk[k] !== u.gk || !(this.ra[k] > 0)) { const q = this.findRes(u, u.gk, k % N, k / N | 0, 7) ?? this.findRes(u, u.gk, u.x, u.y, 11); u.path = null; if (q == null) { if (u.ca > 0) { u.home = 1; u.gi = -1; return; } const g = u.gk; this.stop(u); u.mv = 0; u.gk = g; return; } u.gi = q; return; }
    const x = k % N, y = k / N | 0; if (Math.max(Math.abs((u.x | 0) - x), Math.abs((u.y | 0) - y)) <= 1 && !u.path) { u.mv = 0; u.f = atan2(x + .5 - u.x, y + .5 - u.y); u.at = this.t; const g = Math.min(this.rate(u, u.gk) * DT, this.ra[k]); u.ca += g; u.acc = (u.acc || 0) + g; while (u.acc >= 1) { u.acc--; this.ra[k]--; } if (this.ra[k] <= 0) { this.rk[k] = 0; this.ra[k] = 0; this.resV++; this.ev.push({ k: 'spent', x: x + .5, y: y + .5, r: u.gk }); } return; }
    const a = this.go(u, x, y, x, y, 1); if (a < 0) { u.bad = k; u.badT = this.t + 25; const q = this.findRes(u, u.gk, u.x, u.y, 12); if (q == null) this.stop(u); else u.gi = q; } else if (a > 0 && this.crowd(k) > 4) { const q = this.findRes(u, u.gk, x, y, 5, new Set([k])); if (q != null) u.gi = q; }
  }
  u_farm(u) {
    const b = this.byId.get(u.tg), p = this.P[u.o]; if (!b || b.t !== 'farm' || b.o !== u.o || (b.w && b.w !== u.id && this.byId.get(b.w) && this.byId.get(b.w).tg === b.id)) { this.stop(u); const f = this.freeFarm(u); if (f) this.farm(u, f); return; } b.w = u.id; if (b.p < 1) { u.k = 'build'; return; } if (u.ca && u.cr !== 0) u.ca = 0; u.cr = 0; u.gk = 9; u.fm = b.id;
    if (u.ca >= CARRY * (1 + p.mod.carry)) { const h = this.dropFor(u, 0); if (!h) return; if (this.go(u, h.x, h.y, h.x + h.s - 1, h.y + h.s - 1, 1)) this.put(u); return; }
    if (b.food <= 0) { /* no wood to replant: the field still gives a little */ if (p.res[1] >= RESEED) { p.res[1] -= RESEED; b.food = p.mod.farmfood; } }
    if (this.rectD(u, b) > .05 || u.path) { this.go(u, b.x + (u.id & 1), b.y + (u.id >> 1 & 1), b.x + (u.id & 1), b.y + (u.id >> 1 & 1), 0); return; } u.mv = 0; u.at = this.t; const g = this.rate(u, 9) * DT * (b.food > 0 ? 1 : .3); b.food = Math.max(0, b.food - g); u.ca += g; if ((u.th -= DT) < 0) { u.th = 4 + this.rnd() * 3; const nx = b.x + .4 + this.rnd() * 1.2, ny = b.y + .4 + this.rnd() * 1.2; u.f = atan2(nx - u.x, ny - u.y); u.x += (nx - u.x) * .15; u.y += (ny - u.y) * .15; }
  }
  freeFarm(u, R = 14) { let best = null, bd = R; for (const b of this.blds) if (b.o === u.o && b.t === 'farm') { const w = b.w && this.byId.get(b.w); if (w && w !== u && (w.tg === b.id || w.fm === b.id && w.k === 'enter')) continue; const d = hypot(b.cx - u.x, b.cy - u.y); if (d < bd) { bd = d; best = b; } } return best; }
  u_build(u) {
    const b = this.byId.get(u.tg); if (!b || b.o !== u.o && !this.ally(b.o, u.o)) return this.nextJob(u, b); const max = this.bhp(b); if (b.p >= 1 && b.hp >= max) return this.nextJob(u, b);
    if (this.rectD(u, b) > 1.15 || u.path) { const a = this.go(u, b.x, b.y, b.x + b.s - 1, b.y + b.s - 1, B[b.t].walk ? 0 : 1); if (a < 0 && this.rectD(u, b) > 1.5) u.q && u.q.length ? this.nextJob(u) : this.stop(u); return; } u.mv = 0; u.at = this.t; u.f = atan2(b.cx - u.x, b.cy - u.y);
    if (b.p < 1) { const k = b.nb > 1 ? powr(b.nb, -.28) : 1, g = DT / B[b.t].t * k * (B[b.t].wall && this.P[u.o].house === 'tor' ? 1.3 : 1) * (this.P[u.o].human ? 1 : 1); b.hp = Math.min(max, b.hp + g * max * .92); b.p += g; b.nc = (b.nc || 0) + 1; if (b.p >= 1) { b.p = 1; this.finish(b, u); } }
    else { const c = B[b.t].cost, p = this.P[u.o], tot = c[1] + c[3] + c[2], f = DT * 14 / max; if (p.res[1] < 1) return; p.res[c[3] > c[1] ? 3 : 1] = Math.max(0, p.res[c[3] > c[1] ? 3 : 1] - tot * .4 * f); b.hp = Math.min(max, b.hp + DT * 14); }
  }
  finish(b, u) { const p = this.P[b.o]; b.age = p.age; p.stats.built++; p.stats.made[b.t] = (p.stats.made[b.t] || 0) + 1; this.bldV++; if (B[b.t].claim) this.reclaim = 1; this.ev.push({ k: 'built', t: b.t, o: b.o, x: b.cx, y: b.cy, id: b.id }); this.popAll(); }
  nextJob(u, b) { // after raising something, carry on with whatever it was for
    const l = u.q, work = b && ['farm', 'lumber', 'mine', 'mill'].includes(b.t) ? b.id : u.qw; this.stop(u); u.qw = undefined; while (l && l.length) { const c = this.byId.get(l.shift()); if (c && this.todo(c, u.o)) { u.k = 'build'; u.tg = c.id; u.q = l; u.qw = work; return; } } if (work) b = this.byId.get(work) || b;
    let q = null, bd = 11; for (const c of this.blds) if (c.o === u.o && c.p < 1) { const d = this.rectD(u, c); if (d < bd) { bd = d; q = c; } } if (q) { u.k = 'build'; u.tg = q.id; return; }
    if (b) { if (b.t === 'farm' && b.hp > 0) { const f = !b.w || !this.byId.get(b.w) || b.w === u.id ? b : this.freeFarm(u, 8); if (f) return this.farm(u, f); } const kinds = { lumber: [1], mine: [3, 4], mill: [2, 5], hall: [2, 5, 1] }[b.t]; if (kinds) for (const k of kinds) { const g = this.findRes(u, k, b.cx, b.cy, 7); if (g != null) { u.k = 'gather'; u.gk = k; u.gi = g; return; } } } if (u.gk) this.again(u);
  }
  u_enter(u) { const b = this.byId.get(u.tg); if (!b || !b.g || b.p < 1 || b.g.length >= B[b.t].hold || !this.ally(b.o, u.o)) { this.stop(u); return; } const a = this.go(u, b.x, b.y, b.x + b.s - 1, b.y + b.s - 1, 1); if (a || this.rectD(u, b) < .9) { if (u.ca && B[b.t].drop) this.put(u); b.g.push(u.id); u.in = b.id; u.path = null; u.mv = 0; } }
  u_relic(u) {
    const mine = this.relics.find(r => r.by === u.id); if (mine) { let b = null, bd = 1e9; for (const q of this.blds) if (q.o === u.o && q.t === 'abbey' && q.p >= 1) { const d = this.rectD(u, q); if (d < bd) { bd = d; b = q; } } if (!b) { u.mv = 0; return; } const a = this.go(u, b.x, b.y, b.x + b.s - 1, b.y + b.s - 1, 1, .85); if (a && this.rectD(u, b) < 1.6) { mine.by = 0; mine.in = b.id; mine.o = u.o; this.ev.push({ k: 'relic', o: u.o, x: b.cx, y: b.cy }); this.stop(u); } return; }
    const r = this.relics.find(r => r.id === u.tg); if (!r || r.by || r.in) return this.stop(u); const a = this.go(u, r.x | 0, r.y | 0, r.x | 0, r.y | 0, 1); if (a > 0) { r.by = u.id; u.path = null; this.ev.push({ k: 'relicUp', o: u.o, x: r.x, y: r.y }); } else if (a < 0) this.stop(u);
  }
  // ---------- buildings ----------
  bld(b) {
    const d = B[b.t], p = this.P[b.o]; b.nb = b.nc || 0; b.nc = 0; if (b.p < 1) return; if (p.none) return;
    if (d.shoot && (b.cd -= DT) <= 0) { const s = d.shoot, r = s.r + p.mod.range * .8 + (p.house === 'bough' ? .3 : 0), es = []; this.around(b.cx, b.cy, r + d.s / 2, q => { if (q.hp > 0 && !this.ally(q.o, b.o)) { const e = this.rectD(q, b); if (e <= r && this.sees(b.o, q.x, q.y)) es.push([e + (U[q.t].cls[0] === 'siege' ? 6 : 0), q]); } }); if (es.length) { es.sort((a, c) => a[0] - c[0]); b.cd = s.rof; const n = Math.min(12, s.n + Math.floor(b.g.length * (b.t === 'hall' ? .45 : .7))); for (let i = 0; i < n; i++) { const e = es[i % Math.min(es.length, 4)][1]; this.proj.push({ x: b.cx, y: b.cy, up: d.s > 2 ? 2.6 : 2.2, x1: e.x, y1: e.y, t: -i * .07, d: hypot(e.x - b.cx, e.y - b.cy) / 13 + .1, tg: e.id, sp: 0, c: { o: b.o, id: b.id, atk: (s.atk + p.mod.shot) * (1 + p.mod.tower), pierce: 1, x: b.cx, y: b.cy, vs: { cav: 1 } }, k: 0 }); } this.ev.push({ k: 'shot', x: b.cx, y: b.cy }); } else b.cd = .4; }
    if (!b.q.length) return; let qi = 0; if (p.pop >= p.cap) { while (qi < b.q.length && U[b.q[qi].id]) b.q[qi++].stall = 1; if (qi >= b.q.length) return; } const e = b.q[qi]; e.stall = 0; e.p += DT / e.t * (p.human ? 1 : Math.min(1.25, this.dif(p).gather * p.strength)); if (e.p < 1) return; b.q.splice(qi, 1);
    if (U[e.id]) { const a = b.rx !== undefined ? atan2(b.ry - b.cy, b.rx - b.cx) : 1 + this.rnd(), f = this.freeNear(b.cx + cos(a) * (b.s / 2 + .6), b.cy + sin(a) * (b.s / 2 + .6), b.o), u = this.addU(b.o, e.id, f[0], f[1]); p.pop++; p.stats.trained++; p.stats.made[e.id] = (p.stats.made[e.id] || 0) + 1; this.ev.push({ k: 'trained', o: b.o, t: e.id, id: u.id }); if (b.rx !== undefined) this.toFlag(u, b); return; }
    if (e.id[0] === '@') return this.ageUp(p, e.id.slice(1)); p.tech[e.id] = 1; this.retech(p); this.ev.push({ k: 'tech', o: b.o, t: e.id });
  }
  retech(p) { const old = p.st, f = {}; for (const t in old) f[t] = old[t].hp; p.st = {}; const ob = p.mod.bhp; this.restat(p); for (const u of this.units) if (u.o === p.i) u.hp += p.st[u.t].hp - f[u.t]; if (p.mod.bhp !== ob) for (const b of this.blds) if (b.o === p.i) b.hp *= (1 + p.mod.bhp) / (1 + ob); this.reclaim = 1; }
  ageUp(p, ch) { p.age++; p.chart.push(ch); for (const b of this.blds) if (b.o === p.i) b.age = p.age; this.retech(p); this.bldV++; if (ch === 'coin') p.res[2] += 600; if (ch === 'spear') this.gift(p.i, { spear: 4 }); this.ev.push({ k: 'age', o: p.i, age: p.age }); }
  toFlag(u, b) { const k = this.tile(b.rx, b.ry); if (u.t === 'villager') { if (this.rk[k] || b.rk) { const g = this.rk[k] ? k : this.findRes(u, b.rk, b.rx, b.ry, 8); if (g != null) return this.gather([u], g); } const fb = this.byId.get(this.fo[k]); if (fb && fb.o === u.o) { const f = this.freeFarm(u, 20); if (f) return this.farm(u, f); } const c = this.byId.get(this.occ[k]); if (c && c.o === u.o && c.p < 1) return this.build([u], c); } u.k = isMil(u.t) ? 'amove' : 'move'; const f = this.freeNear(b.rx, b.ry, u.o); u.x1 = f[0]; u.y1 = f[1]; }
  gift(o, un) { const p = this.P[o], h = this.blds.find(b => b.o === o && b.t === 'hall') || { cx: p.home[0], cy: p.home[1], s: 3 }, out = []; for (const t in un) for (let i = 0; i < un[t]; i++) { const a = this.rnd() * 6.28, f = this.freeNear(h.cx + cos(a) * 3, h.cy + sin(a) * 3, o); out.push(this.addU(o, t, f[0], f[1])); } return out; }
  // a scripted column: marches on the nearest thing of its target's and keeps going
  wave(o, un, on) { const p = this.P[o], out = []; const s = this.freeNear(p.home[0] + .5, p.home[1] + 3.5, o); for (const t in un) for (let i = 0; i < un[t]; i++) { const f = this.freeNear(s[0] + this.rnd() * 4 - 2, s[1] + this.rnd() * 4 - 2, o), u = this.addU(o, t, f[0], f[1]); u.w = on + 1; out.push(u); } return out; }
  // ---------- arrows and stones ----------
  fly() { if (!this.proj.length) return; for (const q of this.proj) { q.t += DT; if (q.t < q.d) continue; q.done = 1; if (q.sp) { this.ev.push({ k: 'boom', x: q.x1, y: q.y1 }); this.around(q.x1, q.y1, q.sp + .3, e => { const d = hypot(e.x - q.x1, e.y - q.y1); if (d < q.sp + .3 && e.hp > 0) { const f = this.ally(e.o, q.c.o) ? .25 : 1 - d / (q.sp + .3) * .5; this.hurt(e, { ...q.c, vs: null, atk: q.c.atk * f }); } }); const k = this.tile(q.x1, q.y1), b = k >= 0 && (this.byId.get(this.occ[k]) || this.byId.get(this.fo[k])); if (b && !this.ally(b.o, q.c.o)) this.hurt(b, q.c); } else { const e = this.byId.get(q.tg); if (e && !e.in) this.hurt(e, q.c); } } this.proj = this.proj.filter(q => !q.done); }
  // ---------- keeping a battle ----------
  save() { const pk = a => { let s = ''; const u = new Uint8Array(a.buffer, a.byteOffset, a.byteLength); for (let i = 0; i < u.length; i += 8192) s += String.fromCharCode.apply(null, u.subarray(i, i + 8192)); return btoa(s); }; const r = { v: 1 }; for (const k of ['o', 't', 'tick', 'rs', 'nid', 'N', 'units', 'blds', 'relics', 'sites', 'starts', 'P', 'diff', 'me', 'dom', 'over', 'landAll', 'camp', 'md']) r[k] = this[k]; for (const k of ['ter', 'rk', 'terr', 'seen', 'ra', 'h']) r['_' + k] = pk(this[k]); return JSON.stringify(r, (k, v) => typeof v === 'number' && !Number.isInteger(v) ? Math.round(v * 1000) / 1000 : k === 'path' || k === 'st' || k === 'mod' ? undefined : v); }
  static load(t) { const r = typeof t === 'string' ? JSON.parse(t) : t, s = new Sim(); if (r.v !== 1 || !r.units) return null; for (const k in r) if (k[0] !== '_') s[k] = r[k]; const un = (b, T) => { const q = atob(b), u = new Uint8Array(q.length); for (let i = 0; i < q.length; i++) u[i] = q.charCodeAt(i); return new T(u.buffer); }; s.ter = un(r._ter, Uint8Array); s.rk = un(r._rk, Uint8Array); s.terr = un(r._terr, Int8Array); s.seen = un(r._seen, Uint8Array); s.ra = un(r._ra, Int16Array); s.h = un(r._h, Float32Array); s.proj = []; s.ev = []; s.rs = (s.rs ?? Math.random() * 4294967296) | 0; s.init(); s.P.forEach(p => { p.st = {}; s.restat(p); }); for (const u of s.units) { u.path = null; u.px = u.x; u.py = u.y; } s.link(); s.look(); return s; }
}

// ---------- making a map ----------
function genMap(S, o) {
  const N = S.N, r = rngOf(o.seed), M = N * N, w = N + 1, type = o.map, np = o.players.length;
  const lat = Array.from({ length: 4096 }, () => r()), vn = (x, y, s) => { x = x / s + 50; y = y / s + 50; const i = Math.floor(x), j = Math.floor(y), a = x - i, b = y - j, f = t => t * t * (3 - 2 * t), q = (c, d) => lat[(c * 73 + d * 151) & 4095]; return (q(i, j) * (1 - f(a)) + q(i + 1, j) * f(a)) * (1 - f(b)) + (q(i, j + 1) * (1 - f(a)) + q(i + 1, j + 1) * f(a)) * f(b); };
  // starts: given, or spread round the rim with the player somewhere different each time
  const a0 = r() * 6.28; S.starts = o.at ? o.at.map(p => ({ x: Math.round(p[0] * N), y: Math.round(p[1] * N) })) : Array.from({ length: np }, (_, i) => { const a = a0 + i / np * 6.283, R = N * .5 - 12.5, c = cos(a), s = sin(a), m = Math.max(Math.abs(c), Math.abs(s)); return { x: Math.round(N / 2 + c / m * R * .97), y: Math.round(N / 2 + s / m * R * .97) }; });
  if (type === 'fords' && !o.at) { const e = np === 2 ? [[.22, .22], [.78, .78]] : np === 3 ? [[.78, .78], [.2, .3], [.42, .16]] : [[.84, .62], [.16, .38], [.62, .84], [.38, .16]]; const fl = r() < .5; S.starts = e.map(p => fl ? [1 - p[0], 1 - p[1]] : p).map(p => ({ x: clamp(Math.round(p[0] * N), 11, N - 12), y: clamp(Math.round(p[1] * N), 11, N - 12) })); }
  const sd = (x, y) => { let d = 1e9; for (const s of S.starts) d = Math.min(d, hypot(x - s.x, y - s.y)); return d; };
  const amp = { vale: 1.3, weald: 1.1, fords: 1.2, tors: 3.4 }[type];
  for (let j = 0; j < w; j++) for (let i = 0; i < w; i++) { let h = vn(i, j, 11) * .7 + vn(i + 99, j, 5) * .3; h = Math.max(0, h - .48) * 2.2; if (type === 'tors') h = Math.min(1, Math.round(h * 3.2) / 3.2 * .75 + h * .25); S.h[j * w + i] = h * amp * clamp((sd(i, j) - 6) / 6, 0, 1); }
  // water
  const riv = (x, y) => Math.abs((x + y - N) / 1.414 + sin((x - y) * .11 + lat[7] * 6) * 3.2 + sin((x - y) * .045) * 2.5); const fords = type === 'fords' ? [-.62, -.22, .2, .62].map((f, i) => f * N + (lat[i + 20] - .5) * 5) : [];
  for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) { const k = y * N + x; if (type === 'fords') { if (riv(x, y) < 2.3) S.ter[k] = fords.some(f => Math.abs(x - y - f) < 3.2) ? 2 : 1; } else if (type !== 'tors' && vn(x + 300, y, 9) > (type === 'vale' ? .8 : .84) && sd(x, y) > 11) S.ter[k] = 1; }
  for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) if (S.ter[y * N + x]) for (const [a, b] of [[0, 0], [1, 0], [0, 1], [1, 1]]) S.h[(y + b) * w + x + a] = S.ter[y * N + x] === 1 ? -.35 : -.12;
  const set = (x, y, k, m = 1) => { const q = S.tile(x, y); if (q < 0 || S.ter[q] || S.rk[q] || x < 1 || y < 1 || x >= N - 1 || y >= N - 1) return false; S.rk[q] = k; S.ra[q] = RK_AMT[k] * m; return true; };
  const clump = (x, y, k, n, m) => { let c = 0, q = [[x, y]], i = 0; while (q.length && c < n && i++ < 200) { const j = (k === 1 ? r() * r() : r()) * q.length | 0, [a, b] = q.splice(j, 1)[0]; if (sd(a, b) < 4.2 || !set(a, b, k, m)) continue; c++; for (const [dx, dy] of D8.slice(0, 4)) q.push([a + dx, b + dy]); } return c; };
  // everybody starts with the same things in different places
  S.starts.forEach((s, i) => { if (o.players[i].base === 'none') return; const a = r() * 6.28, put = (da, d, k, n, m) => { for (let t = 0; t < 24; t++) { const b = a + da + t * .27 * (t & 1 ? 1 : -1), dd = d + (t >> 3), x = Math.round(s.x + cos(b) * dd), y = Math.round(s.y + sin(b) * dd); if (x < 3 || y < 3 || x > N - 4 || y > N - 4 || S.ter[y * N + x] || S.rk[y * N + x]) continue; if (clump(x, y, k, n, m) >= n * .6) return; } }; put(0, 6, 2, 6); put(1.6, 7, 3, 5); put(3.1, 8, 4, 4); put(4.4, 7, 5, 4); put(2.3, 9, 1, 26); put(5.3, 9, 1, 26); put(.8, 10, 1, 22); });
  // woods
  const th = { vale: .64, weald: .5, fords: .6, tors: .62 }[type]; for (let y = 1; y < N - 1; y++) for (let x = 1; x < N - 1; x++) { const d = sd(x, y); if (d < 9.5) continue; const v = vn(x + 40, y + 70, 7) * .72 + vn(x, y + 200, 3) * .28; if (v > th + (d < 13 ? .08 : 0) && r() < .93) set(x, y, 1); else if (r() < .012) set(x, y, 1); }
  // seams and herds worth marching for
  const far = (n, k, c, m) => { for (let t = 0, g = 0; t < 400 && g < n; t++) { const x = 4 + r() * (N - 8) | 0, y = 4 + r() * (N - 8) | 0; if (sd(x, y) < 14 || S.ter[y * N + x]) continue; for (let j = -2; j <= 2; j++) for (let i = -2; i <= 2; i++) { const q = (y + j) * N + x + i; if (S.rk[q] === 1) { S.rk[q] = 0; S.ra[q] = 0; } } if (clump(x, y, k, c, m) >= c - 1) g++; } }; const big = (N / 64) * (N / 64), rich = type === 'tors' ? 1.7 : 1; far(Math.round(5 * big * rich), 3, 5, 1.3); far(Math.round(4 * big * rich), 4, 4, 1.2); far(Math.round(4 * big), 5, 4); far(Math.round(2 * big), 2, 5);
  // relics and marked sites
  const clearR = (x, y, R) => { for (let j = -R; j <= R; j++) for (let i = -R; i <= R; i++) { const q = S.tile(x + i, y + j); if (q >= 0 && hypot(i, j) <= R + .3) { S.rk[q] = 0; S.ra[q] = 0; } } };
  const open = (gap, avoid) => { for (let t = 0; t < 600; t++) { const x = 5 + r() * (N - 10) | 0, y = 5 + r() * (N - 10) | 0, d = sd(x, y); if (d < (t < 400 ? 14 : 11) || S.ter[y * N + x] || S.ter[S.tile(x + 1, y + 1)] || avoid.some(q => hypot(q.x - x, q.y - y) < gap * (t < 300 ? 1 : .6))) continue; return [x, y]; } return null; };
  for (let i = 0; i < (o.relics ?? 4); i++) { const p = open(N * .24, S.relics); if (!p) break; clearR(p[0], p[1], 1); S.relics.push({ id: 900000 + i, x: p[0] + .5, y: p[1] + .5, by: 0, in: 0 }); }
  for (const q of o.sites || []) for (let i = 0; i < q.n; i++) { const me = S.starts[0]; let b = null, bs = 1e9; for (let t = 0; t < 40; t++) { const p = open(N * .2, [...S.sites, ...S.relics]); if (!p) break; const d = Math.abs(hypot(p[0] - me.x, p[1] - me.y) - (17 + i * 5)); if (d < bs) { bs = d; b = p; } } if (b) { clearR(b[0], b[1], 2); S.sites.push({ k: q.what, x: b[0] + .5, y: b[1] + .5 }); } }
  // nothing may be cut off: dig a way through if it is
  const flood = () => { const s = new Uint8Array(M), q = [S.starts[0].y * N + S.starts[0].x]; s[q[0]] = 1; for (let i = 0; i < q.length; i++) { const a = q[i] % N, b = q[i] / N | 0; for (let d = 0; d < 4; d++) { const c = S.tile(a + D8[d][0], b + D8[d][1]); if (c >= 0 && !s[c] && S.ter[c] !== 1 && !S.rk[c]) { s[c] = 1; q.push(c); } } } return s; };
  const goals = [...S.starts.slice(1), ...S.relics, ...S.sites]; for (const g of goals) { const f = flood(); if (f[(g.y | 0) * N + (g.x | 0)]) continue; let x = g.x | 0, y = g.y | 0; const s = S.starts[0]; for (let i = 0; i < 200 && !f[y * N + x]; i++) { for (const [a, b] of [[0, 0], [1, 0], [0, 1]]) { const k = S.tile(x + a, y + b); if (k < 0) continue; S.rk[k] = 0; S.ra[k] = 0; if (S.ter[k] === 1) { S.ter[k] = 2; for (const [c, d] of [[0, 0], [1, 0], [0, 1], [1, 1]]) S.h[(y + b + d) * w + x + a + c] = -.12; } } if (Math.abs(s.x - x) > Math.abs(s.y - y)) x += Math.sign(s.x - x); else y += Math.sign(s.y - y); } }
}
