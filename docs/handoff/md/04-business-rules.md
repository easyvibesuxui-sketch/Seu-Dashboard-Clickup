# Business rules

All `file:line` references point to the prototype repository root. Where `utms.md` (the product brief) states a rule that the code does not implement, the section says so and describes what the code does.

## Task hierarchy

Data model: every record has `parent` (uid of the parent or `null`) and `hasChildren` (utms-data.jsx:57, :63). Child uids are the parent uid plus `.n`, e.g. `FAC-2025-0184.3` (utms-views.jsx:856-857; utms-ai.jsx:416).

Names used in the UI:

| Level | Name in the code | Gloss | Examples |
|---|---|---|---|
| 1, root | „პროექტი“ in archive and roll-up texts; „ამოცანა“ elsewhere | project; task | „პროექტი მთლიანად დამტკიცებულია“ (utms-archive.jsx:25), list title „ამოცანები“ (utms-views.jsx:287) |
| 2, child | „ქვეამოცანა“, „ქვე-ამოცანა“, „ქვე-თიკეთი“ | sub-task, sub-ticket | utms-views.jsx:1094, utms-archive.jsx:34, :221 |
| 3, grandchild | no name in the code | | |

`utms.md` defines three levels: „მშობელი → ქვე-ამოცანა → მცირე ამოცანა“ (parent → sub-task → small task). The code has no third-level concept:

- Seed data has only two levels (utms-data.jsx:41-75).
- `SubTaskAdd` does not stop a user from adding a sub-task to a child in edit mode, which creates `X.n.m` (utms-views.jsx:854-870, :1095). Nothing else handles that level: lists show roots only (utms-views.jsx:261), Gantt shows roots and their direct children (utms-views.jsx:733-736), and roll-up, archiving, soft delete, duplicate and template work on direct children only (`arKids`/`acKids`, utms-archive.jsx:20, :28-30; utms-actions.jsx:5, :34, :58).

Creating sub-tasks:

| Path | Who | Defaults | Source |
|---|---|---|---|
| Card, edit mode, „ქვეამოცანის დამატება“ (add sub-task) | roles with `addSub` (Administrator, Author) and edit rights on the parent | `status: 'pending'`, `priority: 'med'`, curator copied from parent, owner and space default to the parent's, dates default to the parent's, `budget: 0`, KPI label „ერთეული“ (unit) with target 10 | utms-views.jsx:844-918, :1095-1100 |
| AI assistant, "split into stages" (e.g. „დაშალე“) | `addSub` roles | 3 to 6 stages, dates split evenly across the parent's range, budget split evenly, status `pending` | utms-ai.jsx:399-434 |

Hint under the add form: „სტატუსი: შესრულების მოლოდინში · კურატორი მემკვიდრეობით“ (status: awaiting execution, curator inherited) (utms-views.jsx:910). Roles without `addSub` see „დამატება — ადმინი/ავტორი“ (adding: admin/author) (utms-views.jsx:1100). Toast: „ქვეამოცანა დაემატა — &lt;uid&gt;“ (sub-task added) (utms-views.jsx:1129). Empty state: „ქვეამოცანის განხორციელება არ არის დაგეგმილი“ (no sub-task is planned) (utms-views.jsx:1103).

Roll-up of approval: when every direct child of a root is `approved`, the root becomes `approved` with `progress = 100`, `autoApproved = true`, `approvedAt` = latest child approval date, and the log entry „ყველა ქვე-ამოცანა დამტკიცდა (n/n) — პროექტი ავტომატურად დამტკიცებულია“ (all sub-tasks approved, project auto-approved). Roots with `rollupOff` (set by archive restore) are skipped (utms-archive.jsx:25-37). Roll-up runs every time `activeTasks()` is called, i.e. on nearly every render (utms-archive.jsx:62).

Multi-department records: a ticket may carry `departments: [{id, lead}]`, equal co-owning departments that split work across sub-tickets (utms-data.jsx:46-52). Single-department records fall back to `[{id: space, lead: owner}]` (`departmentsOf`, utms-data.jsx:341-346).

## Budget

- Currency is GEL. Display: `fmtMoney(n)` = „₾ “ + the number with en-US grouping, e.g. „₾ 42,000“ (utms-data.jsx:354). The messenger card uses Georgian grouping with the symbol after the number (utms-messenger.jsx:745).
- Fields: `budget` (planned) and `spent` (used). Utilisation `pct(spent, budget)` rounds to an integer and returns 0 when the budget is 0 (utms-data.jsx:355). The card shows „ათვისებული:“ (used) and a bar (utms-views.jsx:1064-1079).
- Editing: both fields are clamped to ≥ 0 and logged as „განაახლა ბიუჯეტი — ₾ …“ / „განაახლა ათვისებული ბიუჯეტი — ₾ …“ (updated budget / used budget) (utms-views.jsx:1068-1074). The new-task modal stores `+budget || 0`; its input has `min="0"` but the value is not clamped (utms-views.jsx:1333, :1457).

Children ≤ parent rule. `utms.md` says the sum of sub-task budgets may not exceed the parent's. The code has no such validation and no message for it:

