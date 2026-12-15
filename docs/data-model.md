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

### The reveal switch

The switch is a secret GitHub gist with one file, `reveal.json`: `{ "revealed": true }` or `{ "revealed": false }`
(gist id and owner are in `src/bingo/revealSwitch.ts`). Every player's browser reads it when the page opens, every
30 seconds and when the tab becomes visible again. GitHub caches the file, so a change reaches the players after
about 1 to 2 minutes, without a refresh. If the switch cannot be read, the last known value stays.

The admin does not play. Opening the site with `/?admin=<secret>` (see `src/bingo/admin.ts`) shows a control panel
instead of the card: the status, one button that reveals the answers to everyone (and one that takes it back), and
all correct answers.

To change the switch the admin pastes a GitHub token once per device. It is stored only in that browser. Create it
at GitHub, Settings, Developer settings: a fine-grained token with the account permission **Gists: Read and write**
(or a classic token with the `gist` scope). It must belong to the account that owns the gist.

`revealAnswers: true` in `bingo.json` is a second way to reveal for everybody, but it needs a deployment.

The `answers` lists are part of the JavaScript bundle of the deployed site, which is public even when the
repository is private. The switch only controls what the page shows. Anyone who opens the browser's developer tools
can read the lists before the reveal. This is accepted for this game.

### Preview password

The preview page (`/bingo-preview`) shows the game exactly as the players see it, even before it opens. It is a
page of its own: it is not linked from the site or from the admin panel and does not need admin mode. Whoever
knows the address and the password can open it. It asks for a password. Only the SHA-256 hash of
`bingo-preview:<password>` is kept, as `PASSWORD_HASH` in `src/bingo/previewPassword.ts`. The check runs in the
browser, so it only keeps casual visitors out. It also needs https (or localhost), because the browser's crypto
functions are not available on plain http. The preview stays unlocked for the browser tab only.

To set a new password, run this in a terminal (replace `new-password`) and put the output into `PASSWORD_HASH`:

```bash
node -e "crypto.subtle.digest('SHA-256', new TextEncoder().encode('bingo-preview:' + process.argv[1])).then(b => console.log(Buffer.from(b).toString('hex')))" 'new-password'
```
