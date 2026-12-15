# Palette

There is no central MUI theme yet; colors are written inline in the components. This is what is used today.

| Use                        | Color     | Where                        |
| -------------------------- | --------- | ---------------------------- |
| Brand red (buttons, icons) | `#d40201` | `BasszButton`, `ContactPage` |
| Brand red, hover           | `#a30101` | `BasszButton`                |
| Disabled button            | `#bdbdbd` | `BasszButton`                |
| Header, footer background  | `#f5f5f5` | `Header`, `Footer`           |
| Instagram                  | `#E1306C` | `Footer`, `ContactPage`      |
| Facebook                   | `#1877F2` | `ContactPage`                |
| Discord                    | `#5865F2` | `Footer`                     |

Logo: `src/assets/hattyu_piros_filled.png`. Button font size is `1.5rem`.

Possible improvement: move these into a MUI theme so that components stop hard coding them.