- Adding or editing a sub-task never compares budgets (utms-views.jsx:854-870, :1068-1070). Manual sub-tasks start at `budget: 0` (utms-views.jsx:860).
- The AI split gives each stage `Math.round(T.budget / n)` (utms-ai.jsx:404). Rounding can make the sum exceed the parent: 102 split into 4 gives 4 × 26 = 104. The confirmation card still states „ქვე-თიკეთების ჯამური ბიუჯეტი ₾ &lt;parent&gt; — მთავარი ბარათის ლიმიტის ფარგლებში.“ (the sub-tickets' total budget is ₾ parent, within the main card's limit) (utms-ai.jsx:409). This sentence is a static text, not a check.

Other budget-related rules in the code:

| Rule | Source |
|---|---|
| A project draft is "ready" only with `budget > 0` | utms-drafts.jsx:9 |
| AI risk signal (high) when more than 70 % of the budget is spent and progress is below 50 %: „ბიუჯეტის &lt;x&gt;% ათვისებულია, პროგრესი კი &lt;y&gt;%“ | utms-ai.jsx:137 |
| AI budget change hint: „ბიუჯეტის ზრდა 10%-ზე მეტად ჩვეულებრივ საჭიროებს Change Request-ს — შემიძლია ჩავრთო იმავე ნაკადში.“ (raising a budget by more than 10 % usually needs a change request). Advisory only; the change is applied without a CR. | utms-ai.jsx:384-390 |
| Notification matrix row „ბიუჯეტის 90% ათვისება“ (90 % of budget used). Display only, no trigger exists. | utms-settings.jsx:998 |
| A new space stores a `limit` (default 10 000). Nothing reads it. | utms-settings.jsx:213, :248 |

## Dates

- `start` and `end` are ISO date strings (`YYYY-MM-DD`). Display format is `DD.MM.YYYY` (`arFmt`, utms-archive.jsx:19).
- The prototype's "today" for deadlines, approval dates and archive counters is fixed at `GANTT_TODAY = 2026-01-14` (utms-data.jsx:368; utms-archive.jsx:16). The Gantt window is fixed to October 2025 to March 2026 (utms-data.jsx:366-367). Status buttons and Kanban use the real clock instead (utms-views.jsx:70-71, :93, :660).

Roll-up from children. `utms.md` says the parent's dates are computed automatically from its sub-tasks. The code never derives parent dates from children. What exists:

- New sub-tasks default to the parent's start and end (utms-views.jsx:850-851); the AI split spreads stages across the parent's range (utms-ai.jsx:403-404).
- Status actions overwrite dates: start implementation sets `start` to today; finish and any move to `pending_review` set `end` to today (utms-views.jsx:74, :96, :661-662).
- Ticketing sets `start` to today (or `end`) when `start` is empty or after `end` (utms-drafts.jsx:43). The org-knowledge "accept deadline" action does the same (utms-orgknow.jsx:889).
- Templates shift all dates by the gap between the original root's start and today (utms-archive.jsx:99-104). Duplicates keep the original dates (utms-actions.jsx:21-29).
- Editing the deadline in edit mode logs „ვადა: &lt;old&gt; → &lt;new&gt;“ and shows „ვადა შეიცვალა — საჭიროა Change Request“ (deadline changed, a change request is needed). The status is not changed (utms-views.jsx:1056-1060).
- The new-task modal does not check that `end` is after `start` (utms-views.jsx:1329-1337).

Overdue: a record with a deadline, progress below 100 and status other than `approved` whose `end` is before today (`WK_TEST.overdue`, utms-views.jsx:198). Overdue rows get the class `rlate` (utms-views.jsx:575). Deadline labels: „N დღე ვადის შემდეგ“ (N days past due), „დღეს“ (today), „N დღეში“ (in N days), „ვადა არ არის“ (no deadline); ≤ 7 days is styled `soon` (utms-views.jsx:529-532).

## KPI

Fields: `kpi = {label, base, target, current}`; a record can hold several in `kpis`, of which `kpis[0]` is the primary one, labelled „ძირითადი“ (primary) (utms-task-panels.jsx:15-17; utms-views.jsx:1156-1157).

Progress formula, as implemented (utms-data.jsx:356-361):

```js
function kpiProgress(kpi){
  const denom = (kpi.target - kpi.base);
  if(!denom) return 0;
  return Math.max(0, Math.min(100, Math.round(((kpi.current - kpi.base)/denom)*100)));
}
```

So progress % = round((current − base) / (target − base) × 100), clamped to 0..100, and 0 when target equals base. The card prints the formula as „(მიმდ. − საწყისი) / (სამიზნე − საწყისი)“ ((current − base) / (target − base)) (utms-views.jsx:1181).

Traffic light (`kpiLight`, utms-data.jsx:362-363): green above 70 %, amber from 30 % to 70 %, rose below 30 %.

Stored versus computed progress:

