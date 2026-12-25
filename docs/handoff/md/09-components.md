# Component inventory

This chapter lists every reusable UI component in the SEU UTMS Dashboard prototype: where it is defined, which CSS classes style it, its variants, states and props, and which screens use it. Paths are relative to the repo root. `file:line` points at the component's definition. Georgian strings are quoted exactly as they appear in the code, followed by an English gloss in parentheses.

The prototype is a design reference, not a codebase to port. Treat the components below as a spec for behaviour and visual states. Rebuild them in your own component system. See `13-prototype-vs-real.md` for what is simulated.

## How the prototype is built

**Entry point.** `index.html` redirects with a meta refresh to `UTMS Dashboard.html`. That page is the whole app.

**Load order (`UTMS Dashboard.html`).**

| Step | Lines | What loads |
|---|---|---|
| 1 | `UTMS Dashboard.html:5` | `ka-fallback.css` (Noto Georgian `@font-face`), loaded before everything else |
| 2 | `UTMS Dashboard.html:10-21` | 12 stylesheets, each with a manual `?v=N` cache-buster (see the CSS file map below) |
| 3 | `UTMS Dashboard.html:22` | Inline theme bootstrap. Reads `localStorage['utms.theme.v1']` (or `prefers-color-scheme`) and sets `data-theme` (`light`/`dark`) and `data-skin` (`light`/`dark`/`dim`/`skeuo`) on `<html>` before React mounts, so there is no theme flash |
| 4 | `UTMS Dashboard.html:24-27` | From unpkg: React 18.3.1 and ReactDOM 18.3.1 (**development** UMD builds, with SRI), `@babel/standalone` 7.29.0 (with SRI), and `lottie-web` 5.12.2 light (no SRI) |
| 5 | `UTMS Dashboard.html:42-67` | 26 `<script type="text/babel">` files, compiled in the browser in this order: `utms-data` → `utms-dataset` → `utms-shared` → `utms-groups` → `utms-views` → `utms-task-panels` → `utms-drafts` → `utms-archive` → `utms-notifications` → `utms-search` → `utms-actions` → `utms-analytics-views` → `utms-analytics` → `utms-dashboard` → `utms-settings` → `utms-audit` → `utms-ai-blocks` → `utms-ai` → `utms-messenger-core` → `utms-messenger` → `utms-messenger-x` → `utms-voice` → `utms-orgknow` → `utms-share` → `utms-onboarding` → `utms-app` |
| 6 | `UTMS Dashboard.html:68` | `utms-motion.js`, a plain (non-Babel) script that layers Web Animations on top of the rendered DOM |

**No modules, only globals.**
- All Babel scripts share one global scope. Each file aliases the React hooks under unique names to avoid redeclaration errors, for example `useStateV` in `utms-views.jsx:3`, `useStateA` in `utms-app.jsx:3` and `useStateSh` in `utms-share.jsx:5`.
- Each file ends with `Object.assign(window, { … })`, for example `utms-shared.jsx:750-753` and `utms-views.jsx:1500-1504`. Later files then use earlier exports by bare name.
- Shared registries are extended in place. `utms-voice.jsx:6` and `utms-orgknow.jsx:8` both run `Object.assign(ICON_PATHS, …)`.
- `utms-shared.jsx:644` warns against `...rest` destructuring, because Babel's shared `_excluded` helper collides across classic `<script>` files.

**Cross-module communication.**
- Window globals: `window.utmsToast` (`utms-app.jsx:137`), `window.UTMS_NAV` (`utms-app.jsx:127`) and `window.UTMS_ROLE`. `UTMS_ROLE` is assigned during render (`utms-app.jsx:43`).
- Custom DOM events: `utms:newtask` and `utms:tour` (`utms-app.jsx:47-53`), `utms:share` (`utms-app.jsx:46`), `utms-spaces` (`utms-shared.jsx:376`), `utms:nread` (`utms-shared.jsx:468`) and `utms-audit` (`utms-audit.jsx:167`).

**Mount and routing.**
- `utms-app.jsx:196-197` calls `ReactDOM.createRoot(...).render(<App/>)`.
- Routing is a `route` object held in `App` state (`utms-app.jsx:33`).
- Hash deep links are parsed once at load (`utms-app.jsx:16-29`). Examples: `#/settings/access`, `#/voice`, `#/tasks/u2`.
- The hash is cleared on the first in-app navigation (`utms-app.jsx:116`).

**Theme.**
- Four themes are defined in `utms-app.jsx:6`: `light` „ღია“ (light), `dark` „მუქი“ (dark), `dim` „გრაფიტი“ (graphite) and `skeuo` „სკევო“ (skeuomorphic).
- `data-theme` is `light` or `dark`. `dim` and `skeuo` are skins layered on top of `dark` (`utms-app.jsx:102-107`, `utms-skins.css:1`).

### CSS file map

| File (`?v`) | Lines | Styles |
|---|---|---|
| `ka-fallback.css` | 5 | `@font-face` for „Noto Sans Georgian“ and „Noto Serif Georgian“ from `fonts/*.woff2`. `unicode-range` is Georgian only, so Latin keeps its own font |
| `utms.css` (v56) | 2873 | The core stylesheet. In order: paid Helvetica `@font-face` (1-5); light tokens `:root` (9-62) and dark tokens (63-106); base styles, focus and `.skip` (108-127); shell, sidebar, topbar, cards, pills/avatars, segmented tabs, status panels, filter bar, list, Kanban, Gantt, calendar, task detail, cross-space, AI panel, modal/drawer, toggle, drafts, analytics/dashboard builder, settings, toast (129-923). After that come **layered patch blocks** that override the earlier rules: edit mode (1078-1260), archive (1351), collapsible sidebar (1401), AI workspace (1437-1700), audit fixes F01–F20 (1701-1815), directions A/B/C (1817-1960), mobile fixes M1–M23 (2042-2560), onboarding (2404), groups (2569), role dashboards (2632), drawer sizes (2687-2704), chip-height system (2708), notifications page (2737), AI-ticket rights (2779), drafts→ticket (2814), USelect (2857-2871) |
| `utms-audit.css` (v3) | 82 | System audit log in Settings (`.al-*`) |
| `utms-messenger.css` (v7) | 313 | Messenger and the James Bond agent (`.ms-*`), FAB trigger (`.ms-trigger`), AI source (`.ai-src`, `.aisd-*`) |
| `utms-messenger-x.css` (v2) | 161 | Messenger extras: in-chat search, pinned bar, ⋯ menu, message actions, attachments, sheets, lightbox (`.mx-*`) |
| `utms-motion.css` (v6) | 112 | "Motion v2" spring layer: overlay blur, page/panel keyframes, toast pill with undo and drain bar, Kanban drag states, reduced-motion overrides |
| `utms-dark.css` (v5) | 91 | Dark theme v4: graphite surfaces plus SEU yellow, overriding `[data-theme="dark"]` tokens and some components |
| `utms-skins.css` (v2) | 96 | Theme picker (`.rp-theme`) and the `dim` / `skeuo` skins |
| `utms-search.css` (v3) | 50 | Search results page (`.sr-*`) |
| `utms-states.css` (v6) | 93 | Empty, error and not-found states (`.st-state`, `.st-page`), skeleton (`.st-skel`), test-data switch (`.ds-*`), error toast (`.toast.err`) |
| `utms-voice.css` (v2) | 237 | Voice conversation (`.vc-*`), AI knowledge (`.kb-*`), org structure (`.ost-*`) |
| `utms-orgknow.css` (v2) | 235 | Org knowledge (`.okn-*`, `.okp-*`, `.okv-*`, `.okd-*`), ticket-AI suggestions (`.oks-*`, `.ok-chip`, `.ok-dl`) |
| `utms-share.css` (v1) | 151 | Shared access, delete approval, trash, backup (`.sh-*`) |
| `utms.original.css` | 367 | **Not loaded** by any page. An older stylesheet with violet tokens (`utms.original.css:31`). Ignore it |

## Primitives

### Icon

| | |
|---|---|
| Component | `Icon` — `utms-shared.jsx:76` |
| Props | `n` (icon key), `size` (default 16) |
| Markup | Inline 24×24 SVG with `stroke="currentColor"`, stroke width 1.8. Always `aria-hidden="true"` and `focusable="false"` |
| Variants | Keys come from `ICON_PATHS` (`utms-shared.jsx:17-75`, Lucide paths, ISC licence in `LICENSES/lucide-ISC.txt`), extended in `utms-voice.jsx:6` and `utms-orgknow.jsx:8`. An unknown key renders an empty SVG. The messenger has a second set: `MI` with `MI_PATHS` (`utms-messenger.jsx:15`) |
| Used | Everywhere |

### Global hover tooltip (`data-tip`)

| | |
|---|---|
| Component | IIFE in `utms-shared.jsx:91-111`, not a React component |
| CSS | `.utms-tip`, `.utms-tip.on` (`utms.css:2629-2630`) |
| Behaviour | A single `<div role="tooltip">` that follows `mouseover` on any `[data-tip]` or `.avatar[title]` element. It is hidden on scroll and on mousedown. Icon buttons are excluded (`.tb-btn.icon`, `.sz button`, `.nt-tog`) because those use CSS `::after` tooltips that show on hover **and** `:focus-visible` (`utms.css:1693-1694`, `2730-2731`) |
| States | Mouse only. There is no keyboard or touch trigger for the global tooltip |
| Used | Avatars (full name), notification toggles, upload buttons |

### Button (`.tb-btn`)

| | |
|---|---|
| Component | No React wrapper. It is a `<button className="tb-btn …">` |
| CSS | `utms.css:226-236`. Dark-theme overrides in `utms-dark.css:80-83`. Skeuo `:active` in `utms-skins.css:85`. Press scale in `utms-motion.css:50` |
| Variants | Default (ghost: transparent, muted text); `.primary` (navy fill, `--on-primary` text); `.outline` (panel background, 1px line border); `.icon` (38px square, `utms.css:228`); `.sm` (32px min height); `.ok` / `.no` (green / rose tinted, `utms.css:560-563`); `.danger` (solid rose ink, `utms.css:2543-2545`); `.al-danger` (`utms-audit.css:27`); `.ed-btn` (edit-mode buttons); `.vc-go` / `.vc-agree` (voice) |
| States | `:hover` (background change); `:disabled` (`.primary` at opacity .45, `.outline` at opacity .5, `cursor:not-allowed`); `:active` (`transform:scale(.95)`); `:focus-visible` (global 2px outline, `utms.css:122`). **No loading state exists.** Mobile minimum sizes: `.tb-btn.sm` 36px and `.tb-btn.icon` 40px below 900px (`utms.css:2098-2100`); modal footer buttons 44px below 820px (`utms.css:2181-2183`) |
| Used | All screens |

