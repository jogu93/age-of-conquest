// Age of Conquest: the second campaign. The same war as story.js, from Dagny Marren's side.
// Same places and map seeds where the two stories meet, with the starting corners swapped.

Object.assign(CAST, {
  wyn: { name: 'Old Wyn', role: 'Horse-master, has seen worse', house: 'mare',
    look: { hair: '#d9d4c8', skin: '#a8704a', cloth: '#6b4a32', kind: 'hood', beard: 0, age: 'old' } },
  ivo: { name: 'Ivo Marren', role: 'Your son, fifteen', house: 'mare',
    look: { hair: '#c79a4a', skin: '#c08a60', cloth: '#a33a2a', kind: 'bare', beard: 0, age: 'young' } }
});

const CAMPAIGN2 = {
  title: 'Nothing Personal', lead: 'Dagny Marren', hero: 'Dagny', home: 'The Long Grass', loot: .5,
  roles: { dagny: 'Horse-lord (you)', rowan: 'Warden of Greyfell' },
  // what Rowan did with Ivo in the first campaign is what happened here too
  carry: f => [f.includes('ransom') ? 'ransom' : 'mercy'],
  premise: "You are Dagny Marren, and you collect debts for Osric Gildry because he holds the deed to your land. A few more jobs and he says it's yours. Burning enemy buildings pays you gold.",
  chapters: [

  // 1. RAID: the first story's opening siege, from outside the fence. Burn and leave before the snow.
  { id: 'd1', title: 'Collection Day', place: 'Greyfell, under the High Tors',
    brief: "Osric holds the deed to the Long Grass. Your first job for it is Greyfell, a poor village that owes him money. Burn eight buildings before snow closes the pass. Your riders are fast, so hit what isn't guarded. Every building you burn pays gold.",
    map: { type: 'tors', size: 64, seed: 1207, at: [[.2, .2], [.62, .62]] },
    you: { house: 'mare', age: 2, maxAge: 2, res: [250, 250, 100, 50], units: { villager: 6, scout: 6, lord: 1, skirm: 3 } },
    rivals: [
      { house: 'tor', lord: 'rowan', style: 'hold', base: 'village', age: 1, maxAge: 2, firstAttack: 9, team: 1, strength: 0.9 }
    ],
    objectives: [
      { id: 'burn', text: 'Burn 8 buildings', main: true, type: 'raze', n: 8, limit: 22 },
      { id: 'stable', text: 'Build a stable', main: false, type: 'build', what: 'stable', n: 1, reward: { units: { scout: 3 } } },
      { id: 'farms', text: 'Build 4 farms', main: false, type: 'build', what: 'farm', n: 4, reward: { res: [0, 150, 0, 0] } },
      { id: 'fight', text: 'Kill 15 enemies', main: false, type: 'kill', n: 15, reward: { res: [0, 0, 150, 0] } }
    ],
    events: [
      { when: { min: 0 }, say: [
        ['wyn', "Greyfell. A few villagers, a lot of turnips and a big debt. Hardly worth saddling up."],
        ['dagny', "It's worth one deed. We burn what they can rebuild, and we don't touch anyone who runs."],
        ['ivo', "Can I ride in front?"],
        ['dagny', "No."] ] },
      { when: { min: 1 }, say: [
        ['wyn', "We need food and wood before we need glory. Put the villagers to work, then build a stable for more riders."] ] },
      { when: { see: 0 }, say: [
        ['rowan', "You're early. I haven't finished building the things you're here to burn."],
        ['wyn', "Go for the houses and farms at the edge. The Hall shoots back."] ] },
      { when: { min: 5 }, res: [0, 0, 150, 0], say: [
        ['osric', "A small advance, Dagny. I've added it to what you owe me."] ] },
      { when: { min: 8 }, wave: { rival: 0, units: { spear: 5, sword: 3 } }, say: [
        ['wyn', "Spears, coming our way! Keep the horses clear and let the skirmishers deal with them."] ] },
      { when: { min: 11 }, say: [
        ['wyn', "Ivo's horse just came back. Ivo didn't."],
        ['dagny', "I said not in front."] ] },
      { when: { min: 13, flag: 'mercy' }, units: { scout: 2 }, say: [
        ['ivo', "They splinted my leg and lent me a horse. The Warden wants her back. The soup was good, too."],
        ['dagny', "They had us by the throat and they gave you soup. I don't know what to do with that."] ] },
      { when: { min: 13, flag: 'ransom' }, res: [0, 0, -200, 0], say: [
        ['wyn', "They've sent a bill. Three hundred for the boy. I got it down to two."],
        ['dagny', "Pay it. I'll remember the number."] ] },
      { when: { min: 15 }, wave: { rival: 0, units: { spear: 6, sword: 5, skirm: 3 } }, say: [
        ['rowan', "That's our winter you're burning, Marren. Here's some of it back."] ] },
      { when: { min: 17 }, say: [
        ['wyn', "I can smell snow. Finish up, or we're spending the winter here with them."] ] },
      { when: { lordFell: true }, say: [
        ['wyn', "Dagny's down! Get her on a horse. She'll be unbearable about this."] ] }
    ],
    win: "You ride out as the first snow falls. Greyfell is still standing, and you find you don't mind. Osric crosses one line off your debt and adds another for expenses.",
    lose: "The raid fails and the snow closes in. Osric keeps the deed and charges you for the horses.",
    spoils: [
      { t: "Collector's Cut", s: 'Burned buildings pay 50% more gold', fx: 'loot' },
      { t: 'Winter Stores', s: 'Villagers gather food 15% faster', fx: 'food' }
    ] },

  // 2. HOME: somebody is fencing the Long Grass. Breed riders, then pull his hall down.
  { id: 'd2', title: 'Good Fences', place: 'The Long Grass',
    brief: "You come home to find Garrick Torrow building walls across your grass. Someone is paying him, and he won't say who. Train 12 scout riders, then destroy his hall. He's slow to attack but hard to shift, so bring swords for the buildings.",
    map: { type: 'vale', size: 64, seed: 4407, at: [[.72, .74], [.25, .25]] },
    you: { house: 'mare', age: 2, maxAge: 2, res: [300, 250, 150, 100], units: { villager: 7, scout: 4, lord: 1, sword: 4 } },
    rivals: [
      { house: 'tor', col: '#e9dfc4', lord: 'garrick', style: 'hold', base: 'hall', age: 2, maxAge: 2, firstAttack: 11, team: 1, strength: 0.7 }
    ],
    objectives: [
      { id: 'herd', text: 'Train 12 scout riders', main: true, type: 'train', what: 'scout', n: 12 },
      { id: 'fence', text: "Destroy Garrick's hall", main: true, type: 'destroy', rival: 0 },
      { id: 'graze', text: 'Own 30% of the grass', main: false, type: 'land', pct: 30, reward: { res: [200, 0, 200, 0] } },
      { id: 'posts', text: 'Claim 2 old watchtowers', main: false, type: 'claim', what: 'ruin', n: 2, reward: { units: { archer: 6 } } },
      { id: 'smith', text: 'Build a blacksmith', main: false, type: 'build', what: 'smith', n: 1, reward: { res: [150, 0, 100, 0] } }
    ],
    events: [
      { when: { min: 0 }, say: [
        ['ivo', "There's a wall. Why is there a wall?"],
        ['wyn', "It's spring. Mares are foaling, and some fool has fenced off the river."],
        ['dagny', "Then we unfence it. Get the herd up first."] ] },
      { when: { see: 0 }, say: [
        ['garrick', "Garrick Torrow, builder. It's a lovely wall. Please don't lean on it."],
        ['dagny', "This is my land."],
        ['garrick', "That's not what it says on my drawings."] ] },
      { when: { min: 6 }, wave: { rival: 0, units: { sword: 5, spear: 3 } }, say: [
        ['garrick', "You're scaring my masons. I'm sending some lads to ask you to stop."] ] },
      { when: { done: 'herd' }, say: [
        ['wyn', "Twelve good riders. Keep them off his spears and take swords for the Hall."] ] },
      { when: { min: 10 }, choice: { who: 'garrick',
        text: "I just build things. But for 200 gold I'll show you my drawings, and the names of the people buying your land.",
        options: [
          { t: 'Buy the drawings', s: 'Lose 200 gold. This will help you later.', res: [0, 0, -200, 0], setFlag: 'plan',
            say: [['garrick', "There. Forty plots, all sold by Osric Gildry. I thought you knew."], ['dagny', "He told me the deed was in a drawer."]] },
          { t: 'Refuse', s: 'Keep your gold. Garrick attacks now.', wave: { rival: 0, units: { sword: 6, spear: 4, archer: 3 } },
            say: [['garrick', "Suit yourself. Lads, the lady would like another wall."]] }
        ] } },
      { when: { min: 15 }, wave: { rival: 0, units: { sword: 8, spear: 5, archer: 5 } }, say: [
        ['osric', "I hear you have a neighbour problem. Two of my contractors, arguing. How awkward."] ] },
      { when: { min: 21 }, wave: { rival: 0, units: { sword: 10, spear: 6, archer: 7 } }, say: [
        ['wyn', "He's sent everyone who can hold a hammer. His hall must be nearly empty."] ] },
      { when: { lordFell: true }, say: [
        ['ivo', "Mother's down! Wyn, help me lift her. She says she's fine. She isn't."] ] }
    ],
    win: "The wall comes down and the herd goes back to the river. Garrick packs his tools and asks if you know of any work going. Osric swears it was all a mix-up, and has a new job for you.",
    lose: "The wall gets finished. It's a very good wall. Your horses stand on the wrong side of it, looking at the river.",
    spoils: [
      { t: 'The Spring Foals', s: 'Cavalry get 10% more attack and health', fx: 'horse' },
      { t: 'Open Range', s: 'Your buildings claim more land', fx: 'land' }
    ] },

  // 3. RELICS: the Bone Road from the other bank. The five riders who saved the pieces were Marrens.
  { id: 'd3', title: 'Five Riders', place: 'The Lode Fords',
    brief: "The night Carrow burned, five riders carried the coronation pieces out. They were all Marrens, and none came home. Osric wants the nail and the ring. Rowan of Greyfell is looking too. Build an abbey, send monks to find your people, and hold the river long enough to bury them.",
    map: { type: 'fords', size: 72, seed: 5518, at: [[.42, .18], [.78, .78]], relics: 5 },
    you: { house: 'mare', age: 3, maxAge: 3, res: [450, 450, 250, 250], units: { villager: 12, scout: 4, lord: 1, spear: 6, archer: 6, knight: 3 } },
    rivals: [
      { house: 'tor', lord: 'rowan', style: 'hold', base: 'hall', age: 3, maxAge: 3, firstAttack: 12, team: 1, strength: 0.9 }
    ],
    objectives: [
      { id: 'abbey', text: 'Build an abbey', main: true, type: 'build', what: 'abbey', n: 1 },
      { id: 'nail', text: 'Bring home the nail', main: true, type: 'relics', n: 1, after: 'abbey', limit: 32 },
      { id: 'ring', text: 'Bring home the ring', main: true, type: 'relics', n: 2, after: 'nail', limit: 32 },
      { id: 'bank', text: 'Hold the river for 18 minutes', main: true, type: 'survive', minutes: 18 },
      { id: 'raid', text: 'Burn 8 buildings', main: false, type: 'raze', n: 8, reward: { units: { knight: 3 } } },
      { id: 'toll', text: 'Claim the ruined toll house', main: false, type: 'claim', what: 'ruin', n: 1, reward: { res: [0, 0, 250, 0] } },
      { id: 'monks', text: 'Train 3 monks', main: false, type: 'train', what: 'monk', n: 3, reward: { res: [0, 0, 0, 200] } }
    ],
    events: [
      { when: { min: 0 }, say: [
        ['wyn', "Your husband took the nail. Said he'd be back for breakfast. Twelve years ago, that was."],
        ['ivo', "So he's out here?"],
        ['dagny', "Somewhere along the river. Keep your eyes open, and stay behind me."] ] },
      { when: { min: 2 }, say: [
        ['wyn', "Only monks can carry the pieces, and we've never been a praying family. Build an abbey and some will turn up."] ] },
      { when: { min: 6, flag: 'mercy' }, units: { knight: 2 }, say: [
        ['rowan', "Marren! How's the boy's leg? And where's my horse?"],
        ['ivo', "Much better, thank you! She's eating a lot!"],
        ['dagny', "Ivo. We're at war with them."] ] },
      { when: { min: 6, flag: 'ransom' }, units: { knight: 3 }, say: [
        ['dagny', "Two hundred gold, Warden. I've come to get it back, one building at a time."] ] },
      { when: { done: 'abbey' }, units: { monk: 1 }, say: [
        ['wyn', "One monk, a bit damp. Send him to a relic and give him an escort. He walks like he's counting daisies."] ] },
      { when: { min: 9 }, wave: { rival: 0, units: { sword: 5, spear: 3, archer: 3 } }, say: [
        ['wyn', "Greyfell soldiers on the ford. They've learned to fight since autumn."] ] },
      { when: { see: 0 }, say: [
        ['ivo', "They've built a lot since we burned it."],
        ['dagny', "Yes. It's very annoying."] ] },
      { when: { min: 15 }, wave: { rival: 0, units: { sword: 6, spear: 5, archer: 5 } }, say: [
        ['osric', "How's my nail? I only ask because I've already told people I have it."] ] },
      { when: { done: 'nail' }, choice: { who: 'ysolt',
        text: "You found him, then. I'm sorry. That nail held the old king's crown together. It doesn't have to go to Osric.",
        options: [
          { t: 'Keep the nail', s: 'Lose 200 gold. Ysolt will remember.', res: [0, 0, -200, 0], setFlag: 'nail',
            say: [['dagny', "He carried it out of a fire. It isn't going in a drawer. Ivo, put it round your neck."]] },
          { t: 'Give it to Osric', s: 'Gain 300 gold.', res: [0, 0, 300, 0], setFlag: 'sold',
            say: [['dagny', "It's a nail. I need the land he's buried in."], ['ysolt', "I hope Osric gives you that much."]] }
        ] } },
      { when: { min: 20 }, wave: { rival: 0, units: { sword: 9, archer: 8, knight: 3, ram: 2 } }, say: [
        ['rowan', "You're taking the ring for a banker, Marren. Does he even say thank you?"] ] },
      { when: { min: 26 }, wave: { rival: 0, units: { sword: 11, archer: 9, knight: 5, catapult: 2 } }, say: [
        ['wyn', "That's their whole army. Get that monk home!"] ] },
      { when: { lordFell: true }, say: [
        ['wyn', "Dagny's in the river! Somebody fish her out."] ] }
    ],
    win: "You bury five riders on the high bank, where the grass is good. Rowan's people watch from across the water and don't shoot. They have the other three pieces. Osric has the ring, and says he'll pay you next month.",
    lose: "The last piece goes home in somebody else's saddlebag. Osric takes the loss out of your pay.",
    spoils: [
      { t: 'The High Bank', s: 'Units heal faster on your land', fx: 'heal' },
      { t: 'River Gold', s: 'Villagers gather gold 15% faster', fx: 'gold' }
    ] },

  // 4. ROBBERY: turn on the employer while he is busy at Ledgerstone. Gold taken is the goal.
  { id: 'd4', title: 'Back Pay', place: 'The Gildwater Road',
    brief: "Osric hasn't paid you in months. His army is busy at Ledgerstone, so now is the time to collect. Build a castle, train Grass lancers and burn 800 gold's worth of his buildings. Be quick. When he notices, he'll send everything he has left.",
    map: { type: 'vale', size: 72, seed: 6120, at: [[.2, .76], [.78, .24], [.76, .78]] },
    you: { house: 'mare', age: 3, maxAge: 3, res: [500, 500, 300, 500], units: { villager: 12, scout: 3, lord: 1, sword: 8, archer: 6, knight: 5 } },
    rivals: [
      { house: 'gild', lord: 'osric', style: 'boom', base: 'hall', age: 3, maxAge: 3, firstAttack: 14, team: 1, strength: 0.9 },
      { house: 'gild', name: 'The Toll Fort', col: '#e9dfc4', lord: 'osric', style: 'hold', base: 'fort', age: 2, maxAge: 2, firstAttack: 18, team: 1, strength: 0.6 }
    ],
    objectives: [
      { id: 'castle', text: 'Build a castle', main: true, type: 'build', what: 'castle', n: 1 },
      { id: 'lances', text: 'Train 6 Grass lancers', main: true, type: 'train', what: 'lancer', n: 6, after: 'castle' },
      { id: 'pay', text: 'Take 800 gold by burning buildings', main: true, type: 'loot', n: 800 },
      { id: 'fort', text: "Destroy the toll fort's hall", main: false, type: 'destroy', rival: 1, reward: { res: [300, 300, 0, 0] } },
      { id: 'mines', text: 'Claim 2 mines', main: false, type: 'claim', what: 'mine', n: 2, reward: { res: [0, 0, 200, 200] } },
      { id: 'rams', text: 'Train 2 rams', main: false, type: 'train', what: 'ram', n: 2, reward: { units: { sword: 5 } } }
    ],
    events: [
      { when: { min: 0 }, say: [
        ['wyn', "So we're robbing the man we work for."],
        ['dagny', "He owes us eight hundred gold. This is us sending the bill."],
        ['ivo', "Should we wear masks?"],
        ['wyn', "We're two hundred people on red horses, lad."] ] },
      { when: { min: 1, flag: 'plan' }, res: [0, 0, 300, 0], units: { knight: 2 }, say: [
        ['wyn', "Garrick's drawings show where the toll money's kept. I've already been. Three hundred gold, and two guards who'd rather work for us."] ] },
      { when: { min: 2 }, say: [
        ['wyn', "Big buildings pay best. Bring rams for walls, and use the horses on anything that's out in the open."] ] },
      { when: { see: 0 }, say: [
        ['osric', "Dagny! What a surprise. Is that my barn on fire?"],
        ['dagny', "Call it a deposit."] ] },
      { when: { min: 8 }, wave: { rival: 1, units: { sword: 5, archer: 3, spear: 3 } }, say: [
        ['wyn', "Soldiers from the toll fort. Somebody over there can count after all."] ] },
      { when: { done: 'castle' }, say: [
        ['wyn', "A castle. Your grandmother lived in a tent and thought that was showing off."] ] },
      { when: { min: 12 }, choice: { who: 'sefa',
        text: "I hear you're robbing Osric. Good. My archers could have got lost near here, if you'd keep your horses out of Harrowood.",
        options: [
          { t: 'Agree', s: 'Lose 150 food. Gain 7 archers.', res: [-150, 0, 0, 0], units: { archer: 7 }, setFlag: 'woods',
            say: [['sefa', "You haven't seen me. I certainly haven't seen you."]] },
          { t: 'Graze where you like', s: 'Gain 300 food. Sefa will remember.', res: [300, 0, 0, 0], setFlag: 'graze',
            say: [['sefa', "Then I've seen you very clearly."]] }
        ] } },
      { when: { min: 16 }, wave: { rival: 0, units: { sword: 8, archer: 7, knight: 4 } }, say: [
        ['osric', "I've read our contract again. It does mention lances, but pointing the other way."] ] },
      { when: { min: 20 }, say: [
        ['ivo', "News from Ledgerstone! Rowan broke the gate. They've got every debt record in the realm."],
        ['wyn', "Every one but ours. The deed wasn't there. Osric carries it himself."] ] },
      { when: { min: 23 }, wave: { rival: 0, units: { sword: 10, archer: 8, knight: 6, catapult: 2 } }, say: [
        ['wyn', "His Ledgerstone army's come home, and it's in a foul mood."] ] },
      { when: { min: 29 }, wave: { rival: 0, units: { sword: 13, archer: 10, knight: 8, catapult: 3 } }, say: [
        ['osric', "I've stopped counting what this costs, Dagny. Do you know how rare that is?"] ] },
      { when: { lordFell: true }, say: [
        ['ivo', "Mother's hurt! Cover us!"] ] }
    ],
    win: "You ride home with eight hundred gold and a very nice set of curtains. Osric sends a letter. He isn't angry. He needs riders, he has nobody else, and he'll put the deed on the table for one last season.",
    lose: "Osric gets his gold back and hires your own riders to guard it.",
    spoils: [
      { t: 'Red Lances', s: 'Cavalry get 10% more attack and health', fx: 'horse' },
      { t: 'Stolen Masons', s: 'All buildings cost 15% less', fx: 'build' }
    ] },

  // 5. SIDES: Two Fires from the west. The player picks who to fight halfway through.
  { id: 'd5', title: 'The Last Season', place: 'The valley west of Gildwater',
    brief: "One more season for Osric, then the deed is yours. Rowan is in the middle of the valley, marching on Gildwater, with Sefa to the north. Hold the west for 8 minutes. After that you'll have to decide whose side you're on.",
    map: { type: 'vale', size: 80, seed: 9063, at: [[.17, .82], [.85, .17], [.62, .62], [.2, .2]] },
    you: { house: 'mare', age: 3, maxAge: 4, res: [500, 450, 350, 300], units: { villager: 12, scout: 3, lord: 1, sword: 8, archer: 8, knight: 5 } },
    rivals: [
      { house: 'gild', lord: 'osric', style: 'boom', base: 'hall', age: 3, maxAge: 4, firstAttack: 11, team: 0, strength: 1.1 },
      { house: 'tor', lord: 'rowan', style: 'hold', base: 'hall', age: 3, maxAge: 4, firstAttack: 13, team: 1, strength: 1.0 },
      { house: 'bough', lord: 'sefa', style: 'rush', base: 'village', age: 3, maxAge: 3, firstAttack: 15, team: 1, strength: 0.6 }
    ],
    objectives: [
      { id: 'season', text: 'Hold the west for 8 minutes', main: true, type: 'survive', minutes: 8 },
      { id: 'gildwater', text: "Destroy Osric's hall", main: true, type: 'destroy', rival: 0, flag: 'free' },
      { id: 'valley', text: "Destroy Rowan's hall", main: true, type: 'destroy', rival: 1, flag: 'bound' },
      { id: 'keep', text: 'Build a castle', main: false, type: 'build', what: 'castle', n: 1, reward: { units: { lancer: 4 } } },
      { id: 'towers', text: 'Claim 2 ruined watchtowers', main: false, type: 'claim', what: 'ruin', n: 2, reward: { units: { archer: 6 } } },
      { id: 'crowns', text: 'Reach the Age of Crowns', main: false, type: 'age', n: 4, reward: { res: [0, 0, 400, 0] } }
    ],
    events: [
      { when: { min: 0 }, say: [
        ['osric', "One season, Dagny. Burn the Warden's farms and the deed is yours. I have it right here. See? Lovely handwriting."],
        ['wyn', "I've heard that before. Same handwriting, too."] ] },
      { when: { min: 3, flag: 'woods' }, res: [0, 200, 0, 0], say: [
        ['sefa', "I said I hadn't seen you. I still haven't. Somebody left some timber at your gate."] ] },
      { when: { min: 3, flag: 'graze' }, wave: { rival: 2, units: { archer: 6, skirm: 3 } }, say: [
        ['sefa', "Your horses ate my saplings, Marren. I've come about the saplings."] ] },
      { when: { min: 5 }, wave: { rival: 1, units: { sword: 5, spear: 3, archer: 3 } }, say: [
        ['rowan', "Get out of my way, Marren. My fight's with Osric, and yours should be too."] ] },
      { when: { min: 6.5 }, say: [
        ['ivo', "I looked at the deed while Osric was showing off. It has a stamp on it. It says sold."] ] },
      { when: { min: 7 }, choice: { who: 'wyn',
        text: "He's already sold the land, Dagny. We can give Osric his money back and join Rowan, or finish the job and make him buy it back for us.",
        options: [
          { t: 'Join Rowan', s: 'Lose 200 gold. Rowan and Sefa become allies. Osric becomes your enemy.', res: [0, 0, -200, 0], turn: [{ rival: 1, team: 0 }, { rival: 2, team: 0 }, { rival: 0, team: 1 }], setFlag: 'free',
            say: [['dagny', "Tell Osric I'm returning his fee. Some of it."], ['rowan', "Welcome. I'd still like my horse back."]] },
          { t: 'Finish the job', s: 'Gain 400 gold. Rowan and Sefa stay your enemies.', res: [0, 0, 400, 0], setFlag: 'bound',
            say: [['dagny', "We gave our word. Somebody in this valley should keep theirs."], ['osric', "A professional. I could weep."]] }
        ] } },
      { when: { min: 11, flag: 'free' }, wave: { rival: 0, units: { sword: 9, knight: 5, archer: 7 } }, say: [
        ['osric', "I trusted you with my money, Dagny. I've never said that to anyone. I won't again."] ] },
      { when: { min: 11, flag: 'bound' }, wave: { rival: 1, units: { sword: 8, spear: 7, archer: 6 } }, say: [
        ['rowan', "So that's your answer. All right. Spears to the front!"] ] },
      { when: { min: 14, flag: 'free' }, units: { knight: 4 }, say: [
        ['rowan', "Hob's sent you four knights. He's also sent a receipt. Please sign it, or I'll never hear the end of it."] ] },
      { when: { min: 14, flag: 'bound' }, units: { sellsword: 6 }, say: [
        ['osric', "Six of my best, for my most loyal friend. Do bring them back. They're rented."] ] },
      { when: { min: 17, flag: 'free' }, wave: { rival: 0, units: { sword: 11, knight: 7, archer: 9, catapult: 2 } }, say: [
        ['wyn', "Gildry yellow, all the way down the road. He can't have much left at home."] ] },
      { when: { min: 17, flag: 'bound' }, wave: { rival: 1, units: { sword: 11, spear: 8, archer: 8, ram: 2 } }, say: [
        ['wyn', "Greyfell's coming with rams. Ride them down before they reach the Hall."] ] },
      { when: { min: 24, flag: 'free' }, wave: { rival: 0, units: { sword: 13, knight: 9, archer: 10, trebuchet: 2 } }, say: [
        ['osric', "I'm told my hall has excellent foundations. I'd prefer not to check."] ] },
      { when: { min: 24, flag: 'bound' }, wave: { rival: 2, units: { longbow: 8, archer: 8, spear: 6 } }, say: [
        ['sefa', "You picked the banker. My trees are very disappointed in you."] ] },
      { when: { age: 4 }, say: [
        ['ivo', "The Age of Crowns! Do we get one?"],
        ['dagny', "No. Have you seen what it does to people?"] ] },
      { when: { lordFell: true }, say: [
        ['wyn', "She's down! Bring her home, and mind the other side of the field."] ] }
    ],
    win: [
      ['free', "Gildwater's hall falls into its own canal. Osric left two nights ago on a barge, with the crown in a flour sack and your deed in his coat. He's going to Carrow to make himself king. You and Rowan ride north, not quite together."],
      ['bound', "You take Rowan's hall, and Rowan simply marches round you and takes Gildwater. Osric is already gone, on a barge to Carrow, with the crown in a flour sack and your deed in his coat. He didn't leave a note."]
    ],
    lose: "Your riders are caught in the middle of somebody else's war. Osric sells the Long Grass to a man who grows cabbages.",
    spoils: [
      { t: 'The Old Saddles', s: 'Start battles with 150 more of everything', fx: 'start' },
      { t: 'Captured Engines', s: 'Siege engines get 10% more attack and health', fx: 'siege' }
    ] },

  // 6. THE DEED: Osric is building his own cathedral and will finish it. Stop him.
  { id: 'd6', title: 'Paid in Full', place: 'Carrow',
    brief: "Osric is at Carrow, collecting stone for a cathedral to be crowned in. If he finishes it and holds it for five minutes, he's king, and kings don't give back deeds. Destroy his hall first. Rowan is across the river, building one too.",
    map: { type: 'fords', size: 80, seed: 12001, at: [[.16, .6], [.24, .2], [.78, .68], [.54, .86]], relics: 2 },
    you: { house: 'mare', age: 3, maxAge: 4, res: [700, 600, 500, 400], units: { villager: 14, scout: 2, lord: 1, sword: 8, archer: 8, knight: 6 } },
    rivalWonder: 1,
    rivals: [
      { house: 'gild', lord: 'osric', style: 'boom', base: 'hall', age: 4, maxAge: 4, firstAttack: 15, team: 1, strength: 0.9 },
      { house: 'tor', lord: 'rowan', style: 'hold', base: 'hall', age: 3, maxAge: 4, firstAttack: 17, team: 2, strength: 0.8 },
      { house: 'bough', lord: 'sefa', style: 'rush', base: 'hall', age: 3, maxAge: 4, firstAttack: 19, team: 2, strength: 0.6 }
    ],
    objectives: [
      { id: 'crowns', text: 'Reach the Age of Crowns', main: true, type: 'age', n: 4 },
      { id: 'works', text: "Destroy Osric's hall", main: true, type: 'destroy', rival: 0, limit: 42 },
      { id: 'lances', text: 'Train 8 Grass lancers', main: false, type: 'train', what: 'lancer', n: 8, reward: { res: [300, 0, 300, 0] } },
      { id: 'pay', text: 'Take 600 gold by burning buildings', main: false, type: 'loot', n: 600, reward: { units: { lancer: 5 } } },
      { id: 'gates', text: 'Claim 2 ruined gate towers', main: false, type: 'claim', what: 'ruin', n: 2, reward: { res: [0, 0, 0, 400] } }
    ],
    events: [
      { when: { min: 0, flag: 'free' }, turn: [{ rival: 1, team: 0 }, { rival: 2, team: 0 }], say: [
        ['rowan', "I'll keep the river. You get Osric. Bring me the crown and keep the deed."],
        ['dagny', "And if I keep both?"],
        ['rowan', "Then I'll want my horse back immediately."] ] },
      { when: { min: 0, flag: 'bound' }, say: [
        ['wyn', "Osric on this bank, Rowan on the other, and nobody pleased to see us."],
        ['dagny', "Good. Saves on introductions."] ] },
      { when: { min: 2, flag: 'nail' }, units: { monk: 2, knight: 3 }, say: [
        ['ysolt', "You kept the nail. I've sent two monks and three knights who owe me a favour. Look after them."] ] },
      { when: { min: 2, flag: 'sold' }, say: [
        ['osric', "I'm having your nail put back in the crown, Dagny. It squeaks a little."] ] },
      { when: { min: 3 }, say: [
        ['wyn', "He's got the gold for a cathedral. Burn his mines and farms and he'll run short of everything else."] ] },
      { when: { min: 7 }, wave: { rival: 0, units: { sword: 7, archer: 5, knight: 3 } }, say: [
        ['osric', "I could make you a duchess, you know. Dukes are very cheap this year."] ] },
      { when: { min: 10, flag: 'bound' }, choice: { who: 'rowan',
        text: "You burned my hall in the valley, Marren. I haven't forgotten. But we both want Osric gone. Truce?",
        options: [
          { t: 'Truce', s: 'Lose 300 gold. Rowan and Sefa become allies.', res: [0, 0, -300, 0], turn: [{ rival: 1, team: 0 }, { rival: 2, team: 0 }], setFlag: 'free',
            say: [['rowan', "Good. That covers the curtains."]] },
          { t: 'Refuse', s: 'Gain 5 Grass lancers. They stay your enemies.', units: { lancer: 5 },
            say: [['dagny', "I've had enough partners this year."]] }
        ] } },
      { when: { min: 13 }, wave: { rival: 0, units: { sword: 9, knight: 5, archer: 7, catapult: 1 } }, say: [
        ['osric', "I've ordered the roof already. You'd like it. There's gold on the bits nobody can see."] ] },
      { when: { age: 4 }, say: [
        ['wyn', "Trebuchets, if you can afford them. They'll knock holes in his hall from across a field."] ] },
      { when: { min: 16, flag: 'mercy' }, units: { lancer: 4 }, say: [
        ['ivo', "I brought some friends. And the grey mare. She knows the way to the soup."] ] },
      { when: { min: 16, flag: 'ransom' }, units: { lancer: 4 }, say: [
        ['ivo', "I brought some friends. I've told them I'm worth two hundred gold."] ] },
      { when: { min: 20 }, wave: { rival: 0, units: { sword: 11, knight: 7, archer: 8, trebuchet: 1 } }, say: [
        ['osric', "I did like you, Dagny. You always gave me a proper receipt."] ] },
      { when: { min: 25 }, start: { rival: 0, what: 'wonder' }, say: [
        ['osric', "My masons have started the nave, Dagny. Do come to the coronation. Dress nicely."],
        ['wyn', "He's really doing it. If that thing stands for five minutes, he's king."] ] },
      { when: { min: 30 }, wave: { rival: 0, units: { sword: 15, knight: 11, archer: 12, trebuchet: 2, catapult: 3 } }, say: [
        ['wyn', "That's everyone he can still pay. There'll be nobody left to hold his hall."] ] },
      { when: { lordFell: true }, say: [
        ['ysolt', "She's alive. She's swearing at me, so she's very much alive."] ] }
    ],
    win: "Osric is sitting on the steps of half a cathedral, filling in a form. He hands you your deed without being asked. Behind him in the vestry is a flour sack with a crown in it. Rowan is coming up the path, muddy to the knees.",
    lose: "Osric is crowned in a cathedral he built on credit. His first law puts a fence round the Long Grass and a gate in it, for paying guests.",
    endChoice: { go: 'Pick up the sack', who: 'rowan', text: "You got here first, then. That's the crown. What do you want for it?",
      options: [
        { t: 'Nothing. Take it', s: 'Give Rowan the crown and go home.', id: 'gate' },
        { t: 'Ask for a price', s: 'Sell Rowan the crown.', id: 'paid' }
      ] } }
  ],

  endings: {
    gate: { title: 'The Long Grass',
      text: "Rowan looks at the sack, then at you, and can't find the trick in it. There isn't one. You burn the deed on the way home so nobody can ever hold it again. That spring a cart comes from Greyfell with seed, tools and a pot of soup. Ivo rides over most months, and says it's for the soup. Nobody has fenced the grass since. Nobody has asked." },
    paid: { title: 'Paid in Full',
      text: "Rowan pays. It takes all winter and four carts. You buy back every plot Osric sold, then the hill next to them, then the bridge. The Long Grass is yours, with a stamp on it. Travellers pay a toll to cross, and your clerks are polite but firm. One morning Wyn finds you counting coins by candlelight and asks who you remind her of. You put the candle out. It was nothing personal." }
  }
};

const STORIES = [CAMPAIGN, CAMPAIGN2]; CAMPAIGN.lead = 'Rowan Torrow';
