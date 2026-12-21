# Status model

All `file:line` references point to the prototype repository root. The status set and labels come from `STATUS_META` (utms-data.jsx:31-39). Transitions are not defined in one place: each UI control changes `t.status` itself. This chapter lists every place that does.

## The seven statuses

| Key | Georgian label | Gloss | `en` label in code | `color` / `pill` class | Dot colour | Meaning as used in the code |
|---|---|---|---|---|---|---|
| `draft` | „პროექტი“ | project (planned, not yet in the flow) | Draft | `gray` | `#8A93A3` | Not in the operational flow. Hidden from the main task list, Kanban default columns, calendar and space counters (utms-views.jsx:231, :261, :784; utms-shared.jsx:393). |
| `pending` | „შესრულების მოლოდინში“ | awaiting execution | Pending Impl. | `sky` | `#0EA5E9` | Approved or ticketed, work not started. |
| `in_progress` | „მიმდინარე“ | in progress | In Progress | `indigo` | `#3B6FD4` | Work under way. |
| `pending_cr` | „ცვლილების მოლოდინში“ | awaiting change (change request open) | Pending CR | `amber` | `#F59E0B` | A change request waits for the curator. |
| `pending_review` | „დამტკიცების მოლოდინში“ | awaiting approval | Pending Approval | `violet` | `#119A8C` | Executor declared the work done; curator must approve. |
| `approved` | „დამტკიცებული“ | approved | Approved | `green` | `#10B981` | Done and accepted. Starts the archive countdown. |
| `suspended` | „შეჩერებული“ | suspended | Suspended | `rose` | `#F43F5E` | Stopped. The in-progress "cancel" action also lands here. |

Display variant: a draft that came from the AI assistant or a quick draft (`isQuickDraft`) is labelled „დრაფტი“ (draft), `en: 'AI draft'`, instead of „პროექტი“ (`statusOf`, utms-data.jsx:353; utms-drafts.jsx:22).

Colour classes: the class names `indigo` and `violet` are legacy names. In the current stylesheet `.pill.indigo` uses `--primary-soft` / `--primary-deep` (navy, `#E3E9F4` / `#0B2049`) and `.pill.violet` uses `--violet-soft` / `--violet-ink`, which are teal (`#DCF1EE` / `#0F5F58`) (utms.css:21-24, :43-45, :286-292). The project rules forbid violet and indigo colours (CLAUDE.md:2), so a rebuild should rename these tokens. The status pill uses the `pill` class for background and text and the `dot` hex for the dot, Kanban column accent, calendar events and Gantt bars (utms-task-panels.jsx:72-73, utms-views.jsx:687-692, :760, :819).

`utms.md` writes the first status as "Draft"; the UI label is „პროექტი“, with „დრაფტი“ only for AI or quick drafts.

## Where statuses can be chosen

- Status dropdown on a card (`StatusEditor`): every status except `draft` (utms-task-panels.jsx:47). A record cannot be moved back to draft by hand.
- Kanban columns: all statuses except `draft` by default; on the AI tickets page all seven (utms-views.jsx:231, :256).
- List grouping by status, status filter chips and the calendar legend exclude `draft` on the main pages (utms-views.jsx:280, :834).
- AI assistant: status words map to six statuses, not `draft` (utms-ai.jsx:102-109).

## Allowed transitions

There are two kinds of paths:

1. Guided paths: dedicated buttons on the card, Kanban drag rules, automatic roll-up, archive restore.
2. Free paths: the status dropdown on the card and the AI assistant can set any non-draft status from any status, subject only to the edit check (utms-task-panels.jsx:45-57; utms-ai.jsx:459-494).

Guided transitions:

| From | To | Trigger (UI label, gloss) | Who, as coded | Side effects | Source |
|---|---|---|---|---|---|
| (new) | `draft` | „შენახვა პროექტად“ (save as project) in the new-task modal | any role | `draft.author = owner` | utms-views.jsx:1329-1342, :1493 |
| (new) | `draft` | duplicate, template from archive | duplicate: roles with a scope; template: no check | plan copied, actuals reset | utms-actions.jsx:19-37; utms-archive.jsx:99-116 |
| (new) | `draft` or `pending` | AI ticket from messenger, voice, call or ticket detail; mode `draft` (default) or `ticket` | AI ticket rules (02-product-and-roles.md) | `aiSource` recorded | utms-messenger-core.jsx:140-159 |
| (new) | `pending` | sub-task „დამატება“ (add) in edit mode; AI "split into stages" | `addSub` roles | curator inherited from parent | utms-views.jsx:854-870; utms-ai.jsx:411-423 |
| `draft` | `pending` | „აქტივაცია“ (activation) button next to the owner | no role check | log „აქტივაცია — …“ | utms-views.jsx:47-63 |
| `draft` | `pending` | „გათიქეთება“ (ticketing) → „თიქეთად გადაქცევა“ (convert to ticket), AI and quick drafts only | no role check | title, owner, deadline required; `start` fixed; `t.draft` removed; `ticketed` set | utms-drafts.jsx:41-50, :111-126 |
| `pending` | `in_progress` | „განხორციელების დაწყება“ (start implementation) | no role check | `start` = today | utms-views.jsx:66-87 |
| `pending` | `in_progress` | Kanban drag | any role (executor move) | `start` = today | utms-views.jsx:646, :661 |
| `in_progress` | `pending_review` | „დასრულება“ (finish) icon, tooltip „დასრულება — გადადის დამტკიცების მოლოდინში“ | no role check | `end` = today, `reviewStage = 1` | utms-views.jsx:94-102, :115 |
| `in_progress` | `suspended` | „გაუქმება“ (cancel) icon, tooltip „გაუქმება — ამოცანა ჩერდება“ (cancel, the task stops) | no role check | log „ამოცანა გაუქმდა — …“ | utms-views.jsx:103-108, :121 |
| `in_progress` | `pending_cr`, `pending_review`, `suspended` | Kanban drag | any role (executor move) | `pending_review`: `end` = today, `reviewStage = 1` | utms-views.jsx:647, :662 |
| `suspended` | `in_progress` | Kanban drag | any role (executor move) | none | utms-views.jsx:648 |
| `pending_cr` | `in_progress` | curator „ვეთანხმები“ (I agree) **or** „არ ვეთანხმები“ (I disagree) | no role check | log is attributed to `t.curator` | utms-views.jsx:15-27 |
| `pending_review` | `approved` | curator „ვეთანხმები“ | no role check | `progress = 100`, `approvedAt` = today, roll-up | utms-views.jsx:19-24 |
| `pending_review` | `in_progress` | curator „არ ვეთანხმები“ | no role check | none | utms-views.jsx:21 |
| `pending_review` | `approved` or `in_progress` | Kanban drag | only if `t.curator === 'u1'` | approved: `progress = 100`, `approvedAt` | utms-views.jsx:649, :655, :663 |
| any (`in_progress` in the risk flow) | `pending_cr` | AI suggestion „CR-ის ინიცირება“ (start a CR) on the top risk | `canEditTask` | `end` + 14 days | utms-ai.jsx:226-239 |
| parent, any status | `approved` | automatic: all direct children approved | system | `progress = 100`, `autoApproved`, `approvedAt` = latest child date | utms-archive.jsx:25-37 |
| `approved` (whole bundle) | `in_progress` | archive „აღდგენა“ (restore), mode "work" | no role check, reason required | `approvedAt` cleared, `rollupOff = true` | utms-archive.jsx:71-81, :185-191 |
| `approved` (root only) | `pending_review` | archive restore, mode "review" | no role check, reason required | `reviewStage = 1`, children untouched | utms-archive.jsx:82-86 |

