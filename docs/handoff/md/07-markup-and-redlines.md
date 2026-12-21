# Markup and redlines

Two kinds of markup:

1. **Annotated screens** (`markup/<id>-annotated.png`): the desktop light screenshot with numbered red callouts on component boundaries and a legend on the right. The boxes come from the live DOM (`getBoundingClientRect`), not drawn by hand. `markup/<id>.json` has the same boxes as data. The component names match chapter 09.
2. **Redlines** (`redlines/*.png`): one key component per image, with its outer size (red), padding (green) and the computed radius and type. The table under each image lists the computed CSS and the design token the value resolves to (light theme).

All values are CSS pixels at 1× in the light theme. Dark/graphite/skeuo only change colours (chapter 08), not sizes.

## Annotated screens

### s01-dashboard · Dashboard (home)

![s01-dashboard annotated](markup/s01-dashboard-annotated.png)

| # | Component | Selector | Size | Position (x, y) |
|---|---|---|---|---|
| 1 | Sidebar navigation | `.app-side` | 104×4200 | 0, 0 |
| 2 | Topbar | `.topbar` | 1336×65 | 104, 0 |
| 3 | Page header | `.page-head` | 1268×76 | 138, 95 |
| 4 | Stat card | `.stat-card` | 305×152 | 138, 276 |
| 5 | Card | `.card` | 1268×337 | 138, 619 |
| 6 | Task row (compact) | `.task-row` | 579×104 | 794, 2239 |
| 7 | Activity feed item | `.feed-item` | 579×42 | 161, 2233 |
| 8 | Analytics tile | `.an-tile` | 305×152 | 459, 276 |
| 9 | Status / priority pill | `.pill` | 207×24 | 1128, 2279 |
| 10 | Avatar stack | `.stack-avatars` | 40×24 | 1236, 140 |
| 11 | Primary button | `.tb-btn.primary` | 38×38 | 1311, 13 |
| 12 | Outline button | `.tb-btn.outline` | 110×38 | 1296, 133 |
| 13 | Messenger trigger (FAB) | `.ms-trigger` | 54×54 | 1360, 4120 |


### s02-tasks-list · Tasks, List tab

![s02-tasks-list annotated](markup/s02-tasks-list-annotated.png)

| # | Component | Selector | Size | Position (x, y) |
|---|---|---|---|---|
| 1 | Sidebar navigation | `.app-side` | 104×3173 | 0, 0 |
| 2 | Topbar | `.topbar` | 1336×65 | 104, 0 |
| 3 | Page header | `.page-head` | 1268×76 | 138, 95 |
| 4 | Whose-work switcher | `.sh-whose` | 322×36 | 609, 132 |
| 5 | Status summary panels | `.st-panels` | 1268×90 | 138, 193 |
| 6 | Tabs | `[role=tablist]` | 271×42 | 1135, 129 |
| 7 | Filter bar | `.filter-bar` | 1268×84 | 138, 299 |
| 8 | List group header | `.cu-group-h` | 1238×38 | 153, 464 |
| 9 | Task row (list) | `.cu-row` | 1238×72 | 153, 512 |
| 10 | Avatar stack | `.stack-avatars` | 40×24 | 791, 536 |
| 11 | Primary button | `.tb-btn.primary` | 38×38 | 1311, 13 |
| 12 | USelect dropdown | `.u-sel` | 210×36 | 722, 132 |
| 13 | Messenger trigger (FAB) | `.ms-trigger` | 54×54 | 1360, 3228 |


### s03-tasks-kanban · Tasks, Kanban tab

![s03-tasks-kanban annotated](markup/s03-tasks-kanban-annotated.png)

| # | Component | Selector | Size | Position (x, y) |
|---|---|---|---|---|
| 1 | Sidebar navigation | `.app-side` | 104×1410 | 0, 0 |
| 2 | Topbar | `.topbar` | 1336×65 | 104, 0 |
| 3 | Page header | `.page-head` | 1268×76 | 138, 95 |
| 4 | Whose-work switcher | `.sh-whose` | 322×36 | 603, 132 |
| 5 | Status summary panels | `.st-panels` | 1268×90 | 138, 193 |
| 6 | Tabs | `[role=tablist]` | 278×42 | 1128, 129 |
| 7 | Filter bar | `.filter-bar` | 1268×38 | 138, 299 |
| 8 | Kanban column | `.kan-col` | 212×670 | 138, 353 |
| 9 | Kanban card | `.kan-card` | 186×192 | 151, 404 |
| 10 | Status / priority pill | `.pill` | 64×24 | 164, 502 |
| 11 | Avatar stack | `.stack-avatars` | 24×24 | 300, 559 |
| 12 | Primary button | `.tb-btn.primary` | 38×38 | 1311, 13 |
| 13 | USelect dropdown | `.u-sel` | 210×36 | 715, 132 |
| 14 | Messenger trigger (FAB) | `.ms-trigger` | 54×54 | 1360, 1331 |


### s04-tasks-gantt · Tasks, Gantt tab

![s04-tasks-gantt annotated](markup/s04-tasks-gantt-annotated.png)

| # | Component | Selector | Size | Position (x, y) |
|---|---|---|---|---|
| 1 | Sidebar navigation | `.app-side` | 104×2307 | 0, 0 |
| 2 | Topbar | `.topbar` | 1336×65 | 104, 0 |
| 3 | Page header | `.page-head` | 1268×76 | 138, 95 |
| 4 | Whose-work switcher | `.sh-whose` | 322×36 | 605, 132 |
| 5 | Status summary panels | `.st-panels` | 1268×90 | 138, 193 |
| 6 | Tabs | `[role=tablist]` | 276×42 | 1130, 129 |
| 7 | Filter bar | `.filter-bar` | 1268×38 | 138, 299 |
| 8 | Gantt timeline header | `.gantt-row.head` | 1266×45 | 139, 354 |
| 9 | Gantt row | `.gantt-row:not(.head)` | 1266×70 | 139, 399 |
| 10 | Gantt bar | `.gbar` | 746×26 | 419, 420 |
| 11 | Primary button | `.tb-btn.primary` | 38×38 | 1311, 13 |
| 12 | USelect dropdown | `.u-sel` | 210×36 | 717, 132 |
| 13 | Messenger trigger (FAB) | `.ms-trigger` | 54×54 | 1360, 2228 |


### s05-aitickets · AI tickets

![s05-aitickets annotated](markup/s05-aitickets-annotated.png)

| # | Component | Selector | Size | Position (x, y) |
|---|---|---|---|---|
| 1 | Sidebar navigation | `.app-side` | 104×1249 | 0, 0 |
| 2 | Topbar | `.topbar` | 1336×65 | 104, 0 |
| 3 | Page header | `.page-head` | 1268×159 | 138, 95 |
| 4 | Whose-work switcher | `.sh-whose` | 322×36 | 138, 214 |
| 5 | Status summary panels | `.st-panels` | 1268×90 | 138, 275 |
| 6 | Tabs | `[role=tablist]` | 271×42 | 663, 211 |
| 7 | Filter bar | `.filter-bar` | 1268×38 | 138, 382 |
| 8 | List group header | `.cu-group-h` | 1238×38 | 153, 501 |
| 9 | Task row (list) | `.cu-row` | 1238×72 | 153, 549 |
| 10 | Avatar stack | `.stack-avatars` | 40×24 | 791, 573 |
| 11 | Primary button | `.tb-btn.primary` | 38×38 | 1311, 13 |
| 12 | USelect dropdown | `.u-sel` | 210×36 | 250, 214 |
| 13 | Messenger trigger (FAB) | `.ms-trigger` | 54×54 | 1360, 1169 |


### s06-drafts · Drafts / Projects ("პროექტები")

![s06-drafts annotated](markup/s06-drafts-annotated.png)

| # | Component | Selector | Size | Position (x, y) |
|---|---|---|---|---|
| 1 | Sidebar navigation | `.app-side` | 104×909 | 0, 0 |
| 2 | Topbar | `.topbar` | 1336×65 | 104, 0 |
| 3 | Page header | `.page-head` | 1268×63 | 138, 95 |
| 4 | Whose-work switcher | `.sh-whose` | 322×36 | 889, 118 |
| 5 | Filter bar | `.filter-bar` | 1268×36 | 138, 179 |
| 6 | Status / priority pill | `.pill` | 152×24 | 159, 311 |
| 7 | Avatar stack | `.stack-avatars` | 40×24 | 492, 311 |
| 8 | Primary button | `.tb-btn.primary` | 38×38 | 1311, 13 |
| 9 | USelect dropdown | `.u-sel` | 210×36 | 1001, 118 |
| 10 | Messenger trigger (FAB) | `.ms-trigger` | 54×54 | 1360, 829 |


### s07-draftbox · Draft box

![s07-draftbox annotated](markup/s07-draftbox-annotated.png)

