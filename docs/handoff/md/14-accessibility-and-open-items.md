# Accessibility and open items

The target for the production build is **WCAG 2.2 AA**. The prototype's UX audit used Nielsen's 10 heuristics plus WCAG 2.2 AA (`reference/utms-product-brief.ka.md:28`).

This chapter covers three things:
- what the prototype already implements, with `file:line`;
- where it falls short of AA;
- the audit findings and product questions that are still open.

Georgian strings are quoted from the code with an English gloss. In this chapter, `utms.md` always means the product doc `reference/utms-product-brief.ka.md`.

## Accessibility as implemented

### Language and landmarks

- **Page language.** `<html lang="ka">` (`UTMS Dashboard.html:2`). User zoom is not blocked: the viewport meta has no `maximum-scale` (`UTMS Dashboard.html:6`).
- **Landmarks.**
  - Navigation rail: `aside[aria-label="მთავარი ნავიგაცია"]` (main navigation) (`utms-shared.jsx:405`), containing `nav[aria-label="განყოფილებები"]` (sections) (`utms-shared.jsx:408`).
  - Topbar: `header.topbar`, with the breadcrumb `nav[aria-label="მდებარეობა"]` (location) (`utms-shared.jsx:522`).
  - Content: `main#main` (`utms-app.jsx:181`).
- **Current page.** Shown with `aria-current="page"` on rail items (`utms-shared.jsx:382`, `:395`).

### Skip link

- `<a className="skip" href="#main">გადასვლა მთავარ შიგთავსზე</a>` (skip to main content) is the first focusable element (`utms-app.jsx:173`).
- It sits off-screen and slides in on `:focus` (`utms.css:125-126`).
- Its target is `<main id="main" tabIndex={-1}>` (`utms-app.jsx:181`), so `main` can take focus.

### Focus visibility

- `:focus{outline:none}` is paired with `:focus-visible{outline:2px solid var(--primary); outline-offset:2px}` (`utms.css:121-122`). Inside the dark rail the outline uses `--accent-2` (`utms.css:123`).
- Inputs add a 3px `--focus` ring on `:focus` (`utms.css:707`).
- Icon-button tooltips appear on `:focus-visible` as well as hover (`utms.css:1693-1694`).

### Live regions and status messages

- **Toasts.**
  - The toast container is always mounted as `<div aria-live="polite" role="status">` (`utms-app.jsx:186-188`), so every toast is announced.
  - The undo action is a real `<button>` „დაბრუნება“ (undo) inside the toast.
  - Error toasts (`tone:'err'`) go through the same polite region; only the dot turns rose (`utms-states.css:25`).
- **Other polite or status regions:**
  - voice-dialog status line (`utms-voice.jsx:349`, `aria-live="polite"`);
  - invite confirmation `.inv-sent` (`utms-settings.jsx:743`) and defaults `.inv-defs` (`utms-settings.jsx:650`);
  - messenger notes `.mx-note[role=status]` (`utms-messenger.jsx:385`);
  - share banners (`utms-share.jsx:551`, `:617`);
  - voice handoff and done (`utms-voice.jsx:435`, `:437`).
- **Alerts (`role="alert"`):**
  - error `UtStateBox` (`utms-dataset.jsx:113`);
  - upload preview error (`utms-orgknow.jsx:515`);
  - backup file error (`utms-share.jsx:993`);
  - inline delete confirmations (`utms-drafts.jsx:219`, `utms-settings.jsx:391`, `utms-share.jsx:761`);
  - voice deny (`utms-voice.jsx:366`).
- **Busy state.** The retry skeleton is marked `aria-busy="true"` with `aria-label` „იტვირთება“ (loading) (`utms-dataset.jsx:129`).
- **Not announced.** The messenger thread `.ms-msgs` (`utms-messenger.jsx:330`) and the AI thread have **no live region**, so incoming replies are not announced (audit F13).

### Focus management

- **Popovers and menus.**
  - Esc closes them through the `useEsc` hook (`utms-shared.jsx:6-13`).
  - A global Esc also closes the mobile sidebar, the AI panel and the new-task drawer (`utms-app.jsx:109-113`).