Kanban refusals (utms-views.jsx:651-657, :679): moving out of `approved` shows „ვერ გადავიდა — დამტკიცებული — მხოლოდ წასაკითხი“ (could not move: approved, read only); out of `pending_cr` „ვერ გადავიდა — CR-ს კურატორი წყვეტს ღილაკით“ (the curator decides a CR with the button); any other missing rule „ვერ გადავიდა — ეს გადასვლა არ არსებობს“ (this transition does not exist); a curator move by a non-curator „ვერ გადავიდა — მხოლოდ კურატორი — &lt;name&gt;“ (curator only). Cards in `approved`, `pending_cr` and `draft` are not draggable (utms-views.jsx:702-703). A successful drop shows „&lt;uid&gt; → &lt;label&gt;“ with a „დაბრუნება“ (undo) button that restores status, dates, progress, `reviewStage` and `approvedAt` (utms-views.jsx:659, :680-681).

Free transitions:

| Mechanism | Allowed targets | Who | Side effects | Source |
|---|---|---|---|---|
| Status pill / „სტატუსი:“ dropdown on the card | any non-draft status, from any status including `draft` | `canEditTask` (Administrator all; Author own drafts; Owner own tasks, with u1 as the acting user) and not deleted | to `approved`: `progress = 100`, `approvedAt`; to anything else: `approvedAt = null`; roll-up runs | utms-task-panels.jsx:45-57; utms-views.jsx:1008 |
| AI assistant command (e.g. „დაამტკიცე“, „შეაჩერე“, „დაიწყე“) | approved, suspended, pending_review, in_progress, pending_cr, pending | approved: Administrator or Curator; others: `canEditTask` | same as above; `pending_review` sets `reviewStage = 1` | utms-ai.jsx:102-125, :459-494 |

```mermaid
stateDiagram-v2
    [*] --> draft: new task modal, duplicate, template, AI draft
    [*] --> pending: sub-task, AI split, AI ticket in ticket mode
    draft --> pending: activation button or ticketing
    pending --> in_progress: start implementation (button or Kanban)
    in_progress --> pending_review: finish (button or Kanban)
    in_progress --> suspended: cancel (button or Kanban)
    in_progress --> pending_cr: Kanban or AI risk suggestion
    suspended --> in_progress: Kanban
    pending_cr --> in_progress: curator agrees or disagrees
    pending_review --> approved: curator agrees (button or Kanban)
    pending_review --> in_progress: curator disagrees (button or Kanban)
    approved --> in_progress: archive restore, work mode
    approved --> pending_review: archive restore, review mode
    note right of approved
        Parent auto-approves when all direct children are approved.
        Status dropdown and AI assistant can also jump between any non-draft statuses.
    end note
```

## Who may trigger each transition

What the role notes and the RBAC table say (utms-data.jsx:385-392, utms-settings.jsx:857-870): the executor (Owner) works the task and requests changes; the curator verifies, decides change requests and approves.

What the code checks:

| Mechanism | Check | Source |
|---|---|---|
| Card buttons: activation, start, finish, cancel, curator agree/disagree | none; shown to every role whenever the status matches | utms-views.jsx:15-125, :1029-1031, :1042 |
| Ticketing a draft | none | utms-drafts.jsx:111-126, :228 |
| Status dropdown | `canEditTask(role, 'u1', t)` | utms-views.jsx:936, :1008 |
| Kanban executor moves | none | utms-views.jsx:651-657 |
| Kanban curator moves | `t.curator === UTMS_ME` (u1), whatever the selected role | utms-views.jsx:655 |
| AI assistant | approve: role is Administrator or Curator; other statuses: `canEditTask` | utms-ai.jsx:116-125 |
| Roll-up | automatic, skipped when the root has `rollupOff` | utms-archive.jsx:26-37 |
| Archive restore | none; non-empty reason required | utms-archive.jsx:185-191, :248 |

