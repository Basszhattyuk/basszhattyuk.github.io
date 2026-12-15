# Data model

The site has no database. Content that changes between events is stored as JSON in `src/assets/data` and
typed in `src/types/types.ts`.

All paths are relative to `src/assets/data`.

| File                | Used by           | Type in `types.ts`                               |
| ------------------- | ----------------- | ------------------------------------------------ |
| `contacts.json`     | `ContactPage`     | `ContactInfo`: name, phone, instagram, facebook  |
| `locations.json`    | `RoadMapPage`     | latitude, longitude and name of each stop        |
| `members.json`      | `BingoPage`       | `MemberData`: list of members (`name`)           |
| `bingo.json`        | `BingoPage`       | `BingoData`: questions (`text`, `answers`)       |
| `merch/sizes.json`  | `PolokHoodiePage` | `SizeTableData`: id, title, sizes, length, chest |
| `merch/prices.json` | `PolokHoodiePage` | `PriceTableData`: tshirt, hoodie, titles         |

When you change a shape, update the interface and every page that reads the file in the same PR.
`old_data.txt` in the repository root is legacy data and is not used by the app.

## Bingo answers and the reveal

Each question in `bingo.json` has an `answers` list with the names (exactly as in `members.json`) of the
members who are a correct answer. An empty list means anyone is correct.

Until the answers are revealed, a pick is saved without any check, and the page never shows whether a pick is
right or wrong, so playing cannot reveal anything about a member. After the reveal every square shows its result
(green: correct, grey: wrong), the dialog of a square only says whether the player's answer is right or wrong (the correct names are not shown), only
correct answers count for a winning line, and picks are locked.

### The shared switches

The switches are a secret GitHub gist with one file, `reveal.json`:
`{ "revealed": false, "opened": false }` (gist id and owner are in `src/bingo/revealSwitch.ts`).

- `revealed`: the correct answers are announced (players see their results).
- `opened`: the admin opened the game before its opening time. The game is available when the opening time
  (`src/bingo/schedule.ts`) has passed **or** `opened` is true. Until then players see the countdown. Closing it
  again sends them back to the countdown, as long as the opening time has not passed.

Every player's browser reads the file when the page opens, every 30 seconds and when the tab becomes visible
again. GitHub caches it, so a change reaches the players after about 1 to 2 minutes, without a refresh. If the file
cannot be read, the last known values stay. An old file with only `revealed` still works (`opened` counts as false).

The admin does not play. Opening the site with `/?admin=<secret>` (see `src/bingo/admin.ts`) shows a control panel
instead of the card: the status of the game and of the answers, a button that opens the game now (and one that
closes it again), a button that reveals the answers to everyone (and one that takes it back), and all correct
answers. Both buttons need the token below; players never need one.

To change the switches the admin pastes a GitHub token once per device. It is stored only in that browser. Create it
at GitHub, Settings, Developer settings: a fine-grained token with the account permission **Gists: Read and write**
(or a classic token with the `gist` scope). It must belong to the account that owns the gist.

`revealAnswers: true` in `bingo.json` is a second way to reveal for everybody, but it needs a deployment.

The `answers` lists are part of the JavaScript bundle of the deployed site, which is public even when the
repository is private. The switch only controls what the page shows. Anyone who opens the browser's developer tools
can read the lists before the reveal. This is accepted for this game.
