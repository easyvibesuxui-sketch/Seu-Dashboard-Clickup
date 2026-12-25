# Screens

One section per screen ID from the fixed screen list. Shared chrome (sidebar, topbar, messenger trigger, toasts) is specified in "Information architecture and routes" and is not repeated here. All `file:line` references point to the prototype source; Georgian UI strings are quoted verbatim with an English gloss in parentheses.

Conventions used below:
- "Toast" = global toast via `showToast` / `window.utmsToast` (`utms-app.jsx:130-137`); 3.6 s, 5.2 s when it carries an undo button "დაბრუნება" (Undo). Every toast is also logged in the system audit log (`utms-audit.jsx:70-74`).
- "Inline flash" = a short-lived chip inside the page (not the global toast).
- The prototype "today" is fixed at 2026-01-14 (`GANTT_TODAY`, `utms-data.jsx:368`) for due-date and overdue maths; some workflow actions stamp the real current date instead (noted where relevant).
- The signed-in user is always Tamar Koreli (`u1`, `UTMS_ME`, `utms-task-panels.jsx:4`). The role switcher changes permissions and dashboard persona, not the user id.
- Settings "save dock": in sections `me`, `spaces`, `ai`, `users`, `rbac`, `notif`, `security`, `idp`, any input change or switch click marks the page dirty and shows the floating `EditDock` with "გაუქმება" (Cancel) and "შენახვა" (Save) (`utms-settings.jsx:139-143, 167`, `utms-shared.jsx:287-298`). Save → toast "პარამეტრები შენახულია" (Settings saved), or "პირადი პარამეტრები შენახულია" (Personal settings saved) on `me`; Cancel → toast "ცვლილებები გაუქმდა" (Changes discarded) and the panel remounts with its defaults. Sections `access`, `kb`, `org`, `audit` save immediately and never show the dock.

---

## s01-dashboard · Dashboard

**Route / how to reach**
- Default route (no hash) or `#/dashboard`; sidebar "დეშბორდი" (Dashboard). `DashboardView` (`utms-dashboard.jsx:133-549`), keyed by role (`utms-app.jsx:169`).

**Purpose**
- Role-aware, per-user customisable home board of KPI tiles and widgets, with saved and shared layouts ("views").

**Layout and components** (top to bottom)
- Page head (`utms-dashboard.jsx:296-355`): H1 "დეშბორდი" (Dashboard); sub "შემოდგომის სემესტრი 2025/2026 · ბოლო განახლება დღეს, 14:22" (Autumn semester 2025/2026 · last updated today, 14:22). Right: view picker `an-vpick` "ხედი" (View) + current view name; "&lt;n&gt; ახალი გაზიარებული ხედი" (n new shared views) inbox button with avatar stack (only if unseen shares); inline flash chips; "მორგება" (Customise).
- `UtFirstRun` block only when the dataset has no tasks (`utms-dashboard.jsx:357`, see s39).
- Scope bar `db-scope` (`utms-dashboard.jsx:358-375`): "ხედვის არეალი — &lt;scope label&gt;" (Scope of view — label) + description; avatar stack of people in scope; counts; persona avatar + role label; "როლის ნაგულისხმევი" (Role default) reset button when the layout differs from the role preset.
- Borrowed-view banner `an-borrow` when viewing a colleague's shared view (`utms-dashboard.jsx:377-387`).
- Edit bar `an-editbar` in customise mode (`utms-dashboard.jsx:400-411`) with `EditDock`.
- Metric tiles grid `an-kpis` (2-4 columns) (`utms-dashboard.jsx:413-434`).
- Widget grid `an-grid` of `DbWidget` cards, half or full width; each has an expand button "სრულ ეკრანზე" (Full screen) opening the focus modal (`utms-dashboard.jsx:436-476`).
- Modals: block library "დეშბორდის მორგება" (Customise dashboard) (`utms-dashboard.jsx:478-546`); `AnShareModal`, `AnViewsManager` (`utms-analytics-views.jsx:60, 207`).

**Data shown**
- Tasks: `activeTasks()` filtered by selected spaces and the role scope `dbScopeFor` (`utms-dashboard.jsx:78-91, 193-243`). Persona and scope come from `ROLE_DEFAULTS` (`utms-data.jsx:402-409`): Administrator → `u1`, whole system; Head → `s7`, subordinates; Curator → `u4`, curated tasks; Author → `u2` / Owner → `u6` / Stakeholder → `u5`, own work. Scope labels: "მთელი სისტემა" (Whole system), "ჩემი კურაციის გუნდი" (My curation team), "დაქვემდებარებული ერთეული" (Subordinate unit), "ჩემი სამუშაო" (My work) (`utms-data.jsx:410-415`).
- Initial layout: saved per-role layout (`utms.dashboard.layout.v2.<role>`) → role default view/preset (`utms-dashboard.jsx:125-131`). Presets (`utms-dashboard.jsx:40-65`): "სტანდარტული" (Standard), "ჩემი დღე" (My day, Author/Owner default), "ხელმძღვანელობა" (Leadership), "კოორდინატორი" (Coordinator), "მინიმალური" (Minimal, Stakeholder default), "სისტემური მიმოხილვა" (System overview, Administrator only/default), "დაქვემდებარებული ერთეული" (Subordinate unit, Head only/default), "კურატორის ხედი" (Curator view, Curator/Administrator).
- Metrics (`utms-dashboard.jsx:6-18, 245-257`): "აქტიური ამოცანა" (Active tasks), "ბიუჯეტი — ათვისება" (Budget — utilisation %), "დროულობა" (On-time, static 78%), "ვადაგადაცილებული" (Overdue), "ჩემზეა მიბმული" (Assigned to me), "დამტკიცების მოლოდინში" (Pending approval), "დამტკიცებული" (Approved), "პროექტები" (Projects), "ჩემს კურაციაში" (In my curation), Administrator-only "მომხმარებლები" (Users) and "მოქმედებების ჟურნალი · 24 სთ" (Action log · 24 h, static "1 284").
- Widgets (`utms-dashboard.jsx:22-37, 597-898`): "ჩემი ამოცანები" (My tasks), "საჭიროებს ჩემს ქმედებას" (Needs my action: pending_review / pending_cr), "მოახლოებული ვადები" (Upcoming deadlines, ≤ 60 days, top 5), "AI შეჯამება" (AI summary, static text about FAC-2025-0184), "KPI პროგრესი" (KPI progress, static 12-week series), "ამოცანები სივრცეების მიხედვით" (Tasks by workspace), "ბიუჯეტი სივრცეების მიხედვით" (Budget by workspace), "გუნდის დატვირთვა" (Team workload), "აქტივობის ჟურნალი" (Activity log, static `DB_FEED`), "პორტფელის ცხრილი" (Portfolio table, full width), Administrator-only "სისტემის მდგომარეობა" (System status), "ამოცანები სტატუსების მიხედვით" (Tasks by status), Head-only "დაქვემდებარებულთა დრაფტები" (Subordinates' drafts) and "დაქვემდებარებულთა ამოცანები" (Subordinates' tasks, with filter "ყველა / ძირ. განმახორციელებელი / ჩართული მხარე" (All / main implementer / involved party)).

**Actions**
- View picker: choose a preset, "ჩემი ხედები" (My views, × deletes), "კოლეგებმა გამიზიარეს" (Shared by colleagues); footer "ამჟამინდელი ხედის შენახვა და გაზიარება" (Save and share current view) → `AnShareModal`; "ხედების მართვა — ვის რა ვუზიარე" (Manage views — what I shared with whom) → `AnViewsManager` (tabs "ჩემი ხედები" (My views) / "გამიზიარეს" (Shared with me)).
- Borrowed banner: "დახურვა" (Close) / "ჩემს ხედებში დამატება" (Add to my views, makes a private copy).
- "მორგება" (Customise) → edit mode: drag tiles/widgets to reorder, half/full width buttons "ნახევარი სიგანე" / "სრული სიგანე" (Half / Full width), × "დამალვა" (Hide), "გადატვირთვა" (Reset to role preset), "ბლოკები და მეტრიკები" (Blocks and metrics) → library; `EditDock` Save writes `utms.dashboard.layout.v2.<role>`, Cancel restores the snapshot.
- Library modal: search "მოძებნე ბლოკი ან მეტრიკა…" (Find a block or metric…), workspace chips (at least one must stay selected), metric switches, widget switches grouped by category, size buttons, "როლის ნაგულისხმევზე დაბრუნება" (Back to role default), "მზადაა" (Done).
- Widget rows → task card; "მაჩვენე ყველა" (Show all, when > 5) → `tasks {scope:'mine'}` / `tasks {statuses:[pending_review,pending_cr]}` / `drafts`; status bars → `tasks {statuses:[k]}` or `drafts`; AI card "ნახე დეტალები" (See details) → FAC-2025-0184; System widget "მომხმარებლების მართვა" (Manage users) and role legend → `settings/users`.
- Permissions: metric/widget/preset availability filtered by `roles` (`dbAllow`, `utms-dashboard.jsx:38`).

**Validation**
- Workspace filter cannot become empty (`toggleSpace`, `utms-dashboard.jsx:288`).

**Empty / error / loading**
- No widgets: "დეშბორდი ცარიელია" (Dashboard is empty) / "დაამატე ბლოკები, რომ დეშბორდი შენს საჭიროებაზე მოირგო." (Add blocks to tailor the dashboard) / "ბლოკის დამატება" (Add block) (`utms-dashboard.jsx:462-468`).
- Widget empties: "აქტიური ამოცანა არ არის — ყველაფერი დამტკიცებულია." (No active tasks — everything approved) (`:621`), "ქმედება არ საჭიროებს — სუფთაა." (Nothing needs action — all clear) (`:645`), "უახლოეს 60 დღეში ვადა არ იწურება." (No deadlines in the next 60 days) (`:668`), "დაქვემდებარებულებს დრაფტი არ აქვთ." (Subordinates have no drafts) (`:774`), "ამოცანა არ არის." (No tasks) (`:794`), "ამ ფილტრით ამოცანა არ მოიძებნა." (No tasks for this filter) (`:591`).
- Dataset error → s41. No loading state.

**Toasts and messages**
- Toast with undo: "ბლოკი „&lt;title&gt;“ დაიმალა" (Block "title" hidden) (`utms-dashboard.jsx:278`); "მეტრიკა „&lt;label&gt;“ დაიმალა" (Metric "label" hidden) (`:282`).
- Inline flash: "ხედი შენახულია" / "ხედი შენახულია და გაზიარებულია" (View saved / saved and shared) (`:165`); "დაემატა ჩემს ხედებში — უკვე შეგიძლია შეცვლა" (Added to my views — you can edit it now) (`:172`); "ხედი წაშლილია" (View deleted) (`:174`); "&lt;name&gt; — წვდომა მოხსნილია" (access revoked) (`:179`); "გაზიარება გაუქმებულია — ხედი ისევ მხოლოდ შენია" (Sharing cancelled — the view is yours only again) (`:181`); "ცვლილებები გაუქმდა" (Changes discarded) (`:190`); "დაბრუნდა როლის ნაგულისხმევ ხედზე" (Back to the role default view) (`:373`); "დაბრუნდი შენს ხედზე" (Back to your view) (`:384`); "შენახულია" (Saved) (`:349`).

**Notes for developers**
- Several numbers are hard-coded mocks (deltas "+3", on-time 78%, audit count, AI insight, KPI chart, activity feed); replace with API data.
- Share link base is `utms.seu.edu.ge/dashboard/v/` (`utms-dashboard.jsx:391`).
- Role defaults map uses analytics role ids (`Dean`, `Rector`) — `Head` maps to `Dean` (`dbRdKey`, `utms-dashboard.jsx:67`).

---

## s02-tasks-list · Tasks, List tab

**Route / how to reach**
- `#/tasks`, sidebar "ამოცანები" (Tasks); List is the default tab. `TasksView` (`utms-views.jsx:248-487`) + `ListView` (`utms-views.jsx:535-642`).
- Variants: `{space}` (sidebar workspace item; H1 = space name), `{owner}` (H1 = person), `{tag}` (H1 = "#tag"), `{statuses}`, `{scope:'mine'}`.

**Purpose**
- Operational task list grouped and filtered, with quick add and row actions.

**Layout and components**
- Page head (`utms-views.jsx:312-334`): H1 "ამოცანები" (Tasks); sub "&lt;n&gt; ამოცანა · ყველა სამუშაო სივრცე" (n tasks · all workspaces) or "სადაც მე ვარ owner, curator ან stakeholder" (where I am owner, curator or stakeholder) + active filter labels. Right: `ShWhose` "ვისი სამუშაო" (Whose work) select (only if someone shares with you); admin-only "სივრცის რედაქტირება" (Edit workspace) on a space list; scope toggle "ჩემი" (Mine) / "გუნდი" (Team) (not on space/owner/tag lists); view tabs "სია" (List) / "Kanban" / "Gantt".
- `ShWhoseBanner` when viewing a shared account (`utms-share.jsx:545-560`).
- Status panels `st-panels` (`utms-views.jsx:337-355`): "ყველა" (All) + one per status with counts.
- Filter bar (`utms-views.jsx:356-452`): "წყარო: &lt;value&gt;" (Source: All / "AI თიქეთები" (AI tickets) / "ხელით შექმნილი" (Created manually)); "სტრატეგია: &lt;value&gt;" (Strategy: goal / action / "კავშირის გარეშე" (Not linked)); "სტატუსი: &lt;value&gt;" (Status, multi-select, "ფილტრის გასუფთავება" (Clear filter)); "დაჯგუფება: &lt;value&gt;" (Group by: "სტატუსი" (Status), "სივრცე" (Workspace), "შემსრულებელი" (Owner), "პრიორიტეტი" (Priority), "სტრატეგიული მიზანი" (Strategic goal)); caption "მიმდინარე კვირა &lt;range&gt; · ვადაგადაცილებული: &lt;n&gt;" (Current week · overdue: n); "ახალი ამოცანა" (New task).
- `ListView`: column header "ამოცანა / გუნდი / ვადა / KPI / ბიუჯეტი / პროგრესი" (Task / Team / Due / KPI / Budget / Progress); collapsible group headers with count and "+" quick add; rows; "კიდევ &lt;n&gt;-ის ჩვენება" (Show n more, page size 20); "დაამატე ამოცანა" (Add task) inline row.

**Data shown**
- Root, non-deleted, non-archived, non-draft tasks from `UTMS_TASKS` (`utms-data.jsx:41-322`, plus archive/share/messenger seeds), after shared-account, route, scope, source, strategy and status filters (`utms-views.jsx:261-276`).
- Row: due date tile (month + day), status dot (when not grouped by status), AI mark, title, Cross-Space chip, share mark, UID, space id, "&lt;n&gt; ქვე" (n sub) badge, avatar stack (owner, curator, stakeholders), due relative text ("დღეს" (today), "&lt;n&gt; დღეში" (in n days), "&lt;n&gt; დღე ვადის შემდეგ" (n days overdue), "ვადა არ არის" (no due date)), KPI current/target, budget, KPI progress bar coloured green > 70, amber 30-70, red < 30 (`utms-data.jsx:356-363`), "არ დაწყ." (Not started) at 0%. Overdue rows get class `rlate`.

**Actions**
- Row click / Enter / Space → task card.
- Row "⋯" `TaskActions` (`utms-actions.jsx:244-303`): "ბარათის გახსნა" (Open card), "დუბლირება" (Duplicate), "არქივში გადატანა" (Move to archive) or "არქივიდან დაბრუნება" (Restore from archive), "წაშლა" (Delete). Disabled items show the reason as tooltip and a footnote (`taskRights`, `utms-actions.jsx:69-96`): duplicate needs an editing role; archive is Administrator-only; delete is Administrator, or the author of an own draft with `remove` right, or a shared-account delete request. Each opens `TaskActionDialog` (s08).
- Status panels: single-select toggle; dropdown: multi-select.
- Quick add: typing a title + Enter/"შენახვა" (Save) creates a task immediately (`makeTask`, `utms-views.jsx:516-527`) in the group's status/space/owner/priority, defaults `FAC.CS`, `pending`, owner `u2`, curator `u4`, due +30 days. Esc / "გაუქმება" (Cancel) closes.
- "ახალი ამოცანა" (New task) dispatches `utms:newtask` → s37.
- Admin on a space list: "სივრცის რედაქტირება" (Edit workspace) → `NewSpaceDrawer` in edit mode.

**Validation**
- Quick add: Save disabled while the title is blank; blank Enter closes the row.

**Empty / error / loading**
- No tasks at all → `UtFirstRun` (s40). Filter-specific empty states (`utms-views.jsx:457-479`): "ამ სტრატეგიულ პუნქტზე ამოცანა არ არის" (No tasks for this strategy item) + "ყველა ამოცანა" (All tasks); "ამ წყაროთი ამოცანა არ არის" (No tasks from this source); "შენ ჯერ არცერთ ამოცანაში არ ხარ ჩართული" (You are not involved in any task yet) + "გუნდის ამოცანები" (Team tasks); "ამ სივრცეში აქტიური ამოცანა არ არის" (No active tasks in this workspace); "აქტიური ამოცანა არ არის" (No active tasks) with "დრაფტები ჩანს „პროექტებში“, დასრულებული — „არქივში“." (Drafts are in "Projects", finished ones in "Archive") + "პროექტები" (Projects).
- Status filter with no hits: "ამ ფილტრით ამოცანა არ არის" (No tasks for this filter) + "ფილტრის გაუქმება" (Clear filter).
- Dataset error → s41.

**Toasts and messages**
- "სივრცე განახლდა — &lt;id&gt;" (Workspace updated) (`utms-views.jsx:311`).
- Task action dialog toasts: see s08.

**Notes for developers**
- Quick add bypasses the draft/approval flow and the create modal — confirm whether production should allow it.
- Tab, filters and grouping are local state; they reset on navigation.

---

## s03-tasks-kanban · Tasks, Kanban tab

**Route / how to reach**
- `#/tasks`, then tab "Kanban". `KanbanView` (`utms-views.jsx:670-728`).

**Purpose**
- Status board; drag cards between columns along allowed workflow transitions.

**Layout and components**
- Same page head, status panels and filter bar as s02, except: the status dropdown is replaced by "სვეტები: &lt;n&gt; / &lt;total&gt;" (Columns) while no status filter is active (`utms-views.jsx:394-417`), with column toggles, "ყველა" (All) and "ნაგულისხმევი" (Default); no group-by.
- Board `kanban-board`: one `section.kan-col` per visible status (header dot, label, count), cards `button.kan-card`.