### Filter chip button (`.f-btn`)

| | |
|---|---|
| CSS | `utms.css:380-384` |
| Variants and states | `.has-value` is the active/selected tint (`--primary-soft`); `:hover` changes the border; `b` holds the bold value |
| Used | `Dropdown` trigger, archive space filter (`utms-archive.jsx:352-355`), notification type filter (`utms-notifications.jsx:40-45`), AI knowledge filter, kanban/status filter footers |

### Switch (`.sw`)

| | |
|---|---|
| Components | `Toggle` — `utms-settings.jsx:7`; `AlSwitch` — `utms-audit.jsx:91`; `ShSwitch` — `utms-share.jsx:633` (adds label and hint); inline switch in `utms-voice.jsx:362` |
| Markup | `<button type="button" className="sw" role="switch" aria-checked>`. `Toggle` falls back to `aria-label` „ჩართულია“ (on) / „გამორთულია“ (off) when no `label` is passed |
| CSS | `utms.css:720-724`. Touch hit area: `utms.css:2090-2093` (M5) and the M21 block (min 52×32px below 820px) |
| States | `aria-checked="true"` fills with `--primary`; `:disabled` at opacity .5 |
| Props | `on`, `onChange(next)`, `disabled`, `label` (plus `hint` on `ShSwitch`) |
| Used | Settings (AI Gateway, notifications, security), audit policy, access and assistant, voice setup |

### Segmented tabs (`.tabs` / `.tab`)

| | |
|---|---|
| Component | No wrapper; markup is repeated inline |
| CSS | `utms.css:308-319`. `.tabs.mini` is the compact size. `.tab .n` is a count |
| Selected state | `[aria-selected="true"]`, `[aria-pressed="true"]` or `.active`, giving a navy fill (`utms.css:311`). `:disabled` is at opacity .42 |
| Semantics | Two patterns are in use. (1) View switchers: `role="tablist"` + `role="tab"` + `aria-selected` (`utms-views.jsx:328-332`, `utms-task-panels.jsx:524`, `utms-messenger.jsx:635`, `utms-voice.jsx:375`, `utms-orgknow.jsx:851`, `utms-share.jsx:1043`, `utms-settings.jsx:709`, `utms-audit.jsx:226`). (2) Toggle groups: `role="group"` + `aria-pressed` (scope „ჩემი“ (mine) / „გუნდი“ (team) at `utms-views.jsx:323-326`, archive at `utms-archive.jsx:325-329`, notifications at `utms-notifications.jsx:26-29`). No `tabpanel` / `aria-controls` and no arrow-key roving anywhere |
| Used | Tasks, AI tickets, archive, notifications, task card stream, messenger, voice, settings |

## Form controls

### USelect (custom select)

| | |
|---|---|
| Component | `USelect` — `utms-shared.jsx:646` (helpers `uselText` / `uselParse` at 621-642) |
| Props | Drop-in for `<select>`: `value` / `defaultValue`, `onChange({target:{value,name}})`, `onBlur`, `disabled`, `id`, `name`, `className`, `style`, `title`, `aria-*`. Children are `<option>` / `<optgroup>` |
| Markup | The trigger is `<button className="u-sel" role="combobox" aria-haspopup="listbox" aria-expanded aria-controls aria-activedescendant>`. The list is a portal into `body`: `.usel-pop[role=listbox]` > `.usel-grp` (group header) / `.usel-opt[role=option][aria-selected]` |
| CSS | `.u-sel` / `.u-sel.open` (`utms.css:706-709`, chevron as a data-URI background); `.usel-pop`, `.usel-opt.on` (selected, with check icon), `.usel-opt.act` (keyboard-active), `.usel-opt.dis` (`utms.css:2857-2871`). Reduced motion turns off the pop animation (`utms.css:2865`) |
| Keyboard | ↓/↑/Enter/Space open the list; ↑/↓/Home/End move; Enter/Space select; Esc closes and refocuses the trigger; Tab closes; type-ahead with a 700 ms buffer (`utms-shared.jsx:689-709`) |
| States | open, active option, selected option, disabled option, disabled control. Flips upward when there is no room below (`place()`, 663-673) |
| Used | `CreateTaskModal`, `SubTaskAdd`, `AutoField` with options, settings selects, `OkActionSelect`, act-as select (`utms-share.jsx:1037`), search filters (`.sr-sel`) |

### Dropdown + DropRow (filter menu)

| | |
|---|---|
| Components | `Dropdown` — `utms-views.jsx:202`; `DropRow` — `utms-views.jsx:221` |
| Props | `Dropdown`: `label` (node), `icon`, `active` (adds `.has-value`), `width` (min width), `children(close)` render-prop. `DropRow`: `selected`, `onClick`, `children` |
| Markup and CSS | Trigger `.f-btn[aria-expanded][aria-haspopup=listbox]` with a chevron. Panel `.drop[role=listbox]` (`utms.css:385-389`); `.drop-h` header; rows `.nav-item[role=option][aria-selected]` with a check icon when selected; `.drop .nav-item.danger` (`utms.css:1130-1132`). An invisible scrim `.scrim-inv` (`utms.css:390`) closes it on outside click |
| States | open / closed, selected row. No Esc handler and no arrow-key navigation |
| Used | Tasks filter bar: source „წყარო“, strategy „სტრატეგია“, Kanban columns „სვეტები“, status „სტატუსი“, grouping „დაჯგუფება“ (`utms-views.jsx:357-449`). Also `StatusEditor` in edit mode |

### Text input, textarea, date and number fields (`.field-group`)

| | |
|---|---|
| Markup | `<div className="field-group"><label htmlFor>…</label><input|textarea|USelect/></div>`. Rows use `.field-row-2` / `.field-row-3`. Native `type="date"` and `type="number"` |
| CSS | `utms.css:704-709` and `1118-1119`. Labels are 12px bold uppercase-tracked |
| States | `:focus` gives a `--primary` border plus a `--focus` ring. Min height 40px below 900px (`utms.css:2099`). Error is only an inline message; see `CreateTaskModal`'s owner = curator check: „შემსრულებელი და კურატორი ერთი პირი ვერ იქნება.“ (owner and curator cannot be the same person) (`utms-views.jsx:1426-1430`). Required fields are marked only by `*` in the label text. No `aria-required` / `aria-invalid` |
| Used | `CreateTaskModal`, `SubTaskAdd`, `InviteModal`, `NewSpaceDrawer`, `GroupModal`, `AiTaskForm`, `DraftTicketForm` |

### AutoField (auto-save inline field)

| | |
|---|---|
| Component | `AutoField` — `utms-task-panels.jsx:111` |
| Props | `value`, `type`, `label` (used as `aria-label`), `min`, `options` (renders a `USelect`), `rows` (renders a textarea), `mono`, `wide`, `size` (`big`), `placeholder`, `onSave(value)` |
| Behaviour | Commits on blur; Enter blurs; Esc reverts. After saving it shows the chip „შენახულია“ (saved) for 1.6 s |
| CSS | `.auto-w`, `.auto-w.wide`, `.auto-f`, `.auto-f.mono`, `.saved-chip` (`utms.css:1197`) |
| Used | Task card in edit mode (owner, curator, dates, budget, KPI values, title, description) |

### Title and description editors

| | |
|---|---|
| Components | `TitleEdit` — `utms-task-panels.jsx:151`; `DescEditor` — `utms-task-panels.jsx:192`. Unused legacy variants: `LegacyTitleEdit` (163), `LegacyDescEditor` (208), `InlineEdit` (89) |
| States | View mode renders `h1.td-title`. Edit mode renders an `AutoField` textarea. The edit-mode heading reads „აწერა“, a typo for „აღწერა“ (description) (`utms-task-panels.jsx:195-196`) |

### StakeholderPicker and StakeholderChips

| | |
|---|---|
| Components | `StakeholderPicker` — `utms-groups.jsx:39`; `StakeholderChips` — `utms-groups.jsx:14` |
| Props | Picker: `value` (ids), `onChange(ids)`, `exclude`, `id`, `owner`. Chips: `ids`, `onRemove`, `empty` |
| CSS | `.shp`, `.shp-box`, `.shp-add`, `.shp-pop`, `.shp-srch`, `.shp-list`; chips `.grp-chips` / `.grp-chip` with `.rm` remove |
| Behaviour | Picks people **and** groups (group ids start with `g-`). The search input autofocuses (`utms-groups.jsx:76`) |
| Used | `CreateTaskModal` „ჩართული მხარეები“ (stakeholders), task card in edit mode |

## Chips, tags and badges

### StatusPill (status badge)

| | |
|---|---|
| Component | `StatusPill` — `utms-shared.jsx:127`. Takes `status` (key) |
| CSS | `.pill` + colour class (`utms.css:284-292`), `.st-dot` coloured by `--sc`. Pill height is fixed at 24px (`utms.css:2709`) |
| Variants | From `STATUS_META` in `utms-data.jsx`: `draft` „პროექტი“ (project/draft, gray) · `pending` „შესრულების მოლოდინში“ (awaiting implementation, sky) · `in_progress` „მიმდინარე“ (in progress, indigo class, navy dot) · `pending_cr` „ცვლილების მოლოდინში“ (awaiting change request, amber) · `pending_review` „დამტკიცების მოლოდინში“ (awaiting approval, `violet` class name, but the dot is teal `#119A8C`) · `approved` „დამტკიცებული“ (approved, green) · `suspended` „შეჩერებული“ (suspended, rose) |
| Used | Sub-task rows, AI rows, search results, messenger task cards |

### StatusEditor (status pill as a menu)

| | |
|---|---|
| Component | `StatusEditor` — `utms-task-panels.jsx:45` |
| Props | `t`, `onChange`, `onToast`, `edit`, `canChange` |
| States | (1) Read-only `.pill`. (2) `canChange` in view mode: `button.pill.st-btn[aria-haspopup=listbox][aria-expanded]` with a `.drop` list. (3) Edit mode: a `Dropdown` labelled „სტატუსი:“ (status). Writes the activity log and shows a toast |
| Used | Task card header |

