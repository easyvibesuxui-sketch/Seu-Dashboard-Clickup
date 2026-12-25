# Product and roles

All file references point to the prototype repository root. `file:line` citations describe the code as it is; where the code and the product brief (`utms.md`) or the code's own UI copy disagree, the section says so and states what the code does.

## Purpose of the product

UTMS (University Task Management System) is a prototype dashboard for SEU for planning and tracking academic and administrative work: tasks with sub-tasks, planned initiatives („პროექტები“, "projects") that wait for approval, and tickets created by an AI assistant from chats, voice messages and calls („AI თიქეთები“, "AI tickets"). The UI is Georgian only (README.md:3, utms-shared.jsx:478-492).

What the prototype contains, by sidebar item (utms-shared.jsx:409-432):

| Sidebar label | Gloss | Route / view |
|---|---|---|
| „AI ასისტენტი“ | AI assistant (Bond, scripted) | `ai` |
| „დეშბორდი“ | Dashboard | `dashboard` |
| „ამოცანები“ | Tasks (list, Kanban, Gantt) | `tasks` |
| „პროექტები“ | Projects (manual drafts) | `drafts` |
| „დრაფტები“ | Drafts (AI or quick drafts) | `draftbox` |
| „AI თიქეთები“ | AI tickets | `aitickets` |
| „კალენდარი“ | Calendar | `calendar` |
| „არქივი“ | Archive | `archive` |
| „ანალიტიკა“ | Analytics | `analytics` |
| space shortcuts (FAC.CS, FAC.BIZ, ADM, RES) | Work spaces | `tasks` filtered by space |
| „პარამეტრები“ | Settings | `settings` |

Technical facts a rebuild must not assume away:

- There is no backend and no login. The signed-in user is hard-coded as თამარ ქორელი (`u1`): `const ME = 'u1'` exported as `UTMS_ME` (utms-task-panels.jsx:4, :538), `SH_ME0 = 'u1'` (utms-share.jsx:8), `MS_ME = 'u1'` (utms-messenger-core.jsx:3), `AI_ME = 'u1'` (utms-ai.jsx:6).
- Task data lives in an in-memory array (`UTMS_TASKS`, utms-data.jsx:41). Task edits are not written to localStorage in general. The only task persistence is the overlay of the shared-access feature, which stores the latest copy of records that feature touched, and only in the „ნორმალური“ ("normal") dataset (utms-share.jsx:3, :10, :71-76, :133-140). Other localStorage keys hold UI state: theme, sidebar width, dataset mode, notification read state, dashboard and analytics layouts, org knowledge, voice settings (utms-app.jsx:5, :8; utms-dataset.jsx:3; utms-shared.jsx:464; utms-dashboard.jsx:2-4; utms-analytics.jsx:4; utms-orgknow.jsx:17; utms-voice.jsx:35, :45, :69).
- The AI assistant is a scripted persona called „ჯეიმს ბონდი“ (James Bond). No model is called (README.md:41, :47). `utms.md` mentions a DeepSeek assistant; the code has no DeepSeek integration.

## Who uses it

The sample organisation has six core users plus nine staff records loaded from the settings module (utms-data.jsx:4-11, utms-settings.jsx:521-539).

| ID | Name | Role | Department (`dept`) |
|---|---|---|---|
| u1 | თამარ ქორელი | Administrator | IT ადმინისტრაცია |
| u2 | გიორგი ჯანელიძე | Owner | კომპ. მეცნ. ფაკულტეტი |
| u3 | ნინო მათიაშვილი | Owner | კომპ. მეცნ. ფაკულტეტი |
| u4 | ლევან ბერიძე | Curator | კომპ. მეცნ. ფაკულტეტი |
| u5 | ანა ჭელიძე | Stakeholder | ხარისხის სამსახური |
| u6 | დავით კიკნაძე | Owner | კვლევითი ცენტრი |
| s1, s2 | ირაკლი გოგუაძე, მარიამ ხარაიშვილი | Stakeholder | IT ადმინისტრაცია |
| s3 | საბა ლომიძე | Stakeholder | კომპ. მეცნ. ფაკულტეტი |
| s4 | ქეთევან ნოზაძე | Stakeholder | ხარისხის სამსახური |
| s5, s6 | ლუკა ცინცაძე, ელენე მაჭავარიანი | Owner | კვლევითი ცენტრი |
| s7 | ნათია კვარაცხელია | Head | ბიზნესის ფაკულტეტი |
| s8 | ზურაბ ჩხეიძე | Owner | ბიზნესის ფაკულტეტი |
| s9 | თეონა ბაქრაძე | Author | ბიზნესის ფაკულტეტი |

