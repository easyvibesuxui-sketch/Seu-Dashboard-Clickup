# Information architecture and routes

This chapter describes the app shell (sidebar, topbar, global overlays), the routing model, every route and settings tab, the responsive breakpoints and the deep links. All references point to the prototype source (`file:line`). Georgian UI strings are quoted verbatim, followed by an English gloss in parentheses.

## 1. App shell

The shell is rendered by `App` (`utms-app.jsx:32-194`):

| Region | Component | file:line | Notes |
|---|---|---|---|
| Skip link | `<a class="skip">` "გადასვლა მთავარ შიგთავსზე" (Skip to main content) | `utms-app.jsx:173` | Targets `#main`. |
| Left navigation | `Sidebar` | `utms-app.jsx:174`, `utms-shared.jsx:371-439` | On narrow screens it becomes an off-canvas drawer (see §6). |
| Drawer scrim | `.side-scrim` | `utms-app.jsx:175` | Click closes the drawer. |
| Topbar | `Topbar` | `utms-app.jsx:177-180`, `utms-shared.jsx:494-603` | Breadcrumb, search, notifications, export, more, new task, profile/role menu. |
| Main content | `<main class="content" id="main">` | `utms-app.jsx:181` | Renders `ShActAsBar` (prototype "acting as" bar, `utms-share.jsx:612-623`) and then the routed `body`. |
| Messenger side panel | `MessengerPanel` | `utms-app.jsx:183`, `utms-messenger.jsx:481-515` | Opened by the floating trigger. |
| Create-task modal | `CreateTaskModal` | `utms-app.jsx:184`, `utms-views.jsx:1288-1498` | Opened by the topbar "+" button, by `window` event `utms:newtask`, and by empty-state buttons. |
| Onboarding tour | `Onboarding` | `utms-app.jsx:185`, `utms-onboarding.jsx:61-179` | Shown on first visit (see s36 in the screens chapter). |
| Toast region | `div[aria-live=polite][role=status]` | `utms-app.jsx:186-188` | One toast at a time; 3.6 s, or 5.2 s when it has an undo action "დაბრუნება" (Undo). `tone:'err'` gives the error style. |
| Floating messenger trigger | `MessengerTrigger` | `utms-app.jsx:189-191`, `utms-messenger.jsx:517-526` | Hidden while the panel is open or on the `ai` route. |

Desktop layout is a CSS grid: `grid-template-columns: 104px 1fr` (`utms.css:130`); with the rail expanded it is `250px 1fr` (`utms.css:1415`). Rail width state is persisted under `utms.side.wide.v1` (`utms-app.jsx:8-9, 39-40`).

Global behaviour:
- Esc closes the drawer, the messenger panel and the create-task modal (`utms-app.jsx:109-113`).
- Every toast is also written to the system audit log as a "UI action" via `window.utmsAuditUI` (`utms-app.jsx:131`, `utms-audit.jsx:70-74`).
- `window.UTMS_NAV = nav` (`utms-app.jsx:127`) and `window.utmsToast = showToast` (`utms-app.jsx:137`) are the global navigation and toast APIs used across modules.

## 2. Sidebar navigation tree

Source: `Sidebar` (`utms-shared.jsx:371-439`). Each item is a `button.rail-item` that calls `onNav({ view: key })` (`utms-shared.jsx:381-390`). The active item gets `aria-current="page"`. Item colour comes from CSS variable `--nc`.

```
Sidebar (aside.app-side, aria-label "მთავარი ნავიგაცია" (Main navigation))
├── OrgSwitcher (brand)                      utms-shared.jsx:236-284
│   ├── brand button → org popover "ორგანიზაციები" (Organisations)
│   ├── side-toggle  "მენიუს გაშლა / მენიუს ჩაკეცვა" (Expand / collapse menu) — desktop only
│   └── side-x       "მენიუს დახურვა" (Close menu) — drawer only
├── nav "განყოფილებები" (Sections)
│   ├── AI ასისტენტი
│   ├── ─ divider ─
│   ├── დეშბორდი · ამოცანები · პროექტები · დრაფტები · AI თიქეთები · კალენდარი · არქივი
│   ├── ─ divider ─
│   ├── ანალიტიკა
│   ├── ─ divider ─
│   ├── <one item per workspace (UTMS_SPACES)>
│   └── + სივრცე (opens NewSpaceDrawer)
└── side-foot
    └── პარამეტრები
```

