// Age of Conquest: every number in the game lives here.
const RES = ['food', 'wood', 'gold', 'stone'], RESN = ['Food', 'Wood', 'Gold', 'Stone'];
const AGES = ['', 'Age of Ash', 'Age of Oak', 'Age of Stone', 'Age of Crowns'];
// what a gatherable tile holds: 1 tree, 2 berries, 3 gold, 4 stone, 5 herd
const RK_RES = [0, 1, 0, 2, 3, 0], RK_AMT = [0, 110, 160, 500, 400, 220], RK_NAME = ['', 'Trees', 'Berry bushes', 'Gold seam', 'Stone outcrop', 'Wild herd'];
const GATHER = [0, .62, .66, .62, .58, .72], FARM_RATE = .56, CARRY = 12, FARM_FOOD = 260, RESEED = 45;
const POP_MAX = 80, TITHE = .00042, RELIC_GOLD = .45;
const DOM_PCT = 55, DOM_MIN = 4, WONDER_MIN = 5, REFOUND = 120;

// cls: what it counts as. vs: extra damage against a class. a melee/pierce armour. r range. los sight.
const U = {
  villager:  { n: 'Villager', at: 'hall', age: 1, cost: [50, 0, 0, 0], t: 13, hp: 32, atk: 3, rof: 1.6, arm: [0, 0], spd: 1.25, los: 5, cls: ['civ'], d: 'Gathers, builds and repairs.' },
  sword:     { n: 'Swordsman', at: 'barracks', age: 1, cost: [50, 0, 20, 0], t: 13, hp: 52, atk: 6, rof: 1.5, arm: [1, 1], spd: 1.1, los: 5, cls: ['inf'], vs: { bld: 4, inf: 2 }, d: 'Beats spears and breaks buildings.' },
  spear:     { n: 'Spearman', at: 'barracks', age: 1, cost: [35, 25, 0, 0], t: 12, hp: 48, atk: 4, rof: 1.6, arm: [0, 0], spd: 1.15, los: 5, cls: ['inf', 'spear'], vs: { cav: 14 }, d: 'Cheap. Beats cavalry.' },
  archer:    { n: 'Archer', at: 'range', age: 2, cost: [25, 0, 40, 0], t: 15, hp: 34, atk: 5, rof: 1.7, arm: [0, 0], spd: 1.12, los: 7, r: 5, pierce: 1, cls: ['arch'], vs: { spear: 3 }, d: 'Best in groups and on high ground.' },
  skirm:     { n: 'Skirmisher', at: 'range', age: 2, cost: [25, 35, 0, 0], t: 13, hp: 36, atk: 3, rof: 1.9, arm: [0, 4], spd: 1.15, los: 7, r: 4.6, pierce: 1, cls: ['arch'], vs: { arch: 5 }, d: 'Beats archers.' },
  scout:     { n: 'Scout rider', at: 'stable', age: 2, cost: [75, 0, 0, 0], t: 15, hp: 60, atk: 4, rof: 1.7, arm: [0, 2], spd: 2.1, los: 9, cls: ['cav'], vs: { civ: 3 }, d: 'Fast and sees far. Good for raids.' },
  knight:    { n: 'Knight', at: 'stable', age: 3, cost: [60, 0, 75, 0], t: 20, hp: 115, atk: 11, rof: 1.7, arm: [2, 2], spd: 1.85, los: 6, cls: ['cav'], d: 'Strong, fast cavalry. Keep away from spears.' },
  monk:      { n: 'Monk', at: 'abbey', age: 3, cost: [0, 0, 100, 0], t: 26, hp: 32, atk: 0, rof: 1, arm: [0, 0], spd: .95, los: 9, r: 6, cls: ['monk'], d: 'Heals, carries relics and converts enemies.' },
  ram:       { n: 'Battering ram', at: 'siege', age: 3, cost: [0, 150, 60, 0], t: 26, hp: 190, atk: 3, rof: 3.4, arm: [-2, 60], spd: .75, los: 3, cls: ['siege'], vs: { bld: 95 }, only: 'bld', d: 'Breaks gates and shrugs off arrows. Guard it from swords.' },
  catapult:  { n: 'Catapult', at: 'siege', age: 3, cost: [0, 160, 125, 0], t: 32, hp: 65, atk: 34, rof: 5, arm: [0, 7], spd: .72, los: 8, r: 7.5, rmin: 2, splash: 1.3, cls: ['siege'], vs: { bld: 30 }, d: 'Hits whole groups, yours included. Slow.' },
  trebuchet: { n: 'Trebuchet', at: 'castle', age: 4, cost: [0, 200, 200, 0], t: 40, hp: 130, atk: 30, rof: 8.5, arm: [1, 50], spd: .6, los: 9, r: 13, rmin: 4, splash: .8, cls: ['siege'], vs: { bld: 190 }, only: 'bld', d: 'Outranges castles. Only hits buildings.' },
  lancer:    { n: 'Grass lancer', at: 'castle', house: 'mare', age: 3, cost: [70, 0, 60, 0], t: 15, hp: 100, atk: 13, rof: 1.6, arm: [1, 3], spd: 2.15, los: 7, cls: ['cav'], vs: { arch: 5 }, d: 'Only House Marren. Beats archers.' },
  longbow:   { n: 'Yew longbow', at: 'castle', house: 'bough', age: 3, cost: [35, 30, 40, 0], t: 15, hp: 38, atk: 8, rof: 1.8, arm: [0, 1], spd: 1.1, los: 9, r: 7.2, pierce: 1, cls: ['arch'], vs: { spear: 3 }, d: 'Only House Boughwick. Shoots very far.' },
  hammer:    { n: 'Tor hammerer', at: 'castle', house: 'tor', age: 3, cost: [70, 0, 45, 0], t: 15, hp: 95, atk: 11, rof: 1.7, arm: [3, 4], spd: 1.05, los: 5, cls: ['inf'], vs: { bld: 16, cav: 5 }, d: 'Only House Torrow. Tough, and smashes walls.' },
  sellsword: { n: 'Sellsword', at: 'castle', house: 'gild', age: 3, cost: [0, 0, 95, 0], t: 7, hp: 82, atk: 12, rof: 1.5, arm: [2, 2], spd: 1.2, los: 5, cls: ['inf'], vs: { inf: 3 }, d: 'Only House Gildry. Costs only gold, trains fast.' },
  lord:      { n: 'Lord', age: 1, cost: [0, 0, 0, 0], t: 60, hp: 210, atk: 12, rof: 1.5, arm: [3, 3], spd: 1.5, los: 8, cls: ['inf', 'hero'], vs: { cav: 4 }, d: 'Nearby soldiers hit 15% harder. If killed, comes back at the Hall.' }
};
const SPECIAL = { mare: 'lancer', bough: 'longbow', tor: 'hammer', gild: 'sellsword' };