### Priority badge

| | |
|---|---|
| Component | None. Inline pills plus a `PRIORITY_META` map (`utms-views.jsx:490-494`): `high` „მაღალი“ (high, rose), `med` „საშუალო“ (medium, amber), `low` „დაბალი“ (low, green) |
| Variants | Kanban shows only high (`.pill.rose` „მაღალი“, `utms-views.jsx:712`). The task card shows „მაღალი პრიორიტეტი“ (high priority) (`utms-views.jsx:1009`). The search page uses its own map, where `low` is sky, not green (`utms-search.jsx:4`). **The colours are inconsistent: unify them** |

### SpacePill and department chip

| | |
|---|---|
| Components | `SpacePill` — `utms-shared.jsx:132` (`.pill.gray` + `.pdot` in the space colour); inline `.dept-chip` on the task header (`utms-views.jsx:1004`, CSS `utms.css:1807-1814`); `.cu-dep` in list rows |
| Used | Kanban card, task header, list rows |

### Tag

| | |
|---|---|
| Component | `Tag` — `utms-shared.jsx:137`. Renders `#text` |
| CSS | `.tag` (`utms.css:293`), height 24px (`utms.css:2709`) |
| Used | Task header |

### CrossSpaceChip

| | |
|---|---|
| Component | `CrossSpaceChip` — `utms-views.jsx:7`. Prop `tip` (default true) |
| CSS | `.cs-chip`, `.tip[role=tooltip]` |
| States | With `tip`: focusable (`tabIndex=0`), and the tooltip text is the `CROSS_TIP` sentence (task performed in another unit, final approval by the parent task's curator). Without `tip`: native `title` |
| Used | List, Kanban, task header, sub-task rows |

### AI marks (AiMark, AiBadge, AiLabel)

| | |
|---|---|
| Components | `AiMark` — `utms-messenger.jsx:652` (`.ai-mark` on titles of AI-created tickets); `AiBadge` — `utms-messenger.jsx:824` (`.ai-badge`); `AiLabel` — `utms-messenger.jsx:48` (`.ms-ailbl`, text `AI · Messenger`) |
| Used | List, Kanban, Gantt row titles, AI tickets, messenger |

### ShareMark (author / pending-delete badge)

| | |
|---|---|
| Component | `ShareMark` — `utms-share.jsx:514`. Takes `t` |
| CSS | `.sh-mark.by` „შექმნა: &lt;name&gt;“ (created by), `.sh-mark.pend` (pending delete) |
| Used | List, Kanban, Gantt, task header |

### Org-knowledge chips (OkChip, OkStatus, OkSample)

| | |
|---|---|
| Components | `OkChip` — `utms-orgknow.jsx:480` (`.ok-chip`, `.ok-chip.sm`, `.ok-chip.still`. Renders „მიზანი › ამოცანა › ღონისძიება“ (goal › objective › action) and links to the strategy tab unless `still`); `OkStatus` — `utms-orgknow.jsx:479`; `OkSample` — `utms-orgknow.jsx:478` (`.okn-sample` „ნიმუში“ (sample), title says the data is not the real university strategy) |

### Count badges

| | |
|---|---|
| Markup | Rail `.badge-dot` (filled accent = needs action) and `.badge-dot.soft` (neutral inventory count) (`utms.css:193`, `1771-1772`); bell `.nt-badge` (`utms.css:2391`, `aria-hidden`, with the count also in the button's `aria-label`); messenger FAB `.ms-trigger .bd` (`utms-messenger.css:5`) |

## Avatars

### Avatar

| | |
|---|---|
| Component | `Avatar` — `utms-shared.jsx:84` |
| Props | `user` (id or object), `size` (`'lg'` / `'xl'`) |
| CSS | `.avatar` 24px, `.lg` 34px, `.xl` 44px rounded square, `.grp` for groups (`utms.css:294-296`). A 38% black overlay keeps white initials at ≥4.5:1 (`utms.css:2719-2720`) |
| A11y | `aria-hidden="true"`. The name is exposed through `data-tip` (global tooltip) and through nearby text |
| Used | Everywhere people appear |

### AvatarStack

| | |
|---|---|
| Component | `AvatarStack` — `utms-shared.jsx:112` |
| Props | `ids`, `max` (default 4), `label` |
| Behaviour | Removes duplicates, overlaps avatars (−8px), adds a `+N` avatar, and puts an `.sr-only` sentence with `label: names` |
| CSS | `.stack-avatars` (`utms.css:297-299`) |
| Used | List „გუნდი“ (team) column (max 3), Kanban card (max 2), task header „მონაწილეები“ (participants) (max 5) |

### Messenger and share avatars

| | |
|---|---|
| Components | `MAv` — `utms-messenger.jsx:24` (`.ms-pav`); `JBAvatar` — `utms-messenger.jsx:25` (the James Bond agent, `.ms-jb`); `ThAvatar` — `utms-messenger.jsx:28` (thread avatar for agent / group / person, with online dot `.on`); `ShAv` — `utms-share.jsx:509` (`.sh-av`) |

## App chrome

### Sidebar (navigation rail)

| | |
|---|---|
| Component | `Sidebar` — `utms-shared.jsx:371` |
| Props | `route`, `onNav`, `open` (mobile drawer), `onClose`, `hidden` (sets `inert` and `aria-hidden`), `onToast`, `role`, `onRole`, `wide`, `onToggleWide` |
| Layout variants | **Narrow rail** 104px with icon above label (`utms.css:130`, 186-193). **Wide** 250px with icon beside label, ≥1025px only, toggled by `.side-toggle` and saved in `localStorage['utms.side.wide.v1']` (`utms-app.jsx:8-40`, CSS `utms.css:1401-1419`). **Mobile (≤1024px)**: off-canvas drawer `.app-side.open` with `.side-scrim`, made `inert` when closed (`utms-app.jsx:174-175`, `utms.css:955-970`) |
| Items | `utms-shared.jsx:409-432`: „AI ასისტენტი“ (AI assistant) · „დეშბორდი“ (dashboard) · „ამოცანები“ (tasks, soft count) · „პროექტები“ (projects, filled count) · „დრაფტები“ (drafts, filled count) · „AI თიქეთები“ (AI tickets, soft count) · „კალენდარი“ (calendar) · „არქივი“ (archive, soft count) · „ანალიტიკა“ (analytics) · one item per space · „სივრცე“ (add space) · footer „პარამეტრები“ (settings), pinned outside the scroll area (`utms.css:1714-1719`) |
| CSS | `.app-side`, `.nav`, `.rail-item`, `.rail-item .ico/.lb/.badge-dot`, `.rail-div`, `.rail-item.space .sp-ico`, `.side-foot`. Labels clamp to 2 lines (`utms.css:188`) |
| States | `aria-current="page"` gives an accent fill (`utms.css:191-192`, `2723`; spaces use their own colour, `2734-2735`); `:hover`; focus ring in `--accent-2` inside the rail (`utms.css:123`). Space icons use `s.id.slice(0,2)`, so FAC.CS and FAC.BIZ both show „FA“ (`utms-shared.jsx:398`, audit F25) |
| Used | App shell (`utms-app.jsx:174`) |

### OrgSwitcher (brand / organisation menu)

| | |
|---|---|
| Component | `OrgSwitcher` — `utms-shared.jsx:236`. Hard-coded orgs in `UTMS_ORGS` (`utms-shared.jsx:230-234`) |
| Markup | `.brand-btn[aria-haspopup=menu]`, `.org-pop[role=menu]` > `.org-i[role=menuitem]` (`.on` = current). Also contains `.side-toggle` (wide/narrow) and `.side-x` (close the mobile drawer). Esc closes (`useEsc`, `utms-shared.jsx:6-13`) |
| Note | The third org uses `#7C4DD1` (purple), which breaks the colour rule in `CLAUDE.md:2` |

### RoleSwitch (profile menu)

| | |
|---|---|
| Component | `RoleSwitch` — `utms-shared.jsx:320` |
| Props | `role`, `onRole`, `top` (topbar placement), `onNav`, `theme`, `onTheme` |
| Content | User card „თამარ ქორელი“ (Tamar Koreli) `t.koreli@utms.gov.ge`; links „ჩემი პროფილი და პირადი პარამეტრები“ (my profile and personal settings) and „წვდომა და ასისტენტი“ (access and assistant); theme `role=radiogroup` with `role=radio` swatches (`.rp-th`, `.sw.<theme>`); `DatasetSwitch` (prototype-only); „გასვლა“ (sign out), which only closes the menu; role list `.role-i` (`.on` = current) for all 6 roles, each with an edit/ban icon and a permission note |
| CSS | `.tb-role`, `.side-role`, `.role-pop(.down)`, `.rp-*`, `.role-i` (`utms-skins.css` for the theme row) |

### Topbar

| | |
|---|---|
| Component | `Topbar` — `utms-shared.jsx:494`. Titles come from `ROUTE_TITLES` (`utms-shared.jsx:478-492`) |
| Props | `route`, `onNav`, `onOpenAI`, `onNewTask`, `onMenu`, `theme`, `onTheme`, `onToast`, `role`, `onRole` (edit props are accepted but not used) |
| Parts | `.tb-burger` (opens the mobile drawer); `.tb-back` (mobile back); breadcrumb `nav.tb-crumb[aria-label="მდებარეობა"]` (location): „SEU / parent / **title** sub“; `DatasetBadge`; `TopSearch`; bell `.tb-notif` with a `.pop` popover; export icon `.tb-collapse` (toast only); ⋯ menu `.tb-more-wrap` > `.pop.tb-menu[role=menu]`; „+“ `.tb-btn.icon.primary` „ახალი ამოცანა“ (new task), which becomes a 56px FAB below 820px (`utms.css:2309-2311`, `2353`); `RoleSwitch top` |
| CSS | `.topbar`, `.tb-*` (`utms.css:219-268`), mobile blocks M1, M10, M12, M13, M17–M20 |

### TopSearch (search box)

| | |
|---|---|
| Component | `TopSearch` — `utms-shared.jsx:140` |
| Behaviour | ⌘K / Ctrl+K focuses it; Esc closes; Enter goes to the search page (`{view:'search', q}`). Results are grouped: „ამოცანები“ (tasks, max 7), „სამუშაო სივრცეები“ (workspaces), „ადამიანები“ (people), „თეგები“ (tags). With an empty query it shows „ბოლოს ნანახი“ (recently viewed), which is really the first 5 active tasks (`utms-shared.jsx:158`). No hits: „ვერაფერი მოიძებნა „q“-ზე.“ (nothing found for "q") |
| Markup | `input.ph[role=combobox][aria-expanded][aria-controls=tb-search-res]`, placeholder „ძიება ამოცანებში…“ (search in tasks…), `.kbd` „⌘K“. Flyout `.top-res-flyout[role=listbox]` > `.res-grp[role=group]` > `button.side-res-i[role=option][aria-selected=false]`. Footer `.res-all` „ყველა შედეგი „q“-ზე“ (all results for "q") |
| States | open (`.tb-search-wrap.on`). No arrow-key option navigation: options are only Tab-reachable buttons |

### Notification item (popover and page)

| | |
|---|---|
| Components | Bell popover inside `Topbar` (`utms-shared.jsx:536-575`); `NotificationsView` — `utms-notifications.jsx:5`; read state `useNotifRead` — `utms-shared.jsx:469` (`localStorage['utms.notif.read.v1']`) |
| Markup and CSS | Popover row `button.pop-i(.unread)` > `.av` + `.tx` (`b` actor, text, `.t` time) + `.nt-dot[aria-label="წაუკითხავი"]` (unread) (`utms.css:259-267`, `2391-2401`). Page row `.nt-row(.unread)` > `button.nt-main` + optional `ShNotifActs` + `button.nt-tog` (mark read/unread, `aria-label` „წაკითხულად მონიშვნა“ / „წაუკითხავად მონიშვნა“ (mark as read / unread)), grouped by day headings `.nt-day-h` „დღეს / გუშინ / ამ კვირაში / ადრე“ (today / yesterday / this week / earlier) |
| States | unread / read; „ყველას წაკითხულად“ (mark all read); empty „შეტყობინებები ჯერ არ არის“ (no notifications yet) |

### EditActions and EditDock

| | |
|---|---|
| Components | `EditActions` — `utms-shared.jsx:301`; `EditDock` — `utms-shared.jsx:287` (portal into `body`) |
| Props | `EditActions`: `on`, `dirty`, `onStart`, `onSave`, `onDiscard`, `role`. `EditDock`: `dirty`, `onSave`, `onDiscard` |
| States | Role without edit scope: `.ro-pill` „მხოლოდ ნახვა“ (view only). Off: `.tb-btn.outline.ed-btn` „რედაქტირება“ (edit). On: `.ed-on-pill` „რედაქტირების რეჟიმი“ (edit mode) plus a floating `.ed-dock[role=toolbar]` with status „შეუნახავი ცვლილებები“ (unsaved changes, `.dirty` accent dot) or „ცვლილება არ არის“ (no changes), and buttons „გაუქმება“ (cancel) / „შენახვა“ (save) |
| CSS | `utms.css:1149-1173`. Hidden while a modal or AI panel is open (`utms.css:1170`). The toast is raised above the dock (`utms-motion.css:30`) |
| Used | Task card (`utms-views.jsx:961`), dashboard layout editing (`utms-dashboard.jsx:409`) |

### Skip link

| | |
|---|---|
| Markup | `<a className="skip" href="#main">გადასვლა მთავარ შიგთავსზე</a>` (skip to main content) — `utms-app.jsx:173`. Target `<main id="main" tabIndex={-1}>` (`utms-app.jsx:181`) |
| CSS | `.skip` sits off-screen and slides in on `:focus` (`utms.css:125-126`) |

## Feedback and states

### Toast

| | |
|---|---|
| Implementation | `showToast` in `App` — `utms-app.jsx:130-138`, exposed as `window.utmsToast(msg, opts)`; region at `utms-app.jsx:186-188` |
| Options | `undo: fn` adds a „დაბრუნება“ (undo) button `.toast-undo`; `tone: 'err'` adds `.err` |
| Timing | 3600 ms, or 5200 ms with undo. The exit animation (`.out`) starts 320 ms before removal. A drain bar shows the remaining time via `--toast-dur` (`utms-motion.css:31`). Only one toast at a time: a new one replaces the current one |
| A11y | The container is `<div aria-live="polite" role="status">`, always mounted. Error toasts use the same polite region |
| CSS | Base `utms.css:916-918`; pill / undo / drain `utms-motion.css:27-38`; error `utms-states.css:25-26` (only the dot turns rose); dark `utms-dark.css:90`; mobile offsets `utms.css:1059`, `2211`, `2355` |
| Side effect | Every toast message is also written to the system audit log through `window.utmsAuditUI` (`utms-app.jsx:131`, `utms-audit.jsx:70`) |
| Used | All screens. Undo is wired for Kanban moves (`utms-views.jsx:681`), project and draft deletion (`utms-drafts.jsx:148-149`, `265-266`), org-knowledge version restore / delete (`utms-orgknow.jsx:543-550`) |

### UtStateBox (empty / error block)

| | |
|---|---|
| Component | `UtStateBox` — `utms-dataset.jsx:112` |
| Props | `icon` (default `st-inbox`), `tone` (`'err'` adds `role="alert"`), `title`, `text`, `code` (monospace code line), `children` (actions), `compact` |
| CSS | `.st-state`, `.st-state.compact`, `.st-ic`, `.st-tx`, `.st-code`, `.st-acts` (`utms-states.css`) |
| Used | Tasks empty variants (`utms-views.jsx:457-473`), analytics with no data (`utms-app.jsx:161-165`) |

### UtLoadFail

| | |
|---|---|
| Component | `UtLoadFail` — `utms-dataset.jsx:123`. Prop `view` |
| Behaviour | Full-page error from `UTMS_DATASET_ERR`. Four variants (`utms-dataset.jsx:11-20`): network `ERR_NETWORK` „სერვერთან კავშირი ვერ დამყარდა“ (could not connect to the server), `HTTP 500` „სერვერზე მოხდა შეცდომა“ (server error), `HTTP 403` „ამ გვერდზე წვდომა არ გაქვს“ (you have no access to this page), `TIMEOUT 30s` „პასუხის მოლოდინის დრო ამოიწურა“ (response timed out). Buttons: „ხელახლა ცდა“ (retry), which shows the skeleton for 1.3 s and then fails again with an error toast; for 403 instead „წვდომის მოთხოვნა“ (request access); and „ნორმალურ მონაცემებზე დაბრუნება“ (back to normal data). The attempt count appears in the code line |
| Used | Every data view while the dataset is in `error` mode (`utms-app.jsx:148`) |

### UtTaskMissing

| | |
|---|---|
| Component | `UtTaskMissing` — `utms-dataset.jsx:149`. Props `id`, `onNav` |
| Content | „ამოცანა ვერ მოიძებნა“ (task not found), code `HTTP 404 · <id>`, actions „ამოცანების სია“ (task list) and „არქივში ნახვა“ (look in archive) |
| Used | `#/task/<id>` that does not exist (`utms-app.jsx:149`) |

### UtFirstRun

| | |
|---|---|
| Component | `UtFirstRun` — `utms-dataset.jsx:160`. Props `onNew`, `what` |
| Content | „ჯერ არცერთი ამოცანა არ არის“ (no task yet) + „ახალი ამოცანა“ (new task) |
| Used | Tasks when the system is empty (`utms-views.jsx:456`) |

### Skeleton

| | |
|---|---|
| Markup | `.st-skel[aria-busy=true][aria-label="იტვირთება"]` (loading) with `.st-skel-h`, `.st-skel-g`, `.st-skel-r` shimmer bars — `utms-dataset.jsx:128-134` |
| CSS | `utms-states.css:15-24`. The shimmer stops under reduced motion |
| Used | **Only** during `UtLoadFail` retry. There are no other loading states in the app (audit F13) |

### Inline empty block (`.an-empty`)

| | |
|---|---|
| CSS | `utms.css:820-823` (`.full` spans the grid) |
| Used | „ამ ფილტრით ამოცანა არ არის“ (no task with this filter) with „ფილტრის გაუქმება“ (clear filter) (`utms-views.jsx:475-479`); „ყველა სვეტი დამალულია“ (all columns hidden) (`utms-views.jsx:683`); task not found inside the card (`utms-views.jsx:927`); empty dashboard (`utms-dashboard.jsx` empty grid) |

### Banners

| | |
|---|---|
| Components | Edit banner `.ed-banner` / `.ed-banner.locked` (`utms-views.jsx:966-997`, CSS `utms.css:1175-1184`); `ArchiveBanner` — `utms-archive.jsx:153`; `DraftTicketBanner` — `utms-drafts.jsx:111` (`.dt-banner`); `SharePendingBanner` — `utms-share.jsx:563`; `ShWhoseBanner` — `utms-share.jsx:545` (`role=status`); `ShActAsBar` — `utms-share.jsx:612` (prototype-only) |

## Overlays

### Modal / drawer shell

| | |
|---|---|
| Markup | `.modal-overlay(.show)` > `.modal[role=dialog][aria-modal=true][aria-label]` > `.modal-h` (`.ti`, `h2`, `.sub`, `.x` close) / `.modal-b` / `.modal-f` |
| CSS | `utms.css:689-718`. It is a **right-side drawer**: `.modal` is fixed to the right edge, 520px wide, then `max(50vw,600px)` (`utms.css:2700`), full width below 900px. `.modal.wide`. Overlay blur and section stagger in `utms-motion.css:4-5`, 112 |
| States | Closed: overlay without `.show` and the subtree is `inert` + `aria-hidden` (for example `utms-views.jsx:1345`). Background scroll is locked (`utms.css:2198`) |
| Closing | Clicking the overlay closes everywhere. Esc: `CreateTaskModal` (App-level, `utms-app.jsx:109-113`), the attachment drawer (`utms-task-panels.jsx:257-262`), `ShRestoreDialog` |
| Focus | Only `ShRestoreDialog` (`utms-share.jsx:892-910`) traps Tab, focuses the primary button and restores focus on close. The others autofocus a first field at most |
| Instances | `CreateTaskModal` (`utms-views.jsx:1288`), `TaskActionDialog` (`utms-actions.jsx:106`), attachment drawer (`utms-task-panels.jsx:371`), `NewSpaceDrawer` (`utms-settings.jsx:204`), `InviteModal` (`utms-settings.jsx:547`, `.inv-modal`), `GroupModal` (`utms-groups.jsx:120`, `.grp-modal`), `AlConfirm` (`utms-audit.jsx:116`, `.al-modal`), `AiSourceDrawer` (`utms-messenger.jsx:668`), `AnShareModal` (`utms-analytics-views.jsx:60`), `AnViewsManager` (`utms-analytics-views.jsx:207`), dashboard widget focus `.wf-modal` and block library (`utms-dashboard.jsx:471-479`), analytics library (`utms-analytics.jsx:387`), `ShRestoreDialog` (`utms-share.jsx:892`) |

### CreateTaskModal

| | |
|---|---|
| Component | `CreateTaskModal` — `utms-views.jsx:1288` |
| Props | `open`, `onClose`, `onCreate(task)`, `role` |
| Sections | `.nt-drawer` with `.nt-sec` blocks: „ძირითადი ინფორმაცია“ (basic information: title*, description, space*, tags) with an „AI-ით შევსება“ (fill with AI) button; „პასუხისმგებლები“ (responsible people: owner*, curator, stakeholders); „ვადები და რესურსი“ (dates and resources: start*, end*, budget ₾); „KPI კონფიგურაცია“ (KPI: label, base, target); note box saying the item goes to „პროექტები“ (projects) |
| Behaviour | The owner list is grouped by the user's unit (`ntOwnerOptions`, `utms-views.jsx:1276-1286`). For the Curator role, the curator defaults to self. Submit „შენახვა პროექტად“ (save as project) is disabled without a title or when owner = curator. It creates a `status:'draft'` task and navigates to „პროექტები“ (`utms-app.jsx:139-144`). The AI suggestion banner `.ai-suggestion` appears after AI fill |
| Opened by | Topbar „+“, the `utms:newtask` event (filter-bar button, empty states), the analytics empty state |

### TaskActions menu and TaskActionDialog

| | |
|---|---|
| Components | `TaskActions` — `utms-actions.jsx:244`; `TaskActionDialog` — `utms-actions.jsx:106` |
| Props | `t`, `role`, `onNav`, `onToast`, `onChange`, `variant` (`'row'` = `.ta-dots` icon in list rows, `'bar'` = outline button on the card) |
| Menu | Portal `.drop.ta-menu[role=menu]` with `.nav-item[role=menuitem]`: „ბარათის გახსნა“ (open card, row only), „დუბლირება“ (duplicate), „არქივში გადატანა“ / „არქივიდან დაბრუნება“ (archive / unarchive), „წაშლა“ (delete, `.danger`). Disabled items carry the reason in `title`, and `.ta-why` explains it (`utms.css:2521-2526`) |
| Dialog | Kinds: duplicate (title input), archive (reason textarea), delete (reason, soft delete) |

### MessengerPanel (side panel)

| | |
|---|---|
| Component | `MessengerPanel` — `utms-messenger.jsx:481`. Props `open`, `onClose`, `onExpand`, `onNav` |
| Markup | `.ms-panel(.leaving)[role=dialog][aria-label="მესენჯერი"]` (messenger, not `aria-modal`) with thread list / conversation; the expand button goes to the full page |
| Motion | `msPanelIn` / `msPanelOut` (`utms-motion.css:61-62`) |
| Used | App shell (`utms-app.jsx:183`), opened by `MessengerTrigger` |

### AIPanel (legacy)

| | |
|---|---|
| Component | `AIPanel` — `utms-views.jsx:1210`. Exported, but **not mounted** anywhere: `App` mounts `MessengerPanel` instead |
| Markup | `.ai-overlay`, `aside.ai-panel[role=dialog][aria-modal=true]`, `.ai-msg`, `.ai-suggestions`, `.ai-input`. The reply is static: „ვამუშავებ მოთხოვნას… (პროტოტიპში პასუხი სტატიკურია)“ (processing… (in the prototype the answer is static)) |

### Popover menus

| | |
|---|---|
| Classes | `.pop` (bell, ⋯), `.role-pop`, `.org-pop`, `.drop`, invisible click-catchers `.scrim-inv` / `.org-scrim`. Below 820px they become full-width sheets under the topbar (`utms.css:2063-2068`, M18–M20). Esc via `useEsc` (`utms-shared.jsx:6-13`) |

### Onboarding tour step

| | |
|---|---|
| Component | `Onboarding` — `utms-onboarding.jsx:61`. Steps `OB_STEPS` (`utms-onboarding.jsx:22`), welcome `OB_WELCOME`. Done flag `localStorage['utms.onboarded.v1']` |
| Props | `onDone`, `onToast` |
| Markup | `.ob-root[role=dialog][aria-modal=true]`, `.ob-scrim(.deep)`, spotlight `.ob-ring` positioned with `transform`, step card `.ob-card` (`.sheet`, `.sheet.top` on mobile), `.ob-step` „ნაბიჯი N / M“ (step N / M), `.ob-skip` „გამოტოვება“ (skip), `.ob-dots`, buttons `.ob-b.back` „უკან“ (back) / `.ob-b.go` „შემდეგი“ / „დასრულება“ (next / finish). Welcome hero `.ob-hero` with „ტურის დაწყება“ (start tour) / „მოგვიანებით“ (later) |
| Keyboard | ←/→/Enter step through the tour; Esc exits (hint `.ob-keys`) |
| Targets | `.app-side` / rail, `.tb-search`, `.tb-notif`, the „+“ button, `.ai-trigger`, `.tb-role` |
| CSS | `utms.css:2404-2560`, reduced motion at 2440 and 2503 |
| Trigger | First visit without a deep link (`utms-app.jsx:44`), or the `utms:tour` event |

## Task views

### Status filter bar (`.st-panels`)

| | |
|---|---|
| Markup | Inside `TasksView` — `utms-views.jsx:337-355`. `role=group` „სტატუსის ფილტრი“ (status filter). Buttons `.st-panel(.all)(.act)[aria-pressed]` with `.st-dot`, `.lbl`, `.n` |
| Behaviour | One status per click; clicking the active one clears it; „ყველა“ (all) resets |
| CSS | Defined three times; later blocks override earlier ones: `utms.css:363-371`, 1732-1748 (F01 compact chips), 1825-1853 + 1924-1954 (direction C "lines", label above number — the current look, audit F01 regression) |

### List row and group (`ListView`)

| | |
|---|---|
| Component | `ListView` — `utms-views.jsx:535`. Props `tasks`, `onNav`, `groupBy` (`status` / `space` / `owner` / `priority` / `goal`), `onCreated`, `role`, `onToast` |
| Markup | `.cu-list` > `.cu-head[aria-hidden]` (columns „ამოცანა / გუნდი / ვადა / KPI / ბიუჯეტი / პროგრესი“ — task / team / due / KPI / budget / progress) > `section.cu-group` (`--gc`) > `h3 > button.cu-group-h[aria-expanded]` (`.cu-chev`, `.cu-glabel`, `.cu-gcount`, `.cu-gsub`, `.cu-gadd`) > `.cu-rows` > `div.cu-row[role=button][tabIndex=0]` |
| Row cells | `.cu-date` (month + day block), `.cu-name` (`.nm` title with `AiMark`, `CrossSpaceChip`, `ShareMark`; `.id` uid + `.cu-dep`; `.cu-sub-badge` „N ქვე“ (N sub)), `AvatarStack`, `.cu-due(.late/.soon/.none)` relative due date (`dueRel`, `utms-views.jsx:530-532`), KPI, budget, `.cu-prog` (`.bar[role=progressbar]` with `aria-valuenow`; at 0% it shows `.cu-pz` „არ დაწყ.“, an abbreviation of "not started"), `.cu-acts` (`TaskActions`) |
| States | `:hover`; `.rlate` (overdue); Enter / Space open the card; collapsed groups; page size 20 with a „კიდევ N-ის ჩვენება“ (show N more) button `.cu-more`; quick add `.cu-add` → `.cu-newrow` input (Enter saves, Esc cancels) |
| CSS | `utms.css:430-465`, 1750-1768, 1855-1922; responsive column hiding 974-977 and M9 |

### Kanban column and card (`KanbanView`)

| | |
|---|---|
| Component | `KanbanView` — `utms-views.jsx:670`. Props `tasks`, `onNav`, `cols`. Transition rules `KAN_MOVES` / `kanRule` / `kanApply` (`utms-views.jsx:645-669`) |
| Column | `section.kan-col[aria-label=<status>]` (`--kc`) > `.kh` (`.ti` dot + label, `.ct` count) > cards; empty column shows `.kan-empty` „ცარიელია“ (empty). During a drag: `.drop-src`, `.drop-ok`, `.drop-ok.over`, `.drop-no`, plus a hint `.kan-why(.ok)` „ჩააგდე აქ · შემსრულებელი/კურატორი“ (drop here · owner/curator) or the reason it is blocked |
| Card | `button.kan-card(.dragging)(.locked)[draggable]` > `.kid` uid, `.knm` title, `.ktags` (`SpacePill`, high priority, cross-space, share mark), `.bar`, `.kmeta` (KPI + `AvatarStack`) |
| Behaviour | HTML5 drag and drop (**mouse only**). An invalid drop shows the toast „ვერ გადავიდა — &lt;reason&gt;“ (could not move — reason). A valid drop shows the toast `<uid> → <status>` with **undo**. Curator-only moves are checked against `UTMS_ME` (`utms-views.jsx:655`) |
| CSS | `utms.css:466-481`, 1315-1318, 1779-1784 (scroll snap); drag states `utms-motion.css:102-110`. Column titles are truncated with an ellipsis (`utms.css:471`, audit F24) |

### Gantt bar and today line (`GanttView`)

| | |
|---|---|
| Component | `GanttView` — `utms-views.jsx:731`. Props `tasks`, `onNav` |
| Markup | `.gantt-wrap` > `.gantt-row.head` (`.lbl` „დასახელება“ (name), `.tl` with **hard-coded** months „ოქტ. … მარ.“ (Oct … Mar), `utms-views.jsx:742`) > `.gantt-row` > `.lbl(.sub)` (uid + name, `↳` for children) + `.track` (6 `.cell`s, `button.gbar` positioned by `left` / `width`, coloured by status, `.pp` progress overlay, `.lbltext` percent; `.gbar-none` „ვადა არ არის“ (no due date)) |
| Today line | `span.gantt-today[aria-hidden]` at `dateToPct(GANTT_TODAY)` on every row; the „დღეს“ (today) pill is drawn by `::before` on the second row only (`utms.css:504-505`) |
| A11y | `gbar` has an `aria-label` with title, start, end and progress |
| CSS | `utms.css:483-506`, hover 1939-1947, container query hides the label below 56px |
| Data window | `GANTT_START` 2025-10-01 → `GANTT_END` 2026-03-31, today fixed at 2026-01-14 (`utms-data.jsx:366-368`) |

### Calendar cell and event (`CalendarView`)

| | |
|---|---|
| Component | `CalendarView` — `utms-views.jsx:774`. Prop `onNav` |
| Markup | `.cal-wrap` > `.cal-top` (prev / next `tb-btn.outline.sm` with `aria-label` „წინა თვე“ / „შემდეგი თვე“ (previous / next month), month title, „დღეს“ (today)) > `.cal-dow` (Monday first: „ორშ … კვი“) > `.cal-grid` of 42 `.cal-cell(.out)(.today)` > `.cal-d` day + up to 3 `button.cal-ev` (`--ec` status colour, arrow icon = start, flag icon = due, `title` = „&lt;title&gt; — დაწყება/ვადა“ (start / due)) + `.cal-more` „+N სხვა“ (+N more) > `.cal-legend` |
| CSS | `utms.css:507-527`; touch heights 1792 and 2203 |

### Task card building blocks (`TaskDetailView`)

| | |
|---|---|
| Component | `TaskDetailView` — `utms-views.jsx:921`. Props `taskId`, `onNav`, `onToast`, `role`, `editOn`, `editDirty`, `onDirty`, `onEditStart`, `onEditSave`, `onEditDiscard` |
| Blocks | `.td-bar` (back to space, `EditActions`, `TaskActions bar`); banners; `.td-head` (`--dept` top border, `.dept-chip`, `TitleEdit`, `.badges`); `AiSourceSection`; `OkSuggestBlock` (drafts); `.td-fields(.editing)` > `.td-field` (`.k` label / `.v` value) for owner, `OkWhyField`, curator, start, end, budget (with `.bar`), stakeholders, `OkStrategyField`; `CrossSpaceApproval`; `.td-sub` sub-tasks (`button.sub-row(.done)` with `.cb(.done/.part)` progress check, `StatusPill`) or `.sub-empty`; `DescEditor`; `.td-kpi` > `.kpi-blk(.primary)` > `.kpi-grid` of `.kpi-box(.cur)`, `.bar`, `.kpi-foot` formula; side column `.td-side` with `AttachmentsCard`, `StreamCard` |
| CSS | `utms.css:528-612`, 1078-1148 (editable), 1213-1217 (KPI) |

### Lifecycle action buttons

| | |
|---|---|
| Components | `CuratorDecision` — `utms-views.jsx:15` (pending CR / review: approve / reject); `DraftActivate` — `utms-views.jsx:47` („აქტივაცია“ (activate): draft → pending); `StartImplementation` — `utms-views.jsx:66` („განხორციელების დაწყება“ (start implementation): pending → in progress); `InProgressActions` — `utms-views.jsx:90` (finish → pending approval / cancel → suspended) |
| CSS | `.cur-acts(.end)`, `.act-ico` with a hover/focus-within `.tip` (`utms.css:552-558`), buttons `.tb-btn.sm.ok` / `.no` |

### CrossSpaceApproval (approval stepper)

| | |
|---|---|
| Component | `CrossSpaceApproval` — `utms-views.jsx:127`. Prop `t` |
| Markup | `section.cs-approval[aria-label="ორეტაპიანი დამტკიცება"]` (two-stage approval) > `ol.cs-steps` > `li.cs-step(.done/.active/.wait)` (declaration → stage 1 „რევიზია“ (review) → stage 2 „დამტკიცება“ (approval)), optional line-manager row `.cs-mgrline`, note `.cs-note` |
| CSS | `utms.css:613-647` |

### SubTaskAdd

| | |
|---|---|
| Component | `SubTaskAdd` — `utms-views.jsx:844`. Props `parent`, `onDone`, `onCancel` |
| Markup | `.sub-add` > `.sa-grid` of `.field-group`s (title, space, owner, dates, KPI) > `.sa-acts` |

### AttachmentsCard and StreamCard

| | |
|---|---|
| Components | `AttachmentsCard` — `utms-task-panels.jsx:233`; `CommentsBody` — `utms-task-panels.jsx:442`; `ActivityBody` — `utms-task-panels.jsx:501`; `StreamCard` — `utms-task-panels.jsx:519` |
| Attachments | `.card` > `.file-row` (`.ext`, `.fn` name with tooltip, version chip `.vchip`, ⋯ menu `.drop.right.fm-menu`), version history `.fver-list`, drawer form (file, name, note of at least 3 characters). Empty: `.side-empty` „დანართი ჯერ არ არის“ (no attachment yet) |
| Stream | `.tabs.mini[role=tablist]` „კომენტარები“ (comments) / „აქტივობა“ (activity); `.cmt-new` composer; `.cmt` items with edit / delete; `.feed-item` activity log. Empty: „კომენტარი ჯერ არ არის“ (no comment yet) |

### Draft and project cards

| | |
|---|---|
| Components | `DraftsView` — `utms-drafts.jsx:242` („პროექტები“ (projects)); `DraftBoxView` — `utms-drafts.jsx:129` („დრაფტები“ (drafts)); `DraftTicketForm` — `utms-drafts.jsx:53` (`.dt-form`, turn a draft into a ticket); `DraftTicketBanner` — `utms-drafts.jsx:111` |
| CSS | `.dr-grid` > `.dr-card(.sent)` > `.dr-top`, `.dr-id`, `.dr-title`, `.dr-meta`, `.dr-chip`, `.dr-miss`, `.dr-ready`, `.dr-actions` > `.dr-act(.primary)(.locked)(.icon)(.danger)` (`utms.css:726-756`, 1775-1776, 2814-2856). The delete icon turns rose only on `:hover` (`utms.css:751`) |

### Archive cards

| | |
|---|---|
| Components | `ArchiveView` — `utms-archive.jsx:294`; `ArchiveCard` — `utms-archive.jsx:178`; `DeletedCard` — `utms-archive.jsx:263`; `ArchiveBanner` — `utms-archive.jsx:153` |
| CSS | `.ar-card(.del)`, `.ar-top`, `.ar-id`; policy block `.ar-policy` with `.ar-opt(.on)` buttons „მყისიერად / 3 თვე / 6 თვე / 12 თვე“ (immediately / 3 / 6 / 12 months) (`utms-archive.jsx:9-12`, `333-343`; CSS `utms.css:1351-1400`) |

### Search results page

| | |
|---|---|
| Components | `SearchResultsView` — `utms-search.jsx:54`; `SrHi` highlighter — `utms-search.jsx:9` (`<mark className="sr-mark">`) |
| CSS | `.sr-page`, `.sr-row`, `.sr-ic`, `.sr-title`, `.sr-meta`, `.sr-snip`, `.sr-tag` (`utms-search.css`) |
| Filters | category, status, sort (relevance / due), scope (active / all) |

## Messenger

### MessengerTrigger (FAB)

| | |
|---|---|
| Component | `MessengerTrigger` — `utms-messenger.jsx:517`. Prop `onClick` |
| Markup | `button.ai-trigger.ms-trigger[aria-label="მესენჯერი, N წაუკითხავი"]` (messenger, N unread), `title` „მესენჯერი · ჯეიმს ბონდი“ (messenger · James Bond), `.sk` sparkle badge, `.bd` unread count |
| CSS | `.ai-trigger` (`utms.css:686-687`, mobile 1058, 2210, 2352); `.ms-trigger` (`utms-messenger.css:2-5`) |
| States | Hidden while the panel is open and on the `ai` route (`utms-app.jsx:189-191`) |

### MessengerPage

| | |
|---|---|
| Component | `MessengerPage` — `utms-messenger.jsx:612`. Props `onNav`, `onToast`, `role`, `onRole`, `voice` |
| Layout | `.msp(.conv)(.info)` > `.msp-side` (header „AI ასისტენტი“ (AI assistant), `.mx-seg[role=tablist]` „ჩატები“ (chats) / „თიქეთები“ (tickets), `.ms-search`, `ThreadList` / `TicketList`) + `Conversation` + optional `MsInfo`. „Classic“ mode renders `AIChatView`. Pane and info choices persist in `localStorage` (`utms.ms.pane`, `utms.ms.info`) |
| Used | Route `ai` (rail „AI ასისტენტი“, `#/ai`, `#/voice`) |

### Thread list, ticket list, new chat, info pane

| | |
|---|---|
| Components | `ThreadList` — `utms-messenger.jsx:437` (`.ms-list` > `.ms-tr-row`, `.pin`, muted `.mx-mut`, filter chips `.mx-chips[role=tablist]`); `TicketList` — `utms-messenger.jsx:578`; `NewChat` — `utms-messenger.jsx:395` (`.ms-new`); `MsInfo` — `utms-messenger.jsx:528` (`.ms-info`) |

### Conversation and composer

| | |
|---|---|
| Component | `Conversation` — `utms-messenger.jsx:191`. Props `tid`, `onNav`, `compact`, `onBack`, `onExpand`, `onClose`, `onInfo`, `initQ`, `initVoice` |
| Header | `.ms-ch` with `.ms-ib` icon buttons (search, call, voice `.vc-trig` „ხმოვანი…“ (voice) for the agent thread, info) |
| Messages | `.ms-msgs` scroll container (**no live region**) |
| Composer | `.ms-comp` > optional `@` mention list `.ms-mention[role=listbox]`; reply / edit context `.mx-ctx`; attach menu `MxMenu` (photo / file / link); AI menu („დრაფტი ამ ჩატიდან“ (draft from this chat) / „თიქეთი ამ ჩატიდან“ (ticket from this chat)); recording bar `.ms-recbar` (timer + fake waveform); input row `.ms-inrow` (`.ms-ib` clip, mic, input, `@`, AI, `.ms-send`). Placeholder „შეტყობინება · @ბონდი — AI აგენტი“ (message · @Bond — AI agent) or „დაავალე ბონდს…“ (assign to Bond…) |
| Feedback | `.mx-note[role=status]` with optional „დაბრუნება“ (undo); sheets `MxMedia`, `MxHistory`, `MxLightbox`; `CallOverlay`; `VoiceConv` |

### Message bubbles

| | |
|---|---|
| Components | `MsgRow` — `utms-messenger.jsx:103`; `MxMsg` — `utms-messenger-x.jsx:160` (`.mx-bw`, hover actions `.mx-acts`); `MxBody` — `utms-messenger-x.jsx:145` (`.ms-b`, `.ms-b.del`, images `.mx-img`); `MxFile` — `utms-messenger-x.jsx:134`; `VoiceBubble` — `utms-messenger.jsx:70` (`.ms-voice`, transcript `.ms-tr`); `TaskCard` — `utms-messenger.jsx:50` (`.ms-task`); `CallOverlay` — `utms-messenger.jsx:134` (`.ms-call[role=dialog]`) |
| Variants | `.ms-row`, `.ms-row.me` (own), `.ms-row.jb` (agent, with stats `.ms-stats` and quick chips `.ms-chips`), `.head` (first of a run, shows avatar and name), system line `.ms-sys` (calls, membership) |
| Motion | `msMsgIn` / `msBub` (`utms-motion.css:77-78`) |

### AI source on tickets

| | |
|---|---|
| Components | `AiSourceSection` — `utms-messenger.jsx:795` (`.td-sub.ai-src`, collapsible `.ai-src-h`); `AiSourceDrawer` — `utms-messenger.jsx:668`; `AiSourceContent` — `utms-messenger.jsx:699` (`.aisd-*`, transcript `blockquote.aisd-q`); `AiFromDetail` — `utms-messenger.jsx:754` (`.ai-fd`, `.ai-fd-ok[role=status]`, `.ai-fd-deny`) |

## AI assistant (classic view) and AI blocks

### AIChatView

| | |
|---|---|
| Component | `AIChatView` — `utms-ai.jsx:551`. Props `onNav`, `onToast`, `role`, `onRole` |
| Layout | `.aiw` > `.aiw-main` > `.aiw-head` (gateway chip `.aiw-mode` „on-prem · PII ✓“, `utms-ai.jsx:760`) > `.aiw-scroll` > `.aiw-thread` > `.aiw-turn` (`.aiw-av`, `.aiw-bub`, block stack `.aiw-stack`) > composer `.aiw-comp` (`.aiw-inp`, slash menu `.aiw-slash`, suggestion chips `.aiw-chips`); history page `.aiw-hpage` / `.aiw-hrow` |
| States | Thinking: `.aiw-bub.thinking` with the Lottie robot `AIThinkBot` (`utms-ai.jsx:15`, `lottie/ai-robot.json`) and „ვამუშავებ…“ (processing…) (`utms-ai.jsx:776-777`). Applied / declined proposals. The journal entry offers undo |
| Data | Capabilities `AI_CAPS` (`utms-ai.jsx:45`), slash commands `AI_SLASH` (`utms-ai.jsx:61`), intent engine `aiPlan` (`utms-ai.jsx:147`) |

### AI generative blocks (`utms-ai-blocks.jsx`)

| Component | Line | Classes | Props / behaviour |
|---|---|---|---|
| `AiCard` | 4 | `.aiw-card(.tone)` > `header` (`.ic`, `.ti`) + `.bd` | `icon`, `title`, `meta`, `tone`, `children` |
| `AiText` | 15 | `.aiw-bub` | `md`: only `**bold**` is parsed |
| `AiNone` | 20 | `.aiw-none` | `text` (empty result) |
| `AiRows` | 23 | `.aiw-rows` > `button.aiw-row` (`.sp`, `.tx`, `StatusPill`, `.pg`, `.go`), `.aiw-more` | `items`, `onNav`, `empty`, `cap` |
| `AiRiskRows` | 43 | `.aiw-row.risk.<sev>` | `items[{t,why,sev}]`, `onNav` |
| `AiStats` | 60 | `.aiw-stats` > `.aiw-stat` | `items[{k,v,d}]` |
| `AiBars` | 72 | `.aiw-bars` > `.aiw-brow` | `rows[{k,v,t,c}]` |
| `AiDiff` | 88 | `.aiw-diff` > `.aiw-drow` | `changes[{label,from,to}]` |
| `AiGate` | 102 | `.aiw-gate` / `.aiw-done` / `.aiw-deny` | `deny`, `done`, `doneLabel`, `applyLabel`, `onApply`, `onCancel`, `disabled`, `hint`. Buttons „უარი“ (decline) / „დადასტურება“ (confirm). Done: „შესრულებულია — ჟურნალში დაფიქსირდა“ (done — recorded in the log) |
| `AiNumEdit` | 119 | `.aiw-num` (`.st` −/+ steppers, `.pv` before → after) | `b`, `done`, `onApply`, `onCancel` |
| `AiConfirm` | 145 | `.aiw-p`, `.aiw-list`, `.aiw-warn` | `b`, `done`, `onApply`, `onCancel` |
| `AiPick` | 156 | `.aiw-opts[role=radiogroup]` > `.aiw-opt[role=radio](.on)` | `b`, `done`, `onApply`, `onCancel` |
| `AiTaskForm` | 177 | `.aiw-form` of `.field-group`s | Editable task proposal; owner = curator warning |
| `AiCaps` | 254 | `.aiw-caps` > `.aiw-cap` | Capability grid; `onPick(example)` |
| `AiRoles` | 268 | — | Role picker block (`b`, `onPick`, `role`) |
| `AiLinks` | 286 | — | Link list |
| `AiReceipt` | 295 | receipt card with `.aiw-list`, `.aiw-act` | „ბარათის გახსნა“ (open card), „გაუქმება“ (undo) while the entry is revertible |

## Voice UI (`utms-voice.jsx`)

### VoiceConv (voice conversation dialog)

| | |
|---|---|
| Component | `VoiceConv` — `utms-voice.jsx:208`. Props `onClose`, `onNav` |
| Phases | `setup` → `live` → `handoff` → `done` |
| Setup | `.vc-setup`: intro, model picker `VcModePick`, hybrid note `.vc-hyb`, switch „პასუხების ხმით წაკითხვა“ (read answers aloud), persona row, deny box `.vc-deny[role=alert]`, prototype note `.vc-proto`, „საუბრის დაწყება“ (start conversation) `.tb-btn.vc-go` (focused on open) |
| Live | Header `.vc-h` with orb `.vc-orb(.speak/.think/.hear)` and status in an `aria-live="polite"` span (for example „&lt;model&gt; ფიქრობს…“ (thinking), „გისმენ…“ (listening), „შენი ჯერია“ (your turn)) plus a timer; tabs `.vc-tabs[role=tablist]` „საუბარი“ (talk) / „შეთანხმება N/7“ (agreement); transcript `.vc-lines` > `.vc-ln.ai/.me` (typewriter `.vc-caret`, thinking dots); composer `.vc-comp` (suggested reply `.vc-sug`, `.vc-mic(.on)[aria-pressed]`, text input, send); agreement card `aside.vc-card` (`.vc-kv` fields with required `*`, `.fl` flash on fill, `.vc-okx` org-knowledge hints, `.vc-kbused`); button „შევთანხმდით“ (we agree) `.vc-agree` |
| Handoff and done | `.vc-hand[role=status]` „თიქეთის AI ქმნის დრაფტს…“ (ticket AI is creating a draft…), then `.vc-done[role=status]` with links |
| Keyboard | Esc closes (`utms-voice.jsx:344`) |
| Entry | Agent thread header button `.vc-trig` (`utms-messenger.jsx:304`), `#/voice` |

### Voice settings and knowledge panels

| Component | Line | Notes |
|---|---|---|
| `VcMark` | 187 | Model glyph: `.vc-mark.claude` / `.gemini` / `.hybrid` (C / G) |
| `VcModePick` | 190 | `.vc-modes[role=radiogroup]` > `.vc-mode[role=radio](.on)(.off)`; disabled modes read „ადმინისტრატორმა გამორთო“ (disabled by the administrator) |
| `VcModesCard` | 458 | Settings › AI Gateway: which voice modes are allowed, plus the default |
| `KnowledgePanel` | 488 | Settings › „AI ცოდნა“ (AI knowledge): `.kb-card`, flow diagram `.kb-flow`, filter `.kb-flt` (`.f-btn[aria-pressed]`), list `.kb-list[role=list]` > `.kb-row` with edit / delete. Read-only note `.grp-lock` for non-admins. Text entries only, no file upload |
| `OrgPanel` | 590 | Org structure tree (faculty → department → unit): `.ost-*`, form `.ost-form`, delete warning `.ost-warn[role=alert]` |

## Org knowledge upload and preview (`utms-orgknow.jsx`)

| Component | Line | Classes | Notes |
|---|---|---|---|
| `OrgKnowPanel` | 834 | `.okn`, `.okn-head`, `.okn-flow`, `.okn-tabs[role=tablist]` | Settings › „ორგ. ცოდნა“ (org knowledge). Props `role`, `onToast`, `tab`, `focus`. Four tabs: structure, unit functions, staff duties, strategy and action plan |
| `OknBar` | 531 | `.okn-bar`, `.okn-last`, `.okn-hint`, `.okv` version list (`.okv-row(.cur)`, `.okv-cur`) | „ატვირთვა“ (upload, admin only), „CSV შაბლონი“ (CSV template), „ვერსიები N“ (versions); restore / delete version with undo toast; inline confirm „წაშლა / არა“ (delete / no) |
| `OknPreview` | 501 | `.okp[role=region]`, `.okp-h`, `.okp-found` „AI-მ იპოვა N ჩანაწერი“ (AI found N records), `.okp-sim`, `.okp-err[role=alert]`, `.okp-grp.add/.chg/.del/.warn` | Diff preview before applying: „დაემატება / შეიცვლება / წაიშლება“ (will be added / changed / removed); „გაუქმება“ (cancel) / „გამოყენება“ (apply) |
| `OkDocUpload` | 597 | `.tb-btn.icon` + `.ok-docpv` | Per-unit / per-person document upload (`.txt,.csv,.json,.docx,.pdf`) |
| `OkDutyList` | 609 | `.okd`, `.okd-l`, `.okd-e` | Inline-editable duty list |
| `OkUnitsTab` / `OkPeopleTab` / `OkStrategyTab` | 642 / 670 / 720 | `.okt`, `.grp-tools`, `.kb-flt` | Tab bodies |
| `OkActionSelect` | 491 | `USelect` | Strategy action picker: „— სტრატეგიასთან კავშირის გარეშე —“ (no strategy link) |
| `OkSuggestBlock` | 869 | `.oks-blk`, `.oks-bh`, `.oks-src`, `.oks-ro`, `.oks-none` | Ticket-AI suggestions on a draft (owner, re-route, wording, due date, strategy link) |
| `OkWhyField` / `OkStrategyField` | 1009 / 1019 | `.td-field` > `.v.ok-why` / `.v.ok-sf` | „რატომ ეს შემსრულებელი“ (why this owner) and strategy field on the task card |
| `OkDraftLine` | 1042 | `.ok-dl` | One-line strategy hint in draft lists |

## Share and access UI (`utms-share.jsx`)

| Component | Line | Classes | Notes |
|---|---|---|---|
| `ShAccessPanel` | 1016 | `.okn.sh`, `.okn-head`, `.sh-intro`, `.okn-tabs[role=tablist]` | Settings › „წვდომა და ასისტენტი“ (access and assistant). Tabs `SH_TABS` (`utms-share.jsx:626-631`): „ხალხი და წვდომა“ (people and access), „წაშლის დასტური და წაშლილები“ (delete approval and trash), „ჟურნალი“ (log), „ბექაფი“ (backup). Also holds the prototype act-as `USelect` (`utms-share.jsx:1037`) |
| `ShPeopleTab` | 688 | `.sh-card`, `.sh-list` | Links with three switches each; invite / accept / decline / stop; inline confirm `.sh-confirm[role=alert]` |
| `ShAddForm` | 642 | `.sh-add`, `.sh-add-row`, `.sh-kind[role=radiogroup]` | Invite someone, choosing the relationship type |
| `ShApprovalsTab` | 796 | `.sh-item` | Pending delete requests (approve / reject) and trash (restore, days left) |
| `ShLogTab` | 853 | `.sh-log-f` (`.f-btn` filters) | Activity log |
| `ShBackupTab` | 956 | `.sh-card`, `.sh-err[role=alert]` | Backup list, „ბექაფის შექმნა ახლა“ (back up now), JSON download, restore from list or file |
| `ShRestoreDialog` | 892 | `.modal`, `.sh-dl` diff | Restore preview + confirm. **The only modal with a focus trap and focus restore** |
| `ShWhose` | 530 | `.sh-whose`, `.sh-whose-sel` | „ვისი სამუშაო“ (whose work) switcher in page headers |
| `ShWhoseBanner` | 545 | `.sh-banner[role=status]` | Shown while viewing someone else's work |
| `SharePendingBanner` | 563 | `.ed-banner.sh-pend-banner` | On a task that has a pending delete request |
| `ShNotifActs` | 586 | `.sh-n-acts`, `.sh-n-done` | Inline accept / decline on notification rows |
| `ShActAsBar` | 612 | `.sh-actas[role=status]` | Prototype-only: „პროტოტიპი: შესული ხარ როგორც …“ (prototype: you are signed in as …) + „თამარზე დაბრუნება“ (back to Tamar) |
| `ShSwitch` | 633 | `.sh-sw(.dis)` | Labelled switch with hint |

## Dashboard widgets and analytics charts

### DashboardView and DbWidget

| | |
|---|---|
| Components | `DashboardView` — `utms-dashboard.jsx:133` (props `onNav`, `role`); `DbWidget` — `utms-dashboard.jsx:597` (props `id`, `D` data, `S` scope, `role`, `onNav`); `DbSubTasks` — `utms-dashboard.jsx:564` |
| Catalogue | Metrics `DB_METRICS` (`utms-dashboard.jsx:6-18`); widgets `DB_WIDGETS` (`utms-dashboard.jsx:22-37`): `mytasks`, `attention`, `deadlines`, `ai`, `kpi`, `spaces`, `budget`, `team`, `feed`, `portfolio`, `system`, `status`, `subdrafts`, `subtasks`; role presets `DB_PRESETS` (`utms-dashboard.jsx:40-`) |
| KPI tile | `.stat-card.an-tile` (`--tone` per metric from `DB_TONE`, `utms-dashboard.jsx:20`) > `.top` (`.lbl`, `.ic`) > `.val` + `.u` unit > `.delta`. CSS `utms.css:392-409`, 1302-1306 (coloured top edge), 1724-1729, 2725-2727 |
| Widget frame | `.an-grid` (2 columns, `align-items:stretch`, `utms.css:803-804`) > `.an-w(.full)(.edit)(.dragging)` > edit bar `.an-wc` (drag handle, title, `.sz` half / full buttons, `.cl` hide) or `.an-exp` „სრულ ეკრანზე“ (full screen) → `.wf-modal` |
| Edit flow | Edit mode uses `EditDock`; block library modal; reset „გადატვირთვა“ (reset); saved views and role defaults (`localStorage` `utms.dashboard.*`). Drag to reorder (mouse) |
| Chart primitives | No chart library; everything is hand-made: `.spark` bar sparkline (`utms.css:304-305`), `.db-stack` stacked bar + `.db-leg`, `.bar` progress, `.db-svc` service rows, `.db-big` big numbers, AI insight card `.ai-insight` with `.ai-sig` signals (`utms-dashboard.jsx:673-687`, `utms.css:649`) |

### AnalyticsView and AnWidget

| | |
|---|---|
| Components | `AnalyticsView` — `utms-analytics.jsx:70` (prop `onNav`); `AnWidget` — `utms-analytics.jsx:477` (`id`, `D`, `onNav`); `Stat` — `utms-analytics.jsx:748`; `AnShareModal` — `utms-analytics-views.jsx:60`; `AnViewsManager` — `utms-analytics-views.jsx:207` |
| Widgets | `AN_WIDGETS` (`utms-analytics.jsx:20-33`): `ai`, `status`, `trend` (16-week KPI line), `heatmap` (space × month, `heatColor` / `heatText` at 461-462), `budget`, `cr`, `risk`, `team`, `tags`, `funnel`, `kpitable`, `snapshots`. Presets `AN_PRESETS` (`utms-analytics.jsx:35`): „სრული ხედი“ (full view), „რექტორატი“ (rector's office), „დეკანატი“ (dean's office), „ფინანსური“ (finance), „მინიმალური“ (minimal) |
| Classes | `.an-bar`, `.an-drop-wrap`, `.an-vpick`, `.an-drop-row[role=option][tabIndex=0]`, `.an-kpis`, `.an-grid`, `.an-w`, `.an-empty` (`utms.css:757-875`) |

## Settings building blocks

| Component | Line | Classes | Notes |
|---|---|---|---|
| `SettingsView` | `utms-settings.jsx:134` | `.set-body`, `.set-grid`, `.card.set-nav` | Sections (`utms-settings.jsx:145-155`): access, spaces, AI Gateway, „AI ცოდნა“ (AI knowledge), „ორგ. ცოდნა“ (org knowledge), users, RBAC, notifications, security, integration (IdP), system log |
| `SetRow` | `utms-settings.jsx:13` | `.set-row` > `.tx` (`.t`, `.d`) + `.rc` | Label / control row |
| `SecHead` | `utms-settings.jsx:26` | `.card-h` | Card header with spec reference (`§7.6`, …) |
| `MePanel` | `utms-settings.jsx:34` | `.card` | Personal profile |
| `SpacesPanel` / `NewSpaceDrawer` | 338 / 204 | `.set-sp-row`; drawer `.modal` | Space list with trash; create / edit drawer |
| `AIGatewayPanel` / `FeatureToggle` | 430 / 507 | `.card` | Provider, residency, limits, features |
| `UsersPanel` / `InviteModal` / `StdDefaults` | 663 / 547 / 645 | `.inv-modal`, `.inv-sent[role=status][aria-live]`, `.inv-defs[aria-live]` | Users table, invite, default preferences |
| `RBACPanel` | 856 | `.card` | Role matrix with edit mode |
| `NotifPanel` / `RuleToggle` / `ChanRow` | 989 / 983 / 1034 | `.card` | Notification rules and channels |
| `SecurityPanel` | 1040 | `.card` | Session, transport, backup and snapshot |
| `IdPPanel` | 1093 | `.card` | SSO protocol, user sync, deployment |
| `GroupsPanel` / `GroupModal` | `utms-groups.jsx:240` / 120 | `.grp-info`, `.grp-lock`, `.grp-tools`, `.grp-modal` | User groups |
| `AiAccessPanel` / `AiRuleChip` / `AiTargetPicker` | `utms-groups.jsx:430` / 370 / 379 | `.grp-chip`, `.shp-opt` | Who may create AI tickets, from which sources, for whom |
| `AuditLogPanel` / `AlConfirm` / `AlDiff` / `AlSetRow` | `utms-audit.jsx:152` / 116 / 98 / 94 | `.al-*`, `.al-live(.on)[aria-pressed]` | System log with Live feed, filters, pin, export, trash, policy |

## Prototype-only controls

### DatasetSwitch (test-data switcher)

| | |
|---|---|
| Component | `DatasetSwitch` — `utms-dataset.jsx:168`. Rendered inside `RoleSwitch` (`utms-shared.jsx:348`) |
| Markup | `.rp-theme.ds-sw[role=radiogroup][aria-label="სატესტო მონაცემები"]` (test data) > `.ds-b[role=radio](.on)(.err)` for modes „ნორმ.“ (normal), „150“, „300“, „ცარიელი“ (empty), „შეცდომა“ (error). In error mode a second row picks „კავშირი / 500 / 403 / ვადა“ (network / 500 / 403 / timeout) |
| Behaviour | Writes `localStorage['utms.dataset.v1']` / `['utms.dataset.err.v1']` and **reloads the page** (`setDataset`, `utms-dataset.jsx:25-28`). 150 and 300 add deterministic generated tasks (`dsGenerate`, `utms-dataset.jsx:31-105`) |
| Do not build | Replace it with real loading, empty and error states driven by the API |

### DatasetBadge

| | |
|---|---|
| Component | `DatasetBadge` — `utms-dataset.jsx:181`. Shown in the topbar when the mode is not normal |
| Markup | `.ds-badge(.err)` „ტესტი · &lt;mode&gt;“ (test · mode) or „შეცდომა · &lt;code&gt;“ (error · code), with an × button `aria-label` „ნორმალურ რეჟიმზე დაბრუნება“ (back to normal mode) |
