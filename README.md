# Age of Conquest

A medieval real-time strategy game for iPhone that runs in the browser. Gather, build, claim land, rise through four ages and take the crown.

- **Campaign.** "The Crown in Pawn", six chapters with side missions, choices that come back later and two endings.
- **Second campaign.** "Nothing Personal", the same war as Dagny Marren, a horse-lord collecting for the other side. Six chapters, two endings, and burning buildings pays.
- **Conquest.** A map of nineteen regions. Take one a season while three rival houses do the same. Soldiers, land and taxes carry from battle to battle.
- **Skirmish.** Four houses, four kinds of land, one to three rivals, and four modes: Classic, Relic hunt, Cathedral race and Last stand.
- **Daily challenge.** One battle a day, the same for everyone, with a score.
- **Three difficulties.** Squire (hard), Knight (harder) and Conqueror (brutal).

Open the site once while online and it saves itself for offline play. On an iPhone, use Safari, then Share, then Add to Home Screen.

## How it is made

Plain HTML, CSS and JavaScript with no build step. All art is built from code and all sound is synthesised.

| File | What is in it |
| --- | --- |
| `data.js` | Every cost, strength and time, and the three difficulty levels |
| `story.js` | The first campaign: cast, chapters, missions, choices, endings |
| `story2.js` | The second campaign, and the list of both |
| `sim.js` | The battle itself: map, economy, paths, sight, land, combat, saving |
| `modes.js` | The skirmish modes and the daily challenge |
| `ai.js` | The rivals |
| `scene.js` | Drawing |
| `ui.js`, `touch.js` | Panels and sheets, fingers and mouse |
| `audio.js` | Music and effects |
| `game.js` | Title, campaign, skirmish, saves and the main loop |
| `realm.js` | The conquest map: regions, rivals' marches, taxes, and what carries between battles |
| `sw.js` | Offline copy. Run `node release.js` after any change so phones fetch the new version |

It includes [three.js](https://threejs.org) r128 (MIT licence) and the fonts Alegreya Sans and Almendra (SIL Open Font Licence). Their licences are in `licences`.
