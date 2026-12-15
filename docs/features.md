# Pages and features

Routes are defined in `src/App.tsx`. Unknown paths show the main page.

| Route            | Page component | Content                                                                                            |
| ---------------- | -------------- | -------------------------------------------------------------------------------------------------- |
| `/`              | `MainPage`     | Menu of buttons that lead to the other pages                                                       |
| `/register`      | `RegisterPage` | Button to the external registration form (Google Forms)                                            |
| `/roadmap`       | `RoadMapPage`  | Leaflet map with the locations from `assets/data/locations.json`, link to the schedule spreadsheet |
| `/rigmusok`      | `RigmusokPage` | Rigmusok page                                                                                      |
| `/szabalyzatok`  | `RulesPage`    | Rules (Diáknapok szabályzat)                                                                       |
| `/elerhetosegek` | `ContactPage`  | Contact people from `assets/data/contacts.json`                                                    |
| `/city-tour`     | `CityTourPage` | Registered, but its menu button is commented out in `MainPage`                                     |
| `/klan-tour`     | `KlanTourPage` | Registered, but its menu button is commented out in `MainPage`                                     |

## Disabled or unfinished

- `/adatok` (`RegistrationPage`) and `/polok-hoodie` (`PolokHoodiePage`) are commented out in the
  routes. Their menu buttons are shown disabled. `PolokHoodiePage` uses `assets/data/merch/sizes.json` and
  `assets/data/merch/prices.json`.

## Shared layout

- `Header` and `Footer` wrap every page (rendered in `App.tsx`).
- `BasszButton` is the styled MUI button used for the menu and links; `BackButton` returns to the previous page.
- `KMDSZApp` shows the App Store and Google Play badges for the KMDSZ app (badges in `assets/badges`).

## Content data

See [data-model.md](data-model.md).

## Adding a feature

See [dev-guide/how-to-add-a-feature.md](dev-guide/how-to-add-a-feature.md).