- `t.progress` is a stored number. Editing any value of the primary KPI recomputes it with `kpiProgress` (utms-views.jsx:949). Approval sets it to 100 (utms-views.jsx:22). Seed values are typed in by hand (utms-data.jsx:57).
- The task list's progress column uses `kpiProgress(t.kpi)`; Kanban, Gantt and sub-task rows use `t.progress` (utms-views.jsx:573, :715, :761, :1121). The two can differ, e.g. after an approval or when a secondary KPI changes.
- A parent's progress is not derived from its children.

Editing KPIs (card, edit mode):

| Action | Rule | Log text | Source |
|---|---|---|---|
| Change base, target or current | value clamped to ≥ 0 | „KPI «&lt;label&gt;» · <საწყისი / სამიზნე / მიმდინარე>: &lt;old&gt; → &lt;new&gt;“ | utms-views.jsx:946-952 |
| Rename | empty name ignored | „KPI დასახელება: &lt;old&gt; → &lt;new&gt;“ | utms-views.jsx:1149-1154 |
| Add | `addKpi` roles; new KPI „ახალი მაჩვენებელი“ (new indicator), base 0, target 10 | „დაამატა KPI მაჩვენებელი“; toast „KPI მაჩვენებელი დაემატა — შეავსე პარამეტრები“ (KPI added, fill in its parameters) | utms-views.jsx:941-945 |
| Delete | secondary KPIs only, `remove` roles | „წაშალა KPI — &lt;label&gt;“; toast „KPI წაშლილია“ | utms-views.jsx:1158-1164 |

Other KPI rules: a project draft is "ready" only with `target > 0` (utms-drafts.jsx:10); the AI risk list flags in-progress records with KPI progress below 30 %, „KPI წითელ ზონაშია“ (KPI in the red zone) (utms-ai.jsx:139); duplicates and templates reset `current` to `base` (utms-actions.jsx:23; utms-archive.jsx:105).

## Priorities

| Key | Label | Gloss | Colour (lists) | Source |
|---|---|---|---|---|
| `high` | „მაღალი“ | high | `--rose` | utms-views.jsx:490-494 |
| `med` | „საშუალო“ | medium | `--amber` | |
| `low` | „დაბალი“ | low | `--green` (search page uses `--sky`, utms-search.jsx:4) | |

- Every creation path sets `med` unless a source sets otherwise: new-task modal, quick add in the list, sub-tasks (utms-views.jsx:1332, :520, :859). AI tickets take the extracted priority (utms-messenger-core.jsx:146); AI split copies the parent's (utms-ai.jsx:417).
- The task card has no priority field. Only the messenger assistant changes it, to high or low (utms-messenger-core.jsx:243-248).
- The card shows a pill „მაღალი პრიორიტეტი“ (high priority) for `high` only (utms-views.jsx:1009). Lists can be grouped by priority (utms-views.jsx:509-511).

## Spaces, units and scoping

Spaces (`SPACES`, utms-data.jsx:13-18): `FAC.CS` „კომპიუტერული მეცნ.“ (computer science), `FAC.BIZ` „ბიზნეს ფაკულტეტი“ (business faculty), `ADM` „ადმინისტრაცია“ (administration), `RES` „კვლევითი ცენტრი“ (research centre). The uid prefix is the space ID up to the first dot, e.g. `FAC-2026-0042` (utms-views.jsx:1325). New-task, list quick-add and drafts code hard-code the year 2026 in the uid (utms-views.jsx:522, :1325; utms-drafts.jsx:273); duplicate and template use the year of `GANTT_TODAY` (utms-actions.jsx:12; utms-archive.jsx:93).

New space (`NewSpaceDrawer`, utms-settings.jsx:204-340): the ID is upper-cased and stripped to A–Z and 0–9, optionally prefixed by a parent space; duplicates show „ეს ID უკვე დაკავებულია.“ (this ID is already taken); the form notes that ID and hierarchy are fixed because task numbers and the audit log depend on them (utms-settings.jsx:229-230, :289, :292). A space has a curator and a toggle „სივრცის ხილვადობის შეზღუდვა“ (restrict space visibility) (utms-settings.jsx:319). No list or permission check reads the isolation flag.

Departments are separate from spaces. They come from the people records (`dept`, utms-settings.jsx:521-540) and are used by AI ticket rules (`d:` targets, utms-data.jsx:456, :466) and by the owner picker of the new-task modal, which lists the creator, the head of their unit, unit peers, then everyone else (utms-views.jsx:1276-1286, :1408-1418).

People fields on a task:

- Owner („შემსრულებელი“): a single person; groups are not allowed. Copy: „მხოლოდ პირი — ჯგუფი დაუშვებელია“ (person only, no group) (utms-views.jsx:1028) and in the modal „ნაგულისხმევად — ამოცანის შემქმნელი. მხოლოდ კონკრეტული პირი, ჯგუფი არ ირჩევა“ (defaults to the creator; a specific person only) (utms-views.jsx:1419).
- Curator („კურატორი“): in the modal it may not equal the owner, „შემსრულებელი და კურატორი ერთი პირი ვერ იქნება.“ (executor and curator cannot be the same person), and the save button is disabled (utms-views.jsx:1314, :1426-1430, :1493). The card's curator field has no such check (utms-views.jsx:1038-1041).
- Stakeholders („ჩართული მხარეები“): people or groups; owner and curator are excluded (utms-views.jsx:1082, :1333). Groups are expanded to members for "my tasks" and access checks (`stakeholderIds`, `involves`, utms-data.jsx:332-334).

