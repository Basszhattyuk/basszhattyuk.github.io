# Data model

The site has no database. Content that changes between events is stored as JSON in `src/assets` and
typed in `src/types/types.ts`.

| File             | Used by           | Type in `types.ts`                               |
| ---------------- | ----------------- | ------------------------------------------------ |
| `contacts.json`  | `ContactPage`     | `ContactInfo`: name, phone, instagram, facebook  |
| `locations.json` | `RoadMapPage`     | latitude, longitude and name of each stop        |
| `sizes.json`     | `PolokHoodiePage` | `SizeTableData`: id, title, sizes, length, chest |
| `prices.json`    | `PolokHoodiePage` | `PriceTableData`: tshirt, hoodie, titles         |

When you change a shape, update the interface and every page that reads the file in the same PR.
`old_data.txt` in the repository root is legacy data and is not used by the app.