// s size in tiles. claim: how far it pushes your border. pop: room for people.
const B = {
  hall:     { n: 'Hall', s: 3, age: 1, cost: [0, 300, 0, 150], t: 75, hp: 2200, arm: [3, 8], claim: 10.5, pop: 12, los: 9, hold: 15, shoot: { n: 2, atk: 6, r: 6.5, rof: 2 }, drop: [1, 1, 1, 1], free: 1, d: 'Trains villagers, stores everything, claims a lot of land.' },
  house:    { n: 'House', s: 2, age: 1, cost: [0, 30, 0, 0], t: 12, hp: 450, arm: [0, 5], claim: 2.6, pop: 8, los: 3, d: 'Room for 8 people.' },
  mill:     { n: 'Mill', s: 2, age: 1, cost: [0, 80, 0, 0], t: 16, hp: 600, arm: [0, 5], claim: 4, los: 4, drop: [1, 0, 0, 0], d: 'Stores food and improves farms.' },
  lumber:   { n: 'Lumber camp', s: 2, age: 1, cost: [0, 80, 0, 0], t: 15, hp: 600, arm: [0, 5], claim: 4.5, los: 4, drop: [0, 1, 0, 0], d: 'Stores wood. Build it by trees.' },
  mine:     { n: 'Mining camp', s: 2, age: 1, cost: [0, 80, 0, 0], t: 15, hp: 600, arm: [0, 5], claim: 4.5, los: 4, drop: [0, 0, 1, 1], d: 'Stores gold and stone. Build it by a seam.' },
  farm:     { n: 'Farm', s: 2, age: 1, cost: [0, 50, 0, 0], t: 8, hp: 160, arm: [0, 2], claim: 1.6, los: 2, walk: 1, d: 'Needs one villager. Replants itself for 45 wood.' },
  barracks: { n: 'Barracks', s: 3, age: 1, cost: [0, 140, 0, 0], t: 24, hp: 1100, arm: [1, 6], claim: 4, los: 5, d: 'Trains swords and spears.' },
  palisade: { n: 'Palisade', s: 1, age: 1, cost: [0, 4, 0, 0], t: 4, hp: 260, arm: [1, 6], claim: 0, los: 1, wall: 1, d: 'Cheap wooden wall. Drag to draw a line.' },
  gate:     { n: 'Gate', s: 1, age: 2, cost: [0, 30, 0, 10], t: 10, hp: 900, arm: [4, 9], claim: 0, los: 3, wall: 1, gate: 1, d: 'Opens only for your side. Can replace a piece of wall.' },
  range:    { n: 'Archery range', s: 3, age: 2, cost: [0, 150, 0, 0], t: 24, hp: 1100, arm: [1, 6], claim: 4, los: 5, d: 'Trains archers and skirmishers.' },
  stable:   { n: 'Stable', s: 3, age: 2, cost: [0, 160, 0, 0], t: 24, hp: 1100, arm: [1, 6], claim: 4, los: 5, d: 'Trains scouts and knights.' },
  smith:    { n: 'Blacksmith', s: 2, age: 2, cost: [0, 130, 0, 0], t: 22, hp: 900, arm: [1, 6], claim: 3, los: 4, d: 'Improves weapons and armour.' },
  market:   { n: 'Market', s: 3, age: 2, cost: [0, 150, 0, 0], t: 24, hp: 900, arm: [0, 5], claim: 4.5, los: 5, d: 'Trade for gold. Prices change as you trade.' },
  tower:    { n: 'Watchtower', s: 1, age: 2, cost: [0, 50, 0, 90], t: 30, hp: 850, arm: [3, 9], claim: 6.5, los: 10, hold: 5, shoot: { n: 1, atk: 7, r: 7.5, rof: 1.8 }, free: 1, d: 'Shoots, sees over trees and can claim empty land. Holds 5.' },
  abbey:    { n: 'Abbey', s: 3, age: 3, cost: [0, 175, 0, 50], t: 32, hp: 1200, arm: [1, 7], claim: 5.5, los: 6, d: 'Trains monks. Relics stored here earn gold.' },
  siege:    { n: 'Siege workshop', s: 3, age: 3, cost: [0, 200, 0, 0], t: 32, hp: 1200, arm: [1, 7], claim: 3.5, los: 5, d: 'Builds rams and catapults.' },
  wall:     { n: 'Stone wall', s: 1, age: 3, cost: [0, 0, 0, 7], t: 7, hp: 1300, arm: [8, 10], claim: 0, los: 1, wall: 1, d: 'Strong wall. Only siege engines break it quickly.' },
  castle:   { n: 'Castle', s: 4, age: 3, cost: [0, 0, 0, 480], t: 95, hp: 4200, arm: [8, 11], claim: 11, pop: 15, los: 11, hold: 20, shoot: { n: 4, atk: 9, r: 8.5, rof: 1.9 }, d: 'Strong defence. Trains your house\u2019s special soldiers. Holds 20.' },
  wonder:   { n: 'Great Cathedral', s: 4, age: 4, cost: [900, 900, 900, 900], t: 210, hp: 4000, arm: [3, 9], claim: 8, los: 8, d: 'Build it and protect it for 5 minutes to win.' }
};
const PREREQ = { 1: ['mill', 'lumber', 'mine', 'barracks', 'farm'], 2: ['range', 'stable', 'smith', 'market'], 3: ['abbey', 'siege', 'castle'] };
const AGE_COST = { 2: [450, 0, 0, 0], 3: [750, 0, 250, 0], 4: [1000, 0, 750, 0] }, AGE_T = { 2: 45, 3: 65, 4: 80 };