- **`USelect`.** Returns focus to its trigger on close (`utms-shared.jsx:675`) and supports full keyboard use (`utms-shared.jsx:695-709`).
- **Search.** ⌘K / Ctrl+K moves focus into the search box (`utms-shared.jsx:147`).
- **Dialog focus.**
  - `ShRestoreDialog` is the **only** dialog that traps Tab, focuses its first enabled footer button and restores focus on close (`utms-share.jsx:896-910`).
  - `VoiceConv` focuses its start button on open (`utms-voice.jsx:236`).
  - The other dialogs only `autoFocus` a first field, for example `utms-actions.jsx:164`, `utms-groups.jsx:76` and `utms-settings.jsx:591`.
  - None of them return focus to the opener.
- **Hidden panels.** Closed drawers and modals are made `inert` and `aria-hidden` (for example `utms-views.jsx:1345`, `utms-views.jsx:1231`). The collapsed mobile sidebar is `inert` (`utms-shared.jsx:405`, `utms-app.jsx:174`).
- **Route changes.** `nav()` only scrolls `.content` to the top (`utms-app.jsx:115-126`). It does not move focus to `main` and does not update `document.title`, which stays „UTMS — Dashboard Prototype“ (`UTMS Dashboard.html:7`).

### Roles and ARIA on composite widgets

- **Tabs.** `role="tablist"` / `role="tab"` / `aria-selected` are used in 11 places, for example:
  - the list / Kanban / Gantt switcher (`utms-views.jsx:328-332`);
  - the comments / activity tabs (`utms-task-panels.jsx:524`);
  - messenger chats / tickets (`utms-messenger.jsx:635`);
  - the voice tabs (`utms-voice.jsx:375`);
  - the org-knowledge and access tabs (`utms-orgknow.jsx:851`, `utms-share.jsx:1043`).

  None of them has `role="tabpanel"` or `aria-controls`, and there is no arrow-key roving: each tab is its own Tab stop.
- **Toggle groups.** These correctly use `role="group"` plus `aria-pressed` instead of tabs:
  - scope „ჩემი / გუნდი“ (mine / team) (`utms-views.jsx:323-326`);
  - the status panels (`utms-views.jsx:337-355`);
  - archive and notification filters (`utms-archive.jsx:325-329`, `utms-notifications.jsx:26-29`);
  - Live in the audit log (`utms-audit.jsx:231`);
  - the voice mic (`utms-voice.jsx:396`).
- **Switches.** Built as `<button role="switch" aria-checked>`:
  - `Toggle` (`utms-settings.jsx:7-11`), `AlSwitch` (`utms-audit.jsx:91-92`), `ShSwitch` (`utms-share.jsx:633-640`), and the voice read-aloud switch (`utms-voice.jsx:362`).
  - When no `label` is passed, `Toggle` falls back to `aria-label` „ჩართულია“ / „გამორთულია“ (on / off). That names the state, not the purpose. `RuleToggle` and `ChanRow` (`utms-settings.jsx:983-986`, `:1034-1037`) hit this case.
  - The visible row title is not linked to the switch.
- **Radio groups.** Built as `role="radiogroup"` plus `role="radio" aria-checked`:
  - theme picker (`utms-shared.jsx:341-346`);
  - test-data switcher (`utms-dataset.jsx:169-176`);
  - voice model picker (`utms-voice.jsx:192-204`);
  - AI choice block (`utms-ai-blocks.jsx:161`);
  - messenger (`utms-messenger.jsx:776`);
  - share relationship type (`utms-share.jsx:667`).

  There is no arrow-key navigation: each radio is a separate Tab stop.
- **Combobox / listbox.**
  - `USelect` is complete: `role="combobox"`, `aria-expanded`, `aria-controls`, `aria-activedescendant`, and options with `aria-selected` / `aria-disabled` (`utms-shared.jsx:724-744`).
  - `TopSearch` declares `role="combobox"` and `role="listbox"`, but its options are plain buttons that cannot be reached with the arrow keys, and every option reports `aria-selected="false"` (`utms-shared.jsx:184-213`).
  - `Dropdown` declares `role="listbox"` without listbox keyboard behaviour (`utms-views.jsx:206-215`).
