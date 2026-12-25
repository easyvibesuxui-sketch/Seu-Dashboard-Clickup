# API proposal

> **PROPOSAL — this API does not exist.** The SEU UTMS prototype has no backend: every screen reads and writes in-memory JavaScript objects and `localStorage`. The resources and endpoints below are *derived from what the prototype's UI does* (each row names the UI action and its `file:line`) so that backend and frontend developers can agree on a contract. Names, shapes and rules are recommendations to be reviewed, not a description of an existing service. Entity shapes refer to [11-data-model.md](11-data-model.md); the machine-readable skeleton is `docs/handoff/api/openapi.yaml`.

## Conventions

- **Base URL:** `https://<host>/api/v1`. JSON request and response bodies, UTF-8 (Georgian text everywhere).
- **Authentication:** university SSO (the prototype references SSO and SCIM sync, utms-audit.jsx:33,39; profile is 'IdP-დან სინქრონიზებული', synced from IdP, utms-settings.jsx:47). The browser gets an `HttpOnly` session cookie; service clients may use a bearer token. Every request is evaluated for the *session's* user. The prototype's hard-coded `u1` and the role switcher (utms-app.jsx:43) must not exist in production; the demo 'act as' feature (`SH.actAs`, utms-share.jsx:1037) is dropped.
- **Identifiers:** keep the human task id `uid` (`FAC-2025-0184`, sub-task `FAC-2025-0184.2`) as the public key, but the server allocates it (per space prefix and year, in a transaction). Other ids are opaque strings; the server generates them.
- **Timestamps:** ISO-8601 UTC (`2026-01-14T10:40:00Z`); dates as `YYYY-MM-DD`. The client formats Georgian display strings such as 'დღეს · 12:30'.
- **Money:** integer GEL (₾), field names as in the prototype (`budget`, `spent`).
- **Partial updates:** `PATCH` with only changed fields (the UI auto-saves on blur, utms-task-panels.jsx:111). Task writes require `If-Match: <ETag>`; a stale ETag returns `412 PRECONDITION_FAILED`.
- **Idempotency:** `POST` endpoints that create items from AI output (`/conversations/{id}/ai-tickets`, `/voice/sessions/{id}/agreement`, `/assistant/proposals/{id}/apply`) accept an `Idempotency-Key` header, so a retry does not create duplicates.
- **Audit:** every mutating call writes an `AuditLogEntry` (category, severity, before/after) on the server. The prototype records *toasts* as audit events (utms-audit.jsx:70-74); the server records the actual change instead.

## Roles and authorization

Roles come from `ROLE_PERMS` (utms-data.jsx:377-397). The server enforces them; the client only hides buttons.

| role | edit scope | add sub-task | add KPI | delete | data scope (dashboard / lists) |
|---|---|---|---|---|---|
| Administrator 'ადმინისტრატორი' | all tasks | yes | yes | yes | `system` — everything |
| Head 'სამსახურის უფროსი / დეკანი' (head / dean) | none | no | no | no | `subordinates` — drafts and tasks of people under them (manager chain via `User.mgr`) |
| Author 'ავტორი' | own drafts until approved | yes | yes | own drafts | `own` |
| Owner 'ძირ. შემსრულებელი' (main executor) | tasks where `owner = me` | no | yes | no | `own` |
| Curator 'კურატორი' | none (decides approvals and CRs) | no | no | no | `curated` — tasks they curate + their executors |
| Stakeholder 'ჩართული მხარე' (involved party) | none (read + comment) | no | no | no | `own` |

Extra rules the server must apply (all found in the prototype):

1. **Read access** to a task: caller is owner, curator, stakeholder (directly or through a group), line manager, in the role scope above, or has an active `ShareLink` with `see[account] = 'on'` (utms-data.jsx:333-334, utms-share.jsx:159-164). Space isolation (`Space.isolation`) further limits it.
2. **Assistant edits:** a user with `ShareLink.edit[account] = true` may create and edit in that account; `account` = grantor, `createdBy` = assistant (utms-share.jsx:312-334).
3. **Delete:** archived items cannot be deleted; non-drafts need a reason; deleting in someone else's protected account creates a `DeleteRequest` instead (utms-actions.jsx:69-97, utms-share.jsx:338-370).
4. **Archive / unarchive / restore from archive:** Administrator only (utms-actions.jsx:82-86).
5. **AI tickets:** Administrator always; others need an `AiTicketPolicy` that allows the source (`chat`, `voice`, `call`, `detail`, `conv`) and every target person (`u:`, `g:`, `d:`, `*`) (utms-data.jsx:451-481, utms-messenger-core.jsx:129-138). A denial returns `403 AI_POLICY_DENIED` with the Georgian reason text.
6. **Groups** may only be stakeholders, never owners (utms-data.jsx:20-21).
7. **Curator ≠ owner** on creation (utms-views.jsx:1330).

## Task status state machine

`POST /tasks/{uid}/transitions` is the only way to change `status`. The table merges the dedicated buttons and the Kanban rules (`KAN_MOVES`, utms-views.jsx:645-650). The prototype's free status dropdown (utms-task-panels.jsx:43-55) should become an Administrator-only override with a mandatory reason.

| from | to | allowed caller | server side effects |
|---|---|---|---|
| `draft` 'პროექტი' | `pending` 'შესრულების მოლოდინში' | owner / author / Administrator | for quick drafts: title, owner, end ≥ today required; set `ticketed`; remove `draft` |
| `pending` | `in_progress` 'მიმდინარე' | owner | `start` = today |
| `in_progress` | `pending_review` 'დამტკიცების მოლოდინში' | owner | `end` = today; `reviewStage` = 1; notify curator |
| `in_progress` | `pending_cr` 'ცვლილების მოლოდინში' | owner | create `ChangeRequest` (proposed); notify curator |
| `in_progress` | `suspended` 'შეჩერებული' | owner | — |
| `suspended` | `in_progress` | owner | — |
| `pending_review` | `approved` 'დამტკიცებული' | curator (cross-space sub-task: stage 1 parent owner review, stage 2 parent curator approval) | `progress` = 100, `approvedAt` = today; parent roll-up; start archive grace period |
| `pending_review` | `in_progress` | curator | rejection note |
| `pending_cr` | `in_progress` | curator | approve: apply the CR change; reject: no change |
| `approved` | `in_progress` / `pending_review` | Administrator via archive restore | `restored`, `rollupOff` |

Anything else returns `409 INVALID_TRANSITION` with the allowed targets.

## Hierarchy and budget validation

- Sub-tasks: `POST /tasks/{uid}/children`; uid `<parent>.<n>`; inherits `curator` from the parent (utms-views.jsx:856-866). The product doc (utms.md) defines three levels (task → sub-task → small task 'მცირე ამოცანა'); the server should enforce `depth ≤ 3`.
- Cross-space: a child in another space keeps the parent's curator and adds the child owner's line manager as a read-only informed party (utms-data.jsx:348-352).
- Budget (rule from utms.md, not implemented in the prototype): on create/update of a child or a parent budget, reject with `422 BUDGET_EXCEEDS_PARENT` when Σ child `budget` > parent `budget`. Optional: Σ root budgets in a space ≤ `Space.limit`. `GET /tasks/{uid}/budget` returns the computed totals.
- Dates: children must lie within the parent's `start`–`end` (the SubTaskAdd form defaults to them); the doc says parent dates are derived from children — decide whether the server recomputes them or validates them.
- Roll-up: when all children are approved, the parent is approved automatically (utms-archive.jsx:26-35).

## Error model

All errors use one JSON body (`application/problem+json` style):