| # | Route (`view`) | Label | Gloss | Icon | Badge (count source) | Badge style | file:line |
|---|---|---|---|---|---|---|---|
| 1 | `ai` | AI ასისტენტი | AI assistant | `sparkle` | none | — | `utms-shared.jsx:409` |
| 2 | `dashboard` | დეშბორდი | Dashboard | `dash` | none | — | `utms-shared.jsx:411` |
| 3 | `tasks` | ამოცანები | Tasks | `list` | active non-draft root tasks: `activeTasks().filter(t => !t.parent && t.status !== 'draft')` | soft (neutral inventory) | `utms-shared.jsx:412` |
| 4 | `drafts` | პროექტები | Projects | `folder` | `UTMS_TASKS.filter(isProjectDraft)` | filled accent ("needs action") | `utms-shared.jsx:413` |
| 5 | `draftbox` | დრაფტები | Drafts | `draft` | `UTMS_TASKS.filter(isQuickDraft)` | filled accent | `utms-shared.jsx:414` |
| 6 | `aitickets` | AI თიქეთები | AI tickets | `bot` | active roots with `aiSource` | soft | `utms-shared.jsx:415` |
| 7 | `calendar` | კალენდარი | Calendar | `cal` | none | — | `utms-shared.jsx:416` |
| 8 | `archive` | არქივი | Archive | `box` | `archivedRoots().length` | soft | `utms-shared.jsx:417` |
| 9 | `analytics` | ანალიტიკა | Analytics | `chart` | none | — | `utms-shared.jsx:420` |
| 10 | `tasks` + `space:<id>` | space id (e.g. `FAC.CS`); tooltip = space name | Workspace | two-letter tile `sp-ico` in space colour | active non-draft root tasks in that space | soft | `utms-shared.jsx:391-403, 423` |
| 11 | — | სივრცე | Workspace (add) | `plus` | — | — | `utms-shared.jsx:424-427` → `NewSpaceDrawer` (`utms-settings.jsx:204-336`), toast "სივრცე შექმნილია — &lt;id&gt;" (Workspace created) `utms-shared.jsx:436` |
| 12 | `settings` | პარამეტრები | Settings | `cog` | none | — | `utms-shared.jsx:432` |

Badge rules: badges render only when the count is > 0 (`utms-shared.jsx:388`); the accessible name appends the count and a noun, e.g. "ამოცანები, 21 აქტიური ამოცანა" (Tasks, 21 active tasks). Badge semantics comment: soft = inventory, filled accent = needs action (`utms-shared.jsx:380`). The "Tasks" item is active only on the unfiltered tasks root (`isTasksRoot`, `utms-shared.jsx:379`); a space item is active when `route.space` matches.

Role visibility: no sidebar item is role-gated; all six roles see the same tree. Badge counts are global (not scoped to the role). Role restrictions are applied inside screens (edit rights, settings locks, dashboard presets).

Org switcher (`utms-shared.jsx:230-284`): three mock organisations (`UTMS_ORGS`, `utms-shared.jsx:230-234`): "SEU — მთავარი კამპუსი" (SEU — main campus), "SEU Business School", "SEU კვლევითი ინსტიტუტი" (SEU research institute). Selecting another org only shows a toast "გადართულია: &lt;name&gt;" (Switched to) (`utms-shared.jsx:243`); data does not change. Footer text "ორგანიზაციის მართვა — პარამეტრებში" (Organisation management — in settings) is not a link.

## 3. Topbar

Source: `Topbar` (`utms-shared.jsx:494-603`). Left to right:

| Element | Description | file:line |
|---|---|---|
| Menu button `.tb-burger` | "მენიუს გახსნა" (Open menu). Visible ≤ 1024 px only; opens the sidebar drawer. Hidden ≤ 820 px when a back button is shown. | `utms-shared.jsx:516`, `utms.css:921, 972, 2226` |
| Back button `.tb-back` | Shown when a parent crumb exists: on a task card (goes to the task's space list) and on a space-filtered task list (goes to Tasks). `aria-label` "უკან — &lt;parent&gt;" (Back — parent). | `utms-shared.jsx:511-521` |
| Breadcrumb `nav.tb-crumb` "მდებარეობა" (Location) | `SEU / [parent /] <title>` + subtitle. Title/subtitle come from `ROUTE_TITLES` (`utms-shared.jsx:478-492`); on a task card the title is the UID and subtitle the task title; on a space list the title is the space name and subtitle "სამუშაო სივრცე" (Workspace); `settings/me` → "ჩემი პროფილი · პირადი პარამეტრები" (My profile · personal settings); `settings/access` → "წვდომა და ასისტენტი · პირადი — ყველა მომხმარებლისთვის" (Access and assistant · personal — for all users). | `utms-shared.jsx:503-531` |
| Dataset badge | Only when the test dataset is not "normal": "ტესტი · &lt;mode&gt;" (Test · mode) or "შეცდომა · &lt;code&gt;" (Error · code), with × to return to normal data. | `utms-shared.jsx:534`, `utms-dataset.jsx:181-190` |
| Global search `TopSearch` | Placeholder "ძიება ამოცანებში…" (Search tasks…), ⌘K / Ctrl+K focuses it. Empty field shows "ბოლოს ნანახი" (Recently viewed, first 5 active tasks). Typing shows grouped results: "ამოცანები" (Tasks, max 7), "სამუშაო სივრცეები" (Workspaces), "ადამიანები" (People, max 4), "თეგები" (Tags, max 4). Clicking a result navigates (task card / space list / person filter / tag filter). Enter or the footer row "ყველა შედეგი „&lt;q&gt;“-ზე" (All results for "q") opens the Search results page. No hits: "ვერაფერი მოიძებნა „&lt;q&gt;“-ზე." (Nothing found for "q"). | `utms-shared.jsx:140-227` |
| Notifications bell `.tb-notif` | Badge = unread count. Popover header "შეტყობინებები" (Notifications) + "&lt;n&gt; ახალი" (n new); action "ყველას წაკითხულად" (Mark all read) → toast "ყველა შეტყობინება წაკითხულად მოინიშნა" (All notifications marked as read); or "ყველა წაკითხულია" (All read). Shows the first 5 items; clicking one marks it read and navigates to `n.go` or the task card. Footer "ყველა შეტყობინების ნახვა" (View all notifications) → `notifs`. Empty: "შეტყობინებები ჯერ არ არის" (No notifications yet). Read state is shared with the Notifications page via `utms.notif.read.v1`. | `utms-shared.jsx:536-575, 463-475, 500` |
| Export icon `.tb-collapse` | Tooltip "ექსპორტი — Excel / PDF" (Export — Excel / PDF). Shows toast "ექსპორტი მზადდება — ფაილი ჩამოიტვირთება მალე" (Export is being prepared — the file will download soon); no file is produced. | `utms-shared.jsx:576-579` |
| More menu `…` | "დამატებითი მოქმედებები" (More actions); contains the same export item (used where the export icon is collapsed). | `utms-shared.jsx:580-594` |
| New task `+` (primary) | "ახალი ამოცანა" (New task) → opens `CreateTaskModal`. | `utms-shared.jsx:595-597` |
| Profile / role menu `RoleSwitch top` | Avatar "თქ" (user Tamar Koreli). See below. | `utms-shared.jsx:599, 320-369` |

### 3.1 Profile, theme and role menu

`RoleSwitch` (`utms-shared.jsx:320-369`), popover "პროფილი და როლი" (Profile and role):

- User card: "თამარ ქორელი" (Tamar Koreli), `t.koreli@utms.gov.ge` (`utms-shared.jsx:334-337`).
- Link "ჩემი პროფილი და პირადი პარამეტრები" (My profile and personal settings) → `settings/me` (`utms-shared.jsx:339`).
- Link "წვდომა და ასისტენტი" (Access and assistant) → `settings/access` (`utms-shared.jsx:340`).
- Theme switch "თემა" (Theme), a radiogroup with 4 themes from `UTMS_THEMES` (`utms-app.jsx:6`, `utms-shared.jsx:341-347`):

| id | Label | Gloss | `data-theme` | `data-skin` |
|---|---|---|---|---|
| `light` | ღია | Light | `light` | `light` |
| `dark` | მუქი | Dark | `dark` | `dark` |
| `dim` | გრაფიტი | Graphite | `dark` | `dim` |
| `skeuo` | სკევო | Skeuo | `dark` | `skeuo` |

  The theme is applied to `<html>` (`utms-app.jsx:102-107`) and persisted in `utms.theme.v1`. Without a saved value it follows `prefers-color-scheme` (`utms-app.jsx:10-13`). An inline script in `UTMS Dashboard.html:22` applies it before React mounts to avoid a flash. There is no separate theme toggle in the topbar; it lives in this menu.
- Test data switch "მონაცემები · ტესტი" (Data · test): `ნორმ.` (Normal), `150`, `300`, `ცარიელი` (Empty), `შეცდომა` (Error); in error mode also the error type: "კავშირი" (Network), "500", "403", "ვადა" (Timeout). Switching reloads the page (`utms-dataset.jsx:4-28, 168-178`).
- "გასვლა" (Log out): closes the menu only (`utms-shared.jsx:349`).
- "როლი — წვდომის დონე" (Role — access level): 6 roles in `UTMS_ROLE_ORDER` (`utms-data.jsx:397`), each with a pencil icon if it can edit (`scope`) or a ban icon if read-only, and a note (`utms-data.jsx:377-396`):

| Role key | Label | Gloss | Edit scope |
|---|---|---|---|
| Administrator | ადმინისტრატორი | Administrator | all tasks |
| Head | სამსახურის უფროსი / დეკანი | Head of unit / Dean | none (view subordinates) |
| Author | ავტორი | Author | own drafts only |
| Owner | ძირ. შემსრულებელი | Main implementer (Owner) | own tasks |
| Curator | კურატორი | Curator | none (approves / decides CRs) |
| Stakeholder | ჩართული მხარე | Involved party | none (read and comment) |

  Changing the role calls `changeRole` (`utms-app.jsx:89-93`): toast "როლი: &lt;label&gt;" (Role: label), or, for read-only roles, "როლი: &lt;label&gt; — რედაქტირება მიუწვდომელია" (Role: label — editing unavailable), and edit mode is switched off. The default role is Administrator (`utms-app.jsx:42`). The Dashboard is re-keyed by role (`utms-app.jsx:169`).
- Footer "როლების მატრიცა — პარამეტრებში" (Role matrix — in settings) is not a link.

### 3.2 Messenger

- Floating trigger `MessengerTrigger` (`utms-messenger.jsx:517-526`): bottom-right round button, `msg` icon + sparkle, unread badge; tooltip "მესენჯერი · ჯეიმს ბონდი" (Messenger · James Bond — the AI agent persona). Opens `MessengerPanel`.
- The panel's expand button opens the full `ai` route (`utms-app.jsx:183`, `utms-messenger.jsx:496, 505`).

## 4. Route model

Routing is in-memory React state, not a router library. A route is a plain object (`utms-app.jsx:33`):

```ts
type Route = {
  view: 'dashboard'|'tasks'|'aitickets'|'drafts'|'draftbox'|'task'|'calendar'|'search'|'notifs'
      | 'archive'|'analytics'|'ai'|'settings';
  taskId?: string;         // view 'task'
  edit?: boolean;          // view 'task': open in edit mode (only if role has edit scope)
  space?: string;          // view 'tasks': filter by workspace
  owner?: string;          // view 'tasks': filter by involved person
  tag?: string;            // view 'tasks': filter by tag
  statuses?: string[];     // view 'tasks'/'drafts': pre-filter by status (from dashboard)
  scope?: 'mine'|'all';    // view 'tasks': initial "mine / team" toggle
  goal?: string;           // view 'tasks': strategy filter 'g:<goal>' | 'a:<action>' | 'none'
  q?: string;              // view 'search'
  sec?: string;            // view 'settings': section (default 'spaces')
  tab?: string;            // view 'settings': tab inside access / org
  focus?: string;          // view 'settings' sec 'org' tab 'strategy': action code to scroll to
  voice?: boolean;         // view 'ai': open the voice conversation dialog
  k?: number;              // remount key (ai, draftbox)
};
```

`nav(r)` (`utms-app.jsx:115-126`):
1. Clears any `location.hash` via `history.replaceState` (the URL does not reflect in-app navigation; hashes are read once at load only).
2. Closes the drawer and the messenger panel.
3. Enters edit mode only for `{ view:'task', edit:true }` when the role has an edit scope; otherwise resets edit state.
4. Sets the route and scrolls `.content` to the top.

Render dispatch, in priority order (`utms-app.jsx:146-169`):
1. Dataset `error` and the view is in `DS_DATA_VIEWS` (`utms-app.jsx:30`) → `UtLoadFail`.
2. `view:'task'` and the UID is not in `UTMS_TASKS` → `UtTaskMissing`.
3. View-specific component (table below).
4. Fallback → `DashboardView`.

### 4.1 Route table

| Route object | Hash deep link | Component | file:line | Notes |
|---|---|---|---|---|
| `{view:'dashboard'}` | `#/dashboard` (or no hash) | `DashboardView` | `utms-app.jsx:169`; `utms-dashboard.jsx:133-549` | Default route. Keyed by role. |
| `{view:'tasks'}` | `#/tasks` | `TasksView` | `utms-app.jsx:150`; `utms-views.jsx:248-487` | Tabs List / Kanban / Gantt are local state (not in the URL). |
| `{view:'tasks', space}` | — | `TasksView` | same | From the sidebar space items and search. Admin sees "სივრცის რედაქტირება" (Edit workspace). |
| `{view:'tasks', owner}` / `{tag}` / `{statuses}` / `{scope:'mine'}` | — | `TasksView` | same | From search, dashboard widgets. |
| `{view:'tasks'}` + shared account | `#/tasks/<userId>` (e.g. `#/tasks/u2`) | `TasksView` | `utms-app.jsx:25-26` | Calls `shSetWhose(userId)`: show someone else's shared work if they share it with the current user; ignored otherwise. Also works for `aitickets`, `drafts`, `draftbox`. |
| `{view:'aitickets'}` | `#/aitickets` | `TasksView` with `route.ai=true` | `utms-app.jsx:151` | Tasks with `aiSource`, drafts included. |
| `{view:'drafts'}` | `#/drafts` | `DraftsView` | `utms-app.jsx:152`; `utms-drafts.jsx:242-378` | "პროექტები" (Projects): manually planned drafts. |
| `{view:'draftbox'}` | `#/draftbox` | `DraftBoxView` | `utms-app.jsx:153`; `utms-drafts.jsx:129-240` | "დრაფტები" (Drafts): AI / quick drafts. |
| `{view:'task', taskId}` | `#/task/<uid>` | `TaskDetailView` | `utms-app.jsx:154-155`; `utms-views.jsx:921-1207` | Unknown UID → `UtTaskMissing`. |
| `{view:'task', taskId, edit:true}` | — | `TaskDetailView` (edit) | `utms-app.jsx:120-122` | Used by Projects "რედაქტირება" (Edit). |
| `{view:'calendar'}` | `#/calendar` | `CalendarView` | `utms-app.jsx:156`; `utms-views.jsx:774-841` | |
| `{view:'search', q}` | — | `SearchResultsView` | `utms-app.jsx:157`; `utms-search.jsx:54-201` | Not deep-linkable (no `search` in `HASH_VIEWS`). |
| `{view:'notifs'}` | `#/notifs` | `NotificationsView` | `utms-app.jsx:158`; `utms-notifications.jsx:5-86` | |
| `{view:'archive'}` | `#/archive` | `ArchiveView` | `utms-app.jsx:159`; `utms-archive.jsx:294-379` | |
| `{view:'analytics'}` | `#/analytics` | `AnalyticsView`, or an inline empty state when there are no tasks | `utms-app.jsx:160-166`; `utms-analytics.jsx:70` | |
| `{view:'ai', k}` | `#/ai` | `MessengerPage` | `utms-app.jsx:23, 167`; `utms-messenger.jsx:612-649` | Floating trigger hidden on this route. |
| `{view:'ai', voice:true}` | `#/voice` | `MessengerPage` → `Conversation(initVoice)` → `VoiceConv` | `utms-app.jsx:22`; `utms-messenger.jsx:645, 390`; `utms-voice.jsx:208-455` | Sets `MS.pageTid='jb'` (James Bond thread). |
| `{view:'settings', sec, tab, focus}` | `#/settings[/<sec>[/<tab>]]` | `SettingsView` | `utms-app.jsx:21, 168`; `utms-settings.jsx:134-199` | `sec` defaults to `spaces`; keyed by `sec:tab:focus`. |

### 4.2 Settings sections

Left navigation inside Settings (`utms-settings.jsx:144-156`). Switching sections there is local state (`setSec`), not a route change.

| `sec` | Label | Gloss | Icon | Panel | file:line | Deep link | Edit gating |
|---|---|---|---|---|---|---|---|
| `me` | ჩემი პროფილი და პირადი პარამეტრები (page title) | My profile and personal settings | — | `MePanel` | `utms-settings.jsx:34-131, 169-170` | `#/settings/me` | none; rendered without the section nav |
| `access` | წვდომა და ასისტენტი | Access and assistant | `users` | `ShAccessPanel` | `utms-share.jsx:1016-1057` | `#/settings/access` | personal; all roles |
| `spaces` | სამუშაო სივრცეები | Workspaces | `folder` | `SpacesPanel` | `utms-settings.jsx:338-427` | `#/settings/spaces` (and `#/settings`) | none in prototype |
| `ai` | AI Gateway | AI Gateway | `sparkle` | `AIGatewayPanel` + `VcModesCard` | `utms-settings.jsx:430-506`; `utms-voice.jsx:458-484` | `#/settings/ai` | voice-mode toggles admin only |
| `kb` | AI ცოდნა | AI knowledge | `book` | `KnowledgePanel` | `utms-voice.jsx:488-587` | `#/settings/kb` | admin only (others read-only) |
| `org` | ორგ. ცოდნა | Org knowledge | `org` | `OrgKnowPanel` | `utms-orgknow.jsx:834-866` | `#/settings/org` | admin only (others read-only) |
| `users` | მომხმარებლები | Users | `user` | `UsersPanel` (+ `GroupsPanel`, `AiAccessPanel`) | `utms-settings.jsx:663-853`; `utms-groups.jsx:240, 430` | `#/settings/users` | groups / AI tab admin only |
| `rbac` | როლები & წვდომა | Roles & access | `check` | `RBACPanel` | `utms-settings.jsx:856-982` | `#/settings/rbac` | none in prototype |
| `notif` | შეტყობინებები | Notifications | `bell` | `NotifPanel` | `utms-settings.jsx:989-1033` | `#/settings/notif` | none |
| `security` | უსაფრთხოება | Security | `cog` | `SecurityPanel` | `utms-settings.jsx:1040-1090` | `#/settings/security` | none |
| `idp` | ინტეგრაცია | Integration | `list` | `IdPPanel` | `utms-settings.jsx:1093-1116` | `#/settings/idp` | none |
| `audit` | სისტემური ჟურნალი | System log | `clock` | `AuditLogPanel` | `utms-audit.jsx:152-417` | `#/settings/audit` | none |

Page subtitle for system sections: "სისტემის კონფიგურაცია — ხელმისაწვდომია მხოლოდ ადმინისტრატორისთვის" (System configuration — available to administrators only) (`utms-settings.jsx:163`). The prototype does not enforce this; production must gate these sections server-side and in navigation.

### 4.3 Settings tabs

| Section | Tab key | Label | Gloss | Deep link | file:line |
|---|---|---|---|---|---|
| access | `people` (default) | ხალხი და წვდომა | People and access | `#/settings/access` or `#/settings/access/people` | `utms-share.jsx:627, 688-794` |
| access | `approvals` | წაშლის დასტური და წაშლილები | Delete approvals and trash | `#/settings/access/approvals` | `utms-share.jsx:628, 796-851` |
| access | `log` | ჟურნალი | Log | `#/settings/access/log` | `utms-share.jsx:629, 853-889` |
| access | `backup` | ბექაფი | Backup | `#/settings/access/backup` | `utms-share.jsx:630, 956-1014` |
| org | `structure` (default) | სტრუქტურა | Structure | `#/settings/org` | `utms-orgknow.jsx:96`; `utms-voice.jsx:590-740` |
| org | `units` | ერთეულების ფუნქციები | Unit functions | `#/settings/org/units` | `utms-orgknow.jsx:97, 642-667` |
| org | `people` | თანამშრომლების მოვალეობები | Employee duties | `#/settings/org/people` | `utms-orgknow.jsx:98, 670-716` |
| org | `strategy` | სტრატეგია და სამოქმედო გეგმა | Strategy and action plan | `#/settings/org/strategy` (`focus` only via in-app nav) | `utms-orgknow.jsx:99, 720-831` |
| users | `users` (default) | მომხმარებლები | Users | `#/settings/users` | `utms-settings.jsx:710` |
| users | `groups` | ჯგუფები | Groups | not deep-linkable | `utms-settings.jsx:711, 715` |
| users | `ai` | AI თიქეთები | AI tickets (creation rights) | not deep-linkable | `utms-settings.jsx:712, 716` |
| audit | `log` / `saved` / `trash` / `policy` | ჟურნალი / შენახული / წაშლილი / პოლიტიკა | Log / Saved / Deleted / Policy | not deep-linkable | `utms-audit.jsx:215-220` |

Unknown `tab` values fall back to the default tab (`utms-share.jsx:1019`, `utms-orgknow.jsx:837`).

## 5. Navigation flowchart

```mermaid
flowchart LR
  subgraph Shell
    SB[Sidebar]
    TB[Topbar]
    FAB[Messenger trigger]
  end

  SB --> AI["ai: AI assistant / messenger page"]
  SB --> DASH[dashboard]
  SB --> TASKS["tasks: List / Kanban / Gantt"]
  SB --> PROJ["drafts: Projects"]
  SB --> DBOX["draftbox: Drafts"]
  SB --> AIT[aitickets]
  SB --> CAL[calendar]
  SB --> ARC[archive]
  SB --> AN[analytics]
  SB --> SPACE["tasks + space"]
  SB --> NEWSP[[New workspace drawer]]
  SB --> SET["settings (default sec: spaces)"]

  TB --> SRCH{{Top search flyout}}
  SRCH -->|result| TASK
  SRCH -->|space| SPACE
  SRCH -->|person / tag| TASKS
  SRCH -->|Enter| SR["search: results page"]
  TB --> BELL{{Bell popover}}
  BELL -->|item| TASK
  BELL -->|item with go| SETACC
  BELL -->|View all| NOT[notifs]
  TB --> NEW[[Create task modal]]
  NEW -->|Save as project| PROJ
  TB --> ROLE{{Profile / role menu}}
  ROLE --> ME["settings/me"]
  ROLE --> SETACC["settings/access"]

  FAB --> PANEL[[Messenger panel]]
  PANEL -->|expand| AI
  AI -->|voice| VOICE[["Voice conversation (#/voice)"]]
  VOICE -->|draft created| DBOX

  DASH -->|row / widget| TASK["task: task card"]
  DASH -->|show all| TASKS
  DASH -->|system widget| SETUSR["settings/users"]
  TASKS -->|row / card / bar| TASK
  AIT --> TASK
  PROJ -->|edit| TASKE["task (edit mode)"]
  PROJ --> TASK
  DBOX --> TASK
  CAL --> TASK
  ARC --> TASK
  ARC -->|template| PROJ
  NOT --> TASK
  SR --> TASK
  TASK -->|back crumb| SPACE
  TASK -->|archive banner| ARC
  TASK -->|duplicate| TASK
  TASK -->|delete from bar| TASKS
  TASK -->|strategy chip| ORGS["settings/org/strategy"]

  SET --> SETACC
  SET --> SETUSR
  SET --> ORGS
```

## 6. Breakpoints

The app watches `matchMedia('(max-width:1024px)')` (`utms-app.jsx:41, 95-100`) and passes `hidden={narrow && !sideOpen}` to the sidebar, which then gets `inert` and `aria-hidden` (`utms-shared.jsx:405`). Everything else is CSS.

| Width | Behaviour | Source |
|---|---|---|
| > 1024 px | Sidebar is a fixed rail, 104 px (icons + short labels) or 250 px expanded via the `side-toggle` chevron; state persisted in `utms.side.wide.v1`. | `utms.css:130, 1402-1415`; `utms-app.jsx:8-9, 39-40` |
| ≤ 1180 px | Dashboard / analytics widget grid collapses to one column. | `utms.css:935-938` |
| ≤ 1024 px (narrow) | Sidebar becomes an off-canvas drawer: `position:fixed; width:286px; max-width:86vw; transform:translateX(-101%)`; `.open` slides it in; scrim shown; items become full-width rows with labels and right-aligned badges; `side-x` close button shown; `side-toggle` hidden; topbar menu button shown; top search narrows to 170 px and the ⌘K hint hides; list view drops KPI/budget columns. Drawer closes on scrim click, close button, Esc, or any navigation. | `utms.css:939-975, 1434, 257`; `utms-app.jsx:110, 117, 175` |
| ≤ 820 px | Compact one-row topbar; back button replaces the menu button on detail pages; search input collapses to an icon; EditDock stretches to full width above the bottom edge; onboarding card becomes a bottom sheet (flips to top if the target is low). | `utms.css:2218-2240, 1171`; `utms-onboarding.jsx:104-107` |
| ≤ 760 px | Messenger page shows either the thread list or the conversation, with a back button. | `utms-messenger.jsx:645` |
| ≤ 900 / 700 / 560 / 440 / 374 px | Further layout tightening of cards, grids and forms (no IA change). | `utms*.css` |

Screenshots in this handoff use 1440 px (desktop) and 390 px (mobile).

## 7. Deep-link list

Read once at load by `readHashRoute` (`utms-app.jsx:18-29`). Base URL: `UTMS Dashboard.html`. Any deep link suppresses the first-visit onboarding tour (`utms-app.jsx:44`).

| Deep link | Opens |
|---|---|
| (none) / `#/dashboard` | Dashboard |
| `#/tasks` | Tasks (List tab) |
| `#/tasks/<userId>` | Tasks scoped to a user who shares work with you (e.g. `#/tasks/u2`) |
| `#/aitickets` (`/<userId>`) | AI tickets |
| `#/drafts` (`/<userId>`) | Projects |
| `#/draftbox` (`/<userId>`) | Drafts |
| `#/task/<uid>` | Task card (e.g. `#/task/FAC-2025-0184`); unknown UID → "task not found" |
| `#/calendar` | Calendar |
| `#/archive` | Archive |
| `#/analytics` | Analytics |
| `#/notifs` | Notifications |
| `#/ai` | AI assistant / messenger page |
| `#/voice` | Messenger page with the voice conversation dialog open |
| `#/settings` | Settings → Workspaces |
| `#/settings/me` | My profile |
| `#/settings/access` · `/people` · `/approvals` · `/log` · `/backup` | Access and assistant, by tab |
| `#/settings/spaces` | Workspaces |
| `#/settings/ai` | AI Gateway |
| `#/settings/kb` | AI knowledge |
| `#/settings/org` · `/units` · `/people` · `/strategy` | Org knowledge, by tab |
| `#/settings/users` | Users |
| `#/settings/rbac` | Roles and access |
| `#/settings/notif` | Notification settings |
| `#/settings/security` | Security |
| `#/settings/idp` | Integration (IdP) |
| `#/settings/audit` | System log |

Not deep-linkable: search results, task edit mode, Tasks Kanban/Gantt tabs, users/audit sub-tabs, strategy `focus`.

## 8. Client-side persistence (affects IA state)

| Key | Holds | file:line |
|---|---|---|
| `utms.theme.v1` | theme id | `utms-app.jsx:5` |
| `utms.side.wide.v1` | rail expanded | `utms-app.jsx:8` |
| `utms.onboarded.v1` | tour done | `utms-onboarding.jsx:5` |
| `utms.dataset.v1`, `utms.dataset.err.v1` | test dataset mode / error type | `utms-dataset.jsx:3` |
| `utms.notif.read.v1` | read notification ids | `utms-shared.jsx:464` |
| `utms.dashboard.layout.v2.<role>`, `utms.dashboard.views.v1`, `utms.dashboard.roledefaults.v2`, `utms.dash.seenshares.v1` | dashboard layout and saved/shared views | `utms-dashboard.jsx:2-4, 114` |
| `utms.analytics.layout.v1`, `utms.analytics.views.v1`, `utms.analytics.roledefaults.v1`, `utms.analytics.seenshares.v1` | analytics layout and views | `utms-analytics.jsx:4`; `utms-analytics-views.jsx:3-5` |
| `utms.share.v1` | sharing links, delete requests, access log, backups, task overlay | `utms-share.jsx:7` |
| `utms.kb.v1`, `utms.org.v1`, `utms.voice.modes.v1` | AI knowledge, org structure, voice modes | `utms-voice.jsx:35, 45, 69` |
| `utms.okn.v1` | unit functions, duties, strategy, versions | `utms-orgknow.jsx:17` |
| `utms.ms.pane`, `utms.ms.info` | messenger page side pane and info panel | `utms-messenger.jsx:616, 622` |

## 9. Notes for developers

- Replace the in-memory router with real URL routing (each `Route` field above maps to path/query params). The prototype clears the hash on the first in-app navigation, so URLs are not shareable after load.
- Known prototype gap: the Settings section nav changes local state only, so the topbar crumb keeps the section the page was opened with (e.g. it still shows "წვდომა და ასისტენტი" (Access and assistant) after switching to another section).
- Sidebar badges are global counts; decide whether production badges should be role/scope aware.
- System settings sections are not role-gated in the prototype (except the read-only locks in AI knowledge, Org knowledge, Groups, AI ticket rights and voice modes).
