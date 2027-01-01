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
    meet: ["Dagny Marren. That's a nice granary. I'll be back for it.", "You've built on good grazing. My horses thank you in advance."],
    attack: ["Riders at your fence. Count your villagers now, it saves time later.", "We'll be quick. We always are."],
    hurt: ["That cost me good horses. I'm adding them to your bill.", "Fine. You bite. I'll come round the other side."],
    age: ["New age, same saddle. Keep up.", "We've built a proper stable. The horses are insufferable about it."],
    win: ["Your hall makes a fine windbreak. Ride on, lads.", "Nothing personal. The grass will cover it by spring."],
    lose: ["Well ridden. I'm off home to breed faster horses.", "You'd have made a decent Marren. Terrible seat, though."] } },
  bough: { name: 'Sefa Boughwick', style: 'rush', taunts: {
    meet: ["Sefa Boughwick. I've watched you for an hour. You chop like a townsman.", "You're standing in my forest. Briefly."],
    attack: ["Look up. No, too late.", "My archers were bored. You've built so many things to shoot."],
    hurt: ["Ow. Noted. The trees are noting it too.", "You got lucky in open ground. Come and try it under the leaves."],
    age: ["We've moved up in the world. Higher branches.", "New bows. Yew, six feet long. You'll meet them shortly."],
    win: ["Leave the stumps. Something will grow there.", "Your land goes back to bramble. It was happier as bramble."],
    lose: ["Cut it all down, then. See what holds your hillsides up.", "Harrowood is patient. You won't live as long as an oak."] } },
  tor: { name: 'Garrick Torrow', style: 'hold', taunts: {
    meet: ["Garrick Torrow. I build walls. You'll find them where you least want them.", "Come closer, by all means. I've towers that need the practice."],
    attack: ["I've come out from behind the wall. Consider yourself honoured.", "My infantry walks slowly. It gives you time to think about it."],
    hurt: ["You've chipped my wall. My masons are laughing.", "A dent. I'll have it mended by supper."],
    age: ["More stone, thicker walls. I can do this for years.", "New age. I've celebrated by adding a second gate."],
    win: ["Your hall was built badly. I say that as a professional.", "Nothing stands that wasn't built to. Yours wasn't."],
    lose: ["You found the weak course in the wall. I taught somebody too well.", "Take the keep. Mind the third stair, it's loose."] } },
  gild: { name: 'Osric Gildry', style: 'boom', taunts: {
    meet: ["Osric Gildry. I have taken the liberty of opening an account in your name.", "Charming village. I've valued it. You would be surprised how little."],
    attack: ["These gentlemen are paid by the hour. Please die promptly.", "I dislike war. It's costly. So I've bought enough to make it short."],
    hurt: ["That was a costly morning. You'll find it on your invoice.", "You've damaged leased equipment. There are penalties."],
    age: ["A new age. I bought it outright.", "My masons finished early. I docked them nothing. I'm in a fine mood."],
    win: ["Your estate has been wound up. My clerks will see to the chairs.", "Closed, with a balance in my favour. They always are."],
    lose: ["A loss. I shall write it off against next year.", "You've ruined me. Temporarily. I keep a second set of books."] } }
};