A rebuild has to decide the real rule. The code's intent, from labels and comments, is: executor activates, starts, finishes, cancels and raises CRs; curator decides CRs and approvals (utms-views.jsx:14, :46, :65, :89).

## Side effects and dates

- Approval: `progress = 100`, `approvedAt` = the prototype date, `rollupOff = false`, then `rollupApprovals()` (utms-views.jsx:22-24; utms-task-panels.jsx:52, :55). `approvedAt` drives archiving (see 04-business-rules.md).
- Leaving `approved` through the dropdown or AI clears `approvedAt` (utms-task-panels.jsx:53; utms-ai.jsx:486). Kanban never leaves `approved`.
- "Today" differs by path. Start, finish and Kanban use the real browser clock (`new Date()`, utms-views.jsx:70-71, :93, :660). `approvedAt`, archive dates and deadline counters use the fixed prototype date `GANTT_TODAY = 2026-01-14` (utms-data.jsx:368; utms-archive.jsx:16; utms-views.jsx:530).
- Every transition writes the task activity log, e.g. „სტატუსი: &lt;old&gt; → &lt;new&gt;“ (utms-task-panels.jsx:54), „დასრულების დეკლარაცია — …“ (declaration of completion, utms-views.jsx:99), „<დაეთანხმა | არ დაეთანხმა> — &lt;subject&gt; · &lt;old&gt; → &lt;new&gt;“ (agreed / disagreed, utms-views.jsx:23), Kanban entries end with „· ბორდიდან“ (from the board, utms-views.jsx:666).
- Toasts: „სტატუსი განახლდა — &lt;label&gt;“ (status updated), „ამოცანა აქტივირდა — შესრულების მოლოდინში“ (task activated), „განხორციელება დაიწყო — დაწყების თარიღი: &lt;date&gt;“ (implementation started, start date), „ამოცანა დასრულებულად გამოცხადდა — დამტკიცების მოლოდინში“ (task declared finished), „ამოცანა გაუქმდა — შეჩერებული“ (task cancelled, suspended), „✓ დამტკიცდა — &lt;subject&gt;“ / „✕ უარყოფილია — &lt;subject&gt;“ (approved / rejected), where subject is „ცვლილების მოთხოვნა“ (change request) or „შესრულების დამტკიცება“ (approval of completion) (utms-task-panels.jsx:56; utms-views.jsx:18, :26, :54, :78, :101, :107).

Change request handling: there is no CR form or CR record. `pending_cr` is entered through Kanban, the dropdown or the AI risk suggestion, and the curator's decision on a CR always returns the task to `in_progress`, whether the curator agrees or not (utms-views.jsx:21). Editing the deadline in edit mode shows the toast „ვადა შეიცვალა — საჭიროა Change Request“ (deadline changed, a change request is needed) but does not change the status (utms-views.jsx:1056-1060).

## Cross-space two-stage approval

A sub-task whose space differs from its parent's space is "Cross-Space" (`isCrossSpace`, utms-data.jsx:348-352). Its card shows the chip „Cross-Space“ with the tooltip „ეს დავალება სრულდება სხვა სტრუქტურული ერთეულის ფარგლებში. საბოლოო დამტკიცება ხდება მთავარი ამოცანის კურატორის მიერ.“ (this task is done within another unit; final approval is by the main task's curator) (utms-views.jsx:6-12) and a panel „ორეტაპიანი დამტკიცება · Cross-Space“ (two-stage approval) (utms-views.jsx:127-178):

- Step 0, „დასრულების დეკლარაცია“ (declaration of completion): the sub-task owner.
- Step 1, „ეტაპი 1 — რევიზია“ (stage 1, review): the parent task's owner.
- Step 2, „ეტაპი 2 — დამტკიცება“ (stage 2, approval): the sub-task's curator, labelled as the main task's curator.
- The executor's line manager (`lineManager`) is shown as „Read-only“ / „Informed“ with „შეზღუდვა: განმახორციელებლის უშუალო ხელმძღვანელს არ აქვს ვეტოს, დაბლოკვის ან სტატუსის შეცვლის უფლება (Consulted / Informed).“ (restriction: the executor's direct manager has no veto, blocking or status-change right).

