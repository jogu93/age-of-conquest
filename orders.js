// Every order a player can give. The interface never changes a battle itself: it calls Do.move(units, x, y, true) and so on.
// An order is packed as plain numbers and names, so the same words can be obeyed here at once or sent to a second phone too.
// To add one: write a method on Sim that takes what the letters say, then list it here.
// u units of yours, v one unit of yours, b a building of yours, a one of yours or an ally's, e any unit or building,
// n number, f yes or no, s short name, t list of tiles. '+' first: the method also wants to know which player asks.
const ORDERS = {
  move: 'unnf', attack: 'ue', gather: 'un', farms: 'ub', build: 'ua', chain: '+ua', garrison: 'ua', stop: '+u', stance: 'un', form: 'un', explore: 'uf', patrol: 'unn', bring: 'u', relic: 'vn',
  place: '+snnuf', wall: '+stuf', raze: 'b', queue: 'bs', unqueue: 'bns', rally: 'bnnn', leave: 'b', trade: '+nf', bell: '+f', resign: '+'
};
// what can be told in advance to be impossible, so a second phone need not be troubled. '' means fine
const DOUBT = {
  queue: (s, o, b, id) => s.trains(b, id) ? s.queueBad(b, id) : 'Not here', trade: (s, o, r, buy) => buy ? (s.P[o].res[2] < s.price(o, r, 1) ? 'Not enough gold' : '') : s.P[o].res[r] < 100 ? 'Not enough ' + RES[r] : '',
  place: (s, o, t, x, y) => s.siteBad(o, t, x, y) || (c => { const i = c.findIndex((v, k) => v > s.P[o].res[k]); return i < 0 ? '' : 'Not enough ' + RES[i]; })(s.cost(o, t))
};
const Orders = {
  pack(k, a) { const w = ORDERS[k].replace('+', ''); return [k, ...[...w].map((c, i) => { const v = a[i]; return c === 'u' ? (v || []).map(u => u.id) : 'vbae'.includes(c) ? v.id : c === 'f' ? +!!v : v; })]; },
  // turns a packed order back into people and places, or null if it makes no sense for this player
  open(s, o, m) {
    if (!Array.isArray(m) || !Object.hasOwn(ORDERS, m[0])) return null; const w = ORDERS[m[0]].replace('+', ''), out = [];
    for (let i = 0; i < w.length; i++) {
      const c = w[i], v = m[i + 1], e = typeof v === 'number' ? s.byId.get(v) : null; if (c === 'n') { if (!Number.isFinite(v)) return null; out.push(v); } else if (c === 'f') out.push(!!v); else if (c === 's') { if (typeof v !== 'string' || v.length > 20) return null; out.push(v); }
      else if (c === 't') { if (!Array.isArray(v) || v.length > 80 || !v.every(q => Array.isArray(q) && Number.isInteger(q[0]) && Number.isInteger(q[1]))) return null; out.push(v); }
      else if (c === 'u') { if (!Array.isArray(v)) return null; out.push([...new Set(v)].map(i => s.byId.get(i)).filter(u => u && !u.s && u.o === o && u.hp > 0)); }
      else { if (!e || e.hp <= 0) return null; if (c === 'v' && (e.s || e.o !== o) || c === 'b' && (!e.s || e.o !== o) || c === 'a' && (!e.s || !s.ally(e.o, o))) return null; out.push(e); }
    } return out;
  },
  doubt(s, o, m) { const a = this.open(s, o, m); return !a ? 'Too late for that' : DOUBT[m[0]] ? DOUBT[m[0]](s, o, ...a) : ''; },
  // does it. Gives back '' or the reason it could not be done
  obey(s, o, m) { const a = this.open(s, o, m); if (!a || s.over || !s.P[o].alive) return 'Too late for that'; const r = ORDERS[m[0]][0] === '+' ? s['do_' + m[0]](o, ...a) : m[0] === 'queue' && !s.trains(...a) ? 'Not here' : s[m[0]](...a); return typeof r === 'string' ? r : ''; }
};
const Do = new Proxy({}, { get: (_, k) => (...a) => { const m = Orders.pack(k, a); return Net.on ? Net.order(m) : Orders.obey(S, S.me, m); } });

// orders that are more than one thing at once
Object.assign(Sim.prototype, {
  trains(b, id) { if (!b) return false; const p = this.P[b.o], d = Object.hasOwn(U, id) ? U[id] : Object.hasOwn(T, id) ? T[id] : null; if (id[0] === '@') return b.t === 'hall' && !!CHARTER[p.age + 1] && CHARTER[p.age + 1].some(c => '@' + c.id === id); return !!d && d.at === b.t && !(d.house && d.house !== p.house); },
  do_chain(o, us, b) { this.chain(us, [b]); },
  bring(us) { for (const u of us) if (u.ca && u.k === 'gather') u.home = 1; },
  relic(u, id) { if (u.t !== 'monk' || u.in) return; this.stop(u); u.k = 'relic'; u.tg = id; },
  // the first takes this farm, the rest look for others close by
  farms(us, b) { if (b.t !== 'farm') return; let why = '', n = 0; for (const u of us) { if (u.t !== 'villager' || u.in) continue; let f = n++ ? this.freeFarm(u, 9) : b; if (f === b && b.w) { const w = this.byId.get(b.w); if (w && w !== u && w.tg === b.id) { f = this.freeFarm(u, 9); if (!f) why = 'Somebody already works that farm'; } } if (f) this.farm(u, f); } return why; },
  rally(b, x, y, rk) { b.rx = clamp(x, .5, this.N - .5); b.ry = clamp(y, .5, this.N - .5); b.rk = rk; },
  raze(b) { if (b.p < 1) this.pay(b.o, this.cost(b.o, b.t), -(1 - b.p)); this.drop(b); },
  do_place(o, t, x, y, us, chain) { if (!Object.hasOwn(B, t) || !Number.isInteger(x) || !Number.isInteger(y)) return 'Not there'; const b = this.place(o, t, x, y, chain ? null : us); if (chain && typeof b !== 'string') this.chain(us, [b]); return b; },
  do_wall(o, t, l, us, chain) { if (!Object.hasOwn(B, t) || !B[t].wall) return 'Not there'; let why = ''; const made = []; for (const [x, y] of l) { const r = this.place(o, t, x, y, null); if (typeof r === 'string') why = r; else made.push(r); } if (made.length) chain ? this.chain(us, made) : this.build(us, made[0]); return why; },
  do_trade(o, r, buy) { return [0, 1, 3].includes(r) ? this.trade(o, r, buy) : 'Not here'; },
  do_stop(o, us) { for (const u of us) if (!u.in) this.stop(u); const g = us.filter(u => u.gd && !u.in); if (g.length) { for (const u of g) u.gd = undefined; this.guard(g); } },
  do_resign(o) { this.fall(this.P[o]); },
  do_bell(o, on) { on ? this.bell(o) : this.allOut(o); }
});