| # | Component | Selector | Size | Position (x, y) |
|---|---|---|---|---|
| 1 | Sidebar navigation | `.app-side` | 104×1058 | 0, 0 |
| 2 | Topbar | `.topbar` | 1336×65 | 104, 0 |
| 3 | Page header | `.page-head` | 1268×83 | 138, 95 |
| 4 | Whose-work switcher | `.sh-whose` | 322×36 | 889, 139 |
| 5 | Filter bar | `.filter-bar` | 1268×36 | 138, 200 |
| 6 | Status / priority pill | `.pill` | 172×24 | 259, 333 |
| 7 | Primary button | `.tb-btn.primary` | 38×38 | 1311, 13 |
| 8 | USelect dropdown | `.u-sel` | 210×36 | 1001, 139 |
| 9 | Messenger trigger (FAB) | `.ms-trigger` | 54×54 | 1360, 978 |


### s08-task-view · Task detail, view mode

![s08-task-view annotated](markup/s08-task-view-annotated.png)

| # | Component | Selector | Size | Position (x, y) |
|---|---|---|---|---|
| 1 | Sidebar navigation | `.app-side` | 104×1576 | 0, 0 |
| 2 | Topbar | `.topbar` | 1336×65 | 104, 0 |
| 3 | Task detail action bar | `.td-bar` | 1268×38 | 138, 95 |
| 4 | Task header card | `.td-head` | 922×153 | 138, 145 |
| 5 | Tabs | `[role=tablist]` | 226×34 | 1101, 515 |
| 6 | Detail field | `.td-field` | 460×114 | 139, 315 |
| 7 | KPI box | `.kpi-box` | 287×76 | 159, 1329 |
| 8 | Attachment row | `.file-row` | 282×75 | 1101, 206 |
| 9 | Comment | `.cmt` | 282×101 | 1101, 625 |
| 10 | Sub-task row | `.sub-row` | 920×69 | 139, 825 |
| 11 | Card | `.card` | 328×343 | 1078, 145 |
| 12 | Status / priority pill | `.pill` | 125×24 | 163, 249 |
| 13 | Avatar stack | `.stack-avatars` | 128×28 | 476, 247 |
| 14 | Primary button | `.tb-btn.primary` | 38×38 | 1311, 13 |
| 15 | Outline button | `.tb-btn.outline` | 149×38 | 1211, 95 |
| 16 | Messenger trigger (FAB) | `.ms-trigger` | 54×54 | 1360, 1497 |


### s09-task-edit · Task detail, edit mode + EditDock

![s09-task-edit annotated](markup/s09-task-edit-annotated.png)

| # | Component | Selector | Size | Position (x, y) |
|---|---|---|---|---|
| 1 | Sidebar navigation | `.app-side` | 104×1954 | 0, 0 |
| 2 | Topbar | `.topbar` | 1336×65 | 104, 0 |
| 3 | Task detail action bar | `.td-bar` | 1268×38 | 138, 95 |
| 4 | Task header card | `.td-head` | 922×195 | 138, 224 |
| 5 | Tabs | `[role=tablist]` | 226×34 | 1101, 608 |
| 6 | EditDock (save / discard bar) | `.ed-dock, .edit-dock` | 408×56 | 940, 1873 |
| 7 | Detail field | `.td-field` | 460×151 | 139, 436 |
| 8 | KPI box | `.kpi-box` | 287×87 | 159, 1696 |
| 9 | Attachment row | `.file-row` | 282×75 | 1101, 299 |
| 10 | Comment | `.cmt` | 282×101 | 1101, 718 |
| 11 | Sub-task row | `.sub-row` | 920×69 | 139, 1096 |
| 12 | Card | `.card` | 328×357 | 1078, 224 |
| 13 | Status / priority pill | `.pill` | 172×28 | 370, 368 |
| 14 | Avatar stack | `.stack-avatars` | 128×28 | 550, 368 |
| 15 | Primary button | `.tb-btn.primary` | 38×38 | 1311, 13 |
| 16 | Outline button | `.tb-btn.outline` | 38×38 | 1368, 95 |


### s10-calendar · Calendar

![s10-calendar annotated](markup/s10-calendar-annotated.png)

| # | Component | Selector | Size | Position (x, y) |
|---|---|---|---|---|
| 1 | Sidebar navigation | `.app-side` | 104×1090 | 0, 0 |
| 2 | Topbar | `.topbar` | 1336×65 | 104, 0 |
| 3 | Page header | `.page-head` | 1268×76 | 138, 95 |
| 4 | Calendar toolbar | `.cal-top` | 1266×61 | 139, 194 |
| 5 | Weekday header | `.cal-dow` | 1266×37 | 139, 255 |
| 6 | Calendar day cell | `.cal-cell` | 181×108 | 139, 292 |
| 7 | Calendar event chip | `.cal-ev` | 165×25 | 147, 432 |
| 8 | Calendar legend | `.cal-legend` | 1266×43 | 139, 940 |
| 9 | Primary button | `.tb-btn.primary` | 38×38 | 1311, 13 |
| 10 | Outline button | `.tb-btn.outline` | 38×32 | 157, 208 |
| 11 | Messenger trigger (FAB) | `.ms-trigger` | 54×54 | 1360, 1010 |


### s11-search · Search results

![s11-search annotated](markup/s11-search-annotated.png)

| # | Component | Selector | Size | Position (x, y) |
|---|---|---|---|---|
| 1 | Sidebar navigation | `.app-side` | 104×1035 | 0, 0 |
| 2 | Topbar | `.topbar` | 1336×65 | 104, 0 |
| 3 | Page header | `.page-head` | 1268×63 | 138, 95 |
| 4 | Filter bar | `.filter-bar` | 1268×38 | 138, 179 |
| 5 | Status / priority pill | `.pill` | 198×24 | 921, 368 |
| 6 | Primary button | `.tb-btn.primary` | 38×38 | 1311, 13 |
| 7 | Outline button | `.tb-btn.outline` | 155×38 | 1251, 119 |
| 8 | USelect dropdown | `.u-sel` | 153×37 | 679, 180 |
| 9 | Messenger trigger (FAB) | `.ms-trigger` | 54×54 | 1360, 955 |


### s12-notifs · Notifications

![s12-notifs annotated](markup/s12-notifs-annotated.png)

| # | Component | Selector | Size | Position (x, y) |
|---|---|---|---|---|
| 1 | Sidebar navigation | `.app-side` | 104×1496 | 0, 0 |
| 2 | Topbar | `.topbar` | 1336×65 | 104, 0 |
| 3 | Page header | `.page-head` | 1268×63 | 138, 95 |
| 4 | Filter bar | `.filter-bar` | 1268×83 | 138, 179 |
| 5 | Primary button | `.tb-btn.primary` | 38×38 | 1311, 13 |
| 6 | Outline button | `.tb-btn.outline` | 195×38 | 1211, 117 |
| 7 | Messenger trigger (FAB) | `.ms-trigger` | 54×54 | 1360, 1417 |


### s13-archive · Archive

![s13-archive annotated](markup/s13-archive-annotated.png)

| # | Component | Selector | Size | Position (x, y) |
|---|---|---|---|---|
| 1 | Sidebar navigation | `.app-side` | 104×1125 | 0, 0 |
| 2 | Topbar | `.topbar` | 1336×65 | 104, 0 |
| 3 | Page header | `.page-head` | 1268×83 | 138, 95 |
| 4 | Filter bar | `.filter-bar` | 1268×37 | 138, 328 |
| 5 | Status / priority pill | `.pill` | 172×24 | 256, 398 |
| 6 | Avatar stack | `.stack-avatars` | 72×24 | 386, 579 |
| 7 | Primary button | `.tb-btn.primary` | 38×38 | 1311, 13 |
| 8 | Messenger trigger (FAB) | `.ms-trigger` | 54×54 | 1360, 1045 |


### s14-analytics · Analytics

![s14-analytics annotated](markup/s14-analytics-annotated.png)

| # | Component | Selector | Size | Position (x, y) |
|---|---|---|---|---|
| 1 | Sidebar navigation | `.app-side` | 104×2214 | 0, 0 |
| 2 | Topbar | `.topbar` | 1336×65 | 104, 0 |
| 3 | Page header | `.page-head` | 1268×97 | 138, 95 |
| 4 | Stat card | `.stat-card` | 305×152 | 138, 289 |
| 5 | Card | `.card` | 625×377 | 138, 627 |
| 6 | Task row (compact) | `.task-row` | 579×86 | 794, 1419 |
| 7 | Analytics tile | `.an-tile` | 305×152 | 459, 289 |
| 8 | Status / priority pill | `.pill` | 72×24 | 1263, 1449 |
| 9 | Avatar stack | `.stack-avatars` | 40×24 | 793, 231 |
| 10 | Primary button | `.tb-btn.primary` | 38×38 | 1311, 13 |
| 11 | Outline button | `.tb-btn.outline` | 110×38 | 1296, 153 |
| 12 | Messenger trigger (FAB) | `.ms-trigger` | 54×54 | 1360, 2135 |


### s15-analytics-empty · Analytics, empty state

![s15-analytics-empty annotated](markup/s15-analytics-empty-annotated.png)

| # | Component | Selector | Size | Position (x, y) |
|---|---|---|---|---|
| 1 | Sidebar navigation | `.app-side` | 104×903 | 0, 0 |
| 2 | Topbar | `.topbar` | 1336×65 | 104, 0 |
| 3 | Page header | `.page-head` | 1268×76 | 138, 95 |
| 4 | State box (UtStateBox) | `.st-state` | 560×302 | 492, 193 |
| 5 | State actions | `.st-acts` | 371×38 | 587, 412 |
| 6 | Primary button | `.tb-btn.primary` | 38×38 | 1311, 13 |
| 7 | Outline button | `.tb-btn.outline` | 206×38 | 751, 412 |
| 8 | Messenger trigger (FAB) | `.ms-trigger` | 54×54 | 1360, 823 |