const CAMPAIGN = {
  title: 'The Crown in Pawn',
  premise: "The last king died owing House Gildry everything, his crown included. Twelve years on, Osric Gildry holds the crown and your brother Tam. Rebuild the Great Cathedral at Carrow and be crowned in it before Osric buys the realm outright.",
  chapters: [

  // 1. SURVIVE: no enemy base, timed waves, thin food. Tutorial.
  { id: 'c1', title: 'The Hungry Month', place: 'Greyfell, under the High Tors',
    brief: "Twelve years since the King's Fire, and Greyfell is down to thatch and turnips. House Gildry holds your brother Tam against your late father's debts, and has hired Dagny Marren's riders to collect the rest. Get a roof on and a crop in. Put spears at the gap and hold until the pass snows shut. Then the real work starts: a cathedral at Carrow, and a crown.",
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
      { id: 'fence', text: 'Raise 8 palisade sections', main: false, type: 'build', what: 'palisade', n: 8, reward: { units: { skirm: 4 } } },
      { id: 'seam', text: 'Claim the old tin mine', main: false, type: 'claim', what: 'mine', n: 1, reward: { res: [0, 0, 0, 200] } },
      { id: 'toll', text: 'Kill 25 raiders', main: false, type: 'kill', n: 25, reward: { res: [150, 0, 100, 0] } }
    ],
    events: [
      { when: { min: 0 }, say: [
        ['hob', "Five pairs of hands and a debt the size of a hill. Welcome home, Warden."],
        ['rowan', "Houses first, then farms. I can be cold or hungry. I refuse to be both."],
        ['ysolt', "Carrow can wait one winter. It has waited twelve. Get these people under thatch and I will start writing to masons."],
        ['hob', "Tap a villager, then tap a tree or a berry bush. They know what to do. Mostly."] ] },
      { when: { done: 'roof' }, say: [
        ['hob', "Every building claims the ground around it. See the border? We build only inside it. Held land pays a tithe in gold."],
        ['hob', "Farms next, close to the Hall. A short walk is a full basket."] ] },
      { when: { min: 4 }, wave: { rival: 0, units: { scout: 4, skirm: 2 } }, say: [
        ['dagny', "Dagny Marren, collecting for House Gildry. Nothing personal. Leave the grain by the gate and nobody gets trampled."],
        ['rowan', "She's early. Creditors usually are."] ] },
      { when: { done: 'yard' }, say: [
        ['hob', "Spearmen stop horses. Swordsmen stop spearmen. Hold the narrow ground between the hills and let her come to you."] ] },
      { when: { min: 7 }, res: [-60, 0, 0, 0], say: [
        ['hob', "Rats in the granary. We've lost a week of oats. I counted twice, hoping to be wrong."] ] },
      { when: { min: 8 }, wave: { rival: 0, units: { scout: 5, spear: 3 } }, say: [
        ['dagny', "Back again. My horses are bored and Osric pays by the day."] ] },
      { when: { age: 2 }, res: [100, 0, 0, 50], say: [
        ['ysolt', "Timber halls. We are a village again. Here are the abbey's winter stores. Do not tell the abbey."],
        ['hob', "Oak lets us build towers. A tower on the gap shoots all day and never asks for supper."] ] },
      { when: { attacked: true }, say: [
        ['hob', "They're inside the border! Fight on our own land. Our wounded mend faster near the Hall."] ] },
      { when: { min: 11 }, wave: { rival: 0, units: { scout: 6, sword: 4, skirm: 4 } }, say: [
        ['dagny', "Osric's patience has run out, so mine has too. Take the mill, lads."] ] },
      { when: { min: 13 }, choice: { who: 'hob',
        text: "We pulled a boy from under a dead horse. Broken leg, fifteen, Dagny's own son Ivo. What do we do with him?",
        options: [
          { t: 'Send him home', s: 'Costs 80 food. Dagny will remember it.', res: [-80, 0, 0, 0], setFlag: 'mercy',
            say: [['rowan', "Splint the leg and lend him the grey mare. I want the mare back."]] },
          { t: 'Sell him back', s: 'Gain 300 gold. Dagny will remember that too.', res: [0, 0, 300, 0], setFlag: 'ransom',
            say: [['rowan', "She collects debts for a living. She will understand an invoice."]] }
        ] } },
      { when: { min: 14 }, wave: { rival: 0, units: { scout: 7, sword: 5, skirm: 4 } }, say: [
        ['dagny', "Last ride before the snow. Everything we have, into that gap. I'm owed a bonus."],
        ['ysolt', "Snow on the pass by dusk. Hold a little longer and she cannot get her horses home."] ] },
      { when: { lordFell: true }, say: [
        ['hob', "The Warden's down! Carry them to the Hall. They'll mend, given time and soup."] ] }
    ],
    win: "Snow shuts the pass at dusk. Dagny's riders turn for the Long Grass with less than they came for. Greyfell has a wall and a grudge. Tam is still in a Gildry counting house and Carrow is still a ruin. You have made a start.",
    lose: "Greyfell burns for the second time in twelve years. Dagny's riders take the grain and the good pots. Osric Gildry writes one line in his ledger and turns the page.",
    spoils: [
      { t: 'Greyfell Granary', s: 'Villagers gather food 15% faster', fx: 'food' },
      { t: 'The Gap Watch', s: 'Towers and halls shoot harder', fx: 'towers' }
    ] },

  // 2. LAND: capped at Age of Oak, enemy fort too strong to break. Win by claiming and holding.
  { id: 'c2', title: 'The Quiet Acre', place: 'Harrowood',
    brief: "A cathedral needs oak beams ninety feet long, and those grow in one place. Harrowood belongs to Sefa Boughwick, who owes you a favour and dislikes axes. Osric's timber reeve is already there, behind a paid-up stockade you cannot break this year. So take the wood the slow way. Claim the three old groves and hold near a third of the forest. Let the boundary stones do the arguing.",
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
        ['sefa', "Rowan Torrow. You look terrible. Welcome to Harrowood. Mind where you put your feet, and your axes."],
        ['hob', "Osric's reeve has a stockade by the stream and forty paid swords. We can't break it. We can out-build it."],
        ['rowan', "Then we win this one with boundary stones. Find me the three old groves."] ] },
      { when: { min: 2 }, say: [
        ['sefa', "You hill people go blind among trees. Anything can stand ten paces off unseen. Keep a scout walking your border."],
        ['hob', "A tower claims ground cheaply. So does a lumber camp. Put them on the edge of what we own."] ] },
      { when: { min: 5 }, choice: { who: 'sefa',
        text: "My people want your word. Swear no axe of yours passes the boundary stones, ever, and my archers are yours.",
        options: [
          { t: 'Swear the boundary oath', s: 'Lose 150 wood. Gain 6 Boughwick archers.', res: [0, -150, 0, 0], units: { archer: 6 }, setFlag: 'oath',
            say: [['sefa', "Witnessed. Break it and I will know which tree told me."]] },
          { t: 'Cut what Carrow needs', s: 'Gain 400 wood. Sefa counts every stump.', res: [0, 400, 0, 0], setFlag: 'axe',
            say: [['sefa', "Then I will keep a tally. You of all people know about tallies."]] }
        ] } },
      { when: { min: 8 }, wave: { rival: 0, units: { sword: 4, skirm: 3 } }, say: [
        ['osric', "Warden. Your account is in arrears and you are standing on my timber. I have sent some men to discuss it."] ] },
      { when: { see: 0 }, say: [
        ['hob', "There's the reeve's stockade. Fresh pitch on every log. That is what paying on time looks like."] ] },
      { when: { min: 12 }, wave: { rival: 0, units: { sword: 6, archer: 4, spear: 3 } }, say: [
        ['hob', "More Gildry swords on the stream path. He rents them by the month, so he means to use them."] ] },
      { when: { done: 'groves' }, say: [
        ['sefa', "All three groves inside your stones. My grandmother is buried under the big one. Keep the goats off her."],
        ['ysolt', "Ninety-foot beams. I measured one with my own girdle. Now hold the ground until his reeve gives up."] ] },
      { when: { done: 'watch' }, say: [
        ['hob', "Three towers up. Sefa sent archers to stand in them. Says our lot couldn't hit the forest from inside it."] ] },
      { when: { min: 15 }, choice: { who: 'osric',
        text: "A proposal. Three hundred gold, today, and your stones stop at the stream. You need the money. I have checked.",
        options: [
          { t: 'Take the purse', s: 'Gain 300 gold. Osric raids you anyway.', res: [0, 0, 300, 0], wave: { rival: 0, units: { sword: 6, archer: 4 } },
            say: [['sefa', "You took his silver in my forest. And look, here come his swords regardless. Well bargained."]] },
          { t: 'Send it back', s: 'Gain nothing. Sefa sends 4 archers.', units: { archer: 4 },
            say: [['rowan', "Tell him my stones are comfortable where they are."]] }
        ] } },
      { when: { min: 18 }, wave: { rival: 0, units: { sword: 8, archer: 6, spear: 4, ram: 2 } }, say: [
        ['osric', "You declined a fair offer. I will now make an unfair one."] ] },
      { when: { attacked: true }, say: [
        ['sefa', "They're over your stones. Pull back to your towers and make them walk into the arrows."] ] },
      { when: { min: 22 }, wave: { rival: 0, units: { sword: 9, archer: 7, spear: 5, ram: 3 } }, say: [
        ['hob', "Rams on the stream path. He's given up arguing with the stones and means to argue with the Hall."] ] },
      { when: { lordFell: true }, say: [
        ['hob', "Warden's down! Get them back to the Hall before the crows take an interest."] ] }
    ],
    win: "The boundary stones stand where you set them, and Osric's reeve can count. He loads his carts and goes downriver. Harrowood will give you beams for a cathedral. Sefa walks the new border twice without a word, then sends a haunch of venison.",
    lose: "Osric's stones ring the forest and his saws run day and night. The oak goes downriver to Gildwater as planks. Sefa's people move deeper in. Your cathedral will have a fine roof of sky.",
    spoils: [
      { t: 'Harrowood Oak', s: 'Villagers gather wood 15% faster', fx: 'wood' },
      { t: 'Boundary Stones', s: 'Your buildings claim wider borders', fx: 'land' }
    ] },

  // 3. RACE: age up, build an abbey, carry relics home across contested fords before the rival does.
  { id: 'c3', title: 'The Bone Road', place: 'The Lode Fords',
    brief: "Mother Ysolt will crown nobody without the coronation pieces, and they left Carrow in five different saddlebags the night it burned. They lie scattered along the river Lode. Osric's clerks have the same list and better horses. Reach the Age of Stone and raise an abbey. Then bring home three pieces before he does. Dagny's riders work the fords for whoever pays.",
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
        ['ysolt', "Five pieces left Carrow the night it burned. A horn, a book, a ring, a nail and the anointing spoon. I need three."],
        ['rowan', "A spoon."],
        ['ysolt', "Kings have been made with that spoon for three hundred years. You will be civil to it."],
        ['hob', "Osric's clerks have the same list. First the Age of Stone, then an abbey. Only monks can carry the pieces home."] ] },
      { when: { min: 3 }, say: [
        ['hob', "The Lode is too deep to wade. Cross at the fords only. Whoever holds a ford decides who gets wet."] ] },
      { when: { min: 6 }, wave: { rival: 1, units: { scout: 5, skirm: 3 } }, say: [
        ['hob', "Marren riders at the near ford. Somebody is paying her again."] ] },
      { when: { min: 6, flag: 'mercy' }, say: [
        ['dagny', "Ivo walks again and sends his regards. I send riders. Osric pays in advance, you see."] ] },
      { when: { min: 6, flag: 'ransom' }, say: [
        ['dagny', "Three hundred gold for my own son. I have come to earn it back, with interest."] ] },
      { when: { age: 3 }, res: [0, 0, 100, 100], say: [
        ['ysolt', "Stone at last. Raise the abbey and I will lend you my steadiest brother. He can outwalk a mule."] ] },
      { when: { done: 'abbey' }, units: { monk: 1 }, say: [
        ['ysolt', "Send a monk to each piece and walk him home under guard. He is brave and slow, a poor mix at a ford."] ] },
      { when: { min: 10 }, wave: { rival: 0, units: { sword: 6, archer: 5, spear: 3 } }, say: [
        ['osric', "I hear you are collecting antiques. So am I. Mine will be kept in much better condition."] ] },
      { when: { see: 0 }, say: [
        ['hob', "Gildry's hall, across the water. Count the gold carts. No, don't. It only upsets me."] ] },
      { when: { min: 14 }, wave: { rival: 1, units: { scout: 8, skirm: 4 } }, say: [
        ['osric', "My clerks have found the ring. It fits. I mention this only in the spirit of full disclosure."] ] },
      { when: { min: 18 }, wave: { rival: 0, units: { sword: 8, archer: 6, knight: 4, ram: 2 } }, say: [
        ['hob', "Knights on the east ford, in Gildry yellow. Spears to the front, and somebody hide the monk."] ] },
      { when: { min: 21 }, units: { archer: 6 }, say: [
        ['sefa', "I was passing. Six of mine wanted a look at this famous spoon. Point them at something."] ] },
      { when: { min: 24 }, wave: { rival: 0, units: { knight: 6, sword: 10, archer: 8, catapult: 2 } }, say: [
        ['osric', "The season is closing, Warden. I have sent catapults to help you reach a decision."] ] },
      { when: { rivalDown: 1 }, say: [
        ['dagny', "You've burned my camp. Fair. I'd have burned yours. I'm going home to count what Osric still owes me."] ] },
      { when: { lordFell: true }, say: [
        ['hob', "The Warden's in the river! Fish them out and get them to the Hall. Mind the monk."] ] }
    ],
    win: "Three pieces lie in the abbey chest, the anointing spoon among them. Ysolt says the rite will stand with three. Osric keeps the rest and, in his strongroom at Ledgerstone, your brother. The order of business is now clear.",
    lose: "Osric's clerks ride south with the pieces wrapped in wool. Mother Ysolt could still say the words over you. She would be saying them over a pretender with no spoon, and she has standards.",
    spoils: [
      { t: 'Pilgrim Road', s: 'Villagers gather gold 15% faster', fx: 'gold' },
      { t: "Ysolt's Infirmary", s: 'Units heal faster on your own land', fx: 'heal' }
    ] },

  // 4. ASSAULT: start with an army and a thin economy, break a walled fort while relief columns hit your rear.
  { id: 'c4', title: 'Ledgerstone', place: 'Ledgerstone Keep, the Low Tors',
    brief: "Ledgerstone is where Osric keeps what matters to him: the debt rolls of four houses, and your brother. Your uncle Garrick Torrow built the walls and now holds them for Gildry pay. He knows every trick you know, because he taught you most of them. Build a siege workshop and bring rams to the gate. Osric's relief columns come up the south road on a schedule.",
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
        ['hob', "Ledgerstone. Your uncle built it to be a nuisance to armies, and he has had twenty years to improve it."],
        ['garrick', "Go home, Rowan. I taught you to lay siege on this very wall. You were a poor student."],
        ['rowan', "You taught me on the east wall, uncle. I notice you've stopped repairing the west."],
        ['hob', "We've soldiers and few hands. Villagers on stone and gold, then a siege workshop. Swords do nothing to a gate."] ] },
      { when: { min: 3 }, say: [
        ['hob', "Hills hide whatever stands behind them. Keep the scout on the high ground south. Osric's relief comes by that road."] ] },
      { when: { see: 0 }, say: [
        ['garrick', "There you are. You've grown. The wall has not shrunk. Osric pays on the first of the month, which your father never managed."] ] },
      { when: { min: 8 }, wave: { rival: 1, units: { sword: 6, archer: 4, knight: 2 } }, say: [
        ['osric', "Warden, you are besieging my property. The first relief column should be with you about now."] ] },
      { when: { done: 'yard' }, say: [
        ['hob', "Rams for the gate, catapults for the towers. Keep both behind the infantry. An engine alone is firewood."] ] },
      { when: { done: 'rams' }, choice: { who: 'garrick',
        text: "Osric owes me two seasons' pay. Match it, and eight of my men find they prefer your colours.",
        options: [
          { t: 'Pay your uncle', s: 'Lose 350 gold. Eight swordsmen change sides.', res: [0, 0, -350, 0], units: { sword: 8 },
            say: [['garrick', "Family rates. Don't tell the others. I still hold the keep, mind."]] },
          { t: 'Torrows do not pay Torrows', s: 'Keep your gold. Garrick sorties at once.', wave: { rival: 0, units: { sword: 8, spear: 6, archer: 4 } },
            say: [['garrick', "Your father said the same. Out the postern, lads, and mind the rams."]] }
        ] } },
      { when: { min: 14 }, wave: { rival: 1, units: { sword: 8, archer: 6, knight: 4, catapult: 1 } }, say: [
        ['hob', "Second column on the south road. He runs his wars like a ferry service."] ] },
      { when: { min: 17 }, say: [
        ['ysolt', "A note came over the wall, tied to a bread roll. Tam's hand. It says: hurry up, the food is appalling."] ] },
      { when: { min: 20 }, wave: { rival: 1, units: { sword: 10, archer: 8, knight: 6, catapult: 2, ram: 2 } }, say: [
        ['osric', "You are running up costs on both sides, Warden. I keep a tally for you. It has grown."] ] },
      { when: { min: 26 }, wave: { rival: 1, units: { sword: 12, archer: 10, knight: 8, catapult: 3 } }, say: [
        ['hob', "Third column, the biggest yet. Break that gate today or we'll be the ones under siege."] ] },
      { when: { done: 'seams' }, say: [
        ['hob', "Both mines ours. Garrick's masons will miss that stone before we do."] ] },
      { when: { attacked: true }, say: [
        ['hob', "They're on our ground! Pull the engines back behind the spears."] ] },
      { when: { lordFell: true }, say: [
        ['garrick', "Rowan's down. Carry the Warden off gently, you oafs. That is still my kin."] ] }
    ],
    win: "The gate is kindling and your uncle hands over his keys with poor grace. Tam is in the cellar, alive and rude about the delay. Beside him stand four iron chests: the debt rolls of every house in the realm. Osric has lost his strongroom. He still has Gildwater, and the crown.",
    lose: "Ledgerstone stands. Garrick patches the gate by morning, as you knew he would. Osric moves Tam downriver to a room with a smaller window and adds the cost of the siege to your account.",
    spoils: [
      { t: "Garrick's Masons", s: 'All buildings cost 15% less', fx: 'build' },
      { t: 'Ledgerstone Engines', s: 'Siege engines gain 10% attack and health', fx: 'siege' }
    ] },

  // 5. TWO FRONTS: open valley, a boomer east and a raider west. The chapter 1 choice decides what the raider does at minute 10.
  { id: 'c5', title: 'Two Fires', place: 'Gildwater and the Long Grass',
    brief: "Osric has pulled everything back to Gildwater, the crown with it, and paid Dagny Marren a season in advance to burn your farms from the west. You stand in the open valley between them with no hill to hide behind. Sefa holds your north flank, for now. Reach the Age of Crowns and pull down Gildwater's hall. Whatever you do about Dagny, do it before harvest.",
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
        ['hob', "Gildwater east and Dagny's riders west. We are the barley field in between. I've had better mornings."],
        ['sefa', "I'll hold the north wood. When Gildwater falls we all go home. Yes? Rowan? Yes?"],
        ['rowan', "When Gildwater falls, Osric has nowhere left to keep a crown. Then we'll see."] ] },
      { when: { min: 1 }, choice: { who: 'hob',
        text: "The Ledgerstone debt rolls are still in the cart. Every house in the realm is in there. Burn them, or keep them?",
        options: [
          { t: 'Burn the rolls', s: 'Every debt dies. Ten freed debtors take up spears.', units: { spear: 10 }, setFlag: 'burned',
            say: [['hob', "Forty years of my own arrears, gone up the chimney. I feel quite light."]] },
          { t: 'Keep the rolls', s: 'Gain 500 gold. The houses now owe you.', res: [0, 0, 500, 0], setFlag: 'ledger',
            say: [['hob', "Then we are the counting house now. I will need a bigger desk."]] }
        ] } },
      { when: { min: 5 }, wave: { rival: 1, units: { scout: 6, knight: 2 } }, say: [
        ['dagny', "Morning, Warden. Osric's paid for a season of burnt farms. I do like a customer who pays ahead."] ] },
      { when: { min: 9 }, wave: { rival: 0, units: { sword: 8, archer: 6, spear: 4 } }, say: [
        ['osric', "You took my strongroom. I took the precaution of having two. Here are some men I can still afford."] ] },
      { when: { min: 10, flag: 'mercy' }, turn: { rival: 1, team: 0 }, units: { knight: 4 }, say: [
        ['dagny', "Ivo says you lent him a horse when you could have sold him. I'm giving Osric his money back. Some of it."],
        ['rowan', "Welcome. I would still like the grey mare returned."] ] },
      { when: { min: 10, flag: 'ransom' }, wave: { rival: 1, units: { knight: 8, scout: 8, skirm: 4 } }, say: [
        ['dagny', "You sold me my own son. I kept the receipt. Today I'm collecting on it."] ] },
      { when: { min: 12, flag: 'mercy' }, wave: { rival: 0, units: { sword: 10, knight: 6, archer: 8, catapult: 2 } }, say: [
        ['osric', "The Marren woman has returned my fee. How quaint. I have spent it on more dependable people."] ] },
      { when: { min: 15 }, wave: { rival: 0, units: { sword: 10, archer: 8, knight: 4, catapult: 2 } }, say: [
        ['hob', "Gildry column on the east road, with engines. He's stopped raiding and started invading."] ] },
      { when: { age: 4 }, say: [
        ['ysolt', "The Age of Crowns. I have masons waiting at Carrow and a spoon in a box. Finish this."],
        ['sefa', "Crowns. That's what they call this age, is it. Nobody asked Harrowood."] ] },
      { when: { see: 0 }, say: [
        ['hob', "Gildwater. Canals, and a hall with a copper roof. Aim the trebuchets at the copper roof."] ] },
      { when: { min: 20 }, wave: { rival: 0, units: { sword: 12, knight: 8, archer: 8, catapult: 2, trebuchet: 1 } }, say: [
        ['osric', "I am told you have reached my outer farms. Do wipe your feet. Everything here is mortgaged to somebody."] ] },
      { when: { min: 21, flag: 'ransom' }, wave: { rival: 1, units: { knight: 10, scout: 6 } }, say: [
        ['dagny', "West side again, Warden. You do keep leaving it open."] ] },
      { when: { min: 26 }, wave: { rival: 0, units: { sword: 14, knight: 10, archer: 10, trebuchet: 2 } }, say: [
        ['hob', "That's every sword he can rent between here and the sea. Hold this and he has nothing left to send."] ] },
      { when: { rivalDown: 1 }, say: [
        ['dagny', "My hall's ash. Well fought. Osric's fee is spent, so I'm going home to raise horses and a grudge."] ] },
      { when: { lordFell: true }, say: [
        ['hob', "Warden's down, in the open! Shields round, and fetch a cart!"] ] }
    ],
    win: "Gildwater's hall comes down into its own canal. Osric is not in it. He left by barge two nights ago with the crown in a flour sack, bound for Carrow, where his masons are already laying a cathedral floor. Sefa watches your engines roll north and does not wave.",
    lose: "Caught between the counting house and the Long Grass, Greyfell's army comes apart in a barley field. Osric buys the field the next day, at a fair price, from the widow.",
    spoils: [
      { t: 'Gildwater Armoury', s: 'Swords and spears gain 10% attack and health', fx: 'sword' },
      { t: 'Long Grass Remounts', s: 'Cavalry gain 10% attack and health', fx: 'horse' }
    ] },

  // 6. WONDER RACE: build and hold the Great Cathedral while the rival builds his, and an ally walks out mid-game.
  { id: 'c6', title: 'The Crown in the Flour Sack', place: 'Carrow',
    brief: "Carrow, twelve years burned. Osric sits across the river with the crown and a half-built cathedral, and means to be anointed before the frost. Build yours first. Raise the Great Cathedral on the old foundations and hold it, and Mother Ysolt will do the rest. Sefa Boughwick camps on your side of the fords. She has been very quiet since Gildwater.",
    map: { type: 'fords', size: 80, seed: 12001, at: [[.78, .68], [.2, .24], [.54, .86], [.08, .62]] },
    you: { house: 'tor', age: 3, maxAge: 4, res: [400, 400, 300, 300], units: { villager: 7, scout: 1, lord: 1, sword: 6, archer: 6, knight: 4, monk: 1 } },
    rivals: [
      { house: 'gild', lord: 'osric', style: 'boom', base: 'hall', age: 4, maxAge: 4, firstAttack: 8, team: 1, strength: 1.4 },
      { house: 'bough', lord: 'sefa', style: 'rush', base: 'hall', age: 3, maxAge: 4, firstAttack: 12, team: 0, strength: 1.3 },
      { house: 'mare', lord: 'dagny', style: 'raider', base: 'none', age: 4, maxAge: 4, firstAttack: 6, team: 1, strength: 1.0 }
    ],
    objectives: [
      { id: 'crowns', text: 'Reach the Age of Crowns', main: true, type: 'age', n: 4 },
      { id: 'cathedral', text: 'Raise and hold the Great Cathedral', main: true, type: 'wonder', after: 'crowns', limit: 40 },
      { id: 'works', text: "Burn Osric's cathedral works", main: false, type: 'destroy', rival: 0, reward: { res: [0, 0, 500, 300] } },
      { id: 'strays', text: 'Recover the ring and the nail', main: false, type: 'relics', n: 2, reward: { res: [0, 0, 400, 0] } },
      { id: 'gates', text: 'Claim 2 ruined gate towers', main: false, type: 'claim', what: 'ruin', n: 2, reward: { res: [0, 0, 0, 400] } }
    ],
    events: [
      { when: { min: 0 }, say: [
        ['ysolt', "Carrow. I was a novice here. The old foundations are sound. Raise the Great Cathedral on them and I will do my part."],
        ['hob', "Osric's across the river with the crown and every mason money can hurry."],
        ['rowan', "Then we build faster. Sefa, will you hold the fords?"],
        ['sefa', "For now."] ] },
      { when: { min: 3 }, say: [
        ['osric', "Warden. The crown is for sale, as it always was. Four thousand gold and a signature. No? Then we race."] ] },
      { when: { min: 6, flag: 'mercy' }, turn: { rival: 2, team: 0 }, units: { knight: 6 }, say: [
        ['dagny', "Ivo wants to see a coronation. I've brought lances so there is one. Where do you want them?"] ] },
      { when: { min: 6, flag: 'ransom' }, wave: { rival: 2, units: { knight: 8, scout: 8 } }, say: [
        ['dagny', "Osric pays double to see you lose in particular. I didn't even haggle."] ] },
      { when: { min: 8 }, wave: { rival: 0, units: { sword: 10, archer: 8, knight: 4 } }, say: [
        ['osric', "My masons work in shifts. My soldiers also. Here is the morning shift."] ] },
      { when: { age: 4, noflag: 'charter' }, turn: { rival: 1, team: 2 }, say: [
        ['sefa', "There it is. I fought so nobody would own Harrowood. I never agreed to help pick the owner. We're done, Rowan."],
        ['hob', "She's pulled her archers off the fords. She's against us and against Osric both. Watch the tree line."] ] },
      { when: { age: 4, flag: 'axe' }, wave: { rival: 1, units: { archer: 12, skirm: 6, spear: 6 } }, say: [
        ['sefa', "Four hundred and six stumps. I kept the tally, as promised. Here's the bill."] ] },
      { when: { min: 12, flag: 'ledger' }, wave: { rival: 0, units: { spear: 10, sword: 8, archer: 6 } }, say: [
        ['osric', "I told the lesser houses who holds their debts now. They were upset. I have lent them spears."] ] },
      { when: { min: 12, flag: 'burned' }, units: { spear: 8, sword: 6 }, say: [
        ['hob', "Men at the gate, Warden. Freed debtors from every house. They say they owe you one, and only one."] ] },
      { when: { min: 14 }, wave: { rival: 0, units: { sword: 12, knight: 8, archer: 10, catapult: 3 } }, say: [
        ['osric', "My nave has its first arch. How is yours? I can see it from here. Oh dear."] ] },
      { when: { min: 18, flag: 'ransom' }, wave: { rival: 2, units: { knight: 12, scout: 8 } }, say: [
        ['dagny', "Still collecting, Warden. Sons are expensive."] ] },
      { when: { min: 20 }, wave: { rival: 0, units: { sword: 14, knight: 10, archer: 10, trebuchet: 2, ram: 2 } }, say: [
        ['hob', "Trebuchets on the far bank, ranging on our scaffolding. Kill the crews or we'll be building it twice."] ] },
      { when: { min: 22, flag: 'oath' }, choice: { who: 'sefa',
        text: "I've sent you vellum. Sign a charter before that thing goes on your head. The ruler answers to the houses. Then Harrowood stands with you.",
        options: [
          { t: 'Sign the charter', s: 'The crown answers to the houses. Sefa returns with 8 archers.', turn: { rival: 1, team: 0 }, units: { archer: 8 }, setFlag: 'charter',
            say: [['sefa', "You kept the boundary oath. I'm betting you'll keep this one. Don't make me a fool."]] },
          { t: 'No terms', s: 'The crown answers to nobody. Sefa stays your enemy.', setFlag: 'iron',
            say: [['rowan', "Tell her I have signed enough of other people's paper."]] }
        ] } },
      { when: { min: 27 }, wave: { rival: 0, units: { sword: 16, knight: 12, archer: 12, trebuchet: 3, catapult: 3 } }, say: [
        ['osric', "Everything I own is now on your side of the river, Warden. Consider it a final demand."] ] },
      { when: { rivalDown: 0 }, say: [
        ['osric', "My works are burning. The crown is in a flour sack in the vestry. Mind the weevils. I will want a receipt."] ] },
      { when: { rivalDown: 1, noflag: 'charter' }, say: [
        ['sefa', "My hall's down. Wear your crown, then. Harrowood will remember who cut a road to it."] ] },
      { when: { lordFell: true }, say: [
        ['ysolt', "The Warden has fallen. Bring them to me. I have come too far to crown a corpse."] ] }
    ],
    win: "The last stone goes in at noon. Across the river Osric's half a cathedral stands with no roof and no congregation. Mother Ysolt has the coronation pieces laid out on a clean cloth. She looks at the state of your boots and sighs. Kneel.",
    lose: "Osric Gildry is anointed in a cathedral built on credit. His first act is to audit the realm. Greyfell is found to be in arrears. You are offered generous terms, and a room at Ledgerstone with a small window.",
    ending: [ { flag: 'charter', id: 'charter' }, { id: 'crown' } ] }
  ],

  endings: {
    crown: { title: 'The Iron Crown',
      text: "Mother Ysolt sets the crown on your head in a cathedral that still smells of sawdust. It is heavier than it looked in the flour sack. The houses kneel because the alternative is you. Sefa Boughwick does not come. There are fires in Harrowood that winter, and no messages. Tam keeps the accounts. Hob complains that the throne room is draughty. The realm has one ruler and one law for the first time in twelve years, and both are yours. You sleep with a spear by the door. Most kings do." },
    charter: { title: 'The Open Hall',
      text: "You sign the charter on the altar rail before Ysolt will lift the crown, and every house signs after you. It says a ruler may be asked questions and must answer. Sefa reads it twice for tricks and finds only Hob's spelling. The crown goes on. It is still heavy, but four houses have a hand under it. Harrowood keeps its boundary stones. Tam keeps the accounts, which balance. Osric Gildry is permitted to open a small bank. You sleep with the door unbarred, most nights." }
  }
};
