# Age of Conquest

A medieval real-time strategy game for iPhone that runs in the browser. Gather, build, claim land, rise through four ages and take the crown.

- **Campaign.** "The Crown in Pawn", six chapters with side missions, choices that come back later and two endings.
- **Second campaign.** "Nothing Personal", the same war as Dagny Marren, a horse-lord collecting for the other side. Six chapters, two endings, and burning buildings pays.
- **Conquest.** A map of nineteen regions. Take one a season while three rival houses do the same. Soldiers, land and taxes carry from battle to battle.
- **Skirmish.** Four houses, four kinds of land, one to three rivals, and four modes: Classic, Relic hunt, Cathedral race and Last stand.
- **Daily challenge.** One battle a day, the same for everyone, with a score.
- **Two players.** Two phones on the same Wi-Fi scan each other's QR codes and play each other directly, with no server and no internet.
- **Four difficulties.** Page (moderate), Squire (hard), Knight (harder) and Conqueror (brutal).

Open the site once while online and it saves itself for offline play. On an iPhone, use Safari, then Share, then Add to Home Screen.

## How it is made

Plain HTML, CSS and JavaScript with no build step. All art is built from code and all sound is synthesised.

| File | What is in it |
| --- | --- |
| `data.js` | Every cost, strength and time, and the four difficulty levels |
| `story.js` | The first campaign: cast, chapters, missions, choices, endings |
| `story2.js` | The second campaign, and the list of both |
| `sim.js` | The battle itself: map, economy, paths, sight, land, combat, saving |
| `exact.js` | Sums that come out identical on every phone |
| `orders.js` | Every order a player can give, as `Do.move(...)` and so on |
| `net.js`, `two.js` | Two players: keeping the phones in step; codes, connection and screens |
| `modes.js` | The skirmish modes and the daily challenge |
| `ai.js` | The rivals |
| `scene.js` | Drawing |
| `ui.js`, `touch.js` | Panels and sheets, fingers and mouse |
| `audio.js` | Music and effects |
| `game.js` | Title, campaign, skirmish, saves and the main loop |
| `realm.js` | The conquest map: regions, rivals' marches, taxes, and what carries between battles |
| `sw.js` | Offline copy. Run `node release.js` after any change so phones fetch the new version |

### Keeping two phones in step

Both phones run the whole battle and send each other only orders, so the same orders must give the same battle on both.

- In `sim.js` and `ai.js`, use `rnd()` on the Sim and `hypot`, `sin`, `cos`, `atan2` and `powr` from `exact.js`, never the `Math` versions.
- The interface never changes a battle itself. Write a method on `Sim`, list it in `orders.js` and call it through `Do`.
- Nothing in the simulation may depend on whose phone it is.

`node tests/in-step.js` checks this with two simulated phones.

It includes [three.js](https://threejs.org) r128 (MIT licence), [jsQR](https://github.com/cozmo/jsQR) 1.4.0 (Apache licence 2.0), [QR Code Generator](https://github.com/kazuhikoarase/qrcode-generator) 2.0.4 (MIT licence) and the fonts Alegreya Sans and Almendra (SIL Open Font Licence). Their licences are in `licences`.