### s16-ai-messenger · AI messenger page

![s16-ai-messenger annotated](markup/s16-ai-messenger-annotated.png)

| # | Component | Selector | Size | Position (x, y) |
|---|---|---|---|---|
| 1 | Sidebar navigation | `.app-side` | 104×903 | 0, 0 |
| 2 | Topbar | `.topbar` | 1336×65 | 104, 0 |
| 3 | Tabs | `[role=tablist]` | 291×40 | 153, 154 |
| 4 | Conversation list | `.msp-side` | 320×773 | 139, 96 |
| 5 | Conversation search | `.ms-search` | 291×38 | 153, 204 |
| 6 | Conversation column | `.ms-col` | 649×184 | 517, 428 |
| 7 | Status / priority pill | `.pill` | 108×24 | 780, 670 |
| 8 | Primary button | `.tb-btn.primary` | 38×38 | 1311, 13 |


### s17-voice · Voice assistant

![s17-voice annotated](markup/s17-voice-annotated.png)

| # | Component | Selector | Size | Position (x, y) |
|---|---|---|---|---|
| 1 | Voice mode card | `.vc-mode` | 166×108 | 461, 342 |
| 2 | Outline button | `.tb-btn.outline` | 92×38 | 701, 705 |


### s18-settings-me · Settings: my profile

![s18-settings-me annotated](markup/s18-settings-me-annotated.png)

| # | Component | Selector | Size | Position (x, y) |
|---|---|---|---|---|
| 1 | Sidebar navigation | `.app-side` | 104×2070 | 0, 0 |
| 2 | Topbar | `.topbar` | 1336×65 | 104, 0 |
| 3 | Page header | `.page-head` | 1268×97 | 138, 95 |
| 4 | Settings card | `.set-body .card` | 1268×459 | 138, 213 |
| 5 | Card | `.card` | 1268×375 | 138, 690 |
| 6 | Status / priority pill | `.pill` | 128×24 | 1255, 286 |
| 7 | Primary button | `.tb-btn.primary` | 38×38 | 1311, 13 |
| 8 | Outline button | `.tb-btn.outline` | 138×38 | 1245, 503 |
| 9 | USelect dropdown | `.u-sel` | 108×36 | 1275, 770 |
| 10 | Messenger trigger (FAB) | `.ms-trigger` | 54×54 | 1360, 1991 |


### s19-access-people · Settings: access and assistant (people tab)

![s19-access-people annotated](markup/s19-access-people-annotated.png)

| # | Component | Selector | Size | Position (x, y) |
|---|---|---|---|---|
| 1 | Sidebar navigation | `.app-side` | 104×1481 | 0, 0 |
| 2 | Topbar | `.topbar` | 1336×65 | 104, 0 |
| 3 | Page header | `.page-head` | 1268×97 | 138, 95 |
| 4 | Tabs | `[role=tablist]` | 1020×48 | 385, 437 |
| 5 | Settings section nav | `.set-nav` | 224×478 | 138, 213 |
| 6 | Settings card | `.set-body .card` | 1022×273 | 384, 213 |
| 7 | Access card | `.sh-card` | 1022×150 | 384, 502 |
| 8 | Switch | `.sh-sw` | 310×89 | 422, 806 |
| 9 | Card | `.card` | 1022×497 | 384, 669 |
| 10 | Status / priority pill | `.pill` | 121×24 | 470, 770 |
| 11 | Primary button | `.tb-btn.primary` | 38×38 | 1311, 13 |
| 12 | Outline button | `.tb-btn.outline` | 82×32 | 1190, 581 |
| 13 | USelect dropdown | `.u-sel` | 190×36 | 649, 386 |
| 14 | Messenger trigger (FAB) | `.ms-trigger` | 54×54 | 1360, 1402 |


### s20-access-approvals · Access: delete approvals

![s20-access-approvals annotated](markup/s20-access-approvals-annotated.png)

| # | Component | Selector | Size | Position (x, y) |
|---|---|---|---|---|
| 1 | Sidebar navigation | `.app-side` | 104×903 | 0, 0 |
| 2 | Topbar | `.topbar` | 1336×65 | 104, 0 |
| 3 | Page header | `.page-head` | 1268×97 | 138, 95 |
| 4 | Tabs | `[role=tablist]` | 1020×48 | 385, 437 |
| 5 | Settings section nav | `.set-nav` | 224×478 | 138, 213 |
| 6 | Settings card | `.set-body .card` | 1022×273 | 384, 213 |
| 7 | Access card | `.sh-card` | 1022×169 | 384, 502 |
| 8 | Card | `.card` | 1022×103 | 384, 687 |
| 9 | Primary button | `.tb-btn.primary` | 38×38 | 1311, 13 |
| 10 | Outline button | `.tb-btn.outline` | 102×32 | 1124, 590 |
| 11 | USelect dropdown | `.u-sel` | 190×36 | 649, 386 |
| 12 | Messenger trigger (FAB) | `.ms-trigger` | 54×54 | 1360, 823 |


### s21-access-log · Access: activity log

![s21-access-log annotated](markup/s21-access-log-annotated.png)

| # | Component | Selector | Size | Position (x, y) |
|---|---|---|---|---|
| 1 | Sidebar navigation | `.app-side` | 104×1085 | 0, 0 |
| 2 | Topbar | `.topbar` | 1336×65 | 104, 0 |
| 3 | Page header | `.page-head` | 1268×97 | 138, 95 |
| 4 | Tabs | `[role=tablist]` | 1020×48 | 385, 437 |
| 5 | Filter bar | `.filter-bar` | 1020×48 | 385, 560 |
| 6 | Settings section nav | `.set-nav` | 224×478 | 138, 213 |
| 7 | Settings card | `.set-body .card` | 1022×273 | 384, 213 |
| 8 | Access card | `.sh-card` | 1022×476 | 384, 502 |
| 9 | Primary button | `.tb-btn.primary` | 38×38 | 1311, 13 |
| 10 | USelect dropdown | `.u-sel` | 190×36 | 649, 386 |
| 11 | Messenger trigger (FAB) | `.ms-trigger` | 54×54 | 1360, 1005 |


### s22-access-backup · Access: backup

![s22-access-backup annotated](markup/s22-access-backup-annotated.png)

| # | Component | Selector | Size | Position (x, y) |
|---|---|---|---|---|
| 1 | Sidebar navigation | `.app-side` | 104×1139 | 0, 0 |
| 2 | Topbar | `.topbar` | 1336×65 | 104, 0 |
| 3 | Page header | `.page-head` | 1268×97 | 138, 95 |
| 4 | Tabs | `[role=tablist]` | 1020×48 | 385, 437 |
| 5 | Settings section nav | `.set-nav` | 224×478 | 138, 213 |
| 6 | Settings card | `.set-body .card` | 1022×273 | 384, 213 |
| 7 | Access card | `.sh-card` | 1022×213 | 384, 502 |
| 8 | Card | `.card` | 1022×301 | 384, 731 |
| 9 | Primary button | `.tb-btn.primary` | 38×38 | 1311, 13 |
| 10 | Outline button | `.tb-btn.outline` | 221×38 | 953, 653 |
| 11 | USelect dropdown | `.u-sel` | 190×36 | 649, 386 |
| 12 | Messenger trigger (FAB) | `.ms-trigger` | 54×54 | 1360, 1059 |


### s23-settings-spaces · Settings: workspaces

![s23-settings-spaces annotated](markup/s23-settings-spaces-annotated.png)

| # | Component | Selector | Size | Position (x, y) |
|---|---|---|---|---|
| 1 | Sidebar navigation | `.app-side` | 104×903 | 0, 0 |
| 2 | Topbar | `.topbar` | 1336×65 | 104, 0 |
| 3 | Page header | `.page-head` | 1268×76 | 138, 95 |
| 4 | Settings section nav | `.set-nav` | 224×478 | 138, 193 |
| 5 | Settings card | `.set-body .card` | 1022×443 | 384, 193 |
| 6 | Status / priority pill | `.pill` | 84×24 | 1077, 304 |
| 7 | Primary button | `.tb-btn.primary` | 38×38 | 1311, 13 |
| 8 | Outline button | `.tb-btn.outline` | 147×38 | 1236, 575 |
| 9 | Messenger trigger (FAB) | `.ms-trigger` | 54×54 | 1360, 823 |


### s24-settings-ai · Settings: AI Gateway

![s24-settings-ai annotated](markup/s24-settings-ai-annotated.png)