The `mgr` field on these records forms the reporting tree used for "subordinates" scoping and the create-task owner list (utms-settings.jsx:523-538, utms-dashboard.jsx:74-77, utms-views.jsx:1276-1286).

## The six roles

`utms.md` lists five roles (administrator, author, owner, curator, stakeholder). The code has six: it adds Head („სამსახურის უფროსი / დეკანი“, head of service / dean) (utms-data.jsx:377-397).

Role order used in every role list: `ROLE_ORDER = ['Administrator','Head','Author','Owner','Curator','Stakeholder']` (utms-data.jsx:397). Unknown role keys fall back to Stakeholder (`permsOf`, utms-data.jsx:421).

Permission flags per role, `ROLE_PERMS` (utms-data.jsx:377-396):

| Key | Label (gloss) | Short | `scope` | `addSub` | `addKpi` | `remove` |
|---|---|---|---|---|---|---|
| Administrator | „ადმინისტრატორი“ (administrator) | „ადმინი“ | `all` | yes | yes | yes |
| Head | „სამსახურის უფროსი / დეკანი“ (head of service / dean) | „უფროსი“ | `false` | no | no | no |
| Author | „ავტორი“ (author) | „ავტორი“ | `draft` | yes | yes | yes |
| Owner | „ძირ. შემსრულებელი“ (main executor) | „Owner“ | `own` | no | yes | no |
| Curator | „კურატორი“ (curator) | „კურატორი“ | `false` | no | no | no |
| Stakeholder | „ჩართული მხარე“ (involved party) | „Read-only“ | `false` | no | no | no |

Role descriptions shown in the role switcher (`note`, utms-data.jsx:380-395):

| Role | Note (verbatim) | Gloss |
|---|---|---|
| Administrator | „რედაქტირება, ჩანაწერების დამატება და წაშლა ყველა ამოცანაზე.“ | Edit, add and delete records on every task. |
| Author | „სრული რედაქტირება მხოლოდ საკუთარ დრაფტებზე — დამტკიცებამდე.“ | Full editing of own drafts only, until approval. |
| Owner | „მონაცემთა შეყვანა და KPI ფიქსაცია საკუთარ ამოცანებზე. ქვეამოცანის შექმნა — არა.“ | Data entry and KPI recording on own tasks. No sub-task creation. |
| Head | „დაქვემდებარებულთა დრაფტებისა და ამოცანების ხილვა — რედაქტირების გარეშე.“ | Sees subordinates' drafts and tasks, without editing. |
| Curator | „ვერიფიკაცია, CR-ის განხილვა და დამტკიცება — პირდაპირი რედაქტირების გარეშე.“ | Verification, change-request review and approval, without direct editing. |
| Stakeholder | „გაცნობის რეჟიმი და კომენტარი — რედაქტირების უფლების გარეშე.“ | Read and comment, no edit rights. |

Role defaults for dashboards and new users, `ROLE_DEFAULTS` and `SCOPE_META` (utms-data.jsx:402-415):

| Role | Persona shown when the role is selected | Dashboard preset | Data scope | Scope label (gloss) |
|---|---|---|---|---|
| Administrator | u1 თამარ | `admin` | `system` | „მთელი სისტემა“ (whole system) |
| Head | s7 ნათია | `head` | `subordinates` | „დაქვემდებარებული ერთეული“ (subordinate unit) |
| Curator | u4 ლევან | `curator` | `curated` | „ჩემი კურაციის გუნდი“ (my curated team) |
| Author | u2 გიორგი | `myday` | `own` | „ჩემი სამუშაო“ (my work) |
| Owner | u6 დავით | `myday` | `own` | „ჩემი სამუშაო“ |
| Stakeholder | u5 ანა | `lean` | `own` | „ჩემი სამუშაო“ |

Dashboard scope filters (utms-dashboard.jsx:78-91): `system` shows everything; `curated` shows tasks where the persona is curator or involved; `subordinates` shows tasks where the persona is involved or a subordinate (via `mgr`, recursive) is owner or stakeholder; `own` shows tasks where the persona is owner, curator or stakeholder (`involves`, utms-data.jsx:334).