Groups (utms-data.jsx:20-29; utms-groups.jsx:240-282): only the Administrator creates, edits and deletes them; they can be chosen only in the stakeholders field; `g-all` „ყველა თანამშრომელი“ (all staff) is dynamic. Deleting a group removes it from every task: toast „ჯგუფი წაიშალა — &lt;name&gt; · მოიხსნა &lt;n&gt; ამოცანიდან“ (group deleted, removed from n tasks) (utms-groups.jsx:262-268).

Scoping of lists:

| Where | Rule | Source |
|---|---|---|
| Task list „ჩემი“ / „გუნდი“ (mine / team) | mine = `involves(t, 'u1')` (owner, curator or stakeholder, groups expanded) | utms-views.jsx:229, :267-269, :322-326 |
| Space filter | `t.space === route.space` | utms-views.jsx:263 |
| Projects page „ჩემი“ | owner, curator or direct stakeholder is u1 (groups not expanded) | utms-drafts.jsx:252 |
| Drafts page „ჩემი“ | owner, AI creator or draft author is u1 | utms-drafts.jsx:139 |
| „ვისი სამუშაო“ (whose work) | records of one shared account | utms-share.jsx:188 |
| Dashboard | role scope: system, curated, subordinates, own | utms-dashboard.jsx:78-91 |

There is no data-level restriction: every role can open every record, including through search and direct links.

## Audit and activity logs

The prototype has three separate logs.

1. Task activity log. `logAdd(t, who, text)` prepends `{id, who, text, at}` to `t.log` (utms-task-panels.jsx:40). `who` is a user id, `'ai'` or `'sys'`; `at` is `DD.MM.YYYY · HH:MM` (utms-task-panels.jsx:5-8). Each record is seeded with four sample entries (utms-task-panels.jsx:31-36).

| Logged action | Example text (gloss) | Source |
|---|---|---|
| Status change (dropdown) | „სტატუსი: &lt;old&gt; → &lt;new&gt;“ | utms-task-panels.jsx:54 |
| Activation, start, finish, cancel | „აქტივაცია — …“, „განხორციელება დაიწყო — …“, „დასრულების დეკლარაცია — …“, „ამოცანა გაუქმდა — …“ | utms-views.jsx:52, :76, :99, :105 |
| Curator decision (attributed to `t.curator`) | „დაეთანხმა — …“ / „არ დაეთანხმა — …“ (agreed / disagreed) | utms-views.jsx:23 |
| Kanban move and undo | „… · ბორდიდან“, „ცვლილება გაუქმდა — &lt;status&gt;“ | utms-views.jsx:666, :681 |
| Title, description | „განაახლა სათაური“, „განაახლა აწერა“ | utms-task-panels.jsx:156, :197 |
| Owner, curator, start, deadline, budget, used budget, stakeholders | „შემსრულებელი: A → B“, „კურატორი: A → B“, „დაწყება: …“, „ვადა: …“, „განაახლა ბიუჯეტი — …“, „ჩართული მხარეები: …“ | utms-views.jsx:1026, :1040, :1049, :1058, :1069, :1073, :1084 |
| KPI add, change, rename, delete | see KPI section | utms-views.jsx:943, :950, :1153, :1162 |
| Sub-task added (on the parent) | „დაამატა ქვეამოცანა — &lt;uid&gt;“ | utms-views.jsx:868 |
| Attachments | „ატვირთა ფაილი — …“, „ატვირთა ახალი ვერსია …“, „წაშალა ფაილი — …“ | utms-task-panels.jsx:278, :284, :339 |
| Comment added | „დაამატა კომენტარი“ | utms-task-panels.jsx:448 |
| Draft saved, ticketed | „შეინახა პროექტად (დრაფტი)“, „დრაფტი გადაიქცა თიქეთად — შესრულების მოლოდინში“ | utms-views.jsx:1197; utms-drafts.jsx:47 |
| Roll-up approval (`sys`) | „ყველა ქვე-ამოცანა დამტკიცდა …“ | utms-archive.jsx:34 |
| Archive, un-archive, restore (`sys`) | „დაარქივდა ხელით — საფუძველი: …“, „დაბრუნდა არქივიდან — …“, „არქივიდან აღდგენა — …“ | utms-actions.jsx:44, :51; utms-archive.jsx:80, :85 |
| Soft delete, restore (`sys`) | „წაშლილია — საფუძველი: …“, „აღდგა წაშლილთა სიიდან“ | utms-actions.jsx:59, :64 |
| Shared-access events | created / edited by assistant, delete requested, approved, rejected, cancelled, restored from backup | utms-share.jsx:318, :330, :359, :376, :385, :394, :501 |
| AI actions (`ai`) | AI-created ticket, AI status, budget, owner, deadline changes | utms-ai.jsx:129; utms-messenger-core.jsx:156, :240, :246, :251 |