| # | Component | Selector | Size | Position (x, y) |
|---|---|---|---|---|
| 1 | Sidebar navigation | `.app-side` | 104×2051 | 0, 0 |
| 2 | Topbar | `.topbar` | 1336×65 | 104, 0 |
| 3 | Page header | `.page-head` | 1268×76 | 138, 95 |
| 4 | Settings section nav | `.set-nav` | 224×478 | 138, 193 |
| 5 | Settings card | `.set-body .card` | 1022×316 | 384, 193 |
| 6 | Card | `.card` | 1022×468 | 384, 527 |
| 7 | Status / priority pill | `.pill` | 130×24 | 1201, 1099 |
| 8 | Primary button | `.tb-btn.primary` | 38×38 | 1311, 13 |
| 9 | USelect dropdown | `.u-sel` | 197×36 | 1186, 350 |
| 10 | Messenger trigger (FAB) | `.ms-trigger` | 54×54 | 1360, 1972 |


### s25-settings-kb · Settings: AI knowledge

![s25-settings-kb annotated](markup/s25-settings-kb-annotated.png)

| # | Component | Selector | Size | Position (x, y) |
|---|---|---|---|---|
| 1 | Sidebar navigation | `.app-side` | 104×1084 | 0, 0 |
| 2 | Topbar | `.topbar` | 1336×65 | 104, 0 |
| 3 | Page header | `.page-head` | 1268×76 | 138, 95 |
| 4 | Settings section nav | `.set-nav` | 224×478 | 138, 193 |
| 5 | Settings card | `.set-body .card` | 1022×785 | 384, 193 |
| 6 | Primary button | `.tb-btn.primary` | 38×38 | 1311, 13 |
| 7 | Outline button | `.tb-btn.outline` | 169×32 | 1216, 931 |
| 8 | Messenger trigger (FAB) | `.ms-trigger` | 54×54 | 1360, 1004 |


### s26-org-structure · Org knowledge: structure

![s26-org-structure annotated](markup/s26-org-structure-annotated.png)

| # | Component | Selector | Size | Position (x, y) |
|---|---|---|---|---|
| 1 | Sidebar navigation | `.app-side` | 104×1706 | 0, 0 |
| 2 | Topbar | `.topbar` | 1336×65 | 104, 0 |
| 3 | Page header | `.page-head` | 1268×76 | 138, 95 |
| 4 | Tabs | `[role=tablist]` | 1020×90 | 385, 343 |
| 5 | Settings section nav | `.set-nav` | 224×478 | 138, 193 |
| 6 | Settings card | `.set-body .card` | 1022×242 | 384, 193 |
| 7 | Org structure row | `.ost-row` | 1020×62 | 385, 828 |
| 8 | Card | `.card` | 1022×114 | 384, 450 |
| 9 | Avatar stack | `.stack-avatars` | 72×24 | 1042, 846 |
| 10 | Primary button | `.tb-btn.primary` | 38×38 | 1311, 13 |
| 11 | Outline button | `.tb-btn.outline` | 142×38 | 1094, 466 |
| 12 | Messenger trigger (FAB) | `.ms-trigger` | 54×54 | 1360, 1627 |


### s27-org-units · Org knowledge: units

![s27-org-units annotated](markup/s27-org-units-annotated.png)

| # | Component | Selector | Size | Position (x, y) |
|---|---|---|---|---|
| 1 | Sidebar navigation | `.app-side` | 104×3563 | 0, 0 |
| 2 | Topbar | `.topbar` | 1336×65 | 104, 0 |
| 3 | Page header | `.page-head` | 1268×76 | 138, 95 |
| 4 | Tabs | `[role=tablist]` | 1020×90 | 385, 343 |
| 5 | Settings section nav | `.set-nav` | 224×478 | 138, 193 |
| 6 | Settings card | `.set-body .card` | 1022×242 | 384, 193 |
| 7 | Card | `.card` | 1022×114 | 384, 450 |
| 8 | Primary button | `.tb-btn.primary` | 38×38 | 1311, 13 |
| 9 | Outline button | `.tb-btn.outline` | 142×38 | 1094, 466 |
| 10 | Messenger trigger (FAB) | `.ms-trigger` | 54×54 | 1360, 3484 |


### s28-org-people · Org knowledge: people

![s28-org-people annotated](markup/s28-org-people-annotated.png)

| # | Component | Selector | Size | Position (x, y) |
|---|---|---|---|---|
| 1 | Sidebar navigation | `.app-side` | 104×4200 | 0, 0 |
| 2 | Topbar | `.topbar` | 1336×65 | 104, 0 |
| 3 | Page header | `.page-head` | 1268×76 | 138, 95 |
| 4 | Tabs | `[role=tablist]` | 1020×90 | 385, 343 |
| 5 | Settings section nav | `.set-nav` | 224×478 | 138, 193 |
| 6 | Settings card | `.set-body .card` | 1022×242 | 384, 193 |
| 7 | Card | `.card` | 1022×114 | 384, 450 |
| 8 | Primary button | `.tb-btn.primary` | 38×38 | 1311, 13 |
| 9 | Outline button | `.tb-btn.outline` | 142×38 | 1094, 466 |
| 10 | Messenger trigger (FAB) | `.ms-trigger` | 54×54 | 1360, 4120 |


### s29-org-strategy · Org knowledge: strategy

![s29-org-strategy annotated](markup/s29-org-strategy-annotated.png)

| # | Component | Selector | Size | Position (x, y) |
|---|---|---|---|---|
| 1 | Sidebar navigation | `.app-side` | 104×2842 | 0, 0 |
| 2 | Topbar | `.topbar` | 1336×65 | 104, 0 |
| 3 | Page header | `.page-head` | 1268×76 | 138, 95 |
| 4 | Tabs | `[role=tablist]` | 1020×90 | 385, 343 |
| 5 | Settings section nav | `.set-nav` | 224×478 | 138, 193 |
| 6 | Settings card | `.set-body .card` | 1022×242 | 384, 193 |
| 7 | Card | `.card` | 1022×114 | 384, 450 |
| 8 | Status / priority pill | `.pill` | 103×24 | 1083, 953 |
| 9 | Primary button | `.tb-btn.primary` | 38×38 | 1311, 13 |
| 10 | Outline button | `.tb-btn.outline` | 142×38 | 1094, 466 |
| 11 | Messenger trigger (FAB) | `.ms-trigger` | 54×54 | 1360, 2763 |


### s30-settings-users · Settings: users

![s30-settings-users annotated](markup/s30-settings-users-annotated.png)

| # | Component | Selector | Size | Position (x, y) |
|---|---|---|---|---|
| 1 | Sidebar navigation | `.app-side` | 104×1434 | 0, 0 |
| 2 | Topbar | `.topbar` | 1336×65 | 104, 0 |
| 3 | Page header | `.page-head` | 1268×76 | 138, 95 |
| 4 | Tabs | `[role=tablist]` | 480×42 | 384, 193 |
| 5 | Settings section nav | `.set-nav` | 224×478 | 138, 193 |
| 6 | Settings card | `.set-body .card` | 1022×1076 | 384, 253 |
| 7 | Status / priority pill | `.pill` | 59×24 | 801, 325 |
| 8 | Primary button | `.tb-btn.primary` | 38×38 | 1311, 13 |
| 9 | Outline button | `.tb-btn.outline` | 151×38 | 737, 396 |
| 10 | USelect dropdown | `.u-sel` | 164×36 | 1068, 556 |
| 11 | Messenger trigger (FAB) | `.ms-trigger` | 54×54 | 1360, 1355 |


### s31-settings-rbac · Settings: roles and access

![s31-settings-rbac annotated](markup/s31-settings-rbac-annotated.png)

| # | Component | Selector | Size | Position (x, y) |
|---|---|---|---|---|
| 1 | Sidebar navigation | `.app-side` | 104×1595 | 0, 0 |
| 2 | Topbar | `.topbar` | 1336×65 | 104, 0 |
| 3 | Page header | `.page-head` | 1268×76 | 138, 95 |
| 4 | Settings section nav | `.set-nav` | 224×478 | 138, 193 |
| 5 | Settings card | `.set-body .card` | 1022×866 | 384, 193 |
| 6 | Card | `.card` | 1022×413 | 384, 1077 |
| 7 | Status / priority pill | `.pill` | 56×24 | 963, 659 |
| 8 | Primary button | `.tb-btn.primary` | 38×38 | 1311, 13 |
| 9 | Outline button | `.tb-btn.outline` | 144×38 | 1239, 214 |
| 10 | Messenger trigger (FAB) | `.ms-trigger` | 54×54 | 1360, 1516 |


### s32-settings-notif · Settings: notifications

![s32-settings-notif annotated](markup/s32-settings-notif-annotated.png)

| # | Component | Selector | Size | Position (x, y) |
|---|---|---|---|---|
| 1 | Sidebar navigation | `.app-side` | 104×1170 | 0, 0 |
| 2 | Topbar | `.topbar` | 1336×65 | 104, 0 |
| 3 | Page header | `.page-head` | 1268×76 | 138, 95 |
| 4 | Settings section nav | `.set-nav` | 224×478 | 138, 193 |
| 5 | Settings card | `.set-body .card` | 1022×375 | 384, 193 |
| 6 | Card | `.card` | 1022×477 | 384, 586 |
| 7 | Status / priority pill | `.pill` | 84×24 | 1299, 660 |
| 8 | Primary button | `.tb-btn.primary` | 38×38 | 1311, 13 |
| 9 | USelect dropdown | `.u-sel` | 170×36 | 1214, 491 |
| 10 | Messenger trigger (FAB) | `.ms-trigger` | 54×54 | 1360, 1090 |