Label inconsistencies a rebuild should resolve: the settings user list labels Head as „უფროსი / დეკანი“ and Owner as „ძირ. შემსრულებელი“ (utms-settings.jsx:513-520); the helper `roleKa` maps Owner to „შემსრულებელი“ and has no entry for Head or Author, so it prints the English key for them (utms-data.jsx:483-484).

## How edit permission is computed

`canEditTask(role, userId, t)` (utms-data.jsx:422-429):

- `scope: 'all'` (Administrator): any task.
- `scope: 'own'` (Owner): only if `t.owner === userId`.
- `scope: 'draft'` (Author): only if `t.status === 'draft' && t.owner === userId`.
- `scope: false` (Head, Curator, Stakeholder): never.

Every caller passes `UTMS_ME`, which is always `u1` (utms-views.jsx:936, utms-ai.jsx:122-124, utms-orgknow.jsx:874). So with the role switcher set to Owner, the user can edit only tasks whose owner is თამარ (u1), not tasks of the Owner persona დავით.

When editing is refused, the locked banner shows `editDenyReason` (utms-data.jsx:431-437, utms-views.jsx:975-981):

- Owner: „რედაქტირება შეუძლია მხოლოდ ამოცანის შემსრულებელს.“ (Only the task's executor may edit.)
- Author: „ავტორი არედაქტირებს მხოლოდ საკუთარ დრაფტს — დამტკიცების შემდეგ ჩაკეტილია.“ (The author edits only their own draft; it is locked after approval.)
- Roles without scope: the role's `note`.

Roles with `scope: false` get a „მხოლოდ ნახვა“ (view only) pill instead of the „რედაქტირება“ (edit) button (utms-shared.jsx:301-310). Opening a card always starts in view mode; edit mode starts only on request and only if the role has a scope (utms-app.jsx:119-122).

## Permission matrix (what the code enforces)

"u1-owned" means `t.owner === 'u1'`, because the acting user is always u1. "No check" means the control is shown and works for every role.

| Action | Admin | Head | Author | Owner | Curator | Stakeholder | Source |
|---|---|---|---|---|---|---|---|
| Open edit mode on a card | yes | no | yes | yes | no | no | utms-shared.jsx:303, utms-app.jsx:120 |
| Save field edits (title, owner, curator, dates, budget, stakeholders, description, attachments) | all tasks | no | u1-owned drafts | u1-owned tasks | no | no | utms-views.jsx:936-938, utms-data.jsx:422-429 |
| Change status from the status pill / dropdown | all tasks | no | u1-owned drafts | u1-owned tasks | no | no | utms-views.jsx:1008, utms-task-panels.jsx:45-86 |
| Add sub-task (card, edit mode) | yes | no | yes (own draft) | no | no | no | utms-views.jsx:1095-1100 |
| Add KPI (card, edit mode) | yes | no | yes (own draft) | yes (u1-owned) | no | no | utms-views.jsx:1138-1141 |
| Delete a secondary KPI | yes | no | yes (own draft) | no | no | no | utms-views.jsx:1158-1165 |
| Delete a record (row / card menu) | any non-archived | no | own draft (`owner` or `draft.author` is u1) | no | no | no | utms-actions.jsx:74, :87-94 |
| Duplicate a record | yes | no | yes | yes | no | no | utms-actions.jsx:79-81 |
| Archive / un-archive manually | yes | no | no | no | no | no | utms-actions.jsx:82-86 |
| Create a task with the „ახალი ამოცანა“ (new task) modal | no check | no check | no check | no check | no check | no check | utms-shared.jsx:595, utms-views.jsx:1329-1342 |
| Create a task through the AI assistant | yes | no | yes | yes | no | no | utms-ai.jsx:120, :292 |
| Approve through the AI assistant | yes | no | no | no | yes | no | utms-ai.jsx:118-119, :468 |
| Other status changes through the AI assistant | as "save field edits" | | | | | | utms-ai.jsx:124, :468 |
| Curator approve / reject buttons on the card | no check | no check | no check | no check | no check | no check | utms-views.jsx:15-44, :1042 |
| „აქტივაცია“ (activate), „განხორციელების დაწყება“ (start), finish, cancel buttons | no check | no check | no check | no check | no check | no check | utms-views.jsx:47-125, :1029-1031 |
| „გათიქეთება“ (ticketing a draft) | no check | no check | no check | no check | no check | no check | utms-drafts.jsx:111-126, :228 |
| Kanban drag, executor moves | no check | no check | no check | no check | no check | no check | utms-views.jsx:645-657 |
| Kanban drag, curator moves | only if `t.curator === 'u1'`, any role | | | | | | utms-views.jsx:655 |
| Delete a draft from „პროექტები“ or „დრაფტები“ pages | no check | no check | no check | no check | no check | no check | utms-drafts.jsx:144-150, :261-270 |
| Comment on a task | yes | yes | yes | yes | yes | yes | utms-task-panels.jsx:442-450 |
| Edit / delete a comment | own comments only (author `u1`) | | | | | | utms-task-panels.jsx:470-477 |
| See analytics | yes | yes | yes | yes | yes | yes | utms-app.jsx:160-166 (no gate) |
| Open settings | yes | yes | yes | yes | yes | yes | utms-shared.jsx:432 (no gate) |
| Edit groups, AI ticket rights, AI knowledge, org knowledge, org structure, voice modes | yes | view only | view only | view only | view only | view only | utms-groups.jsx:241, :431; utms-voice.jsx:460, :490, :592; utms-orgknow.jsx:836 |
| Change a user's role, edit spaces, RBAC table, notification, security, IdP and audit-log settings | no check | no check | no check | no check | no check | no check | utms-settings.jsx:183-193, :803-806 |
| Edit a space from its task list | yes | no | no | no | no | no | utms-views.jsx:319-321 |
| Create a space from the sidebar | no check | no check | no check | no check | no check | no check | utms-shared.jsx:424-435 |
| Change archive policy, restore from archive, create from template | no check | no check | no check | no check | no check | no check | utms-archive.jsx:185-197, :301-307 |
| „წვდომა და ასისტენტი“ (access and assistant) settings | yes | yes | yes | yes | yes | yes | utms-share.jsx:4, utms-settings.jsx:163 |

The settings page subtitle says „სისტემის კონფიგურაცია — ხელმისაწვდომია მხოლოდ ადმინისტრატორისთვის“ (system configuration, available only to the administrator) (utms-settings.jsx:163), but only the panels listed above check the role.

## The RBAC table in settings is a display

Settings › „როლები & წვდომა“ (roles and access) shows an 8-column matrix (utms-settings.jsx:856-982). Cell values: 1 = full („სრული უფლება“), 2 = „Draft“, 3 = „via CR“, 0 = none (utms-settings.jsx:885-890).

| Role | Create | Read | Update | Delete | Comment | Approve | AI Cfg | Space |
|---|---|---|---|---|---|---|---|---|
| Administrator | full | full | full | full | full | full | full | full |
| Head | none | full | none | none | full | none | none | none |
| Author | full | full | Draft | Draft | full | none | none | none |
| Owner | none | full | via CR | none | full | none | none | none |
| Curator | none | full | none | none | full | full | none | none |
| Stakeholder | none | full | none | none | full | none | none | none |

The table is local component state. Edits are kept until the page is left and do not change `ROLE_PERMS` (utms-settings.jsx:873-883). The panel text says changes are written to the audit log („ცვლილება ფიქსირდება Audit Log-ში“, utms-settings.jsx:918); `save()` writes nothing.

Differences between this table and what the code enforces:

- Create: the table allows only Administrator and Author. The new-task modal has no role check; the AI assistant also allows Owner.
- Update for Owner: the table says „via CR“. `canEditTask` lets Owner edit own tasks directly (utms-data.jsx:426).
- Approve: the table allows Administrator and Curator. The card buttons have no check (utms-views.jsx:15-44); only the AI assistant enforces it.
- Rule text „Owner = Curator ბლოკი“ (owner equals curator is blocked) (utms-settings.jsx:975): enforced only in the create modal (utms-views.jsx:1314, :1426-1430), not when editing the curator on a card (utms-views.jsx:1038-1041).
- Rule text „Soft Delete“: „ფიზიკური წაშლა მხოლოდ Administrator-ს; დანარჩენი — is_deleted=true.“ (physical deletion only for Administrator; others set is_deleted) (utms-settings.jsx:977). Task records have no physical delete path in the code; every delete is a soft delete (utms-actions.jsx:56-61).

## AI ticket permissions

AI ticket rights are stored per person, not per role. Only the Administrator manages them (Settings › „მომხმარებლები“ › „AI თიქეთები“, utms-groups.jsx:430-548; data comment utms-data.jsx:439-443).

Sources (`AI_SOURCES`, utms-data.jsx:444-450):

| Key | Label | Gloss |
|---|---|---|
| `chat` | „ჩატი“ | chat |
| `voice` | „ვოისი“ | voice message |
| `call` | „ზარი“ | call |
| `detail` | „თიქეთის დეტალური“ | ticket detail page |
| `conv` | „ხმოვანი საუბარი“ | voice conversation with the assistant |

Target rule syntax (utms-data.jsx:442, :460-467): `u:<id>` one person, `g:<group id>` all members of a group, `d:<department name>` everyone whose `dept` equals the name, `*` everyone.

Rules in `aiRuleFor(creator, target)`:

1. A user whose role is Administrator may create for anyone from any source (`aiIsAdmin`, utms-data.jsx:457, :461, :469).
2. A user with no `AI_POLICY` entry may not create AI tickets at all (utms-data.jsx:458, :462).
3. A user with a policy entry may always target themselves (utms-data.jsx:463).
4. Otherwise the target must match one of the creator's `to` rules (utms-data.jsx:464-466).
5. The source must be in the creator's `src` list (`aiCanSrc`, utms-data.jsx:469).
6. In a group chat the right is needed for every member (`msAiTargets`, utms-messenger-core.jsx:127; UI copy utms-groups.jsx:463).

Seeded policy (`AI_POLICY`, utms-data.jsx:451-454), source × creator:

| Source | u1 თამარ (Administrator) | u4 ლევან (Curator) | u6 დავით (Owner) | everyone else |
|---|---|---|---|---|
| chat | yes | yes | no | no |
| voice | yes | yes | yes | no |
| call | yes | yes | no | no |
| detail | yes | yes | yes | no |
| conv | yes | yes | no | no |

Targets:

| Creator | Rules | People reached (excluding self) |
|---|---|---|
| u1 (Administrator) | `*` | everyone |
| u4 | `d:კომპ. მეცნ. ფაკულტეტი`, `u:u5` | u2, u3, s3 (department), u5 |
| u6 | `d:კვლევითი ცენტრი` | s5, s6 |
| anyone else | none | none |

Refusal messages (`aiDenyFor`, utms-messenger-core.jsx:130-136):

- „AI თიქეთის შექმნის უფლება არ გაქვს — ადმინისტრატორს მენეჯერად არ მოუნიშნიხარ.“ (You may not create AI tickets: the administrator has not marked you as a manager.)
- „<ჩატიდან / ვოისიდან / …> AI თიქეთის შექმნის უფლება არ გაქვს. წყაროებს ანიჭებს ადმინისტრატორი.“ (You may not create an AI ticket from this source. The administrator assigns sources.)
- „ამ ადრესატისთვის AI თიქეთის შექმნის უფლება არ გაქვს: &lt;names&gt;. უფლებას ანიჭებს ადმინისტრატორი.“ (You may not create an AI ticket for this addressee. The administrator grants the right.) Plural form starts „ამ ადრესატებისთვის“.

Which identity is checked depends on the entry point:

| Entry point | Identity checked | Effect with the role switcher | Source |
|---|---|---|---|
| Messenger (chat, voice message, call, @Bond commands) | always `MS_ME = 'u1'` (Administrator) | always allowed | utms-messenger-core.jsx:3, :137-139, :211, :219, :229 |
| Voice conversation | persona of the current role | Administrator u1 all; Curator u4 rules; Owner u6 has no `conv` source; Author u2, Head s7, Stakeholder u5 refused | utms-voice.jsx:23, :212, :269 |
| „ახალი AI თიქეთი ამ წყაროდან“ (new AI ticket from this source) on a ticket card | persona of the current role | same mapping, source `detail` | utms-messenger.jsx:754-793, :797 |
| Org-knowledge owner suggestions | creator of the draft | suggested owners outside the rules are marked not allowed | utms-orgknow.jsx:207 |

Administrator management screen behaviour (utms-groups.jsx:430-548):

- „მენეჯერის მონიშვნა“ (mark as manager) adds a policy entry with all five sources and no targets (line 448). With no targets the row reads „ადამიანი არ არის მიბმული — თიქეთს ვერავისთვის შექმნის“ (no people attached, cannot create for anyone) (line 403); rule 3 above still lets the manager target themselves.
- At least one source must stay on: toast „მინიმუმ ერთი წყარო უნდა დარჩეს — ან მოხსენი მენეჯერი“ (at least one source must remain, or remove the manager) (line 452).
- Administrators are listed with all sources and „ყველა თანამშრომელი“ (all staff) and cannot be removed (lines 510-513, 535).
- Non-administrators see „მხოლოდ ნახვა.“ (view only) and disabled controls (lines 465-470, 477, 519, 524).
- Changes mutate the in-memory `AI_POLICY` object; nothing is persisted. The footer says changes are written to the audit log (line 544). Only actions that raise a toast reach the system log (see 04-business-rules.md, audit section), so source and target edits are not logged.

## Shared access and the assistant

Settings › „წვდომა და ასისტენტი“ (access and assistant) is a personal setting for every user regardless of role (utms-share.jsx:4, utms-settings.jsx:163, panel utms-share.jsx:1016-1057). Tabs: „ხალხი და წვდომა“ (people and access), „წაშლის დასტური და წაშლილები“ (delete approval and trash), „ჟურნალი“ (log), „ბექაფი“ (backup) (utms-share.jsx:626-631).

A share link between two people has a kind (`assistant` or `custom`), a status (`pending`, `active`, `ended`), a per-person visibility flag `see[uid]` and a per-person edit flag `edit[uid]` (utms-share.jsx:241-242). Per person the user sets three switches (utms-share.jsx:675-677, :768-773):

| Switch | Gloss | Rule |
|---|---|---|
| „ხედავს ჩემს სამუშაოს“ | sees my work | set by me |
| „ვხედავ მის სამუშაოს“ | I see their work | turning it on sends a request; it becomes active only when the other person agrees (utms-share.jsx:274-284, :300-307) |
| „შეუძლია ჩემ ნაცვლად შექმნა/რედაქტირება“ | may create/edit on my behalf | requires "sees my work"; hint „წაშლა ყოველთვის ჩემს დასტურს საჭიროებს“ (deleting always needs my approval) |

Rules:

- Kind „ასისტენტი“ (assistant) presets all three switches on; „გაზიარება“ (sharing) presets only "sees my work" (utms-share.jsx:651).
- Access starts only after the invitee accepts: `shCanSee` and `shCanEdit` require `status === 'active'` (utms-share.jsx:159-169, :249-255). Copy: „წვდომა ჩაირთვება მხოლოდ მაშინ, როცა მოწვევას მიიღებს.“ (access turns on only when they accept) (line 680).
- Either side can end the link at any time (utms-share.jsx:264-272, :735).
- Edit right needs visibility: `shCanEdit` checks `see[owner] === 'on'` and `edit[owner]` (utms-share.jsx:165-169). Turning visibility off also clears the edit flag (line 285).
- The account of a record is `t.account || t.owner` (utms-share.jsx:156).
- „ვისი სამუშაო“ (whose work) switcher on the tasks, AI tickets, projects and drafts pages filters lists to one shared account (utms-share.jsx:530-544, :188; used at utms-views.jsx:262, utms-drafts.jsx:138, :251). Deep link `#/tasks/u2` opens it if the person shares with the user (utms-app.jsx:25-26).
- Creating while viewing someone's work with edit right stores the record in their account, sets `createdBy` to the actor, logs „შექმნა ასისტენტმა — ანგარიში: &lt;name&gt;“ (created by the assistant, account: name) and notifies the owner (utms-share.jsx:312-325). Lists show the badge „შექმნა: &lt;first name&gt;“ (created by) (utms-share.jsx:514-527).
- Editing a record in someone else's account logs „შეცვალა — ანგარიში: &lt;name&gt;“ and notifies the owner (utms-share.jsx:326-334; called from utms-app.jsx:69).
- Banner while viewing another account: „შეგიძლია მის ანგარიშში შექმნა და რედაქტირება. წაშლა მის დასტურს საჭიროებს.“ (you can create and edit in their account; deleting needs their approval) or „მხოლოდ ნახვა — ცვლილებას ვერ შეიტან.“ (view only, you cannot change anything) (utms-share.jsx:555).

„შესვლა როგორც“ ("act as") is a prototype control on the same panel (utms-share.jsx:1034-1041). It changes only the identity of this feature (`shMe`, utms-share.jsx:155): links, requests, backups and share notifications. The rest of the app keeps working as u1 (utms-task-panels.jsx:4). A bar shows „პროტოტიპი: შესული ხარ როგორც &lt;name&gt;. წვდომა, მოთხოვნები, ბექაფი და შეტყობინებები მისია.“ (prototype: you are signed in as name; access, requests, backup and notifications are theirs) with a „თამარზე დაბრუნება“ (back to Tamar) button (utms-share.jsx:612-623). „საწყისი მდგომარეობა“ (initial state) clears `utms.share.v1` and reloads (utms-share.jsx:87, :1041).

Seed data (normal dataset only): თამარ's assistant is გიორგი (active), თამარ's invitation to ნინო is pending, ლევან's invitation to თამარ is pending; გიორგი created ADM-2026-0071/0072/0073 in თამარ's account and 0073 has a pending delete request (utms-share.jsx:40-66, :90-116).

## Delete approval and trash

Who must approve: anyone other than the account owner who deletes a record in that account only creates a request, if the owner has „წაშლა მხოლოდ ჩემი დასტურით“ (delete only with my approval) on. The flag is on by default (`SH.protect[uid] !== false`) and the check applies to every role, Administrator included (utms-share.jsx:337-343, :308).

Which delete button is offered (`shDelRight`, utms-share.jsx:345-354, used by utms-actions.jsx:75, :89):

- A record with a pending request: disabled, „წაშლის მოთხოვნა უკვე გაგზავნილია — ელოდება ანგარიშის მფლობელის დასტურს (&lt;name&gt;).“ (request already sent, waiting for the account owner).
- Acting as u1: role rules decide (see the permission matrix).
- Acting as someone else: own account allowed; another account with edit right allowed as a request; otherwise „ამ ანგარიშში მხოლოდ ნახვის უფლება გაქვს — წაშლა მიუწვდომელია.“ (you only have view rights in this account; delete unavailable).

Flow (utms-share.jsx:355-405):

1. Request: sets `pendingDel = {by, at, reason}`, the record stays in all views with the mark „წაშლის მოლოდინში“ (awaiting deletion), the owner gets a notification with approve/reject buttons (lines 355-365, 521-522, 586-596).
2. Owner approves („დადასტურება“): the record is soft-deleted with reason „დადასტურებული წაშლა — &lt;reason&gt;“ (confirmed deletion), `deleted.approvedBy` is set, toast „&lt;uid&gt; — წაშლა დადასტურდა, 30 დღე აღდგენადია“ (deletion confirmed, restorable for 30 days) (lines 371-381, 577).
3. Owner rejects („უარყოფა“): request cleared, toast „&lt;uid&gt; — წაშლა უარყოფილია, ჩანაწერი რჩება“ (deletion rejected, record stays) (lines 382-390, 576).
4. Requester cancels („მოთხოვნის გაუქმება“): request cleared (lines 391-398, 579).
5. Without approval needed, the delete is an immediate soft delete (lines 366-369).

Delete dialog copy for another person's account (utms-actions.jsx:207-211): „ეს ჩანაწერი სხვის ანგარიშშია — &lt;name&gt;“ (this record is in someone else's account) and „ჩანაწერი არ წაიშლება: გამოჩნდება „წაშლის მოლოდინში“ და &lt;name&gt; მიიღებს შეტყობინებას. დადასტურების შემდეგ გადავა წაშლილებში, უარყოფის შემდეგ დაბრუნდება.“ (the record is not deleted: it shows as awaiting deletion and the owner is notified; after approval it moves to trash, after rejection it returns). The confirm button becomes „წაშლის მოთხოვნის გაგზავნა“ (send delete request) (utms-actions.jsx:236).

