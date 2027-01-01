// Other ways to win a skirmish, and the daily challenge. The first half is plain rules and is part of the simulation.
const RELIC_N = 5, RELIC_NEED = 3, RELIC_MIN = 4, WAVE_N = 12;
const MODES = {
  classic: { n: 'Classic', d: 'Defeat everyone, hold the land or build a cathedral' },
  relics: { n: 'Relic hunt', d: `Keep ${RELIC_NEED} of the ${RELIC_N} relics for ${RELIC_MIN} minutes` },
  race: { n: 'Cathedral race', d: 'Start in the Age of Stone. First to build and protect a cathedral wins' },
  waves: { n: 'Last stand', d: `Survive ${WAVE_N} waves, each bigger than the last` }
};
const Modes = {
  of: s => s.o.skirmish && s.o.mode || 'classic',
  // turns ordinary skirmish options into the chosen mode
  setup(o, mode) {
    o.mode = mode; if (mode === 'relics') { o.relics = RELIC_N; o.wonders = false; }
    if (mode === 'race') for (const p of o.players) { p.age = 3; p.res = [500, 500, 400, 400]; p.units = { villager: 12, scout: 1, spear: 4 }; }
    if (mode === 'waves') { o.wonders = false; o.relics = 2; o.players.forEach((p, i) => { if (i) { p.base = 'none'; p.team = 1; p.age = 1; } else p.res = [500, 450, 200, 300]; }); }
    return o;
  },
  // once a game second
  tick(s) {
    const m = this.of(s); if (m === 'classic' || s.over) return; const g = s.md || (s.md = { n: 0, hold: null, next: [300, 270, 240, 330][s.diff] });
    if (m === 'relics') {
      const c = {}; let lead = null; for (const p of s.P) if (p.alive) c[p.team] = (c[p.team] || 0) + (p.relics || 0); for (const p of s.P) if (p.alive && c[p.team] >= RELIC_NEED) lead = p.team;
      if (lead === null) g.hold = null; else if (!g.hold || g.hold.team !== lead) { g.hold = { team: lead, s: 0 }; s.ev.push({ k: 'hold', team: lead }); } else if (++g.hold.s >= RELIC_MIN * 60) s.win(lead, 'relics');
    }
    if (m === 'waves') {
      const foes = s.P.filter(p => p.none); if (g.n < WAVE_N) { if (s.t >= g.next) { g.n++; g.next = s.t + [120, 110, 100, 130][s.diff]; this.send(s, foes, g.n); s.ev.push({ k: 'wave', n: g.n }); } }
      else if (!s.units.some(u => u.hp > 0 && s.P[u.o].none)) s.win(s.P[0].team, 'waves');
    }
  },
  army(n, diff) { // who comes in wave n
    const k = Math.round((4 + n * 3) * [.75, 1, 1.35, .55][diff]), horse = n % 5 === 0, mix = horse ? (n > 6 ? { knight: 5, scout: 2 } : { scout: 1 }) : n < 3 ? { sword: 2, spear: 1 } : n < 6 ? { sword: 3, spear: 2, archer: 3, scout: 1 } : n < 9 ? { sword: 4, spear: 2, archer: 4, knight: 2 } : { sword: 4, spear: 2, archer: 4, knight: 4 };
    const all = Object.values(mix).reduce((a, b) => a + b, 0), un = {}; for (const t in mix) un[t] = Math.max(1, Math.round(k * mix[t] / all)); if (n >= 4 && !horse) un.ram = 1 + (n > 7) + (n > 10); if (n >= 7 && n % 2) un.catapult = 1 + (n > 9); if (n === WAVE_N) un.trebuchet = 1 + Math.max(0, tough(diff)); return un;
  },
  send(s, foes, n) {
    const un = this.army(n, s.diff), to = s.P.findIndex(p => p.human); foes.forEach((p, i) => { p.age = n < 4 ? 1 : n < 7 ? 2 : n < 10 ? 3 : 4; if (n === 5) Object.assign(p.tech, { blade1: 1, mail1: 1, arrow1: 1 }); if (n === 9) Object.assign(p.tech, { blade2: 1, mail2: 1, arrow2: 1 }); s.retech(p); const part = {}; for (const t in un) { const c = Math.floor(un[t] / foes.length) + (i < un[t] % foes.length ? 1 : 0); if (c) part[t] = c; } s.wave(p.i, part, to); });
  },
  // the building a house must lose before it wins, if it is close to winning
  danger(s, q) {
    if (!s.o.skirmish) return null; const w = s.blds.find(b => b.o === q.i && b.t === 'wonder'); if (w) return w; const g = s.md && s.md.hold; if (!g || g.team !== q.team) return null; for (const r of s.relics) if (r.in) { const b = s.byId.get(r.in); if (b && b.o === q.i) return b; } return null;
  }
};