Not written to the task log: editing or deleting a comment (utms-task-panels.jsx:470-477), Bond's description append (utms-messenger-core.jsx:254-257).

2. System audit log (Settings › „სისტემური ჟურნალი“, utms-audit.jsx). It is seeded with 64 generated sample events (utms-audit.jsx:45-58). Real entries come from one hook: every toast is also an audit event, categorised by keyword (space, role, user, auth, task, settings, otherwise "UI action") with the actor fixed to u1 (utms-audit.jsx:62, :69-74; called from utms-app.jsx:131). Event fields: `id` (`EV-<n>`), `ts`, `cat`, `sev` (`info`, `warn`, `crit`), `action`, `obj`, `before`, `after`, `rev` (revertible), `actor`, `ip`, `dev`, `pinned`, `deleted`, and `hash`, an FNV-1a hash of the event id plus the previous event id (utms-audit.jsx:43, :53-54, :58, :62-63). Export columns: id, timestamp, severity, category, actor, action, object, ip, before, after, hash, as CSV or JSON (utms-audit.jsx:82-89). The panel offers pin („legal hold“), delete to a trash, restore, purge and "revert change" (utms-audit.jsx:197-213); retention and trash-purge settings (5/7/10 years or unlimited, 7/30/90 days) are component state only, nothing expires entries (utms-audit.jsx:165, :241-248). The panel has no role check. Because only toasts are logged, actions that change state without a toast (AI rights source and target edits, RBAC table edits, many card field edits) never reach this log.

3. Shared-access log (Settings › „წვდომა და ასისტენტი“ › „ჟურნალი“). Entries `{id, at, who, act, acc, uid, title, to, note}`, capped at 300 (utms-share.jsx:210-214). Action labels (utms-share.jsx:191-209): „შექმნა“ (created), „შეცვალა“ (edited), „ითხოვს წაშლას“ (requests deletion), „დაადასტურა წაშლა“ (approved deletion), „უარყო წაშლა — ჩანაწერი დაბრუნდა“ (rejected deletion), „გააუქმა წაშლის მოთხოვნა“ (cancelled request), „გადაიტანა წაშლილებში“ (deleted to trash), „აღადგინა წაშლილებიდან“ (restored from trash), „გაგზავნა მოწვევა“ (sent invitation), „მიიღო მოწვევა“ (accepted), „უარყო მოწვევა“ (declined), „შეწყვიტა გაზიარება“ (stopped sharing), „შეცვალა წვდომა“ (changed access), „ითხოვს სამუშაოს ნახვას“ (asks to see work), „შექმნა ბექაფი“ (created backup), „ჩამოტვირთა ბექაფი (JSON)“ (downloaded backup), „აღადგინა ბექაფიდან“ (restored from backup). Filters: all, others in my account, my actions, access and backup (utms-share.jsx:856-867).

`utms.md` says every action is written to the audit log. In the code the task log covers most task mutations, the system log covers toasts, and the share log covers sharing; the gaps are listed above.

## Notifications

The bell and the notifications page show `utmsNotifs()`: the share notifications addressed to the current share identity, plus the static sample list `NOTIFS`, which is shown only while acting as u1 (utms-share.jsx:225; utms-shared.jsx:498; utms-notifications.jsx:10).

Triggers that create notifications at runtime:

| Event | Recipient | Text (gloss) | Source |
|---|---|---|---|
| Share invitation | invitee | „გიწვევს ასისტენტად — მიიღე ან უარყავი მოწვევა.“ / „გიზიარებს წვდომას — …“ (invites you as assistant / shares access, accept or decline) | utms-share.jsx:245 |
| Invitation accepted / declined | inviter | „მიიღო შენი მოწვევა — გაზიარება აქტიურია.“ / „უარყო შენი მოწვევა.“ | utms-share.jsx:253, :261 |
| Sharing stopped | other side | „შეწყვიტა წვდომის გაზიარება — ერთმანეთის სამუშაო აღარ ჩანს.“ | utms-share.jsx:270 |
| Request to see work, and the answer | other side | „ითხოვს შენი სამუშაოს ნახვას — დაეთანხმე ან უარყავი.“; „დაეთანხმა — …“ / „უარყო …“ | utms-share.jsx:281, :305 |
| Own visibility or edit grant changed | other side | e.g. „მოგცა უფლება, მის ანგარიშში შექმნა და რედაქტირება.“ (gave you the right to create and edit in their account) | utms-share.jsx:289, :294-299 |
| Record created or edited in someone's account | account owner | „შექმნა ჩანაწერი შენს ანგარიშში — …“ / „შეცვალა ჩანაწერი შენს ანგარიშში — …“ | utms-share.jsx:320, :332 |
| Delete request | account owner | „ითხოვს წაშლას — &lt;uid&gt; &lt;title&gt; … ჩანაწერი რჩება, სანამ არ დაადასტურებ.“ (the record stays until you confirm) | utms-share.jsx:361 |
| Delete approved / rejected | requester | „დაადასტურა წაშლა — …“ / „უარყო წაშლის მოთხოვნა — …“ | utms-share.jsx:378, :387 |
| Org-knowledge rerouting of a ticket owner | sample list | „გადმოგიმისამართა <დრაფტი / თიქეთი> — &lt;uid&gt; · &lt;name&gt;“ (rerouted to you) | utms-orgknow.jsx:257-262 |