**Data shown**
- Columns: all statuses except "პროექტი" (Draft) by default (`KAN_DEFAULT`, `utms-views.jsx:231`).
- Card: UID, AI mark + title, share mark (creator/pending delete), space pill, "მაღალი" (High) priority pill, Cross-Space chip, progress bar, KPI current/target, owner + curator avatars.

**Actions**
- Click card → task card.
- Drag (only cards whose status has outgoing moves; others are `locked`): allowed transitions `KAN_MOVES` (`utms-views.jsx:645-650`): pending → in_progress (owner); in_progress → pending_cr / pending_review / suspended (owner); suspended → in_progress (owner); pending_review → approved / in_progress (curator only). While dragging, each column shows "ჩააგდე აქ · შემსრულებელი|კურატორი" (Drop here · implementer|curator) or the refusal reason (`utms-views.jsx:700`).
- Side effects (`kanApply`, `utms-views.jsx:658-669`): pending→in_progress sets start = today; → pending_review sets end = today and review stage 1; → approved sets progress 100 and approval date; logs to the activity log; runs parent roll-up.

**Validation**
- `kanRule` (`utms-views.jsx:651-657`): refusal reasons "დამტკიცებული — მხოლოდ წასაკითხი" (Approved — read only), "CR-ს კურატორი წყვეტს ღილაკით" (The curator decides a CR with the button), "ეს გადასვლა არ არსებობს" (This transition does not exist), "მხოლოდ კურატორი — &lt;name&gt;" (Curator only — name).

**Empty / error / loading**
- Empty column: "ცარიელია" (Empty). All columns hidden: "ყველა სვეტი დამალულია" (All columns hidden) / "„სვეტები“-ს მენიუდან აირჩიე სტატუსი, რომელიც ბორდზე უნდა გამოჩნდეს." (Pick statuses in the "Columns" menu) (`utms-views.jsx:683`).

**Toasts and messages**
- "ვერ გადავიდა — &lt;reason&gt;" (Could not move — reason) (`utms-views.jsx:679`).
- "&lt;uid&gt; → &lt;status&gt;" with undo (restores the snapshot and logs "ცვლილება გაუქმდა" (Change undone)) (`utms-views.jsx:681`).

**Notes for developers**
- Curator check compares with the fixed user `u1`, not the selected role; drag is allowed for any role. Production must enforce transitions per role/assignment server-side.
- "Today" here uses the real clock, not `GANTT_TODAY`.

---

## s04-tasks-gantt · Tasks, Gantt tab

**Route / how to reach**
- `#/tasks`, then tab "Gantt". `GanttView` (`utms-views.jsx:731-771`).

**Purpose**
- Timeline of root tasks and their sub-tasks over the semester window.

**Layout and components**
- Same page head / status panels / filter bar as s02 (status dropdown, no group-by).
- `gantt-wrap`: header row "დასახელება" (Name) + months "ოქტ. ნოე. დეკ. იან. თებ. მარ." (Oct–Mar); one row per task, sub-tasks indented with "↳"; bar `button.gbar` coloured by status with inner progress fill and "&lt;p&gt;%" label; vertical today line.

**Data shown**
- Filtered root tasks + all their children (`utms-views.jsx:732-736`). Bar position from `dateToPct` over fixed window 2025-10-01 … 2026-03-31 (`utms-data.jsx:366-373`), clamped; minimum width 3%.

**Actions**
- Click bar → task card. Bars have `aria-label` "&lt;title&gt; — &lt;start&gt;-დან &lt;end&gt;-მდე, პროგრესი &lt;p&gt;%" (from start to end, progress p%).

**Validation**
- None.

**Empty / error / loading**
- Task without dates: "ვადა არ არის" (No due date) instead of a bar (`utms-views.jsx:763`). List-level empty states as in s02.

**Toasts and messages**
- None.

**Notes for developers**
- The timeline window is hard-coded; production needs a scrollable/zoomable range. Tasks outside the window are clamped to its edges.

---

## s05-aitickets · AI tickets

**Route / how to reach**
- `#/aitickets`, sidebar "AI თიქეთები" (AI tickets). `TasksView` with `route.ai = true` (`utms-app.jsx:151`).

**Purpose**
- All tickets the AI agent "ჯეიმს ბონდი" (James Bond) created from messenger chats, voice messages, calls and voice conversations, including drafts.

**Layout and components**
- As s02-s04 with differences: H1 "AI თიქეთები" (AI tickets); sub "&lt;n&gt; თიქეთი · ჯეიმს ბონდმა შექმნა მესენჯერის საუბრებიდან, ვოის მესიჯებიდან და ზარებიდან" (n tickets · created by James Bond from messenger chats, voice messages and calls) (`utms-views.jsx:283-289`); no "წყარო" (Source) dropdown; status panels and Kanban columns include "პროექტი" / "დრაფტი" (Draft) (`utms-views.jsx:256, 280`).
- Each row/card shows the AI mark `AiMark` ("AI", tooltip "AI თიქეთი · ჯეიმს ბონდი, &lt;source&gt;" (AI ticket · James Bond, source), plus "— ჯერ არ შემოწმებულა" (not reviewed yet) until first edit) (`utms-messenger.jsx:652-666`).

**Data shown**
- Root active tasks with `aiSource`: seeded FAC-2025-0203 (call) (`utms-messenger-core.jsx:91-96`), three AI drafts (voice, chat, call-from-detail) (`utms-messenger-core.jsx:322-335`), ADM-2026-0072 (assistant chat draft) (`utms-share.jsx:100-107`), plus any created in the session.

**Actions**
- Same as s02-s04 (row menu, filters, tabs, new task).

**Validation**
- As s02.

**Empty / error / loading**
- "AI თიქეთი ჯერ არ არის" (No AI tickets yet) or, in "Mine", "შენთან დაკავშირებული AI თიქეთი ჯერ არ არის" (No AI tickets related to you yet); text "ჯეიმს ბონდი თიქეთს ქმნის მესენჯერის ვოის მესიჯიდან, ჩატის საუბრიდან ან ზარის ჩანაწერიდან — შექმნილი აქ გამოჩნდება." (James Bond creates tickets from voice messages, chats or call recordings — they appear here); button "AI ასისტენტი" (AI assistant) → `ai` (`utms-views.jsx:457-460`).

**Toasts and messages**
- As s02.

**Notes for developers**
- Same component as Tasks; drafts appear here and also in "დრაფტები" (Drafts, s07).

---

## s06-drafts · Projects (drafts)

**Route / how to reach**
- `#/drafts`, sidebar "პროექტები" (Projects). Also after creating a task (s37) and after "შაბლონად" (As template) in the archive. `DraftsView` (`utms-drafts.jsx:242-378`).

**Purpose**
- Workspace for manually planned initiatives in status "პროექტი" (Draft): check readiness and send for approval.

**Layout and components**
- Page head: H1 "პროექტები" (Projects); sub "&lt;n&gt; დრაფტი · &lt;m&gt; მზადაა გასაგზავნად · ჯერ არ არის ოპერაციულ ნაკადში" (n drafts · m ready to send · not yet in the operational flow); `ShWhose`; scope tabs "ჩემი" (Mine) / "გუნდი" (Team).
- Filter bar: sort "ბოლო ცვლილება" (Last change) / "მზადყოფნა" (Readiness); "წყარო: &lt;value&gt;" (Source) dropdown; right: "ყველა მზა დრაფტის გაგზავნა" (Send all ready drafts) when any are ready.
- Card grid `dr-grid` of `dr-card`: UID, updated date, title button (with AI mark), space pill, share mark, avatar stack, readiness bar + %, missing-field chips or "ყველა სავალდებულო ველი შევსებულია" (All required fields filled), actions.

**Data shown**
- `UTMS_TASKS.filter(isProjectDraft)`: status draft, not deleted, no `aiSource`/`quick` flag (`utms-drafts.jsx:22-23`). Seed: FAC-2025-0221, RES-2026-0007, ADM-2026-0003, FAC-2026-0012, FAC-2026-0035 (`utms-data.jsx:167-221`), ADM-2026-0073 (pending delete) (`utms-share.jsx:108-114`).
- Readiness = share of 6 fields (`DRAFT_FIELDS`, `utms-drafts.jsx:4-11`): "დასახელება" (Title), "სივრცე" (Workspace), "Owner / Curator", "ვადები" (Dates), "ბიუჯეტი" (Budget > 0), "KPI სამიზნე" (KPI target > 0).
- "Mine" = owner, curator or stakeholder is `u1` (`utms-drafts.jsx:252`).