// ---------- what the screen says about it ----------
const modeClock = (s, n) => mmss(Math.max(0, n));
function modeGoal(s) {
  const m = Modes.of(s), g = s.md, me = s.P[s.me]; if (m === 'classic') return null;
  if (m === 'relics') { if (g && g.hold) return [g.hold.team === me.team ? 'Protect your relics' : 'Take a relic back or lose', `${modeClock(s, RELIC_MIN * 60 - g.hold.s)} left`]; const n = s.P.filter(p => s.ally(p.i, s.me)).reduce((a, p) => a + (p.relics || 0), 0); return [`Collect ${RELIC_NEED} relics`, `${n} of ${RELIC_NEED}`]; }
  if (m === 'race') return ['Build the Great Cathedral', me.age < 4 ? 'Reach the Age of Crowns first' : 'Save 900 of everything'];
  if (m === 'waves') { if (g && g.n >= WAVE_N) return ['Defeat the last wave', `${s.units.filter(u => s.P[u.o].none).length} enemies left`]; return [g && g.n ? `Wave ${g.n} of ${WAVE_N}` : 'Prepare your defences', `Next wave in ${modeClock(s, (g ? g.next : [300, 270, 240, 330][s.diff]) - s.t)}`]; }
}
const modeRules = m => ({ classic: `Defeat every rival, hold ${DOM_PCT}% of the land for ${DOM_MIN} minutes, or build a Great Cathedral and protect it for ${WONDER_MIN} minutes.`, relics: `Use monks to bring relics to your Abbey. Keep ${RELIC_NEED} of the ${RELIC_N} for ${RELIC_MIN} minutes to win. Destroying an Abbey drops its relics.`, race: `Build a Great Cathedral and protect it for ${WONDER_MIN} minutes before a rival does.`, waves: `Survive ${WAVE_N} waves. Losing your last Hall ends the battle unless you build another within two minutes.` })[m] + (m === 'relics' || m === 'race' ? ' Defeating every rival also wins.' : '');

