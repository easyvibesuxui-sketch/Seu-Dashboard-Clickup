# Icons and assets

## Icons

79 icons. 71 are unchanged [Lucide](https://lucide.dev) icons (ISC licence, `LICENSES/lucide-ISC.txt`); you can take them from the `lucide` / `lucide-react` package by the Lucide name below. The rest are adjusted or custom drawings: use the SVG from `icons/`.

All icons are drawn on a 24×24 grid with `fill="none"`, `stroke="currentColor"`, round caps and joins, stroke width 1.8 (the three brand/sidebar glyphs use 2.4–3.4). The component `Icon` (`utms-shared.jsx`) renders them at 16 px by default with `aria-hidden="true"`; `MI` (`utms-messenger.jsx`) is the messenger set. Icons are decorative: every icon-only button has an `aria-label`.

<!--ICON-GRID-->

| SVG | Prototype name | Defined in | Lucide name | Note | Uses | Used in |
|---|---|---|---|---|---|---|
| ![](icons/dash.svg) | `dash` | Icon · utms-shared.jsx | `layout-dashboard` |  | 5 | utms-ai.jsx, utms-analytics-views.jsx, utms-audit.jsx |
| ![](icons/check.svg) | `check` | Icon · utms-shared.jsx | `check` |  | 82 | utms-ai-blocks.jsx, utms-analytics-views.jsx, utms-analytics.jsx, utms-audit.jsx, utms-dashboard.jsx, utms-drafts.jsx, utms-groups.jsx, utms-messenger.jsx, utms-notifications.jsx, utms-orgknow.jsx, utms-settings.jsx, utms-share.jsx, utms-shared.jsx, utms-task-panels.jsx, utms-views.jsx, utms-voice.jsx |
| ![](icons/play.svg) | `play` | Icon · utms-shared.jsx | `circle-play` |  | 4 | utms-data.jsx, utms-messenger.jsx, utms-views.jsx |
| ![](icons/checkc.svg) | `checkc` | Icon · utms-shared.jsx | `circle-check` |  | 10 | utms-ai-blocks.jsx, utms-ai.jsx, utms-audit.jsx, utms-messenger.jsx, utms-views.jsx, utms-voice.jsx |
| ![](icons/list.svg) | `list` | Icon · utms-shared.jsx | `list` |  | 23 | utms-ai.jsx, utms-analytics-views.jsx, utms-analytics.jsx, utms-audit.jsx, utms-dashboard.jsx, utms-data.jsx, utms-dataset.jsx, utms-orgknow.jsx, utms-search.jsx, utms-settings.jsx, utms-share.jsx, utms-views.jsx, utms-voice.jsx |
| ![](icons/menu.svg) | `menu` | Icon · utms-shared.jsx | `menu` |  | 1 | utms-shared.jsx |
| ![](icons/kanban.svg) | `kanban` | Icon · utms-shared.jsx | `square-kanban` |  | 4 | utms-ai.jsx, utms-views.jsx |
| ![](icons/gantt.svg) | `gantt` | Icon · utms-shared.jsx | `chart-gantt` |  | 3 | utms-ai.jsx, utms-search.jsx, utms-views.jsx |
| ![](icons/cal.svg) | `cal` | Icon · utms-shared.jsx | `calendar` |  | 5 | utms-ai.jsx, utms-orgknow.jsx, utms-views.jsx |
| ![](icons/chart.svg) | `chart` | Icon · utms-shared.jsx | `chart-column` |  | 11 | utms-ai.jsx, utms-analytics.jsx, utms-dashboard.jsx, utms-messenger.jsx, utms-views.jsx |
| ![](icons/folder.svg) | `folder` | Icon · utms-shared.jsx | `folder` |  | 10 | utms-analytics-views.jsx, utms-audit.jsx, utms-drafts.jsx, utms-groups.jsx, utms-settings.jsx, utms-task-panels.jsx, utms-views.jsx |
| ![](icons/cog.svg) | `cog` | Icon · utms-shared.jsx | `settings` |  | 15 | utms-ai.jsx, utms-analytics.jsx, utms-audit.jsx, utms-dashboard.jsx, utms-settings.jsx, utms-shared.jsx |
| ![](icons/sparkle.svg) | `sparkle` | Icon · utms-shared.jsx | `sparkles` |  | 42 | utms-ai-blocks.jsx, utms-ai.jsx, utms-analytics.jsx, utms-audit.jsx, utms-dashboard.jsx, utms-drafts.jsx, utms-messenger-x.jsx, utms-messenger.jsx, utms-orgknow.jsx, utms-settings.jsx, utms-views.jsx, utms-voice.jsx |
| ![](icons/plus.svg) | `plus` | Icon · utms-shared.jsx | `plus` |  | 40 | utms-ai.jsx, utms-analytics-views.jsx, utms-analytics.jsx, utms-app.jsx, utms-dashboard.jsx, utms-dataset.jsx, utms-groups.jsx, utms-messenger.jsx, utms-orgknow.jsx, utms-settings.jsx, utms-share.jsx, utms-shared.jsx, utms-task-panels.jsx, utms-views.jsx, utms-voice.jsx |
| ![](icons/search.svg) | `search` | Icon · utms-shared.jsx | `search` |  | 29 | utms-ai.jsx, utms-analytics.jsx, utms-archive.jsx, utms-audit.jsx, utms-dashboard.jsx, utms-groups.jsx, utms-messenger-x.jsx, utms-messenger.jsx, utms-notifications.jsx, utms-orgknow.jsx, utms-search.jsx, utms-settings.jsx, utms-shared.jsx, utms-voice.jsx |
| ![](icons/hash.svg) | `hash` | Icon · utms-shared.jsx | `hash` |  | 2 | utms-audit.jsx, utms-search.jsx |
| ![](icons/bell.svg) | `bell` | Icon · utms-shared.jsx | `bell` |  | 6 | utms-analytics-views.jsx, utms-analytics.jsx, utms-dashboard.jsx, utms-notifications.jsx, utms-settings.jsx, utms-shared.jsx |
| ![](icons/filter.svg) | `filter` | Icon · utms-shared.jsx | `funnel` |  | 1 | utms-views.jsx |
| ![](icons/bot.svg) | `bot` | Icon · utms-shared.jsx | `bot` |  | 3 | utms-groups.jsx, utms-messenger.jsx, utms-settings.jsx |
| ![](icons/sort.svg) | `sort` | Icon · utms-shared.jsx | `arrow-up-down` |  | 0 |  |
| ![](icons/user.svg) | `user` | Icon · utms-shared.jsx | `user` |  | 20 | utms-ai.jsx, utms-analytics-views.jsx, utms-analytics.jsx, utms-audit.jsx, utms-dashboard.jsx, utms-drafts.jsx, utms-orgknow.jsx, utms-settings.jsx, utms-share.jsx, utms-shared.jsx, utms-views.jsx |
| ![](icons/logout.svg) | `logout` | Icon · utms-shared.jsx | `log-out` |  | 2 | utms-audit.jsx, utms-shared.jsx |
| ![](icons/users.svg) | `users` | Icon · utms-shared.jsx | `users` |  | 27 | utms-actions.jsx, utms-ai.jsx, utms-dashboard.jsx, utms-drafts.jsx, utms-groups.jsx, utms-messenger.jsx, utms-settings.jsx, utms-share.jsx, utms-shared.jsx, utms-views.jsx |
| ![](icons/msg.svg) | `msg` | Icon · utms-shared.jsx | `message-square` |  | 10 | utms-data.jsx, utms-drafts.jsx, utms-messenger-x.jsx, utms-messenger.jsx |
| ![](icons/dots.svg) | `dots` | Icon · utms-shared.jsx | `ellipsis` |  | 6 | utms-actions.jsx, utms-analytics.jsx, utms-dashboard.jsx, utms-messenger.jsx, utms-shared.jsx, utms-task-panels.jsx |
| ![](icons/arrow.svg) | `arrow` | Icon · utms-shared.jsx | `arrow-right` |  | 14 | utms-actions.jsx, utms-ai-blocks.jsx, utms-ai.jsx, utms-dashboard.jsx, utms-messenger.jsx, utms-onboarding.jsx, utms-orgknow.jsx, utms-shared.jsx, utms-views.jsx, utms-voice.jsx |
| ![](icons/back.svg) | `back` | Icon · utms-shared.jsx | `arrow-left` |  | 6 | utms-ai.jsx, utms-share.jsx, utms-shared.jsx, utms-views.jsx, utms-voice.jsx |
| ![](icons/revert.svg) | `revert` | Icon · utms-shared.jsx | `undo-2` |  | 28 | utms-actions.jsx, utms-ai-blocks.jsx, utms-ai.jsx, utms-analytics.jsx, utms-app.jsx, utms-archive.jsx, utms-audit.jsx, utms-dashboard.jsx, utms-orgknow.jsx, utms-settings.jsx, utms-share.jsx, utms-views.jsx, utms-voice.jsx |
| ![](icons/money.svg) | `money` | Icon · utms-shared.jsx | `banknote` |  | 8 | utms-ai.jsx, utms-analytics.jsx, utms-dashboard.jsx |
| ![](icons/clock.svg) | `clock` | Icon · utms-shared.jsx | `clock-4` |  | 22 | utms-ai.jsx, utms-analytics.jsx, utms-archive.jsx, utms-audit.jsx, utms-dashboard.jsx, utms-data.jsx, utms-dataset.jsx, utms-drafts.jsx, utms-messenger.jsx, utms-settings.jsx, utms-share.jsx, utms-views.jsx |
| ![](icons/flag.svg) | `flag` | Icon · utms-shared.jsx | `flag` |  | 21 | utms-ai-blocks.jsx, utms-ai.jsx, utms-analytics.jsx, utms-audit.jsx, utms-dashboard.jsx, utms-orgknow.jsx, utms-settings.jsx, utms-views.jsx, utms-voice.jsx |
| ![](icons/download.svg) | `download` | Icon · utms-shared.jsx | `download` |  | 24 | utms-ai.jsx, utms-analytics.jsx, utms-audit.jsx, utms-messenger-x.jsx, utms-orgknow.jsx, utms-settings.jsx, utms-share.jsx, utms-shared.jsx, utms-task-panels.jsx |
| ![](icons/x.svg) | `x` | Icon · utms-shared.jsx | `x` |  | 51 | utms-actions.jsx, utms-ai.jsx, utms-analytics-views.jsx, utms-analytics.jsx, utms-audit.jsx, utms-dashboard.jsx, utms-dataset.jsx, utms-groups.jsx, utms-messenger-x.jsx, utms-messenger.jsx, utms-search.jsx, utms-settings.jsx, utms-share.jsx, utms-shared.jsx, utms-task-panels.jsx, utms-views.jsx, utms-voice.jsx |
| ![](icons/trash.svg) | `trash` | Icon · utms-shared.jsx | `trash` |  | 34 | utms-actions.jsx, utms-ai.jsx, utms-archive.jsx, utms-audit.jsx, utms-drafts.jsx, utms-groups.jsx, utms-messenger-x.jsx, utms-messenger.jsx, utms-orgknow.jsx, utms-settings.jsx, utms-share.jsx, utms-task-panels.jsx, utms-views.jsx, utms-voice.jsx |
| ![](icons/copy.svg) | `copy` | Icon · utms-shared.jsx | `copy` |  | 5 | utms-actions.jsx, utms-archive.jsx, utms-audit.jsx, utms-drafts.jsx, utms-messenger-x.jsx |
| ![](icons/chev.svg) | `chev` | Icon · utms-shared.jsx | `chevron-right` |  | 12 | utms-ai-blocks.jsx, utms-analytics.jsx, utms-dashboard.jsx, utms-messenger.jsx, utms-settings.jsx, utms-views.jsx, utms-voice.jsx |
| ![](icons/chevDown.svg) | `chevDown` | Icon · utms-shared.jsx | `chevron-down` |  | 13 | utms-analytics-views.jsx, utms-analytics.jsx, utms-archive.jsx, utms-audit.jsx, utms-dashboard.jsx, utms-messenger.jsx, utms-orgknow.jsx, utms-settings.jsx, utms-task-panels.jsx, utms-views.jsx, utms-voice.jsx |
| ![](icons/chevUp.svg) | `chevUp` | Icon · utms-shared.jsx | `chevron-up` |  | 9 | utms-analytics-views.jsx, utms-analytics.jsx, utms-archive.jsx, utms-messenger.jsx, utms-orgknow.jsx, utms-settings.jsx, utms-task-panels.jsx, utms-views.jsx, utms-voice.jsx |
| ![](icons/send.svg) | `send` | Icon · utms-shared.jsx | `send` |  | 12 | utms-ai.jsx, utms-analytics-views.jsx, utms-drafts.jsx, utms-messenger.jsx, utms-share.jsx, utms-task-panels.jsx, utms-views.jsx, utms-voice.jsx |
| ![](icons/draft.svg) | `draft` | Icon · utms-shared.jsx | `file-pen-line` |  | 6 | utms-drafts.jsx, utms-messenger.jsx, utms-search.jsx, utms-voice.jsx |
| ![](icons/box.svg) | `box` | Icon · utms-shared.jsx | `package` |  | 9 | utms-actions.jsx, utms-ai.jsx, utms-archive.jsx, utms-search.jsx |
| ![](icons/pencil.svg) | `pencil` | Icon · utms-shared.jsx | `pencil` |  | 27 | utms-ai-blocks.jsx, utms-groups.jsx, utms-messenger-x.jsx, utms-messenger.jsx, utms-orgknow.jsx, utms-settings.jsx, utms-shared.jsx, utms-task-panels.jsx, utms-views.jsx, utms-voice.jsx |
| ![](icons/link.svg) | `link` | Icon · utms-shared.jsx | `link` |  | 6 | utms-ai-blocks.jsx, utms-messenger-x.jsx, utms-orgknow.jsx, utms-settings.jsx, utms-views.jsx |
| ![](icons/ban.svg) | `ban` | Icon · utms-shared.jsx | `ban` |  | 35 | utms-actions.jsx, utms-ai-blocks.jsx, utms-audit.jsx, utms-groups.jsx, utms-messenger.jsx, utms-orgknow.jsx, utms-share.jsx, utms-shared.jsx, utms-views.jsx, utms-voice.jsx |
| ![](icons/sun.svg) | `sun` | Icon · utms-shared.jsx | `sun` |  | 1 | utms-shared.jsx |
| ![](icons/moon.svg) | `moon` | Icon · utms-shared.jsx | `moon` |  | 1 | utms-shared.jsx |
| ![](icons/half.svg) | `half` | Icon · utms-shared.jsx | `columns-2` |  | 4 | utms-analytics.jsx, utms-dashboard.jsx |
| ![](icons/full.svg) | `full` | Icon · utms-shared.jsx | `rectangle-horizontal` |  | 6 | utms-analytics.jsx, utms-dashboard.jsx, utms-views.jsx |
| ![](icons/info.svg) | `info` | Icon · utms-shared.jsx | `info` |  | 20 | utms-actions.jsx, utms-ai-blocks.jsx, utms-ai.jsx, utms-audit.jsx, utms-groups.jsx, utms-orgknow.jsx, utms-settings.jsx, utms-share.jsx, utms-views.jsx, utms-voice.jsx |
| ![](icons/st-alert.svg) | `st-alert` | Icon · utms-shared.jsx | `triangle-exclamation-point` |  | 8 | utms-dataset.jsx, utms-drafts.jsx, utms-orgknow.jsx, utms-settings.jsx, utms-share.jsx, utms-voice.jsx |
| ![](icons/st-refresh.svg) | `st-refresh` | Icon · utms-shared.jsx | `rotate-cw` |  | 1 | utms-dataset.jsx |
| ![](icons/st-offline.svg) | `st-offline` | Icon · utms-shared.jsx | `wifi-off` |  | 1 | utms-dataset.jsx |
| ![](icons/st-server.svg) | `st-server` | Icon · utms-shared.jsx | `server` |  | 1 | utms-dataset.jsx |
| ![](icons/st-lock.svg) | `st-lock` | Icon · utms-shared.jsx | `lock` |  | 2 | utms-dataset.jsx |
| ![](icons/st-inbox.svg) | `st-inbox` | Icon · utms-shared.jsx | `inbox` |  | 15 | utms-analytics-views.jsx, utms-analytics.jsx, utms-dashboard.jsx, utms-dataset.jsx, utms-views.jsx |
| ![](icons/st-search0.svg) | `st-search0` | Icon · utms-shared.jsx | `search-x` |  | 1 | utms-dataset.jsx |
| ![](icons/st-db.svg) | `st-db` | Icon · utms-shared.jsx | `database` |  | 1 | utms-dataset.jsx |
| ![](icons/waves.svg) | `waves` | Icon · utms-voice.jsx | `audio-lines` |  | 2 | utms-data.jsx, utms-voice.jsx |
| ![](icons/book.svg) | `book` | Icon · utms-voice.jsx | — | custom drawing on the Lucide grid; use the SVG in this folder | 7 | utms-orgknow.jsx, utms-settings.jsx, utms-voice.jsx |
| ![](icons/org.svg) | `org` | Icon · utms-voice.jsx | `network` |  | 4 | utms-orgknow.jsx, utms-settings.jsx, utms-voice.jsx |
| ![](icons/handshake.svg) | `handshake` | Icon · utms-voice.jsx | `handshake` |  | 3 | utms-voice.jsx |
| ![](icons/move.svg) | `move` | Icon · utms-voice.jsx | `move` |  | 2 | utms-views.jsx |
| ![](icons/upload.svg) | `upload` | Icon · utms-orgknow.jsx | `upload` |  | 5 | utms-orgknow.jsx |
| ![](icons/target.svg) | `target` | Icon · utms-orgknow.jsx | — | custom drawing on the Lucide grid; use the SVG in this folder | 7 | utms-orgknow.jsx, utms-voice.jsx |
| ![](icons/route.svg) | `route` | Icon · utms-orgknow.jsx | — | custom drawing on the Lucide grid; use the SVG in this folder | 3 | utms-orgknow.jsx |
| ![](icons/idcard.svg) | `idcard` | Icon · utms-orgknow.jsx | — | custom drawing on the Lucide grid; use the SVG in this folder | 2 | utms-orgknow.jsx |
| ![](icons/history.svg) | `history` | Icon · utms-orgknow.jsx | — | custom drawing on the Lucide grid; use the SVG in this folder | 1 | utms-orgknow.jsx |
| ![](icons/mi-mic.svg) | `mic` | MI · utms-messenger.jsx | `mic` |  | 7 | utms-messenger-x.jsx, utms-messenger.jsx, utms-voice.jsx |
| ![](icons/mi-phone.svg) | `phone` | MI · utms-messenger.jsx | `phone` |  | 6 | utms-messenger-x.jsx, utms-messenger.jsx |
| ![](icons/mi-pause.svg) | `pause` | MI · utms-messenger.jsx | `pause` |  | 1 | utms-messenger.jsx |
| ![](icons/mi-play.svg) | `play` | MI · utms-messenger.jsx | `play` |  | 2 | utms-data.jsx, utms-messenger.jsx |
| ![](icons/mi-expand.svg) | `expand` | MI · utms-messenger.jsx | `maximize-2` |  | 2 | utms-messenger.jsx |
| ![](icons/mi-back.svg) | `back` | MI · utms-messenger.jsx | `chevron-left` |  | 5 | utms-messenger-x.jsx, utms-messenger.jsx |
| ![](icons/mi-pin.svg) | `pin` | MI · utms-messenger.jsx | `pin` |  | 3 | utms-messenger-x.jsx, utms-messenger.jsx |
| ![](icons/mi-stop.svg) | `stop` | MI · utms-messenger.jsx | `square` |  | 2 | utms-messenger.jsx, utms-voice.jsx |
| ![](icons/mi-micoff.svg) | `micoff` | MI · utms-messenger.jsx | `mic-off` |  | 1 | utms-messenger.jsx |
| ![](icons/brand-glyph.svg) | `brand-glyph` | inline · utms-shared.jsx: .brand .glyph (university switcher) | — | custom one-off glyph (not Lucide) | 1 | utms-shared.jsx |
| ![](icons/brand-badge-chevron.svg) | `brand-badge-chevron` | inline · utms-shared.jsx: .glyph-badge | — | custom one-off glyph (not Lucide) | 1 | utms-shared.jsx |
| ![](icons/sidebar-toggle.svg) | `sidebar-toggle` | inline · utms-shared.jsx: .side-toggle .chev | — | custom one-off glyph (not Lucide) | 1 | utms-shared.jsx |

`sort` is defined but not used in the current UI.

## Lottie animations

| File | Where used |
|---|---|
| `lottie/ai-robot.json` | AI assistant robot (`AiBot`, `utms-ai.jsx`), loaded with lottie-web 5.12.2 light player, shown in the AI messenger and voice assistant. Static first frame under reduced motion. |
| `lottie/StateMachine1.json`, `lottie/manifest.json` | dotLottie source package of the same robot (state machine `StateMachine1`). Not loaded by the app; kept for editing. |

The files are copied to `lottie/` in this folder.

## Fonts

- `fonts/noto-sans-georgian.woff2`, `fonts/noto-serif-georgian.woff2`: Noto Sans/Serif Georgian, variable weight 100–900, SIL Open Font Licence (`LICENSES/noto-georgian-OFL.txt`). Loaded by `ka-fallback.css` with a Georgian `unicode-range`.
- `fonts/noto-sans-lari-400.woff2`: one-glyph Noto Sans subset for the lari sign ₾ (U+20BE), which Noto Georgian lacks (OFL).
- **Not included:** Helvetica Neue LT GEO and Helvetica World. They are licensed fonts that the design uses first in the stack. Buy a web licence for production or drop them from the stack; the layout was checked with Noto Sans Georgian only.

## Licences

`LICENSES/lucide-ISC.txt` (icons), `LICENSES/noto-georgian-OFL.txt` (fonts). React, ReactDOM, Babel standalone and lottie-web are loaded from unpkg under their MIT licences.