// one of two charters comes with every new age
const CHARTER = {
  2: [{ id: 'plough', n: 'Charter of the Plough', d: 'Farms cost half and last 50% longer' }, { id: 'spear', n: 'Charter of the Spear', d: '4 free spearmen, and barracks train 25% faster' }],
  3: [{ id: 'march', n: 'Charter of the Marches', d: 'Towers and castles cost 30% less, and borders grow' }, { id: 'pilgrim', n: 'Charter of the Pilgrims', d: 'Land and relics earn double gold' }],
  4: [{ id: 'iron', n: 'The Iron Crown', d: 'Soldiers get 12% more health and attack' }, { id: 'coin', n: 'The Merchant Crown', d: '600 gold, and soldiers cost 12% less' }]
};

// m: what it changes, read by restat() in sim.js
const T = {
  coats:    { n: 'Padded coats', at: 'hall', age: 1, cost: [0, 0, 50, 0], t: 15, d: 'Villagers get 18 health and some armour', m: { civhp: 18, civarm: 1 } },
  carts:    { n: 'Handcarts', at: 'hall', age: 2, cost: [170, 60, 0, 0], t: 30, d: 'Villagers walk 12% faster and carry 50% more', m: { civspd: .12, carry: .5 } },
  plough:   { n: 'Heavy plough', at: 'mill', age: 2, cost: [0, 130, 0, 0], t: 24, d: 'Farms work 18% faster and last longer', m: { farm: .18, farmfood: 120 } },
  rotation: { n: 'Crop rotation', at: 'mill', age: 3, cost: [0, 250, 100, 0], t: 32, d: 'Farms work another 18% faster', m: { farm: .18, farmfood: 150 } },
  axes:     { n: 'Broad axes', at: 'lumber', age: 2, cost: [110, 50, 0, 0], t: 22, d: 'Gather wood 20% faster', m: { wood: .2 } },
  saws:     { n: 'Two-man saws', at: 'lumber', age: 3, cost: [200, 120, 0, 0], t: 30, d: 'Gather wood another 20% faster', m: { wood: .2 } },
  shafts:   { n: 'Deep shafts', at: 'mine', age: 2, cost: [140, 80, 0, 0], t: 24, d: 'Mine 18% faster', m: { gold: .18, stone: .18 } },
  pumps:    { n: 'Drained mines', at: 'mine', age: 3, cost: [240, 150, 0, 0], t: 32, d: 'Mine another 18% faster', m: { gold: .18, stone: .18 } },
  blade1:   { n: 'Iron edges', at: 'smith', age: 2, cost: [130, 0, 40, 0], t: 24, d: 'Melee soldiers +1 attack', m: { melee: 1 } },
  blade2:   { n: 'Steel edges', at: 'smith', age: 3, req: 'blade1', cost: [220, 0, 130, 0], t: 34, d: 'Melee soldiers +2 attack', m: { melee: 2 } },
  mail1:    { n: 'Ring mail', at: 'smith', age: 2, cost: [110, 0, 40, 0], t: 24, d: 'Soldiers +1 armour', m: { arm: 1 } },
  mail2:    { n: 'Plate', at: 'smith', age: 3, req: 'mail1', cost: [250, 0, 150, 0], t: 36, d: 'Soldiers +1 armour, +2 against arrows', m: { arm: 1, parm: 1 } },
  arrow1:   { n: 'Fletching', at: 'smith', age: 2, cost: [110, 0, 60, 0], t: 24, d: 'Archers and towers +1 attack, +0.5 range', m: { shot: 1, range: .5 } },
  arrow2:   { n: 'Bodkin points', at: 'smith', age: 3, req: 'arrow1', cost: [200, 0, 130, 0], t: 32, d: 'Archers and towers +1 attack, +0.5 range', m: { shot: 1, range: .5 } },
  foot2:    { n: 'Drilled foot', at: 'barracks', age: 3, cost: [200, 0, 100, 0], t: 32, d: 'Infantry +20% health, +1 attack', m: { infhp: .2, infatk: 1 } },
  foot3:    { n: 'Household guard', at: 'barracks', age: 4, req: 'foot2', cost: [450, 0, 250, 0], t: 45, d: 'Infantry +25% health, +3 attack', m: { infhp: .25, infatk: 3 } },
  bow2:     { n: 'Crossbows', at: 'range', age: 3, cost: [150, 120, 100, 0], t: 32, d: 'Archers +20% health, +1 attack', m: { archhp: .2, archatk: 1 } },
  bow3:     { n: 'Master bowmen', at: 'range', age: 4, req: 'bow2', cost: [300, 200, 250, 0], t: 45, d: 'Archers +20% health, +2 attack', m: { archhp: .2, archatk: 2 } },
  horse2:   { n: 'Bred warhorses', at: 'stable', age: 3, cost: [250, 0, 100, 0], t: 32, d: 'Cavalry +20% health, 8% faster', m: { cavhp: .2, cavspd: .08 } },
  horse3:   { n: 'Plated horse', at: 'stable', age: 4, req: 'horse2', cost: [400, 0, 300, 0], t: 45, d: 'Cavalry +20% health, +3 attack', m: { cavhp: .2, cavatk: 3 } },
  survey:   { n: 'Surveyors', at: 'market', age: 2, cost: [0, 80, 100, 0], t: 26, d: 'Every building claims 15% more land', m: { claim: .15 } },
  tolls:    { n: 'Road tolls', at: 'market', age: 3, cost: [200, 0, 100, 0], t: 32, d: 'Land earns 50% more gold, and market prices improve', m: { tithe: .5, fair: 1 } },
  masonry:  { n: 'Masonry', at: 'abbey', age: 3, cost: [0, 150, 0, 100], t: 32, d: 'Buildings +25% health, +2 armour', m: { bhp: .25, barm: 2 } },
  herbal:   { n: 'Herb garden', at: 'abbey', age: 3, cost: [150, 0, 100, 0], t: 26, d: 'Monks heal twice as fast. Soldiers heal on your land', m: { heal: 1, mend: 1 } },
  oil:      { n: 'Murder holes', at: 'castle', age: 3, cost: [200, 0, 0, 150], t: 32, d: 'Halls, towers and castles shoot 30% harder', m: { tower: .3 } },
  engines:  { n: 'Siege engineers', at: 'siege', age: 4, cost: [0, 300, 300, 0], t: 42, d: 'Siege engines +25% health and damage', m: { siege: .25 } }
};

