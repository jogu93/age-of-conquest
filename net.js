// Two phones, one battle. Each phone runs the whole simulation; only orders travel. An order given now is obeyed a
// moment later, in the same step on both phones, so neither phone is ahead and nobody has the better seat.
// Steps are counted in frames. A frame runs only once the other phone's orders for it have arrived.
const Net = {
  on: false, side: 0, send: null,
  // side: 0 or 1, the same as the player's place in S.P. send: takes a message. hook: what the screen wants to know
  start(side, send, hook = {}) { Object.assign(this, { on: true, side, send, hook, f: 0, sent: 0, lead: 2, mine: new Map(), his: new Map(), out: [], sums: new Map(), hisSums: new Map(), acc: 0, stall: 0, gap: 0, hisGap: 0, calm: 0, wait: false, clean: 0, fixes: 0 }); this.pump(); },
  end() { this.on = false; this.send = null; this.wait = false; },
  order(m) { const why = Orders.doubt(S, this.side, m); if (!why) this.out.push(m); return why; },
  // pace(): the speed button. pace(1): straight to pause or back
  pace(p) { const s = [1, 1.5, 2], i = s.indexOf(G.speed); this.out.push(['!', p ? +!G.paused : G.paused ? 0 : i === 2 ? 1 : 0, p || G.paused ? G.speed : i === 2 ? 1 : s[i + 1]]); },
  pump() { while (this.sent < this.f + this.lead) { const c = this.out; this.out = []; this.mine.set(this.sent, c); this.send(['f', this.sent, c, this.f, +this.gap.toFixed(2)]); this.sent++; } },
  get(m) {
    if (!this.on) return; const k = m[0];
    if (k === 'f') { if (m[1] < this.f || !Array.isArray(m[2])) return; this.his.set(m[1], m[2]); this.gap = this.gap * .8 + (this.f + this.acc / DT - m[3]) * .2; this.hisGap = +m[4] || 0; }
    if (k === 'late') { this.lead = Math.min(8, this.lead + 1); this.calm = 0; }
    if (k === 'sum') { this.hisSums.set(m[1], m[2]); this.check(m[1]); }
  },
  tick(dt) {
    if (this.wait) return; const off = (this.gap - this.hisGap) / 2; // ahead of the other phone by this many frames: ease off a little
    this.acc += dt * G.speed * (off > .2 ? .94 : 1); let n = 0; this.pump();
    while (this.acc >= DT && this.on && !this.wait) {
      if (!this.his.has(this.f)) { this.stall += dt; this.acc = DT; this.hook.stall && this.hook.stall(this.stall); return; }
      if (this.stall > .05) { this.send(['late']); } if (this.stall) { this.stall = 0; this.hook.stall && this.hook.stall(0); }
      this.acc -= DT; this.run(); if (++n >= 5) { this.acc = Math.min(this.acc, DT); break; }
    }
    if (!G.paused) G.acc = Math.min(DT, this.acc);
  },
  run() {
    const f = this.f, two = [this.mine.get(f), this.his.get(f)]; if (this.side) two.reverse(); this.mine.delete(f); this.his.delete(f); let fix = false;
    two.forEach((l, o) => { for (const m of l) { if (!Array.isArray(m)) continue; if (m[0] === 'fix') { if (o === 0) fix = true; } else if (m[0] === '!') { const v = [1, 1.5, 2].includes(m[2]) ? m[2] : 1, was = G.paused; G.paused = !!m[1]; G.speed = v; this.hook.pace && this.hook.pace(o === this.side, was); } else { const why = Orders.obey(S, o, m); if (why && o === this.side && this.hook.refused) this.hook.refused(why); } } });
    if (!G.paused) beat(); this.f++; if (++this.calm > 400) { this.calm = 0; if (this.lead > 2) this.lead--; } this.pump();
    if (fix) { this.wait = true; this.clean = this.f; this.sums.clear(); this.hisSums.clear(); this.fixes++; if (this.side === 0) { const t = S.save(); this.send(['fix', t]); this.fixed(t); } else if (this.fixText) { this.fixed(this.fixText); } }
    else if (this.f % 10 === 0) { const s = this.sum(S); this.sums.set(this.f, s); this.send(['sum', this.f, s]); this.check(this.f); }
  },
  // a fingerprint of everything that matters
  sum(s) { let h = 2166136261; const f = new Float64Array(1), w = new Int32Array(f.buffer), a = v => { f[0] = v; h = Math.imul(h ^ w[0], 16777619); h = Math.imul(h ^ w[1], 16777619); }; a(s.tick); a(s.rs); a(s.nid); for (const u of s.units) { a(u.id); a(u.o); a(u.x); a(u.y); a(u.hp); } for (const b of s.blds) { a(b.id); a(b.hp); a(b.p); a(b.q.length); } for (const p of s.P) { for (const r of p.res) a(r); a(p.land); } return h >>> 0; },
  check(f) { const a = this.sums.get(f), b = this.hisSums.get(f); if (a === undefined || b === undefined) return; this.sums.delete(f); this.hisSums.delete(f); if (a !== b && f > this.clean && this.side === 0 && !this.out.some(m => m[0] === 'fix')) { this.clean = Infinity; this.out.push(['fix']); } },
  // the phones disagree: both take up the first player's copy and go on from there
  gotFix(t) { if (this.wait) this.fixed(t); else this.fixText = t; },
  fixed(t) { this.fixText = null; const s = Sim.load(t); s.me = this.side; this.hook.fixed(s); this.wait = false; this.acc = 0; }
};
if (typeof module !== 'undefined') module.exports = {};