- **Menus.** The profile, org and task-action menus use `role="menu"` / `role="menuitem"` (`utms-shared.jsx:269-272`, `:333`, `utms-actions.jsx:275-279`), again without arrow keys.
- **Names.**
  - Icons are `aria-hidden` (`utms-shared.jsx:78`).
  - Icon-only buttons carry `aria-label`. For example, the bell says „შეტყობინებები — N წაუკითხავი“ (notifications — N unread) (`utms-shared.jsx:539`), and the messenger FAB says „მესენჯერი, N წაუკითხავი“ (messenger, N unread) (`utms-messenger.jsx:521`).
  - Avatar stacks add an `.sr-only` list of names (`utms-shared.jsx:121`).
  - List progress bars are `role="progressbar"` with values (`utms-views.jsx:606-607`); Kanban and KPI bars are not.
  - Gantt bars have descriptive `aria-label`s (`utms-views.jsx:759`).
- **Clickable rows.** List rows are `div[role=button][tabIndex=0]` with Enter / Space (`utms-views.jsx:575-578`). Each row also contains the `TaskActions` button, so one interactive element sits inside another.
- **Drag and drop.**
  - Kanban uses mouse-only HTML5 drag and drop (`utms-views.jsx:702-706`). The keyboard route to change a status is the status menu on the task card (`StatusEditor`, `utms-task-panels.jsx:45`).
  - Dashboard and analytics widgets reorder by drag only. Widget size has buttons (`utms-dashboard.jsx:441-455`).

### Text size (12px minimum)

- The rule "text at least 12px" was adopted in the audit pass (handover `docs/knowledge/seu-dashboard-clickup.md:39`). Body text is 14px (`utms.css:109`).
- The CSS still has many declarations below 12px:

  | File | Declarations below 12px |
  |---|---|
  | `utms.css` | 31 |
  | `utms-orgknow.css` | 12 |
  | `utms-voice.css` | 11 |
  | `utms-share.css` | 10 |
  | `utms-states.css`, `utms-audit.css`, `utms-messenger.css`, `utms-messenger-x.css` | 1 each |

- Examples:
  - `.kbd` 10px (`utms.css:169`);
  - `.tabs.mini .tab .n` 10px (`utms.css:319`);
  - the Gantt „დღეს“ (today) label 9.5px (`utms.css:505`);
  - avatar initials 8px (`utms.css:596`, `:610`, `:636`);
  - the voice transcript header 11.5px (`utms-voice.css:77`).
- Many of these are initials or counters, but not all. **Treat 12px as a hard floor in the rebuild.**

### Motion

- **Global reduce rule.** `@media (prefers-reduced-motion:reduce)` cuts every animation and transition to 0.01 ms (`utms.css:127`).
- **Script layer.** `utms-motion.js` returns immediately when reduced motion is set (`utms-motion.js:2`).
- **Per-component rules:**
  - toast and modals (`utms-motion.css:112`);
  - messenger and AI threads (`utms-motion.css:92`);
  - messenger extras (`utms-messenger-x.css:140`);
  - skeleton shimmer (`utms-states.css:24`);
  - onboarding (`utms.css:2440`, `:2503`);
  - `USelect` (`utms.css:2865`);
  - AI source chevron (`utms-messenger.css:274`).
- **Transform/opacity rule.** "Animate only with transform" is stated in the handover (`:39`). The code mostly animates `transform` and `opacity`, but there are exceptions:
  - `filter: blur()` in keyframes (`utms-motion.css:13`, `:37-38`, `:61-67`, `:78`, and the Web Animations in `utms-motion.js:54`, `:75`, `:119`, `:259`);
  - `backdrop-filter` transitions on `.modal-overlay` (`utms-motion.css:4-5`);
  - `color` animation (`utms-motion.js:186-187`);
  - `stroke-dashoffset` (`utms-motion.js:93`);
  - `grid-template-columns` on sidebar resize (`utms.css:1407`);
  - `filter` / `box-shadow` on Gantt hover (`utms.css:1946`).

  Keep the rebuild to transform and opacity.