```json
{
  "error": {
    "code": "INVALID_TRANSITION",
    "status": 409,
    "message": "სტატუსის ეს ცვლილება დაუშვებელია",
    "details": { "from": "approved", "allowed": [] },
    "requestId": "req_01HZX…"
  }
}
```

The prototype's test switch (utms-dataset.jsx:11-20) simulates four failures and defines the UX for each. The real API must produce the matching conditions:

| prototype code | meaning | API behaviour | client UX (from prototype) |
|---|---|---|---|
| `ERR_NETWORK` 'კავშირი' (connection) | no connection to the server | (transport failure, no body) | full-page state 'სერვერთან კავშირი ვერ დამყარდა' (could not reach the server), retry button; data is not lost |
| `HTTP 500` | server error | `500 INTERNAL` with `requestId` | 'სერვერზე მოხდა შეცდომა' (server error), retry; contact IT if it persists |
| `HTTP 403` | no access for the role | `403 FORBIDDEN` (or a specific code below) | 'ამ გვერდზე წვდომა არ გაქვს' (no access to this page), button 'წვდომის მოთხოვნა' (request access), no retry |
| `TIMEOUT 30s` 'ვადა' (timeout) | server too slow | gateway returns `504 TIMEOUT` after 30 s; clients abort at 30 s | 'პასუხის მოლოდინის დრო ამოიწურა' (timed out), retry or narrow the filter |
| `HTTP 404` | task not found (utms-dataset.jsx:149-157) | `404 NOT_FOUND` | 'ამოცანა ვერ მოიძებნა' (task not found) with links to the list and the archive |

Domain error codes:

| HTTP | code | when |
|---|---|---|
| 400 | `VALIDATION_FAILED` | field errors in `details.fields` (e.g. title empty, `end` in the past, note < 3 chars) |
| 401 | `UNAUTHENTICATED` | no or expired session |
| 403 | `FORBIDDEN` / `AI_POLICY_DENIED` / `BACKUP_OTHER_USER` | role or policy denies the action |
| 404 | `NOT_FOUND` | unknown id or not visible to the caller |
| 409 | `INVALID_TRANSITION` / `DUPLICATE` / `SHARE_EXISTS` / `ARCHIVED_READ_ONLY` / `PENDING_DELETE` | state conflicts (e.g. duplicate email on invite, deleting an archived item, a delete request already open) |
| 412 | `PRECONDITION_FAILED` | stale `If-Match` |
| 413 | `FILE_TOO_LARGE` | upload limit |
| 415 | `UNSUPPORTED_FILE` | upload type not allowed |
| 422 | `BUDGET_EXCEEDS_PARENT` / `AGREEMENT_INCOMPLETE` / `BACKUP_INVALID` / `IMPORT_INVALID` | business rule failures |
| 429 | `RATE_LIMITED` | AI gateway limit (default 10 req/s system-wide, utms-settings.jsx:487-490); `Retry-After` header |
| 503 | `AI_UNAVAILABLE` | AI provider down or gateway timeout (default 10 s); CRUD keeps working ('Fallback', utms-settings.jsx:484-486) |
| 504 | `TIMEOUT` | request exceeded 30 s |

## Pagination, filtering, sorting