Trash: the approvals tab lists deleted root records of the user's account with „დარჩა N დღე“ (N days left) and a restore button (utms-share.jsx:838-848). `SH_TRASH_DAYS = 30` (line 9); days left are computed from the fixed prototype date `GANTT_TODAY` (lines 406-410). No code purges records after 30 days. Restoring calls `undeleteTask`, which also restores direct children (utms-actions.jsx:62-66).

## Backup

Backup is per user and covers only that user's account items: root records whose account is the user, plus their children (`shAccountItems`, utms-share.jsx:413-417). Access settings are not part of a backup (the snapshot holds only items, lines 428-431).

| Feature | Behaviour | Source |
|---|---|---|
| Kinds | `auto` „ავტომატური“, `manual` „ხელით“, `safety` „აღდგენამდე“ (before restore), `file` „ფაილიდან“ | utms-share.jsx:891 |
| Automatic daily backup | Simulated. Three backups at 03:00 are seeded for u1 and generated on first view for other users. The toggle only stores a flag; no scheduler exists. Copy: „ყოველ ღამე 03:00-ზე; ინახება ბოლო 14 ასლი.“ (every night at 03:00; the last 14 copies are kept) | utms-share.jsx:141-149, :432-438, :982-983 |
| Retention | last 14 backups per user | utms-share.jsx:439-443 |
| „ბექაფის შექმნა ახლა“ (back up now) | manual snapshot, logged | utms-share.jsx:444-450, :989 |
| JSON download | `{format:'utms-backup', version:1, user, kind, createdAt, counts, items}`, file `utms-backup-<uid>-<date>.json` | utms-share.jsx:451-464 |
| Restore from list or file | always via a preview dialog and confirmation | utms-share.jsx:892-954, :1005 |
| Before restoring | a `safety` snapshot of the current state is stored | utms-share.jsx:488-489 |
| Restore effect | items in the backup replace current versions; current root items not in the backup are soft-deleted with reason „აღდგენა ბექაფიდან — &lt;label&gt;“ | utms-share.jsx:490-500 |