const HOUSES = {
  mare:  { c: '#d8402f', perk: ['Cavalry costs 20% less and trains 20% faster', 'Farms work 12% faster'] },
  bough: { c: '#a457dd', perk: ['Archers cost 15% less, see farther and shoot farther', 'Gather wood 15% faster', 'Can see through trees'] },
  tor:   { c: '#3f7fe0', perk: ['Infantry get 15% more health', 'Mine stone 25% faster', 'Walls, towers and castles are 20% tougher'] },
  gild:  { c: '#f0b429', perk: ['Mine gold 15% faster', 'Siege engines and market trades cost 15% less', 'Start with 100 extra gold'] }
};
const HMOD = { mare: { farm: .12 }, bough: { wood: .15 }, tor: { stone: .25 }, gild: { gold: .15 } };

// Hard, harder, hardest, and a gentler one at the end. gather: how fast rivals work compared with you.
const DIFF = [
  { n: 'Squire', tag: 'Hard', d: 'Rivals work at your pace. Expect the first big attack around minute 8.', gather: 1, first: 7.2, every: 3.2, size: 1, vill: [15, 23, 29, 32], ageAt: [13, 21, 27], think: 1.4, smart: 0, raid: 0, you: 1 },
  { n: 'Knight', tag: 'Harder', d: 'Rivals work 15% faster, raid your farms and train soldiers to beat yours.', gather: 1.15, first: 5.6, every: 2.5, size: 1.25, vill: [18, 28, 36, 40], ageAt: [15, 25, 32], think: 1, smart: 1, raid: 1, you: 1 },
  { n: 'Conqueror', tag: 'Brutal', d: 'Rivals work 20% faster, start richer, attack early and strike whenever you look weak.', gather: 1.2, first: 4.3, every: 1.9, size: 1.5, vill: [22, 36, 44, 46], ageAt: [14, 24, 32], think: .5, smart: 3, raid: 2, you: 1 },
  // kept last, because saved games remember a level by its place in this list. LEVELS is the order people see
  { n: 'Page', tag: 'Moderate', d: 'Rivals work 20% slower than you. Expect the first attack around minute 10, and smaller armies.', gather: .8, first: 9.5, every: 4.2, size: .7, vill: [12, 19, 24, 27], ageAt: [11, 18, 24], think: 2, smart: 0, raid: 0, you: 1 }
];
const LEVELS = [3, 0, 1, 2], tough = d => d === 3 ? -1 : d;
const MAPS = {
  vale: { n: 'Open vale', d: 'Wide fields and a few lakes. Cavalry country.' }, weald: { n: 'Deep weald', d: 'Thick forest that hides attackers.' },
  fords: { n: 'River fords', d: 'One river with a few crossings.' }, tors: { n: 'High tors', d: 'Steep hills and rich mines.' }
};
if (typeof module !== 'undefined') module.exports = {};