// ---------- daily challenge: the same house, map and rules for everyone that day ----------
const DKEY = 'conquest-daily-1';
const Daily = {
  key(t = Date.now()) { const d = new Date(t); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`; },
  nice: k => { const [y, m, d] = k.split('-').map(Number); return new Date(y, m - 1, d).toLocaleDateString('en-GB', { day: 'numeric', month: 'long' }); },
  plan(k) { let h = 7; for (const c of k) h = Math.imul(h, 31) + c.charCodeAt(0) | 0; const r = rngOf(h), pick = a => a[r() * a.length | 0]; r(); r(); const house = pick(Object.keys(HOUSES)), map = pick(Object.keys(MAPS)), mode = pick(Object.keys(MODES)), n = 1 + (r() * 3 | 0); return { day: k, house, map, mode, rivals: n, team: n > 1 && r() < .5 ? 1 : 0, diff: 1, seed: h >>> 0, foes: Object.keys(HOUSES).filter(x => x !== house).map(x => [r(), x]).sort((a, b) => a[0] - b[0]).slice(0, n).map(x => x[1]) }; },
  all() { const d = parse(LS.get(DKEY)); return d && typeof d === 'object' ? d : {}; },
  keep(k, v) { const d = this.all(); if (!d[k] || v.score > d[k].score) d[k] = v; else if (v.won) d[k].won = true; for (const x of Object.keys(d).sort().slice(0, -60)) delete d[x]; const t = JSON.stringify(d); LS.set(DKEY, t); Vault.write(DKEY, t); },
  streak() { const d = this.all(), t = new Date(); let n = 0; t.setHours(12, 0, 0, 0); if (!(d[this.key(+t)] || {}).won) t.setDate(t.getDate() - 1); while ((d[this.key(+t)] || {}).won) { n++; t.setDate(t.getDate() - 1); } return n; },
  score(s) { const p = s.P[s.me], won = s.over && s.over.team === p.team, waves = Modes.of(s) === 'waves', g = s.md, l = [['Victory', won ? 4000 : 0], waves ? ['Waves beaten', 300 * (won ? WAVE_N : Math.max(0, (g ? g.n : 0) - 1))] : ['Speed', won ? Math.max(0, Math.round(3600 - s.over.t)) : 0], ['Enemies killed', p.stats.kills * 10], ['Buildings destroyed', p.stats.razed * 20], ['Units lost', -Math.min(p.stats.lost * 5, 1000)]]; return { won, lines: l.filter(x => x[1]), total: Math.max(0, l.reduce((a, x) => a + x[1], 0)) }; }
};
const loadDaily = () => Vault.read(DKEY).then(t => { const d = t && parse(t), h = Daily.all(); if (!d) return; for (const k in d) if (!h[k] || d[k].score > h[k].score) h[k] = d[k]; LS.set(DKEY, JSON.stringify(h)); }).catch(() => { });
function openDaily() {
  const k = Daily.key(), d = Daily.plan(k), b = Daily.all()[k], st = Daily.streak(), waves = d.mode === 'waves';
  sheet('Daily challenge', `<p class="lede">${Daily.nice(k)}. One battle a day, the same for everyone. Play as often as you like and your best score counts.</p><ul class="goals plain">${[['Mode', MODES[d.mode].n], ['Your house', HOUSES_TEXT[d.house].name], ['Map', MAPS[d.map].n], waves ? ['Attacks from', ['one side', 'two sides', 'three sides'][d.rivals - 1]] : ['Rivals', d.foes.map(f => HOUSES_TEXT[f].name.replace('House ', '')).join(', ') + (d.team ? ', all against you' : '')], ['Difficulty', DIFF[d.diff].n], ['Best today', b ? b.score.toLocaleString() : 'Not played yet'], ['Winning streak', `${st} day${st === 1 ? '' : 's'}`]].map(([a, c]) => `<li><span>${a}</span><em>${c}</em></li>`).join('')}</ul><h3 class="h">How to win</h3><p class="lede">${modeRules(d.mode)}</p>`, 'Start', q => { if (q === 'go') ask(startDaily); }, 'Back');
}
function startDaily() { const d = Daily.plan(Daily.key()); startBattle({ ...d, size: 0 }); }
function dailyCard(s) { const r = Daily.score(s), k = s.o.daily, old = Daily.all()[k], best = !old || r.total > old.score; Daily.keep(k, { score: r.total, won: r.won, t: Math.round(s.over.t) }); return { ...r, best, html: `<div class="stats">${r.lines.map(([a, b]) => `<span>${a}</span><b>${b.toLocaleString()}</b>`).join('')}<span><strong>Score</strong></span><b>${r.total.toLocaleString()}</b></div><p class="t">${best ? 'Your best score for this challenge.' : `Your best is ${old.score.toLocaleString()}.`}</p>`, share: { t: 'Share score', stay: 1, f: async (m, b) => { const text = `Age of Conquest daily, ${Daily.nice(k)}: ${r.total.toLocaleString()} points. ${r.won ? 'Won' : 'Lost'} in ${mmss(s.over.t)}.`, url = location.origin + location.pathname; try { if (navigator.share) await navigator.share({ text, url }); else { await navigator.clipboard.writeText(text + ' ' + url); b.textContent = 'Copied'; } } catch { } } } }; }