Share notifications are capped at 120 and never sent to their own sender (utms-share.jsx:215-220). Delete, invitation and "see my work" notifications carry inline buttons until decided, then show „გადაწყვეტილია“ (decided) or „პასუხი გაცემულია“ (answered) (utms-share.jsx:586-609).

Not implemented: notifications on status change, change requests, review, deadlines or budget. The sample list contains such items (utms-shared.jsx:442-453), and Settings › „შეტყობინებები“ shows an event-to-channel matrix (activation, CR created, CR decided, move to review, 3 days and 1 day before deadline, overdue, 90 % budget) with In-app, Email and Push channels (utms-settings.jsx:989-1033), but nothing emits these events.

Read state is stored in localStorage `utms.notif.read.v1` and shared between bell and page (utms-shared.jsx:463-475). Kinds: „დამტკიცება“ (approval), „Change Request“, „რევიზია“ (review), „განახლება“ (update), „ხსენება“ (mention), „ვადა / სისტემა“ (deadline / system), plus „წვდომა და ასისტენტი“ for share events (utms-shared.jsx:454-461; utms-share.jsx:226). The page groups by „დღეს“, „გუშინ“, „ამ კვირაში“, „ადრე“ (today, yesterday, this week, earlier) and searches author and text (utms-notifications.jsx:3, :13-15).

## Search

Top bar search (`TopSearch`, utms-shared.jsx:140-189):

- Opens with ⌘K or Ctrl+K (line 147).
- Searches active records only (not archived, not deleted): title, uid or any tag contains the query as a substring, case-insensitive; at most 7 task hits (lines 153-157).
- Also returns spaces (name or ID), people (name or role label, max 4) and tags (max 4) (lines 162-164).
- Empty query shows „ბოლოს ნანახი“ (recently viewed), which is simply the first five active records (lines 158, 175). Enter opens the results page (line 188).

Results page (`SearchResultsView`, utms-search.jsx):

- The query is split on spaces; every word must match somewhere (AND) (utms-search.jsx:6, :24-43).
- Score per word: uid exact 60 or partial 30; title prefix 24 or contains 18; tag 10; description 5; owner or curator name 4; space name or ID 3. A word that matches nothing removes the record (utms-search.jsx:24-43).
- Scope: „აქტიური“ (active) or „არქივის ჩათვლით“ (including archive). Deleted records are never searched (utms-search.jsx:63, :138-139).
- Filters: status (only statuses present in the hits), category (all, tasks, spaces, people, tags). Sort: „დალაგება: შესაბამისობით“ (by relevance) or „დალაგება: ვადით“ (by deadline) (utms-search.jsx:64-67, :131, :145-146).
- Empty states: „ჩაწერე საძიებო სიტყვა“ (type a search word); „„&lt;q&gt;“-ზე ვერაფერი მოიძებნა“ (nothing found) with the hint to enable „არქივის ჩათვლით“ (utms-search.jsx:153-156).

The archive page and the notifications page have their own substring filters (utms-archive.jsx:309-310; utms-notifications.jsx:13-15).

## Archive

Unit of archiving: a root record together with its direct children. A sub-task is never archived on its own (utms-archive.jsx:39-40; dialog copy utms-actions.jsx:184).

Automatic archiving (utms-archive.jsx:4-13, :41-59):

- Policy `ARCHIVE_POLICY = { mode: 'grace', months: 6 }`. Options: „მყისიერად“ (instantly), „3 თვე“, „6 თვე“, „12 თვე“.
- The countdown starts from the latest `approvedAt` of the root and its children, and only when the root is `approved`.
- State: `active` (root not approved), `grace` (approved, due date in the future, shown in the „რიგში“ (queued) tab with days left), `archived` (due date reached).
- The archive page explains: „სტატუსი „დამტკიცებული“ იწყებს ათვლას. პროექტი არქივდება მაშინ, როცა მისი ყველა ქვე-თიკეთი დამტკიცებულია — და მთელი კვანძი გადადის ერთად, კავშირების დარღვევის გარეშე.“ (approval starts the count; a project is archived when all its sub-tickets are approved, and the whole node moves together) (utms-archive.jsx:336). In code this holds through roll-up; a root approved by hand is archived even if some children are not approved, because `arApprovedOn` checks only the root's status (utms-archive.jsx:41-45).
- Changing the policy is a button on the archive page with no role check and no persistence (in-memory object). Toasts: „პოლიტიკა: დამტკიცებული ჩანაწერი მყისიერად გადადის არქივში“ (approved records go to archive instantly) or „პოლიტიკა: არქივში გადასვლა დამტკიცებიდან &lt;n&gt; თვეში“ (archive n months after approval) (utms-archive.jsx:301-307).