- **Lists of records** (`/tasks`, `/drafts`, `/archive`, `/users`, `/knowledge`): page-based, `page` (1-based) and `pageSize` (default **20**, the prototype's `LIST_PAGE`, utms-views.jsx:534; max 200). Response: `{items, page, pageSize, total}`. The prototype is tested with 150 and 300 tasks (utms-dataset.jsx:107-108); the list must stay fast at that size and beyond.
- **Feeds** (`/notifications`, `/conversations/{id}/messages`, `/audit/events`, `/tasks/{uid}/activity`, `/tasks/{uid}/comments`, `/shares/activity`): cursor-based, `cursor` + `limit` (default 50). Response: `{items, nextCursor}`.
- **Filtering:** repeatable query parameters (`status=pending&status=in_progress`). Sorting: `sort=end,-priority`.
- **Grouping** (List view groups by status, space, owner, priority; utms-views.jsx:232-240) is done in the client on the page it has, or by the server with `groupBy` returning group counts.

## Realtime

The prototype synchronises views with window events (`utms:nread`, `utms:share`, `utms-audit`, `utms-spaces`, utms-shared.jsx:468, utms-share.jsx:77, utms-audit.jsx:59, utms-settings.jsx:243) and an in-memory messenger store (`msEmit`, utms-messenger-core.jsx:21). On a server:

- **Notifications:** `GET /notifications/stream` (Server-Sent Events). Events: `notification.created`, `notification.read` (keeps bell and page in sync across tabs), `task.updated` (with `uid` and ETag, so open task cards refresh), `share.changed`, `deleteRequest.changed`. Reconnect with `Last-Event-ID`. Fallback: poll `/notifications/unread-count` every 60 s.
- **Messenger:** one WebSocket `GET /messenger/stream` for `message.created/updated/deleted`, `reaction`, `typing`, `presence`, `read`, and agent deltas.
- **AI streaming:** `/assistant/chat` and `/agent/messages` respond with `text/event-stream` (`delta` for text, `block` for structured cards and proposals, `done`, `error`). The client shows the thinking state until the first event (the prototype fakes 460 ms, utms-ai.jsx:569-588).
- **Voice:** `/voice/sessions` returns a WebRTC or WebSocket transport for audio both ways; the prototype uses the browser Web Speech API (utms-voice.jsx:116-123).

## Files and extraction

- Task attachments: `multipart/form-data`, stored in object storage, downloaded through short-lived signed URLs. Keep version history (`ver`, `history[]`).
- Org knowledge imports accept CSV and JSON (parsed synchronously) and XLSX / XLS / DOCX / PDF (the prototype parses them in the browser, `okReadDoc` in utms-orgknow.jsx; production should run the same extraction on the server, plus OCR for scanned PDFs). Imports always produce a preview (`add`, `chg`, `del`, `warn`) that an Administrator applies; applying creates a version that can be restored.
- Backups: JSON file `{format:'utms-backup', version:1, user, kind, createdAt, counts, items}`; uploads are validated for format, item shape and owner (utms-share.jsx:451-473).

## Endpoints

Roles column: "Any" means any signed-in user (row-level rules above still apply). "PROPOSED" in the purpose marks endpoints for behaviour the prototype does not have at all.

### Auth & session

| method | path | purpose | request | response | roles | UI action (prototype) |
|---|---|---|---|---|---|---|
| `GET` | `/auth/sso/login` | Start SSO login (redirect to the university IdP) | query `returnTo` | 302 to IdP | public | not in prototype (audit sample 'წარმატებული შესვლა (SSO)', utms-audit.jsx:33) |
| `GET` | `/auth/sso/callback` | IdP callback; creates session cookie, provisions/updates the user (SCIM/JIT) | IdP params | 302 to app; `Set-Cookie` | public | — |
| `POST` | `/auth/logout` | End the current session | — | 204 | Any | profile menu → logout |
| `GET` | `/me` | Current user, role, effective permissions, data scope, preferences | — | `{user: User, role: Role, permissions, scope, preferences: UserPreferences}` | Any | app boot; replaces hard-coded `u1` (utms-task-panels.jsx:4) and role switcher |
| `PATCH` | `/me/preferences` | Update own preferences (theme, notifications, start page, onboarding done, delete protection, auto backup) | partial `UserPreferences` + `{onboarded?, deleteProtection?, autoBackup?}` | `UserPreferences` | Any (self) | MePanel toggles (utms-settings.jsx:34-38); theme picker (utms-app.jsx:106); tour (utms-onboarding.jsx:7); 'წაშლა მხოლოდ ჩემი დასტურით' (utms-share.jsx:309); auto backup toggle (utms-share.jsx:983) |
| `GET` | `/me/sessions` | Active sessions of the current user | — | `Session[]` | Any (self) | MePanel sessions list (utms-settings.jsx:39-43,116) |
| `DELETE` | `/me/sessions/{sessionId}` | Sign out another session | — | 204 | Any (self) | MePanel session row |

### Users, groups & roles

| method | path | purpose | request | response | roles | UI action (prototype) |
|---|---|---|---|---|---|---|
| `GET` | `/users` | People directory and pickers | query `q, role, dept, active, pending, page, pageSize` | `Page<User>` | Any (Admin sees email/pending) | UsersPanel (utms-settings.jsx:663); owner/stakeholder pickers (CreateTaskModal utms-views.jsx:1288) |
| `GET` | `/users/{userId}` | One user with title, dept, manager | — | `User` | Any | avatars / profile popovers |
| `POST` | `/users/invitations` | Invite a person (pending until confirmed); duplicate email → 409 | `{name, email, title, dept, role}` | 201 `User` (pending) | Administrator | InviteModal (utms-settings.jsx:547-680) |
| `POST` | `/users/{userId}/invitation/confirm` | Confirm a pending invitation | — | `User` | Administrator | UsersPanel confirm (utms-settings.jsx:691) |
| `PATCH` | `/users/{userId}` | Change role, active flag, title, dept, manager (audited, severity crit for role) | partial `{role, active, title, dept, mgr}` | `User` | Administrator | UsersPanel role select / toggle (utms-settings.jsx:690) |
| `GET` | `/groups` | User groups with member ids | — | `Group[]` | Any | GroupsPanel (utms-groups.jsx:240); stakeholder picker |
| `POST` | `/groups` | Create a static group | `{name, desc, color, members[]}` (≥1 member) | 201 `Group` | Administrator | GroupsPanel editor (utms-groups.jsx:150) |
| `PATCH` | `/groups/{groupId}` | Rename / recolour / change members (members ignored for dynamic group) | partial `Group` | `Group` | Administrator | GroupsPanel editor |
| `DELETE` | `/groups/{groupId}` | Delete a group (not allowed for dynamic `g-all`) | — | 204 / 409 | Administrator | GroupsPanel delete (utms-groups.jsx:325) |
| `GET` | `/roles` | RBAC matrix (scope, addSub, addKpi, remove) and role defaults | — | `Role[]` | Any | RBACPanel (utms-settings.jsx:856); locked-banner reasons (utms-data.jsx:431) |
| `PUT` | `/roles/{roleKey}` | Update one role's permissions (audited 'RBAC მატრიცა განახლდა') | `Role` permission flags | `Role` | Administrator | RBACPanel |
| `GET` | `/ai-ticket-policies` | Who may create AI tickets, from which sources, for whom | — | `AiTicketPolicy[]` | Administrator (read: Any for own entry) | AiAccessPanel (utms-groups.jsx:430) |
| `PUT` | `/ai-ticket-policies/{userId}` | Add/replace a manager's AI-ticket rights (src ≥ 1) | `{src[], to[]}` | `AiTicketPolicy` | Administrator | AiAccessPanel add / set targets / flip source (utms-groups.jsx:448-454) |
| `DELETE` | `/ai-ticket-policies/{userId}` | Remove AI-ticket rights | — | 204 | Administrator | AiAccessPanel remove (utms-groups.jsx:455) |
| `GET` | `/organizations` | Tenants the user may switch to | — | `Organization[]` | Any | OrgSwitcher (utms-shared.jsx:236) |

### Spaces & org units

| method | path | purpose | request | response | roles | UI action (prototype) |
|---|---|---|---|---|---|---|
| `GET` | `/spaces` | Work spaces (active + inactive) | query `includeInactive` | `Space[]` | Any | SpacesPanel (utms-settings.jsx:338); every space filter/select |
| `POST` | `/spaces` | Create a space (id unique, upper-case, optional parent prefix) | `{id, parentId?, name, color, curator, limit, isolation, active}` | 201 `Space` | Administrator | NewSpaceDrawer (utms-settings.jsx:204-252) |
| `PATCH` | `/spaces/{spaceId}` | Edit name, colour, curator, isolation, active | partial `Space` | `Space` | Administrator | NewSpaceDrawer edit (utms-settings.jsx:240-246) |
| `DELETE` | `/spaces/{spaceId}` | Soft-delete a space (to trash); 409 if it still has active tasks (proposed) | — | 204 | Administrator | SpacesPanel delete (utms-settings.jsx:345) |
| `GET` | `/org/units` | Organization tree (flat list with parent ids) | query `includeMembers` | `OrgUnit[]` | Any | OrgPanel (utms-voice.jsx:590); okTreeOrder |
| `POST` | `/org/units` | Add a unit (src = manual) | `{name, head, parent?, kind?}` | 201 `OrgUnit` | Administrator | OrgPanel add (utms-voice.jsx:617-620) |
| `PATCH` | `/org/units/{unitId}` | Rename, change head, move | partial `OrgUnit` | `OrgUnit` | Administrator | OrgPanel edit (utms-voice.jsx:622-626) |
| `DELETE` | `/org/units/{unitId}` | Delete a unit; children move up to its parent | — | 204 | Administrator | OrgPanel delete (utms-voice.jsx:629-633) |

### Tasks

| method | path | purpose | request | response | roles | UI action (prototype) |
|---|---|---|---|---|---|---|
| `GET` | `/tasks` | Task list for List / Kanban / Gantt / Calendar, scoped by role | query `status[], space[], owner, curator, priority, source=all\|ai\|manual, parent=root\|<uid>, account (whose work), state=active\|grace\|archived\|deleted, from, to, q, sort, page, pageSize (default 20)` | `Page<Task>` (without comments/files/log) | Any (server applies scope: system/curated/subordinates/own + space isolation) | TasksView (utms-views.jsx:248); AI tickets page (utms-views.jsx:261); ListView page size 20 (utms-views.jsx:534); 'ვისი სამუშაო' switcher (utms-share.jsx:530) |
| `POST` | `/tasks` | Create a task (status draft) or quick-add in a list group; server allocates uid | `TaskCreate` `{title, space, owner, curator ≠ owner, stakeholders[], start, end, budget, kpi, tags[], desc, priority, status?}` | 201 `Task` | Administrator, Author, Owner (own), assistant with edit grant (account = grantor) | CreateTaskModal submit (utms-views.jsx:1329-1341); list quick add makeTask (utms-views.jsx:516) |
| `GET` | `/tasks/{uid}` | Task card with KPIs, children summary, permissions for the caller | — | `Task` + `_rights {edit, addSub, addKpi, delete, archive, duplicate}` | Any with read access | TaskDetailView (utms-views.jsx:921); taskRights (utms-actions.jsx:69) |
| `PATCH` | `/tasks/{uid}` | Edit fields (auto-save on blur); requires `If-Match`; validates dates, owner ≠ curator, budget rule | partial `TaskPatch` | `Task` (new ETag) | per Role.scope: Administrator all; Owner own; Author own draft; assistant with edit grant | InlineEdit / AutoField / TitleEdit / DescEditor (utms-task-panels.jsx:89-230); budget edit (utms-views.jsx:1068) |
| `DELETE` | `/tasks/{uid}` | Soft delete (with children). Non-draft needs `reason`. If the caller is not the account owner and protection is on → 202 + DeleteRequest | body `{reason}` | 200 `{deleted: n}` or 202 `DeleteRequest` | Administrator; Author for own draft; account owner; assistant with edit grant (→ request) | TaskActionDialog 'del' (utms-actions.jsx:106-150); shDelete (utms-share.jsx:355) |
| `POST` | `/tasks/{uid}/transitions` | Change status through the server-side state machine (see table) | `{to, reason?, note?}` | `Task` or 409 `INVALID_TRANSITION` / 403 | depends on transition (owner / curator / editor) | DraftActivate, StartImplementation, InProgressActions, CuratorDecision (utms-views.jsx:15-108); Kanban drop (utms-views.jsx:675-682); StatusEditor (utms-task-panels.jsx:43) |
| `GET` | `/tasks/{uid}/children` | Sub-tasks of a task | — | `Task[]` | Any with read access | TaskDetailView sub-task section (utms-views.jsx:1092) |
| `POST` | `/tasks/{uid}/children` | Add one or more sub-tasks (uid `<parent>.<n>`); validates Σ child budget ≤ parent budget and dates within parent | `TaskCreate` or `{items: TaskCreate[]}` | 201 `Task[]` | roles with `addSub` (Administrator, Author) | SubTaskAdd (utms-views.jsx:844-868); AI split (utms-ai.jsx:398-420) |
| `GET` | `/tasks/{uid}/budget` | Planned vs spent and children total; lists rule violations | — | `{planned, spent, childrenPlanned, remaining, violations[]}` | Any with read access | task card budget block (utms-views.jsx:1066-1078) |
| `POST` | `/tasks/{uid}/duplicate` | Copy plan (not facts) as a new draft incl. children; `copyOf` set | `{title}` | 201 `Task` | any role with an edit scope | TaskActionDialog 'dup' (utms-actions.jsx:19-36,126) |
| `POST` | `/tasks/{uid}/convert-to-ticket` | Quick/AI draft → ticket (status pending); needs title, owner, end ≥ today; teaches KB | `{title, owner, end}` | `Task` | draft owner / author, Administrator | DraftTicketForm (utms-drafts.jsx:41-80) |
| `GET` | `/tasks/{uid}/kpis` | KPI records | — | `Kpi[]` | Any with read access | task card KPI section |
| `POST` | `/tasks/{uid}/kpis` | Add an indicator | `{label, base, target, current}` | 201 `Kpi` | roles with `addKpi` (Administrator, Author, Owner on own) | '+ მაჩვენებელი' (utms-views.jsx:942) |
| `PATCH` | `/tasks/{uid}/kpis/{kpiId}` | Record KPI value / edit target | partial `Kpi` | `Kpi` | Administrator, Owner (own), Author (own draft) | KPI inline edit; AI '/kpi' (utms-ai.jsx:49) |
| `DELETE` | `/tasks/{uid}/kpis/{kpiId}` | Remove an extra indicator (not the primary) | — | 204 | roles with `addKpi` | KPI remove (utms-views.jsx:1160) |
| `GET` | `/tasks/{uid}/activity` | Per-task activity stream | query `cursor, limit` | `CursorPage<ActivityLogEntry>` | Any with read access | ActivityBody (utms-task-panels.jsx:538 export) |
| `PUT` | `/tasks/{uid}/strategy-link` | Link / unlink the task to a strategy action | `{actionCode \| null}` | `Task` | task editors | OkStrategyField (utms-orgknow.jsx:1019, rendered utms-views.jsx:1087); okSetLink (utms-orgknow.jsx:158) |
| `GET` | `/tasks/{uid}/ai-suggestions` | Owner / wording / deadline / strategy suggestions from org knowledge, with evidence | — | `{owner:{uid, why}, words:{title,desc}, due:{kind, propose}, link:{code, why}}` | task editors | AI suggestion panel (utms-orgknow.jsx:870-1000) |
| `POST` | `/tasks/{uid}/ai-suggestions/decisions` | Accept or change a suggestion (records okDec; may re-route owner and teach the KB) | `{kind: owner\|words\|due\|link, decision: ok\|changed\|routed, value?}` | `Task` | task editors / managers | acceptOwner, saveWords, acceptDue, acceptLink … (utms-orgknow.jsx:885-893) |
| `GET` | `/tasks/{uid}/change-requests` | PROPOSED: change requests of a task | — | `ChangeRequest[]` | Any with read access | not in prototype |
| `POST` | `/tasks/{uid}/change-requests` | PROPOSED: request a change (moves task to pending_cr) | `{field, after, reason}` | 201 `ChangeRequest` | owner | Kanban → pending_cr (utms-views.jsx:647) — today without payload |
| `POST` | `/change-requests/{crId}/decision` | PROPOSED: curator approves (apply change) or rejects; task → in_progress | `{approve: bool, note?}` | `ChangeRequest` | curator of the task | CuratorDecision on pending_cr (utms-views.jsx:15-26) |

### Drafts

| method | path | purpose | request | response | roles | UI action (prototype) |
|---|---|---|---|---|---|---|
| `GET` | `/drafts` | Drafts workspace: projects ('პროექტი') and quick/AI drafts ('დრაფტი') with readiness | query `kind=project\|quick, src=chat\|voice\|call\|detail\|conv, scope=mine\|all, page` | `Page<Task & {readiness:{pct, missing[]}}>` | Any (scope); Head sees subordinates' drafts | DraftsView (utms-drafts.jsx:242); DraftBoxView (utms-drafts.jsx:129) |

### Comments & attachments

| method | path | purpose | request | response | roles | UI action (prototype) |
|---|---|---|---|---|---|---|
| `GET` | `/tasks/{uid}/comments` | Comments, newest first | query `cursor, limit` | `CursorPage<Comment>` | Any with read access | CommentsBody (utms-task-panels.jsx:442) |
| `POST` | `/tasks/{uid}/comments` | Add a comment; server extracts @mentions → notifications | `{text}` | 201 `Comment` | Any with read access (Stakeholder may comment) | CommentsBody send (utms-task-panels.jsx:447) |
| `PATCH` | `/tasks/{uid}/comments/{commentId}` | Edit own comment (sets edited) | `{text}` | `Comment` | comment author | CommentsBody edit (utms-task-panels.jsx:488) |
| `DELETE` | `/tasks/{uid}/comments/{commentId}` | Delete own comment | — | 204 | comment author, Administrator | CommentsBody delete (utms-task-panels.jsx:474) |
| `GET` | `/tasks/{uid}/attachments` | Files with version history | — | `Attachment[]` | Any with read access | AttachmentsCard (utms-task-panels.jsx:233) |
| `POST` | `/tasks/{uid}/attachments` | Upload a file (multipart). name required, note ≥ 3 chars. Max size and type allow-list on server; virus scan | multipart `file, name, note` | 201 `Attachment` | task editors | AttachmentsCard upload (utms-task-panels.jsx:283) |
| `POST` | `/tasks/{uid}/attachments/{attachmentId}/versions` | Upload a new version (old one moves to history, ver+1) | multipart `file, note` | 201 `Attachment` | task editors | AttachmentsCard replace (utms-task-panels.jsx:266-275) |
| `PATCH` | `/tasks/{uid}/attachments/{attachmentId}` | Rename / change note without a new file | `{name?, note?}` | `Attachment` | task editors | AttachmentsCard rename |
| `GET` | `/attachments/{attachmentId}/content` | Download (302 to signed URL); `?ver=` for older versions | query `ver` | 302 / binary | Any with read access to the task | file link in AttachmentsCard |
| `DELETE` | `/tasks/{uid}/attachments/{attachmentId}` | Remove a file (soft delete) | — | 204 | uploader, Administrator | AttachmentsCard delete |

### Notifications

| method | path | purpose | request | response | roles | UI action (prototype) |
|---|---|---|---|---|---|---|
| `GET` | `/notifications` | My notifications incl. share/delete/invite items, with `open` flag for actionable ones | query `tab=all\|unread, kind, cursor, limit` | `CursorPage<Notification>` + `unreadCount` | Any (own) | NotificationsView (utms-notifications.jsx:5); bell |
| `GET` | `/notifications/unread-count` | Badge count | — | `{count}` | Any (own) | bell badge |
| `POST` | `/notifications/read` | Mark ids read | `{ids[]}` | 204 | Any (own) | useNotifRead mark (utms-shared.jsx:472) |
| `POST` | `/notifications/unread` | Mark ids unread | `{ids[]}` | 204 | Any (own) | useNotifRead unmark (utms-shared.jsx:473) |
| `POST` | `/notifications/read-all` | Mark all read | — | 204 | Any (own) | 'ყველა წაკითხულად' (utms-notifications.jsx:17) |
| `GET` | `/notifications/stream` | Server-Sent Events: `notification.created`, `notification.read`, `task.updated`, `share.changed` | `Last-Event-ID` header | `text/event-stream` | Any (own) | replaces window events `utms:nread`, `utms:share` (utms-shared.jsx:468, utms-share.jsx:77) |
| `GET` | `/settings/notifications` | System notification matrix (event → channels, priority) | — | `NotificationRule[]` | Administrator | NotifPanel (utms-settings.jsx:989) |
| `PUT` | `/settings/notifications` | Update the matrix | `NotificationRule[]` | `NotificationRule[]` | Administrator | NotifPanel |

### Search

| method | path | purpose | request | response | roles | UI action (prototype) |
|---|---|---|---|---|---|---|
| `GET` | `/search` | Global search over tasks, spaces, people, tags (AND of terms; ranking uid > title > tag > desc > people) | query `q, cat=all\|tasks\|spaces\|people\|tags, limit` | `{tasks[], spaces[], people[], tags[], counts}` with highlight snippets | Any (results filtered by access) | SearchResultsView (utms-search.jsx:54), top search Enter |

### Archive

| method | path | purpose | request | response | roles | UI action (prototype) |
|---|---|---|---|---|---|---|
| `GET` | `/archive` | Archived, in-grace and deleted root tasks | query `state=archived\|grace\|deleted, space, q, page` | `Page<Task & {archive:{state, approvedOn, due, days}}>` | Any (scope) | ArchiveView (utms-archive.jsx:294) |
| `POST` | `/tasks/{uid}/archive` | Manually archive the whole bundle (reason required) | `{reason}` | `{count}` | Administrator | TaskActionDialog 'arch' (utms-actions.jsx:40-47) |
| `POST` | `/tasks/{uid}/unarchive` | Undo a manual archive | — | `{count}` | Administrator | TaskActionDialog 'unarch' (utms-actions.jsx:47-53) |
| `POST` | `/archive/{uid}/restore` | Restore bundle: `work` (reopen, in_progress) or `review` (back to curator, pending_review) | `{mode, reason}` | `{count}` | Administrator | ArchiveView restore (utms-archive.jsx:71-88) |
| `POST` | `/archive/{uid}/template` | New draft from an archived bundle (dates shifted to today, facts reset) | — | 201 `Task` | any role with an edit scope | ArchiveView 'შაბლონად' (utms-archive.jsx:99-115) |
| `GET` | `/settings/archive-policy` | Auto-archive policy | — | `ArchivePolicy` | Any | ArchiveView policy picker (utms-archive.jsx:8-13) |
| `PUT` | `/settings/archive-policy` | Change policy (instant / 3 / 6 / 12 months) | `ArchivePolicy` | `ArchivePolicy` | Administrator | ArchiveView policy picker |

### Dashboard & analytics

| method | path | purpose | request | response | roles | UI action (prototype) |
|---|---|---|---|---|---|---|
| `GET` | `/dashboard/data` | Metric values and widget data for the caller's scope | query `metrics[], widgets[], spaces[]` | `{metrics:{[id]:value}, widgets:{[id]:data}}` | Any (role scope) | DashboardView (utms-dashboard.jsx:133); dbScopeFor (utms-dashboard.jsx:78-90) |
| `GET` | `/analytics/data` | Analytics metrics and widgets (status, KPI trend, budget heat-map, CR top, risk, team, tags, funnel, KPI table) | query `metrics[], widgets[], spaces[], period` | `{metrics, widgets}` | Any (role scope) | AnalyticsView (utms-analytics.jsx:70); replaces static AN_HEAT/AN_TREND/AN_CR (utms-analytics.jsx:463-470) |
| `GET` | `/analytics/snapshots` | Semester snapshots for benchmarking | — | `SemesterSnapshot[]` | Any | Snapshot widget (AN_SNAPS utms-analytics.jsx:471) |
| `GET` | `/me/layouts/{kind}` | My saved layout (dashboard per role, analytics global); falls back to role default | path `kind=dashboard\|analytics`, query `role` | `DashboardLayout` + `{source: personal\|roleView\|rolePreset}` | Any (self) | dbInitial (utms-dashboard.jsx:124); loadLayout (utms-analytics.jsx:60) |
| `PUT` | `/me/layouts/{kind}` | Save my layout | `DashboardLayout` | `DashboardLayout` | Any (self) | 'შენახვა' in edit mode (utms-dashboard.jsx:186; utms-analytics.jsx:131-134) |
| `GET` | `/views` | Saved views: mine, shared with me, org-wide; `unseen` flag per recipient | query `kind, tab=mine\|inbox\|org` | `SavedView[]` | Any | view manager (utms-dashboard.jsx:174-182; utms-analytics.jsx:104-129) |
| `POST` | `/views` | Save a view (private / shared with people / org-wide) | `{kind, name, scope, roles[], sharedWith[], layout}` | 201 `SavedView` + share link | Any (org scope: Administrator — proposed) | AnShareModal (utms-analytics-views.jsx:60) |
| `PATCH` | `/views/{viewId}` | Rename / change layout / scope | partial `SavedView` | `SavedView` | view owner | patchView (utms-analytics.jsx:119) |
| `DELETE` | `/views/{viewId}` | Delete own view | — | 204 | view owner | delView (utms-analytics.jsx:118) |
| `POST` | `/views/{viewId}/copy` | Copy a shared view into my private views | — | 201 `SavedView` | Any with access | copyView (utms-analytics.jsx:112-116) |
| `DELETE` | `/views/{viewId}/shares/{userId}` | Remove one recipient (scope becomes private when none left) | — | `SavedView` | view owner | revoke (utms-analytics.jsx:122-126) |
| `POST` | `/views/seen` | Mark shared views as seen | `{ids[]}` | 204 | Any (self) | markSeen (utms-analytics.jsx:129; utms-dashboard.jsx:182) |
| `GET` | `/role-defaults/{kind}` | Default layout per role | — | `{[roleId]: RoleDefault}` | Any | loadRoleDefaults (utms-analytics-views.jsx:20); dbLoadRoleDefaults (utms-dashboard.jsx:117) |
| `PUT` | `/role-defaults/{kind}/{roleId}` | Set a role's default (preset or view) | `{kind: preset\|view, ref}` | `RoleDefault` | Administrator | setRoleDefault (utms-analytics.jsx:109-111) |

### AI messenger

| method | path | purpose | request | response | roles | UI action (prototype) |
|---|---|---|---|---|---|---|
| `GET` | `/conversations` | My threads incl. the agent thread, with per-member flags | query `filter=all\|unread\|groups\|archived, q` | `Conversation[]` (last message preview, unread) | Any (own) | ThreadList (utms-messenger.jsx:437); filters MX_FLT (utms-messenger.jsx:436) |
| `POST` | `/conversations` | Open a DM (idempotent) or create a group | `{members[], title?}` | 201 `Conversation` | Any | NewChat (utms-messenger.jsx:395); msNewThread (utms-messenger-core.jsx:98) |
| `PATCH` | `/conversations/{threadId}` | My flags: pinned, muted, archived, blocked; pinned message; group title | `{pinned?, muted?, archived?, blocked?, pinMsg?, title?}` | `Conversation` | member | thread ⋯ menu (utms-messenger.jsx:278-286) |
| `POST` | `/conversations/{threadId}/leave` | Leave a group | — | 204 | member | thread ⋯ menu ('left', utms-messenger.jsx:337) |
| `DELETE` | `/conversations/{threadId}/messages` | Clear history for me | — | 204 | member | 'ჩატის გასუფთავება' (utms-messenger.jsx:285) |
| `GET` | `/conversations/{threadId}/messages` | Messages, cursor-paginated backwards; `q` for in-chat search | query `before, limit, q` | `CursorPage<Message>` | member | Conversation (utms-messenger.jsx:191); in-chat search (utms-messenger-x.jsx:1) |
| `POST` | `/conversations/{threadId}/messages` | Send text / reply / attachments / voice message. `@ბონდი` mention triggers the agent (reply streamed via events) | `{text?, replyTo?, attachmentIds[]?, voiceUploadId?}` | 201 `Message` | member (not blocked) | composer send (utms-messenger.jsx:240-258) |
| `POST` | `/conversations/{threadId}/uploads` | Upload image/file/voice for a message | multipart `file` | 201 `{uploadId, name, size, mime, url}` | member | attach menu (utms-messenger.jsx:356-360) |
| `PATCH` | `/conversations/{threadId}/messages/{messageId}` | Edit own message (edited = true) | `{text}` | `Message` | message author | edit (utms-messenger.jsx:242) |
| `DELETE` | `/conversations/{threadId}/messages/{messageId}` | Soft delete ('შეტყობინება წაიშალა'); undo window client-side | — | 204 | message author | delete (utms-messenger.jsx:267) |
| `POST` | `/conversations/{threadId}/messages/{messageId}/reactions` | Toggle my emoji reaction | `{emoji}` (👍 ❤️ 😂 😮 ✅ 🙏) | `{rx}` | member | mxReact (utms-messenger-x.jsx:21) |
| `POST` | `/conversations/{threadId}/read` | Reset unread for me | `{lastMessageId}` | 204 | member | msRead (utms-messenger-core.jsx:35) |
| `GET` | `/conversations/{threadId}/export` | Plain-text export | — | `text/plain` | member | mxExport (utms-messenger-x.jsx:47) |
| `POST` | `/conversations/{threadId}/ai-tickets` | AI extracts a draft/ticket from chat, a voice message or a call record. Server checks AiTicketPolicy (source + targets) → 403 `AI_POLICY_DENIED` with reason | `{source: chat\|voice\|call, messageId?, mode: draft\|ticket, overrides?}` | 201 `Task` (with aiSource, okLink suggestion) | Administrator; users with an AiTicketPolicy | 'დრაფტი / თიქეთი ამ ჩატიდან' (utms-messenger.jsx:360-362); msCreateTask (utms-messenger-core.jsx:141); aiDenyFor (utms-messenger-core.jsx:131) |
| `POST` | `/tasks/{uid}/ai-tickets` | AI ticket from a ticket's detail (via = detail) | `{prompt, mode}` | 201 `Task` | policy holders with src `detail` | AiFromDetail (utms-messenger.jsx:754) |
| `POST` | `/conversations/{threadId}/calls` | Start a (recorded) call; recording + transcript stored for AI extraction | `{record: bool}` | 201 `{callId, rtc}` | member (DM) | CallOverlay (utms-messenger.jsx:134) |
| `POST` | `/calls/{callId}/end` | End call; creates the `call` message with duration | — | `Message` | participant | CallOverlay end |
| `GET` | `/messenger/stream` | Realtime: `message.created/updated/deleted`, `reaction`, `typing`, `presence`, `agent.delta` (WebSocket preferred; SSE acceptable) | — | WebSocket / `text/event-stream` | Any (own threads) | replaces in-memory `msEmit` (utms-messenger-core.jsx:21) |
| `POST` | `/agent/messages` | Chat with the Bond agent ('ჯეიმს ბონდი'). Streams tokens and returns structured results (task card, stats, chips) | `{sessionId?, text, threadContext?}` | `text/event-stream` events `delta`, `block`, `done` | Any | agent thread composer (utms-messenger-core.jsx:171-330) |
| `GET` | `/agent/sessions` | Saved agent chats | — | `AgentSession[]` | Any (own) | MxHistory (utms-messenger-x.jsx:222) |
| `POST` | `/agent/sessions` | Stash current chat and start a new one | — | 201 `AgentSession` | Any (own) | mxJbStash (utms-messenger-x.jsx:58) |
| `DELETE` | `/agent/sessions/{sessionId}` | Delete a saved agent chat | — | 204 | Any (own) | mxJbDel (utms-messenger-x.jsx:74) |

### AI assistant

| method | path | purpose | request | response | roles | UI action (prototype) |
|---|---|---|---|---|---|---|
| `POST` | `/assistant/chat` | Full-page AI assistant. Streams answer blocks; mutations come back as PROPOSALS (never applied without confirmation) | `{conversationId?, text, activeTaskUid?}` | `text/event-stream` events `block` (text, caps, confirm{proposalId, deny?}, …), `done` | Any (proposals filtered by role, `aiGuard`) | AIChatView ask (utms-ai.jsx:569-588); AIPanel (utms-views.jsx:1210) |
| `POST` | `/assistant/proposals/{proposalId}/apply` | Apply a confirmed proposal; returns a journal entry with undo token | `{value?}` | `{journalId, title, lines[], taskId}` | same rights as the underlying endpoint | runApply (utms-ai.jsx:589-600) |
| `POST` | `/assistant/journal/{journalId}/undo` | Undo an applied action (server-side compensating change) | — | `{undone: true}` | the user who applied it | undo (utms-ai.jsx:603-610) |
| `GET` | `/assistant/conversations` | History list | query `q` | `AssistantChat[]` | Any (own) | history rail (AI_HIST utms-ai.jsx:543) |
| `DELETE` | `/assistant/conversations/{conversationId}` | Delete history item | — | 204 | Any (own) | history rail |

### Voice

| method | path | purpose | request | response | roles | UI action (prototype) |
|---|---|---|---|---|---|---|
| `POST` | `/voice/sessions` | Start a voice conversation with the assistant in mode claude / gemini / hybrid (must be enabled) | `{mode}` | 201 `{sessionId, transport: {type: webrtc\|ws, url, token}}` | Any | VoiceConv open + VcModePick (utms-voice.jsx:190-230) |
| `POST` | `/voice/sessions/{sessionId}/turns` | Send one user turn (audio or recognised text); returns the assistant's reply text + TTS audio and the updated agreement fields | multipart `audio` or `{text}` | `{reply, audioUrl?, fields: Agreement, missing[]}` | session owner | VoiceConv speech loop (utms-voice.jsx:260-300) |
| `POST` | `/voice/sessions/{sessionId}/agreement` | Hand the agreed fields to the ticket AI → draft with aiSource kind `conv`, KB entry learned. 422 if what/end/owner missing | `Agreement` (what, end, owner, stakeholders, space, priority, kpi) | 201 `{task: Task, knowledge: KnowledgeEntry, strategyLink}` | session owner (+ AiTicketPolicy src `conv`) | 'შეთანხმება' → handoff (utms-voice.jsx:303-321) |
| `POST` | `/voice/transcriptions` | Transcribe a voice message / call recording (Georgian) | multipart `audio` | `{transcript, durationSec}` | Any | VoiceBubble transcript (utms-messenger.jsx:70) |
| `GET` | `/settings/voice-modes` | Enabled voice modes and default | — | `VoiceModeSettings` | Any | VcModesCard (utms-voice.jsx:458) |
| `PUT` | `/settings/voice-modes` | Enable/disable modes, set default (default auto-moves to an enabled mode) | `VoiceModeSettings` | `VoiceModeSettings` | Administrator | VcModesCard toggles (vcSetModes utms-voice.jsx:37) |

### AI gateway settings

| method | path | purpose | request | response | roles | UI action (prototype) |
|---|---|---|---|---|---|---|
| `GET` | `/settings/ai-gateway` | Provider, residency, limits, feature flags (no secrets returned) | — | `AiGatewaySettings` | Administrator | AIGatewayPanel (utms-settings.jsx:430) |
| `PUT` | `/settings/ai-gateway` | Update gateway config (privacy layer cannot be disabled) | `AiGatewaySettings` (+ write-only `apiKey`) | `AiGatewaySettings` | Administrator | AIGatewayPanel |
| `GET` | `/ai/health` | Gateway status for the fallback banner ('AI ასისტენტი დროებით მიუწვდომელია') | — | `{status: up\|degraded\|down, latencyMs}` | Any | fallback setting text (utms-settings.jsx:484-486) |

### Knowledge base

| method | path | purpose | request | response | roles | UI action (prototype) |
|---|---|---|---|---|---|---|
| `GET` | `/knowledge` | Shared AI knowledge facts | query `src=conv\|ticket\|manual, q, page` | `Page<KnowledgeEntry>` | Any (read); Administrator edits | KnowledgePanel (utms-voice.jsx:488) |
| `POST` | `/knowledge` | Add a fact by hand (src manual) | `{text, who?, ref?, tag?}` | 201 `KnowledgeEntry` | Administrator | KnowledgePanel add (kbAdd utms-voice.jsx:56) |
| `PATCH` | `/knowledge/{entryId}` | Edit a fact (sets edited) | partial `KnowledgeEntry` | `KnowledgeEntry` | Administrator | kbUpdate (utms-voice.jsx:57) |
| `DELETE` | `/knowledge/{entryId}` | Delete a fact (client offers undo → re-POST) | — | 204 | Administrator | kbRemove / kbRestore (utms-voice.jsx:58-59) |
| `POST` | `/knowledge/reset` | Reset to the seed set (prototype feature; keep only for demo tenants) | — | 204 | Administrator | kbReset (utms-voice.jsx:60) |
| `POST` | `/knowledge/uploads` | PROPOSED: upload a document (PDF/DOCX/TXT) and extract candidate facts asynchronously | multipart `file` | 202 `{jobId}` | Administrator | not in prototype (KB only learns from tickets/conversations) |
| `GET` | `/knowledge/uploads/{jobId}` | PROPOSED: extraction job status + extracted facts to review | — | `{status, facts: KnowledgeEntry[]}` | Administrator | not in prototype |
| `POST` | `/knowledge/uploads/{jobId}/apply` | PROPOSED: accept selected extracted facts | `{ids[]}` | `KnowledgeEntry[]` | Administrator | not in prototype |

### Org knowledge

| method | path | purpose | request | response | roles | UI action (prototype) |
|---|---|---|---|---|---|---|
| `GET` | `/org/knowledge/{tab}` | Current data of a tab: structure (OrgUnit[]), units (UnitDuty map), people (PersonDuty map), strategy (StrategyPlan) | path `tab` | tab data + `currentVersionId` | Any (read) | OrgKnowPanel tabs (utms-orgknow.jsx:834; OK_TABS :95) |
| `GET` | `/org/knowledge/{tab}/template` | CSV template = current data + one sample row | query `format=csv` | `text/csv` | Administrator | 'შაბლონი' download (okDownload utms-orgknow.jsx:341) |
| `POST` | `/org/knowledge/{tab}/imports` | Upload CSV / JSON (parsed) or XLSX / DOCX / PDF (server-side extraction, async). Optional `scope` = one unit or person. Returns a preview, nothing applied yet | multipart `file, scope?` | 202 `{importId}` or 200 `OrgImportPreview {add[], chg[], del[], warn[], n, sim}` | Administrator | upload bar (utms-orgknow.jsx:500-562); row upload (utms-orgknow.jsx:596-603); okReadFile (utms-orgknow.jsx:444) |
| `GET` | `/org/knowledge/imports/{importId}` | Preview / extraction status | — | `OrgImportPreview` | Administrator | preview dialog |
| `POST` | `/org/knowledge/imports/{importId}/apply` | Apply the preview → new current version | — | 201 `OrgKnowledgeVersion` | Administrator | okApply (utms-orgknow.jsx:469) |
| `GET` | `/org/knowledge/{tab}/versions` | Version history (seed version always present) | — | `OrgKnowledgeVersion[]` (without data) | Administrator | versions list (utms-orgknow.jsx:570-590) |
| `POST` | `/org/knowledge/{tab}/versions/{versionId}/restore` | Make an older version current | — | `OrgKnowledgeVersion` | Administrator | okRestore (utms-orgknow.jsx:475) |
| `PUT` | `/org/units/{unitId}/duties` | Replace one unit's functions | `{duties[]}` | `UnitDuty` | Administrator | units tab inline edit |
| `PUT` | `/org/people/{userId}/duties` | Replace one person's duties / title / unit | `{duties[], title?, unit?}` | `PersonDuty` | Administrator | people tab inline edit |
| `GET` | `/strategy/actions` | Flattened action list (for selects) with linked ticket counts | query `status, unit` | `{goal, objective, action, ticketCount}[]` | Any | OkActionSelect (utms-orgknow.jsx:491); okActions (utms-orgknow.jsx:142) |
| `GET` | `/strategy/actions/{code}/tasks` | Tickets linked to an action | — | `Task[]` | Any (scope) | okTicketsOf (utms-orgknow.jsx:164) |

### Sharing & assistant

| method | path | purpose | request | response | roles | UI action (prototype) |
|---|---|---|---|---|---|---|
| `GET` | `/shares` | My share links (pending / active / ended) and what each side may see/edit | query `status` | `ShareLink[]` | Any (own) | ShPeopleTab (utms-share.jsx:688) |
| `POST` | `/shares` | Invite a person as assistant or custom share (one open link per pair → 409) | `{userId, kind: assistant\|custom, seeMine, seeTheirs, editMine}` | 201 `ShareLink` (pending) | Any | ShAddForm send (utms-share.jsx:642-656); shInvite (utms-share.jsx:236) |
| `POST` | `/shares/{linkId}/accept` | Accept an invitation | — | `ShareLink` | invitee | notification / people tab 'მიღება' (utms-share.jsx:249,600) |
| `POST` | `/shares/{linkId}/decline` | Decline (or withdraw own pending invite) | — | `ShareLink` | either side | 'უარყოფა' (utms-share.jsx:256,599) |
| `POST` | `/shares/{linkId}/stop` | End an active share | — | `ShareLink` | either side | shStop (utms-share.jsx:264) |
| `PATCH` | `/shares/{linkId}/grants` | Change see/edit flags. Turning on 'see their work' creates a request to the other side → 202 | `{field: see\|edit, owner: userId, value: bool}` | 200 `ShareLink` or 202 `{asked: true}` | either side (only own grants applied directly) | shSetFlag (utms-share.jsx:274-293) |
| `POST` | `/shares/{linkId}/view-request/answer` | Allow / deny a request to see my work | `{allow: bool}` | `ShareLink` | the asked side | shAnswerAsk (utms-share.jsx:300); notification buttons (utms-share.jsx:603-607) |
| `GET` | `/shares/activity` | Sharing journal | query `cursor, limit` | `CursorPage<ShareActivity>` | Any (own) | ShLogTab (utms-share.jsx:853) |

### Delete requests & trash

| method | path | purpose | request | response | roles | UI action (prototype) |
|---|---|---|---|---|---|---|
| `GET` | `/delete-requests` | Pending delete requests I must decide (incoming) or I made (outgoing) | query `box=incoming\|outgoing, state` | `DeleteRequest[]` (with task summary) | Any (own) | ShApprovalsTab (utms-share.jsx:796) |
| `POST` | `/delete-requests/{requestId}/approve` | Approve → task soft-deleted (trash 30 days) | — | `DeleteRequest` | account owner | SharePendingBanner / notification 'დადასტურება' (utms-share.jsx:371,577,594) |
| `POST` | `/delete-requests/{requestId}/reject` | Reject → item stays | — | `DeleteRequest` | account owner | 'უარყოფა' (utms-share.jsx:382,576,593) |
| `POST` | `/delete-requests/{requestId}/cancel` | Requester withdraws | — | `DeleteRequest` | requester | 'მოთხოვნის გაუქმება' (utms-share.jsx:391,579) |
| `GET` | `/trash` | Deleted items with days left | query `type=task\|space, account` | `TrashItem[]` | Any (own account); Administrator all | approvals tab trash list (utms-share.jsx:796-850); ArchiveView deleted tab (utms-archive.jsx:68); SpacesPanel trash (utms-settings.jsx:342) |
| `POST` | `/trash/{type}/{id}/restore` | Restore a deleted task (with children) or space | — | 200 restored entity | account owner / Administrator | shRestore (utms-share.jsx:399); undeleteTask (utms-actions.jsx:62); space restore (utms-settings.jsx:353) |
| `DELETE` | `/trash/{type}/{id}` | Permanently delete (also done by a scheduled job after 30 days) | — | 204 | Administrator | not in prototype for tasks (trash is never purged) |

### Backups

| method | path | purpose | request | response | roles | UI action (prototype) |
|---|---|---|---|---|---|---|
| `GET` | `/me/backups` | My backups (auto daily, manual, safety) — max 14 | — | `Backup[]` (counts, no items) | Any (own) | ShBackupTab (utms-share.jsx:956) |
| `POST` | `/me/backups` | Back up my account now | — | 201 `Backup` | Any (own) | 'ბექაფის შექმნა' (shBackupNow utms-share.jsx:444) |
| `GET` | `/me/backups/{backupId}/download` | JSON file `{format:'utms-backup', version:1, user, kind, createdAt, counts, items}` | — | `application/json` attachment | Any (own) | shDownload (utms-share.jsx:454) |
| `GET` | `/me/backups/{backupId}/diff` | What a restore would change | — | `{before, after, back[], gone[], changed[], none}` | Any (own) | restore preview (shDiff utms-share.jsx:475) |
| `POST` | `/me/backups/{backupId}/restore` | Restore (server first creates a safety backup; items not in the snapshot are soft-deleted) | — | `{safetyBackup: Backup}` | Any (own) | shRestoreBackup (utms-share.jsx:486) |
| `POST` | `/me/backups/import` | Upload a backup file; validated (format, items, same user) and diffed; returns an import id to restore | multipart `file` | 200 `{importId, diff}` / 422 `BACKUP_INVALID` / 403 `BACKUP_OTHER_USER` | Any (own) | file restore (shParseFile utms-share.jsx:466; input utms-share.jsx:991) |
| `POST` | `/me/backups/import/{importId}/restore` | Restore from an uploaded file | — | `{safetyBackup: Backup}` | Any (own) | file restore confirm |

### Audit log

| method | path | purpose | request | response | roles | UI action (prototype) |
|---|---|---|---|---|---|---|
| `GET` | `/audit/events` | Audit log with filters | query `tab=log\|saved\|trash, cat, sev, actor, from, to, q, cursor, limit` | `CursorPage<AuditLogEntry>` + `{last24h, crit7d}` | Administrator | AuditLogPanel (utms-audit.jsx:152-220) |
| `GET` | `/audit/events/{eventId}` | One event with before/after diff and chain verification | — | `AuditLogEntry` + `{chainValid}` | Administrator | AlDiff detail (utms-audit.jsx:98) |
| `PATCH` | `/audit/events/{eventId}` | Pin / unpin ('შენახული') | `{pinned}` | `AuditLogEntry` | Administrator | pin action |
| `POST` | `/audit/events/{eventId}/revert` | Revert the change recorded by a revertible event (`rev = true`); creates a new event | `{reason}` | `AuditLogEntry` (new) | Administrator | revert action (utms-audit.jsx header comment :1) |
| `POST` | `/audit/events/trash` | Move events to audit trash (only if policy allows; see note) | `{ids[]}` | 204 | Administrator | delete (utms-audit.jsx:203) |
| `POST` | `/audit/events/restore` | Restore from audit trash | `{ids[]}` | 204 | Administrator | restore (utms-audit.jsx:205) |
| `POST` | `/audit/events/purge` | Permanently delete trashed events | `{ids[]}` | 204 | Administrator | purge / empty trash (utms-audit.jsx:206-213) |
| `GET` | `/audit/export` | CSV (UTF-8 BOM) or JSON export of the filtered set | query `format=csv\|json` + filters | file | Administrator | alExport (utms-audit.jsx:83-89) |
| `GET` | `/settings/audit-policy` | Retention / trash / SIEM / archive / export schedule | — | `AuditPolicy` | Administrator | policy card (utms-audit.jsx:240-275) |
| `PUT` | `/settings/audit-policy` | Update policy (audited) | `AuditPolicy` | `AuditPolicy` | Administrator | policy save (utms-audit.jsx:269) |

### System settings

| method | path | purpose | request | response | roles | UI action (prototype) |
|---|---|---|---|---|---|---|
| `GET` | `/settings/security` | Idle timeout, max session, concurrent sessions, TLS | — | `SecuritySettings` | Administrator | SecurityPanel (utms-settings.jsx:1040) |
| `PUT` | `/settings/security` | Update security settings | `SecuritySettings` | `SecuritySettings` | Administrator | SecurityPanel |
| `GET` | `/settings/idp` | IdP / SCIM connection info (read-only in prototype) | — | `IdpSettings` | Administrator | IdPPanel (utms-settings.jsx:1093) |

## Notes for implementers

- **Ticketing** (AI tickets) is not a separate resource: an AI ticket is a `Task` with `aiSource`. It is created through `/conversations/{threadId}/ai-tickets`, `/tasks/{uid}/ai-tickets` or `/voice/sessions/{id}/agreement`, then edited with the normal task endpoints.
- **'Whose work' switcher** (utms-share.jsx:530-544) maps to the `account` filter on `/tasks`, `/drafts` and `/archive`; the server checks the share link on every request.
- **Notifications are produced by the server** on: task activation, CR created/decided, pending review, deadline in 3 days / 1 day / overdue, 90 % budget used (NotifPanel matrix, utms-settings.jsx:989-999), comment mentions, share invites/requests, delete requests, AI re-routing (utms-orgknow.jsx:262).
- **Audit log immutability:** the prototype lets an Administrator delete and purge audit events while also advertising a hash chain. Recommended: keep audit storage append-only and implement 'trash' as a hidden flag that retention jobs honour.
- **Prototype-only behaviour to drop:** dataset switch (`utms.dataset.v1`), 'act as' user, knowledge reset, seeded sample notifications.
