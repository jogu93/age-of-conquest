// Age of Conquest: story, cast and campaign data. Plain globals, no modules.

const HOUSES_TEXT = {
  mare: { name: 'House Marren', people: 'the Riders of the Long Grass', motto: 'The grass remembers nobody',
    blurb: 'Plains horse-lords with cheap, fast cavalry and rich farms. They raid early and leave before the argument.' },
  bough: { name: 'House Boughwick', people: 'the Harrowood folk', motto: 'Mind the trees',
    blurb: 'Forest archers with wood to spare. They see through trees, so your ambush is usually theirs.' },
  tor: { name: 'House Torrow', people: 'the Greyfell hill-folk', motto: 'Stone keeps its word',
    blurb: 'Mountain masons with thick walls and stubborn infantry. Slow to start, very hard to move.' },
  gild: { name: 'House Gildry', people: 'the Lode river merchants', motto: 'Interest accrues',
    blurb: 'River merchants with deep gold, hired soldiers and siege engines. Give them time and they buy the war.' }
};

const CAST = {
  rowan: { name: 'Rowan Torrow', role: 'Warden of Greyfell (you)', house: 'tor',
    look: { hair: '#5a3a22', skin: '#d9a27c', cloth: '#6e7a86', kind: 'bare', beard: 0, age: 'young' } },
  hob: { name: 'Hob Pennick', role: 'Steward, counts everything', house: 'tor',
    look: { hair: '#c9c4b8', skin: '#e0b090', cloth: '#7a5a3a', kind: 'cap', beard: 1, age: 'old' } },
  ysolt: { name: 'Mother Ysolt', role: 'Abbess of burned Carrow', house: null,
    look: { hair: '#e8e4dc', skin: '#e6c0a4', cloth: '#f0ead8', kind: 'veil', beard: 0, age: 'old' } },
  sefa: { name: 'Sefa Boughwick', role: 'Lady of Harrowood, old friend', house: 'bough',
    look: { hair: '#8a3b1c', skin: '#c98f66', cloth: '#3f6b3a', kind: 'hood', beard: 0, age: 'young' } },
  osric: { name: 'Osric Gildry', role: 'Banker, holds the crown', house: 'gild',
    look: { hair: '#2b2622', skin: '#e8c8a8', cloth: '#c9a227', kind: 'cap', beard: 1, age: 'mid' } },
  dagny: { name: 'Dagny Marren', role: 'Horse-lord for hire', house: 'mare',
    look: { hair: '#d8b25a', skin: '#b87a50', cloth: '#a33a2a', kind: 'bare', beard: 0, age: 'mid' } },
  garrick: { name: 'Garrick Torrow', role: 'Your uncle, castellan for pay', house: 'tor',
    look: { hair: '#8d8d8d', skin: '#d0a080', cloth: '#4a5560', kind: 'helm', beard: 1, age: 'old' } }
};

const RIVAL_LORDS = {
  mare: { name: 'Dagny Marren', style: 'raider', taunts: {
    meet: ["Dagny Marren. That's a nice granary. I'll be back for it.", "You've built on good grazing land. My horses say thank you."],
    attack: ["My riders are at your fence. Better count your villagers.", "We'll be quick. We always are."],
    hurt: ["That cost me good horses. I won't forget it.", "Fine. You bite. I'll come round the other side."],
    age: ["New age, same saddle. Keep up.", "We've built a proper stable. The horses are very smug about it."],
    win: ["Your hall keeps the wind off nicely. Ride on, lads.", "Nothing personal. The grass will cover it by spring."],
    lose: ["Well ridden. I'm off home to breed faster horses.", "You'd have made a good Marren. Terrible rider, though."] } },
  bough: { name: 'Sefa Boughwick', style: 'rush', taunts: {
    meet: ["Sefa Boughwick. I've watched you for an hour. You chop like a townsman.", "You're standing in my forest. Briefly."],
    attack: ["Look up. No, too late.", "My archers were bored, and you've built so much to shoot at."],
    hurt: ["Ow. I'll remember that.", "You got lucky in open ground. Come and try it under the leaves."],
    age: ["We've moved up in the world. Higher branches, mostly.", "New bows, six feet long. You'll meet them soon."],
    win: ["Leave the stumps. Something will grow there.", "Your land can go back to brambles. It was happier that way."],
    lose: ["All right, you win. Leave some trees standing.", "Harrowood is patient. You won't live as long as an oak."] } },
  tor: { name: 'Garrick Torrow', style: 'hold', taunts: {
    meet: ["Garrick Torrow. I build walls, usually right in someone's way.", "Come closer. My towers need the practice."],
    attack: ["I've come out from behind my wall. You should be honoured.", "My soldiers walk slowly. It gives you time to worry."],
    hurt: ["You've chipped my wall. My masons are laughing.", "A dent. I'll have it mended by supper."],
    age: ["More stone, thicker walls. I can do this for years.", "A new age. I celebrated by adding a second gate."],
    win: ["Your hall was built badly. I say that as a professional.", "Nothing stands that wasn't built to. Yours wasn't."],
    lose: ["You found the weak spot. I taught somebody too well.", "Take the castle. Careful on the third stair, it's loose."] } },
  gild: { name: 'Osric Gildry', style: 'boom', taunts: {
    meet: ["Osric Gildry. I've opened an account in your name. You're already behind.", "Charming village. I've had it valued. It didn't take long."],
    attack: ["These gentlemen are paid by the hour. Please die promptly.", "War is expensive, so I've bought enough to make this one short."],
    hurt: ["That was expensive. I'll put it on your bill.", "Those soldiers were rented. You'll be paying for them."],
    age: ["A new age. I bought it outright.", "My masons finished early. I'm in a wonderful mood."],
    win: ["I'll take it from here. My clerks will see to the chairs.", "Account closed, in my favour. They always are."],
    lose: ["A loss. Luckily, I'm insured.", "You've ruined me. Temporarily. I keep a second set of books."] } }
};