File validation messages (utms-share.jsx:466-473): „ფაილი ვერ წაიკითხა — ეს არ არის JSON.“ (file unreadable, not JSON); „ეს არ არის UTMS-ის ბექაფის ფაილი (format: utms-backup).“ (not a UTMS backup file); „ფაილში ჩანაწერები დაზიანებულია — აღდგენა შეუძლებელია.“ (records damaged, restore impossible); „ეს ბექაფი სხვა მომხმარებლისაა (&lt;name&gt;). აღადგენ მხოლოდ საკუთარ ბექაფს.“ (this backup belongs to another user; you may restore only your own).

The preview lists what will return („დაბრუნდება“), change („შეიცვლება ბექაფის ვერსიით“) and go to trash („გადავა წაშლილებში (30 დღე აღდგენადია)“) and states „აღდგენა ეხება მხოლოდ შენს ანგარიშს.“ (restore affects only your account) (utms-share.jsx:941-945). Restore is disabled when nothing differs (line 949).

## Role switcher in the prototype

- The current role is React state in `App`, default `'Administrator'`, not persisted (utms-app.jsx:42). It is also exposed as `window.UTMS_ROLE` for the voice assistant (line 43).
- The switcher is the avatar button in the sidebar footer and top bar (`RoleSwitch`, utms-shared.jsx:320-369). It lists all roles in `ROLE_ORDER` with label and note under the heading „როლი — წვდომის დონე“ (role, access level); roles with a scope get a pencil icon, the others a "ban" icon (lines 351-362). The same menu holds the dataset switch (line 348).
- The AI assistant can also switch roles when asked about roles or access (utms-ai.jsx:156-160, :648; utms-ai-blocks.jsx:268-283).
- Toasts on switch (utms-app.jsx:89-93): „როლი: &lt;label&gt;“ (role: label), or for roles without scope „როლი: &lt;label&gt; — რედაქტირება მიუწვდომელია“ (editing unavailable); the latter also leaves edit mode.

What a role switch changes: `permsOf` checks, the dashboard persona and scope (utms-dashboard.jsx:78-91; the dashboard remounts per role, utms-app.jsx:169), the persona used by the voice conversation and the "new AI ticket from this source" control (utms-voice.jsx:23, utms-messenger.jsx:797), the Curator variant of the create modal, where the Curator persona u4 becomes curator and someone else the owner (utms-views.jsx:1289-1304), and the admin-only settings panels.

What it does not change: the acting user for edit checks, comments, logs and Kanban (always u1), the messenger identity (u1), the share identity (changed separately with „შესვლა როგორც“), and the avatar, which always shows თამარ ქორელი (utms-shared.jsx:326-336).