Manual archiving: Administrator only, with a mandatory reason, „დაარქივების საფუძველი — აუცილებელი“ (archiving reason, required); it overrides the countdown (utms-actions.jsx:40-46, :82-86, :186-191; utms-archive.jsx:53-54). Manually archived nodes can be returned from the row menu („არქივიდან დაბრუნება“); automatically archived nodes only from the archive page: „ავტომატურად დაარქივებული კვანძი აღდგება არქივის გვერდიდან — საფუძვლის მითითებით.“ (an auto-archived node is restored from the archive page, with a reason) (utms-actions.jsx:84-85). The comment at utms-archive.jsx:6, „ხელით დაარქივება განზრახ არ არსებობს“ (manual archiving intentionally does not exist), is out of date.

Restore from the archive page (utms-archive.jsx:68-88, :233-250), reason required, „აღდგენის საფუძველი — აუცილებელი“:

- „მიმდინარე — მთელი კვანძი (&lt;n&gt; ჩანაწერი) ბრუნდება სამუშაოში, დამტკიცება უქმდება“ (in progress: the whole node returns to work, approval cancelled): every approved item → `in_progress`, approval dates cleared.
- „დამტკიცების მოლოდინში — მხოლოდ პროექტი უბრუნდება კურატორს, ქვე-თიკეთები ხელუხლებელია“ (awaiting approval: only the project returns to the curator, sub-tickets untouched).
- Both set `rollupOff = true` so the root does not auto-approve again. Toast: „&lt;uid&gt; აღდგა არქივიდან — &lt;n&gt; ჩანაწერი · &lt;status&gt;“.

„შაბლონად“ (as template) creates a new draft copy of the node titled „&lt;title&gt; — ახალი ციკლი“ (new cycle) with dates shifted to today, progress and spent reset, KPI current reset to base, comments, files and log cleared. Toast „&lt;uid&gt; შეიქმნა &lt;root&gt;-ის შაბლონიდან — სტატუსი „პროექტი““ (created from template, status project) (utms-archive.jsx:91-116, :192-197).

Read-only claim: the banner says „არქივირებული — მხოლოდ წასაკითხად“ (archived, read only) and the archive dialog says „მხოლოდ წასაკითხად — რედაქტირება იბლოკება“ (read only, editing is blocked) (utms-archive.jsx:162; utms-actions.jsx:182). The card does not enforce it: edit permission ignores archive state (utms-views.jsx:936-938). Archived records cannot be deleted: „არქივირებული ჩანაწერი არ იშლება — ჯერ საჭიროა არქივიდან აღდგენა.“ (an archived record cannot be deleted; restore it first) (utms-actions.jsx:87-88).

Archived and deleted records are excluded from all working views through `activeTasks()` (utms-archive.jsx:62).

## Soft delete

- Delete sets `deleted = {at, by, reason}` on the record and its direct children and logs „წაშლილია — საფუძველი: …“ (utms-actions.jsx:56-61). There is no hard delete.
- A reason is required unless the record is a draft: label „წაშლის საფუძველი — აუცილებელი“ / „— სურვილისამებრ“ (deletion reason, required / optional) (utms-actions.jsx:121-122, :227).
- Dialog copy: „ჩანაწერი ქრება ყველა სამუშაო ხედიდან“ (the record disappears from all working views), „სია, Kanban, Gantt, კალენდარი, დეშბორდი და ძებნა მას აღარ აჩვენებს.“ (list, Kanban, Gantt, calendar, dashboard and search no longer show it), type „Soft delete — ჩანაწერი რჩება ბაზაში (is_deleted)“, restore via „არქივი → ჩანართი „წაშლილი““ (archive, deleted tab) (utms-actions.jsx:213-223).
- Restore from the archive's „წაშლილი“ (deleted) tab or the card banner restores the record and its direct children: toast „&lt;uid&gt; აღდგა — &lt;n&gt; ჩანაწერი დაბრუნდა სამუშაო ხედებში“ (restored, n records back in working views) (utms-archive.jsx:284-287; utms-views.jsx:988-996).
- Who may delete and the owner-approval flow: see 02-product-and-roles.md.

## Validation messages and toasts

Messages related to the rules above, verbatim. Placeholders in angle brackets.