### s33-settings-security · Settings: security

![s33-settings-security annotated](markup/s33-settings-security-annotated.png)

| # | Component | Selector | Size | Position (x, y) |
|---|---|---|---|---|
| 1 | Sidebar navigation | `.app-side` | 104×1225 | 0, 0 |
| 2 | Topbar | `.topbar` | 1336×65 | 104, 0 |
| 3 | Page header | `.page-head` | 1268×76 | 138, 95 |
| 4 | Settings section nav | `.set-nav` | 224×478 | 138, 193 |
| 5 | Settings card | `.set-body .card` | 1022×303 | 384, 193 |
| 6 | Card | `.card` | 1022×303 | 384, 513 |
| 7 | Primary button | `.tb-btn.primary` | 38×38 | 1311, 13 |
| 8 | Outline button | `.tb-btn.outline` | 152×38 | 1231, 1058 |
| 9 | USelect dropdown | `.u-sel` | 97×36 | 1286, 914 |
| 10 | Messenger trigger (FAB) | `.ms-trigger` | 54×54 | 1360, 1145 |


### s34-settings-idp · Settings: integration (IdP)

![s34-settings-idp annotated](markup/s34-settings-idp-annotated.png)

| # | Component | Selector | Size | Position (x, y) |
|---|---|---|---|---|
| 1 | Sidebar navigation | `.app-side` | 104×941 | 0, 0 |
| 2 | Topbar | `.topbar` | 1336×65 | 104, 0 |
| 3 | Page header | `.page-head` | 1268×76 | 138, 95 |
| 4 | Settings section nav | `.set-nav` | 224×478 | 138, 193 |
| 5 | Settings card | `.set-body .card` | 1022×321 | 384, 193 |
| 6 | Card | `.card` | 1022×303 | 384, 532 |
| 7 | Primary button | `.tb-btn.primary` | 38×38 | 1311, 13 |
| 8 | USelect dropdown | `.u-sel` | 102×36 | 1281, 273 |
| 9 | Messenger trigger (FAB) | `.ms-trigger` | 54×54 | 1360, 861 |


### s35-settings-audit · Settings: system log

![s35-settings-audit annotated](markup/s35-settings-audit-annotated.png)

| # | Component | Selector | Size | Position (x, y) |
|---|---|---|---|---|
| 1 | Sidebar navigation | `.app-side` | 104×2206 | 0, 0 |
| 2 | Topbar | `.topbar` | 1336×65 | 104, 0 |
| 3 | Page header | `.page-head` | 1268×76 | 138, 95 |
| 4 | Tabs | `[role=tablist]` | 543×42 | 384, 193 |
| 5 | Settings section nav | `.set-nav` | 224×478 | 138, 193 |
| 6 | Settings card | `.set-body .card` | 1022×1848 | 384, 253 |
| 7 | Status / priority pill | `.pill` | 67×24 | 569, 518 |
| 8 | Primary button | `.tb-btn.primary` | 38×38 | 1311, 13 |
| 9 | Outline button | `.tb-btn.outline` | 76×38 | 1221, 401 |
| 10 | USelect dropdown | `.u-sel` | 162×36 | 789, 356 |
| 11 | Messenger trigger (FAB) | `.ms-trigger` | 54×54 | 1360, 2127 |


### s36-onboarding · Onboarding tour

![s36-onboarding annotated](markup/s36-onboarding-annotated.png)

| # | Component | Selector | Size | Position (x, y) |
|---|---|---|---|---|
| 1 | Onboarding tour layer | `.ob-root` | 1440×900 | 0, 0 |


### s37-create-task · Create task modal

![s37-create-task annotated](markup/s37-create-task-annotated.png)

| # | Component | Selector | Size | Position (x, y) |
|---|---|---|---|---|
| 1 | Modal / drawer | `.modal.nt-drawer` | 720×900 | 720, 0 |
| 2 | Primary button | `.tb-btn.primary` | 164×38 | 1254, 848 |
| 3 | Outline button | `.tb-btn.outline` | 92×38 | 742, 848 |
| 4 | USelect dropdown | `.u-sel` | 310×40 | 763, 408 |
| 5 | Modal header | `.modal-h` | 720×80 | 720, 0 |
| 6 | Modal body | `.modal-b` | 720×754 | 720, 80 |
| 7 | Modal footer | `.modal-f` | 720×67 | 720, 833 |
| 8 | Form field group | `.field-group` | 634×62 | 763, 188 |


### s38-messenger-panel · Messenger side panel

![s38-messenger-panel annotated](markup/s38-messenger-panel-annotated.png)

| # | Component | Selector | Size | Position (x, y) |
|---|---|---|---|---|
| 1 | Messenger panel | `.ms-panel` | 380×640 | 1036, 236 |
| 2 | Tabs | `[role=tablist]` | 366×34 | 1043, 343 |
| 3 | Conversation search | `.ms-search` | 350×38 | 1051, 297 |


### s39-dashboard-empty · Dashboard, empty dataset

![s39-dashboard-empty annotated](markup/s39-dashboard-empty-annotated.png)

| # | Component | Selector | Size | Position (x, y) |
|---|---|---|---|---|
| 1 | Sidebar navigation | `.app-side` | 104×2734 | 0, 0 |
| 2 | Topbar | `.topbar` | 1336×65 | 104, 0 |
| 3 | Page header | `.page-head` | 1268×76 | 138, 95 |
| 4 | Stat card | `.stat-card` | 305×152 | 138, 596 |
| 5 | State box (UtStateBox) | `.st-state` | 560×302 | 492, 193 |
| 6 | State actions | `.st-acts` | 157×38 | 694, 412 |
| 7 | Card | `.card` | 1268×337 | 138, 940 |
| 8 | Activity feed item | `.feed-item` | 579×42 | 161, 2445 |
| 9 | Analytics tile | `.an-tile` | 305×152 | 459, 596 |
| 10 | Avatar stack | `.stack-avatars` | 40×24 | 1236, 140 |
| 11 | Primary button | `.tb-btn.primary` | 38×38 | 1311, 13 |
| 12 | Outline button | `.tb-btn.outline` | 110×38 | 1296, 133 |
| 13 | Messenger trigger (FAB) | `.ms-trigger` | 54×54 | 1360, 2655 |


### s40-tasks-empty · Tasks, empty dataset

![s40-tasks-empty annotated](markup/s40-tasks-empty-annotated.png)

| # | Component | Selector | Size | Position (x, y) |
|---|---|---|---|---|
| 1 | Sidebar navigation | `.app-side` | 104×903 | 0, 0 |
| 2 | Topbar | `.topbar` | 1336×65 | 104, 0 |
| 3 | Page header | `.page-head` | 1268×76 | 138, 95 |
| 4 | Status summary panels | `.st-panels` | 1268×90 | 138, 193 |
| 5 | Tabs | `[role=tablist]` | 271×42 | 1135, 129 |
| 6 | Filter bar | `.filter-bar` | 1268×84 | 138, 299 |
| 7 | State box (UtStateBox) | `.st-state` | 560×302 | 492, 399 |
| 8 | State actions | `.st-acts` | 157×38 | 694, 619 |
| 9 | Primary button | `.tb-btn.primary` | 38×38 | 1311, 13 |
| 10 | Messenger trigger (FAB) | `.ms-trigger` | 54×54 | 1360, 823 |


### s41-load-error · Data load error

![s41-load-error annotated](markup/s41-load-error-annotated.png)

| # | Component | Selector | Size | Position (x, y) |
|---|---|---|---|---|
| 1 | Sidebar navigation | `.app-side` | 104×903 | 0, 0 |
| 2 | Topbar | `.topbar` | 1336×65 | 104, 0 |
| 3 | State box (UtStateBox) | `.st-state` | 560×338 | 492, 167 |
| 4 | State actions | `.st-acts` | 437×38 | 554, 422 |
| 5 | Primary button | `.tb-btn.primary` | 38×38 | 1311, 13 |
| 6 | Outline button | `.tb-btn.outline` | 278×38 | 712, 422 |
| 7 | Messenger trigger (FAB) | `.ms-trigger` | 54×54 | 1360, 823 |


### s42-task-missing · Task not found

![s42-task-missing annotated](markup/s42-task-missing-annotated.png)

| # | Component | Selector | Size | Position (x, y) |
|---|---|---|---|---|
| 1 | Sidebar navigation | `.app-side` | 104×903 | 0, 0 |
| 2 | Topbar | `.topbar` | 1336×65 | 104, 0 |
| 3 | State box (UtStateBox) | `.st-state` | 560×338 | 492, 167 |
| 4 | State actions | `.st-acts` | 295×38 | 625, 422 |
| 5 | Primary button | `.tb-btn.primary` | 38×38 | 1311, 13 |
| 6 | Outline button | `.tb-btn.outline` | 127×38 | 792, 422 |
| 7 | Messenger trigger (FAB) | `.ms-trigger` | 54×54 | 1360, 823 |


### s43-mobile-nav · Mobile navigation drawer open

![s43-mobile-nav annotated](markup/s43-mobile-nav-annotated.png)

| # | Component | Selector | Size | Position (x, y) |
|---|---|---|---|---|
| 1 | Sidebar drawer (mobile) | `.app-side.open` | 286×844 | 0, 0 |