### Colour contrast

- **Contrast in the code.**
  - White initials on light avatar colours get a 38% black overlay "≥4.5:1" (`utms.css:2719-2720`).
  - The overdue date block keeps AA text over a softened background (`utms.css:1956-1958`).
  - Neutral counts versus filled "needs action" badges follow audit F11 (`utms.css:1770-1772`).
- **Ratios we computed** from the token hex values (not stated in the code):

  | Pair | Ratio |
  |---|---|
  | Light `--muted #5E6879` on `--panel #FFFFFF` | 5.63:1 |
  | Light `--muted` on `--bg #EDEFF4` | 4.89:1 |
  | Light `--muted-2 #59626F` on `--panel-2 #F3F5F8` | 5.65:1 |
  | White on `--primary #0E2A5E` | 13.89:1 |
  | `--on-accent #261500` on `--accent #F2AE1F` | 9.12:1 |
  | `--accent-deep #855A00` on `--accent-soft #FDF1D2` | 5.40:1 |
  | `--rose-ink` / `--amber-ink` / `--green-ink` on their `*-soft` | 6.06 / 5.04 / 5.22:1 |
  | Dark v4 `--muted #A29D93` on `--panel #131315` | 6.88:1 |
  | White on raw avatar `#F59E0B` **without** the overlay | 2.15:1 (fails; the overlay brings it to 5.14:1) |
  | White on the messenger unread badge `#C62A2F` | 5.57:1 |

- **Colour as the only signal.** Status always has a text label (pills, Kanban column titles, calendar legend). Two exceptions:
  - space icons on the rail use two-letter initials that collide (FAC.CS and FAC.BIZ both show „FA“), so only colour tells them apart (audit F25, `utms-shared.jsx:398`);
  - department colour is the left edge of list rows (`utms.css:1873`), and in `light` it reuses the amber that elsewhere means warning (audit F22).

### Georgian font rule

- **Owner rule (`CLAUDE.md:4`).** Georgian must never render in a system font. Every font stack names „Noto Sans Georgian“ (serif stacks: „Noto Serif Georgian“) before the generic family, and every HTML page links `ka-fallback.css`.
- **The fallback file.** `ka-fallback.css` declares both Noto families from `fonts/*.woff2`. It uses `font-display:swap` and a Georgian-only `unicode-range`, so Latin keeps its own face (`ka-fallback.css:4-5`). Licence: `LICENSES/noto-georgian-OFL.txt`.
- **Stacks in the code.** The stacks list `HelveticaNeueGEO`, then `HelveticaWorld`, then `Noto Sans Georgian`, then system fonts (`utms.css:109`, `:116`, `:1706`).
- **When Helvetica is missing.** The paid Helvetica files are not in the repo (`utms.css:1-5`, `.gitignore`), so in practice Georgian renders in Noto.
- **Which pages comply.** All app, deck, audit and direction pages link `ka-fallback.css` (for example `UTMS Dashboard.html:5`). The stale standalone bundle does not: its stack is `"HelveticaNeueGEO","HelveticaWorld",system-ui,…` with no Noto (`UTMS Dashboard (standalone).html:388`).
- **Rebuild requirements.**
  - Self-host the Noto Georgian subsets.
  - Name them in every stack, including inline `fontFamily` styles (for example `utms-dashboard.jsx:696`).
  - Test with Helvetica absent.
  - JetBrains Mono has no Georgian glyphs, which is why tabular numerals use the Georgian face (`utms.css:1705-1706`).

### Touch targets

- **Mobile breakpoints.** Targets are enlarged at several points:
  - F19 (`utms.css:1790-1798`);
  - M5 hit areas via pseudo-elements, citing WCAG 2.5.8 (`utms.css:2090-2101`);
  - M14 44px modal buttons (`utms.css:2181-2183`);
  - M15.5 (`utms.css:2200-2205`);
  - M21 (`utms.css:2380`);
  - mobile topbar tiles 40px (M17–M20).