This panel is display only. `reviewStage` is only ever set to 1 (utms-views.jsx:98, :662; utms-ai.jsx:487; utms-archive.jsx:84); nothing moves it to stage 2, and the curator's single „ვეთანხმები“ goes straight to `approved`. The data comment says the parent's curator is inherited and the line manager is appended to stakeholders (utms-data.jsx:348-350); the code does neither automatically: `SubTaskAdd` copies the parent's curator at creation (utms-views.jsx:860), and `lineManager` exists only in seed data (utms-data.jsx:65, :69, :73).

## Draft versus ticket

The `draft` status covers two different things (comments at utms-drafts.jsx:19-21):

| Kind | Test | Where it lives | Gloss of the code comment |
|---|---|---|---|
| Project draft | `status === 'draft'`, not deleted, no `aiSource`, no `quick` (`isProjectDraft`, utms-drafts.jsx:23) | „პროექტები“ (projects) page | „პროექტი — ხელით დაგეგმილი დიდი ინიციატივა, რომელიც დამტკიცებაზე იგზავნება.“ (a large manually planned initiative that is sent for approval) |
| Quick / AI draft | `status === 'draft'`, not deleted, has `aiSource` or `quick` (`isQuickDraft`, utms-drafts.jsx:22) | „დრაფტები“ (drafts) page, also on „AI თიქეთები“ | „დრაფტი — AI-ით (ჩატი, ვოისი, ზარი, თიქეთის დეტალური) ან სწრაფად შექმნილი ჩანაწერი, რომელიც თიქეთად ჯერ არ ქცეულა.“ (a record created by AI or quickly that has not become a ticket yet) |

Project drafts:

- Readiness is measured over six fields: „დასახელება“ (title), „სივრცე“ (space), „Owner / Curator“, „ვადები“ (dates), „ბიუჯეტი“ (budget > 0), „KPI სამიზნე“ (KPI target > 0) (utms-drafts.jsx:4-16).
- „დამტკიცებაზე“ (to approval) is enabled only at 100 %. Otherwise the toast is „დაუსრულებელია — შეავსე &lt;N&gt; სავალდებულო ველი: &lt;fields&gt;“ (incomplete, fill N required fields) (utms-drafts.jsx:362-366).
- Sending only adds the uid to a local `sent` list. The status stays `draft`, yet the card says „გაგზავნილია — შესრულების მოლოდინში“ (sent, awaiting execution) and the toast „&lt;uid&gt; გაიგზავნა დამტკიცებაზე“ (sent for approval) (utms-drafts.jsx:259-260, :315, :357-358). The record stays a draft after leaving the page.
- The card-level „აქტივაცია“ button does move a draft to `pending` (utms-views.jsx:47-63).
- The new-task modal says „შენახვის შემდეგ ამოცანა გადადის „პროექტებში“ — ხილულია მხოლოდ შენთვის და არ აისახება ანგარიშგებაში დამტკიცებამდე.“ (after saving, the task goes to Projects, visible only to you and not in reporting until approval) (utms-views.jsx:1486-1488). Visibility is not restricted: the „გუნდი“ (team) tab of the projects page lists everyone's drafts (utms-drafts.jsx:250-252).

Ticketing, „გათიქეთება“ ("ticketing": turning a draft into a ticket). The code spells the word with თ, „გათიქეთება“, and uses „თიქეთი“ for ticket throughout (utms-drafts.jsx:120, :228; utms-shared.jsx:482).