## Component redlines

### Primary button

Screen `s02-tasks-list`, selector `.tb-btn.primary`, element `<button class="tb-btn icon primary">`.

![Primary button redline](redlines/primary-button.png)

| Property | Computed value | Token |
|---|---|---|
| size | `38 × 38` |  |
| padding | `9px 9px 9px 9px` |  |
| gap | `7px` |  |
| border | `1px solid rgba(0, 0, 0, 0)` |  |
| border-radius | `999px` | `--radius-pill` |
| background | `rgb(14, 42, 94)` | `--primary` |
| color | `rgb(255, 255, 255)` | `--panel \| --on-primary \| --side-ink` |
| font | `13px / normal, weight 600` |  |
| transition | `1e-05s cubic-bezier(0.32, 0.72, 0, 1), cubic-bezier(0.4, 0, 0.2, 1)` |  |


### Outline button

Screen `s02-tasks-list`, selector `.tb-btn.outline`, element `<button class="tb-btn outline">`.

![Outline button redline](redlines/outline-button.png)

| Property | Computed value | Token |
|---|---|---|
| size | `92 × 38` |  |
| padding | `9px 14px 9px 14px` |  |
| gap | `7px` |  |
| border | `1px solid rgb(213, 217, 226)` | `--line` |
| border-radius | `999px` | `--radius-pill` |
| background | `rgb(255, 255, 255)` | `--panel \| --on-primary \| --side-ink` |
| color | `rgb(56, 67, 90)` | `--ink-2` |
| font | `13px / normal, weight 400` |  |
| transition | `1e-05s cubic-bezier(0.32, 0.72, 0, 1), cubic-bezier(0.4, 0, 0.2, 1)` |  |


### Tabs

Screen `s02-tasks-list`, selector `[role=tablist]`, element `<div class="tabs">`.

![Tabs redline](redlines/tabs.png)

| Property | Computed value | Token |
|---|---|---|
| size | `271 × 42` |  |
| padding | `4px 4px 4px 4px` |  |
| gap | `3px` |  |
| border | `1px solid rgb(213, 217, 226)` | `--line` |
| border-radius | `999px` | `--radius-pill` |
| background | `rgb(255, 255, 255)` | `--panel \| --on-primary \| --side-ink` |
| color | `rgb(17, 26, 46)` | `--ink` |
| font | `14px / 21px, weight 400` |  |
| text inside | `button.tab: 13px / normal, weight 600, rgb(255, 255, 255)` | `--panel \| --on-primary \| --side-ink` |
| shadow | `rgba(17, 26, 46, 0.05) 0px 1px 2px 0px` |  |
| transition | `1e-05s ease` |  |


### Tab (selected)

Screen `s02-tasks-list`, selector `[role=tab][aria-selected=true]`, element `<button class="tab">`.

![Tab (selected) redline](redlines/tab-selected.png)

| Property | Computed value | Token |
|---|---|---|
| size | `72 × 32` |  |
| padding | `0px 14px 0px 14px` |  |
| gap | `7px` |  |
| border | `0px none rgb(255, 255, 255)` | `--panel \| --on-primary \| --side-ink` |
| border-radius | `999px` | `--radius-pill` |
| background | `rgb(14, 42, 94)` | `--primary` |
| color | `rgb(255, 255, 255)` | `--panel \| --on-primary \| --side-ink` |
| font | `13px / normal, weight 600` |  |
| transition | `1e-05s ease, ease` |  |


### List group header

Screen `s02-tasks-list`, selector `.cu-group-h`, element `<button class="cu-group-h">`.

![List group header redline](redlines/list-group-header.png)

| Property | Computed value | Token |
|---|---|---|
| size | `1238 × 38` |  |
| padding | `0px 4px 9px 4px` |  |
| gap | `10px` |  |
| border | `0px none rgb(17, 26, 46)` | `--ink` |
| background | `rgba(0, 0, 0, 0)` |  |
| color | `rgb(17, 26, 46)` | `--ink` |
| font | `16.38px / normal, weight 400` |  |
| text inside | `span.cu-glabel: 13.5px / normal, weight 700, rgb(17, 26, 46)` | `--ink` |
| transition | `1e-05s ease` |  |


### Task row (list)

Screen `s02-tasks-list`, selector `.cu-row`, element `<div class="cu-row">`.

![Task row (list) redline](redlines/task-row-list.png)

| Property | Computed value | Token |
|---|---|---|
| size | `1238 × 72` |  |
| padding | `11px 14px 11px 17px` |  |
| gap | `0px 13px` |  |
| border | `1px solid rgb(213, 217, 226)` | `--line` |
| border-radius | `13px` |  |
| background | `rgb(255, 255, 255)` | `--panel \| --on-primary \| --side-ink` |
| color | `rgb(17, 26, 46)` | `--ink` |
| font | `14px / 21px, weight 400` |  |
| text inside | `span: 12px / 14.4px, weight 400, rgb(94, 104, 121)` | `--muted` |
| transition | `1e-05s ease` |  |


### Page header

Screen `s02-tasks-list`, selector `.page-head`, element `<div class="page-head">`.

![Page header redline](redlines/page-header.png)

| Property | Computed value | Token |
|---|---|---|
| size | `1268 × 76` |  |
| gap | `20px` |  |
| border | `0px none rgb(17, 26, 46)` | `--ink` |
| background | `rgba(0, 0, 0, 0)` |  |
| color | `rgb(17, 26, 46)` | `--ink` |
| font | `14px / 21px, weight 400` |  |
| text inside | `h1: 34px / 35.7px, weight 800, rgb(17, 26, 46)` | `--ink` |
| transition | `1e-05s ease` |  |


### Avatar stack

Screen `s02-tasks-list`, selector `.stack-avatars`, element `<span class="stack-avatars">`.

![Avatar stack redline](redlines/avatar-stack.png)

| Property | Computed value | Token |
|---|---|---|
| size | `40 × 24` |  |
| border | `0px none rgb(56, 67, 90)` | `--ink-2` |
| background | `rgba(0, 0, 0, 0)` |  |
| color | `rgb(56, 67, 90)` | `--ink-2` |
| font | `12px / 18px, weight 400` |  |
| text inside | `span.avatar: 10px / 15px, weight 700, rgb(255, 255, 255)` | `--panel \| --on-primary \| --side-ink` |
| transition | `1e-05s ease` |  |


### Icon button

Screen `s01-dashboard`, selector `.tb-btn.icon`, element `<button class="tb-btn icon">`.

![Icon button redline](redlines/icon-button.png)

| Property | Computed value | Token |
|---|---|---|
| size | `38 × 38` |  |
| padding | `9px 9px 9px 9px` |  |
| gap | `7px` |  |
| border | `1px solid rgba(0, 0, 0, 0)` |  |
| border-radius | `999px` | `--radius-pill` |
| background | `rgba(0, 0, 0, 0)` |  |
| color | `rgb(94, 104, 121)` | `--muted` |
| font | `13px / normal, weight 400` |  |
| text inside | `span.nt-badge: 10px / 16px, weight 600, rgb(255, 255, 255)` | `--panel \| --on-primary \| --side-ink` |
| transition | `1e-05s cubic-bezier(0.32, 0.72, 0, 1), cubic-bezier(0.4, 0, 0.2, 1)` |  |


### Stat card

Screen `s01-dashboard`, selector `.stat-card`, element `<div class="stat-card an-tile">`.

![Stat card redline](redlines/stat-card.png)

| Property | Computed value | Token |
|---|---|---|
| size | `305 × 152` |  |
| padding | `20px 22px 20px 22px` |  |
| gap | `12px` |  |
| border | `1px solid rgb(213, 217, 226)` | `--line` |
| border-radius | `16px` | `--radius` |
| background | `rgb(255, 255, 255)` | `--panel \| --on-primary \| --side-ink` |
| color | `rgb(17, 26, 46)` | `--ink` |
| font | `14px / 21px, weight 400` |  |
| text inside | `span.lbl: 12.5px / 18.75px, weight 600, rgb(94, 104, 121)` | `--muted` |
| shadow | `rgba(17, 26, 46, 0.05) 0px 1px 2px 0px, rgba(17, 26, 46, 0.18) 0px 8px 20px -14px` |  |
| transition | `1e-05s cubic-bezier(0.32, 0.72, 0, 1), cubic-bezier(0.4, 0, 0.2, 1)` |  |


### Card

Screen `s01-dashboard`, selector `.card`, element `<div class="card">`.

![Card redline](redlines/card.png)

| Property | Computed value | Token |
|---|---|---|
| size | `1268 × 336` |  |
| border | `1px solid rgb(213, 217, 226)` | `--line` |
| border-radius | `16px` | `--radius` |
| background | `rgb(255, 255, 255)` | `--panel \| --on-primary \| --side-ink` |
| color | `rgb(17, 26, 46)` | `--ink` |
| font | `14px / 21px, weight 400` |  |
| text inside | `h3: 16px / 24px, weight 700, rgb(17, 26, 46)` | `--ink` |
| shadow | `rgba(17, 26, 46, 0.05) 0px 1px 2px 0px, rgba(17, 26, 46, 0.18) 0px 8px 20px -14px` |  |
| transition | `1e-05s ease` |  |