- **Desktop.** Several controls stay below 24×24px at desktop sizes, for example `.ta-dots` (30px) and the `.act-ico` buttons (30px). That passes 2.5.8, but check icon-only controls in dense rows.

## Gaps to close for WCAG 2.2 AA

| Gap | Where | Criterion |
|---|---|---|
| Modals do not trap or return focus (except `ShRestoreDialog`); some ignore Esc (`Dropdown`, `InviteModal`, `GroupModal`) | Modal shell instances in `09-components.md` | 2.4.3, 2.1.2 |
| Route change neither moves focus nor updates the page title | `utms-app.jsx:115-126`, `UTMS Dashboard.html:7` | 2.4.2, 2.4.3 |
| Errors are announced politely; form errors are not linked to fields (`aria-invalid` / `aria-describedby`); required fields are marked only by `*` | `utms-app.jsx:186`, `utms-views.jsx:1377-1430` | 3.3.1, 4.1.3 |
| No live region for chat or AI replies; typing and thinking states are visual only | `utms-messenger.jsx:330`, `utms-ai.jsx:776` | 4.1.3 |
| Tabs, radio groups and menus lack arrow-key patterns; `TopSearch` and `Dropdown` declare listbox roles without listbox keyboard behaviour | see "Roles and ARIA" above | 4.1.2, 2.1.1 |
| Kanban moves and widget reordering need drag; give a single-pointer or keyboard alternative on the board itself | `utms-views.jsx:702-706`, `utms-dashboard.jsx:441-445` | 2.1.1, 2.5.7 |
| The global tooltip appears on mouseover only and is the only place some full names show | `utms-shared.jsx:91-111` | 1.4.13, 2.1.1 |
| The undo window is a fixed 5.2 s toast, with no way to extend it or find the action later | `utms-app.jsx:133` | 2.2.1 |
| The live audit feed moves content under the reader; Live is on by default | `utms-audit.jsx:163-177` | 2.2.2 (audit F27) |
| Fixed FAB, edit dock and toast can cover focused content | `utms.css:686`, `1164`, `utms-motion.css:27-30` | 2.4.11 |
| Text below 12px | see "Text size" | owner rule |
| Nested interactive elements in list rows | `utms-views.jsx:575-614` | 4.1.2 |
| Switch names fall back to "on/off" | `utms-settings.jsx:7-11`, `:983-986`, `:1034-1037` | 4.1.2, 2.5.3 |
| Colour-only distinction of spaces | `utms-shared.jsx:398` | 1.4.1 |

## Open audit items

These are the items listed as open in `utms.md:33-37`. The title and the 05.09 → 20.10 status come from `UTMS UX Audit.html`. "Status in code now" is what we found in the current repository files.