**Actions**
- Title → task card; "რედაქტირება" (Edit) → task card in edit mode (`{edit:true}`).
- "დამტკიცებაზე" (For approval): if readiness 100% marks the card "გაგზავნილია — შესრულების მოლოდინში" (Sent — pending implementation); otherwise shows a toast with missing fields (`utms-drafts.jsx:362-366`).
- Copy icon "დუბლირება" (Duplicate) → new draft "&lt;title&gt; (ასლი)" (copy).
- Trash "წაშლა" (Delete): soft delete via sharing layer (pending request if the draft is in someone else's account); disabled with tooltip "წაშლის მოლოდინში — ელოდება დასტურს" (Pending delete — awaiting approval) when already requested.
- "ყველა მზა დრაფტის გაგზავნა" (Send all ready drafts).

**Validation**
- Sending requires readiness = 100%.

**Empty / error / loading**
- "დრაფტები არ არის" (No drafts) / "ახალი ამოცანა იქმნება „პროექტის" სტატუსით და აქ ჩნდება, სანამ არ გაიგზავნება დამტკიცებაზე." (A new task is created with "Draft" status and appears here until sent for approval) (`utms-drafts.jsx:322-328`).
- Dataset error → s41 (`drafts` is in `DS_DATA_VIEWS`).

**Toasts and messages**
- "&lt;uid&gt; გაიგზავნა დამტკიცებაზე" (sent for approval) (`utms-drafts.jsx:260`); "&lt;n&gt; დრაფტი გაიგზავნა დამტკიცებაზე" (n drafts sent for approval) (`:315`).
- "დაუსრულებელია — შეავსე &lt;n&gt; სავალდებულო ველი: &lt;fields&gt;" (Incomplete — fill n required fields: …) (`:365`).
- Delete: "&lt;uid&gt; — წაშლის მოთხოვნა გაიგზავნა · დასტური: &lt;name&gt;. ჩანაწერი რჩება, სანამ არ დაადასტურებს" (delete request sent · approver: name. The record stays until approved) with undo (`:265`); "&lt;uid&gt; წაიშალა პროექტებიდან — წაშლილებშია" (deleted from projects — in trash) with undo (`:266`); fallback "&lt;uid&gt; წაიშალა პროექტებიდან" (`:269`).
- "&lt;newUid&gt; შეიქმნა &lt;uid&gt;-ის ასლად" (created as a copy of uid) (`:277`).

**Notes for developers**
- "Sent" is local UI state only; the task status does not change (no approval backend). Production: submitting should move the draft into the approval workflow.

---

## s07-draftbox · Draft box

**Route / how to reach**
- `#/draftbox`, sidebar "დრაფტები" (Drafts). Also from the voice dialog "დრაფტებში" (To drafts) and messenger ticket list. `DraftBoxView` (`utms-drafts.jsx:129-240`).

**Purpose**
- Inbox of AI-generated or quick drafts awaiting conversion into tickets ("გათიქეთება" (ticketing)).

**Layout and components**
- Page head: H1 "დრაფტები" (Drafts); sub "&lt;n&gt; დრაფტი · AI-ით შექმნილი ჩატიდან, ვოისიდან, ზარიდან, ხმოვანი საუბრიდან და თიქეთის დეტალურიდან · ჯერ არ არის ნაკადში" (n drafts · AI-created from chat, voice, call, voice conversation and ticket detail · not in the flow yet); `ShWhose`; "ჩემი" (Mine) / "გუნდი" (Team).
- Source filter chips with counts: "ყველა" (All), "ჩატი" (Chat), "ვოისი" (Voice), "ზარი" (Call), "თიქეთის დეტალური" (Ticket detail), "ხმოვანი საუბარი" (Voice conversation) (`utms-drafts.jsx:25-32`).
- Card grid: "AI · &lt;from source&gt;" chip, updated date, title, UID, space pill, share mark, `OkDraftLine` (strategy chip or AI owner hint), owner and due ("არ არის" (none) highlighted), missing chips "აკლია: &lt;field&gt;" (Missing: field), actions.

**Data shown**
- `isQuickDraft`: status draft with `aiSource` or `quick` (`utms-drafts.jsx:22`), sorted by updated date. "Mine" = owner, AI creator or draft author is `u1`.

**Actions**
- Title / "გახსნა" (Open) → task card.
- "გათიქეთება" (Ticketise) → inline `DraftTicketForm` (`utms-drafts.jsx:53-108`): "სათაური" (Title), "შემსრულებელი" (Owner, placeholder "აირჩიე…" (Choose…)), "ვადა" (Due); note "თიქეთი გადავა „შესრულების მოლოდინში“ და გამოჩნდება ამოცანების სიაში." (The ticket goes to "Pending implementation" and appears in Tasks); "გაუქმება" (Cancel) / "თიქეთად გადაქცევა" (Convert to ticket). On success the card shows "თიქეთია — შესრულების მოლოდინში" (It's a ticket — pending implementation) + "თიქეთის გახსნა" (Open ticket). Conversion sets status `pending`, start date, `ticketed` meta, logs, and teaches the AI knowledge base (`draftToTicket`, `utms-drafts.jsx:41-50`).
- Trash → inline confirm "წაიშალოს დრაფტი &lt;uid&gt;?" (Delete draft uid?) or, for another account, "დრაფტი სხვის ანგარიშშია — გაიგზავნოს წაშლის მოთხოვნა &lt;uid&gt;?" (The draft is in someone else's account — send a delete request?) with "გაუქმება" (Cancel) / "დრაფტის წაშლა" (Delete draft).

**Validation**
- On blur and submit (`utms-drafts.jsx:60-73`): "შეიყვანე სათაური" (Enter a title), "აირჩიე შემსრულებელი" (Choose an owner), "მიუთითე ვადა" (Set a due date), "ვადა წარსულშია — აირჩიე დღევანდელი ან უფრო გვიანი თარიღი" (Due date is in the past — choose today or later). Errors clear on edit; focus moves to the first invalid field; fields get `aria-invalid` / `aria-describedby`.

**Empty / error / loading**
- "დრაფტები არ არის" (No drafts) / "ჩატში, ვოისში ან ზარში ბონდს სთხოვე „დრაფტის შექმნა“ — დრაფტი აქ გამოჩნდება და აქედანვე გადააქცევ თიქეთად." (Ask Bond to "create a draft" in a chat, voice message or call…) + "მესენჯერის გახსნა" (Open messenger); with filter: "ამ წყაროდან დრაფტი არ არის" (No drafts from this source) / "აირჩიე სხვა წყარო ან „ყველა“." (`utms-drafts.jsx:177-184`).
- Dataset error → s41 (`draftbox` is in `DS_DATA_VIEWS`, `utms-app.jsx:30`).

**Toasts and messages**
- "&lt;uid&gt; გადაიქცა თიქეთად — შესრულების მოლოდინში" (converted to a ticket — pending implementation) (`utms-drafts.jsx:217`).
- "&lt;uid&gt; — დრაფტი წაიშალა" (draft deleted) with undo (`:149`); "&lt;uid&gt; — წაშლის მოთხოვნა გაიგზავნა · დასტური: &lt;name&gt;" (delete request sent · approver) with undo (`:148`).

**Notes for developers**
- Two "draft" concepts: Projects (s06, planned initiatives) vs Drafts (s07, AI/quick capture). Both use status `draft`.

---

## s08-task-view · Task detail, view mode

**Route / how to reach**
- `#/task/<uid>` (e.g. `#/task/FAC-2025-0184`), or any task row/card/bar/notification/search hit. `TaskDetailView` (`utms-views.jsx:921-1207`).

**Purpose**
- Full task card: status and workflow actions, people, dates, budget, sub-tasks, description, KPIs, attachments, comments and activity.

**Layout and components**
- Topbar crumb: "SEU / &lt;space name&gt; / &lt;UID&gt;" + task title; back button → space list.
- `td-bar` (`utms-views.jsx:956-964`): "← &lt;space name&gt;" button; right: `EditActions` — "რედაქტირება" (Edit) button for roles with an edit scope, or pill "მხოლოდ ნახვა" (View only) (`utms-shared.jsx:301-317`); `TaskActions` "⋯" (duplicate / archive / delete).
- Banners (conditional): `ArchiveBanner` "დაარქივების რიგში — &lt;n&gt; დღე" (In the archive queue — n days) or "არქივირებული — მხოლოდ წასაკითხად" (Archived — read only) + "არქივში ნახვა" (View in archive) (`utms-archive.jsx:153-175`); `DraftTicketBanner` for quick drafts "დრაფტი — ჯერ არ არის ოპერაციულ ნაკადში" (Draft — not yet in the operational flow) + "გათიქეთება" (Ticketise) (`utms-drafts.jsx:111-126`); `SharePendingBanner` "წაშლის მოლოდინში — ჩანაწერი ჯერ არ წაშლილა" (Pending delete — not deleted yet) with "უარყოფა" (Reject) / "დადასტურება" (Approve) for the account owner, or "მოთხოვნის გაუქმება" (Cancel request) for the requester (`utms-share.jsx:563-583`); deleted banner "წაშლილი ჩანაწერი — არ ჩანს სამუშაო ხედებში" (Deleted record — not shown in work views) + "აღდგენა" (Restore) (`utms-views.jsx:988-997`).
- Main column: head (UID, department chip, H1 title, badges: `StatusEditor` pill, "მაღალი პრიორიტეტი" (High priority), Cross-Space chip with tooltip, share mark, avatar stack, tags) (`utms-views.jsx:1001-1015`); `AiSourceSection` "წყარო" (Source, AI tickets only) (`utms-messenger.jsx:795-822`); `OkSuggestBlock` "AI შეთავაზება" (AI suggestion, AI drafts only) (`utms-orgknow.jsx:869-1006`); fields grid; `CrossSpaceApproval` (cross-space sub-tasks); "ქვეამოცანები" (Sub-tasks); "აწერა" (Description — label typo in source for "აღწერა"); "KPI მაჩვენებლები" (KPI indicators).
- Side column: "დანართები" (Attachments) card; `StreamCard` tabs "კომენტარები" (Comments) / "აქტივობა" (Activity) with counts.

**Data shown**
- Fields (`utms-views.jsx:1020-1088`): "შემსრულებელი" (Owner); "რატომ ეს შემსრულებელი" (Why this owner — AI match to unit functions/duties or "ფუნქციებსა და მოვალეობებში დამთხვევა ვერ მოიძებნა" (No match in functions and duties)) (`utms-orgknow.jsx:1009-1018`); "კურატორი" (Curator); "დაწყება" (Start); "დასრულება" (End) + "CR მოლოდინში" (CR pending) pill; "ბიუჯეტი" (Budget), "ათვისებული:" (Spent) and %; "ჩართული მხარეები" (Stakeholders, people and groups); "სტრატეგია" (Strategy: chip "მიზანი › ამოცანა › ღონისძიება" (Goal › Objective › Action) or "არ არის დაკავშირებული" (Not linked)).
- Sub-task rows: progress checkbox, title, Cross-Space chip, UID, space, owner, status pill, KPI, %.
- KPI blocks: label, "ძირითადი" (Primary) pill on the first, "საწყისი / სამიზნე / მიმდინარე" (Base / Target / Current), bar, "პროგრესი · &lt;p&gt;%" and formula "(მიმდ. − საწყისი) / (სამიზნე − საწყისი)" (current − base) / (target − base).
- Cross-Space approval (`utms-views.jsx:127-178`): "ორეტაპიანი დამტკიცება · Cross-Space" (Two-stage approval), steps "დასრულების დეკლარაცია" (Completion declaration), "ეტაპი 1 — რევიზია" (Stage 1 — review, parent owner), "ეტაპი 2 — დამტკიცება" (Stage 2 — approval, parent curator); line manager as Read-only / Informed; note "შეზღუდვა: …" (Restriction: the implementer's direct manager cannot veto, block or change status).
- Seeded per task on first open (`seedTask`, `utms-task-panels.jsx:14-39`): comments and files for FAC-2025-0184, 4 generic log entries for every task.

**Actions** (view mode)
- Status pill menu "სტატუსის შეცვლა" (Change status), only if `canEditTask` (`utms-task-panels.jsx:45-86`); draft is not selectable.
- Workflow buttons next to Owner/Curator (shown by status, not gated by role) (`utms-views.jsx:15-125`): draft → "აქტივაცია" (Activate → pending); pending → "განხორციელების დაწყება" (Start implementation → in progress, start = real today); in progress → ✓ "დასრულება" (Finish → pending approval, end = real today) and ⊘ "გაუქმება" (Cancel → suspended); pending_cr / pending_review → curator ✓ "ვეთანხმები" (I agree) / ⊘ "არ ვეთანხმები" (I disagree).
- Strategy "დაკავშირება" / "შეცვლა" (Link / Change) when the role may edit → `OkActionSelect` + "შენახვა" (Save) / "გაუქმება" (Cancel).
- Chips: strategy chip → `settings/org/strategy` with `focus`.
- AI source: expand; "ახალი AI თიქეთი ამ წყაროდან" (New AI ticket from this source) → pick recipient, title, "დრაფტის შექმნა" (Create draft) / "თიქეთის შექმნა" (Create ticket); "საუბრის გახსნა მესენჯერში" (Open conversation in messenger) (`utms-messenger.jsx:754-822`).
- Sub-task row → its card. Attachments: version chip toggles history; "⋯" → "ჩამოტვირთვა" (Download). Comments: write (⌘/Ctrl+Enter or send), edit/delete own.
- `TaskActions` "⋯": dialogs (`utms-actions.jsx:99-241`) — "ჩანაწერის დუბლირება" (Duplicate record: new title, summary of what is copied) → navigates to the copy; "არქივში გადატანა" (Move to archive: required reason); "არქივიდან დაბრუნება" (Restore from archive); "ჩანაწერის წაშლა" (Delete record: soft delete, reason required unless draft; for another account the button reads "წაშლის მოთხოვნის გაგზავნა" (Send delete request)). Deleting from the bar navigates to Tasks.

**Validation**
- Duplicate: title required. Archive: reason required. Delete: reason required except drafts (`utms-actions.jsx:121-122`). Comment: non-empty.

**Empty / error / loading**
- "ქვეამოცანის განხორციელება არ არის დაგეგმილი" (No sub-task implementation planned); "დანართი ჯერ არ არის" (No attachments yet); "კომენტარი ჯერ არ არის" (No comments yet); "წინა ვერსიები არ არის — ფაილი ერთხელ აიტვირთა" (No previous versions — uploaded once). Unknown UID → s42.

**Toasts and messages**
- Workflow: "ამოცანა აქტივირდა — შესრულების მოლოდინში" (Task activated — pending implementation) (`utms-views.jsx:54`); "განხორციელება დაიწყო — დაწყების თარიღი: &lt;date&gt;" (Implementation started — start date) (`:78`); "ამოცანა დასრულებულად გამოცხადდა — დამტკიცების მოლოდინში" (Task declared complete — pending approval) (`:101`); "ამოცანა გაუქმდა — შეჩერებული" (Task cancelled — suspended) (`:107`); "✓ დამტკიცდა — &lt;subject&gt;" / "✕ უარყოფილია — &lt;subject&gt;" (Approved / Rejected — change request | completion approval) (`:26`).
- Status: "სტატუსი განახლდა — &lt;status&gt;" (Status updated) (`utms-task-panels.jsx:56`).
- Strategy: "სტრატეგიული კავშირი — &lt;code&gt;" / "სტრატეგიული კავშირი მოიხსნა" (Strategy link set / removed) (`utms-orgknow.jsx:1025`).
- Comments: "კომენტარი დამატებულია" (Comment added) (`utms-task-panels.jsx:449`), "კომენტარი წაშლილია" (Comment deleted) (`:475`), "კომენტარი განახლდა" (Comment updated) (`:488`). Download: "დემო ფაილი — ჩამოტვირთვა მიუწვდომელია" (Demo file — download unavailable) (`:333`).
- Actions: "&lt;uid&gt; შეიქმნა ასლად — სტატუსი „პროექტი“" (created as a copy — status "Draft") (`utms-actions.jsx:128`); "&lt;root&gt; გადავიდა არქივში — &lt;n&gt; ჩანაწერი" (moved to archive — n records) (`:132`); "&lt;root&gt; დაბრუნდა არქივიდან — &lt;n&gt; ჩანაწერი აქტიურია" (restored — n records active) (`:136`); "&lt;uid&gt; წაშლილია — &lt;n&gt; ჩანაწერი · აღდგენა არქივის „წაშლილი“ ჩანართიდან" (deleted — n records · restore from Archive › Deleted) (`:141, :144`); "&lt;uid&gt; — წაშლის მოთხოვნა გაიგზავნა · დასტური: &lt;name&gt;. ჩანაწერი რჩება, სანამ არ დაადასტურებს" (`:140`).
- Pending delete: "&lt;uid&gt; — წაშლა უარყოფილია, ჩანაწერი რჩება" (Delete rejected, record stays); "&lt;uid&gt; — წაშლა დადასტურდა, 30 დღე აღდგენადია" (Delete approved, restorable for 30 days); "&lt;uid&gt; — წაშლის მოთხოვნა გაუქმდა" (Delete request cancelled) (`utms-share.jsx:576-579`). Deleted banner restore: "&lt;uid&gt; — ჩანაწერი აღდგა" (Record restored) (`utms-views.jsx:993`).
- AI suggestion block: e.g. "&lt;uid&gt; — შემსრულებელი: &lt;name&gt;" (owner set), "ფორმულირება მიღებულია" (Wording accepted), "ვადა მიღებულია — &lt;date&gt;" (Due date accepted), "სტრატეგიული კავშირი შენახულია თიქეთზე" (Strategy link saved) (`utms-orgknow.jsx:885-893`).

**Notes for developers**
- Workflow buttons and curator decisions are not role-gated in the prototype; production must restrict them (Owner for activate/start/finish/cancel, Curator for decisions).
- Comment authorship and edit rights always use `u1`.
- The task-level "not found" fallback in `TaskDetailView` (`utms-views.jsx:926-931`) is unreachable because the app renders `UtTaskMissing` first.

---

## s09-task-edit · Task detail, edit mode + EditDock

**Route / how to reach**
- On a task card press "რედაქტირება" (Edit) (`utms-shared.jsx:306-310`), or Projects "რედაქტირება" (`{view:'task', edit:true}`). Only roles with an edit scope (Administrator, Author, Owner) see the button (`utms-data.jsx:377-396`).

**Purpose**
- Edit all task fields in place with explicit save/discard.

**Layout and components**
- `td-bar`: pill "რედაქტირების რეჟიმი" (Edit mode) + floating `EditDock` (bottom) with state "შეუნახავი ცვლილებები" (Unsaved changes) / "ცვლილება არ არის" (No changes), "გაუქმება" (Cancel), "შენახვა" (Save) (`utms-shared.jsx:287-317`).
- Banner: allowed → "რედაქტირების რეჟიმი აქტიურია" (Edit mode active) or, for drafts, "პროექტი — რედაქტირება ჩართულია" (Project — editing on), text "ცვლილებები დაფიქსირდება „შენახვაზე“; „გაუქმება“ ველებს საწყის მდგომარეობას დაუბრუნებს." (Changes are committed on "Save"; "Cancel" restores the fields), role label. Not allowed for this task → locked banner "რედაქტირება მიუწვდომელია" (Editing unavailable) + reason from `editDenyReason` (`utms-views.jsx:966-982`, `utms-data.jsx:431-437`).
- Fields become `AutoField`s (save on blur, Enter, Esc reverts; "შენახულია" (Saved) chip for 1.6 s) (`utms-task-panels.jsx:111-149`): title (textarea), status dropdown "სტატუსი: &lt;status&gt;" (Status), owner (note "მხოლოდ პირი — ჯგუფი დაუშვებელია" (Person only — groups not allowed)), curator, start, end, budget, spent, stakeholders (`StakeholderPicker`), description (hint "ავტოშენახვა ფოკუსიდან გასვლისას" (Autosave on blur)), KPI label/base/target/current.
- Sub-tasks: "ქვეამოცანის დამატება" (Add sub-task) (Administrator/Author) or lock "დამატება — ადმინი/ავტორი" (Adding — admin/author). Form `SubTaskAdd` (`utms-views.jsx:844-918`): "ქვეამოცანის დასახელება *" (Sub-task name), "სამუშაო სივრცე" (Workspace), "შემსრულებელი" (Owner), "დაწყება" (Start), "დასრულება" (End), "KPI დასახელება" (KPI name), "KPI სამიზნე" (KPI target); hint "სტატუსი: შესრულების მოლოდინში · კურატორი მემკვიდრეობით" (Status: pending implementation · curator inherited); "გაუქმება" / "დამატება" (Cancel / Add).
- KPI: "KPI-ს დამატება" (Add KPI) if `addKpi`, else "დამატება მიუწვდომელია" (Adding unavailable); trash on non-primary KPIs if `remove`.
- Attachments: "დამატება" (Add) and per-file "რედაქტირება" (Edit) / "წაშლა" (Delete) become visible; modal "დანართის დამატება" / "დანართის რედაქტირება" (Add / Edit attachment) (`utms-task-panels.jsx:371-436`): "ფაილის სახელი *" (File name), "აღწერა (კომენტარი) *" (Description), file picker "ფაილის არჩევა" (Choose file) "PDF, DOCX, XLSX, JPG — მაქს. 25 MB", "ახალი ვერსია" (New version); buttons "ატვირთვა" (Upload) / "შენახვა" / "ვერსიის შენახვა (v&lt;n&gt;)" (Save version).
- Drafts only: side buttons "გაუქმება" (Cancel → Projects) / "შენახვა პროექტად" (Save as project) (`utms-views.jsx:1193-1201`).

**Data shown**
- Same as s08. User option lists from `UTMS_USERS` only (6 users).

**Actions**
- Save → clears snapshot, marks `aiSource.edited`, notifies the sharing layer (`utms-app.jsx:67-72`). Cancel → restores the JSON snapshot of the task (`utms-app.jsx:73-81`). Dirty flag = task JSON differs from snapshot (`utms-app.jsx:82-87`).
- Changing the end date also toasts that a Change Request is needed (no CR is created).
- Switching to a read-only role turns edit mode off (`utms-app.jsx:91`).

**Validation**
- Title/KPI label: blank values ignored. Numbers clamped ≥ 0. Sub-task: name required. Attachment: new = file + description ≥ 3 chars; edit = name + description ≥ 3 chars; helper "სავალდებულო — მინიმუმ 3 სიმბოლო" (Required — at least 3 characters) (`utms-task-panels.jsx:263, 395`). No start ≤ end check.

**Empty / error / loading**
- Dataset "error": Save fails with an error toast and stays in edit mode (`utms-app.jsx:68`).

**Toasts and messages**
- "რედაქტირების რეჟიმი ჩართულია — დასრულებისას დააჭირე „შენახვა“" (Edit mode on — press "Save" when done) (`utms-app.jsx:65`); "ცვლილებები შენახულია" (Changes saved) (`:71`); "ცვლილებები გაუქმდა — ველები დაბრუნდა საწყის მდგომარეობაში" (Changes discarded — fields restored) (`:80`); error "შენახვა ვერ მოხერხდა — &lt;code&gt;. ცვლილებები ჯერ არ დაკარგულა, სცადე ხელახლა." (Save failed — code. Changes are not lost yet, try again) (`:68`).
- "ვადა შეიცვალა — საჭიროა Change Request" (Due date changed — Change Request required) (`utms-views.jsx:1059`); "KPI მაჩვენებელი დაემატა — შეავსე პარამეტრები" (KPI added — fill in parameters) (`:944`); "KPI წაშლილია" (KPI deleted) (`:1163`); "ქვეამოცანა დაემატა — &lt;uid&gt;" (Sub-task added) (`:1129`); "შენახულია პროექტად" (Saved as project) (`:1198`); "ცვლილებები გაუქმდა" (`:1195`).
- Files: "ფაილი ატვირთულია — &lt;name&gt;" (File uploaded) (`utms-task-panels.jsx:286`); "&lt;name&gt; — ვერსია v&lt;n&gt;" (version) / "დანართი განახლდა — &lt;name&gt;" (Attachment updated) (`:280`); "ფაილი წაშლილია" (File deleted) (`:340`).

**Notes for developers**
- Field edits mutate the task immediately; the dock only controls commit/rollback of a snapshot. Production should use a form model and a single PATCH on save.
- Uploaded files live as `blob:` URLs for the session only.

---

## s10-calendar · Calendar

**Route / how to reach**
- `#/calendar`, sidebar "კალენდარი" (Calendar). `CalendarView` (`utms-views.jsx:774-841`).

**Purpose**
- Month grid of task start and due dates.

**Layout and components**
- Page head: H1 "კალენდარი" (Calendar); sub "&lt;n&gt; მოვლენა ამ თვეში · დაწყებისა და დასრულების ვადები სტატუსის ფერით" (n events this month · start and due dates in status colour).
- `cal-top`: "წინა თვე" (Previous month), "&lt;Month&gt; &lt;Year&gt;" (Georgian month names), "შემდეგი თვე" (Next month), "დღეს" (Today).
- Weekday header "ორშ სამ ოთხ ხუთ პარ შაბ კვი" (Mon … Sun); 6×7 grid; out-of-month days dimmed; today highlighted.
- Events `cal-ev` (arrow icon = start, flag = due) coloured by status; max 3 per day then "+&lt;n&gt; სხვა" (+n more).
- Legend: "დაწყება" (Start), "ვადა" (Due), statuses.

**Data shown**
- `activeTasks()` excluding drafts, including sub-tasks, that have both dates. Initial month = January 2026 (`GANTT_TODAY`).

**Actions**
- Event → task card (tooltip "&lt;title&gt; — დაწყება|ვადა" (start|due)). Month navigation.

**Validation**
- None.

**Empty / error / loading**
- No explicit empty state (empty grid). Dataset error → s41.

**Toasts and messages**
- None.

**Notes for developers**
- "+n more" is not clickable; production needs a day popover. Sub-tasks are included, archived/deleted excluded.

---

## s11-search · Search results

**Route / how to reach**
- Type in the topbar search and press Enter or "ყველა შედეგი „&lt;q&gt;“-ზე" (All results for q) → `{view:'search', q}`. Not deep-linkable. `SearchResultsView` (`utms-search.jsx:54-201`).

**Purpose**
- Full, ranked search across tasks, workspaces, people and tags.

**Layout and components**
- Page head: H1 "ძიების შედეგები: „&lt;q&gt;“" (Search results: "q"); sub "&lt;n&gt; შედეგი · &lt;m&gt; ამოცანა" (n results · m tasks); "ყველა ამოცანა" (All tasks).
- Search form: input "ძიება — ID, სათაური, თეგი, ადამიანი" (Search — ID, title, tag, person) with clear ×; selects "სტატუსი: ყველა" (Status: all, lists only statuses present in hits), scope "აქტიური" (Active) / "არქივის ჩათვლით" (Including archive), sort "დალაგება: შესაბამისობით" (Sort: relevance) / "დალაგება: ვადით" (Sort: due date).
- Main: sections "სამუშაო სივრცეები" (Workspaces, chips), "ადამიანები" (People, chips), "თეგები" (Tags, chips with counts), "ამოცანები" (Tasks, rows). Side: category nav "ყველა / ამოცანები / სამუშაო სივრცეები / ადამიანები / თეგები" with counts; tip "⌘K ძიება ნებისმიერი გვერდიდან · Enter — ყველა შედეგი" (⌘K search from any page · Enter — all results).

**Data shown**
- Task row: icon, highlighted "UID: title", status pill, space, "ქვე-ამოცანა · &lt;parent&gt;" (Sub-task of), priority, "ვადა &lt;date&gt;" (Due), owner, "არქივი" (Archive) badge, snippet of description with highlights, tags.
- Ranking (`srScoreTask`, `utms-search.jsx:25-43`): all terms must match (AND); exact UID 60, UID contains 30, title prefix 24 / contains 18, tag 10, description 5, people 4, space 3.

**Actions**
- Task → card; space chip → space list; person chip → tasks filtered by person; tag chip → tasks filtered by tag; submit → new search; categories filter sections (disabled when zero).

**Validation**
- None.

**Empty / error / loading**
- No query: "ჩაწერე საძიებო სიტყვა" (Type a search term) / "ID, სათაური, თეგი ან ადამიანის სახელი." (ID, title, tag or a person's name).
- No hits: "„&lt;q&gt;“-ზე ვერაფერი მოიძებნა" (Nothing found for q) / "სცადე სხვა სიტყვა ან ჩართე „არქივის ჩათვლით“." (Try another word or enable "Including archive") or "სცადე სხვა ან ნაკლები სიტყვა." (Try other or fewer words) (`utms-search.jsx:153-157`).
- Dataset error → s41.

**Toasts and messages**
- None.

**Notes for developers**
- Search is client-side over in-memory tasks; production needs a server search endpoint returning the same four categories.

---

## s12-notifs · Notifications

**Route / how to reach**
- `#/notifs`, or bell popover "ყველა შეტყობინების ნახვა" (View all notifications). `NotificationsView` (`utms-notifications.jsx:5-86`).

**Purpose**
- Full notification centre with filters, read state and inline decisions for sharing requests.

**Layout and components**
- Page head: H1 "შეტყობინებები" (Notifications); sub "&lt;n&gt; შეტყობინება · &lt;m&gt; წაუკითხავი" (n notifications · m unread) or "ყველა წაკითხულია" (All read); tabs "ყველა &lt;n&gt;" (All) / "წაუკითხავი &lt;m&gt;" (Unread); "ყველას წაკითხულად" (Mark all read).
- Filter bar: search "ძებნა — ავტორი, ID, ტექსტი" (Search — author, ID, text); "ყველა ტიპი" (All types) + one chip per kind present.
- Day sections "დღეს" (Today), "გუშინ" (Yesterday), "ამ კვირაში" (This week), "ადრე" (Earlier) with counts; rows: avatar, bold author + text, kind label, time; optional decision buttons; read toggle dot.

**Data shown**
- `utmsNotifs()` = static `NOTIFS` (10 items, `utms-shared.jsx:442-453`) + sharing events for the current user (`utms-share.jsx:59-66`). Kinds (`utms-shared.jsx:454-461`): "დამტკიცება" (Approval), "Change Request", "რევიზია" (Review), "განახლება" (Update), "ხსენება" (Mention), "ვადა / სისტემა" (Deadline / system). Read ids in `utms.notif.read.v1`.

**Actions**
- Row → marks read and navigates to `n.go` (e.g. `settings/access/approvals`) or the task card.
- Dot toggles read/unread ("წაკითხულად" / "წაუკითხავად" (Mark read / unread)).
- `ShNotifActs` (`utms-share.jsx:586-609`): delete requests "უარყოფა" (Reject) / "დადასტურება" (Approve); invitations "უარყოფა" / "მიღება" (Accept); view requests "უარყოფა" / "დათანხმება" (Agree); after a decision shows "გადაწყვეტილია" (Decided) / "პასუხი გაცემულია" (Answered).

**Validation**
- None.

**Empty / error / loading**
- None at all: "შეტყობინებები ჯერ არ არის" (No notifications yet) / "როცა ამოცანაზე დაგნიშნავენ, გახსენებენ ან ვადა მოახლოვდება — მოვლენა აქ და ზარში გამოჩნდება." (When you're assigned, mentioned or a deadline nears, it shows here and in the bell).
- Unread tab empty: "წაუკითხავი შეტყობინება არ არის" (No unread notifications) / "ყველაფერი ნანახია — ახალი მოვლენები აქ და ზარში გამოჩნდება." (All seen).
- Filtered empty: "ვერაფერი მოიძებნა" (Nothing found) / "შეცვალე ფილტრი ან საძიებო სიტყვა." (Change the filter or search term) (`utms-notifications.jsx:48-53`).
- Empty dataset clears `NOTIFS` (`utms-app.jsx:15`). Dataset error → s41.

**Toasts and messages**
- "ყველა შეტყობინება წაკითხულად მოინიშნა" (All notifications marked as read) (`utms-notifications.jsx:17`).
- Decisions: "&lt;uid&gt; — წაშლა უარყოფილია, ჩანაწერი რჩება"; "&lt;uid&gt; — წაშლა დადასტურდა, 30 დღე აღდგენადია"; "მოწვევა უარყოფილია" (Invitation declined); "მოწვევა მიღებულია — გაზიარება აქტიურია" (Invitation accepted — sharing active); "მოთხოვნა უარყოფილია" (Request declined); "დაეთანხმე — შენი სამუშაო ჩანს" (Agreed — your work is visible) (`utms-share.jsx:593-606`).

**Notes for developers**
- Notification "day" buckets are static strings in mock data; production must bucket by timestamp.

---

## s13-archive · Archive

**Route / how to reach**
- `#/archive`, sidebar "არქივი" (Archive); also from archive banners and the task-missing screen. `ArchiveView` (`utms-archive.jsx:294-379`).

**Purpose**
- Browse auto-archived and queued approved projects, restore them or reuse as templates, and restore soft-deleted records.

**Layout and components**
- Page head: H1 "არქივი" (Archive); sub "&lt;n&gt; არქივირებული ჩანაწერი · სულ &lt;m&gt; თიკეთი სტრუქტურასთან ერთად. დაარქივება ავტომატურია — ადმინისტრატორი დამატებით არქივებს ხელით, საფუძვლით." (n archived records · m tickets in total with structure. Archiving is automatic — an administrator can also archive manually with a reason); tabs "არქივი &lt;n&gt;" (Archive), "რიგში &lt;n&gt;" (Queued), "წაშლილი &lt;n&gt;" (Deleted).
- Policy bar: "როდის გადადის არქივში" (When records move to the archive) + explanation; options "მყისიერად" (Immediately), "3 თვე", "6 თვე", "12 თვე" (`utms-archive.jsx:8-13, 333-344`).
- Filter bar: search "ძებნა — დასახელება, ID, თეგი" (Search — name, ID, tag); "ყველა სივრცე" (All workspaces) + one chip per space.
- Card grid: `ArchiveCard` (archived/queued) or `DeletedCard`.

**Data shown**
- Archive card (`utms-archive.jsx:178-260`): UID, space, "ავტო-დამტკიცება · &lt;n&gt;/&lt;n&gt; ქვე" (Auto-approved · n/n sub), "ხელით დაარქივებული" (Archived manually), archive date or "&lt;n&gt; დღეში" (in n days; amber when ≤ 30), title, "დამტკიცდა" (Approved on), "ბიუჯეტი" (spent / budget), "KPI", avatars, expandable "სტრუქტურა დაცულია — &lt;n&gt; ქვე-თიკეთი …" (Structure preserved — n sub-tickets …).
- Deleted card (`utms-archive.jsx:263-292`): UID, space, deletion date, "წაშალა" (Deleted by), "სტატუსი წაშლამდე" (Status before deletion), "ქვე-ამოცანა &lt;n&gt; — თან აღდგება" (n sub-tasks — restored together), "საფუძველი" (Reason).
- Seeded history (`utms-archive.jsx:118-150`): FAC-2024-0102 (+3 subs), ADM-2024-0077, RES-2024-0031, FAC-2025-0009, ADM-2025-0044, plus approval dates on existing tasks. Rules: a root is archived when it and all sub-tasks are approved and the grace period (default 6 months) has elapsed, or manually by an admin (`utms-archive.jsx:26-64`).

**Actions**
- Policy option → changes `ARCHIVE_POLICY` globally (no role check).
- Archive card: "ბარათის ნახვა" (View card); "აღდგენა" (Restore) → inline form with modes "მიმდინარე — მთელი კვანძი (&lt;n&gt; ჩანაწერი) ბრუნდება სამუშაოში, დამტკიცება უქმდება" (In progress — the whole node returns to work, approval cancelled) or "დამტკიცების მოლოდინში — მხოლოდ პროექტი უბრუნდება კურატორს, ქვე-თიკეთები ხელუხლებელია" (Pending approval — only the project returns to the curator), reason textarea, "გაუქმება" / "აღდგენის დადასტურება" (Cancel / Confirm restore); "შაბლონად" (As template) → new draft with dates shifted to today, navigates to Projects.
- Deleted card: "ბარათის ნახვა"; "აღდგენა" (Restore).

**Validation**
- Restore requires a reason ("აღდგენის საფუძველი — აუცილებელი (ჩაიწერება აქტივობის ჟურნალში)" (Restore reason — required, written to the activity log)).

**Empty / error / loading**
- "არქივი ცარიელია" (Archive is empty) / "დამტკიცებული ჩანაწერები აქ ავტომატურად ჩნდება ათვლის ვადის ამოწურვისას." (Approved records appear here automatically when the countdown ends); "რიგი ცარიელია" (Queue is empty) / "ამჟამად არცერთი დამტკიცებული ჩანაწერი არ ელოდება დაარქივებას."; "წაშლილი ჩანაწერი არ არის" (No deleted records) / "წაშლა სანამდვილოა — წაშლილი ჩანაწერი აქ გამოჩნდება და აღდგენადია." (`utms-archive.jsx:360-369`).
- Dataset error → s41.

**Toasts and messages**
- "პოლიტიკა: დამტკიცებული ჩანაწერი მყისიერად გადადის არქივში" (Policy: approved records are archived immediately) / "პოლიტიკა: არქივში გადასვლა დამტკიცებიდან &lt;n&gt; თვეში" (Policy: archived n months after approval) (`utms-archive.jsx:304-306`).
- "&lt;uid&gt; აღდგა არქივიდან — &lt;n&gt; ჩანაწერი · &lt;status&gt;" (restored from archive — n records · status) (`:189`); "&lt;newUid&gt; შეიქმნა &lt;uid&gt;-ის შაბლონიდან — სტატუსი „პროექტი"" (created from uid's template — status "Draft") (`:194`); "&lt;uid&gt; აღდგა — &lt;n&gt; ჩანაწერი დაბრუნდა სამუშაო ხედებში" (restored — n records back in work views) (`:286`).

**Notes for developers**
- The archive policy must become an admin-only system setting. The word "სანამდვილოა" in the Deleted empty state looks garbled (intended meaning: deletion is not final); confirm wording with the content owner.

---

## s14-analytics · Analytics

**Route / how to reach**
- `#/analytics`, sidebar "ანალიტიკა" (Analytics). `AnalyticsView` (`utms-analytics.jsx:70-475`).

**Purpose**
- Customisable analytics board (metrics + widgets) with role-based presets and shareable views.

**Layout and components**
- Page head: H1 "ანალიტიკა" (Analytics); sub "შემოდგომის სემესტრი 2025/2026 · ხედი აწყობილია შენს როლზე — ბლოკები და მეტრიკები იცვლება „მორგებაში“" (… view built for your role — change blocks and metrics in "Customise"); "მორგება" (Customise); view picker "ხედი" (View); shared-views inbox; borrowed-view banner (`utms-analytics.jsx:225-300`).
- Edit bar with "გადატვირთვა" (Reset), "ბლოკები და მეტრიკები" (Blocks and metrics), `EditDock` (`:315-323`).
- Metric tiles, widget grid; library modal "ხედის მორგება" (Customise view) (`:387-455`), `AnShareModal`, `AnViewsManager` (as s01).

**Data shown**
- Metrics (`utms-analytics.jsx:7-16, 182-191`): "საშუალო პროგრესი" (Average progress), "ბიუჯეტის ათვისება" (Budget utilisation), "დროულობა" (On-time, static 78), "Change Requests" (static 7), "აქტიური ამოცანები" (Active tasks), "ვადაგადაცილებული" (Overdue), "დამტკიცების ვადა" (Approval time, static 2.4 days), "KPI მიღწევა" (KPI achievement).
- Widgets (`:20-33, 477-746`): "AI შეჯამება" (AI summary, static), "სტატუსების განაწილება" (Status distribution), "KPI ეფექტურობა" (KPI efficiency, static 16-week `AN_TREND`), "ბიუჯეტის Heatmap" (Budget heatmap, static `AN_HEAT`), "ბიუჯეტი სივრცის მიხედვით" (Budget by workspace), "Top Change Requests" (static `AN_CR`), "რისკის ქვეშ მყოფი ვადები" (Deadlines at risk: progress vs elapsed time, top 5), "გუნდის დატვირთვა" (Team workload), "თემატური განაწილება" (Tag distribution, top 8), "დამტკიცების ფანელი" (Approval funnel), "KPI ცხრილი" (KPI table), "სემესტრული Snapshot-ები" (Semester snapshots, static `AN_SNAPS`).
- Presets (`:35-54`): "სრული ხედი" (Full), "რექტორატი" (Rectorate), "დეკანატი" (Dean's office), "ფინანსური" (Finance), "მინიმალური" (Minimal). Role defaults per `AN_ROLES` (`utms-analytics-views.jsx:9-16`), applied when no saved layout exists; the analytics role is derived from user `u1`, not the role switcher (`utms-analytics.jsx:78, 102`).

**Actions**
- Same customise / view / share / manage flow as s01. Rows in CR, risk and KPI tables → task card. Snapshot buttons "ნახე" (View) / "ჩამოტვირთვა" (Download) have no handler.

**Validation**
- At least one workspace stays selected (`:214-217`).

**Empty / error / loading**
- No widgets: "ხედი ცარიელია" (View is empty) / "დაამატე ბლოკები, რომ ანალიტიკა შენს საჭიროებაზე მოირგო." + "ბლოკის დამატება" (Add block) (`:378-381`). Risk widget: "რისკი არ არის — ყველა ვადა კონტროლზეა." (No risk — all deadlines under control) (`:623`). No tasks → s15. Dataset error → s41.

**Toasts and messages**
- Inline flash: "ხედი შენახულია" / "ხედი შენახულია და გაზიარებულია" (`:107`), "დაემატა ჩემს ხედებში — უკვე შეგიძლია შეცვლა" (`:116`), "ხედი წაშლილია" (`:118`), "&lt;name&gt; — წვდომა მოხსნილია" (`:125`), "გაზიარება გაუქმებულია — ხედი ისევ მხოლოდ შენია" (`:127`), "ცვლილებები გაუქმდა" (`:139`), "დაბრუნდი შენს ხედზე" (`:298`).

**Notes for developers**
- Dashboard and Analytics share the view/share model but use separate storage keys and role id sets; unify in production.

---

## s15-analytics-empty · Analytics, empty state

**Route / how to reach**
- Test data "ცარიელი" (Empty) in the profile menu, then `#/analytics`. Rendered inline in `App` (`utms-app.jsx:160-165`) when `UTMS_TASKS` is empty.

**Purpose**
- Explain why analytics has nothing to show and offer next steps.

**Layout and components**
- Page head H1 "ანალიტიკა" (Analytics), sub "შემოდგომის სემესტრი 2025/2026" (Autumn semester 2025/2026).
- `UtStateBox` icon `chart`: title "ანალიტიკისთვის მონაცემი ჯერ არ არის" (No data for analytics yet); text "გრაფიკები, KPI ტრენდი და ბიუჯეტის Heatmap გამოჩნდება, როგორც კი სისტემაში პირველი ამოცანა დამტკიცდება." (Charts, KPI trend and the budget heatmap appear as soon as the first task is approved).

**Data shown**
- None.

**Actions**
- "ახალი ამოცანა" (New task) → s37. "წინა სემესტრების არქივი" (Archive of previous semesters) → `archive`.

**Validation**
- None.

**Empty / error / loading**
- This is the empty state. The topbar shows the dataset badge "ტესტი · ცარიელი" (Test · Empty).

**Toasts and messages**
- None.

**Notes for developers**
- Condition is "no tasks at all", not "no approved tasks" as the copy says; align logic with copy.

---

## s16-ai-messenger · AI messenger page

**Route / how to reach**
- `#/ai`, sidebar "AI ასისტენტი" (AI assistant), or expand from the messenger panel. `MessengerPage` (`utms-messenger.jsx:612-649`).

**Purpose**
- Full-page messenger with the AI agent "ჯეიმს ბონდი" (James Bond, "AI აგენტი · 007" (AI agent · 007)) and colleagues; creates tickets/drafts from chats, voice messages, calls and voice conversations.

**Layout and components**
- Left `msp-side`: header "AI ასისტენტი" (AI assistant) + "ახალი ჩატი" (New chat); segmented "ჩატები" (Chats, unread badge) / "თიქეთები" (Tickets) (persisted `utms.ms.pane`); search "ძებნა მესენჯერში" (Search messenger) or "ძებნა თიქეთებში" (Search tickets).
  - `ThreadList` (`:437-479`): filter chips "ყველა / წაუკითხავი / ჯგუფები / არქივი" (All / Unread / Groups / Archive); sections "მიმაგრებული" (Pinned; Bond always first), "თანამშრომლები" (Colleagues) / "ჯგუფები" / "არქივი"; search also lists message hits "შეტყობინებები · &lt;n&gt;" and "ბონდის ისტორია" (Bond history).
  - `TicketList` (`:578-610`): chips "ყველა / დრაფტები / ნაკადში" (All / Drafts / In flow); rows → task; source-chat button; footer "სრული სია — AI თიქეთები" (Full list — AI tickets) or "ყველა დრაფტი" (All drafts).
- Centre `Conversation` (`:191-393`): header (avatar, name, subtitle; buttons: call (DMs), "ბონდი: ჩატიდან თასქი" (Bond: task from chat), "ხმოვანი საუბარი" (Voice conversation, agent), "ახალი ჩატი" (agent), "ჩატების ისტორია" (Chat history, agent), "ძებნა ჩატში" (Search in chat), "მეტი მოქმედება" (More)); in-chat search bar with counter; pinned message bar; messages; Bond intro card with CTA "ხმოვანი საუბარი — ვისაუბროთ იდეაზე — შეთანხმება გახდება დრაფტი" (Voice conversation — let's discuss the idea, the agreement becomes a draft); composer: attach (photo/video, file, link), voice message, input (placeholder "დაავალე ბონდს…" (Give Bond a task…) or "შეტყობინება · @ბონდი — AI აგენტი" (Message · @Bond — AI agent)), "@" mention, AI menu "დრაფტი ამ ჩატიდან" / "თიქეთი ამ ჩატიდან" (Draft / Ticket from this chat), send.
- Right `MsInfo` (toggle by clicking the header; persisted `utms.ms.info`) (`:528-574`): profile, members, media/files/links/voice counts, Bond capabilities list and "სრული ინსტრუმენტები" (Full tools → classic `AIChatView`, `utms-ai.jsx:551`), actions "ზარი ჩაწერით" (Call with recording), "ჩატი → თასქი" (Chat → task), "მესენჯერით შექმნილი &lt;n&gt;" (Created via messenger).

**Data shown**
- Threads seeded in `utms-messenger-core.jsx:39-90` (Bond `jb`, DMs with users, group "AI კონფერენციის გუნდი" (AI conference team)); in-memory store `MS`.

**Actions**
- "⋯" menu (`utms-messenger.jsx:271-288`): "ძებნა ჩატში", "ხმოვანი საუბარი", "ახალი ჩატი", "ჩატების ისტორია", "მედია, ფაილები, ლინკები" (Media, files, links), "სიაში მიმაგრება" / "სიიდან მოხსნა" (Pin / unpin), "დადუმება" / "ხმის ჩართვა" (Mute / unmute), "წაუკითხავად მონიშვნა" (Mark unread), "ჩატი → თასქი (ბონდი)", "ჩატის ექსპორტი (.txt)" (Export chat), "დაარქივება" / "არქივიდან ამოღება" (Archive / unarchive), "ჩატის გასუფთავება" (Clear chat, two-step confirm "დააჭირე კიდევ — დადასტურება" (Click again to confirm)), "დაბლოკვა" / "განბლოკვა" (Block / unblock), "ჯგუფის დატოვება" (Leave group).
- Message actions: reply, copy, pin, edit, delete, "task from message".
- New chat (`:395-434`): pick one person (DM) or several (group, optional name ≤ 60 chars), "ჩატის დაწყება" (Start chat) / "ჯგუფის შექმნა · &lt;n&gt; წევრი" (Create group · n members).
- AI ticket from chat is permission-checked (`msAiDeny`); denial text shown as a note.

**Validation**
- Send disabled for empty text; group name max 60.

**Empty / error / loading**
- "შეტყობინებები არ არის — დაწერე პირველი." (No messages — write the first one); list: "არქივი ცარიელია" (Archive is empty) / "ყველაფერი წაკითხულია" (All read) / "ვერ მოიძებნა" (Not found); tickets: "დრაფტები არ არის" / "AI თიქეთები ჯერ არ არის"; info: "ჯერ არცერთი — სცადე ვოისი, ჩატი ან ზარი." (None yet — try voice, chat or a call). Blocked: "მომხმარებელი დაბლოკილია — შეტყობინებებს ვერ გაუგზავნი." (User blocked) + "განბლოკვა"; left group: "შენ დატოვე ეს ჯგუფი." (You left this group). Typing indicator dots.
- Not affected by dataset "error" (not in `DS_DATA_VIEWS`).

**Toasts and messages** (in-conversation notes `mx-note`, not global toasts; `utms-messenger.jsx:218-288, 385`)
- "ჩატში ჯერ სათქმელი არაფერია — ჯერ ისაუბრეთ და მერე შევადგენ თიქეთს." (Nothing to work with yet — talk first, then I'll draft the ticket); "თიქეთი შეიქმნა — შესრულების მოლოდინში · &lt;uid&gt;" (Ticket created — pending implementation); "დრაფტი შეიქმნა — „დრაფტებში“ · &lt;uid&gt;" (Draft created — in "Drafts"); "დაკოპირდა" (Copied); "შეტყობინება მიმაგრდა" / "მიმაგრება მოიხსნა" (Message pinned / unpinned); "შეტყობინება წაიშალა" (Message deleted, with undo); "ახალი ჩატი · წინა შენახულია ისტორიაში" / "ახალი ჩატი დაიწყო" (New chat · previous saved / New chat started); "ჩატი დადუმდა" / "შეტყობინებები ჩაირთო" (Muted / Notifications on); "მოინიშნა წაუკითხავად" (Marked unread); "ექსპორტი ჩამოიტვირთა" (Export downloaded); "ჩატი დაარქივდა" / "ჩატი არქივიდან ამოვიდა"; "ჩატი გასუფთავდა" (Chat cleared, with undo).

**Notes for developers**
- Agent replies are scripted (`utms-messenger-core.jsx`); production needs a real AI gateway with the same create-draft/create-ticket contracts (`msCreateTask`, `:141-158`).
- Mobile ≤ 760 px shows list or conversation with a back button.

---

## s17-voice · Voice assistant

**Route / how to reach**
- `#/voice`, or the waves button / "ხმოვანი საუბარი" (Voice conversation) CTA in the Bond chat. Dialog `VoiceConv` (`utms-voice.jsx:208-455`) over `MessengerPage`.

**Purpose**
- Talk through an idea with the AI (Claude / Gemini / hybrid); the AI fills an "agreement card" and hands it to the ticket AI, which creates a draft.

**Layout and components**
- Modal dialog "ხმოვანი საუბარი AI ასისტენტთან" (Voice conversation with the AI assistant); header orb, "ხმოვანი საუბარი · ჯეიმს ბონდი", mode tag, status line ("საუბარი ჯერ არ დაწყებულა" (Not started), "&lt;model&gt; ფიქრობს…" (thinking), "&lt;model&gt; ლაპარაკობს" (speaking), "გისმენ…" (Listening…), "შენი ჯერია" (Your turn), "შეთანხმება გადაეცა თიქეთის AI-ს" (Agreement handed to the ticket AI), "დასრულდა · `mm:ss`" (Finished)), timer, close ×.
- Setup phase: lead text; "მოდელი" (Model) radio cards from `VC_MODES` (`:27-33`): "Claude", "Gemini", "ჰიბრიდი" (Hybrid) with subtitles, disabled ones "ადმინისტრატორმა გამორთო" (Disabled by administrator); hybrid explanation; switch "პასუხების ხმით წაკითხვა" (Read replies aloud); persona row "საუბრობ როგორც: &lt;role&gt;" (Speaking as); prototype note "პროტოტიპი: საუბარი სცენარით მიდის, რეალური მოდელი არ არის ჩართული." (Prototype: scripted conversation, no real model); "გაუქმება" (Cancel) / "საუბრის დაწყება" (Start conversation).
- Live phase: tabs "საუბარი" (Conversation) / "შეთანხმება &lt;n&gt;/<7>" (Agreement); transcript "ცოცხალი ტრანსკრიპტი" (Live transcript); suggested answer chip "შემოთავაზებული პასუხი — დააჭირე და „თქვი“" (Suggested reply — tap to "say" it); mic button; text input "დაწერე პასუხი ან ილაპარაკე…" (Type a reply or speak…); send.
- Agreement card "შეთანხმების ბარათი" (Agreement card) with progress and fields (`VC_FIELDS`, `:126-133`): "რა უნდა გაკეთდეს *" (What needs doing), "ვადა *" (Due), "შემსრულებელი *" (Owner), "ჩართული მხარეები" (Stakeholders), "სივრცე" (Workspace), "პრიორიტეტი" (Priority), "KPI"; org-knowledge hints "ორგანიზაციის ცოდნით" (From org knowledge); "შევთანხმდით" (We agree).
- Done: "დრაფტი შეიქმნა · &lt;uid&gt;" (Draft created), "AI ცოდნას დაემატა: …" (Added to AI knowledge), strategy link; buttons "დრაფტებში" (To drafts), "დრაფტის გახსნა" (Open draft), "AI ცოდნა" (AI knowledge).

**Data shown**
- Persona from the current role (`vcPersona`, `utms-voice.jsx:23`); enabled modes from `utms.voice.modes.v1`; scripted steps `vcScript`.

**Actions**
- Start → scripted Q&A; each answer fills fields; mic uses Web Speech API `ka-GE` (falls back to the suggested reply). "შევთანხმდით" → handoff → `msCreateTask(..., 'draft')` with `aiSource.kind='conv'`, adds a KB entry, posts a log message in the Bond chat (`:304-322`).
- Close: Esc / × / scrim (scrim only outside live/handoff).

**Validation**
- Start blocked when `aiDenyFor(persona,'conv')` denies or no mode enabled (`:282, 366, 370`).
- Agree with missing required fields → AI replies "სანამ თიქეთის AI-ს გადავცემ, მჭირდება: &lt;fields&gt;. …" (Before I hand over to the ticket AI I need: …) (`:306`). Owner outside the persona's AI rights → warning "ყურადღება: … შემსრულებელი ჯერ ცარიელია." (Attention: … owner left empty) (`:269`).

**Empty / error / loading**
- No modes: "ხმოვანი რეჟიმები გამორთულია. ჩართავს ადმინისტრატორი — პარამეტრები › AI Gateway." (Voice modes are off; an admin enables them in Settings › AI Gateway) (`:360`).
- Handoff spinner "თიქეთის AI ქმნის დრაფტს…" (Ticket AI is creating the draft…) (`:435`).
- Notes: "ამ ბრაუზერში ხმის ამოცნობა არ არის — …" (No speech recognition in this browser) (`:293`), "მიკროფონზე წვდომა არ არის — …" (No microphone access) / "ხმა ვერ ამოვიცანი — …" (Couldn't recognise speech) (`:298`), "მიკროფონი ვერ ჩაირთო — დაწერე პასუხი." (Microphone failed — type your reply) (`:301`).

**Toasts and messages**
- Only in-dialog notes (above); no global toasts.

**Notes for developers**
- Text-to-speech uses the browser Georgian voice if present. All model traffic must go through the AI Gateway (PII removal) per the Settings copy.

---

## s18-settings-me · Settings: my profile

**Route / how to reach**
- `#/settings/me`, or profile menu "ჩემი პროფილი და პირადი პარამეტრები" (My profile and personal settings). `MePanel` (`utms-settings.jsx:34-131`).

**Purpose**
- Personal (per-user) profile, interface preferences, notification channels and sessions.

**Layout and components**
- H1 "ჩემი პროფილი და პირადი პარამეტრები"; sub "პირადი მონაცემები და ინდივიდუალური პრეფერენციები — მოქმედებს მხოლოდ ჩემს ანგარიშზე" (Personal data and preferences — affects my account only). No section nav.
- Card "პროფილი" (Profile) "IdP-დან სინქრონიზებული" (Synced from IdP): avatar, name, email, role pill "Administrator" (static); rows "თანამდებობა" (Position), "სტრუქტურული ერთეული" (Unit), "სახელისა და ელ-ფოსტის ცვლილება" (Change name and email) + "დირექტორია" (Directory), "გამაცნობი ტური" (Intro tour) + "ტურის გაშვება" (Start tour).
- Card "ინტერფეისი" (Interface): "ენა" (Language: ქართული / English), "საწყისი გვერდი" (Start page: Dashboard / Tasks / Calendar), "თარიღის ფორმატი" (Date format: 31.12.2026 / 2026-12-31), "დროის სარტყელი" (Time zone, locked UTC+4).
- Card "ჩემი შეტყობინებები" (My notifications) "არხების არჩევა — სისტემური წესები §12.1 ძალაში რჩება" (Choose channels — system rules still apply): In-app, Email digest, PWA Push, "ხსენებები (@)" (Mentions).
- Card "სესიები & უსაფრთხოება" (Sessions & security): "პაროლი" (Password) + "ცვლილება" (Change), "ორფაქტორიანი ავთენტიფიკაცია" (2FA, "ჩართული" (On), locked), "აქტიური სესიები" (Active sessions) list with "დასრულება" (End) for non-current sessions.

**Data shown**
- Static mock profile and sessions (`utms-settings.jsx:39-58`).

**Actions**
- "ტურის გაშვება" clears `utms.onboarded.v1` and fires `utms:tour` → s36.
- Any change → save dock (see conventions).

**Validation**
- None.

**Empty / error / loading**
- None.

**Toasts and messages**
- "გადამისამართება უნივერსიტეტის დირექტორიაზე" (Redirecting to the university directory) (`utms-settings.jsx:62`); "ენა შეიცვალა" (Language changed) (`:74`); "პაროლის ცვლილება — SSO პროვაიდერთან" (Password change — at the SSO provider) (`:110`); "სესია დასრულდა — &lt;device&gt;" (Session ended) (`:122`); dock toasts (conventions).

**Notes for developers**
- Preferences are not persisted or applied (language/start page/date format have no effect). Role pill does not follow the role switcher.

---

## s19-access-people · Settings: access and assistant (people tab)

**Route / how to reach**
- `#/settings/access` (or `/people`); profile menu "წვდომა და ასისტენტი" (Access and assistant); Settings nav. `ShAccessPanel` (`utms-share.jsx:1016-1057`) + `ShPeopleTab` (`:688-794`).

**Purpose**
- Personal sharing: choose who sees your work, whose work you see, and who may create/edit on your behalf (assistant). Available to every role.

**Layout and components**
- H1 "პარამეტრები" (Settings), sub "წვდომა და ასისტენტი, წაშლის დასტური, ბექაფი — პირადი, ხელმისაწვდომია ყველა მომხმარებლისთვის" (personal, for all users); Settings nav.
- Head card "წვდომა და ასისტენტი" "პირადი პარამეტრი — აქვს ყველა მომხმარებელს, როლის მიუხედავად" (Personal setting — every user has it regardless of role); intro with avatar and explanation; prototype bar "პროტოტიპი · შესვლა როგორც &lt;user&gt;" (Prototype · sign in as) + "საწყისი მდგომარეობა" (Reset state); tabs (people / approvals / log / backup) with counts or alert badges.
- Card "შემოსული მოწვევები" (Incoming invitations, if any): invite rows "&lt;name&gt; გიწვევს ასისტენტად" / "გიზიარებს წვდომას" (invites you as assistant / shares access) with "უარყოფა" / "მიღება" (Decline / Accept); view requests "&lt;name&gt; ითხოვს შენი სამუშაოს ნახვას" with "უარყოფა" / "დათანხმება".
- Card "ვისთან მაქვს გაზიარება" (Who I share with): per person: avatar, relation pill ("ჩემი ასისტენტი" (My assistant), "მისი ასისტენტი ვარ" (I'm their assistant), "გაზიარება" (Sharing)), status "ელოდება დასტურს" (Awaiting confirmation) / "აქტიური" (Active), since date; buttons "მისი სამუშაოს ნახვა" (View their work), "მოწვევის გაუქმება" (Cancel invitation) or "გაზიარების შეწყვეტა" (Stop sharing → confirm "შეწყდეს გაზიარება?" (Stop sharing?) "არა" / "შეწყვეტა"); switches "ხედავს ჩემს სამუშაოს" (Sees my work), "ვხედავ მის სამუშაოს" (I see their work), "შეუძლია ჩემ ნაცვლად შექმნა/რედაქტირება" (Can create/edit on my behalf, hint "წაშლა ყოველთვის ჩემს დასტურს საჭიროებს" (Deleting always needs my approval)). "ადამიანის დამატება" (Add person) → `ShAddForm` (`:642-686`): "ვის ამატებ" (Whom), kind "ასისტენტი" (Assistant) / "გაზიარება" (Sharing), 3 switches, "გაუქმება" / "მოწვევის გაგზავნა" (Send invitation).
- Card "ჩემი ანგარიშის დაცვა" (Protect my account): "წაშლა მხოლოდ ჩემი დასტურით" (Delete only with my approval) switch.

**Data shown**
- `SH` store (`utms.share.v1`), seeds (`utms-share.jsx:37-68`): Giorgi Janelidze (u2) active assistant; pending invite to Nino (u3); incoming invite from Levan (u4).

**Actions**
- As listed; "მისი სამუშაოს ნახვა" sets "whose work" and opens Tasks. Turning on "ვხედავ მის სამუშაოს" sends a request to the other person.

**Validation**
- Add: needs a person and at least one visibility switch; edit-on-behalf requires "sees my work".

**Empty / error / loading**
- "ჯერ არავისთან გაქვს გაზიარება" (You don't share with anyone yet) + explanation (`:737-740`); "ყველა თანამშრომელთან უკვე გაქვს გაზიარება ან მოწვევა." (You already share with or invited everyone) (`:657`).
- In dataset "empty" no seeds; persistence only in dataset "normal" (`:10-12`).

**Toasts and messages**
- "მოწვევა გაეგზავნა — &lt;name&gt;. წვდომა ჩაირთვება, როცა მიიღებს." (Invitation sent — access starts when accepted) (`:655`); "მოწვევა უარყოფილია — &lt;name&gt;" (`:717`); "მოწვევა მიღებულია — გაზიარება აქტიურია: &lt;name&gt;" (`:718`); "მოთხოვნა უარყოფილია" (`:726`); "დაეთანხმე — &lt;name&gt; ხედავს შენს სამუშაოს" (`:727`); "მოწვევა გაუქმდა — &lt;name&gt;" (`:759`); "გაზიარება შეწყდა — &lt;name&gt;" (`:763`); "&lt;name&gt; ხედავს შენს სამუშაოს" / "&lt;name&gt; ვეღარ ხედავს შენს სამუშაოს" (`:769`); "მოთხოვნა გაეგზავნა — &lt;name&gt;" / "მისი სამუშაო დაიმალა" (`:771`); "&lt;name&gt; შეძლებს შენს ანგარიშში შექმნას და რედაქტირებას" / "უფლება მოიხსნა — &lt;name&gt;" (`:773`); "დაცვა ჩართულია" / "დაცვა გამორთულია — სხვისი წაშლა პირდაპირ წაშლილებში წავა" (`:788`); "პროტოტიპი: ახლა შესული ხარ როგორც &lt;name&gt;" (`:1037`).

**Notes for developers**
- "Sign in as" is a prototype aid (`ShActAsBar` shows "პროტოტიპი: შესული ხარ როგორც …" (Prototype: signed in as …) + "თამარზე დაბრუნება" (Back to Tamar)); remove in production.

---

## s20-access-approvals · Access: delete approvals

**Route / how to reach**
- `#/settings/access/approvals`; also from the delete-request notification. `ShApprovalsTab` (`utms-share.jsx:796-851`).

**Purpose**
- Decide on delete requests others made in your account, track your own requests, and restore from your trash.

**Layout and components**
- Card "წაშლის მოთხოვნები ჩემს ანგარიშში" (Delete requests in my account), sub "&lt;n&gt; ელოდება შენს გადაწყვეტილებას" (n await your decision) / "ახალი მოთხოვნა არ არის" (No new requests); items: UID + title link, "ითხოვს &lt;name&gt; · &lt;time&gt; — &lt;reason&gt;" (requested by …), "უარყოფა" (Reject) / "დადასტურება" (Approve).
- Card "ჩემი გაგზავნილი მოთხოვნები" (My sent requests, if any): "დასტური: &lt;owner&gt; · &lt;time&gt;", "მოთხოვნის გაუქმება" (Cancel request).
- Card "წაშლილები" (Deleted) "ჩემი ანგარიშის წაშლილი ჩანაწერები — აღდგენადია 30 დღე" (Deleted records of my account — restorable 30 days): "წაშალა &lt;name&gt; · დაადასტურა &lt;name&gt; · &lt;date&gt; · დარჩა &lt;n&gt; დღე" (deleted by · approved by · date · n days left), "აღდგენა" (Restore).

**Data shown**
- Tasks with `pendingDel` where `shAccountOf(t)` is me (seed ADM-2026-0073 requested by Giorgi); deleted roots of my account.

**Actions**
- Item title → task card. Approve → soft delete to trash (30 days). Reject → clears request. Restore.

**Validation**
- None.

**Empty / error / loading**
- "როცა ვინმე შენს ანგარიშში ჩანაწერს წაშლის, ის აქ გამოჩნდება — ჩანაწერი მანამდე რჩება ადგილზე." (When someone deletes a record in your account it appears here; the record stays until then) (`:817`); "წაშლილი ჩანაწერი არ არის." (No deleted records) (`:841`).

**Toasts and messages**
- "&lt;uid&gt; — წაშლა უარყოფილია, ჩანაწერი რჩება" (`:820`); "&lt;uid&gt; — წაშლა დადასტურდა, 30 დღე აღდგენადია" (`:821`); "&lt;uid&gt; — წაშლის მოთხოვნა გაუქმდა" (`:832`); "&lt;uid&gt; — აღდგა წაშლილებიდან" (Restored from trash) (`:844`).

**Notes for developers**
- Trash retention is a constant (`SH_TRASH_DAYS = 30`, `utms-share.jsx:9`); no purge job in the prototype.

---

## s21-access-log · Access: activity log

**Route / how to reach**
- `#/settings/access/log`. `ShLogTab` (`utms-share.jsx:853-889`).

**Purpose**
- Personal audit trail of sharing-related actions in or by your account.

**Layout and components**
- Card "აქტივობის ჟურნალი" (Activity log), sub "ვინ რა გააკეთა და როდის — შექმნა, ცვლილება, წაშლის მოთხოვნა, დადასტურება, უარყოფა, აღდგენა" (Who did what and when — create, edit, delete request, approve, reject, restore).
- Filter chips: "ყველა &lt;n&gt;" (All), "სხვები ჩემს ანგარიშში" (Others in my account), "ჩემი მოქმედებები" (My actions), "წვდომა და ბექაფი" (Access and backup).
- Ordered list: icon, "&lt;who&gt; &lt;action&gt;" (+ target person), UID + title + "ანგარიში: &lt;name&gt;" (Account), note, time.

**Data shown**
- `SH.log` entries involving me; actions `SH_ACTS` (`utms-share.jsx:191-…`), e.g. "შექმნა" (created), "შეცვალა" (edited), "ითხოვს წაშლას" (requests deletion), "დაადასტურა წაშლა" (approved deletion), "უარყო წაშლა — ჩანაწერი დაბრუნდა" (rejected deletion), "გააუქმა წაშლის მოთხოვნა" (cancelled request), "გადაიტანა წაშლილებში" (deleted to trash), "აღადგინა წაშლილებიდან" (restored), "გაგზავნა მოწვევა" (sent invitation).

**Actions**
- Filters only.

**Validation**
- None.

**Empty / error / loading**
- "ჩანაწერი არ არის." (No entries) (`:869`).

**Toasts and messages**
- None.

**Notes for developers**
- Separate from the system audit log (s35); production can derive both from one event stream with different scopes.

---

## s22-access-backup · Access: backup

**Route / how to reach**
- `#/settings/access/backup`. `ShBackupTab` (`utms-share.jsx:956-1014`), `ShRestoreDialog` (`:892-954`).

**Purpose**
- Per-user backup and point-in-time restore of own records.

**Layout and components**
- Card "ბექაფი" (Backup) "ჩემი ანგარიშის ჩანაწერები — ამოცანები, პროექტები, დრაფტები, AI თიქეთები" (My account's records — tasks, projects, drafts, AI tickets): switch "ავტომატური ყოველდღიური ბექაფი" (Automatic daily backup, "ყოველ ღამე 03:00-ზე; ინახება ბოლო 14 ასლი." (every night at 03:00; last 14 kept)); "ახლა ანგარიშში" (In the account now) counts; "JSON ფაილიდან აღდგენა" (Restore from JSON file), "ბექაფის შექმნა ახლა" (Back up now).
- Card "ბექაფების სია" (Backups) "&lt;n&gt; ასლი · აღდგენა ყოველთვის წინასწარი ნახვით და დასტურით" (n copies · restore always with preview and confirmation): kind badge ("ავტომატური" (Automatic), "ხელით" (Manual), "აღდგენამდე" (Pre-restore), "ფაილიდან" (From file)), timestamp, counts, "JSON" download, "აღდგენა" (Restore).
- Restore dialog "აღდგენა ბექაფიდან" (Restore from backup): "რა შეიცვლება" (What will change) before → after counts for "ამოცანები" (Tasks), "პროექტები / დრაფტები" (Projects / drafts), "AI თიქეთები"; lists "დაბრუნდება" (Will return), "შეიცვლება ბექაფის ვერსიით" (Will be replaced), "გადავა წაშლილებში (30 დღე აღდგენადია)" (Moves to trash); note that the current state is saved as "აღდგენამდე" first; "გაუქმება" / "აღდგენის დადასტურება" (Confirm restore). Focus-trapped; Esc closes.

**Data shown**
- Seeded 3 automatic backups (today, −1, −2 days) (`utms-share.jsx:141-149`).

**Actions**
- As above; file input accepts `.json`.

**Validation**
- File parse errors (`utms-share.jsx:467-471`): "ფაილი ვერ წაიკითხა — ეს არ არის JSON." (Can't read — not JSON); "ეს არ არის UTMS-ის ბექაფის ფაილი (format: utms-backup)." (Not a UTMS backup file); damaged records message; "ეს ბექაფი სხვა მომხმარებლისაა (&lt;name&gt;). აღადგენ მხოლოდ საკუთარ ბექაფს." (Backup belongs to another user; you can only restore your own); read error "ფაილი ვერ წაიკითხა." (`:974`). Shown in a red alert row.
- Confirm disabled when the backup equals current state ("ბექაფი ემთხვევა მიმდინარე მდგომარეობას — აღსადგენი არაფერია." (Nothing to restore)).

**Empty / error / loading**
- As above.

**Toasts and messages**
- "ავტომატური ბექაფი ჩართულია" / "… გამორთულია" (Auto backup on / off) (`:983`); "ბექაფი შეიქმნა — &lt;time&gt;" (Backup created) (`:989`); "ბექაფი ჩამოიტვირთა — JSON" (Backup downloaded) (`:1004`); "აღდგა ბექაფიდან — &lt;label&gt;. მანამდე არსებული მდგომარეობა შენახულია ბექაფად „აღდგენამდე“." (Restored from backup; previous state saved as "Pre-restore") (`:914`).

**Notes for developers**
- Backup file format: `{ format: 'utms-backup', user, items[] }`; restore scope is the user's own account only.

---

## s23-settings-spaces · Settings: workspaces

**Route / how to reach**
- `#/settings/spaces` (also `#/settings`). `SpacesPanel` (`utms-settings.jsx:338-427`).

**Purpose**
- Manage workspaces (organisational spaces) used to group tasks and build task IDs.

**Layout and components**
- Card "სამუშაო სივრცეები" (Workspaces), sub "&lt;n&gt; / 100 ლიმიტი" (limit). Table header "სივრცე / დატვირთვა / სტატუსი / ხილული" (Workspace / Load / Status / Visible); rows: colour, name, "&lt;id&gt; · &lt;n&gt; / 10 000 ამოცანა", load bar, status pill "აქტიური" / "არქივი" (Active / Archive), visibility "კი" / "არა" (Yes / No), active switch, edit (pencil), delete (trash → inline confirm "წაიშალოს „&lt;name&gt;“? მასზე მიბმულია &lt;n&gt; ამოცანა." (Delete? n tasks linked) "წაშლა" / "გაუქმება").
- Footer note "სივრცის ხილვადობის შეზღუდვა აქტიურია — მომხმარებელი ხედავს მხოლოდ საკუთარ სივრცეს (§3.1)." + "ახალი სივრცე" (New workspace).
- "წაშლილი სივრცეები &lt;n&gt;" (Deleted workspaces) with "აღდგენა" (Restore).
- `NewSpaceDrawer` (`:204-336`) "ახალი სამუშაო სივრცე" / "სივრცის რედაქტირება" (New / Edit workspace): "დასახელება *" (Name), "მშობელი სივრცე" (Parent, "— ძირეული —" (root)), "სივრცის ID *" (ID, uppercase A-Z0-9), "კურატორი *" (Curator), "იდენტიფიკაციის ფერი" (Colour, 8 swatches), switches "სივრცის ხილვადობის შეზღუდვა" (Restrict visibility) and "აქტიური" (Active); "გაუქმება" / "შექმნა" (Create) or "შენახვა" (Save).

**Data shown**
- `UTMS_SPACES` (`utms-data.jsx:13-18`) + created ones; trash in `window.UTMS_SPACES_TRASH`.

**Actions**
- Create / edit / delete / restore; changes broadcast `utms-spaces` so the sidebar updates.

**Validation**
- Name > 1 char, ID > 1 char, ID unique → "ეს ID უკვე დაკავებულია." (This ID is taken); edit requires a change; edit locks ID and parent ("ID და იერარქია ფიქსირებულია — მათზეა მიბმული ამოცანების ნომრები და Audit ჟურნალი." (ID and hierarchy are fixed — task numbers and the audit log depend on them)) (`:229-233, 288-293`).

**Empty / error / loading**
- None specific.

**Toasts and messages**
- "სივრცე შექმნილია — &lt;id&gt;" (`:422`); "სივრცე განახლდა — &lt;id&gt;" (`:424`); "სივრცე წაიშალა — &lt;id&gt;" (`:352`); "სივრცე აღდგა — &lt;id&gt;" (`:361`); dock toasts.

**Notes for developers**
- Deleting a space with tasks only warns; define reassignment rules. Limit text and per-space limit are static.

---

## s24-settings-ai · Settings: AI Gateway

**Route / how to reach**
- `#/settings/ai`. `AIGatewayPanel` (`utms-settings.jsx:430-506`) + `VcModesCard` (`utms-voice.jsx:458-484`).

**Purpose**
- Configure the AI provider, data residency, gateway limits, AI features and voice modes.

**Layout and components**
- Card "AI Gateway — პროვაიდერი" (Provider) §7.6: warning "პროვაიდერი ჯერ არ არის შერჩეული. …" (Provider not selected yet; abstraction layer allows switching); "AI Engine პროვაიდერი" select ("ჯერ არ არის შერჩეული" (Not selected), Provider A/B/C); "Data Residency" ("ევროპა / საქართველო" (Europe / Georgia), "მხოლოდ საქართველო", "მხოლოდ ევროპა").
- Card "ხმოვანი ასისტენტი — რეჟიმები" (Voice assistant — modes) "ცვლილება მაშინვე ინახება" (Saved immediately): switches Claude / Gemini / ჰიბრიდი; "ნაგულისხმევი რეჟიმი" (Default mode).
- Card "Gateway — ტექნიკური ლიმიტები" (Technical limits): "Privacy Layer (ანონიმიზაცია)" (mandatory, locked), "Prompt Injection ფილტრი", "Fallback ლოგიკა", "Rate Limiting" (req/წმ), "Timeout" (წმ).
- Card "AI ფუნქციები" (AI features) §7.1-7.5: five feature switches.

**Data shown**
- Local state defaults; voice modes from `utms.voice.modes.v1`.

**Actions**
- Inputs/switches → save dock (except the voice card, which saves immediately and has `data-nodirty`).

**Validation**
- Voice modes: at least one must stay on.

**Empty / error / loading**
- None.

**Toasts and messages**
- "მინიმუმ ერთი რეჟიმი ჩართული უნდა დარჩეს" (At least one mode must stay on) (`utms-voice.jsx:463`); "&lt;mode&gt; — ჩართულია ხმოვან საუბარში" / "&lt;mode&gt; — გამორთულია, მომხმარებლები ვეღარ აირჩევენ" (enabled / disabled for users) (`:464`); "ნაგულისხმევი რეჟიმი — &lt;mode&gt;" (Default mode) (`:477`); dock toasts.

**Notes for developers**
- Voice toggles are disabled for non-admins; the rest of the panel is not role-gated in the prototype.

---

## s25-settings-kb · Settings: AI knowledge

**Route / how to reach**
- `#/settings/kb`. `KnowledgePanel` (`utms-voice.jsx:488-587`).

**Purpose**
- One shared knowledge base used by both the voice assistant and the ticket AI; learned from conversations and tickets, editable by admins.

**Layout and components**
- Card "AI ცოდნა" (AI knowledge), sub "&lt;n&gt; ჩანაწერი · საერთო ორივე AI-სთვის" (n entries · shared by both AIs); flow diagram "AI ასისტენტი (ხმოვანი საუბარი) → ერთი ცოდნის ბაზა ← თიქეთის AI (დრაფტები და თიქეთები)"; info text; read-only lock for non-admins "მხოლოდ ნახვა. AI ცოდნას არედაქტირებს ადმინისტრატორი. …" (View only; the administrator edits AI knowledge).
- Tools: search "ძებნა ტექსტით, ადამიანით ან თიქეთით…" (Search by text, person or ticket…); source chips "ყველა / საუბრიდან / თიქეთიდან / ხელით" (All / From conversation / From ticket / Manual) with counts; "ჩანაწერი" (Entry, add).
- List rows: source icon, text, source label, ticket ref (link), person, date ("· შესწორდა &lt;date&gt;" (edited)); edit / delete (inline confirm "წაშლა" / "არა").
- Footer "ჩანაწერები ინახება ამ ბრაუზერში (პროტოტიპი). ცვლილება ფიქსირდება Audit Log-ში." + "საწყისი ჩანაწერები" (Reset to seed).

**Data shown**
- `kbList` (`utms.kb.v1`, seed `KB_SEED`).

**Actions**
- Add / edit (Esc cancels) / delete with undo / reset; ref → task card (or toast if missing).

**Validation**
- Text ≥ 3 chars for add/edit.

**Empty / error / loading**
- "შედეგი ვერ მოიძებნა" (No results) / "ამ წყაროდან ჩანაწერი ჯერ არ არის" (No entries from this source yet) (`:579`).

**Toasts and messages**
- "ჩანაწერი განახლდა — ორივე AI ახალ ვერსიას გამოიყენებს" (Entry updated — both AIs use the new version) (`:500`); "ჩანაწერი დაემატა AI ცოდნას" (Entry added) (`:501`); "ჩანაწერი წაიშალა — AI მას აღარ გამოიყენებს" (Entry deleted — AI won't use it) with undo (`:502`); "&lt;uid&gt; — თიქეთი ამ სესიაში აღარ არის" (Ticket no longer in this session) (`:503`); "AI ცოდნა დაბრუნდა საწყის ჩანაწერებზე" (AI knowledge reset) (`:583`).

**Notes for developers**
- Self-saving section (no dock).

---

## s26-org-structure · Org knowledge: structure

**Route / how to reach**
- `#/settings/org`. `OrgKnowPanel` (`utms-orgknow.jsx:834-866`) with tab "სტრუქტურა" (Structure) → `OrgPanel` (`utms-voice.jsx:590-740`).

**Purpose**
- Maintain the organisational tree (faculty/service → department → unit, each with a head) that the AI uses to propose owners and check AI-ticket permissions.

**Layout and components**
- Head card "ორგანიზაციის ცოდნა" (Organisation knowledge) "სტრუქტურა · ფუნქციები · მოვალეობები · სტრატეგია"; flow "ორგანიზაციის ცოდნა → თიქეთის AI" (Org knowledge → ticket AI); non-admin lock "მხოლოდ ნახვა. ცოდნას ტვირთავს და არედაქტირებს ადმინისტრატორი. …"; tabs with counts.
- `OknBar` (`utms-orgknow.jsx:531-594`): last upload info, "ატვირთვა" (Upload; admin), "CSV შაბლონი" (CSV template), "ვერსიები &lt;n&gt;" (Versions) list with "აღდგენა" (Restore) and delete; hint "CSV, JSON, XLSX, DOCX და PDF იკითხება ბრაუზერში: ცხრილი ხდება ჩანაწერები, ჩვეულებრივი ტექსტი — AI ცოდნა. …" (all five formats parsed in the browser; tables become rows, plain text becomes AI knowledge); upload preview `OknPreview` with "დაემატება / შეიცვლება / წაიშლება / გაფრთხილება" (Will be added / changed / deleted / Warnings), "გაუქმება" / "გამოყენება" (Apply).
- Card "ორგანიზაციული სტრუქტურა" (Organisational structure), sub "&lt;n&gt; ერთეული · საწყისი მონაცემები SSO-დან"; info; tools: search "ძებნა ერთეულით ან ხელმძღვანელით…", "ყველას ჩაშლა / ყველას ჩაკეცვა" (Expand / collapse all), "ფაკულტეტი / სამსახური" (Add faculty / service). Tree header "ერთეული / ხელმძღვანელი / თანამშრომლები (SSO)" (Unit / Head / Staff); rows with kind badge, source "SSO" / "ხელით დამატებული" (added manually), head or "ხელმძღვანელი არ არის" (No head), member avatars; actions add child ("დეპარტამენტის დამატება" / "ერთეულის დამატება"), edit ("სახელი, ხელმძღვანელი, გადატანა" (Name, head, move)), delete (warning that children move up one level).
- Inline form: "დასახელება" (Name), "ხელმძღვანელი" (Head), "ზედა ერთეული" / "მდებარეობა (გადატანა)" (Parent / Location (move)), "ტიპი" (Type: ფაკულტეტი / სამსახური) for roots; hint "იქნება დეპარტამენტი / ერთეული / ძირეული დონე" (Will be a department / unit / root level).
- Footer "ცვლილებები ინახება ამ ბრაუზერში (პროტოტიპი). …" + "SSO-დან თავიდან" (Rebuild from SSO).

**Data shown**
- `ostNodes` (`utms.org.v1`, `OST_SEED`); max depth 3.

**Actions**
- Add / edit / move / delete with undo / reset; uploads and versions via `OknBar`.

**Validation**
- Name ≥ 2 ("შეიყვანე დასახელება" (Enter a name)); head required ("აირჩიე ხელმძღვანელი" (Choose a head)) (`utms-voice.jsx:612`); parent options limited so depth ≤ 3.

**Empty / error / loading**
- "შედეგი ვერ მოიძებნა" / "სტრუქტურა ცარიელია" (Structure is empty) (`:732`). Upload preview error block (`utms-orgknow.jsx:515`).

**Toasts and messages**
- "„&lt;name&gt;“ დაემატა სტრუქტურას" (added to the structure) (`utms-voice.jsx:620`); "„&lt;name&gt;“ — გადატანილია: &lt;parent&gt;" / "— შენახულია" (moved / saved) (`:625`); "„&lt;name&gt;“ წაიშალა[ — ქვეერთეულები ავიდა ერთი დონით]" (deleted [— sub-units moved up]) with undo (`:633`); "სტრუქტურა თავიდან აიწყო SSO-ს მონაცემებით" (Structure rebuilt from SSO) (`:736`).
- Upload bar: "&lt;file&gt; — გამოყენებულია · &lt;n&gt; ჩანაწერი · ახალი ვერსია" (applied · n records · new version) (`utms-orgknow.jsx:542`); "აღდგა ვერსია: &lt;file&gt;" (Version restored) with undo (`:543`); "ვერსია წაიშალა: &lt;file&gt;[ — აღდგა წინა ვერსია]" with undo (`:550`).

**Notes for developers**
- Self-saving. Admin = role Administrator (`utms-orgknow.jsx:836`).

---

## s27-org-units · Org knowledge: units

**Route / how to reach**
- `#/settings/org/units`. `OkUnitsTab` (`utms-orgknow.jsx:642-667`).

**Purpose**
- Record each unit's functions (from its statute) so the ticket AI can route requests and cite the function.

**Layout and components**
- `OknBar` (tab-specific upload/versions).
- Card "ერთეულების ფუნქციები" (Unit functions), sub "&lt;n&gt; ფუნქცია · &lt;m&gt; ერთეული"; info text; search "ძებნა ერთეულით ან ფუნქციით…".
- Rows per unit (tree order, indented): name, kind, head; per-unit upload icon "დებულების ატვირთვა — &lt;unit&gt;" (Upload statute); numbered function list `OkDutyList` with edit/delete (admin), "+ ფუნქცია" (Function) add row.

**Data shown**
- `okn.units` (`utms.okn.v1`).

**Actions**
- Add / edit (Enter saves, Esc cancels) / delete function; per-unit document upload with preview.

**Validation**
- Function text ≥ 3 chars.

**Empty / error / loading**
- Unit with none: "ჯერ არ არის შევსებული" (Not filled yet); search miss "შედეგი ვერ მოიძებნა".

**Toasts and messages**
- "&lt;unit&gt; — ფუნქცია დაემატა / ფუნქცია წაიშალა / ფუნქცია შესწორდა" (function added / deleted / edited) (`utms-orgknow.jsx:647`); per-unit upload "&lt;file&gt; — გამოყენებულია" (`:604`).

**Notes for developers**
- Non-admins see the list without edit controls; upload buttons disabled.

---

## s28-org-people · Org knowledge: people

**Route / how to reach**
- `#/settings/org/people`. `OkPeopleTab` (`utms-orgknow.jsx:670-716`).

**Purpose**
- Record each employee's position, unit and duties (job description) for AI owner suggestions and "why this owner" explanations.

**Layout and components**
- `OknBar`.
- Card "თანამშრომლების მოვალეობები" (Employee duties), sub "&lt;n&gt; თანამშრომელი · &lt;m&gt; მოვალეობა"; info; search "ძებნა სახელით, ერთეულით ან მოვალეობით…".
- Rows: avatar, name, "&lt;title&gt; · &lt;unit&gt;[ · ხელმძღვანელი]" (head); pencil "თანამდებობა, ერთეული" (Position, unit) → inline form "თანამდებობა" / "ერთეული" with hint "AI ამ ერთეულის ფუნქციებსაც გაითვალისწინებს" (AI also considers this unit's functions), "გაუქმება" / "შენახვა"; upload "სამუშაო აღწერილობის ატვირთვა — &lt;name&gt;" (Upload job description); duty list "+ მოვალეობა" (Duty).

**Data shown**
- `ostPeople()` merged with `okn.people`.

**Actions**
- Edit position/unit; add/edit/delete duties; upload.

**Validation**
- Position ≥ 2 chars; duty ≥ 3 chars.

**Empty / error / loading**
- "შედეგი ვერ მოიძებნა"; per person "ჯერ არ არის შევსებული".

**Toasts and messages**
- "&lt;name&gt; — მოვალეობა დაემატა / მოვალეობა წაიშალა / მოვალეობა შესწორდა" (`utms-orgknow.jsx:679`); "&lt;name&gt; — თანამდებობა და ერთეული შენახულია" (position and unit saved) (`:680`).

**Notes for developers**
- Admin-only editing as in s26.

---

## s29-org-strategy · Org knowledge: strategy

**Route / how to reach**
- `#/settings/org/strategy`; or a strategy chip on a task (adds `focus` to scroll to and flash the action). `OkStrategyTab` (`utms-orgknow.jsx:720-831`).

**Purpose**
- Strategy and action plan (goal → objective → action) to which tickets are linked; AI proposes links and due dates within the action's quarter.

**Layout and components**
- `OknBar`.
- Card "სტრატეგია და სამოქმედო გეგმა" (Strategy and action plan), sub "სტრატეგიული პერიოდი &lt;period&gt; · &lt;n&gt; მიზანი · &lt;m&gt; ღონისძიება · &lt;k&gt; დაკავშირებული თიქეთი" (period · goals · actions · linked tickets); info with "ნიმუში" (Sample) badge (demo strategy, not the real one).
- Goal filter chips "ყველა მიზანი" (All goals) / "მიზანი &lt;code&gt;" (Goal) with counts.
- Per goal "მიზანი &lt;code&gt; &lt;name&gt;"; per objective code + name + "+ ღონისძიება" (Action, admin); action table header "ღონისძიება / პასუხისმგებელი / ვადა / KPI / სტატუსი / თიქეთები" (Action / Responsible / Due / KPI / Status / Tickets); row: code + name, unit (+ co-units), quarter label, KPI, status pill ("დაგეგმილი" (Planned), "მიმდინარე" (In progress), "შესრულებული" (Done), "რისკის ქვეშ" (At risk)…), tickets button "&lt;n&gt; · &lt;done&gt;/&lt;n&gt; დასრ." (n · done/n finished) with bar, edit pencil.
- Expanded: linked ticket rows (UID, AI mark, title, owner, status) or "ამ ღონისძიებას თიქეთი ჯერ არ აქვს. …" (No tickets yet; the ticket AI will link new ones or link manually via the ticket's "Strategy" field).
- Inline form: "კოდი" (Code, new only), "ღონისძიება" (Action), "პასუხისმგებელი ერთეული" (Responsible unit), "ვადა (კვარტალი)" (Due quarter, 2024-Q1…2030-Q4), "სტატუსი" (Status), "KPI / ინდიკატორი", "თანაშემსრულებლები" (Co-implementers chips); hint "თიქეთის AI ვადას ამ კვარტალის ფარგლებში შესთავაზებს" (The ticket AI will propose due dates within this quarter).

**Data shown**
- `okn.strat` (`utms.okn.v1`); linked tickets via `okTicketsOf`.

**Actions**
- Filter, expand, add/edit action (admin), ticket → task card.

**Validation**
- "შეიყვანე ღონისძიება" (Enter an action, ≥ 3), "აირჩიე პასუხისმგებელი ერთეული" (Choose a responsible unit), "ეს კოდი უკვე არსებობს" (This code already exists) (`utms-orgknow.jsx:733`).

**Empty / error / loading**
- Per-action empty text above.

**Toasts and messages**
- "&lt;code&gt; — ღონისძიება დაემატა" / "&lt;code&gt; — ღონისძიება შენახულია" (Action added / saved) (`utms-orgknow.jsx:743`).

**Notes for developers**
- No delete for actions in the prototype. The Tasks list strategy filter and "group by strategic goal" use the same data.

---

## s30-settings-users · Settings: users

**Route / how to reach**
- `#/settings/users`; dashboard System widget. `UsersPanel` (`utms-settings.jsx:663-853`).

**Purpose**
- Assign global roles to users (org-tree view), invite users, and (tabs) manage user groups and AI-ticket creation rights.

**Layout and components**
- Tabs (`:708-714`): "მომხმარებლები &lt;n&gt;" (Users), "ჯგუფები &lt;n&gt;" (Groups), "AI თიქეთები &lt;n&gt;" (AI tickets).
- Users tab: card "მომხმარებლები & როლის მინიჭება" (Users & role assignment) "§3 / §10.2"; info (SSO users sync via SCIM; role changes by Administrator only; link "როლების განსაზღვრება →" (Role definitions, no-op)); tools: search "ძებნა სახელით, ელ-ფოსტით ან თანამდებობით…", "ყველას ჩაშლა / ყველას ჩაკეცვა", "SCIM სინქი" (no handler), "მოწვევა" (Invite); invite-sent banner; table "მომხმარებელი / თანამდებობა / წყარო / როლი / სტატუსი" (User / Position / Source / Role / Status) grouped by department with manager → subordinate tree ("&lt;n&gt; დაქვემდებარებული" (n subordinates)); role select (6 roles); status switch "აქტიური / გათიშული" (Active / Disabled) or, for pending invites, pill "მოლოდინში" (Pending) + "დადასტურება" (Confirm). Footer note on audit logging and single global role.
- Invite modal `InviteModal` (`:547-642`) "მომხმარებლის მოწვევა" (Invite user): "სახელი და გვარი" (Full name), "ელ-ფოსტა" (Email), "თანამდებობა" (Position), "სტრუქტურული ერთეული" (Unit), role chips, `StdDefaults` "სტანდარტული პარამეტრები — დაყენდება ავტომატურად" (Default settings applied automatically: dashboard view, start page, language/format, notifications); "გაუქმება" / "მოწვევის გაგზავნა" (Send invitation).
- Groups tab `GroupsPanel` (`utms-groups.jsx:240-…`): "მომხმარებელთა ჯგუფები" (User groups), search, "ახალი ჯგუფი" (New group, admin), list, `GroupModal` "ახალი ჯგუფი" / "ჯგუფის რედაქტირება".
- AI tab `AiAccessPanel` (`utms-groups.jsx:430-…`): "AI თიქეთების უფლებები" (AI ticket rights): managers, allowed sources (chat, voice, call, ticket detail, voice conversation) and targets; "მენეჯერის მონიშვნა" (Mark manager, admin).

**Data shown**
- `UTMS_USERS` + `USER_META` + `ORG_STAFF` (15 people) (`utms-settings.jsx:521-539`); `UTMS_GROUPS` (`utms-data.jsx:22-29`); `UTMS_AI_POLICY` (`utms-data.jsx:451-454`).

**Actions**
- Role change, activate/deactivate, invite, confirm invite; groups CRUD; AI managers add/remove, toggle sources, set targets.
- Non-admin roles: groups and AI tabs show "მხოლოდ ნახვა. …" (View only) locks with disabled buttons; the Users tab itself is not gated.

**Validation**
- Invite (`:559-565`): "სახელი სავალდებულოა" (Name required); "ელ-ფოსტა სავალდებულოა" (Email required); "ელ-ფოსტის ფორმატი არასწორია" (Invalid email format); "ეს ელ-ფოსტა უკვე დამატებულია" (Email already added). Shown after first submit.
- Pending users' role select disabled ("როლი მიენიჭება მოწვევის დადასტურების შემდეგ" (Role is assigned after the invite is confirmed)).
- AI sources: at least one must remain.

**Empty / error / loading**
- "შედეგი ვერ მოიძებნა" (No results) row; "ყველა მომხმარებელი უკვე მენეჯერია" (Everyone is already a manager).

**Toasts and messages**
- "&lt;name&gt;: დეშბორდის ნაგულისხმევი ხედი → „&lt;preset&gt;“" (dashboard default view → preset) (`utms-settings.jsx:688`); invite banner "&lt;name&gt; — მოწვევა გაიგზავნა, სტანდარტული პარამეტრები დაყენდა. სტატუსი დარჩება „მოლოდინში“, სანამ არ დაადასტურებს." (Invitation sent, defaults applied; status stays Pending until confirmed) (`:744`).
- Groups: "ჯგუფი შეიქმნა — &lt;name&gt;" / "ჯგუფი განახლდა — &lt;name&gt;" (`utms-groups.jsx:260`); "ჯგუფი წაიშალა — &lt;name&gt;[ · მოიხსნა &lt;n&gt; ამოცანიდან]" (deleted [· removed from n tasks]) (`:267`).
- AI rights: "&lt;name&gt; — მოინიშნა მენეჯერად. …" (marked as manager) (`:448`); "მინიმუმ ერთი წყარო უნდა დარჩეს — ან მოხსენი მენეჯერი" (At least one source must remain — or remove the manager) (`:452`); "&lt;name&gt; — AI თიქეთის შექმნის უფლება მოიხსნა" (AI ticket right removed) (`:455`); dock toasts.

**Notes for developers**
- Users sub-tabs are not deep-linkable. Groups may only be used in "ჩართული მხარეები" (Stakeholders), never as owner.

---

## s31-settings-rbac · Settings: roles and access

**Route / how to reach**
- `#/settings/rbac`. `RBACPanel` (`utms-settings.jsx:856-982`).

**Purpose**
- Define role permissions (matrix) and global access rules.

**Layout and components**
- Card "როლები & წვდომის მატრიცა" (Roles & access matrix) "§3 · 6-დონიანი მოდელი" (6-level model); "რედაქტირება" (Edit) → edit pill + `EditDock`.
- Info strip (view) "ცხრილი აღწერს როლების განსაზღვრებას (role definition) … და არა კონკრეტულ მომხმარებლებს. …" (The table describes role definitions, not specific users) or (edit) "რედაქტირების რეჟიმი. დააწკაპეთ უჯრაზე … სრული → Draft → via CR → გათიშული. …" (Click a cell to cycle Full → Draft → via CR → Off).
- Table: role (badge, Georgian name, key, description) × columns Create, Read, Update, Delete, Comment, Approve, AI Cfg, Space; cells ✓ "სრული უფლება" (Full), "Draft", "via CR", "—". Changed cells highlighted.
- Card "წვდომის წესები" (Access rules) §3.1: "Curator-ის ავტომატური განსაზღვრა" (Auto-assign curator), "Owner = Curator ბლოკი" (locked), "Action Logging (Audit Log)" (locked), "Soft Delete".

**Data shown**
- Static matrix (`:857-871`).

**Actions**
- Edit/cycle/save/cancel (local only); rule switches (trigger the settings save dock).

**Validation**
- None.

**Empty / error / loading**
- None.

**Toasts and messages**
- Matrix save/cancel have no toast; rule toggles → dock toasts.

**Notes for developers**
- The matrix does not drive `ROLE_PERMS` (`utms-data.jsx:377-396`); production must make it the source of truth.

---

## s32-settings-notif · Settings: notifications

**Route / how to reach**
- `#/settings/notif`. `NotifPanel` (`utms-settings.jsx:989-1033`).

**Purpose**
- System-level notification channels and event matrix.

**Layout and components**
- Card "არხები" (Channels) §12.1: "In-app (Notification Bell)" (locked on), "ელ-ფოსტა" (Email), "PWA Push", "Digest რეჟიმი" (Immediate / Daily Digest (09:00) / "გამორთული" (Off)).
- Card "Event-Notification მატრიცა" §12.2: rows "ამოცანა გააქტიურდა" (Task activated), "Change Request შეიქმნა", "CR — Approved / Rejected", "Pending Review-ზე გადასვლა", "ვადამდე 3 დღე" (3 days before due), "ვადამდე 1 დღე", "ვადა გავიდა (არ Approved)" (Overdue, not approved), "ბიუჯეტის 90% ათვისება" (90% budget used); channel tags; priority pill "მაღალი / საშუალო / კრიტიკული" (High / Medium / Critical).

**Data shown**
- Static.

**Actions**
- Switches/select → save dock.

**Validation**
- None.

**Empty / error / loading**
- None.

**Toasts and messages**
- Dock toasts only.

**Notes for developers**
- Matrix is read-only in the prototype.

---

## s33-settings-security · Settings: security

**Route / how to reach**
- `#/settings/security`. `SecurityPanel` (`utms-settings.jsx:1040-1090`).

**Purpose**
- Session, transport/access and backup policies.

**Layout and components**
- Card "სესია" (Session) §10.4: "Idle Timeout" (წთ, default 60), "Max Session" (სთ, 8), "კონკურენტული სესიები" (Concurrent sessions, 3).
- Card "ტრანსპორტი & წვდომა" (Transport & access): "TLS გადამისამართება" (locked), "RBAC server-side ვალიდაცია" (locked), "iFrame CSP — frame-ancestors" (text, `portal.university.ge`).
- Card "სარეზერვო ასლი & Snapshot" (Backup & snapshot): "RPO" (≤ 12 / ≤ 24 სთ), "Backup სიხშირე" (Incremental + Weekly Full / "მხოლოდ Full (დღიური)"); note on semester snapshot; "Close Semester" button (no handler).

**Data shown**
- Local defaults.

**Actions**
- Inputs → save dock.

**Validation**
- None (numbers unbounded).

**Empty / error / loading**
- None.

**Toasts and messages**
- Dock toasts only.

**Notes for developers**
- "Close Semester" needs a confirm flow and backend job.

---

## s34-settings-idp · Settings: integration (IdP)

**Route / how to reach**
- `#/settings/idp`. `IdPPanel` (`utms-settings.jsx:1093-1116`).

**Purpose**
- Identity provider and deployment/API options.

**Layout and components**
- Card "Identity Provider (IdP)" §10.2: "SSO პროტოკოლი" (SAML 2.0 / OIDC), "User & Org Sync" (SCIM 2.0 / LDAP Sync), "SSO Token Passthrough (iFrame)".
- Card "API & Deployment": "On-premise Deployment" (locked), "RESTful API (API-first)", "PWA (Progressive Web App)".

**Data shown**
- Static defaults.

**Actions**
- Selects/switches → save dock.

**Validation**
- None.

**Empty / error / loading**
- None.

**Toasts and messages**
- Dock toasts only.

**Notes for developers**
- No connection test or metadata upload; add for production.

---

## s35-settings-audit · Settings: system log

**Route / how to reach**
- `#/settings/audit`. `AuditLogPanel` (`utms-audit.jsx:152-417`).

**Purpose**
- System-wide audit log: browse, filter, protect (legal hold), export, trash/restore/purge, revert changes, and set retention policy.

**Layout and components**
- Top: tabs "ჟურნალი" (Log), "შენახული" (Saved), "წაშლილი" (Deleted), "პოლიტიკა" (Policy) with counts; live toggle "Live — რეალურ დროში" / "Live შეჩერებულია" (Live / paused).
- Log tab stats: "ჩანაწერი ჟურნალში" (Entries), "ბოლო 24 საათში" (Last 24 h), "კრიტიკული · 7 დღე" (Critical · 7 days), "მთლიანია" (Intact) + hash.
- Notes on Deleted ("… აღდგენადია &lt;n&gt; დღის განმავლობაში …" + "ყველას სამუდამოდ წაშლა" (Purge all)) and Saved (legal hold) tabs.
- Tools: search "ძებნა: ID, ქმედება, ობიექტი, IP…"; selects "ყველა კატეგორია" (category), "ყველა დონე" (severity: "ინფო / გაფრთხილება / კრიტიკული"), "ყველა მომხმარებელი" (actor, incl. "სისტემა"), period "ბოლო 24 სთ / 7 დღე / 30 დღე / ყველა"; export CSV / JSON (filtered).
- Bulk bar "&lt;n&gt; მონიშნული" (n selected): Log/Saved → "შენახვა" / "დაცვის მოხსნა" (Protect / Unprotect), CSV, JSON, "წაშლა" (Delete); Deleted → "აღდგენა" (Restore), "სამუდამოდ წაშლა" (Purge).
- Table "დრო / დონე / ავტორი / ქმედება / კატეგორია" (Time / Level / Actor / Action / Category) with expandable rows (before/after diff, actions "ცვლილების დაბრუნება" (Revert change), protect, copy JSON, delete); "მეტის ჩატვირთვა" (Load more, +25).
- Policy tab: "შენახვის პოლიტიკა" (Retention: 5/7/10 years/"უვადოდ" (indefinite)), trash auto-purge (7/30/90 days), archive > 12 months, hash chain (locked); "ექსპორტი & ინტეგრაცია": SIEM streaming, scheduled export; full export CSV/JSON; "შენახვა" (Save).
- Confirm dialog `AlConfirm` (`:116-150`) for trash, purge (reason required), revert.

**Data shown**
- In-memory store `AL` seeded from templates; a new random event every 9 s while Live; every app toast becomes a "UI ქმედება" (UI action) entry (`:70-74`). Categories `AL_CATS` (`:4-15`).

**Actions**
- As listed. Pinned (protected) entries cannot be deleted.

**Validation**
- Purge requires a reason. Delete with only protected rows → error toast.

**Empty / error / loading**
- "წაშლილი ჩანაწერი არ არის" (No deleted records), "შენახული ჩანაწერი არ არის — გახსენი მოვლენა და დააჭირე „შენახვა“" (No saved entries — open an event and press "Save"), "ფილტრს შესაბამისი ჩანაწერი არ მოიძებნა" (No entries match the filter) (`:402`).

**Toasts and messages** (logged silently, not re-audited)
- "შენახულია — &lt;n&gt; ჩანაწერი დაცულია ავტო-წაშლისგან" / "დაცვა მოიხსნა" (Saved — protected from auto-deletion / Protection removed) (`:197`); "დაცული (შენახული) ჩანაწერის წაშლა შეუძლებელია — ჯერ მოხსენი დაცვა" (Protected entries can't be deleted — remove protection first) (`:200`); "&lt;n&gt; ჩანაწერი გადავიდა „წაშლილებში“" (moved to Deleted) (`:203`); "აღდგა &lt;n&gt; ჩანაწერი" (n restored) (`:205`); "ჩანაწერები სამუდამოდ წაიშალა" (Permanently deleted) (`:208`); "დაბრუნდა — &lt;obj&gt; (&lt;id&gt;)" (Reverted) (`:211`); "ექსპორტი — &lt;n&gt; ჩანაწერი, CSV|JSON" (`:212`); "პოლიტიკა შენახულია" (Policy saved) (`:269`); "JSON დაკოპირდა — &lt;id&gt;" (JSON copied) (`:392`).

**Notes for developers**
- Not persisted; resets on reload. Self-saving section (no dock). Production: append-only store with hash chain, server-side retention.

---

## s36-onboarding · Onboarding tour

**Route / how to reach**
- First visit without a deep link when `utms.onboarded.v1` is unset (`utms-app.jsx:44`); re-run from My profile "ტურის გაშვება" (Start tour) (`utms-settings.jsx:64-66`) via event `utms:tour`. `Onboarding` (`utms-onboarding.jsx:61-179`).

**Purpose**
- Welcome screen plus a 6-step spotlight tour of the shell.

**Layout and components**
- Welcome (hero) card: logo mark, eyebrow "სასწავლო უნივერსიტეტი · UTMS" (Teaching university · UTMS), title "მოგესალმებით, თამარ" (Welcome, Tamar), lead paragraph, 3 features "ერთი ნაკადი" (One flow), "ვადები ერთ მონაცემზე" (Dates in one place), "AI ასისტენტი" (AI assistant), meta "6 ნაბიჯი · დაახლოებით 40 წამი" (6 steps · about 40 seconds), buttons "მოგვიანებით" (Later) / "ტურის დაწყება" (Start tour), key hint "← → ნაბიჯებისთვის · Esc გამოსვლისთვის" (← → for steps · Esc to exit) (`:9-21, 140-156`).
- Step card: "ნაბიჯი &lt;i&gt; / 6" (Step), "გამოტოვება" (Skip), title, body, progress dots, "უკან" (Back) / "შემდეგი" (Next) or "დასრულება" (Finish); spotlight ring around the target; dark scrim.
- Steps (`:23-58`): "ნავიგაცია" (Navigation → sidebar / menu button), "გლობალური ძიება" (Global search), "შეტყობინებები" (Notifications), "ახალი ამოცანა" (New task), "AI ასისტენტი" (messenger trigger), "როლი და წვდომა" (Role and access → profile menu).

**Data shown**
- Static copy.

**Actions**
- Keyboard: → / Enter next (finish on last), ← back, Esc skip. Scrim click skips. Finishing or skipping sets `utms.onboarded.v1 = 1`.

**Validation**
- None.

**Empty / error / loading**
- If a target is not visible (e.g. off-canvas sidebar on mobile) the card shows without a ring (`:69-83`).

**Toasts and messages**
- On finish (not skip): "ტური დასრულდა — ხელახლა გახსნა: პარამეტრები → ჩემი პროფილი" (Tour finished — reopen in Settings → My profile) (`:95`).

**Notes for developers**
- ≤ 820 px the card is a bottom sheet, moved to the top when the target's top edge is below 42% of the viewport height (`:104-107`).

---

## s37-create-task · Create task modal

**Route / how to reach**
- Topbar "+" "ახალი ამოცანა" (New task); "ახალი ამოცანა" buttons in Tasks, empty states and Analytics empty state (event `utms:newtask`). `CreateTaskModal` (`utms-views.jsx:1288-1498`).

**Purpose**
- Initiate a new task as a draft ("პროექტი") with responsibilities, dates, budget and KPI.

**Layout and components**
- Drawer-style modal "ახალი ამოცანა" (New task) / "ინიცირება და დრაფტირება" (Initiation and drafting); close ×.
- AI notice (after AI fill): "AI Engine-მა შემოგვთავაზა: …" (AI Engine suggested: title, description, KPI and budget based on similar past activities).
- Section "ძირითადი ინფორმაცია" (Basic information) "რა უნდა გაკეთდეს და რატომ" + "AI-ით შევსება" (Fill with AI): "დასახელება *" (Name), "აღწერა" (Description), "სამუშაო სივრცე *" (Workspace), "თეგები (მძიმით)" (Tags, comma-separated).
- Section "პასუხისმგებლები" (Responsible people) "ვინ ასრულებს, ვინ ამოწმებს, ვინ არის ჩართული": "შემსრულებელი *" (Owner; options "&lt;me&gt; (მე)" (me), "ჩემი სტრუქტურული ერთეული — &lt;dept&gt;" (My unit), "სხვა მომხმარებლები" (Other users)) with note "ნაგულისხმევად — ამოცანის შემქმნელი. მხოლოდ კონკრეტული პირი, ჯგუფი არ ირჩევა" (Default — the creator. A person only, not a group); "კურატორი (ავტომატური)" (Curator (automatic)) or, for Curator role, "კურატორი (თქვენ — შემქმნელი)" (Curator (you — creator)); "ჩართული მხარეები" (Stakeholders, `StakeholderPicker`).
- Section "ვადები და რესურსი" (Dates and resources): "დაწყება *" (Start, default 2026-01-20), "დასრულება *" (End, 2026-04-30), "ბიუჯეტი (₾)" (Budget, 15000).
- Section "KPI კონფიგურაცია" (KPI configuration): "დასახელება" (Name), "საწყისი" (Base), "სამიზნე" (Target).
- Note "შენახვის შემდეგ ამოცანა გადადის „პროექტებში“ — ხილულია მხოლოდ შენთვის და არ აისახება ანგარიშგებაში დამტკიცებამდე." (After saving, the task goes to "Projects" — visible only to you and not in reports until approved).
- Footer "გაუქმება" (Cancel) / "შენახვა პროექტად" (Save as project).

**Data shown**
- Owner options from `ntOwnerOptions` (`utms-views.jsx:1276`); curator options `UTMS_USERS`; spaces `UTMS_SPACES`.

**Actions**
- "AI-ით შევსება" fills a fixed sample (hackathon task) (`:1316-1321`).
- Submit: creates `{status:'draft', uid:'<SPACE>-2026-NNNN', …}` (stakeholders minus owner/curator), calls `handleCreate` (sharing layer may assign another account), navigates to Projects (`:1329-1342`, `utms-app.jsx:139-144`).
- Close: ×, Cancel, overlay click, Esc.

**Validation**
- Save disabled until the name is non-blank and owner ≠ curator; inline error "შემსრულებელი და კურატორი ერთი პირი ვერ იქნება." (Owner and curator cannot be the same person) (`:1426-1430, 1493`). Start/end and KPI numbers are not validated.

**Empty / error / loading**
- None.

**Toasts and messages**
- "შექმნილია დრაფტი &lt;uid&gt; — იხ. „პროექტები“" (Draft created — see "Projects") (`utms-app.jsx:142`); in a shared account: "შექმნილია დრაფტი &lt;uid&gt; — ანგარიში: &lt;name&gt;" (Draft created — account: name) (`utms-app.jsx:141`).

**Notes for developers**
- Add date-order validation and real AI fill. The modal is always mounted (hidden with `inert`).

---

## s38-messenger-panel · Messenger side panel

**Route / how to reach**
- Floating trigger (bottom-right) on any route except `ai`. `MessengerPanel` (`utms-messenger.jsx:481-515`).

**Purpose**
- Quick chat access without leaving the current screen.

**Layout and components**
- Panel dialog "მესენჯერი" (Messenger) with enter/leave animation (360 ms).
- Home: header "ჩატები" (Chats) + "ახალი ჩატი / ჯგუფი" (New chat / group), "სრულ ეკრანზე" (Full screen → AI assistant page), close ×; search "ძებნა მესენჯერში" (Search messenger); `ThreadList` (as s16).
- Thread open: compact `Conversation` (back, header actions incl. expand and close; no in-header search).
- New chat view as s16.

**Data shown**
- Messenger store `MS`; trigger badge = total unread.

**Actions**
- Open thread, new chat, expand (remembers the thread in `MS.pageTid`), close (×, Esc).

**Validation**
- As s16.

**Empty / error / loading**
- As s16.

**Toasts and messages**
- In-conversation notes as s16.

**Notes for developers**
- The trigger is hidden while the panel is open (`utms-app.jsx:189-191`).

---

## s39-dashboard-empty · Dashboard, empty dataset

**Route / how to reach**
- Profile menu → test data "ცარიელი" (Empty) (page reloads) → Dashboard.

**Purpose**
- First-run dashboard when the system has no tasks.

**Layout and components**
- Same as s01, plus `UtFirstRun` above the scope bar (`utms-dashboard.jsx:357`, `utms-dataset.jsx:160-165`): icon, "ჯერ არცერთი ამოცანა არ არის" (No tasks yet), text "სისტემა ცარიელია. შექმენი პირველი ამოცანა — ის დრაფტად შეინახება და კურატორის დამტკიცების შემდეგ გამოჩნდება აქ." (The system is empty. Create the first task — it is saved as a draft and appears here after curator approval), button "ახალი ამოცანა" (New task).
- Topbar dataset badge "ტესტი · ცარიელი" (Test · Empty).

**Data shown**
- Metric fallbacks (`utms-dashboard.jsx:246-248`): "ამოცანა ჯერ არ არის" (No tasks yet), "—" with "ბიუჯეტი არ არის განაწილებული" (Budget not allocated), "მონაცემი ჯერ არ არის" (No data yet); counts 0. Widgets show their empty texts (s01). Static widgets (AI summary, KPI chart, feed) still render mock content.

**Actions**
- "ახალი ამოცანა" → s37. Badge × returns to normal data.

**Validation**
- None.

**Empty / error / loading**
- This is the empty state.

**Toasts and messages**
- None.

**Notes for developers**
- Static mock widgets should hide or show empty states when there is no data.

---

## s40-tasks-empty · Tasks, empty dataset

**Route / how to reach**
- Dataset "ცარიელი" (Empty), then `#/tasks`.

**Purpose**
- First-run task list.

**Layout and components**
- Page head and filter bar as s02 (all counts 0); body `UtFirstRun` (`utms-views.jsx:454-456`): "ჯერ არცერთი ამოცანა არ არის" (No tasks yet), first-run text, "ახალი ამოცანა" (New task).

**Data shown**
- None.

**Actions**
- "ახალი ამოცანა" (button and filter-bar button) → s37.

**Validation**
- None.

**Empty / error / loading**
- This is the empty state. Same component on `aitickets` when the system is empty.

**Toasts and messages**
- None.

**Notes for developers**
- A created task becomes a draft (Projects), so the Tasks list stays empty until a draft is activated.

---

## s41-load-error · Data load error

**Route / how to reach**
- Profile menu → test data "შეცდომა" (Error) and an error type "კავშირი" (Network), "500", "403", "ვადა" (Timeout); then any data view in `DS_DATA_VIEWS`: dashboard, tasks, aitickets, drafts, draftbox, task, calendar, archive, analytics, search, notifs (`utms-app.jsx:30, 148`). `UtLoadFail` (`utms-dataset.jsx:123-145`).

**Purpose**
- Full-page error state for failed data loads with retry or access request.

**Layout and components**
- `st-page` with `UtStateBox tone="err"` (`role="alert"`): icon per error, title, text, code line "&lt;code&gt; · &lt;view name&gt;[ · მცდელობა &lt;n&gt;]" (attempt n), actions.
- Error variants (`utms-dataset.jsx:11-20`):
  - network `ERR_NETWORK`: "სერვერთან კავშირი ვერ დამყარდა" (Could not connect to the server) / "შეამოწმე ინტერნეტ-კავშირი. მონაცემები არ დაკარგულა — კავშირის აღდგენისთანავე ჩაიტვირთება." (Check your connection; data isn't lost and will load once reconnected).
  - server `HTTP 500`: "სერვერზე მოხდა შეცდომა" (A server error occurred) / "მოთხოვნა ვერ დამუშავდა. სცადე ხელახლა რამდენიმე წუთში — თუ პრობლემა გაგრძელდა, მიმართე IT მხარდაჭერას." (Try again in a few minutes; contact IT support if it persists).
  - forbidden `HTTP 403`: "ამ გვერდზე წვდომა არ გაქვს" (You don't have access to this page) / "შენი როლით ეს მონაცემები დახურულია. წვდომის მოთხოვნისთვის მიმართე სისტემის ადმინისტრატორს." (Closed for your role; ask the administrator).
  - timeout `TIMEOUT 30s`: "პასუხის მოლოდინის დრო ამოიწურა" (The response timed out) / "სერვერი ძალიან დიდხანს პასუხობს. სცადე ხელახლა ან შეამცირე ფილტრის მოცულობა." (Try again or narrow the filter).
- Topbar badge "შეცდომა · &lt;code&gt;" (Error · code).

**Data shown**
- Error metadata only.

**Actions**
- "ხელახლა ცდა" (Retry, not for 403): shows a skeleton loader (`st-skel`, `aria-busy`, "იტვირთება" (Loading)) for 1.3 s, then fails again and increments the attempt counter.
- 403: "წვდომის მოთხოვნა" (Request access).
- "ნორმალურ მონაცემებზე დაბრუნება" (Back to normal data) → reload with normal dataset.

**Validation**
- None.

**Empty / error / loading**
- Loading: skeleton header, 4 tiles, 6 rows (`utms-dataset.jsx:128-134`).
- Saving a task in edit mode under this dataset fails with "შენახვა ვერ მოხერხდა — &lt;code&gt;. …" (`utms-app.jsx:68`).

**Toasts and messages**
- "ხელახლა ცდა ვერ მოხერხდა — &lt;code&gt;" (Retry failed — code), error tone (`utms-dataset.jsx:127`).
- "წვდომის მოთხოვნა გაეგზავნა ადმინისტრატორს" (Access request sent to the administrator) (`:140`).

**Notes for developers**
- Settings and the messenger page are not affected by this test mode; production needs per-request error handling there too.

---

## s42-task-missing · Task not found

**Route / how to reach**
- `#/task/does-not-exist`, or any navigation to an unknown/deleted-from-memory UID (`utms-app.jsx:149`). `UtTaskMissing` (`utms-dataset.jsx:149-157`).

**Purpose**
- Clear 404 for a task card.

**Layout and components**
- `UtStateBox` icon `st-search0`: "ამოცანა ვერ მოიძებნა" (Task not found); text "შესაძლოა წაიშალა, გადავიდა არქივში ან ბმული არასწორია. შეამოწმე იდენტიფიკატორი ან მოძებნე სიაში." (It may have been deleted, archived, or the link is wrong. Check the ID or search the list); code "HTTP 404 · &lt;id&gt;".
- Topbar crumb falls back to "ამოცანის ბარათი" (Task card) with no subtitle.

**Data shown**
- The requested id.

**Actions**
- "ამოცანების სია" (Task list) → `tasks`; "არქივში ნახვა" (View in archive) → `archive`.

**Validation**
- None.

**Empty / error / loading**
- This is the error state.

**Toasts and messages**
- None.

**Notes for developers**
- Soft-deleted and archived tasks still exist in memory and open normally (with banners); only truly unknown ids reach this screen.

---

## s43-mobile-nav · Mobile navigation drawer open

**Route / how to reach**
- Viewport ≤ 1024 px (screenshots at 390 px); tap the topbar menu button "მენიუს გახსნა" (Open menu) (`utms-shared.jsx:516`).

**Purpose**
- Off-canvas version of the sidebar for narrow screens.

**Layout and components**
- Drawer `aside.app-side.open` (286 px, max 86 vw) slides in from the left over a dimmed scrim (`utms.css:939-975`).
- Header: org switcher button (shows "SEU" and a CSS-generated subtitle "გადართვა" (Switch)) and close button "მენიუს დახურვა" (Close menu).
- Nav rows with icon + label + right-aligned badge: "AI ასისტენტი", "დეშბორდი", "ამოცანები", "პროექტები", "დრაფტები", "AI თიქეთები", "კალენდარი", "არქივი", divider, "ანალიტიკა", divider, workspaces (small colour dot + id), "სივრცე" (add); footer "პარამეტრები" (Settings).
- The desktop expand/collapse chevron is hidden.

**Data shown**
- Same counts as desktop (see IA chapter §2).

**Actions**
- Any item navigates and closes the drawer (`utms-app.jsx:117`); scrim click, close button or Esc close it; "სივრცე" opens the New workspace modal (portalled to `body`).

**Validation**
- None.

**Empty / error / loading**
- None.

**Toasts and messages**
- None.

**Notes for developers**
- When closed on narrow screens the sidebar is `inert` + `aria-hidden` (`utms-shared.jsx:405`) and `visibility:hidden` (`utms.css`), so it is skipped by keyboard and screen readers. While open, the page content scroll is locked (`utms.css:2198`).
