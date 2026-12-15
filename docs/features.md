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
| `/bingo`         | `BingoPage`    | BasszBingo, see below                                                                              |
| `/city-tour`     | `CityTourPage` | Registered, but its menu button is commented out in `MainPage`                                     |
| `/klan-tour`     | `KlanTourPage` | Registered, but its menu button is commented out in `MainPage`                                     |

## BasszBingo (`/bingo`)

A 4x4 challenge card. Every square is a question about the team ("Keress egy infóst", "Kinél van a háromszög?").
The player taps a square and picks a member from a list (with a search box). A full row, column or diagonal wins.

- **Opening:** the game opens on 16 December 2026 at 20:00 Romanian time (`src/bingo/schedule.ts`). Before that
  `/bingo` shows a countdown, although the menu button always works. The admin can open it earlier.
- **Card:** 16 questions are drawn at random from `bingo.json`. The card and the answers are saved in the browser
  (`localStorage`), so a reload keeps them. There is no "new card".
- **No feedback while playing:** a pick is saved without any check, so playing cannot reveal anything about a member.
- **After the reveal:** the admin announces the answers. Every square then turns green (correct) or grey (wrong), the
  dialog of a square says only whether the pick was right, and only correct answers count for a winning line.
- **Admin:** open the site with `/?admin=<secret>` (`src/bingo/admin.ts`). The bingo page then becomes a control
  panel with the status, a button to open the game now, a button to reveal the answers, and all correct answers.
  The buttons need a GitHub token with the Gists permission. The admin does not play.
- **Shared switches:** "opened" and "revealed" are two flags in a GitHub gist that every player's browser reads, so a
  change reaches players in about 1 to 2 minutes without a reload.

Content and the switches are described in [data-model.md](data-model.md). The code is in `src/components/BingoGame.tsx`
(card and dialog), `src/components/BingoAdminPanel.tsx` (control panel) and `src/bingo/` (logic, schedule, switches).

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