| ID | Severity | Finding | Audit status (05.09 → 20.10) | Status in code now | Evidence | What to build |
|---|---|---|---|---|---|---|
| F01 | Critical „კრიტიკული“ | „სტატუსის ფილტრაცია სამ ზედაპირზე“ (status filtering on three surfaces) | fixed → **regression** (`UTMS UX Audit.html:196`) | **Still a regression.** The direction-C status strip puts the label above the number (`grid-area`), with label `min-height:2.7em` and a 23–26px number. Group headings repeat the same counts. Scope „ჩემი / გუნდი“ (mine / team) and view „სია / Kanban / Gantt“ (list / Kanban / Gantt) are still two identical segmented controls side by side | `utms.css:1825-1853`, `1924-1954`; `utms-views.jsx:323-332`, `337-355`, `558-565` | One compact filter row (number and label on one line, about 52px high); make scope a text filter and keep view as the only segmented control |
| F07 | Medium „საშუალო“ | „დეშბორდის მარჯვენა სვეტი ცარიელს ტოვებს“ (the dashboard's right column leaves empty space) | partial → **regression** (`:197`) | **Open.** The dashboard uses `.an-grid` with `align-items:stretch` and children at `height:100%`, so short cards stretch. Only `.ai-insight` is exempt. The old fix on `.grid-2/.grid-3` does not apply | `utms.css:803-804`, `1339`, `1721-1722`; `utms-dashboard.jsx:436` | Grid rows that let cards end independently (`align-items:start` or masonry) for the default layouts |
| F10 | Medium | „ცარიელი მდგომარეობები ჩიხია“ (empty states are dead ends) | open → open, waiting for a product decision (`utms.md:36`) | **Open.** The three task-card empty texts are unchanged: „დანართი ჯერ არ არის“ (no attachment yet), „კომენტარი ჯერ არ არის“ (no comment yet), „ქვეამოცანის განხორციელება არ არის დაგეგმილი“ (no sub-task implementation planned). `.an-empty` with a call to action is used elsewhere | `utms-task-panels.jsx:299`, `:461`; `utms-views.jsx:1103`; `utms.css:820-823` | Empty states with an action: a drag-and-drop attachment zone; „დაყავი ეტაპებად“ (split into stages) linked to the AI `/split` capability (`utms-ai.jsx:51`, `:63`) |
| F13 | High „მაღალი“ | „ჩატვირთვისა და შეცდომის მდგომარეობა არსად არ არსებობს“ (loading and error states exist nowhere) | open → **partial** (`:198`) | **Partial.** A thinking state exists in the AI chat and a typing indicator in the messenger. Error pages and a skeleton exist only in the prototype's dataset "error" mode (retry skeleton). There is still no `aria-live` on threads. The gateway chip „on-prem · PII ✓“ is static and appears only in the classic AI view, not in the messenger | `utms-ai.jsx:776-777`, `:760`; `utms-messenger.jsx:330`, `:335`; `utms-dataset.jsx:123-145`; `utms-app.jsx:148` | Skeleton templates (row, card, text block) driven by real requests; streaming or "thinking" with `aria-live="polite"`; a three-state gateway indicator that disables AI entry points when the gateway is down. Needs a backend contract on what is async and what can fail |
| F15 | Medium | „FAB კონტენტს ფარავს; ასისტენტს სამი შესასვლელი აქვს“ (the FAB covers content; the assistant has three entry points) | partial → partial | **Partial.** Content now has 104px bottom padding on desktop (112px below 700px). There are still three ways in: rail „AI ასისტენტი“ (AI assistant) to the full page, the FAB „მესენჯერი“ (messenger) to the side panel, and the panel's expand button to the full page | `utms.css:1786-1788`; `utms-shared.jsx:409`; `utms-messenger.jsx:517-526`; `utms-app.jsx:183`, `:189-191` | A product decision on which entry survives (see F26) |
| F17 | Low „დაბალი“ | „არქივის პოლიტიკის ტექსტი მთავარ პოზიციაზეა“ (archive policy text sits in the prime position) | open → **worse** (`:200`) | **Open, worse.** The policy block sits above the data and includes a one-click control „მყისიერად / 3 თვე / 6 თვე / 12 თვე“ (immediately / 3 / 6 / 12 months) that changes a system-wide rule with no confirmation | `utms-archive.jsx:7-12`, `:301-307`, `:333-343` | Move the policy to Settings (admin only, with confirmation and audit); on the archive page show one line plus an „ⓘ როგორ მუშაობს“ (how it works) popover |
| F18 | Low | „Topbar-ის იკონები მხოლოდ hover-ზე იხსნება“ (topbar icons only explain themselves on hover) | open → **partial** (`:199`) | **Partial.** The bell shows a number and its `aria-label` says how many are unread. The theme moved into the profile menu as a labelled radio group. Export is still an icon with a hover/focus tooltip that only shows a toast. The ⋯ menu item „ექსპორტი — Excel / PDF“ also creates no file | `utms-shared.jsx:537-541`, `:341-346`, `:576-593`; `utms.css:1693-1694` | A labelled export dropdown that says what it exports (for example "current view → Excel", "all tasks → CSV") backed by a real export service |
| F21 | Low | „წაშლას არც დადასტურება აქვს, არც undo“ (delete has neither confirmation nor undo) | partial → partial (`:202`) | **Fixed for the main path.** Project-draft deletion now goes through `shDelete`, which moves the draft to trash and shows a toast with „დაბრუნება“ (undo). Draft-box deletion has undo too. Still open: the fallback branch without the share module has no undo, and the delete icon turns rose only on `:hover` | `utms-drafts.jsx:261-268`, `:148-149`; `utms.css:751` | Soft delete with undo and trash everywhere, enforced on the server; danger colour visible without hover |
| F22 | High | „ფერადმა ზოლმა კიდე იცვალა“ (the colour stripe moved to another edge) | new 20.10 | **Open.** Dashboard KPI tiles still have a per-metric coloured top edge. List rows use the department colour as the left edge. The task header has a department-coloured top border. The ADM department colour is amber `#F59E0B`, the warning hue | `utms.css:1302-1306`, `1873`, `1806`; `utms-dashboard.jsx:20`; `utms-data.jsx:16` | Neutral edges; colour only when a metric crosses a threshold; department identity only in the chip; a department palette kept apart from the semantic colours (rose, amber, green); encode the rule as `--rail-*` state tokens |
| F23 | Medium | „ერთეული სიტყვას ეწებება“ (the unit is glued to the word) | new 20.10 | **Partial.** KPI tile units now have an 8px gap, but the word units remain: „ცალი“ (pieces) and „ანგარიში“ (accounts) | `utms.css:2726-2727`; `utms-dashboard.jsx:251-255` | Symbols (`%`, `₾`) with no space; word units with a narrow space; remove „ცალი“ |
| F24 | Medium | „ლეიბლები იჭრება“ (labels are truncated) | new 20.10 | **Partial.** Rail labels now clamp to 2 lines. Kanban column titles still end in an ellipsis. The list shows „არ დაწყ.“ (abbreviation of "not started") with the full text only in `title`. No short status names exist in `STATUS_META` | `utms.css:188`, `:471`; `utms-views.jsx:609` | Short status names in one dictionary („შესრულება / ცვლილება / დამტკიცება“ (implementation / change / approval)); progress column ≥92px or label under the bar |
| F25 | Low | „ორი სივრცე, ერთი ინიციალი“ (two spaces, one initial) | new 20.10 | **Open.** The space icon is `s.id.slice(0, 2)`, so FAC.CS and FAC.BIZ both show „FA“ | `utms-shared.jsx:398` | Initials from the last ID segment (CS, BI, AD, RE) or a 2-letter code chosen when the space is created |
| F26 | Medium | „“AI ასისტენტი” მესენჯერს ხსნის“ ("AI assistant" opens the messenger) | new 20.10 | **Open.** The rail item and the page header are both „AI ასისტენტი“ (AI assistant), but the page is the messenger. The FAB is labelled „მესენჯერი“ (messenger), and only the FAB shows the unread count (the rail item passes `badge = null`) | `utms-shared.jsx:409`, `:489`; `utms-messenger.jsx:521-523`, `:634` | Name the item „მესენჯერი“ (messenger), keep AI as a pinned chat inside it, show a filled unread badge on the rail |
| F27 | Medium | „ჟურნალი მკითხველის ქვეშ მოძრაობს“ (the log moves under the reader) | new 20.10 | **Open.** Live defaults to on, and a new event is inserted at the top every 9 s, so rows shift under the reader | `utms-audit.jsx:163`, `:168-177`, `:231-232` | Buffer new events behind a pill such as „↑ 3 ახალი მოვლენა“ (↑ 3 new events), or pause Live while a row is open, rows are selected, or filters are active |

The audit also lists three research questions that only users can answer (`UTMS UX Audit.html:649-651`):

1. Do administrators need all three views (list, Kanban, Gantt)?
2. Are the space shortcuts in the sidebar actually used?
3. Who reads analytics, and for which decision?

## Open product questions

These came up while reading the code. Each one needs an answer before or during the rebuild.

1. **AI provider.**
   - Settings › AI Gateway says the provider is „ჯერ არ არის შერჩეული“ (not selected yet) and offers "Provider A (Self-hosted LLM) / B (EU API) / C (GE on-prem)" (`utms-settings.jsx:452-461`).
   - The product doc names a DeepSeek assistant (`utms.md:13`).
   - The voice UI offers Claude, Gemini and a hybrid of the two (`utms-voice.jsx:18-24`).
   - Which provider or providers will be used, on-premise or via an API, and with which data residency (default „ევროპა / საქართველო“ (Europe / Georgia), `utms-settings.jsx:432`)?
2. **Authentication and SSO.**
   - Which identity provider is it?
   - SAML 2.0 or OIDC? SCIM 2.0 or LDAP sync (`utms-settings.jsx:1093-1105`)?
   - Are the session limits shown (idle 60 min, max 8 h, 3 concurrent sessions; `utms-settings.jsx:1040-1044`) the real policy?
   - Is iframe embedding in the university portal with SSO token pass-through required (`utms-settings.jsx:1068-1069`, `:1104`)?
3. **Data retention.** The prototype shows several retention values with no stated source:
   - audit-log retention `'5'` and log trash `'30'` (`utms-audit.jsx:165`);
   - shared-access trash 30 days (`utms-share.jsx:9`);
   - 14 kept backups per user (`utms-share.jsx:441`);
   - RPO „≤ 24 სთ“ (≤24 h) (`utms-settings.jsx:1077`);
   - archive grace period 6 months by default (`utms-archive.jsx:7`).

   Which values are binding, under which legal regime, and do they cover voice and call recordings and transcripts stored on tickets (`utms-messenger-core.jsx:119`)?
4. **Roles.**
   - The technical deck lists 5 roles (`utms.md:9`); the code has 6, adding „სამსახურის უფროსი / დეკანი“ (head of unit / dean) (`utms-data.jsx:377-399`). Which set is final?
   - Who may approve a Change Request? Must it be the task's own curator (the card does not check this; Kanban does)?
5. **Assistant entry points.** Which assistant entry survives: the rail page or the FAB panel? Is the item called „AI ასისტენტი“ (AI assistant) or „მესენჯერი“ (messenger) (F15, F26)?
6. **Archive policy.** Who sets it, where, and with what confirmation (F17)?
7. **Empty-state actions (F10).** Should attachments become a drop zone, and should sub-tasks offer AI „დაყავი ეტაპებად“ (split into stages)?
8. **Export (F18).** Which formats and scopes? The topbar promises „Excel / PDF“.
9. **Org knowledge.**
   - Which file types must really be parsed (XLSX, DOCX, PDF)?
   - Is upload admin-only, as in the prototype?
   - When will the real strategic plan replace the sample data („ნიმუში“ (sample))?
10. **Shared access and "act as".** Is delegated access („ასისტენტი“ (assistant) links with three permissions) a real feature? Should delete approval bind administrators too (the handover says yes, `docs/knowledge/seu-dashboard-clickup.md:41`)? Is "act as" needed at all outside the prototype?
11. **Backups.** Are per-user backups and restores a product feature, or only system backups?
12. **Notifications.** Which channels at launch: in-app, email digest at 09:00 UTC+4, PWA push (`utms-settings.jsx:1005-1013`)? Which defaults per role (`utms-data.jsx:401-409`)?
13. **Tenancy.** The org switcher lists three organisations (`utms-shared.jsx:230-234`). Single tenant or multi-tenant?
14. **Semester model.** Where do semesters come from, given the hard-coded „შემოდგომის სემესტრი 2025/2026“ (autumn semester 2025/2026) and the fixed Gantt window? What does „Close Semester“ produce (`utms-settings.jsx:1083-1084`)?
15. **Fonts.** Will SEU license Helvetica Neue LT GEO and Helvetica World for web, or ship Noto Georgian only?
16. **Deployment.** On-premise is shown as a locked requirement (`utms-settings.jsx:1110`). Confirm hosting, and whether any external AI API is allowed.
17. **ClickUp.** What is the relationship to ClickUp (the repo name), if any? The handover says it is unknown (`docs/knowledge/seu-dashboard-clickup.md:19`, `:63`).