| Message | Gloss | Where | Source |
|---|---|---|---|
| „შემსრულებელი და კურატორი ერთი პირი ვერ იქნება.“ | Executor and curator cannot be the same person. | new-task modal | utms-views.jsx:1428 |
| „შექმნილია დრაფტი &lt;uid&gt; — იხ. „პროექტები““ | Draft created, see Projects. | after creating a task | utms-app.jsx:142 |
| „შექმნილია დრაფტი &lt;uid&gt; — ანგარიში: &lt;name&gt;“ | Draft created in another person's account. | creating while viewing shared work | utms-app.jsx:141 |
| „რედაქტირების რეჟიმი ჩართულია — დასრულებისას დააჭირე „შენახვა““ | Edit mode on; press Save when done. | start edit | utms-app.jsx:65 |
| „ცვლილებები შენახულია“ | Changes saved. | save edit | utms-app.jsx:71 |
| „ცვლილებები გაუქმდა — ველები დაბრუნდა საწყის მდგომარეობაში“ | Changes discarded, fields restored. | discard edit | utms-app.jsx:80 |
| „შენახვა ვერ მოხერხდა — &lt;code&gt;. ცვლილებები ჯერ არ დაკარგულა, სცადე ხელახლა.“ | Save failed; changes not lost yet, try again. | save in the "error" dataset | utms-app.jsx:68 |
| „ვადა შეიცვალა — საჭიროა Change Request“ | Deadline changed, a change request is needed. | deadline edit | utms-views.jsx:1059 |
| „ქვეამოცანა დაემატა — &lt;uid&gt;“ | Sub-task added. | sub-task form | utms-views.jsx:1129 |
| „KPI მაჩვენებელი დაემატა — შეავსე პარამეტრები“ | KPI added, fill in its parameters. | add KPI | utms-views.jsx:944 |
| „KPI წაშლილია“ | KPI deleted. | delete KPI | utms-views.jsx:1163 |
| „შენახულია პროექტად“ | Saved as project. | draft card | utms-views.jsx:1198 |
| „დაუსრულებელია — შეავსე &lt;N&gt; სავალდებულო ველი: &lt;fields&gt;“ | Incomplete, fill N required fields. | „დამტკიცებაზე“ on a project draft | utms-drafts.jsx:365 |
| „&lt;uid&gt; გაიგზავნა დამტკიცებაზე“ / „&lt;N&gt; დრაფტი გაიგზავნა დამტკიცებაზე“ | Sent for approval (status unchanged). | projects page | utms-drafts.jsx:260, :315 |
| „შეიყვანე სათაური“, „აირჩიე შემსრულებელი“, „მიუთითე ვადა“ | Enter a title; choose an executor; set a deadline. | ticketing form | utms-drafts.jsx:61-63 |
| „ვადა წარსულშია — აირჩიე დღევანდელი ან უფრო გვიანი თარიღი“ | Deadline in the past, choose today or later. | ticketing form | utms-drafts.jsx:64 |
| „&lt;uid&gt; გადაიქცა თიქეთად — შესრულების მოლოდინში“ | Became a ticket, awaiting execution. | ticketing | utms-drafts.jsx:123, :217 |
| „&lt;uid&gt; — დრაფტი წაიშალა“ (with undo) | Draft deleted. | drafts page | utms-drafts.jsx:149 |
| „&lt;uid&gt; წაიშალა პროექტებიდან — წაშლილებშია“ (with undo) | Deleted from projects, in trash. | projects page | utms-drafts.jsx:266 |
| „&lt;uid&gt; — წაშლის მოთხოვნა გაიგზავნა · დასტური: &lt;name&gt;. ჩანაწერი რჩება, სანამ არ დაადასტურებს“ | Delete request sent; record stays until confirmed. | delete in another account | utms-actions.jsx:140; utms-drafts.jsx:265 |
| „&lt;uid&gt; წაშლილია — &lt;n&gt; ჩანაწერი · აღდგენა არქივის „წაშლილი“ ჩანართიდან“ | Deleted, n records; restore from the archive's deleted tab. | delete dialog | utms-actions.jsx:141, :144 |
| „წაშლა დაშვებულია მხოლოდ „პროექტის“ სტატუსში, მისი ავტორისთვის — ან ადმინისტრატორის უფლებით.“ | Deletion only in project status by its author, or with administrator rights. | delete menu, disabled | utms-actions.jsx:94 |
| „მხოლოდ ნახვის რეჟიმი — ასლის შექმნა მიუწვდომელია.“ | View-only mode, duplicating unavailable. | duplicate menu, disabled | utms-actions.jsx:80 |
| „დაარქივება და არქივიდან დაბრუნება — მხოლოდ ადმინისტრატორის უფლებით.“ | Archiving and un-archiving require administrator rights. | archive menu, disabled | utms-actions.jsx:83 |
| „&lt;uid&gt; შეიქმნა ასლად — სტატუსი „პროექტი““ | Created as a copy, status project. | duplicate | utms-actions.jsx:128 |
| „&lt;root&gt; გადავიდა არქივში — &lt;n&gt; ჩანაწერი“ | Moved to archive, n records. | manual archive | utms-actions.jsx:132 |
| „&lt;root&gt; დაბრუნდა არქივიდან — &lt;n&gt; ჩანაწერი აქტიურია“ | Returned from archive, n records active. | manual un-archive | utms-actions.jsx:136 |
| „ვერ გადავიდა — &lt;reason&gt;“ | Could not move, reason. | Kanban drop refused | utms-views.jsx:679 |
| „ეს ID უკვე დაკავებულია.“ | This ID is already taken. | new space | utms-settings.jsx:292 |
| „ჯგუფი წაიშალა — &lt;name&gt; · მოიხსნა &lt;n&gt; ამოცანიდან“ | Group deleted, removed from n tasks. | groups | utms-groups.jsx:267 |
| „მინიმუმ ერთი წყარო უნდა დარჩეს — ან მოხსენი მენეჯერი“ | At least one source must remain, or remove the manager. | AI ticket rights | utms-groups.jsx:452 |

Status-change toasts are listed in 03-status-model.md; AI-ticket refusal messages and backup file errors in 02-product-and-roles.md.