- Offered on quick/AI drafts only: as a banner on the card, „დრაფტი — ჯერ არ არის ოპერაციულ ნაკადში“ (draft, not yet in the operational flow) with „შეამოწმე სათაური, შემსრულებელი და ვადა, შემდეგ გადააქციე თიქეთად.“ (check title, executor and deadline, then convert to a ticket), and on each card of the „დრაფტები“ page (utms-drafts.jsx:111-126, :228).
- Required fields `TICKET_REQ`: „სათაური“ (title), „შემსრულებელი“ (executor), „ვადა“ (deadline) (utms-drafts.jsx:36-40). Missing ones show as chips „აკლია: &lt;field&gt;“ (missing) on the drafts page (utms-drafts.jsx:226).
- Form validation on blur and submit (utms-drafts.jsx:60-65, :68-74): „შეიყვანე სათაური“ (enter a title), „აირჩიე შემსრულებელი“ (choose an executor), „მიუთითე ვადა“ (set a deadline), „ვადა წარსულშია — აირჩიე დღევანდელი ან უფრო გვიანი თარიღი“ (deadline is in the past, choose today or later). The date input has `min` = today (line 97). Errors clear while typing; focus moves to the first invalid field.
- Note under the form: „თიქეთი გადავა „შესრულების მოლოდინში“ და გამოჩნდება ამოცანების სიაში.“ (the ticket moves to awaiting execution and appears in the task list) (utms-drafts.jsx:101).
- `draftToTicket` (utms-drafts.jsx:41-50): applies the form values; if `start` is empty or later than `end`, sets `start` to today, or to `end` if today is later; sets `status = 'pending'`; stores `ticketed = {at, by, from: 'draft', updated}`; deletes `t.draft`; logs „დრაფტი გადაიქცა თიქეთად — შესრულების მოლოდინში“ (the draft became a ticket); feeds the shared AI knowledge base (`kbLearnFromTicket`).
- Toast: „&lt;uid&gt; გადაიქცა თიქეთად — შესრულების მოლოდინში“ (uid became a ticket, awaiting execution) (utms-drafts.jsx:123, :217).

The „აქტივაცია“ button is also rendered on AI drafts (it checks only `status === 'draft'`, utms-views.jsx:48), so an AI draft can reach `pending` without the ticketing validation, including without a deadline.

AI tickets can skip the draft stage: the messenger's ticket mode creates them directly as `pending` (utms-messenger-core.jsx:140-146). The AI tickets page lists all records with `aiSource`, drafts included (utms-views.jsx:260-261).

## AI tickets with no deadline

The messenger defaults an AI ticket's deadline to today + 7 days when none is extracted (utms-messenger-core.jsx:144). One seeded AI draft has `end = null` and `start = null` (utms-messenger-core.jsx:329-332). Records without a deadline are handled as follows:

| Place | Behaviour | Source |
|---|---|---|
| Deadline helpers | `dueDays(null)` returns `null`; `dueRel` returns „ვადა არ არის“ (no deadline); `dueClass` returns ` none` | utms-views.jsx:529-532 |
| List date column | shows „—“ | utms-views.jsx:580-583 |
| Gantt | no bar, text „ვადა არ არის“ | utms-views.jsx:758-763 |
| Calendar | record skipped | utms-views.jsx:785 |
| Week and overdue tests | require `t.end`, so the record is never pending-this-week, current or overdue | utms-views.jsx:194-199 |
| „დრაფტები“ card | „ვადა“: „არ არის“ (none) and chip „აკლია: ვადა“ | utms-drafts.jsx:208, :226 |
| Ticketing | blocked until a deadline is set („მიუთითე ვადა“) | utms-drafts.jsx:39, :63 |
| Org-knowledge suggestion | „ვადა არ არის მითითებული. გთავაზობ &lt;date&gt; — …“ (no deadline set, I suggest date), proposing a date within the linked action-plan item | utms-orgknow.jsx:219, :905 |

The code comment explains the earlier bug: `new Date(null)` is 1970, which made such tickets look thousands of days overdue (utms-views.jsx:529).