const CAMPAIGN = {
  title: 'The Crown in Pawn',
  premise: "The last king died in debt to Osric Gildry, who took the crown as payment. He has your brother Tam too. Rebuild the Great Cathedral at Carrow and be crowned in it before Osric buys the realm.",
  chapters: [

  // 1. SURVIVE: no enemy base, timed waves, thin food. Tutorial.
  { id: 'c1', title: 'The Hungry Month', place: 'Greyfell, under the High Tors',
    brief: "Greyfell burned twelve years ago and has never recovered. Osric Gildry holds your brother Tam against your father's debts, and has sent Dagny Marren's riders to collect. Get your people housed and fed, then hold out until snow closes the pass.",
    map: { type: 'tors', size: 64, seed: 1207, at: [[.62, .62], [.12, .14]] },
    you: { house: 'tor', age: 1, maxAge: 2, res: [150, 220, 50, 80], units: { villager: 5, scout: 1, lord: 1 } },
    rivals: [
      { house: 'mare', lord: 'dagny', style: 'raider', base: 'none', age: 1, maxAge: 2, firstAttack: 4, team: 1, strength: 0.8 }
    ],
    objectives: [
      { id: 'roof', text: 'Build 2 houses', main: true, type: 'build', what: 'house', n: 2 },
      { id: 'crop', text: 'Build 3 farms', main: true, type: 'build', what: 'farm', n: 3, after: 'roof' },
      { id: 'yard', text: 'Build a barracks', main: true, type: 'build', what: 'barracks', n: 1, after: 'roof' },
      { id: 'oak', text: 'Reach the Age of Oak', main: true, type: 'age', n: 2, after: 'yard' },
      { id: 'snow', text: 'Hold Greyfell for 16 minutes', main: true, type: 'survive', minutes: 16 },
      { id: 'spears', text: 'Train 6 spearmen', main: false, type: 'train', what: 'spear', n: 6, reward: { res: [0, 0, 100, 0] } },
      { id: 'fence', text: 'Build 8 palisades', main: false, type: 'build', what: 'palisade', n: 8, reward: { units: { skirm: 4 } } },
      { id: 'seam', text: 'Claim the old tin mine', main: false, type: 'claim', what: 'mine', n: 1, reward: { res: [0, 0, 0, 200] } },
      { id: 'toll', text: 'Kill 25 raiders', main: false, type: 'kill', n: 25, reward: { res: [150, 0, 100, 0] } }
    ],
    events: [
      { when: { min: 0 }, say: [
        ['hob', "Five villagers and a mountain of debt. Welcome home, Warden."],
        ['rowan', "Houses first, then farms. I can be cold or hungry, but not both."],
        ['ysolt', "Carrow has waited twelve years. It can wait one more winter. Look after these people first."],
        ['hob', "Tap a villager, then tap a tree or a berry bush. They'll know what to do. Mostly."] ] },
      { when: { done: 'roof' }, say: [
        ['hob', "Buildings claim the land around them, and we can only build inside the border. Land earns us gold, too."],
        ['hob', "Farms next. Keep them close to the Hall so nobody has far to walk."] ] },
      { when: { min: 4 }, wave: { rival: 0, units: { scout: 4, skirm: 2 } }, say: [
        ['dagny', "Dagny Marren, here for House Gildry. Leave the grain by the gate and nobody gets hurt."],
        ['rowan', "She's early. Debt collectors usually are."] ] },
      { when: { done: 'yard' }, say: [
        ['hob', "Spearmen beat horses, and swordsmen beat spearmen. Hold the gap between the hills and let her come to you."] ] },
      { when: { min: 7 }, res: [-60, 0, 0, 0], say: [
        ['hob', "Rats in the granary. We've lost 60 food. I counted twice, hoping I was wrong."] ] },
      { when: { min: 8 }, wave: { rival: 0, units: { scout: 5, spear: 3 } }, say: [
        ['dagny', "Back again. My horses are bored and Osric pays by the day."] ] },
      { when: { age: 2 }, res: [100, 0, 0, 50], say: [
        ['ysolt', "We're a proper village again. Here are some of the abbey's winter stores. Don't tell the abbey."],
        ['hob', "We can build towers now. Put one at the gap. It'll shoot all day and never ask for supper."] ] },
      { when: { attacked: true }, say: [
        ['hob', "They're inside the border! Fight them here. Our soldiers take less damage on our own land."] ] },
      { when: { min: 11 }, wave: { rival: 0, units: { scout: 6, sword: 4, skirm: 4 } }, say: [
        ['dagny', "Osric's tired of waiting. Take the mill, lads."] ] },
      { when: { min: 13 }, choice: { who: 'hob',
        text: "We found a boy with a broken leg. He's fifteen, and he's Dagny's son, Ivo. What should we do with him?",
        options: [
          { t: 'Send him home', s: 'Lose 80 food. Dagny will remember.', res: [-80, 0, 0, 0], setFlag: 'mercy',
            say: [['rowan', "Splint his leg and lend him the grey mare. I want her back."]] },
          { t: 'Sell him back', s: 'Gain 300 gold. Dagny will remember.', res: [0, 0, 300, 0], setFlag: 'ransom',
            say: [['rowan', "She collects debts for a living. She'll understand a bill."]] }
        ] } },
      { when: { min: 14 }, wave: { rival: 0, units: { scout: 7, sword: 5, skirm: 4 } }, say: [
        ['dagny', "Last ride before the snow. Everyone, into that gap!"],
        ['ysolt', "The snow is nearly here. Hold a little longer and she'll have to leave."] ] },
      { when: { lordFell: true }, say: [
        ['hob', "The Warden's down! Get them to the Hall. They'll be fine after some rest and soup."] ] }
    ],
    win: "Snow closes the pass and Dagny's riders go home with less than they came for. Greyfell is safe for the winter. Tam is still a prisoner and Carrow is still a ruin, but you've made a start.",
    lose: "Greyfell burns for the second time in twelve years. Dagny's riders take the grain and the good pots.",
    spoils: [
      { t: 'Greyfell Granary', s: 'Villagers gather food 15% faster', fx: 'food' },
      { t: 'The Gap Watch', s: 'Towers and halls shoot harder', fx: 'towers' }
    ] },

  // 2. LAND: capped at Age of Oak, enemy fort too strong to break. Win by claiming and holding.
  { id: 'c2', title: 'The Quiet Acre', place: 'Harrowood',
    brief: "The cathedral needs Harrowood oak. The forest belongs to your old friend Sefa Boughwick, but Osric's men are already cutting there, behind a fort too strong to attack. Claim the three old groves and hold 30% of the forest until they leave.",
    map: { type: 'weald', size: 64, seed: 3391, at: [[.78, .78], [.5, .18], [.2, .74]] },
    you: { house: 'tor', age: 2, maxAge: 2, res: [200, 150, 150, 100], units: { villager: 5, scout: 1, lord: 1, spear: 4 } },
    rivals: [
      { house: 'gild', lord: 'osric', style: 'boom', base: 'fort', age: 2, maxAge: 2, firstAttack: 8, team: 1, strength: 1.2 },
      { house: 'bough', lord: 'sefa', style: 'rush', base: 'village', age: 2, maxAge: 2, firstAttack: 10, team: 0, strength: 0.8 }
    ],
    objectives: [
      { id: 'groves', text: 'Claim 3 old groves', main: true, type: 'claim', what: 'grove', n: 3 },
      { id: 'hold', text: 'Hold 30% of Harrowood, 4 minutes', main: true, type: 'holdLand', pct: 30, minutes: 4 },
      { id: 'camps', text: 'Build 3 lumber camps', main: false, type: 'build', what: 'lumber', n: 3, reward: { res: [0, 0, 150, 0] } },
      { id: 'watch', text: 'Build 3 towers', main: false, type: 'build', what: 'tower', n: 3, reward: { units: { archer: 4 } } },
      { id: 'fair', text: 'Build a market', main: false, type: 'build', what: 'market', n: 1, reward: { res: [0, 0, 200, 0] } }
    ],
    events: [
      { when: { min: 0 }, say: [
        ['sefa', "Rowan! You look terrible. Welcome to Harrowood. Careful with those axes."],
        ['hob', "Osric's fort has forty hired swords in it. We can't break it, but we can claim the land around it."],
        ['rowan', "Then we'll win with boundary stones. Let's find the three old groves."] ] },
      { when: { min: 2 }, say: [
        ['sefa', "You can't see far in a forest. Keep a scout walking your border."],
        ['hob', "Towers and lumber camps claim land cheaply. Put them at the edge of our border."] ] },
      { when: { min: 5 }, choice: { who: 'sefa',
        text: "My people want a promise. Swear you'll never cut past the boundary stones, and my archers will fight for you.",
        options: [
          { t: 'Promise', s: 'Lose 150 wood. Gain 6 Boughwick archers.', res: [0, -150, 0, 0], units: { archer: 6 }, setFlag: 'oath',
            say: [['sefa', "Good. If you break it, I'll know which tree told me."]] },
          { t: 'Cut the wood', s: 'Gain 400 wood. Sefa will remember.', res: [0, 400, 0, 0], setFlag: 'axe',
            say: [['sefa', "Then I'll keep count of every stump."]] }
        ] } },
      { when: { min: 8 }, wave: { rival: 0, units: { sword: 4, skirm: 3 } }, say: [
        ['osric', "Warden, you're behind on your payments and standing on my timber. I've sent some men to discuss it."] ] },
      { when: { see: 0 }, say: [
        ['hob', "That's Osric's fort. Fresh timber and plenty of guards. Best leave it alone."] ] },
      { when: { min: 12 }, wave: { rival: 0, units: { sword: 6, archer: 4, spear: 3 } }, say: [
        ['hob', "More Gildry swords by the stream. He hires them by the month, so he means to use them."] ] },
      { when: { done: 'groves' }, say: [
        ['sefa', "All three groves are yours. My grandmother is buried under the big oak. Keep the goats off her."],
        ['ysolt', "Ninety-foot beams, just what we need. Now hold the land until Osric's men give up."] ] },
      { when: { done: 'watch' }, say: [
        ['hob', "Three towers up. Sefa sent archers for them. She says ours couldn't hit the forest from inside it."] ] },
      { when: { min: 15 }, choice: { who: 'osric',
        text: "Three hundred gold today if your border stops at the stream. You need the money. I checked.",
        options: [
          { t: 'Take the gold', s: 'Gain 300 gold. Osric raids you anyway.', res: [0, 0, 300, 0], wave: { rival: 0, units: { sword: 6, archer: 4 } },
            say: [['sefa', "You took his money, and here come his swords anyway. Good deal, Rowan."]] },
          { t: 'Refuse', s: 'Sefa sends 4 archers.', units: { archer: 4 },
            say: [['rowan', "Tell him my border is fine where it is."]] }
        ] } },
      { when: { min: 18 }, wave: { rival: 0, units: { sword: 8, archer: 6, spear: 4, ram: 2 } }, say: [
        ['osric', "You turned down a fair offer. Here's an unfair one."] ] },
      { when: { attacked: true }, say: [
        ['sefa', "They're over the border. Pull back to your towers and let the archers work."] ] },
      { when: { min: 22 }, wave: { rival: 0, units: { sword: 9, archer: 7, spear: 5, ram: 3 } }, say: [
        ['hob', "Rams by the stream! They're coming for the Hall."] ] },
      { when: { lordFell: true }, say: [
        ['hob', "Warden's down! Get them back to the Hall."] ] }
    ],
    win: "Osric's men load their carts and go home. You have the oak for your cathedral. Sefa walks the new border twice without a word, then sends you some venison.",
    lose: "Osric holds the forest and his saws run day and night. Your cathedral will have to do without a roof.",
    spoils: [
      { t: 'Harrowood Oak', s: 'Villagers gather wood 15% faster', fx: 'wood' },
      { t: 'Boundary Stones', s: 'Your buildings claim more land', fx: 'land' }
    ] },

  // 3. RACE: age up, build an abbey, carry relics home across contested fords before the rival does.
  { id: 'c3', title: 'The Bone Road', place: 'The Lode Fords',
    brief: "Mother Ysolt won't crown you without the old coronation pieces, which are scattered along the river Lode. Osric wants them too. Reach the Age of Stone, build an abbey and bring home three pieces before he does.",
    map: { type: 'fords', size: 72, seed: 5518, at: [[.78, .78], [.2, .36], [.46, .17]], relics: 5 },
    you: { house: 'tor', age: 2, maxAge: 3, res: [350, 300, 200, 150], units: { villager: 8, scout: 2, lord: 1, spear: 6, archer: 6 } },
    rivals: [
      { house: 'gild', lord: 'osric', style: 'boom', base: 'hall', age: 2, maxAge: 3, firstAttack: 10, team: 1, strength: 1.0 },
      { house: 'mare', lord: 'dagny', style: 'raider', base: 'village', age: 2, maxAge: 3, firstAttack: 6, team: 1, strength: 0.9 }
    ],
    objectives: [
      { id: 'stone', text: 'Reach the Age of Stone', main: true, type: 'age', n: 3 },
      { id: 'abbey', text: 'Build an abbey', main: true, type: 'build', what: 'abbey', n: 1, after: 'stone' },
      { id: 'pieces', text: 'Bring home 3 coronation pieces', main: true, type: 'relics', n: 3, after: 'abbey', limit: 32 },
      { id: 'tollhouse', text: 'Claim the ruined toll house', main: false, type: 'claim', what: 'ruin', n: 1, reward: { res: [0, 0, 250, 0] } },
      { id: 'brothers', text: 'Train 3 monks', main: false, type: 'train', what: 'monk', n: 3, reward: { res: [0, 0, 0, 200] } },
      { id: 'fordcamp', text: "Burn Dagny's ford camp", main: false, type: 'destroy', rival: 1, reward: { units: { knight: 4 } } }
    ],
    events: [
      { when: { min: 0 }, say: [
        ['ysolt', "Five coronation pieces were saved from the fire: a horn, a book, a ring, a nail and a spoon. I need three."],
        ['rowan', "A spoon."],
        ['ysolt', "Kings have been crowned with that spoon for three hundred years. Be polite about it."],
        ['hob', "Osric wants them too. Reach the Age of Stone, then build an abbey. Only monks can carry the pieces."] ] },
      { when: { min: 3 }, say: [
        ['hob', "The river's too deep to wade. We can only cross at the fords, so hold on to them."] ] },
      { when: { min: 6 }, wave: { rival: 1, units: { scout: 5, skirm: 3 } }, say: [
        ['hob', "Marren riders at the near ford! Somebody's paying her again."] ] },
      { when: { min: 6, flag: 'mercy' }, say: [
        ['dagny', "Ivo's walking again and says hello. Sorry about the riders. Osric paid in advance."] ] },
      { when: { min: 6, flag: 'ransom' }, say: [
        ['dagny', "You charged me three hundred gold for my own son. I'm here to take it back."] ] },
      { when: { age: 3 }, res: [0, 0, 100, 100], say: [
        ['ysolt', "The Age of Stone at last. Build the abbey and I'll lend you my best monk."] ] },
      { when: { done: 'abbey' }, units: { monk: 1 }, say: [
        ['ysolt', "Send a monk to each piece, with guards. He's brave, but he's slow."] ] },
      { when: { min: 10 }, wave: { rival: 0, units: { sword: 6, archer: 5, spear: 3 } }, say: [
        ['osric', "I hear you're collecting antiques. So am I, and I can afford better movers."] ] },
      { when: { see: 0 }, say: [
        ['hob', "That's Osric's hall, across the water. Don't count the gold carts. It only upsets me."] ] },
      { when: { min: 14 }, wave: { rival: 1, units: { scout: 8, skirm: 4 } }, say: [
        ['osric', "My people have found the ring. It fits me rather well."] ] },
      { when: { min: 18 }, wave: { rival: 0, units: { sword: 8, archer: 6, knight: 4, ram: 2 } }, say: [
        ['hob', "Gildry knights at the east ford! Spears to the front, and hide the monk."] ] },
      { when: { min: 21 }, units: { archer: 6 }, say: [
        ['sefa', "I was passing. Six of my archers want to see this famous spoon. Give them something to shoot."] ] },
      { when: { min: 24 }, wave: { rival: 0, units: { knight: 6, sword: 10, archer: 8, catapult: 2 } }, say: [
        ['osric', "You're taking too long, Warden. I've sent catapults to hurry things along."] ] },
      { when: { rivalDown: 1 }, say: [
        ['dagny', "You burned my camp. Fair enough, I'd have burned yours. I'm going home."] ] },
      { when: { lordFell: true }, say: [
        ['hob', "The Warden's in the river! Fish them out and get them to the Hall."] ] }
    ],
    win: "Three pieces are safe in the abbey, the spoon among them. Ysolt says that's enough to crown you. Now for your brother. Osric is keeping him at Ledgerstone.",
    lose: "Osric's riders leave with the coronation pieces. Mother Ysolt could crown you without the spoon, but she has standards.",
    spoils: [
      { t: 'Pilgrim Road', s: 'Villagers gather gold 15% faster', fx: 'gold' },
      { t: "Ysolt's Infirmary", s: 'Units heal faster on your own land', fx: 'heal' }
    ] },

  // 4. ASSAULT: start with an army and a thin economy, break a walled fort while relief columns hit your rear.
  { id: 'c4', title: 'Ledgerstone', place: 'Ledgerstone Keep, the Low Tors',
    brief: "Osric keeps your brother at Ledgerstone, along with the debt records of every house. Your uncle Garrick built the walls and now guards them for Gildry pay. Build a siege workshop, break the gate, and watch the south road for Osric's relief columns.",
    map: { type: 'tors', size: 72, seed: 7742, at: [[.64, .7], [.24, .24], [.93, .93]] },
    you: { house: 'tor', age: 3, maxAge: 3, res: [500, 600, 300, 250], units: { villager: 12, scout: 1, lord: 1, sword: 8, spear: 4, archer: 6, knight: 3 } },
    rivals: [
      { house: 'tor', col: '#e9dfc4', lord: 'garrick', style: 'hold', base: 'fort', age: 3, maxAge: 3, firstAttack: 12, team: 1, strength: 1 },
      { house: 'gild', lord: 'osric', style: 'boom', base: 'none', age: 3, maxAge: 3, firstAttack: 8, team: 1, strength: 1.0 }
    ],
    objectives: [
      { id: 'yard', text: 'Build a siege workshop', main: true, type: 'build', what: 'siege', n: 1 },
      { id: 'rams', text: 'Train 3 rams', main: true, type: 'train', what: 'ram', n: 3, after: 'yard' },
      { id: 'keep', text: 'Take Ledgerstone', main: true, type: 'destroy', rival: 0 },
      { id: 'seams', text: 'Claim 2 mines', main: false, type: 'claim', what: 'mine', n: 2, reward: { res: [0, 0, 200, 300] } },
      { id: 'lodge', text: 'Build a castle', main: false, type: 'build', what: 'castle', n: 1, reward: { units: { knight: 4 } } },
      { id: 'cats', text: 'Train 2 catapults', main: false, type: 'train', what: 'catapult', n: 2, reward: { res: [0, 200, 200, 0] } }
    ],
    events: [
      { when: { min: 0 }, say: [
        ['hob', "Ledgerstone. Your uncle built it, and he's had twenty years to improve it."],
        ['garrick', "Go home, Rowan. I taught you how to attack a castle, and you were a terrible student."],
        ['rowan', "You also taught me to check the west wall, uncle. It needs repairs."],
        ['hob', "We have soldiers but few villagers. Mine stone and gold, then build a siege workshop. Swords won't break a gate."] ] },
      { when: { min: 3 }, say: [
        ['hob', "Keep the scout on the hills to the south. Osric's soldiers will come up that road."] ] },
      { when: { see: 0 }, say: [
        ['garrick', "There you are. You've grown. My wall hasn't shrunk, though."] ] },
      { when: { min: 8 }, wave: { rival: 1, units: { sword: 6, archer: 4, knight: 2 } }, say: [
        ['osric', "Warden, that's my castle. Some of my soldiers should be with you about now."] ] },
      { when: { done: 'yard' }, say: [
        ['hob', "Rams for the gate, catapults for the towers. Keep soldiers in front of both."] ] },
      { when: { done: 'rams' }, choice: { who: 'garrick',
        text: "Osric hasn't paid me in months. Cover it, and eight of my men will join you.",
        options: [
          { t: 'Pay your uncle', s: 'Lose 350 gold. Gain 8 swordsmen.', res: [0, 0, -350, 0], units: { sword: 8 },
            say: [['garrick', "Family rates. I'm still defending the castle, mind."]] },
          { t: 'Refuse', s: 'Keep your gold. Garrick attacks now.', wave: { rival: 0, units: { sword: 8, spear: 6, archer: 4 } },
            say: [['garrick', "Your father said the same. Go on, lads, and get those rams!"]] }
        ] } },
      { when: { min: 14 }, wave: { rival: 1, units: { sword: 8, archer: 6, knight: 4, catapult: 1 } }, say: [
        ['hob', "More soldiers on the south road. Osric's as regular as a ferry."] ] },
      { when: { min: 17 }, say: [
        ['ysolt', "Tam threw a note over the wall, tied to a bread roll. It says: hurry up, the food is awful."] ] },
      { when: { min: 20 }, wave: { rival: 1, units: { sword: 10, archer: 8, knight: 6, catapult: 2, ram: 2 } }, say: [
        ['osric', "This siege is costing us both, Warden. I'm adding it to your bill."] ] },
      { when: { min: 26 }, wave: { rival: 1, units: { sword: 12, archer: 10, knight: 8, catapult: 3 } }, say: [
        ['hob', "This is the biggest attack yet. Break that gate soon or we'll be the ones under siege."] ] },
      { when: { done: 'seams' }, say: [
        ['hob', "Both mines are ours. Garrick will miss that stone."] ] },
      { when: { attacked: true }, say: [
        ['hob', "They're on our land! Get the siege engines behind the spears."] ] },
      { when: { lordFell: true }, say: [
        ['garrick', "Rowan's down! Careful, you lot. That's still my family."] ] }
    ],
    win: "The gate falls and your uncle hands over the keys. Tam is in the cellar, alive and complaining. Beside him are the debt records of every house in the realm. Osric still has Gildwater, and the crown.",
    lose: "Ledgerstone holds, and Garrick has the gate mended by morning. Osric moves Tam somewhere worse and adds the siege to your debts.",
    spoils: [
      { t: "Garrick's Masons", s: 'All buildings cost 15% less', fx: 'build' },
      { t: 'Ledgerstone Engines', s: 'Siege engines get 10% more attack and health', fx: 'siege' }
    ] },

  // 5. TWO FRONTS: open valley, a boomer east and a raider west. The chapter 1 choice decides what the raider does at minute 10.
  { id: 'c5', title: 'Two Fires', place: 'Gildwater and the Long Grass',
    brief: "Osric has fallen back to Gildwater with the crown, and paid Dagny to attack your farms from the west. You're in the open valley between them. Reach the Age of Crowns and destroy Gildwater's hall. Sefa holds the north for you, for now.",
    map: { type: 'vale', size: 80, seed: 9063, at: [[.62, .62], [.85, .17], [.17, .85], [.2, .2]] },
    you: { house: 'tor', age: 3, maxAge: 4, res: [350, 350, 250, 200], units: { villager: 6, scout: 1, lord: 1, sword: 6, archer: 6, knight: 3 } },
    rivals: [
      { house: 'gild', lord: 'osric', style: 'boom', base: 'hall', age: 3, maxAge: 4, firstAttack: 9, team: 1, strength: 1.2 },
      { house: 'mare', lord: 'dagny', style: 'raider', base: 'hall', age: 3, maxAge: 4, firstAttack: 5, team: 1, strength: 1.1 },
      { house: 'bough', lord: 'sefa', style: 'rush', base: 'village', age: 3, maxAge: 3, firstAttack: 10, team: 0, strength: 0.8 }
    ],
    objectives: [
      { id: 'crowns', text: 'Reach the Age of Crowns', main: true, type: 'age', n: 4 },
      { id: 'gildwater', text: "Destroy Gildwater's hall", main: true, type: 'destroy', rival: 0 },
      { id: 'beacons', text: 'Claim 2 ruined watchtowers', main: false, type: 'claim', what: 'ruin', n: 2, reward: { units: { archer: 6 } } },
      { id: 'tithe', text: 'Own 35% of the valley', main: false, type: 'land', pct: 35, reward: { res: [0, 0, 400, 0] } },
      { id: 'holds', text: 'Build 2 castles', main: false, type: 'build', what: 'castle', n: 2, reward: { units: { knight: 6 } } },
      { id: 'slings', text: 'Train 2 trebuchets', main: false, type: 'train', what: 'trebuchet', n: 2, after: 'crowns', reward: { res: [0, 300, 0, 300] } }
    ],
    events: [
      { when: { min: 0 }, say: [
        ['hob', "Gildwater to the east, Dagny's riders to the west, and us in the middle. I've had better mornings."],
        ['sefa', "I'll hold the north wood. When Gildwater falls we all go home. Yes? Rowan?"],
        ['rowan', "When Gildwater falls, Osric has nowhere left to hide. Then we'll see."] ] },
      { when: { min: 1 }, choice: { who: 'hob',
        text: "We still have the debt records from Ledgerstone. Every house in the realm is in there. Burn them, or keep them?",
        options: [
          { t: 'Burn them', s: 'Free the debtors. Gain 10 spearmen.', units: { spear: 10 }, setFlag: 'burned',
            say: [['hob', "Forty years of my own debts, up in smoke. I feel quite light."]] },
          { t: 'Keep them', s: 'Gain 500 gold. The houses will resent you.', res: [0, 0, 500, 0], setFlag: 'ledger',
            say: [['hob', "Then everyone owes us now. I'll need a bigger desk."]] }
        ] } },
      { when: { min: 5 }, wave: { rival: 1, units: { scout: 6, knight: 2 } }, say: [
        ['dagny', "Morning, Warden. Osric's paid me to burn your farms. In advance, too. I like him."] ] },
      { when: { min: 9 }, wave: { rival: 0, units: { sword: 8, archer: 6, spear: 4 } }, say: [
        ['osric', "You took my money. Luckily, I keep it in two places. Here are some men I can still afford."] ] },
      { when: { min: 10, flag: 'mercy' }, turn: { rival: 1, team: 0 }, units: { knight: 4 }, say: [
        ['dagny', "Ivo told me you sent him home when you could have sold him. I'm on your side now. Osric can have some of his money back."],
        ['rowan', "Welcome. I'd still like my horse back."] ] },
      { when: { min: 10, flag: 'ransom' }, wave: { rival: 1, units: { knight: 8, scout: 8, skirm: 4 } }, say: [
        ['dagny', "You sold me my own son. I haven't forgotten, and I've brought everyone."] ] },
      { when: { min: 12, flag: 'mercy' }, wave: { rival: 0, units: { sword: 10, knight: 6, archer: 8, catapult: 2 } }, say: [
        ['osric', "Dagny has returned my money. I've spent it on more reliable people."] ] },
      { when: { min: 15 }, wave: { rival: 0, units: { sword: 10, archer: 8, knight: 4, catapult: 2 } }, say: [
        ['hob', "Gildry soldiers on the east road, with catapults. This isn't a raid, it's an invasion."] ] },
      { when: { age: 4 }, say: [
        ['ysolt', "The Age of Crowns. My masons are ready at Carrow. Finish this."],
        ['sefa', "The Age of Crowns. Nobody asked Harrowood about that."] ] },
      { when: { see: 0 }, say: [
        ['hob', "That's Gildwater. Aim for the big copper roof."] ] },
      { when: { min: 20 }, wave: { rival: 0, units: { sword: 12, knight: 8, archer: 8, catapult: 2, trebuchet: 1 } }, say: [
        ['osric', "I see you've reached my farms. Do wipe your feet."] ] },
      { when: { min: 21, flag: 'ransom' }, wave: { rival: 1, units: { knight: 10, scout: 6 } }, say: [
        ['dagny', "The west side again, Warden. You do keep leaving it open."] ] },
      { when: { min: 26 }, wave: { rival: 0, units: { sword: 14, knight: 10, archer: 10, trebuchet: 2 } }, say: [
        ['hob', "That's every soldier he can hire. Hold this, and he has nothing left to send."] ] },
      { when: { rivalDown: 1 }, say: [
        ['dagny', "My hall's gone. Well fought. I'm going home to raise horses and hold a grudge."] ] },
      { when: { lordFell: true }, say: [
        ['hob', "Warden's down! Shields up, and fetch a cart!"] ] }
    ],
    win: "Gildwater's hall falls into its own canal, but Osric isn't in it. He left two nights ago with the crown in a flour sack, heading for Carrow to build a cathedral of his own. Sefa watches your army go north and doesn't wave.",
    lose: "Attacked from both sides, Greyfell's army falls apart in a barley field. Osric buys the field the next day, at a very fair price.",
    spoils: [
      { t: 'Gildwater Armoury', s: 'Swords and spears get 10% more attack and health', fx: 'sword' },
      { t: 'Long Grass Remounts', s: 'Cavalry get 10% more attack and health', fx: 'horse' }
    ] },

  // 6. WONDER RACE: build and hold the Great Cathedral while the rival builds his, and an ally walks out mid-game.
  { id: 'c6', title: 'The Crown in the Flour Sack', place: 'Carrow',
    brief: "Osric is across the river with the crown and a half-built cathedral. Build yours first and protect it, and Mother Ysolt will crown you. Sefa is camped beside you, but she has been very quiet since Gildwater.",
    map: { type: 'fords', size: 80, seed: 12001, at: [[.78, .68], [.2, .24], [.54, .86], [.08, .62]] },
    you: { house: 'tor', age: 3, maxAge: 4, res: [400, 400, 300, 300], units: { villager: 7, scout: 1, lord: 1, sword: 6, archer: 6, knight: 4, monk: 1 } },
    rivals: [
      { house: 'gild', lord: 'osric', style: 'boom', base: 'hall', age: 4, maxAge: 4, firstAttack: 8, team: 1, strength: 1.4 },
      { house: 'bough', lord: 'sefa', style: 'rush', base: 'hall', age: 3, maxAge: 4, firstAttack: 12, team: 0, strength: 1.3 },
      { house: 'mare', lord: 'dagny', style: 'raider', base: 'none', age: 4, maxAge: 4, firstAttack: 6, team: 1, strength: 1.0 }
    ],
    objectives: [
      { id: 'crowns', text: 'Reach the Age of Crowns', main: true, type: 'age', n: 4 },
      { id: 'cathedral', text: 'Build and protect the Great Cathedral', main: true, type: 'wonder', after: 'crowns', limit: 40 },
      { id: 'works', text: "Destroy Osric's hall", main: false, type: 'destroy', rival: 0, reward: { res: [0, 0, 500, 300] } },
      { id: 'strays', text: 'Recover the ring and the nail', main: false, type: 'relics', n: 2, reward: { res: [0, 0, 400, 0] } },
      { id: 'gates', text: 'Claim 2 ruined gate towers', main: false, type: 'claim', what: 'ruin', n: 2, reward: { res: [0, 0, 0, 400] } }
    ],
    events: [
      { when: { min: 0 }, say: [
        ['ysolt', "I trained here as a girl. The old foundations are still good. Build the Great Cathedral and I'll do the rest."],
        ['hob', "Osric's across the river with the crown and every mason money can buy."],
        ['rowan', "Then we build faster. Sefa, will you hold the fords?"],
        ['sefa', "For now."] ] },
      { when: { min: 3 }, say: [
        ['osric', "The crown is for sale, Warden. Four thousand gold and a signature. No? Then we race."] ] },
      { when: { min: 6, flag: 'mercy' }, turn: { rival: 2, team: 0 }, units: { knight: 6 }, say: [
        ['dagny', "Ivo wants to see a coronation. I've brought knights to make sure there is one."] ] },
      { when: { min: 6, flag: 'ransom' }, wave: { rival: 2, units: { knight: 8, scout: 8 } }, say: [
        ['dagny', "Osric's paying double to see you lose. I didn't even haggle."] ] },
      { when: { min: 8 }, wave: { rival: 0, units: { sword: 10, archer: 8, knight: 4 } }, say: [
        ['osric', "My masons work in shifts. So do my soldiers. Here's the morning shift."] ] },
      { when: { age: 4, noflag: 'charter' }, turn: { rival: 1, team: 2 }, say: [
        ['sefa', "I fought so that nobody would own Harrowood. I won't help you become the one who does. We're done, Rowan."],
        ['hob', "She's left the fords. She's against us and Osric both. Watch the trees."] ] },
      { when: { age: 4, flag: 'axe' }, wave: { rival: 1, units: { archer: 12, skirm: 6, spear: 6 } }, say: [
        ['sefa', "Four hundred and six stumps, Rowan. I kept count."] ] },
      { when: { min: 12, flag: 'ledger' }, wave: { rival: 0, units: { spear: 10, sword: 8, archer: 6 } }, say: [
        ['osric', "I told the small houses who holds their debts now. They were upset, so I lent them some spears."] ] },
      { when: { min: 12, flag: 'burned' }, units: { spear: 8, sword: 6 }, say: [
        ['hob', "Friends at the gate, Warden. You cleared their debts, and they want to help."] ] },
      { when: { min: 14 }, wave: { rival: 0, units: { sword: 12, knight: 8, archer: 10, catapult: 3 } }, say: [
        ['osric', "My cathedral has its first arch. How's yours? Oh dear, I can see it from here."] ] },
      { when: { min: 18, flag: 'ransom' }, wave: { rival: 2, units: { knight: 12, scout: 8 } }, say: [
        ['dagny', "Still angry, Warden. That's what you get for selling my son."] ] },
      { when: { min: 20 }, wave: { rival: 0, units: { sword: 14, knight: 10, archer: 10, trebuchet: 2, ram: 2 } }, say: [
        ['hob', "Trebuchets on the far bank, aiming at our cathedral! Take them out."] ] },
      { when: { min: 22, flag: 'oath' }, choice: { who: 'sefa',
        text: "Sign a charter before you wear that crown. The ruler must answer to the houses. Do that, and Harrowood is with you.",
        options: [
          { t: 'Sign the charter', s: 'Share power. Sefa returns with 8 archers.', turn: { rival: 1, team: 0 }, units: { archer: 8 }, setFlag: 'charter',
            say: [['sefa', "You kept your promise about the trees. I'm betting you'll keep this one too."]] },
          { t: 'No terms', s: 'Keep all the power. Sefa stays your enemy.', setFlag: 'iron',
            say: [['rowan', "Tell her I've signed enough paper for one lifetime."]] }
        ] } },
      { when: { min: 27 }, wave: { rival: 0, units: { sword: 16, knight: 12, archer: 12, trebuchet: 3, catapult: 3 } }, say: [
        ['osric', "Everyone I can pay is on your side of the river, Warden. This is your final demand."] ] },
      { when: { rivalDown: 0 }, say: [
        ['osric', "You've burned my cathedral. The crown's in a flour sack by the altar. I'll want a receipt."] ] },
      { when: { rivalDown: 1, noflag: 'charter' }, say: [
        ['sefa', "My hall's gone. Wear your crown, then. Harrowood will remember."] ] },
      { when: { lordFell: true }, say: [
        ['ysolt', "The Warden is down! Bring them to me. I didn't come all this way to crown a corpse."] ] }
    ],
    win: "The cathedral is finished. Osric's has no roof and nobody in it. Mother Ysolt lays out the coronation pieces, looks at your muddy boots and sighs.",
    lose: "Osric is crowned in a cathedral built on credit, and his first act is to check who owes him money. You do.",
    ending: [ { flag: 'charter', id: 'charter' }, { id: 'crown' } ] }
  ],

  endings: {
    crown: { title: 'The Iron Crown',
      text: "Mother Ysolt sets the crown on your head in a cathedral that still smells of sawdust. The houses kneel because they have to. Sefa doesn't come. There are fires in Harrowood that winter, and no letters. Tam keeps the accounts. Hob complains that the throne room is draughty. The realm has one ruler and one law, and both are yours. You sleep with a spear by the door." },
    charter: { title: 'The Open Hall',
      text: "You sign the charter before Ysolt will lift the crown, and every house signs after you. Sefa reads it twice for tricks and finds only Hob's spelling. The crown is still heavy, but now four houses share the weight. Harrowood keeps its trees. Tam keeps the accounts, and they balance. Osric is allowed to open a very small bank. Most nights, you sleep with the door unlocked." }
  }
};
