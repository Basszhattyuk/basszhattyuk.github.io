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

## Bingo answers

Each question in `bingo.json` has an `answers` list with the names (exactly as in `members.json`) of the
members who are a correct answer. When the player picks a member, the pick is accepted only if the name is in
the list. An empty list accepts any member. The lists are part of the public JavaScript bundle, so they are not secret.
