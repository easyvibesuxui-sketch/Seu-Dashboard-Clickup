# Data model

This chapter describes every data entity the SEU UTMS prototype uses, as it exists in the code today, and what each becomes on a real server. It is written for the backend and frontend developers rebuilding the product.

How the prototype stores data: there is no backend. All records are JavaScript objects created at page load from mock arrays (`USERS`, `SPACES`, `TASKS` … in `utms-data.jsx`) and mutated in memory. Some features save a copy to `localStorage` (see [localStorage keys](#localstorage-keys)); everything else is lost on reload. Many timestamps are display strings in Georgian (for example `'დღეს · 12:30'`, "today · 12:30") instead of ISO dates. The real system should store ISO-8601 UTC timestamps and format them in the client.

How to read the tables:

- **required**: `yes` means the field is present on every instance in the prototype. `no` means optional or conditional. `proposed` means the prototype does not have this field; it is a recommendation (for example `createdAt`). `derived` means the value is computed, not stored.
- **enum / notes**: Georgian UI labels are quoted verbatim with an English gloss, e.g. `pending_cr` 'ცვლილების მოლოდინში' (pending change request).
- **sample value** is taken from the mock data (JS object notation, shortened with `…`).
- Every entity lists its `file:line` sources in the prototype repository.

The same model is available as machine-readable JSON in `docs/handoff/data/data-model.json`.

## Entity index

| group | entity | main source | status |
|---|---|---|---|
| Identity & organization | [User](#user) | `utms-data.jsx:4-11 (USERS)` |  |
| Identity & organization | [UserPreferences](#userpreferences) | `utms-data.jsx:401 (USER_STD_PREFS)` |  |
| Identity & organization | [Role](#role) | `utms-data.jsx:377-397 (ROLE_PERMS, ROLE_ORDER)` |  |
| Identity & organization | [Organization](#organization) | `utms-shared.jsx:230-234 (UTMS_ORGS)` |  |
| Identity & organization | [Space](#space) | `utms-data.jsx:13-18 (SPACES)` |  |
| Identity & organization | [OrgUnit](#orgunit) | `utms-voice.jsx:69-82 (OST_SEED, key utms.org.v1)` |  |
| Identity & organization | [Group](#group) | `utms-data.jsx:20-29 (GROUPS)` |  |
| Work items | [Task](#task) | `utms-data.jsx:41-322 (TASKS seed, 29 items)` |  |
| Work items | [Kpi](#kpi) | `utms-data.jsx:55 (task.kpi)` |  |
| Work items | [Budget](#budget) | `utms-data.jsx:54 (task.budget/spent)` | proposed (not in code) |
| Work items | [DraftMeta](#draftmeta) | `utms-data.jsx:176-209 (seed)` |  |
| Work items | [Comment](#comment) | `utms-task-panels.jsx:19-22 (seed)` |  |
| Work items | [Attachment](#attachment) | `utms-task-panels.jsx:23-30 (seed)` |  |
| Work items | [ActivityLogEntry](#activitylogentry) | `utms-task-panels.jsx:31-36 (seed)` |  |
| Work items | [ChangeRequest](#changerequest) | `utms-data.jsx:35 (status pending_cr)` | proposed (not in code) |
| AI | [AiSource](#aisource) | `utms-messenger-core.jsx:152 (msCreateTask)` |  |
| AI | [AiTicketPolicy](#aiticketpolicy) | `utms-data.jsx:439-481 (AI_POLICY + rule helpers)` |  |
| AI | [AgentSession](#agentsession) | `utms-messenger-x.jsx:57-74 (mxJbTitle, mxJbStash, restore, delete)` |  |
| AI | [AssistantChat](#assistantchat) | `utms-ai.jsx:543-549 (AI_HIST)` |  |
| AI | [KnowledgeEntry](#knowledgeentry) | `utms-voice.jsx:44-65 (KB_SEED, kbAdd/Update/Remove/Reset, kbLearnFromTicket)` |  |
| Lifecycle | [ArchivePolicy](#archivepolicy) | `utms-archive.jsx:7-13 (ARCHIVE_POLICY, AR_OPTIONS)` |  |
| Lifecycle | [DeleteRequest](#deleterequest) | `utms-share.jsx:113 (seed)` |  |
| Lifecycle | [TrashItem](#trashitem) | `utms-actions.jsx:56-66 (softDeleteTask / undeleteTask)` |  |
| Lifecycle | [Backup](#backup) | `utms-share.jsx:141-149 (seed auto backups)` |  |
| Sharing & assistant | [ShareLink](#sharelink) | `utms-share.jsx:37-50 (seed L1-L3)` |  |
| Sharing & assistant | [ShareActivity](#shareactivity) | `utms-share.jsx:51-58 (seed)` |  |
| Notifications & messaging | [Notification](#notification) | `utms-shared.jsx:442-462 (NOTIFS, NOTIF_KINDS)` |  |
| Notifications & messaging | [NotificationReadState](#notificationreadstate) | `utms-shared.jsx:463-477 (NREAD_KEY, useNotifRead)` |  |
| Notifications & messaging | [Conversation](#conversation) | `utms-messenger-core.jsx:20 (MS store)` |  |
| Notifications & messaging | [Message](#message) | `utms-messenger-core.jsx:27-35 (msPush)` |  |
| Org knowledge | [UnitDuty](#unitduty) | `utms-orgknow.jsx:18-45 (OKN_SEED_UNITS)` |  |
| Org knowledge | [PersonDuty](#personduty) | `utms-orgknow.jsx:46-62 (OKN_SEED_PEOPLE)` |  |
| Org knowledge | [StrategyPlan](#strategyplan) | `utms-orgknow.jsx:63-87 (OKN_SEED_STRAT)` |  |
| Org knowledge | [OrgKnowledgeVersion](#orgknowledgeversion) | `utms-orgknow.jsx:104-121 (store, seed versions)` |  |
| Audit | [AuditLogEntry](#auditlogentry) | `utms-audit.jsx:4-17 (AL_CATS, AL_SEV, AL_SYS)` |  |
| Audit | [AuditPolicy](#auditpolicy) | `utms-audit.jsx:165 (pol state)` |  |
| Dashboards & analytics | [DashboardLayout](#dashboardlayout) | `utms-dashboard.jsx:93-98 (dbDefault)` |  |
| Dashboards & analytics | [SavedView](#savedview) | `utms-dashboard.jsx:103-112 (DB_SEED_VIEWS, dbNormScope)` |  |
| Dashboards & analytics | [RoleDefault](#roledefault) | `utms-dashboard.jsx:117-123 (dbLoadRoleDefaults)` |  |
| Dashboards & analytics | [SeenShares](#seenshares) | `utms-dashboard.jsx:114-116,182` |  |
| Dashboards & analytics | [SemesterSnapshot](#semestersnapshot) | `utms-analytics.jsx:471-475 (AN_SNAPS static)` |  |
| Settings | [VoiceModeSettings](#voicemodesettings) | `utms-voice.jsx:26-42 (VC_MODES, vcModes, vcSetModes)` |  |
| Settings | [AiGatewaySettings](#aigatewaysettings) | `utms-settings.jsx:430-505 (AIGatewayPanel)` |  |
| Settings | [Session](#session) | `utms-settings.jsx:39-43 (MePanel sessions)` |  |
| Settings | [DatasetMode](#datasetmode) | `utms-dataset.jsx:3-28 (DS_MODES, DS_ERRORS, setDataset)` |  |

## Entity relationship diagram

Main entities only. Embedded objects that the prototype keeps inside a task (`kpi`, `comments`, `files`, `log`, `draft`, `aiSource`, `pendingDel`, `deleted`) are drawn as separate tables, because that is how they should be stored on a server.

```mermaid
erDiagram
    ROLE ||--o{ USER : "assigned"
    USER ||--o| USER : "mgr (manager)"
    USER }o--o{ GROUP : "member of"
    SPACE ||--o{ TASK : "contains"
    SPACE ||--o{ ORG_UNIT : "root unit maps to"
    ORG_UNIT ||--o{ ORG_UNIT : "parent"
    USER ||--o{ ORG_UNIT : "heads"
    ORG_UNIT ||--o{ UNIT_DUTY : "has functions"
    USER ||--o| PERSON_DUTY : "has duties"
    USER ||--o{ TASK : "owner / curator / account"
    TASK }o--o{ USER : "stakeholder"
    TASK }o--o{ GROUP : "stakeholder"
    TASK ||--o{ TASK : "parent (sub-tasks)"
    TASK ||--|{ KPI : "kpis"
    TASK ||--o{ COMMENT : "comments"
    TASK ||--o{ ATTACHMENT : "files"
    ATTACHMENT ||--o{ ATTACHMENT_VERSION : "history"
    TASK ||--o{ ACTIVITY_LOG_ENTRY : "log"
    TASK ||--o| DRAFT_META : "draft"
    TASK ||--o| AI_SOURCE : "aiSource"
    TASK ||--o| DELETE_REQUEST : "pendingDel"
    TASK ||--o{ CHANGE_REQUEST : "proposed"
    STRATEGY_GOAL ||--|{ STRATEGY_OBJECTIVE : "objectives"
    STRATEGY_OBJECTIVE ||--|{ STRATEGY_ACTION : "actions"
    STRATEGY_ACTION ||--o{ TASK : "okLink"
    ORG_UNIT ||--o{ STRATEGY_ACTION : "responsible unit"
    CONVERSATION ||--o{ MESSAGE : "msgs"
    USER }o--o{ CONVERSATION : "member"
    CONVERSATION ||--o{ AI_SOURCE : "thread"
    MESSAGE }o--o| TASK : "task card"
    USER ||--o{ NOTIFICATION : "recipient"
    NOTIFICATION }o--o| TASK : "about"
    USER ||--o{ KNOWLEDGE_ENTRY : "about (who)"
    USER ||--o{ SHARE_LINK : "a / b"
    USER ||--o{ BACKUP : "owns"
    USER ||--o| AI_TICKET_POLICY : "may create AI tickets"
    USER ||--o{ AUDIT_LOG_ENTRY : "actor"
    USER ||--o{ SAVED_VIEW : "owner"
    SAVED_VIEW }o--o{ USER : "sharedWith"
    USER ||--o{ DASHBOARD_LAYOUT : "per role"

    USER {
        string id PK
        string name
        string role FK
        string email
        string dept
        string mgr FK
    }
    SPACE {
        string id PK
        string name
        string color
        string curator FK
    }
    TASK {
        string uid PK
        string title
        string space FK
        string status
        string priority
        string owner FK
        string curator FK
        string parent FK
        date start
        date end
        number budget
        number spent
        int progress
        string account FK
        string okLink FK
    }
    KPI {
        string id PK
        string label
        number base
        number target
        number current
    }
    ORG_UNIT {
        string id PK
        string name
        string kind
        string head FK
        string parent FK
        string space FK
    }
    STRATEGY_ACTION {
        string code PK
        string name
        string unit FK
        string due
        string status
    }
    CONVERSATION {
        string id PK
        string kind
        string title
    }
    MESSAGE {
        string id PK
        string from FK
        string text
    }
    AUDIT_LOG_ENTRY {
        string id PK
        int ts
        string cat
        string sev
        string actor FK
        string hash
    }
```

## Task kinds and status lifecycle

One `Task` record covers every kind of work item:

| kind (UI name) | how it is recognised in code | source |
|---|---|---|
| Project 'პროექტი' (hand-planned draft) | `status = 'draft'`, no `aiSource`, no `quick` | utms-drafts.jsx:19-23 |
| Draft 'დრაფტი' (quick / AI draft) | `status = 'draft'` and (`aiSource` or `quick`); status label becomes 'დრაფტი' / 'AI draft' | utms-drafts.jsx:22, utms-data.jsx:353 |
| AI ticket 'AI თიქეთი' | `aiSource` present (the AI tickets page lists every root item with `aiSource`, drafts included) | utms-views.jsx:261, utms-share.jsx:423 |
| Task / ticket 'ამოცანა' | `parent = null` | utms-data.jsx:41 |
| Sub-task 'ქვეამოცანა' | `parent = <uid>`, uid `<parent>.<n>` | utms-views.jsx:857 |
| Cross-space sub-task | child whose `space` differs from the parent's; 2-stage approval | utms-data.jsx:352, utms-views.jsx:127-175 |
| Archived | derived: root approved + grace period passed, or `archivedManual` | utms-archive.jsx:51-58 |
| Deleted (trash) | `deleted` set | utms-actions.jsx:56-60 |

Status transitions implemented in the UI:

| from → to | trigger (UI) | who (as coded) | side effects | source |
|---|---|---|---|---|
| draft → pending | 'აქტივაცია' (activate) button | anyone who can edit the card | log | utms-views.jsx:47-55 |
| draft → pending | 'თიქეთად გადაქცევა' (convert to ticket) for quick drafts | editor; needs title, owner, end ≥ today | `ticketed` set, `draft` removed, KB learns | utms-drafts.jsx:41-49 |
| pending → in_progress | 'განხორციელების დაწყება' (start implementation); Kanban drag | owner (Kanban rule `o`) | `start` = today | utms-views.jsx:66-78, :645-664 |
| in_progress → pending_review | 'დასრულება' (finish / declare done); Kanban | owner | `end` = today, `reviewStage` = 1 | utms-views.jsx:90-101 |
| in_progress → suspended | 'გაუქმება' (cancel); Kanban | owner | — | utms-views.jsx:103-108 |
| in_progress → pending_cr | Kanban drag ('ცვლილების მოთხოვნა გაიგზავნა', CR sent) | owner | no CR payload is stored | utms-views.jsx:647,665 |
| suspended → in_progress | Kanban | owner | — | utms-views.jsx:648 |
| pending_review → approved | curator ✓; Kanban | curator only (Kanban rule `c`) | `progress` = 100, `approvedAt` = today, roll-up | utms-views.jsx:15-26, :649 |
| pending_review → in_progress | curator ✕; Kanban | curator | — | utms-views.jsx:21 |
| pending_cr → in_progress | curator ✓ or ✕ (both go back to in_progress) | curator | — | utms-views.jsx:21 |
| any non-draft → any non-draft | status dropdown 'სტატუსის შეცვლა' | users allowed to edit the card | approve sets progress/approvedAt; others clear approvedAt | utms-task-panels.jsx:43-55 |
| children all approved → parent approved | automatic roll-up | system | `autoApproved`, `approvedAt` = last child | utms-archive.jsx:26-35 |
| archived approved → in_progress / pending_review | archive restore, mode `work` / `review` | Administrator | `restored`, `rollupOff` | utms-archive.jsx:71-88 |

The manual status dropdown bypasses the Kanban rules (KAN_MOVES). The server must own one transition table and reject everything else (see 12-api-proposal.md).

## Identity & organization

### User

Source: `utms-data.jsx:4-11 (USERS)`; `utms-settings.jsx:521-528 (USER_META)`; `utms-settings.jsx:529-539 (ORG_STAFF)`; `utms-settings.jsx:676-680 (invite)`; `utms-settings.jsx:1119 (window exports)`

A person. The prototype splits people over three in-memory lists: 6 core users (`USERS`, ids `u1..u6`), their profile extension (`USER_META`), and 9 more staff (`ORG_STAFF`, ids `s1..s9`). `userById()` (utms-data.jsx:335) merges USERS + ORG_STAFF and also resolves group ids to a pseudo-user.

| field | type | required | enum / notes | sample value |
|---|---|---|---|---|
| `id` | string | yes | `u<n>` core user, `s<n>` staff, `inv<timestamp>` invited (utms-settings.jsx:677) | u1 |
| `name` | string | yes | Georgian full name | თამარ ქორელი |
| `initials` | string | yes | 2 Georgian letters; computed by `geInitials()` for staff (utms-settings.jsx:542) | თქ |
| `color` | string (hex) | yes | avatar colour | #1D4E89 |
| `role` | enum Role.key | yes | Administrator · Head · Author · Owner · Curator · Stakeholder (see Role) | Administrator |
| `email` | string (email) | no | from USER_META / ORG_STAFF; unique (invite rejects duplicates, utms-settings.jsx:560) | t.koreli@university.ge |
| `title` | string | no | job title (თანამდებობა) | ციფრული სერვისების უფროსი |
| `dept` | string | no | department NAME, not an id; one of DEPT_OPTS (utms-settings.jsx:540); matched against AI-policy rules `d:<dept>` | IT ადმინისტრაცია |
| `src` | enum | no | `sso` (synced from IdP) \| `manual` (invited by hand) | sso |
| `mgr` | string → User.id | no | direct manager (from SSO 'direct manager'); drives subordinate scope and org-unit membership | u4 |
| `active` | boolean | no | set in Users panel (utms-settings.jsx:667,690); not on the seed objects | true |
| `pending` | boolean | no | true for an invited, not yet confirmed user (utms-settings.jsx:679,691) | true |
| `prefs` | UserPreferences | no | only set on invited users: `defaultPrefsFor(role)` (utms-settings.jsx:679) | {lang:'ka',...} |
| `createdAt` | datetime | proposed | not in prototype | 2026-01-14T09:00:00Z |
| `externalId` | string | proposed | IdP subject / SCIM id; the UI references SSO + SCIM sync (utms-audit.jsx:39) | — |

Relationships:

- User.role → Role.key
- User.mgr → User.id (self-reference)
- User.dept ≈ OrgUnit.name (string match, no FK)
- User ∈ Group.members
- OrgUnit.head → User.id

Notes:

- The signed-in user is hard-coded to `u1` in seven places: `ME` (utms-task-panels.jsx:4, exported as `UTMS_ME` :538), `AI_ME` (utms-ai.jsx:6), `MS_ME` (utms-messenger-core.jsx:3), `SH_ME0` (utms-share.jsx:8), `AN_ME` (utms-analytics-views.jsx:6), `CURRENT_USER` (utms-views.jsx:229). Role switching swaps a *persona* (ROLE_DEFAULTS.persona) only in dashboard/voice; the server must derive the actor from the session.

### UserPreferences

Source: `utms-data.jsx:401 (USER_STD_PREFS)`; `utms-data.jsx:417-420 (defaultPrefsFor)`; `utms-settings.jsx:34-38 (MePanel toggles, not persisted)`

Per-user settings. Defaults come from `USER_STD_PREFS` merged with the role defaults. In the UI (MePanel) the toggles are local React state and are not saved.

| field | type | required | enum / notes | sample value |
|---|---|---|---|---|
| `lang` | enum | yes | `ka` only value used | ka |
| `start` | string | yes | start page route | dashboard |
| `dateFmt` | enum | yes | `dmy` | dmy |
| `tz` | string (IANA tz) | yes |  | Asia/Tbilisi |
| `inapp` | boolean | yes | in-app notifications | true |
| `digest` | boolean | yes | email digest; false for Stakeholder (utms-data.jsx:408) | true |
| `push` | boolean | yes | true for Administrator, Curator | false |
| `mentions` | boolean | yes |  | true |
| `dash` | string → DashboardPreset.id | yes | from ROLE_DEFAULTS[role].dash | admin |
| `scope` | enum | yes | `system` 'მთელი სისტემა' (whole system) · `curated` 'ჩემი კურაციის გუნდი' (my curated team) · `subordinates` 'დაქვემდებარებული ერთეული' (subordinate unit) · `own` 'ჩემი სამუშაო' (my work) — SCOPE_META utms-data.jsx:410-415 | system |
| `theme` | enum | no | currently client-only (`utms.theme.v1`): light 'ღია' · dark 'მუქი' · dim 'გრაფიტი' · skeuo (utms-app.jsx:6) | light |

Relationships:

- UserPreferences.userId → User.id (proposed 1:1)

### Role

Source: `utms-data.jsx:377-397 (ROLE_PERMS, ROLE_ORDER)`; `utms-data.jsx:402-409 (ROLE_DEFAULTS)`; `utms-settings.jsx:513-520 (ROLE_OPTS)`; `utms-data.jsx:483 (ROLE_KA)`

RBAC role. Static configuration, not user data. `canEditTask()` (utms-data.jsx:422) and `taskRights()` (utms-actions.jsx:69) implement the rules.

| field | type | required | enum / notes | sample value |
|---|---|---|---|---|
| `key` | enum | yes | Administrator 'ადმინისტრატორი' · Head 'სამსახურის უფროსი / დეკანი' (head of service / dean) · Author 'ავტორი' · Owner 'ძირ. შემსრულებელი' (main executor) · Curator 'კურატორი' · Stakeholder 'ჩართული მხარე' (involved party) | Owner |
| `label` | string | yes | Georgian label | ძირ. შემსრულებელი |
| `short` | string | yes |  | Owner |
| `scope` | enum \| false | yes | which tasks the role may edit: `all` · `own` (task.owner = me) · `draft` (own drafts only) · `false` (none) | own |
| `addSub` | boolean | yes | may add sub-tasks | false |
| `addKpi` | boolean | yes | may add KPI records | true |
| `remove` | boolean | yes | may delete | false |
| `note` | string | yes | explanation shown in the locked banner | მონაცემთა შეყვანა და KPI ფიქსაცია საკუთარ ამოცანებზე. ქვეამოცანის შექმნა — არა. |
| `persona` | string → User.id | yes | ROLE_DEFAULTS: the demo user shown when the role switcher selects this role | u6 |
| `dash` | string → DashboardPreset.id | yes | ROLE_DEFAULTS default dashboard preset | myday |
| `color` | string (hex) | no | ROLE_OPTS badge colour | #10B981 |

Relationships:

- User.role → Role.key
- RoleDefault (dashboard/analytics) keyed by role id

Notes:

- Analytics uses a DIFFERENT role list (AN_ROLES, utms-analytics-views.jsx:9-16: Administrator, Rector, Dean, Finance, Curator, Stakeholder). Rector/Dean/Finance do not exist in ROLE_PERMS; dashboard maps Head→Dean (`dbRdKey`, utms-dashboard.jsx:67). ROLE_KA (utms-data.jsx:483) translates Owner as 'შემსრულებელი' while ROLE_PERMS uses 'ძირ. შემსრულებელი'. The product doc (utms.md) says 5 roles; code has 6 (Head added).

### Organization

Source: `utms-shared.jsx:230-234 (UTMS_ORGS)`; `utms-shared.jsx:236-244 (OrgSwitcher)`

Tenant shown in the org switcher. Switching only changes local state and shows a toast; no data is scoped by it.

| field | type | required | enum / notes | sample value |
|---|---|---|---|---|
| `id` | string | yes |  | seu |
| `short` | string | yes |  | SEU |
| `name` | string | yes |  | SEU — მთავარი კამპუსი |
| `meta` | string | yes | subtitle | UTMS · უნივერსიტეტი |
| `color` | string | yes | CSS colour | var(--accent) |

Relationships:

- (proposed) every tenant-owned table carries orgId → Organization.id

### Space

Source: `utms-data.jsx:13-18 (SPACES)`; `utms-settings.jsx:204-252 (NewSpaceDrawer create/edit)`; `utms-settings.jsx:338-361 (SpacesPanel, delete/restore)`

Work space ('სამუშაო სივრცე') — faculty, administration or research centre. Every task belongs to one space; the task uid prefix comes from the space id (`FAC.CS` → `FAC`).

| field | type | required | enum / notes | sample value |
|---|---|---|---|---|
| `id` | string | yes | upper-case code; dotted = child space (`FAC.CS` child of `FAC`); parent is encoded only in the id (utms-settings.jsx:221,229) | FAC.CS |
| `name` | string | yes |  | კომპიუტერული მეცნ. |
| `color` | string (hex) | yes | one of SPACE_COLORS (utms-settings.jsx:202) | #1D4E89 |
| `curator` | string → User.id | no | default curator; only on spaces created in the drawer; default `u1` | u1 |
| `limit` | number (GEL) | no | budget limit; default 10000 (utms-settings.jsx:214); captured on create, not editable, not enforced | 10000 |
| `isolation` | boolean | no | space isolation (data visible only to members); default true | true |
| `active` | boolean | no | default true | true |
| `deletedAt` | string (display) | no | set when moved to the in-memory space trash `window.UTMS_SPACES_TRASH` (utms-settings.jsx:345) | 14 იან., 10:22 |
| `parentId` | string → Space.id | proposed | make the parent explicit instead of parsing the id | FAC |

Relationships:

- Task.space → Space.id
- OrgUnit.space → Space.id (root units only)
- SavedView.layout.spaces[] → Space.id

Notes:

- UI caps spaces at 100 ('/ 100 ლიმიტი', utms-settings.jsx:365).

### OrgUnit

Source: `utms-voice.jsx:69-82 (OST_SEED, key utms.org.v1)`; `utms-voice.jsx:83-114 (ost* helpers)`; `utms-orgknow.jsx:357-376 (upload build)`; `utms-voice.jsx:590-640 (OrgPanel add/edit/delete)`

Node of the organization tree: faculty/service → department → unit ('ფაკულტეტი/სამსახური → დეპარტამენტი → ერთეული'). Seeded 'from SSO'. Membership is derived: head + people whose `mgr` is the head (`ostMembers`, utms-voice.jsx:97).

| field | type | required | enum / notes | sample value |
|---|---|---|---|---|
| `id` | string | yes |  | o-cs-se |
| `name` | string | yes |  | პროგრამული ინჟინერიის დეპარტამენტი |
| `kind` | enum | no | root nodes only: `faculty` 'ფაკულტეტი' \| `service` 'სამსახური'. Depth label: 0 → faculty/service, 1 → 'დეპარტამენტი' (department), ≥2 → 'ერთეული' (unit) (utms-voice.jsx:90) | faculty |
| `head` | string → User.id | yes | unit head (may be empty string after upload if not matched) | u2 |
| `parent` | string → OrgUnit.id \| null | yes | null for root | o-cs |
| `space` | string → Space.id | no | root units mapped to a space | FAC.CS |
| `src` | enum | yes | `sso` (seed) · `upload` (file import, utms-orgknow.jsx:365) · `manual` (added in Settings › Org structure, utms-voice.jsx:619) | sso |

Relationships:

- OrgUnit.parent → OrgUnit.id
- OrgUnit.head → User.id
- OrgUnit.space → Space.id
- UnitDuty.unitId → OrgUnit.id
- StrategyAction.unit / co[] → OrgUnit.id

Notes:

- Deleting a unit re-parents its children to the deleted unit's parent (utms-voice.jsx:631).

### Group

Source: `utms-data.jsx:20-29 (GROUPS)`; `utms-data.jsx:325-334 (group helpers)`; `utms-groups.jsx:150 (save)`; `utms-groups.jsx:240 (GroupsPanel)`

User group ('მომხმარებელთა ჯგუფი'). Managed only by Administrator. Can be chosen ONLY as a stakeholder ('ჩართული მხარე'), never as owner. Group ids are mixed into `Task.stakeholders` and expanded with `stakeholderIds()`.

| field | type | required | enum / notes | sample value |
|---|---|---|---|---|
| `id` | string | yes | always prefixed `g-` (isGroupId) | g-deans |
| `name` | string | yes |  | დეკანები |
| `ab` | string | yes | 2-letter abbreviation shown as initials | დკ |
| `color` | string (hex) | yes | one of GROUP_COLORS (utms-groups.jsx:6) | #F59E0B |
| `members` | string[] → User.id | yes | empty for dynamic group | ['u4','s7'] |
| `dynamic` | boolean | no | true → all active users automatically (`g-all`) | true |
| `preset` | boolean | no | system/typical group ('ტიპური') | true |
| `desc` | string | yes |  | ფაკულტეტების დეკანები და მათი მოადგილეები. |

Relationships:

- Group.members[] → User.id (M:N, proposed join table group_member)
- Task.stakeholders[] may contain Group.id
- AiTicketPolicy.to[] may contain `g:<Group.id>`

## Work items

### Task

Source: `utms-data.jsx:41-322 (TASKS seed, 29 items)`; `utms-dataset.jsx:63-89 (generator)`; `utms-views.jsx:1330-1336 (CreateTaskModal)`; `utms-views.jsx:516-527 (list quick add)`; `utms-views.jsx:856-866 (SubTaskAdd)`; `utms-messenger-core.jsx:141-158 (AI-created)`; `utms-share.jsx:90-115 (assistant-created)`

The single work-item record. 'Project' ('პროექტი'), 'draft' ('დრაფტი'), 'AI ticket' ('AI თიქეთი'), 'task' and 'sub-task' are all Task rows distinguished by `status`, `aiSource`, `quick` and `parent` (see 'Task kinds' below). Primary key is `uid`.

| field | type | required | enum / notes | sample value |
|---|---|---|---|---|
| `uid` | string | yes | `<SPACE-PREFIX>-<YYYY>-<NNNN>`; sub-task = parent uid + `.<n>` (utms-views.jsx:857). Generated client-side and NOT collision-safe across users | FAC-2025-0184 |
| `title` | string | yes |  | საერთაშორისო კონფერენცია — AI განათლებაში |
| `space` | string → Space.id | yes |  | FAC.CS |
| `status` | enum TaskStatus | yes | draft 'პროექტი' · pending 'შესრულების მოლოდინში' · in_progress 'მიმდინარე' · pending_cr 'ცვლილების მოლოდინში' · pending_review 'დამტკიცების მოლოდინში' · approved 'დამტკიცებული' · suspended 'შეჩერებული' (utms-data.jsx:31-39) | in_progress |
| `priority` | enum | yes | high 'მაღალი' · med 'საშუალო' · low 'დაბალი' (utms-search.jsx:4, utms-voice.jsx:136) | high |
| `owner` | string → User.id | yes | main executor ('ძირ. შემსრულებელი'); never a group | u2 |
| `curator` | string → User.id | yes | approver; create modal forbids owner = curator (utms-views.jsx:1330) | u4 |
| `stakeholders` | string[] → User.id \| Group.id | yes | involved parties ('ჩართული მხარეები'); may be empty | ['g-deans','u1','u3','u6'] |
| `departments` | {id: Space.id, lead: User.id}[] | no | multi-department ticket, equal co-owners; fallback = [{id: space, lead: owner}] (utms-data.jsx:343) | [{id:'FAC.CS',lead:'u2'},{id:'RES',lead:'u6'}] |
| `lineManager` | string → User.id | no | line manager of a cross-space sub-task owner; read-only 'Informed' (utms-views.jsx:131) | u5 |
| `start` | date (YYYY-MM-DD) | yes | set to today on pending→in_progress (utms-views.jsx:74) | 2025-10-01 |
| `end` | date (YYYY-MM-DD) | yes | deadline; set to today on 'declare done' (utms-views.jsx:96) | 2026-02-15 |
| `budget` | number (GEL ₾) | yes | 0 = not set; `fmtMoney()` prints '₾ 42,000' | 42000 |
| `spent` | number (GEL ₾) | yes | actual spend | 26040 |
| `kpi` | Kpi | yes | primary KPI; after `seedTask()` it is the same object as kpis[0] | {label:'გამოქვეყნებული სტატია',base:0,target:5,current:3} |
| `kpis` | Kpi[] | no | created lazily by `seedTask()` (utms-task-panels.jsx:16) | [{id:'k-1-…',label:'…'}] |
| `tags` | string[] | yes | free text | ['კვლევა','AI','კონფერენცია'] |
| `progress` | integer 0-100 | yes | manually set; forced to 100 on approve | 60 |
| `parent` | string → Task.uid \| null | yes | null for root | null |
| `hasChildren` | boolean | yes | denormalised flag | true |
| `desc` | string | no | description | AI-ის გავლენა უმაღლეს განათლებაზე … |
| `draft` | DraftMeta | no | present while status = draft; deleted by draftToTicket (utms-drafts.jsx:46) | {updated:'2026-01-13',author:'u6',missing:['ბიუჯეტი','Stakeholders']} |
| `reviewStage` | integer | no | 1 while pending_review (cross-space 2-stage approval, utms-views.jsx:133) | 1 |
| `approvedAt` | date | no | set on approve; cleared on other transitions (utms-task-panels.jsx:51) | 2026-01-14 |
| `autoApproved` | boolean | no | parent approved by roll-up of all children (utms-archive.jsx:31) | true |
| `rollupOff` | boolean | no | disables roll-up after an archive restore (utms-archive.jsx:74) | true |
| `archivedManual` | {at,by,reason} | no | manual archive by Administrator (utms-actions.jsx:42) | {at:'2026-01-14',by:'u1',reason:'…'} |
| `restored` | {at,mode,reason} | no | restore from archive; mode `work` \| `review` (utms-archive.jsx:75) | {at:'2026-01-14',mode:'work',reason:'…'} |
| `deleted` | {at,by,reason,approvedBy?} \| null | no | soft delete stamp (utms-actions.jsx:57; approvedBy utms-share.jsx:375) | {at:'2026-01-14',by:'u2',reason:'დუბლიკატი'} |
| `pendingDel` | DeleteRequest \| null | no | delete waiting for account-owner approval (utms-share.jsx:358) | {by:'u2',at:'14.01.2026 · 10:40',reason:'დუბლიკატი …'} |
| `account` | string → User.id | no | whose account the item belongs to (assistant-created items); default = owner (`shAccountOf`, utms-share.jsx:156) | u1 |
| `createdBy` | string → User.id | no | actual creator (assistant) (utms-share.jsx:316) | u2 |
| `aiSource` | AiSource | no | present → the item is an 'AI ticket' (AI თიქეთი) | {via:'messenger',kind:'call',thread:'u4',…} |
| `quick` | boolean | no | quick draft flag read by isQuickDraft (utms-drafts.jsx:22); never set anywhere in the code | — |
| `ticketed` | {at,by,from,updated} | no | draft converted to ticket (utms-drafts.jsx:45) | {at:'14.01.2026 · 10:12',by:'u1',from:'draft',updated:'2026-01-13'} |
| `okLink` | string → StrategyAction.code \| null | no | strategy link stored on AI items; for others in OrgKnowledge.links (utms-orgknow.jsx:152-160) | 2.2.1 |
| `okAuto` | boolean | no | link was suggested by AI | true |
| `okDec` | {owner?,words?,due?,link?} | no | manager's decision on each AI suggestion: values `routed` · `changed` · `ok` (utms-orgknow.jsx:880-893) | {owner:'routed'} |
| `copyOf` | string → Task.uid | no | set by duplicate (utms-actions.jsx:26) | FAC-2025-0184 |
| `templateOf` | string → Task.uid | no | set by 'use archived as template' (utms-archive.jsx:106) | FAC-2025-0142 |
| `generated` | boolean | no | row came from the 150/300 test generator (utms-dataset.jsx:84) | true |
| `isNew` | boolean | no | list quick-add marker (utms-views.jsx:527) | true |
| `comments` | Comment[] | no | embedded, lazily seeded | see Comment |
| `files` | Attachment[] | no | embedded, lazily seeded | see Attachment |
| `log` | ActivityLogEntry[] | no | embedded per-task activity | see ActivityLogEntry |
| `__seeded` | boolean | no | client-only bookkeeping; do NOT persist | true |
| `createdAt / updatedAt` | datetime | proposed | not in prototype (only display strings) | 2026-01-14T10:12:00Z |
| `version` | integer | proposed | optimistic concurrency (ETag) | 7 |

Relationships:

- Task.space → Space
- Task.owner / curator / lineManager / account / createdBy → User
- Task.stakeholders[] → User | Group
- Task.parent → Task (hierarchy)
- Task 1—N Comment, Attachment, ActivityLogEntry, Kpi
- Task 0..1 AiSource, DraftMeta, DeleteRequest
- Task.okLink → StrategyAction.code
- Backup.items[] embeds Task snapshots

Notes:

- Hierarchy: the product doc (utms.md) describes 3 levels (parent → sub-task → small task 'მცირე ამოცანა'). Seed data and generators only build 2 levels, but `SubTaskAdd` is shown on any task detail (utms-views.jsx:1095) so `X.1.1` can be created; there is no depth limit and no separate 'small task' type.
- Budget rule from utms.md ('sum of sub-task budgets may not exceed the parent') is NOT enforced anywhere; only a text hint in the AI split proposal (utms-ai.jsx:409). Parent dates are NOT computed from children either.
- `progress` is entered by hand; KPI progress is computed separately (`kpiProgress`, utms-data.jsx:357).

### Kpi

Source: `utms-data.jsx:55 (task.kpi)`; `utms-task-panels.jsx:14-17 (kpis seeding)`; `utms-views.jsx:942 (add)`; `utms-views.jsx:1160 (remove)`; `utms-data.jsx:356-363 (formula, traffic light)`

Key performance indicator of a task. A task has one primary KPI (`kpi` = `kpis[0]`) plus optional extra indicators.

| field | type | required | enum / notes | sample value |
|---|---|---|---|---|
| `id` | string | no | only on `kpis[]` entries: `tuid('k')` or `k-<uid>` | k-FAC-2025-0184.5 |
| `label` | string | yes | unit being counted | გამოქვეყნებული სტატია |
| `base` | number | yes | baseline | 0 |
| `target` | number | yes | 0 allowed (draft not ready: 'KPI სამიზნე' missing) | 5 |
| `current` | number | yes |  | 3 |

Relationships:

- Kpi.taskUid → Task.uid (proposed FK; embedded today)

Notes:

- progress% = (current − base) / (target − base) × 100, clamped 0-100; light: green >70, amber 30-70, red <30 (utms-data.jsx:357-363).

### Budget

Source: `utms-data.jsx:54 (task.budget/spent)`; `utms-settings.jsx:214,248 (Space.limit)`; `utms-views.jsx:1068-1077 (edit)`; `utms-analytics.jsx:463 (AN_HEAT static)`

There is NO budget entity. Money lives in `Task.budget` / `Task.spent` (GEL) and the unused `Space.limit`. Analytics heat-map figures are hard-coded. Fields below are a PROPOSAL for a real budget ledger.

| field | type | required | enum / notes | sample value |
|---|---|---|---|---|
| `taskUid` | string → Task.uid | proposed |  | FAC-2025-0184 |
| `planned` | number (GEL) | proposed | today: Task.budget | 42000 |
| `spent` | number (GEL) | proposed | today: Task.spent | 26040 |
| `currency` | string | proposed | always GEL ₾ in prototype | GEL |
| `childrenPlannedSum` | number | proposed | derived; server validates ≤ planned (utms.md business rule) | 42000 |

Relationships:

- Budget 1:1 Task
- Space.limit caps Σ root-task budgets (proposed)

### DraftMeta

Source: `utms-data.jsx:176-209 (seed)`; `utms-drafts.jsx:4-17 (DRAFT_FIELDS readiness)`; `utms-drafts.jsx:36-40 (TICKET_REQ)`; `utms-drafts.jsx:41-49 (draftToTicket)`

Embedded `task.draft` while a task is a draft. Two draft kinds exist (utms-drafts.jsx:19-23): 'პროექტი' (project — hand-planned initiative, goes to approval) and 'დრაფტი' (quick/AI draft — has aiSource or quick, becomes a ticket).

| field | type | required | enum / notes | sample value |
|---|---|---|---|---|
| `updated` | date | yes | last edit | 2026-01-13 |
| `author` | string → User.id | yes |  | u6 |
| `missing` | string[] | yes | Georgian field labels still missing: 'ბიუჯეტი' (budget), 'KPI სამიზნე' (KPI target), 'Stakeholders', 'აღწერა' (description) | ['ბიუჯეტი','Stakeholders'] |

Relationships:

- DraftMeta embedded in Task (status = draft)

Notes:

- Readiness checks (DRAFT_FIELDS): title, space, owner+curator, start+end, budget>0, kpi.target>0. Converting a quick draft requires title, owner, end ≥ today (TICKET_REQ + DraftTicketForm check(), utms-drafts.jsx:60-65).

### Comment

Source: `utms-task-panels.jsx:19-22 (seed)`; `utms-task-panels.jsx:442-490 (CommentsBody add/edit/delete)`

Comment on a task (`task.comments[]`, newest first).

| field | type | required | enum / notes | sample value |
|---|---|---|---|---|
| `id` | string | yes | `tuid('c')` = `c-<seq>-<base36 time>` | c-3-lx2k9 |
| `u` | string → User.id | yes | author | u4 |
| `at` | string (display) | yes | 'დღეს · 12:30' or 'DD.MM.YYYY · HH:MM' | დღეს · 12:30 |
| `x` | string | yes | text | Call for Papers-ის ვადა საჭიროებს გადახედვას. … |
| `edited` | boolean | no |  | true |
| `mentions` | string[] → User.id | proposed | notification kind `mention` exists but comments do not parse mentions | ['u2'] |

Relationships:

- Comment.taskUid → Task.uid (embedded today)
- Comment.u → User.id

### Attachment

Source: `utms-task-panels.jsx:23-30 (seed)`; `utms-task-panels.jsx:233-290 (AttachmentsCard upload/replace/rename)`

File attached to a task (`task.files[]`). Upload requires a display name and a note ≥ 3 chars (utms-task-panels.jsx:383-395). Replacing a file pushes the old one into `history` and increments `ver`.

| field | type | required | enum / notes | sample value |
|---|---|---|---|---|
| `id` | string | yes | `tuid('f')` | f-2-lx2k9 |
| `name` | string | yes | file name; extension appended automatically | budget-v2.xlsx |
| `size` | integer (bytes) | yes |  | 61000 |
| `by` | string → User.id | yes | uploader | u3 |
| `at` | string (display) | yes |  | 03.08.2026 · 16:40 |
| `ver` | integer | yes |  | 3 |
| `note` | string | yes | description ('აღწერა (კომენტარი)') | ბიუჯეტი დაზუსტდა სამივლინებო ხარჯების ჩათვლით. |
| `url` | string (blob URL) | no | object URL in prototype; storage URL on server | blob:… |
| `history` | {ver,name,size,by,at,note,url?}[] | yes | previous versions, newest first | [{ver:2,name:'budget-v2.xlsx',size:58000,by:'u3',…}] |
| `mimeType / sha256` | string | proposed |  | application/vnd.openxmlformats-officedocument.spreadsheetml.sheet |

Relationships:

- Attachment.taskUid → Task.uid
- Attachment.by → User.id

### ActivityLogEntry

Source: `utms-task-panels.jsx:31-36 (seed)`; `utms-task-panels.jsx:38 (logAdd)`

Per-task activity line (`task.log[]`), shown in the task's activity stream. Separate from the system AuditLogEntry.

| field | type | required | enum / notes | sample value |
|---|---|---|---|---|
| `id` | string | yes | `tuid('l')` | l-5-lx2k9 |
| `who` | string | yes | User.id, or `ai`, or `sys` | sys |
| `text` | string | yes | free text in Georgian | სტატუსი: მიმდინარე → დამტკიცების მოლოდინში |
| `at` | string (display) | yes |  | 14.01.2026 · 10:12 |

Relationships:

- ActivityLogEntry.taskUid → Task.uid

### ChangeRequest

Source: `utms-data.jsx:35 (status pending_cr)`; `utms-views.jsx:15-45 (CuratorDecision)`; `utms-audit.jsx:24-25 (audit samples CR-218)`; `utms-analytics.jsx:466-470 (AN_CR static)`

NOT an entity in the prototype: a CR is only the task status `pending_cr` plus free-text in `desc`. The curator approves (→ in_progress) or rejects (→ in_progress). PROPOSED entity so the requested change (field, old/new value, reason) is captured.

| field | type | required | enum / notes | sample value |
|---|---|---|---|---|
| `id` | string | proposed | audit samples use `CR-<n>` | CR-218 |
| `taskUid` | string → Task.uid | proposed |  | FAC-2026-0031 |
| `field` | enum | proposed | budget · end · kpi.target · … | budget |
| `before / after` | json | proposed |  | {budget:28000} / {budget:33040} |
| `reason` | string | proposed |  | ლაბორატორიის დაგვიანება |
| `state` | enum | proposed | Pending · Approved · Rejected (audit sample utms-audit.jsx:25) | Pending |
| `requestedBy / decidedBy` | string → User.id | proposed |  | u2 / u4 |

Relationships:

- ChangeRequest.taskUid → Task.uid

## AI

### AiSource

Source: `utms-messenger-core.jsx:152 (msCreateTask)`; `utms-messenger-core.jsx:91-95 (seed FAC-2025-0203)`; `utms-share.jsx:105-106 (seed)`; `utms-voice.jsx:316 (agreement, mode)`; `utms-data.jsx:444-450 (AI_SOURCES)`

Provenance of an AI-created draft/ticket (`task.aiSource`). Its presence makes a task an 'AI ticket'.

| field | type | required | enum / notes | sample value |
|---|---|---|---|---|
| `via` | enum | yes | `messenger` (default) \| `detail` (from ticket detail) | messenger |
| `kind` | enum AiSourceKind | yes | chat 'ჩატი' · voice 'ვოისი' · call 'ზარი' · detail 'თიქეთის დეტალური' (ticket detail) · conv 'ხმოვანი საუბარი' (voice conversation) | call |
| `thread` | string → Conversation.id | yes |  | u4 |
| `label` | string | yes | constant 'AI · Messenger' | AI · Messenger |
| `at` | string (display time) | yes | HH:MM or 'გუშინ' | გუშინ |
| `by` | string → User.id | no | creator | u2 |
| `from` | string → Task.uid | no | source ticket when via = detail | FAC-2025-0184 |
| `record` | object | no | snapshot of the evidence: voice `{from,at,dur,transcript}` · call `{at,dur,lines[{from,text}]}` · chat `{msgs[{from,at,text}]}` · conv `{at,dur,mode,lines}` (msSnapRecord, utms-messenger-core.jsx:119-124) | {at:'გუშინ',dur:312,lines:[…]} |
| `extracted` | {title,owner,end,priority,budget,desc} | yes | what the AI extracted (to show diffs after edits) | {title:'…',owner:'u6',end:'2026-03-15',priority:'high',budget:78000,desc:'…'} |
| `edited` | boolean | no | a human changed the extracted values | true |
| `agreement` | object | no | voice conversation agreement fields (VC_FIELDS: what, end, owner, stakeholders, space, priority, kpi) | {what:'…',end:'2026-02-01',owner:'u3'} |
| `mode` | enum VoiceMode.k | no | voice mode used | hybrid |

Relationships:

- AiSource embedded in Task
- AiSource.thread → Conversation.id
- AiSource.by → User.id

### AiTicketPolicy

Source: `utms-data.jsx:439-481 (AI_POLICY + rule helpers)`; `utms-groups.jsx:430-460 (AiAccessPanel)`

Who may create AI tickets, from which sources, for whom. Administrator always has full rights and is not stored. Edited in Settings › Users › 'AI თიქეთები'. In-memory only.

| field | type | required | enum / notes | sample value |
|---|---|---|---|---|
| `userId` | string → User.id | yes | map key | u4 |
| `src` | AiSourceKind[] | yes | at least one (utms-groups.jsx:452) | ['chat','voice','call','detail','conv'] |
| `to` | string[] | yes | targets: `u:<userId>` person · `g:<groupId>` group · `d:<dept name>` department · `*` everyone | ['d:კომპ. მეცნ. ფაკულტეტი','u:u5'] |

Relationships:

- AiTicketPolicy.userId → User.id
- to[] → User | Group | department string

### AgentSession

Source: `utms-messenger-x.jsx:57-74 (mxJbTitle, mxJbStash, restore, delete)`; `utms-messenger-x.jsx:101-107 (seed jbHist)`

Saved conversation with the Bond agent ('ბონდის ჩატის ისტორია').

| field | type | required | enum / notes | sample value |
|---|---|---|---|---|
| `id` | string | yes | `h<seq>` | h1 |
| `title` | string | yes | first user message, ≤ 52 chars | ჩემი გუნდის სტატისტიკა |
| `at` | string (display) | yes |  | გუშინ 17:40 |
| `msgs` | Message[] | yes |  | […] |
| `pinMsg` | string \| null | no |  | null |

Relationships:

- AgentSession.userId → User.id (proposed)

### AssistantChat

Source: `utms-ai.jsx:543-549 (AI_HIST)`; `utms-ai.jsx:551-610 (AIChatView messages, journal)`; `utms-ai.jsx:45-68 (AI_CAPS, AI_SLASH)`

Full-page AI assistant ('AI ასისტენტი'): message list of blocks, a history list and an undo journal of applied actions. All in React state; nothing persisted.

| field | type | required | enum / notes | sample value |
|---|---|---|---|---|
| `id` | string | yes | history entry `h<n>` | h1 |
| `title` | string | yes |  | სად მაქვს რისკი? |
| `at` | string (display) | yes |  | გუშინ 17:42 |
| `day` | string | yes | bucket | გუშინ |
| `n` | integer | yes | message count | 6 |
| `q` | string | yes | first question (replayed on open) | სად მაქვს რისკი? |
| `messages[]` | {id, role:'me'\|'ai', text? , blocks?[]} | no | blocks have `k` = text · caps · note · confirm · receipt … | {id:'u1',role:'me',text:'…'} |
| `journal[]` | {id,title,lines,at,taskId,revert,undone} | no | applied-action log with undo | {id:'j3',title:'სტატუსი შეიცვალა',undone:false} |

Relationships:

- journal.taskId → Task.uid

Notes:

- Capabilities (AI_CAPS ids): create, find, status, kpi, budget, split, assign, report, risk, dates, archive, export, role, day — each also as a slash command (/new, /find …).

### KnowledgeEntry

Source: `utms-voice.jsx:44-65 (KB_SEED, kbAdd/Update/Remove/Reset, kbLearnFromTicket)`; `utms-voice.jsx:487 (KB_SRC)`; `utms-orgknow.jsx:256 (okLearn)`

Shared AI knowledge fact ('AI ცოდნა') read by both the voice assistant and the ticket AI. Learned automatically from tickets/conversations and editable by Administrator. Persisted in `utms.kb.v1`. There is no document/file upload for this store.

| field | type | required | enum / notes | sample value |
|---|---|---|---|---|
| `id` | string | yes | `kb<n>` / `kb<timestamp><seq>` | kb1 |
| `text` | string | yes | one-sentence fact | ხელშეკრულებებს ჩვეულებრივ ანა ჭელიძე ამზადებს. |
| `src` | enum | yes | conv 'საუბრიდან' (from conversation) · ticket 'თიქეთიდან' (from ticket) · manual 'ხელით' (by hand) | ticket |
| `date` | date | yes |  | 2025-11-04 |
| `who` | string → User.id | no | person the fact is about | u5 |
| `ref` | string → Task.uid | no | source ticket | FAC-2025-0184 |
| `tag` | string | no |  | consent |
| `edited` | date | no |  | 2026-01-14 |

Relationships:

- KnowledgeEntry.who → User.id
- KnowledgeEntry.ref → Task.uid

## Lifecycle

### ArchivePolicy

Source: `utms-archive.jsx:7-13 (ARCHIVE_POLICY, AR_OPTIONS)`; `utms-archive.jsx:38-58 (archive state)`

System-wide auto-archive rule. The archive unit is a root task + its children; a bundle is archived when all are approved and the grace period has passed. Archive state is DERIVED (`archiveStateOf` → `active` | `grace` | `archived`), not stored, except `archivedManual`.

| field | type | required | enum / notes | sample value |
|---|---|---|---|---|
| `mode` | enum | yes | `instant` 'მყისიერად' (immediately) \| `grace` | grace |
| `months` | integer | yes | 0 · 3 '3 თვე' · 6 '6 თვე' · 12 '12 თვე' | 6 |

Relationships:

- applies to root Tasks

### DeleteRequest

Source: `utms-share.jsx:113 (seed)`; `utms-share.jsx:338-398 (shNeedsApproval, shDelete, shApprove, shReject, shCancelReq)`

Embedded `task.pendingDel`: someone other than the account owner deleted an item in that account, so the item stays until the owner approves ('წაშლის მოლოდინში'). Only when the owner has 'delete only with my approval' on (`SH.protect[uid] !== false`).

| field | type | required | enum / notes | sample value |
|---|---|---|---|---|
| `by` | string → User.id | yes | requester | u2 |
| `at` | string (display) | yes | 'DD.MM.YYYY · HH:MM' | 14.01.2026 · 10:40 |
| `reason` | string | yes | may be empty | დუბლიკატი — იგივე გეგმა უკვე არის HR პროცესების ავტომატიზაციაში |
| `id / taskUid / state / decidedBy / decidedAt` | — | proposed | make it a row: state pending · approved · rejected · cancelled | — |

Relationships:

- DeleteRequest.taskUid → Task.uid
- approver = account owner (Task.account || Task.owner)

### TrashItem

Source: `utms-actions.jsx:56-66 (softDeleteTask / undeleteTask)`; `utms-share.jsx:9,406-410 (30-day trash)`; `utms-archive.jsx:68 (deletedRoots)`; `utms-settings.jsx:342-361 (space trash)`; `utms-audit.jsx:203-213 (audit trash/purge)`

There is no trash table. Three separate soft-delete mechanisms exist: (1) tasks carry `deleted = {at,by,reason,approvedBy?}` and children are deleted with the parent, recoverable for `SH_TRASH_DAYS = 30` days (only displayed, never purged); (2) spaces are moved to `window.UTMS_SPACES_TRASH` with `deletedAt` (not persisted); (3) audit entries get `deleted`/`deletedAt` with 'purge' and a 7/30/90-day auto-clean policy.

| field | type | required | enum / notes | sample value |
|---|---|---|---|---|
| `entityType` | enum | proposed | task · space · auditEvent | task |
| `entityId` | string | proposed |  | ADM-2026-0073 |
| `at` | date | yes | today: Task.deleted.at | 2026-01-14 |
| `by` | string → User.id | yes | today: Task.deleted.by | u2 |
| `reason` | string | yes | required when deleting a non-draft (utms-actions.jsx:121) | დუბლიკატი |
| `approvedBy` | string → User.id | no | if it went through a DeleteRequest | u1 |
| `purgeAfter` | datetime | proposed | at + 30 days | 2026-02-13 |

Relationships:

- TrashItem → Task | Space | AuditLogEntry

### Backup

Source: `utms-share.jsx:141-149 (seed auto backups)`; `utms-share.jsx:428-506 (snapshot, prune, file, parse, diff, restore)`; `utms-share.jsx:891 (SH_BK_KIND)`

Per-user snapshot of the user's account items (root tasks where account = me + their children). Kept max 14 per user (`shPrune`). Restore first makes a `safety` backup, then overwrites items and soft-deletes items not in the snapshot.

| field | type | required | enum / notes | sample value |
|---|---|---|---|---|
| `id` | string | yes | `B<seq>` | B101 |
| `user` | string → User.id | yes |  | u1 |
| `kind` | enum | yes | auto 'ავტომატური' (daily 03:00) · manual 'ხელით' · safety 'აღდგენამდე' (before restore) · file 'ფაილიდან' (from file) | auto |
| `at` | string (display) | yes | 'DD.MM.YYYY · HH:MM' | 14.01.2026 · 03:00 |
| `items` | Task[] | yes | full task snapshots | [{uid:'ADM-2026-0071',…}] |
| `counts` | {tasks,drafts,tickets,trash} | yes |  | {tasks:1,drafts:1,tickets:1,trash:0} |

Relationships:

- Backup.user → User.id
- Backup.items[] snapshot Task

Notes:

- Download format (shBackupFile, utms-share.jsx:451-453): `{format:'utms-backup', version:1, user:{id,name}, kind, createdAt, counts, items}`. Upload validation (shParseFile :466-473): must be JSON, format = utms-backup, every item has string uid/title/status, user.id must equal the current user.
- Kind `file` ('ფაილიდან') has a label (utms-share.jsx:891) but no code path creates it; restoring from an uploaded file goes through shRestoreBackup with a `safety` backup only.

## Sharing & assistant

### ShareLink

Source: `utms-share.jsx:37-50 (seed L1-L3)`; `utms-share.jsx:236-307 (invite/accept/decline/stop/setFlag/answerAsk)`

Two-way access grant between two users ('წვდომა და ასისტენტი'). `kind = assistant` lets the assistant create/edit in the other's account. Visibility of each side's work needs that side's consent.

| field | type | required | enum / notes | sample value |
|---|---|---|---|---|
| `id` | string | yes | `L<seq>` | L1 |
| `a` | string → User.id | yes | inviter side | u1 |
| `b` | string → User.id | yes | invitee side | u2 |
| `by` | string → User.id | yes | who sent the invite | u1 |
| `kind` | enum | yes | `assistant` ('ჩემი ასისტენტი' / 'მისი ასისტენტი ვარ') \| `custom` ('გაზიარება') | assistant |
| `asst` | string → User.id \| null | yes | the assistant user when kind = assistant | u2 |
| `status` | enum | yes | pending · active · ended | active |
| `at` | string (display) | yes | invite time | 08.01.2026 · 09:12 |
| `see` | {[userId]: 'on'\|'off'} | yes | is that user's work visible to the other | {u1:'on',u2:'on'} |
| `edit` | {[userId]: boolean} | yes | may the other create/edit in that user's account | {u1:true,u2:false} |
| `ask` | {by,at} \| null | no | pending request to see the other's work | {by:'u3',at:'…'} |
| `acceptedAt` | string (display) | no |  | … |
| `endedAt` | string (display) | no |  | … |

Relationships:

- ShareLink.a/b/by/asst → User.id
- only one non-ended link per pair (shLinkBetween)

Notes:

- Per-user switches stored next to links in `utms.share.v1`: `protect[userId]` = 'delete only with my approval' (default on, utms-share.jsx:308-309) and `auto[userId]` = automatic daily backups (default on, utms-share.jsx:964,983). Both are user preferences on the server.

### ShareActivity

Source: `utms-share.jsx:51-58 (seed)`; `utms-share.jsx:191-214 (SH_ACTS, shLog)`

Sharing journal ('ჟურნალი' tab), capped at 300 entries.

| field | type | required | enum / notes | sample value |
|---|---|---|---|---|
| `id` | string | yes | `g<seq>` | g5 |
| `at` | string (display) | yes |  | 14.01.2026 · 10:40 |
| `who` | string → User.id | yes |  | u2 |
| `act` | enum | yes | create 'შექმნა' · edit 'შეცვალა' · delreq 'ითხოვს წაშლას' · approve 'დაადასტურა წაშლა' · reject 'უარყო წაშლა' · cancel 'გააუქმა წაშლის მოთხოვნა' · delete 'გადაიტანა წაშლილებში' · restore 'აღადგინა წაშლილებიდან' · invite 'გაგზავნა მოწვევა' · accept 'მიიღო მოწვევა' · decline 'უარყო მოწვევა' · stop 'შეწყვიტა გაზიარება' · grant 'შეცვალა წვდომა' · ask 'ითხოვს სამუშაოს ნახვას' · backup 'შექმნა ბექაფი' · download 'ჩამოტვირთა ბექაფი (JSON)' · restorebk 'აღადგინა ბექაფიდან' | delreq |
| `acc` | string → User.id | no | account affected | u1 |
| `uid` | string → Task.uid | no |  | ADM-2026-0073 |
| `title` | string | no | task title copy | ახალი თანამშრომლების ონბორდინგის გეგმა |
| `to` | string → User.id | no | counterpart | u3 |
| `note` | string | no |  | დუბლიკატი — … |

Relationships:

- ShareActivity.who/acc/to → User.id
- ShareActivity.uid → Task.uid

Notes:

- Should be merged into AuditLogEntry (category `role`/`task`) on the server.

## Notifications & messaging

### Notification

Source: `utms-shared.jsx:442-462 (NOTIFS, NOTIF_KINDS)`; `utms-share.jsx:59-66 (seed share notifs)`; `utms-share.jsx:215-233 (shNotify, shNotifsFor, shNotifOpen)`; `utms-orgknow.jsx:262 (routing notif)`

In-app notification. Two sources are merged by `utmsNotifs()` (utms-share.jsx:225): the static sample feed NOTIFS (shown only to u1) and share-store notifications (capped at 120). Read state is separate (NotificationReadState).

| field | type | required | enum / notes | sample value |
|---|---|---|---|---|
| `id` | string | yes | `n<n>` static, `sh<seq>-<base36>` share | n1 |
| `kind` | enum | yes | approve 'დამტკიცება' · cr 'Change Request' · review 'რევიზია' · update 'განახლება' · mention 'ხსენება' · deadline 'ვადა / სისტემა' · share 'წვდომა და ასისტენტი' | cr |
| `tx` | string | yes | message text | დაამტკიცა Change Request — ADM-2025-0091 |
| `t` | string (display) | yes |  | დღეს, 11:08 |
| `day` | enum | yes | grouping bucket: 'დღეს' (today) · 'გუშინ' (yesterday) · 'ამ კვირაში' (this week) · 'ადრე' (earlier) (utms-notifications.jsx:3) | დღეს |
| `b` | string | yes | actor display name (denormalised) | ლევან ბერიძე |
| `av` | string | yes | actor initials | ლბ |
| `color` | string | yes |  | #B87309 |
| `taskId` | string → Task.uid | no | static feed | ADM-2025-0091 |
| `to` | string → User.id | no | share notifs: recipient | u1 |
| `from` | string → User.id | no | share notifs: actor | u2 |
| `act` | enum \| null | no | actionable: `del` (approve/reject delete) · `invite` (accept/decline) · `ask` (allow/deny view) | del |
| `link` | string → ShareLink.id | no |  | L3 |
| `uid` | string → Task.uid | no |  | ADM-2026-0073 |
| `go` | {view,sec?,tab?,taskId?} | no | deep-link route | {view:'settings',sec:'access',tab:'approvals'} |
| `createdAt` | datetime | proposed |  | 2026-01-14T10:40:00Z |

Relationships:

- Notification.to → User.id (recipient)
- Notification.taskId/uid → Task.uid
- Notification.link → ShareLink.id

### NotificationReadState

Source: `utms-shared.jsx:463-477 (NREAD_KEY, useNotifRead)`; `utms-notifications.jsx:6-17`

Set of read notification ids, persisted in `utms.notif.read.v1`; bell and page stay in sync via the `utms:nread` event.

| field | type | required | enum / notes | sample value |
|---|---|---|---|---|
| `ids` | string[] → Notification.id | yes |  | ['n1','n3'] |
| `userId / readAt` | — | proposed | server: per (user, notification) row | u1 / 2026-01-14T11:00Z |

Relationships:

- (proposed) Notification.readAt on the recipient row

### Conversation

Source: `utms-messenger-core.jsx:20 (MS store)`; `utms-messenger-core.jsx:36-83 (seed threads)`; `utms-messenger-core.jsx:98-108 (msNewThread)`; `utms-messenger.jsx:278-286 (pin/mute/archive/clear/block)`

Messenger thread ('AI · Messenger'). Kinds: `agent` (the James Bond 'ჯეიმს ბონდი' AI agent, id `jb`), `dm`, `group`. In-memory only (lost on reload).

| field | type | required | enum / notes | sample value |
|---|---|---|---|---|
| `id` | string | yes | dm: the other user's id; group: `g<seq>` / `gconf`; agent: `jb` | u2 |
| `kind` | enum | yes | agent · dm · group | dm |
| `user` | string → User.id | no | dm counterpart | u2 |
| `title` | string | no | group title | AI კონფერენციის გუნდი |
| `members` | string[] → User.id | no | group members (excl. me) | ['u2','u4','u5'] |
| `msgs` | Message[] | yes |  | see Message |
| `unread` | integer | yes |  | 2 |
| `online` | boolean | no | presence | true |
| `ts` | integer | no | sort key (sequence) | 105 |
| `pinned` | boolean | no | pinned in list | true |
| `muted` | boolean | no |  | false |
| `archived` | boolean | no |  | false |
| `blocked` | boolean | no | dm only | false |
| `left` | boolean | no | left the group | false |
| `typing` | boolean | no | transient | false |
| `pinMsg` | string → Message.id \| null | no | pinned message | xs9 |
| `chatDraft / callDraft` | object | no | scripted AI extraction for the demo (title, priority, due, space, owner, stakeholders, kpi, desc) | {title:'გამოკითხვის ანგარიში …',due:7} |
| `callScript` | {who,t}[] | no | scripted call transcript (demo) | [{who:'u2',t:'…'}] |

Relationships:

- Conversation 1—N Message
- Conversation.members[] / user → User.id
- AiSource.thread → Conversation.id

Notes:

- pinned/muted/archived/unread are per-user on a real server (proposed conversation_member table).

### Message

Source: `utms-messenger-core.jsx:27-35 (msPush)`; `utms-messenger-core.jsx:39-80 (seed)`; `utms-messenger-x.jsx:21-27 (reactions)`; `utms-messenger-x.jsx:76-98 (media seed)`; `utms-messenger.jsx:242-267 (edit/upload/reply/delete)`

Chat message. One record type with optional payload fields.

| field | type | required | enum / notes | sample value |
|---|---|---|---|---|
| `id` | string | yes | `m<seq>` / `<thread>s<i>` / `xs<n>` | m101 |
| `from` | string | yes | User.id or `jb` | u2 |
| `at` | string (display) | yes | 'HH:MM', 'გუშინ', weekday abbreviation | 10:12 |
| `text` | string | no | markdown-ish (**bold**) | თამარ, კონფერენციის ქეითერინგზე სამი შემოთავაზება მოვიდა. |
| `voice` | {dur, transcript} | no | voice message; dur in seconds | {dur:42,transcript:'…'} |
| `call` | {dur, recorded} | no | call record | {dur:312,recorded:true} |
| `img` | {name, label?, url?} | no |  | {name:'სუფრა-მენიუ.jpg',label:'მენიუს ფოტო'} |
| `file` | {name, size, url?} | no | size is a number from uploads but a display string ('1.4 MB') in seed data | {name:'ქეითერინგი-3-შემოთავაზება.pdf',size:'1.4 MB'} |
| `draft` | object | no | AI-extracted task draft attached to a voice message | {title:'ქეითერინგის კონტრაქტორის შერჩევა …',due:'2025-11-15',budget:4300} |
| `task` | string → Task.uid | no | task card link | FAC-2025-0203 |
| `reply` | Message (copy) | no | quoted message | {from:'u2',text:'…'} |
| `rx` | {[emoji]: User.id[]} | no | reactions; emojis 👍 ❤️ 😂 😮 ✅ 🙏 | {'👍':['u4','u5']} |
| `edited` | boolean | no |  | true |
| `deleted` | boolean | no | soft delete ('შეტყობინება წაიშალა') | false |
| `sys` | boolean | no | system line | true |
| `log` | boolean | no | agent log line in the jb thread | true |
| `chips` | string[] | no | agent suggestion chips | ['ჩემი გუნდის სტატისტიკა'] |
| `stats` | {total, over, aiN} | no | agent statistics card | {total:12,over:2,aiN:3} |
| `createdAt` | datetime | proposed |  | 2026-01-14T10:12:00Z |

Relationships:

- Message.threadId → Conversation.id
- Message.from → User.id
- Message.task → Task.uid
- Message.reply → Message.id (proposed FK instead of copy)

## Org knowledge

### UnitDuty

Source: `utms-orgknow.jsx:18-45 (OKN_SEED_UNITS)`; `utms-orgknow.jsx:378-388 (upload build)`

Functions of an org unit ('ერთეულების ფუნქციები'). Stored as `okn.units = {[OrgUnit.id]: string[]}`.

| field | type | required | enum / notes | sample value |
|---|---|---|---|---|
| `unitId` | string → OrgUnit.id | yes | map key | o-cs-lab |
| `duties` | string[] | yes |  | ['კომპიუტერული ლაბორატორიის აღჭურვილობის მოვლა, მიწოდება და შესყიდვის მოთხოვნები','ლაბორატორიული სამუშაოების განრიგი'] |

Relationships:

- UnitDuty.unitId → OrgUnit.id

### PersonDuty

Source: `utms-orgknow.jsx:46-62 (OKN_SEED_PEOPLE)`; `utms-orgknow.jsx:133-137 (okPerson)`; `utms-orgknow.jsx:389-406 (upload build)`

Employee duties ('თანამშრომლების მოვალეობები'), used to suggest/route the owner of AI tickets. Stored as `okn.people = {[User.id]: {title?, unit?, duties[]}}`.

| field | type | required | enum / notes | sample value |
|---|---|---|---|---|
| `userId` | string → User.id | yes | map key | u3 |
| `duties` | string[] | yes |  | ['მონაცემთა ანალიზის კურსების სწავლება', …] |
| `title` | string | no | overrides User.title | ასისტენტ-პროფესორი |
| `unit` | string → OrgUnit.id | no | overrides derived unit | o-cs-ds |

Relationships:

- PersonDuty.userId → User.id
- PersonDuty.unit → OrgUnit.id

### StrategyPlan

Source: `utms-orgknow.jsx:63-87 (OKN_SEED_STRAT)`; `utms-orgknow.jsx:94 (OK_ST)`; `utms-orgknow.jsx:407-430 (upload build)`; `utms-orgknow.jsx:148-150 (quarter dates)`

Strategy + action plan ('სტრატეგია და სამოქმედო გეგმა'): goal 'მიზანი' → objective 'ამოცანა' → action/activity 'ღონისძიება'. Sample only ('ნიმუში — not the real SEU strategy').

| field | type | required | enum / notes | sample value |
|---|---|---|---|---|
| `period` | string | yes |  | 2024–2030 |
| `goals[].code / name` | string | yes | goal | 1 / სწავლების ხარისხი და სტუდენტზე ორიენტირებული განათლება |
| `goals[].objectives[].code / name` | string | yes | objective | 1.1 / საგანმანათლებლო პროგრამების განვითარება |
| `…actions[].code` | string | yes | action code `g.o.n`; unique key used by Task.okLink | 1.1.1 |
| `…actions[].name` | string | yes |  | სილაბუსების ყოველწლიური განახლება შრომის ბაზრის მოთხოვნებით |
| `…actions[].unit` | string → OrgUnit.id | yes | responsible unit | o-cs |
| `…actions[].co` | string[] → OrgUnit.id | yes | co-executing units | ['o-qa'] |
| `…actions[].due` | string | yes | `YYYY-Qn` or `YYYY-MM-DD`; quarter end = deadline | 2026-Q1 |
| `…actions[].kpi` | string | yes | free text indicator | განახლებული სილაბუსების 100% |
| `…actions[].status` | enum | yes | planned 'დაგეგმილი' · in_progress 'მიმდინარე' · done 'შესრულებული' · at_risk 'რისკის ქვეშ' | in_progress |

Relationships:

- StrategyAction.unit / co[] → OrgUnit.id
- Task.okLink → StrategyAction.code (N:1)

Notes:

- Ticket↔action links: AI items store `task.okLink`; other tasks use `okn.links[uid]`, falling back to OKN_SEED_LINKS (utms-orgknow.jsx:89-93,152-157). Proposed: one nullable FK `task.strategy_action_id`.

### OrgKnowledgeVersion

Source: `utms-orgknow.jsx:104-121 (store, seed versions)`; `utms-orgknow.jsx:444-474 (okReadFile, okApply, okRestore)`; `utms-orgknow.jsx:304-309 (OK_COLS)`

Each import of a tab (structure · units · people · strategy) becomes a version; one is current per tab and older ones can be restored. Upload accepts CSV/JSON and XLSX/XLS/DOCX/PDF, all parsed in the browser (SheetJS, mammoth, pdf.js); tables map to rows like CSV, plain paragraphs become AI-knowledge entries (`kb`, applied with `src: 'doc'`). `.doc` is refused with an error. Older versions may still carry `sim: true` from the earlier simulated import. The preview (add/chg/del/warn lists) is shown before apply.

| field | type | required | enum / notes | sample value |
|---|---|---|---|---|
| `id` | string | yes | `v0-<tab>` seed, `v<timestamp>` | v0-strategy |
| `tab` | enum | yes | structure 'სტრუქტურა' · units 'ერთეულების ფუნქციები' · people 'თანამშრომლების მოვალეობები' · strategy 'სტრატეგია და სამოქმედო გეგმა' (map key) | strategy |
| `file` | string | yes | file name or seed label | SSO-ს საწყისი მონაცემები |
| `by` | string | yes | uploader DISPLAY NAME (not id) | სისტემა |
| `at` | date | yes |  | 2026-01-14 |
| `time` | string HH:MM | yes |  | 09:00 |
| `n` | integer | yes | row count | 11 |
| `seed` | boolean | no |  | true |
| `sim` | boolean | no | simulated extraction | true |
| `scope` | string \| null | no | per-unit / per-person upload target id | o-it |
| `data` | json | yes | full snapshot of the tab | {period:'2024–2030',goals:[…]} |
| `isCurrent` | boolean | derived | today: okn.cur[tab] = version id | true |

Relationships:

- OrgKnowledgeVersion.data snapshots OrgUnit[] | UnitDuty | PersonDuty | StrategyPlan

Notes:

- CSV/JSON column names per tab (OK_COLS): structure id,name,type,parent,head · units unit,unit_name,duty · people email,name,title,unit,duty · strategy goal_code,goal,objective_code,objective,action_code,action,unit,co_units,deadline,kpi,status. Georgian header aliases are accepted (OK_KEYS, utms-orgknow.jsx:269-275).

## Audit

### AuditLogEntry

Source: `utms-audit.jsx:4-17 (AL_CATS, AL_SEV, AL_SYS)`; `utms-audit.jsx:45-66 (store, seed 64 events, add at :60)`; `utms-audit.jsx:70-74 (utmsAuditUI: every toast becomes an event; called from utms-app.jsx:131)`; `utms-audit.jsx:82 (export row)`

System audit event (Administrator only). Hash-chained: `hash = FNV-1a(id + previous id)`. Supports pin, soft delete → trash, restore, purge, CSV/JSON export, and 'revert' when `rev = true`.

| field | type | required | enum / notes | sample value |
|---|---|---|---|---|
| `id` | string | yes | `EV-<seq>` | EV-184200 |
| `ts` | integer (epoch ms) | yes |  | 1768384800000 |
| `cat` | enum | yes | task 'ამოცანა' · cr 'Change Request' · user 'მომხმარებელი' · role 'როლი & წვდომა' · space 'სივრცე' · auth 'ავთენტიფიკაცია' · ai 'AI Gateway' · sys 'სისტემა' · audit 'ჟურნალი' · ui 'UI ქმედება' | task |
| `sev` | enum | yes | info 'ინფო' · warn 'გაფრთხილება' · crit 'კრიტიკული' | info |
| `action` | string | yes | Georgian description | სტატუსი შეიცვალა |
| `obj` | string | yes | object reference (task id, user login, space id, IP …) | UTMS-1042 |
| `before` | json \| null | yes |  | {status:'In Progress'} |
| `after` | json \| null | yes |  | {status:'Pending Review'} |
| `rev` | boolean | yes | revertible | true |
| `actor` | string | yes | User.id or `sys` | u1 |
| `ip` | string | yes |  | 10.24.8.41 |
| `dev` | string | yes | device/browser | Chrome · macOS |
| `hash` | string (8 hex) | yes |  | 9c1f02ab |
| `pinned` | boolean | yes | saved ('შენახული') | false |
| `deleted` | boolean | yes | in audit trash | false |
| `deletedAt` | integer (epoch ms) | no |  | 1768384800000 |
| `fresh` | boolean | no | UI highlight for new events | true |

Relationships:

- AuditLogEntry.actor → User.id

Notes:

- Sample object ids ('UTMS-1042', 'CR-218') do not match the task uid format used elsewhere.
- Deleting/purging audit entries contradicts the 'immutability (hash chain)' setting; decide on the server (append-only recommended).

### AuditPolicy

Source: `utms-audit.jsx:165 (pol state)`; `utms-audit.jsx:240-275 (settings UI)`

Audit log retention/export settings. React state only.

| field | type | required | enum / notes | sample value |
|---|---|---|---|---|
| `retention` | enum | yes | '5' · '7' · '10' years · 'inf' 'უვადოდ' (no limit) | 5 |
| `trash` | enum | yes | auto-purge of deleted entries after '7' · '30' · '90' days | 30 |
| `siem` | boolean | yes | SIEM streaming (syslog/CEF) | true |
| `archive` | boolean | yes | move >12 months to cold storage | true |
| `schedule` | enum | yes | auto export: off 'გამორთული' · daily 'ყოველდღე' · weekly 'ყოველკვირა' · monthly 'ყოველთვე' | weekly |
| `immut` | boolean | yes | hash-chain immutability | true |

## Dashboards & analytics

### DashboardLayout

Source: `utms-dashboard.jsx:93-98 (dbDefault)`; `utms-dashboard.jsx:124-131 (dbInitial)`; `utms-dashboard.jsx:186 (save)`; `utms-analytics.jsx:53-63 (defaultLayout, loadLayout)`; `utms-analytics.jsx:131-134 (save)`

A user's personal widget board. Same shape for dashboard and analytics (analytics adds `density`). Catalogues: DB_METRICS / DB_WIDGETS / DB_PRESETS (utms-dashboard.jsx:6-48) and AN_METRICS / AN_WIDGETS / AN_PRESETS (utms-analytics.jsx:7-51).

| field | type | required | enum / notes | sample value |
|---|---|---|---|---|
| `preset` | string | yes | preset id or `custom`. Dashboard: default 'სტანდარტული' · myday 'ჩემი დღე' · exec 'ხელმძღვანელობა' · coord 'კოორდინატორი' · lean 'მინიმალური' · admin 'სისტემური მიმოხილვა' · head 'დაქვემდებარებული ერთეული' · curator 'კურატორის ხედი'. Analytics: full 'სრული ხედი' · rector 'რექტორატი' · dean 'დეკანატი' · finance 'ფინანსური' · lean 'მინიმალური' | default |
| `metrics` | string[] | yes | metric ids (e.g. active, budget, ontime, overdue …) | ['active','budget','ontime','overdue'] |
| `widgets` | {id, size}[] | yes | size `half` \| `full` (some widgets fixed full) | [{id:'mytasks',size:'half'},{id:'portfolio',size:'full'}] |
| `spaces` | string[] → Space.id | yes | space filter | ['FAC.CS','FAC.BIZ','ADM','RES'] |
| `density` | enum | no | analytics only; only value in code is `comfort` (utms-analytics.jsx:58) | comfort |

Relationships:

- DashboardLayout.userId → User.id (+ role for dashboard)
- widgets/metrics restricted by role (`roles` on catalogue items)

### SavedView

Source: `utms-dashboard.jsx:103-112 (DB_SEED_VIEWS, dbNormScope)`; `utms-analytics-views.jsx:28-56 (AN_SEED_VIEWS, AN_SCOPES)`; `utms-analytics.jsx:104-129 (commit/copy/delete/patch/revoke)`

Named, shareable layout for dashboard (`dv-*`) or analytics (`v-*`). Share link text: 'utms.seu.edu.ge/dashboard/v/&lt;id&gt;' and '…/analytics/v/&lt;id&gt;'.

| field | type | required | enum / notes | sample value |
|---|---|---|---|---|
| `id` | string | yes | `v-<base36 time>` / seed ids | v-dean-std |
| `name` | string | yes |  | დეკანატის სტანდარტი |
| `owner` | string → User.id | yes |  | u2 |
| `scope` | enum | yes | private 'მხოლოდ მე' (only me) · space 'სამუშაო სივრცე' (shared with people / space) · org 'მთელი უნივერსიტეტი' (whole university). Legacy `role`→org and `people`→space are normalised (utms-dashboard.jsx:111) | org |
| `roles` | string[] | yes | roles the view is offered to (AN_ROLES ids) | ['Dean','Curator'] |
| `sharedWith` | string[] → User.id | yes |  | ['u1','u4'] |
| `updated` | string (display) | yes |  | 12 იან. 2026 |
| `layout` | DashboardLayout | yes |  | {preset:'custom',metrics:[…],widgets:[…],spaces:[…]} |
| `kind` | enum | proposed | dashboard \| analytics (today: separate stores) | analytics |

Relationships:

- SavedView.owner → User.id
- SavedView.sharedWith[] → User.id
- RoleDefault.ref → SavedView.id when kind = view

### RoleDefault

Source: `utms-dashboard.jsx:117-123 (dbLoadRoleDefaults)`; `utms-analytics-views.jsx:20-25 (loadRoleDefaults)`

Administrator-set default layout per role for dashboard and analytics.

| field | type | required | enum / notes | sample value |
|---|---|---|---|---|
| `roleId` | string | yes | AN_ROLES id (Administrator, Rector, Dean, Finance, Curator, Stakeholder) | Dean |
| `kind` | enum | yes | `preset` \| `view` | preset |
| `ref` | string | yes | preset id or SavedView.id | head |

Relationships:

- RoleDefault.ref → SavedView.id | preset id

### SeenShares

Source: `utms-dashboard.jsx:114-116,182`; `utms-analytics-views.jsx:45-46`; `utms-analytics.jsx:129`

Ids of shared views the user has already seen (drives the 'new shared view' badge).

| field | type | required | enum / notes | sample value |
|---|---|---|---|---|
| `ids` | string[] → SavedView.id | yes |  | ['dv-fin'] |

Relationships:

- SeenShares.userId → User.id (proposed)

### SemesterSnapshot

Source: `utms-analytics.jsx:471-475 (AN_SNAPS static)`

Historic semester benchmark ('სემესტრული Snapshot-ები'). Hard-coded; a real system needs a snapshot job.

| field | type | required | enum / notes | sample value |
|---|---|---|---|---|
| `id` | string | yes |  | S-2025-S |
| `label` | string | yes |  | გაზაფხული 2025 |
| `date` | string | yes | close date or 'მიმდინარე' (current) | 30 ივნ. 2025 |
| `live` | boolean | yes |  | false |
| `tasks` | integer | yes |  | 12 |
| `budget` | number (GEL) | yes |  | 142800 |
| `util` | integer % | yes | budget utilisation | 91 |
| `on` | integer % | yes | on-time rate | 82 |

## Settings

### VoiceModeSettings

Source: `utms-voice.jsx:26-42 (VC_MODES, vcModes, vcSetModes)`; `utms-settings.jsx:472 (VcModesCard in AI Gateway)`

Which voice-conversation engines are enabled and the default. Persisted in `utms.voice.modes.v1`.

| field | type | required | enum / notes | sample value |
|---|---|---|---|---|
| `claude` | boolean | yes | mode 'Claude' — Claude thinks and speaks | true |
| `gemini` | boolean | yes | mode 'Gemini' — Gemini thinks and speaks | true |
| `hybrid` | boolean | yes | mode 'ჰიბრიდი' (hybrid) — Claude thinks, Gemini speaks | true |
| `def` | enum | yes | default mode; auto-moved to the first enabled mode | hybrid |

Relationships:

- system-wide (Administrator)

### AiGatewaySettings

Source: `utms-settings.jsx:430-505 (AIGatewayPanel)`

AI gateway configuration. React state only (not persisted); the provider is 'not yet selected'.

| field | type | required | enum / notes | sample value |
|---|---|---|---|---|
| `provider` | enum | yes | tbd 'ჯერ არ არის შერჩეული' (not selected) · a 'Provider A (Self-hosted LLM)' · b 'Provider B (EU API)' · c 'Provider C (GE on-prem)' | tbd |
| `residency` | enum | yes | eu_ge 'ევროპა / საქართველო' · ge 'მხოლოდ საქართველო' · eu 'მხოლოდ ევროპა' | eu_ge |
| `rate` | integer (req/s) | yes | system rate limit, FIFO queue | 10 |
| `timeout` | integer (s) | yes | fallback after timeout | 10 |
| `privacy` | boolean | yes | PII anonymisation; mandatory, locked on | true |
| `injection` | boolean | yes | prompt-injection filter | true |
| `fallback` | boolean | yes | CRUD keeps working if AI is down | true |
| `features` | {title, on}[] | yes | Prompt-to-Task, Intelligent Copilot, Predictive Analytics, Change Request Justification, Smart Tags + Fuzzy Search | […] |

Notes:

- The product doc (utms.md) names DeepSeek as the AI engine; the code names no vendor in the gateway and Claude/Gemini only for voice modes.

### Session

Source: `utms-settings.jsx:39-43 (MePanel sessions)`; `utms-settings.jsx:1040-1066 (SecurityPanel)`

Login session list shown in the profile. Hard-coded sample.

| field | type | required | enum / notes | sample value |
|---|---|---|---|---|
| `d` | string | yes | device | Chrome · macOS |
| `ip` | string | yes |  | 10.24.8.41 |
| `t` | string (display) | yes |  | ახლა — მიმდინარე სესია |
| `now` | boolean | no | current session | true |
| `id / userId / createdAt / lastSeenAt / expiresAt` | — | proposed | idle timeout default 60 min in SecurityPanel | — |

Relationships:

- Session.userId → User.id (proposed)

### DatasetMode

Source: `utms-dataset.jsx:3-28 (DS_MODES, DS_ERRORS, setDataset)`

Prototype-only test switch (profile menu 'მონაცემები · ტესტი'). Not part of the product; listed because its error simulation defines the expected error UX.

| field | type | required | enum / notes | sample value |
|---|---|---|---|---|
| `mode` | enum | yes | normal 'ნორმალური' · x150 '150 ამოცანა' · x300 '300 ამოცანა' · empty 'ცარიელი' · error 'შეცდომა' | normal |
| `err` | enum | no | network 'კავშირი' (ERR_NETWORK) · server '500' (HTTP 500) · forbidden '403' (HTTP 403) · timeout 'ვადა' (TIMEOUT 30s) | network |

## localStorage keys

Found by searching all `utms-*.jsx`, `*.js` and `*.html` files for `localStorage` and `'utms.` strings. There is no `sessionStorage` or IndexedDB use. All JSON keys are read with `try { JSON.parse(...) } catch {}` and fall back to seed data on any error.

| key | read / written in | what it stores | shape | replacement on a real server |
|---|---|---|---|---|
| `utms.theme.v1` | utms-app.jsx:5,11,106; UTMS Dashboard.html:22 (pre-paint script) | UI theme | string `light` · `dark` · `dim` · `skeuo` | user preference `theme`; keep a client copy so the pre-paint script can avoid a flash |
| `utms.side.wide.v1` | utms-app.jsx:8-9,40 | sidebar expanded | `'1'` / `'0'` | keep client-side (device UI state) |
| `utms.onboarded.v1` | utms-onboarding.jsx:5-7; removed by 'ტურის გაშვება' (start tour) utms-settings.jsx:65 | onboarding tour finished | `'1'` | user preference / `user.onboardedAt` |
| `utms.dataset.v1` | utms-dataset.jsx:3,21-27 | test data mode | `normal` · `x150` · `x300` · `empty` · `error` | drop (prototype-only test switch) |
| `utms.dataset.err.v1` | utms-dataset.jsx:3,23,26 | simulated error type | `network` · `server` · `forbidden` · `timeout` | drop |
| `utms.share.v1` | utms-share.jsx:7,70-76,87,151 (saved on every change and on `pagehide`; only when dataset = normal, :10) | whole sharing/assistant store | `{v:1, seq, actAs, whose, protect:{[userId]:bool}, auto:{[userId]:bool}, links:ShareLink[], log:ShareActivity[] (≤300), notifs:Notification[] (≤120), backups:Backup[] (≤14/user), tasks:{[uid]:Task}}` | tables `share_link`, `notification`, `backup`; `log` → `audit_log`; `protect`/`auto` → user preferences; `tasks` is an overlay of edited tasks and disappears (tasks live in `task`); `actAs` is prototype impersonation → drop; `whose` ('whose work am I viewing') → client state / query parameter |
| `utms.okn.v1` | utms-orgknow.jsx:17,104-109 | org knowledge | `{units:{[orgUnitId]:string[]}, people:{[userId]:{title?,unit?,duties[]}}, strat:{period, goals[]}, links:{[taskUid]:actionCode\|null}, ver:{[tab]:Version[]}, cur:{[tab]:versionId}}` | tables `unit_duty`, `person_duty`, `strategy_goal/objective/action`, `org_knowledge_version`; `links` → `task.strategy_action_code` |
| `utms.org.v1` | utms-voice.jsx:69,83-84 | org structure tree | `OrgUnit[]` | table `org_unit` (synced from SSO/HR, editable by upload) |
| `utms.kb.v1` | utms-voice.jsx:45,54-55 | shared AI knowledge facts | `KnowledgeEntry[]` | table `knowledge_entry` (plus embeddings if retrieval is used) |
| `utms.notif.read.v1` | utms-shared.jsx:464-468 | read notification ids | `string[]` | `notification_recipient.read_at` |
| `utms.voice.modes.v1` | utms-voice.jsx:35-40 | enabled voice modes + default | `{claude:bool, gemini:bool, hybrid:bool, def:'claude'\|'gemini'\|'hybrid'}` | system setting (AI gateway), Administrator only |
| `utms.ms.pane` | utms-messenger.jsx:616-617 | messenger side pane tab | `'ch'` (chats) / `'tk'` (tickets) | keep client-side |
| `utms.ms.info` | utms-messenger.jsx:622-623 | messenger info panel open | `'1'` / `'0'` | keep client-side |
| `utms.dashboard.layout.v2.<role>` | utms-dashboard.jsx:2,126,186 | personal dashboard layout per role | `DashboardLayout` `{preset, metrics[], widgets[{id,size}], spaces[]}` | table `user_layout` (user, kind = dashboard, role) |
| `utms.dashboard.layout.v2.` (no role suffix) | utms-dashboard.jsx:99 (`dbLoad`) | — | — | dead code: `dbLoad` reads the bare prefix and is never called; ignore |
| `utms.dashboard.roledefaults.v2` | utms-dashboard.jsx:4,117-123 | default dashboard per role | `{[roleId]: {kind:'preset'\|'view', ref}}` | table `role_default` (kind = dashboard), Administrator only |
| `utms.dashboard.views.v1` | utms-dashboard.jsx:3,112-113 | saved / shared dashboard views | `SavedView[]` | tables `saved_view` (kind = dashboard) + `saved_view_share` |
| `utms.dash.seenshares.v1` | utms-dashboard.jsx:114-116,182 | shared dashboard views already seen | `string[]` (view ids) | `saved_view_share.seen_at` per recipient |
| `utms.analytics.layout.v1` | utms-analytics.jsx:4,61,102,133 | personal analytics layout (NOT per role) | `DashboardLayout` + `density` | table `user_layout` (kind = analytics) |
| `utms.analytics.roledefaults.v1` | utms-analytics-views.jsx:4,20-25 | default analytics per role | `{[roleId]: {kind, ref}}` | table `role_default` (kind = analytics) |
| `utms.analytics.views.v1` | utms-analytics-views.jsx:3,40-44 | saved / shared analytics views | `SavedView[]` | tables `saved_view` (kind = analytics) + `saved_view_share` |
| `utms.analytics.seenshares.v1` | utms-analytics-views.jsx:5,45-46 | shared analytics views already seen | `string[]` | `saved_view_share.seen_at` |

Not part of the app: `deck-stage.railVisible` and `deck-stage.railWidth` (deck-stage.js:629,926,974,1226) belong to the presentation decks (`UTMS Deck*.html`).

Data that is NOT persisted at all (lost on reload) and needs server storage: tasks and their comments, files, KPI records and activity log (except tasks touched by the sharing feature, which are copied into `utms.share.v1`), users and invites, groups, AI ticket policy, spaces and the space trash, messenger threads and messages, AI assistant history, audit log and audit policy, AI gateway settings, archive policy.

## Gaps and inconsistencies found in the code

- **Budget rule not implemented.** utms.md says the sum of sub-task budgets may not exceed the parent's; no code checks it (only a hint string, utms-ai.jsx:409). `Space.limit` is collected and never used.
- **Parent dates not derived.** utms.md says parent dates are computed from children; the code does not do this.
- **Hierarchy depth.** utms.md describes 3 levels; data has 2; the UI allows unlimited nesting (utms-views.jsx:1095).
- **Change Request has no data.** `pending_cr` is only a status; there is no record of what change was requested (utms-views.jsx:15-45).
- **Two role vocabularies.** RBAC roles (Administrator, Head, Author, Owner, Curator, Stakeholder) vs analytics/dashboard role defaults (Administrator, Rector, Dean, Finance, Curator, Stakeholder; utms-analytics-views.jsx:9-16).
- **Hard-coded current user `u1`** in seven modules (see User notes).
- **IDs generated in the browser.** Task uids use `UTMS_TASKS.length + 1` plus a collision loop (utms-actions.jsx:11-16, utms-views.jsx:1323-1327, utms-messenger-core.jsx:112-118); the messenger variant adds an arbitrary `+ 41` offset. The server must allocate uids (per space prefix and year).
- **`quick` flag** is read (utms-drafts.jsx:22) but never set.
- **Backup kind `file`** has a label but is never created (utms-share.jsx:891).
- **Mixed size types.** `Message.file.size` is a number for uploads and a display string ('1.4 MB') in seed data (utms-messenger.jsx:257 vs utms-messenger-x.jsx:81).
- **Audit sample ids** ('UTMS-1042', 'CR-218') do not match the real uid format; audit entries can be deleted although the log claims hash-chain immutability.
- **User.dept is a name, not an id**, and is matched by string against OrgUnit names and AI policy rules `d:<dept>`.
- **OrgKnowledgeVersion.by** stores a display name, not a user id (utms-orgknow.jsx:446).
- **AI engine.** utms.md names DeepSeek; the gateway panel names no vendor, and voice modes name Claude and Gemini.