### Sidebar navigation

Screen `s01-dashboard`, selector `.app-side`, element `<aside class="app-side">`.

![Sidebar navigation redline](redlines/sidebar-navigation.png)

| Property | Computed value | Token |
|---|---|---|
| size | `104 × 900` |  |
| border | `0px none rgb(17, 26, 46)` | `--ink` |
| background | `rgba(0, 0, 0, 0) + linear-gradient(185deg, rgb(14, 36, 80), rgb(11, 28, 63) 62%)` |  |
| color | `rgb(17, 26, 46)` | `--ink` |
| font | `14px / 21px, weight 400` |  |
| text inside | `span.rl: 12px / normal, weight 600, rgba(255, 255, 255, 0.78)` |  |
| shadow | `rgba(255, 255, 255, 0.1) -1px 0px 0px 0px inset` |  |
| transition | `1e-05s ease` |  |


### Sidebar nav item (current)

Screen `s01-dashboard`, selector `.app-side [aria-current=page]`, element `<button class="rail-item">`.

![Sidebar nav item (current) redline](redlines/sidebar-nav-item-current.png)

| Property | Computed value | Token |
|---|---|---|
| size | `84 × 67` |  |
| padding | `11px 4px 11px 4px` |  |
| gap | `6px` |  |
| border | `1px solid rgba(0, 0, 0, 0)` |  |
| border-radius | `13px` |  |
| background | `rgb(242, 174, 31)` | `--accent` |
| color | `rgb(255, 255, 255)` | `--panel \| --on-primary \| --side-ink` |
| font | `12px / 14.4px, weight 700` |  |
| text inside | `span.lb: 12px / 14.4px, weight 700, rgb(255, 255, 255)` | `--panel \| --on-primary \| --side-ink` |
| transition | `1e-05s ease` |  |


### Topbar

Screen `s01-dashboard`, selector `.topbar`, element `<header class="topbar">`.

![Topbar redline](redlines/topbar.png)

| Property | Computed value | Token |
|---|---|---|
| size | `1336 × 64` |  |
| padding | `12px 32px 12px 32px` |  |
| gap | `10px` |  |
| border | `0px none rgb(17, 26, 46)` | `--ink` |
| background | `rgb(237, 239, 244)` | `--bg` |
| color | `rgb(17, 26, 46)` | `--ink` |
| font | `14px / 21px, weight 400` |  |
| text inside | `span.crumb-root: 12px / 12px, weight 700, rgb(89, 98, 111)` | `--muted-2` |
| transition | `1e-05s ease` |  |


### Messenger trigger (FAB)

Screen `s01-dashboard`, selector `.ms-trigger`, element `<button class="ai-trigger ms-trigger">`.

![Messenger trigger (FAB) redline](redlines/messenger-trigger-fab.png)

| Property | Computed value | Token |
|---|---|---|
| size | `54 × 54` |  |
| padding | `1px 6px 1px 6px` |  |
| border | `0px none rgb(38, 21, 0)` | `--on-accent` |
| border-radius | `50%` |  |
| background | `rgb(242, 174, 31)` | `--accent` |
| color | `rgb(38, 21, 0)` | `--on-accent` |
| font | `14px / normal, weight 400` |  |
| text inside | `span.bd: 12px / normal, weight 700, rgb(255, 255, 255)` | `--panel \| --on-primary \| --side-ink` |
| shadow | `rgba(17, 26, 46, 0.32) 0px 20px 48px -20px, rgba(17, 26, 46, 0.08) 0px 2px 8px 0px` |  |
| transition | `1e-05s ease` |  |


### USelect dropdown

Screen `s37-create-task`, selector `.u-sel`, element `<button class="u-sel">`.

![USelect dropdown redline](redlines/uselect-dropdown.png)

| Property | Computed value | Token |
|---|---|---|
| size | `310 × 40` |  |
| padding | `10px 30px 10px 12px` |  |
| border | `1px solid rgb(213, 217, 226)` | `--line` |
| border-radius | `10px` | `--radius-sm` |
| background | `rgb(255, 255, 255) + url("data:image/svg+xml;utf8,%3Csvg xmlns='http://www.w3.org/2000/svg' width='12` | `--panel \| --on-primary \| --side-ink` |
| color | `rgb(17, 26, 46)` | `--ink` |
| font | `13.5px / 17.55px, weight 400` |  |
| text inside | `span.u-sel-v: 13.5px / 17.55px, weight 400, rgb(17, 26, 46)` | `--ink` |
| transition | `1e-05s ease` |  |


### Textarea

Screen `s37-create-task`, selector `.modal textarea`, element `<textarea class="">`.

![Textarea redline](redlines/textarea.png)

| Property | Computed value | Token |
|---|---|---|
| size | `634 × 82` |  |
| padding | `9px 11px 9px 11px` |  |
| border | `1px solid rgb(213, 217, 226)` | `--line` |
| border-radius | `10px` | `--radius-sm` |
| background | `rgb(255, 255, 255)` | `--panel \| --on-primary \| --side-ink` |
| color | `rgb(17, 26, 46)` | `--ink` |
| font | `12.5px / normal, weight 400` |  |
| transition | `1e-05s ease` |  |


### Modal

Screen `s37-create-task`, selector `.modal-overlay.show .modal`, element `<div class="modal nt-drawer">`.

![Modal redline](redlines/modal.png)

| Property | Computed value | Token |
|---|---|---|
| size | `720 × 900` |  |
| border | `0px none rgb(17, 26, 46)` | `--ink` |
| background | `rgb(255, 255, 255)` | `--panel \| --on-primary \| --side-ink` |
| color | `rgb(17, 26, 46)` | `--ink` |
| font | `14px / 21px, weight 400` |  |
| text inside | `h2: 17px / 25.5px, weight 700, rgb(17, 26, 46)` | `--ink` |
| shadow | `rgba(17, 26, 46, 0.32) 0px 20px 48px -20px, rgba(17, 26, 46, 0.08) 0px 2px 8px 0px` |  |
| transition | `1e-05s cubic-bezier(0.32, 0.72, 0, 1)` |  |


### Modal header

Screen `s37-create-task`, selector `.modal-h`, element `<div class="modal-h">`.

![Modal header redline](redlines/modal-header.png)

| Property | Computed value | Token |
|---|---|---|
| size | `720 × 76` |  |
| padding | `16px 22px 16px 22px` |  |
| gap | `12px` |  |
| border | `0px none rgb(17, 26, 46)` | `--ink` |
| background | `rgba(0, 0, 0, 0)` |  |
| color | `rgb(17, 26, 46)` | `--ink` |
| font | `14px / 21px, weight 400` |  |
| text inside | `h2: 17px / 25.5px, weight 700, rgb(17, 26, 46)` | `--ink` |
| transition | `1e-05s ease` |  |


### Modal footer

Screen `s37-create-task`, selector `.modal-f`, element `<div class="modal-f">`.

![Modal footer redline](redlines/modal-footer.png)

| Property | Computed value | Token |
|---|---|---|
| size | `720 × 67` |  |
| padding | `14px 22px 14px 22px` |  |
| gap | `10px` |  |
| border | `1px solid rgb(232, 234, 240)` | `--line-2` |
| background | `rgb(255, 255, 255)` | `--panel \| --on-primary \| --side-ink` |
| color | `rgb(17, 26, 46)` | `--ink` |
| font | `14px / 21px, weight 400` |  |
| text inside | `button.tb-btn: 13px / normal, weight 400, rgb(56, 67, 90)` | `--ink-2` |
| transition | `1e-05s ease` |  |


### Status / priority pill

Screen `s03-tasks-kanban`, selector `.pill`, element `<span class="pill gray">`.

![Status / priority pill redline](redlines/status-priority-pill.png)

| Property | Computed value | Token |
|---|---|---|
| size | `64 × 24` |  |
| padding | `0px 10px 0px 10px` |  |
| gap | `6px` |  |
| border | `0px none rgb(94, 104, 121)` | `--muted` |
| border-radius | `999px` | `--radius-pill` |
| background | `rgb(243, 245, 248)` | `--panel-2` |
| color | `rgb(94, 104, 121)` | `--muted` |
| font | `12px / 12px, weight 600, letter-spacing 0.12px` |  |
| transition | `1e-05s ease` |  |


### Kanban column

Screen `s03-tasks-kanban`, selector `.kan-col`, element `<section class="kan-col">`.

![Kanban column redline](redlines/kanban-column.png)

| Property | Computed value | Token |
|---|---|---|
| size | `212 × 670` |  |
| padding | `12px 12px 12px 12px` |  |
| gap | `10px` |  |
| border | `3px solid rgb(14, 165, 233)` |  |
| border-radius | `16px` | `--radius` |
| background | `color(srgb 0.899059 0.941961 0.96902)` |  |
| color | `rgb(17, 26, 46)` | `--ink` |
| font | `14px / 21px, weight 400` |  |
| text inside | `span: 12px / 18px, weight 700, color(srgb 0.0584314 0.483529 0.693725)` |  |
| transition | `1e-05s cubic-bezier(0.22, 1, 0.36, 1), cubic-bezier(0.32, 0.72, 0, ` |  |


