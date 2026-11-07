# Presets

The preset picker on https://themes.mantine.dev/ is the current list; this table maps the names
users say to preset ids and describes how each preset looks, for picking a base when building a
theme from a description. Each preset has a page at `https://themes.mantine.dev/<id>/` and opens in
the editor at `https://themes.mantine.dev/?preset=<id>`.

| Id               | Name            | Demo page                        | Category   |
| ---------------- | --------------- | -------------------------------- | ---------- |
| `generic`        | Generic         | Common components, default theme | Generic    |
| `riverline`      | Riverline       | Bike-share operations dashboard  | Tools      |
| `benchbook`      | Benchbook       | CRM for a joinery workshop       | Tools      |
| `larder`         | Larder          | CMS for a food magazine          | Tools      |
| `hearth`         | Hearth          | Helpdesk for smart thermostats   | Tools      |
| `inkwell`        | Inkwell         | Order board for a print shop     | Tools      |
| `low-tide`       | Low Tide        | Long-read magazine article       | Content    |
| `tern`           | Tern            | Weather API documentation        | Content    |
| `kestrel`        | Kestrel         | Engineering blog index           | Content    |
| `clay-and-wheel` | Clay & Wheel    | Online pottery lesson            | Content    |
| `night-shift`    | Night Shift     | Podcast episode page             | Content    |
| `shelfwise`      | Shelfwise       | Software for bookshops           | Marketing  |
| `union-canal`    | Union Canal     | Canal charity campaign           | Marketing  |
| `fieldwork`      | Fieldwork 2027  | Design conference                | Marketing  |
| `halcyon`        | Halcyon         | Sunrise lamp launch              | Marketing  |
| `saltwater`      | Saltwater Pass  | Island ferry pass                | Marketing  |
| `tidewrack`      | Tidewrack       | Festival timetable               | Scheduling |
| `fernhill`       | Fernhill Physio | Clinic day view                  | Scheduling |
| `piano-lessons`  | Anouk Verbeek   | Piano lesson booking             | Scheduling |
| `slate`          | Slate           | Film crew chat                   | Chat       |
| `second-home`    | Second Home     | Marketplace inbox                | Chat       |
| `clerk`          | Clerk           | Legal review assistant           | AI         |
| `quarry`         | Quarry          | AI data analyst                  | AI         |
| `understory`     | Understory      | AI garden planner                | AI         |

`generic` is the default Mantine theme: use it when the user built a theme from scratch in the
editor (an editor link without `preset`). When a name matches no row, open the picker or ask the
user for the link.

## Look

Primary is the base shade in the light color scheme. Fonts are body / headings (+ monospace when
the preset sets one). Radius is `defaultRadius` and the `md` radius it resolves to. Every preset
except `generic` also styles components in `theme.module.css` and sets CSS variables for both
color schemes.

| Id               | Primary                  | Fonts                                  | Radius     | Character                                           |
| ---------------- | ------------------------ | -------------------------------------- | ---------- | --------------------------------------------------- |
| `generic`        | Mantine `blue`           | system fonts                           | `md`, 8px  | Mantine defaults                                    |
| `riverline`      | green `#0f7b5f`          | Barlow / Barlow Semi Condensed         | `sm`, 8px  | dense data screens, green-tinted grays              |
| `benchbook`      | plum `#7a3b69`           | Instrument Sans / Newsreader           | `md`, 8px  | serif headings in an app, lavender grays            |
| `larder`         | tomato `#d6361e`         | Schibsted Grotesk                      | `xs`, 4px  | sharp corners, editorial grotesk                    |
| `hearth`         | amber `#b25500`          | Onest                                  | `md`, 6px  | friendly support tool                               |
| `inkwell`        | ink blue `#2638c4`       | Figtree / Bricolage Grotesque          | `md`, 14px | rounded, playful display headings                   |
| `low-tide`       | deep blue `#1d5c8a`      | Work Sans / Gloock                     | `sm`, 10px | magazine, regular-weight serif headings             |
| `tern`           | violet `#5b3fd6`         | IBM Plex Sans + IBM Plex Mono          | `md`, 6px  | technical documentation, code samples               |
| `kestrel`        | burnt orange `#c2410c`   | Archivo, 800 headings                  | `sm`, 6px  | heavy headings, blog index                          |
| `clay-and-wheel` | oxblood `#8e2b3a`        | Red Hat Text / Red Hat Display         | `sm`, 10px | warm, crafted course page                           |
| `night-shift`    | ember `#c4521a`          | Hanken Grotesk / Fraunces              | `md`, 10px | soft serif headings, navy dark scheme               |
| `shelfwise`      | navy `#1b2a4a`           | Albert Sans / Young Serif              | `sm`, 14px | literary marketing site                             |
| `union-canal`    | canal green `#1d4a3a`    | Source Sans 3 / Rozha One              | `md`, 6px  | heritage campaign, high-contrast display serif      |
| `fieldwork`      | flamingo `#d62e64`       | Rubik / Anton                          | `sm`, 6px  | loud condensed display type, teal dark scheme       |
| `halcyon`        | near-black `#1c1b19`     | Urbanist, 300 headings                 | `md`, 14px | monochrome product launch, light-weight headings    |
| `saltwater`      | deep teal `#0b4a5a`      | DM Sans / Unbounded                    | `md`, 10px | travel, wide display headings, teal dark scheme     |
| `tidewrack`      | indigo `#4a3aff`         | Chivo / Big Shoulders Display, 900     | `md`, 6px  | festival poster, indigo dark scheme                 |
| `fernhill`       | lavender `#7c5fd3`       | Be Vietnam Pro                         | `sm`, 8px  | calm clinic scheduling                              |
| `piano-lessons`  | olive `#6b7a2a`          | Golos Text / Instrument Serif          | `sm`, 12px | warm personal booking page                          |
| `slate`          | red `#e0372f`            | Geist + Geist Mono                     | `md`, 8px  | neutral chat app with a dark sidebar                |
| `second-home`    | clay brown `#84421f`     | Lexend                                 | `md`, 10px | warm marketplace inbox                              |
| `clerk`          | ink `#26282b`            | Commissioner / EB Garamond             | `sm`, 10px | monochrome, classic serif headings                  |
| `quarry`         | teal `#147c94`           | Mona Sans + JetBrains Mono             | `md`, 8px  | data analysis tool, code and tables                 |
| `understory`     | moss `#6f8f12`           | Epilogue                               | `sm`, 10px | natural greens, AI assistant                        |

`halcyon` and `clerk` use shade 9 in the light scheme and a light shade (0 and 1) in the dark
scheme, so filled buttons are black in light and near-white in dark.
