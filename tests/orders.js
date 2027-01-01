// Orders must not replace a method the battle already has, and Stop and flags must do what they say. node tests/orders.js
const fs = require('fs'), d = __dirname + '/../', read = f => fs.readFileSync(d + f + '.js', 'utf8'), sim = read('sim'), ord = read('orders');
const twice = [...ord.slice(ord.indexOf('Object.assign(Sim')).matchAll(/^  (\w+)\(/gm)].map(m => m[1]).filter(n => new RegExp('^  ' + n + '\\(', 'm').test(sim));
const M = new Function(['exact', 'data', 'story', 'sim', 'orders', 'net', 'modes', 'ai'].map(read).join('\n') + ';return{Sim,Orders}')();
const s = new M.Sim({ skirmish: true, size: 64, seed: 1, map: 'vale', diff: 0, players: [{ house: 'tor', team: 0, human: 1, name: 'a' }, { house: 'gild', team: 1, human: 1, name: 'b' }] }), h = s.blds.find(b => b.o === 0 && b.t === 'hall'), us = s.units.filter(u => u.o === 0), ids = us.map(u => u.id), bad = [];
if (twice.length) bad.push('named twice: ' + twice);
M.Orders.obey(s, 0, ['move', ids, 30, 30, 1]); M.Orders.obey(s, 0, ['stop', ids]); if (us.some(u => u.k !== 'idle')) bad.push('stop does not stop');
M.Orders.obey(s, 0, ['rally', h.id, h.cx + 8, h.cy, 0]); s.queue(h, 'villager'); const n = s.units.length; while (s.units.length === n && s.t < 30) s.step(); if (!s.units[n] || s.units[n].k === 'idle') bad.push('new people ignore the flag');
console.log(bad.length ? bad.join('\n') : 'orders fine'); process.exit(bad.length ? 1 : 0);