### Kanban card

Screen `s03-tasks-kanban`, selector `.kan-card`, element `<button class="kan-card">`.

![Kanban card redline](redlines/kanban-card.png)

| Property | Computed value | Token |
|---|---|---|
| size | `186 × 192` |  |
| padding | `12px 12px 12px 12px` |  |
| gap | `9px` |  |
| border | `1px solid rgb(213, 217, 226)` | `--line` |
| border-radius | `12px` |  |
| background | `rgb(255, 255, 255)` | `--panel \| --on-primary \| --side-ink` |
| color | `rgb(17, 26, 46)` | `--ink` |
| font | `12px / normal, weight 400` |  |
| text inside | `span.kid: 12px / normal, weight 400, rgb(89, 98, 111)` | `--muted-2` |
| shadow | `rgba(17, 26, 46, 0.05) 0px 1px 2px 0px` |  |
| transition | `1e-05s cubic-bezier(0.32, 0.72, 0, 1), ease, ease, ease` |  |


### Gantt row

Screen `s04-tasks-gantt`, selector `.gantt-row:not(.head)`, element `<div class="gantt-row">`.

![Gantt row redline](redlines/gantt-row.png)

| Property | Computed value | Token |
|---|---|---|
| size | `1266 × 70` |  |
| border | `0px none rgb(17, 26, 46)` | `--ink` |
| background | `rgba(0, 0, 0, 0)` |  |
| color | `rgb(17, 26, 46)` | `--ink` |
| font | `14px / 21px, weight 400` |  |
| text inside | `span.id: 12px / 18px, weight 400, rgb(89, 98, 111)` | `--muted-2` |
| transition | `1e-05s ease` |  |


### Gantt bar

Screen `s04-tasks-gantt`, selector `.gbar`, element `<button class="gbar">`.

![Gantt bar redline](redlines/gantt-bar.png)

| Property | Computed value | Token |
|---|---|---|
| size | `746 × 26` |  |
| padding | `0px 8px 0px 8px` |  |
| border | `0px none rgb(255, 255, 255)` | `--panel \| --on-primary \| --side-ink` |
| border-radius | `7px` |  |
| background | `rgb(59, 111, 212)` |  |
| color | `rgb(255, 255, 255)` | `--panel \| --on-primary \| --side-ink` |
| font | `12px / normal, weight 600` |  |
| text inside | `span.lbltext: 12px / normal, weight 600, rgb(255, 255, 255)` | `--panel \| --on-primary \| --side-ink` |
| transition | `1e-05s ease, ease` |  |


### Calendar day cell

Screen `s10-calendar`, selector `.cal-cell`, element `<div class="cal-cell out">`.

![Calendar day cell redline](redlines/calendar-day-cell.png)

| Property | Computed value | Token |
|---|---|---|
| size | `181 × 108` |  |
| padding | `8px 8px 8px 8px` |  |
| gap | `5px` |  |
| border | `1px solid rgb(232, 234, 240)` | `--line-2` |
| background | `rgb(243, 245, 248)` | `--panel-2` |
| color | `rgb(17, 26, 46)` | `--ink` |
| font | `14px / 21px, weight 400` |  |
| text inside | `span.cal-d: 12px / 18px, weight 600, rgb(89, 98, 111)` | `--muted-2` |
| transition | `1e-05s ease` |  |


### Calendar event chip

Screen `s10-calendar`, selector `.cal-ev`, element `<button class="cal-ev">`.

![Calendar event chip redline](redlines/calendar-event-chip.png)

| Property | Computed value | Token |
|---|---|---|
| size | `165 × 25` |  |
| padding | `4px 7px 4px 7px` |  |
| gap | `6px` |  |
| border | `0px none rgb(17, 26, 46)` | `--ink` |
| border-radius | `7px` |  |
| background | `color(srgb 0.99451 0.946745 0.866039)` |  |
| color | `rgb(17, 26, 46)` | `--ink` |
| font | `12px / normal, weight 400` |  |
| text inside | `span: 12px / normal, weight 400, rgb(17, 26, 46)` | `--ink` |
| transition | `1e-05s ease` |  |


### Task detail field

Screen `s08-task-view`, selector `.td-field`, element `<div class="td-field">`.

![Task detail field redline](redlines/task-detail-field.png)

| Property | Computed value | Token |
|---|---|---|
| size | `460 × 114` |  |
| padding | `15px 20px 15px 20px` |  |
| gap | `6px` |  |
| border | `0px none rgb(17, 26, 46)` | `--ink` |
| background | `rgba(0, 0, 0, 0)` |  |
| color | `rgb(17, 26, 46)` | `--ink` |
| font | `14px / 21px, weight 400` |  |
| text inside | `span.k: 12px / 18px, weight 600, rgb(89, 98, 111)` | `--muted-2` |
| transition | `1e-05s ease` |  |


### EditDock

Screen `s09-task-edit`, selector `.ed-dock, .edit-dock`, element `<div class="ed-dock">`.

![EditDock redline](redlines/editdock.png)

| Property | Computed value | Token |
|---|---|---|
| size | `408 × 56` |  |
| padding | `8px 8px 8px 16px` |  |
| gap | `14px` |  |
| border | `1px solid rgb(213, 217, 226)` | `--line` |
| border-radius | `14px` |  |
| background | `rgb(255, 255, 255)` | `--panel \| --on-primary \| --side-ink` |
| color | `rgb(17, 26, 46)` | `--ink` |
| font | `14px / 21px, weight 400` |  |
| text inside | `span.ed-dock-st: 12.5px / 18.75px, weight 500, rgb(94, 104, 121)` | `--muted` |
| shadow | `rgba(17, 26, 46, 0.32) 0px 20px 48px -20px, rgba(17, 26, 46, 0.08) 0px 2px 8px 0px` |  |
| transition | `1e-05s ease` |  |


### State box (UtStateBox)

Screen `s40-tasks-empty`, selector `.st-state`, element `<div class="st-state">`.

![State box (UtStateBox) redline](redlines/state-box-utstatebox.png)

| Property | Computed value | Token |
|---|---|---|
| size | `560 × 302` |  |
| padding | `44px 24px 44px 24px` |  |
| gap | `10px` |  |
| border | `1px dashed rgb(213, 217, 226)` | `--line` |
| border-radius | `16px` | `--radius` |
| background | `rgb(255, 255, 255)` | `--panel \| --on-primary \| --side-ink` |
| color | `rgb(17, 26, 46)` | `--ink` |
| font | `14px / 21px, weight 400` |  |
| text inside | `b: 16px / 24px, weight 700, rgb(17, 26, 46)` | `--ink` |
| transition | `1e-05s ease` |  |


### Switch

Screen `s19-access-people`, selector `.sh-sw`, element `<label class="sh-sw">`.

![Switch redline](redlines/switch.png)

| Property | Computed value | Token |
|---|---|---|
| size | `310 × 89` |  |
| padding | `9px 11px 9px 11px` |  |
| gap | `10px` |  |
| border | `1px solid rgb(232, 234, 240)` | `--line-2` |
| border-radius | `10px` | `--radius-sm` |
| background | `rgb(243, 245, 248)` | `--panel-2` |
| color | `rgb(17, 26, 46)` | `--ink` |
| font | `14px / 21px, weight 400` |  |
| text inside | `b: 12.5px / 17.5px, weight 600, rgb(17, 26, 46)` | `--ink` |
| transition | `1e-05s ease` |  |


### Messenger panel

Screen `s38-messenger-panel`, selector `.ms-panel`, element `<div class="ms-panel">`.

![Messenger panel redline](redlines/messenger-panel.png)

| Property | Computed value | Token |
|---|---|---|
| size | `380 × 640` |  |
| border | `1px solid rgb(213, 217, 226)` | `--line` |
| border-radius | `18px` |  |
| background | `rgb(255, 255, 255)` | `--panel \| --on-primary \| --side-ink` |
| color | `rgb(17, 26, 46)` | `--ink` |
| font | `14px / 21px, weight 400` |  |
| text inside | `h3: 20px / 30px, weight 700, rgb(17, 26, 46)` | `--ink` |
| shadow | `rgba(17, 26, 46, 0.32) 0px 20px 48px -20px, rgba(17, 26, 46, 0.08) 0px 2px 8px 0px` |  |
| transition | `1e-05s ease` |  |


### Voice mode card

Screen `s17-voice`, selector `.vc-mode`, element `<button class="vc-mode">`.

![Voice mode card redline](redlines/voice-mode-card.png)

| Property | Computed value | Token |
|---|---|---|
| size | `166 × 108` |  |
| padding | `12px 12px 12px 12px` |  |
| gap | `6px` |  |
| border | `1px solid rgb(213, 217, 226)` | `--line` |
| border-radius | `14px` |  |
| background | `rgb(255, 255, 255)` | `--panel \| --on-primary \| --side-ink` |
| color | `rgb(17, 26, 46)` | `--ink` |
| font | `14px / normal, weight 400` |  |
| text inside | `span.vc-mark: 11.5px / normal, weight 800, rgb(247, 194, 79)` | `--accent-2` |
| transition | `1e-05s ease, ease, ease` |  |


Not measured (component not present in the default data on that screen): Text input, Form field label, Settings section nav, Notification item.
