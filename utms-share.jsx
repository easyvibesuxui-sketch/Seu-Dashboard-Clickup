// UTMS — Shared access with an assistant, delete approval, trash and per-user backup (AIL-182)
// + item versions: other people's edits wait for the owner, per-change restore, accounts I control (AIL-321)
// Prototype only: no backend. Sharing, requests, log and backups live in localStorage (utms.share.v1).
// Work items stay in UTMS_TASKS; every item this feature touches is kept as an overlay so it survives a reload.
// Every user has this (Settings › „წვდომა და ასისტენტი“, #/settings/access) — not only administrators.
const { useState: useStateSh, useEffect: useEffectSh, useRef: useRefSh } = React;

const SH_KEY = 'utms.share.v1';
const SH_ME0 = 'u1';              // signed-in user of the prototype (თამარ ქორელი)
const SH_TRASH_DAYS = 30;
const SH_PERSIST = window.UTMS_DATASET === 'normal';
const SH_SEED_ON = window.UTMS_DATASET === 'normal';
const SH_EMPTY = window.UTMS_DATASET === 'empty';

// ---------------------------------------------------------------- time labels
const shPad = (n) => String(n).padStart(2, '0');
const shStamp = (daysAgo, hh, mm) => {
  const d = new Date(); d.setDate(d.getDate() - (daysAgo || 0));
  if (hh != null) d.setHours(hh, mm || 0, 0, 0);
  return `${shPad(d.getDate())}.${shPad(d.getMonth() + 1)}.${d.getFullYear()} · ${shPad(d.getHours())}:${shPad(d.getMinutes())}`;
};
const shNow = () => shStamp(0);
const shClock = () => { const d = new Date(); return shPad(d.getHours()) + ':' + shPad(d.getMinutes()); };
const shClone = (x) => (x === undefined ? undefined : JSON.parse(JSON.stringify(x)));

// ---------------------------------------------------------------- people
const shUser = (id) => (window.userById && userById(id)) || { id, name: id || '—', initials: '?', color: '#64748B' };
const shName = (id) => shUser(id).name;
const shFirst = (id) => String(shName(id)).split(' ')[0];
const shPeople = () => {
  const out = [...UTMS_USERS];
  (window.UTMS_ORG_STAFF || []).forEach(s => { if (s && s.name && !out.some(u => u.id === s.id)) out.push(s); });
  return out;
};

// ---------------------------------------------------------------- store
let SH = null;
function shSeedState() {
  return {
    v: 1, seq: 100, actAs: SH_ME0, whose: null, protect: {}, auto: {},
    links: SH_SEED_ON ? [
      // თამარის ასისტენტი გიორგი — ორმხრივი ხილვა; გიორგის შეუძლია თამარის ანგარიშში შექმნა/რედაქტირება
      { id: 'L1', a: 'u1', b: 'u2', by: 'u1', kind: 'assistant', asst: 'u2', status: 'active', at: shStamp(6, 9, 12),
        see: { u1: 'on', u2: 'on' }, edit: { u1: true, u2: false } },
      // თამარმა ნინოს გაუზიარა თავისი სამუშაო — ნინოს ჯერ არ მიუღია
      { id: 'L2', a: 'u1', b: 'u3', by: 'u1', kind: 'custom', status: 'pending', at: shStamp(1, 16, 5),
        see: { u1: 'on', u3: 'off' }, edit: { u1: false, u3: false } },
      // ლევანი თამარს უზიარებს თავის სამუშაოს — მოწვევა თამარის მოლოდინშია
      { id: 'L3', a: 'u4', b: 'u1', by: 'u4', kind: 'custom', status: 'pending', at: shStamp(0, 9, 30),
        see: { u4: 'on', u1: 'off' }, edit: { u4: false, u1: false } },
    ] : [],
    log: SH_SEED_ON ? [
      { id: 'g5', at: shStamp(0, 10, 40), who: 'u2', act: 'delreq', acc: 'u1', uid: 'ADM-2026-0073', title: 'ახალი თანამშრომლების ონბორდინგის გეგმა', note: 'დუბლიკატი — იგივე გეგმა უკვე არის HR პროცესების ავტომატიზაციაში' },
      { id: 'g4', at: shStamp(0, 9, 30), who: 'u4', act: 'invite', to: 'u1' },
      { id: 'g3', at: shStamp(1, 16, 5), who: 'u1', act: 'invite', to: 'u3' },
      { id: 'g2', at: shStamp(1, 11, 20), who: 'u2', act: 'create', acc: 'u1', uid: 'ADM-2026-0072', title: 'კვარტალური ანგარიშის მონახაზი' },
      { id: 'g1', at: shStamp(2, 15, 2), who: 'u2', act: 'create', acc: 'u1', uid: 'ADM-2026-0071', title: 'სხდომის ოქმების დაარქივების წესი' },
      { id: 'g0', at: shStamp(6, 9, 40), who: 'u2', act: 'accept', to: 'u1' },
    ] : [],
    notifs: SH_SEED_ON ? [
      { id: 'sh-n2', to: 'u1', from: 'u2', act: 'del', uid: 'ADM-2026-0073', t: 'დღეს, 10:40', day: 'დღეს',
        tx: 'ითხოვს წაშლას — ADM-2026-0073 ახალი თანამშრომლების ონბორდინგის გეგმა. ჩანაწერი რჩება, სანამ არ დაადასტურებ.', go: { view: 'settings', sec: 'access', tab: 'approvals' } },
      { id: 'sh-n1', to: 'u1', from: 'u4', act: 'invite', link: 'L3', t: 'დღეს, 09:30', day: 'დღეს',
        tx: 'გიზიარებს თავის სამუშაოს — მიიღე ან უარყავი მოწვევა.', go: { view: 'settings', sec: 'access' } },
      { id: 'sh-n0', to: 'u3', from: 'u1', act: 'invite', link: 'L2', t: 'გუშინ, 16:05', day: 'გუშინ',
        tx: 'გიზიარებს თავის სამუშაოს — მიიღე ან უარყავი მოწვევა.', go: { view: 'settings', sec: 'access' } },
    ] : [],
    backups: [], tasks: {},
  };
}
function shRead() { try { const j = JSON.parse(localStorage.getItem(SH_KEY)); if (j && j.v === 1 && Array.isArray(j.links)) return j; } catch (e) {} return null; }
function shSave() {
  if (!SH_PERSIST || !SH) return;
  // overlay: keep the latest state of every item this feature has touched
  Object.keys(SH.tasks).forEach(uid => { const t = UTMS_TASKS.find(x => x.uid === uid); if (t) SH.tasks[uid] = shClone(t); });
  try { localStorage.setItem(SH_KEY, JSON.stringify(SH)); } catch (e) {}
}
function shEmit() { shSave(); window.dispatchEvent(new CustomEvent('utms:share')); }
function shTouch(t) {
  if (!t) return;
  [t, ...UTMS_TASKS.filter(x => x.parent === t.uid)].forEach(x => { SH.tasks[x.uid] = shClone(x); });
}
const useShare = () => {
  const [, bump] = useStateSh(0);
  useEffectSh(() => { const h = () => bump(x => x + 1); window.addEventListener('utms:share', h); return () => window.removeEventListener('utms:share', h); }, []);
  return SH;
};
function shReset() { try { localStorage.removeItem(SH_KEY); } catch (e) {} location.hash = '#/settings/access'; location.reload(); }

// ---------------------------------------------------------------- seed work items (normal dataset only)
function shSeedTasks() {
  const base = { space: 'ADM', priority: 'med', curator: 'u4', stakeholders: [], spent: 0, parent: null, hasChildren: false, progress: 0 };
  const rec = window.msSnapRecord ? (() => { try { return msSnapRecord({ kind: 'chat', thread: 'u2' }); } catch (e) { return null; } })() : null;
  return [
    Object.assign({}, base, {
      uid: 'ADM-2026-0071', title: 'სხდომის ოქმების დაარქივების წესი', status: 'in_progress', owner: 'u1', account: 'u1', createdBy: 'u2',
      start: '2026-01-08', end: '2026-02-20', budget: 0, progress: 35, stakeholders: ['u5'],
      kpi: { label: 'დაარქივებული ოქმი', base: 0, target: 40, current: 14 }, tags: ['რეგულაცია'],
      desc: 'ასისტენტმა მოამზადა თამარის სახელით: ოქმების შენახვის ვადები, წვდომა და ციფრული არქივის სტრუქტურა.',
    }),
    Object.assign({}, base, {
      uid: 'ADM-2026-0072', title: 'კვარტალური ანგარიშის მონახაზი', status: 'draft', owner: 'u1', account: 'u1', createdBy: 'u2',
      start: '2026-01-15', end: '2026-01-30', budget: 0, kpi: { label: 'შედეგი', base: 0, target: 1, current: 0 }, tags: ['AI · მესენჯერი'],
      desc: 'ჩატიდან: IV კვარტლის ანგარიშის სტრუქტურა — ბიუჯეტი, KPI, გადაცილებული ვადები.',
      draft: { updated: '2026-01-13', author: 'u2', missing: [] },
      aiSource: { via: 'messenger', kind: 'chat', by: 'u2', thread: 'u2', label: 'AI · მესენჯერი', at: 'გუშინ', record: rec, edited: true,
        extracted: { title: 'კვარტალური ანგარიშის მონახაზი', owner: 'u1', end: '2026-01-30', priority: 'med', budget: 0, desc: '' } },
    }),
    Object.assign({}, base, {
      uid: 'ADM-2026-0073', title: 'ახალი თანამშრომლების ონბორდინგის გეგმა', status: 'draft', owner: 'u1', account: 'u1', createdBy: 'u2',
      start: '2026-02-01', end: '2026-03-15', budget: 2500, kpi: { label: 'ონბორდინგ. თანამშრომელი', base: 0, target: 12, current: 0 }, tags: ['HR'],
      desc: 'პირველი კვირის გეგმა, მენტორები და სავალდებულო ტრენინგები.',
      draft: { updated: '2026-01-12', author: 'u2', missing: [] },
      pendingDel: { by: 'u2', at: shStamp(0, 10, 40), reason: 'დუბლიკატი — იგივე გეგმა უკვე არის HR პროცესების ავტომატიზაციაში' },
    }),
  ];
}
function shTaskLog(t, who, text) { try { seedTask(t); logAdd(t, who, text); } catch (e) {} }
const shTaskBy = (uid) => UTMS_TASKS.find(x => x.uid === uid);

// ---------------------------------------------------------------- versions (AIL-321)
// Every saved edit keeps the item's previous version (SH.changes). An edit by someone other than the account
// owner waits for the owner ("ჩემი დასტურის მოლოდინში"): keep it, or return the previous version. Nothing is
// dropped: a returned change stays in the item's history and can be applied again, and any version can be
// brought back with a preview + confirmation.
const SH_FIELDS = [
  ['title', 'სათაური'], ['status', 'სტატუსი'], ['owner', 'შემსრულებელი'], ['curator', 'კურატორი'],
  ['start', 'დაწყება'], ['end', 'დასრულება'], ['priority', 'პრიორიტეტი'], ['budget', 'ბიუჯეტი'], ['spent', 'დახარჯული'],
  ['progress', 'პროგრესი'], ['kpis', 'KPI'], ['desc', 'აღწერა'], ['tags', 'თეგები'], ['stakeholders', 'მონაწილეები'], ['files', 'დანართები'],
];
const SH_FKEYS = SH_FIELDS.map(f => f[0]);
const shFLabel = (k) => (SH_FIELDS.find(f => f[0] === k) || [k, k])[1];
const shKeysText = (keys) => (keys || []).map(shFLabel).join(', ');
const SH_BASE = {};   // last known version of each opened item (detects view-mode edits); not persisted
// the tracked fields of an item; KPI ids are dropped so a first seed of t.kpis never counts as a change
function shPick(t) {
  const o = {};
  if (!t) return o;
  SH_FKEYS.forEach(k => {
    let v = k === 'kpis' ? (t.kpis || (t.kpi ? [t.kpi] : undefined)) : t[k];
    if (v === undefined) return;
    v = shClone(v);
    if (k === 'kpis' && Array.isArray(v)) v.forEach(x => { if (x) delete x.id; });
    o[k] = v;
  });
  return o;
}
const shSame = (a, b) => JSON.stringify(a === undefined ? null : a) === JSON.stringify(b === undefined ? null : b);
const shKeysDiff = (a, b) => SH_FKEYS.filter(k => !shSame(a[k], b[k]));
function shPut(t, snap) {
  SH_FKEYS.forEach(k => {
    if (!(k in snap)) return;
    if (k === 'kpis') t.kpis = (snap.kpis || []).map((x, i) => Object.assign({ id: (t.kpis && t.kpis[i] && t.kpis[i].id) || ('k-' + i + '-' + Date.now().toString(36)) }, shClone(x)));
    else t[k] = shClone(snap[k]);
  });
  if (t.kpis && t.kpis.length) t.kpi = t.kpis[0];
  SH_BASE[t.uid] = shPick(t);
}
const SH_KIND = { edit: 'შეცვალა', return: 'დააბრუნა წინა ვერსია', reapply: 'ხელახლა გამოიყენა ცვლილება', restore: 'დააბრუნა ვერსიაზე' };
// record the change from `before` to the item's current state; returns the change or null (nothing changed)
function shRecord(t, before, who, kind, ref, at) {
  const after = shPick(t), keys = shKeysDiff(before, after);
  SH_BASE[t.uid] = after;
  if (!keys.length) return null;
  const acc = shAccountOf(t), u = acc && window.userById && userById(acc);
  const status = acc && who !== acc && u && !u.group ? 'pending' : 'own';
  const c = { id: 'V' + (++SH.seq), uid: t.uid, title: t.title, acc, who, at: at || shNow(), kind: kind || 'edit', ref: ref || null, keys, before: shClone(before), after, status };
  SH.changes.unshift(c);
  if (SH.changes.length > 400) SH.changes.length = 400;
  return c;
}

// seed: the assistant's work on Tamar's account — one kept edit, one returned edit, one edit waiting for her
function shSeedV2() {
  const a = shTaskBy('ADM-2026-0071'), b = shTaskBy('ADM-2026-0072');
  const step = (t, patch, who, at) => {
    const before = shPick(t);
    Object.keys(patch).forEach(k => { if (k === 'kpiCur') { t.kpis[0].current = patch[k]; t.kpi = t.kpis[0]; } else t[k] = patch[k]; });
    return shRecord(t, before, who, 'edit', null, at);
  };
  if (a) {
    seedTask(a);
    a.desc = 'ასისტენტმა მოამზადა თამარის სახელით: ოქმების შენახვის ვადები და წვდომა.';
    const c1 = step(a, { desc: 'ასისტენტმა მოამზადა თამარის სახელით: ოქმების შენახვის ვადები, წვდომა და ციფრული არქივის სტრუქტურა.' }, 'u2', shStamp(2, 16, 20));
    if (c1) { c1.status = 'kept'; c1.dec = { by: 'u1', at: shStamp(2, 18, 5) }; }
    const c2 = step(a, { end: '2026-03-06', progress: 50, kpiCur: 20 }, 'u2', shStamp(0, 11, 5));
    if (c2) {
      shTaskLog(a, 'u2', 'შეცვალა — ანგარიში: ' + shName('u1') + ' · ელოდება მფლობელის დასტურს');
      SH.log.unshift({ id: 'g' + (++SH.seq), at: c2.at, who: 'u2', act: 'edit', acc: 'u1', uid: a.uid, title: a.title, ch: c2.id, note: shKeysText(c2.keys) });
      SH.notifs.unshift({ id: 'sh-n3', to: 'u1', from: 'u2', act: 'edit', ch: c2.id, uid: a.uid, t: 'დღეს, 11:05', day: 'დღეს',
        tx: 'შეცვალა ჩანაწერი შენს ანგარიშში — ' + a.uid + ' ' + a.title + ' (' + shKeysText(c2.keys) + '). წინა ვერსია შენახულია — დატოვე ან დააბრუნე.', go: { view: 'settings', sec: 'access', tab: 'approvals' } });
    }
    SH.tasks[a.uid] = shClone(a);
  }
  if (b) {
    seedTask(b);
    const c3 = step(b, { end: '2026-01-23' }, 'u2', shStamp(1, 12, 10));
    if (c3) {
      const before = shPick(b); b.end = c3.before.end;
      const c4 = shRecord(b, before, 'u1', 'return', c3.id, shStamp(1, 17, 40));
      c3.status = 'returned'; c3.dec = { by: 'u1', at: shStamp(1, 17, 40) };
      SH.log.unshift({ id: 'g' + (++SH.seq), at: c4 ? c4.at : shStamp(1, 17, 40), who: 'u1', act: 'return', acc: 'u1', uid: b.uid, title: b.title, to: 'u2', ch: c3.id, note: shKeysText(c3.keys) });
    }
    SH.tasks[b.uid] = shClone(b);
  }
  // one account Tamar controls (დავით კიკნაძე accepted three days ago)
  SH.ctl.push({ id: 'C1', by: 'u1', acc: 'u6', status: 'active', at: shStamp(3, 14, 10), acceptedAt: shStamp(3, 15, 2) });
  SH.log.push({ id: 'g' + (++SH.seq), at: shStamp(3, 15, 2), who: 'u6', act: 'ctlok', to: 'u1', acc: 'u6' }, { id: 'g' + (++SH.seq), at: shStamp(3, 14, 10), who: 'u1', act: 'ctlreq', to: 'u6', acc: 'u6' });
  const ord = (s) => { const m = /(\d+)\.(\d+)\.(\d+) · (\d+):(\d+)/.exec(s || ''); return m ? +(m[3] + m[2] + m[1] + m[4] + m[5]) : 0; };
  SH.log.sort((x, y) => ord(y.at) - ord(x.at));
}

(function shInit() {
  const stored = SH_PERSIST ? shRead() : null;
  SH = stored || shSeedState();
  // AIL-321: item versions + accounts I control (added to states saved before this release, too)
  const needV2 = !Array.isArray(SH.changes);
  if (needV2) { SH.changes = []; SH.ctl = Array.isArray(SH.ctl) ? SH.ctl : []; }
  if (SH_EMPTY) return;
  if (SH_SEED_ON) {
    shSeedTasks().forEach(s => {
      if (UTMS_TASKS.some(t => t.uid === s.uid)) return;
      UTMS_TASKS.push(s);
      shTaskLog(s, s.createdBy, 'შექმნა ასისტენტმა — ანგარიში: ' + shName(s.account));
      if (s.pendingDel) shTaskLog(s, s.pendingDel.by, 'ითხოვს წაშლას — ელოდება ანგარიშის მფლობელის დასტურს');
      if (!stored) SH.tasks[s.uid] = shClone(s);
    });
  }
  // overlay: items created, deleted, restored or edited through this feature
  if (SH_PERSIST && stored) {
    Object.keys(SH.tasks).forEach(uid => {
      const j = SH.tasks[uid]; if (!j) return;
      const t = UTMS_TASKS.find(x => x.uid === uid);
      if (t) { Object.keys(t).forEach(k => { delete t[k]; }); Object.assign(t, shClone(j)); }
      else UTMS_TASKS.push(shClone(j));
    });
  }
  if (!stored && SH_SEED_ON) {
    // simulated automatic daily backups (03:00) — older ones predate the assistant's items
    const all = shAccountItems(SH_ME0).map(shClone);
    const mk = (daysAgo, skip, strip) => {
      const items = all.filter(x => !skip.includes(x.uid)).map(x => { const c = shClone(x); if (strip && c.pendingDel) delete c.pendingDel; return c; });
      return { id: 'B' + (++SH.seq), user: SH_ME0, kind: 'auto', at: shStamp(daysAgo, 3, 0), items, counts: shCounts(items) };
    };
    SH.backups = [mk(0, [], true), mk(1, ['ADM-2026-0073'], true), mk(2, ['ADM-2026-0072', 'ADM-2026-0073'], true)];
  }
  if (needV2 && SH_SEED_ON) shSeedV2();
  shSave();
  window.addEventListener('pagehide', shSave);
})();

// ---------------------------------------------------------------- who am I / whose work am I looking at
const shMe = () => (SH && SH.actAs) || SH_ME0;
function shAccountOf(t) { return (t && (t.account || t.owner)) || null; }
const shLinkBetween = (x, y) => SH.links.find(l => l.status !== 'ended' && ((l.a === x && l.b === y) || (l.a === y && l.b === x)));
const shOther = (l, me) => (l.a === me ? l.b : l.a);
function shCanSee(viewer, owner) {
  if (!viewer || !owner) return false;
  if (viewer === owner) return true;
  const l = shLinkBetween(viewer, owner);
  return !!l && l.status === 'active' && l.see[owner] === 'on';
}
function shCanEdit(actor, owner) {
  if (!actor || !owner || actor === owner) return false;
  const l = shLinkBetween(actor, owner);
  return !!l && l.status === 'active' && l.see[owner] === 'on' && !!l.edit[owner];
}
function shVisibleAccounts(me) {
  return SH.links.filter(l => l.status === 'active' && (l.a === me || l.b === me)).map(l => shOther(l, me)).filter(o => shCanSee(me, o));
}
function shRelLabel(l, me) {
  if (!l) return 'გაზიარება';
  if (l.kind === 'assistant') return l.asst === me ? 'მისი ასისტენტი ვარ' : 'ჩემი ასისტენტი';
  return 'გაზიარება';
}
function shSetWhose(uid, quiet) {
  const me = shMe();
  const v = uid && uid !== me && shCanSee(me, uid) ? uid : null;
  if (SH.whose === v) return v;
  SH.whose = v;
  if (quiet) shSave(); else shEmit();
  return v;
}
const shWhose = () => { const w = SH && SH.whose; return w && shCanSee(shMe(), w) ? w : null; };
// list filter used by tasks / AI tickets / projects / drafts views
function shScope(list) { const w = shWhose(); return w ? list.filter(t => shAccountOf(t) === w) : list; }

// ---------------------------------------------------------------- activity log + notifications
const SH_ACTS = {
  create:    { l: 'შექმნა', i: 'plus' },
  edit:      { l: 'შეცვალა', i: 'pencil' },
  keep:      { l: 'დაადასტურა ცვლილება', i: 'check' },
  return:    { l: 'დააბრუნა წინა ვერსია', i: 'revert' },
  reapply:   { l: 'ხელახლა გამოიყენა ცვლილება', i: 'revert' },
  version:   { l: 'დააბრუნა ვერსიაზე', i: 'revert' },
  delreq:    { l: 'ითხოვს წაშლას', i: 'trash' },
  approve:   { l: 'დაადასტურა წაშლა', i: 'check' },
  reject:    { l: 'უარყო წაშლა — ჩანაწერი დაბრუნდა', i: 'ban' },
  cancel:    { l: 'გააუქმა წაშლის მოთხოვნა', i: 'revert' },
  delete:    { l: 'წაშალა (ნაგავში)', i: 'trash' },
  restore:   { l: 'აღადგინა ნაგვიდან', i: 'revert' },
  invite:    { l: 'გაგზავნა მოწვევა', i: 'users' },
  accept:    { l: 'მიიღო მოწვევა', i: 'check' },
  decline:   { l: 'უარყო მოწვევა', i: 'ban' },
  stop:      { l: 'შეწყვიტა გაზიარება', i: 'x' },
  grant:     { l: 'შეცვალა წვდომა', i: 'cog' },
  ask:       { l: 'ითხოვს სამუშაოს ნახვას', i: 'users' },
  backup:    { l: 'შექმნა ბექაფი', i: 'download' },
  download:  { l: 'ჩამოტვირთა ბექაფი (JSON)', i: 'download' },
  restorebk: { l: 'აღადგინა ბექაფიდან', i: 'revert' },
  ctlreq:    { l: 'ითხოვს ანგარიშის მართვას', i: 'user' },
  ctlok:     { l: 'დაეთანხმა ანგარიშის მართვას', i: 'check' },
  ctlno:     { l: 'უარყო ანგარიშის მართვა', i: 'ban' },
  ctlstop:   { l: 'შეწყვიტა ანგარიშის მართვა', i: 'x' },
};
function shLog(who, act, x) {
  x = x || {};
  SH.log.unshift({ id: 'g' + (++SH.seq), at: shNow(), who, act, acc: x.acc, uid: x.uid, title: x.title, to: x.to, note: x.note, ch: x.ch });
  if (SH.log.length > 300) SH.log.length = 300;
}
function shNotify(to, n) {
  if (!to || to === n.from) return;
  SH.notifs.unshift({ id: 'sh' + (++SH.seq) + '-' + Date.now().toString(36), to, from: n.from, tx: n.tx, act: n.act || null, link: n.link, uid: n.uid, ch: n.ch,
    t: 'დღეს, ' + shClock(), day: 'დღეს', go: n.go || { view: 'settings', sec: 'access' } });
  if (SH.notifs.length > 120) SH.notifs.length = 120;
}
function shNotifsFor(me) {
  return SH.notifs.filter(n => n.to === me).map(n => { const u = shUser(n.from); return Object.assign({}, n, { kind: 'share', av: u.initials, color: u.color, b: u.name }); });
}
// bell + notifications page: share events of the current user + the prototype's sample feed (თამარ only)
function utmsNotifs() { const me = shMe(); return shNotifsFor(me).concat(me === SH_ME0 ? NOTIFS : []); }
if (window.NOTIF_KINDS) NOTIF_KINDS.share = { l: 'წვდომა და ასისტენტი', i: 'users' };
// is this notification still waiting for a decision?
function shNotifOpen(n) {
  if (n.act === 'del') { const t = UTMS_TASKS.find(x => x.uid === n.uid); return !!(t && t.pendingDel && shAccountOf(t) === n.to); }
  if (n.act === 'invite') { const l = SH.links.find(x => x.id === n.link); return !!(l && l.status === 'pending' && l.by !== n.to); }
  if (n.act === 'ask') { const l = SH.links.find(x => x.id === n.link); return !!(l && l.ask && l.ask.by !== n.to); }
  if (n.act === 'edit') { const c = shChange(n.ch); return !!(c && c.status === 'pending' && c.acc === n.to); }
  if (n.act === 'ctl') { const k = SH.ctl.find(x => x.id === n.link); return !!(k && k.status === 'pending' && k.acc === n.to); }
  return false;
}

// ---------------------------------------------------------------- sharing actions
function shInvite(other, o) {
  const me = shMe();
  if (!other || other === me) return null;
  const ex = shLinkBetween(me, other);
  if (ex) return null;
  const l = { id: 'L' + (++SH.seq), a: me, b: other, by: me, kind: o.kind, asst: o.kind === 'assistant' ? other : null, status: 'pending', at: shNow(),
    see: { [me]: o.seeMine ? 'on' : 'off', [other]: o.seeTheirs ? 'on' : 'off' }, edit: { [me]: !!(o.seeMine && o.editMine), [other]: false } };
  SH.links.push(l);
  shLog(me, 'invite', { to: other });
  shNotify(other, { from: me, act: 'invite', link: l.id, tx: (o.kind === 'assistant' ? 'გიწვევს ასისტენტად' : 'გიზიარებს წვდომას') + ' — მიიღე ან უარყავი მოწვევა.' });
  shEmit();
  return l;
}
function shAccept(id) {
  const me = shMe(), l = SH.links.find(x => x.id === id); if (!l || l.status !== 'pending') return;
  l.status = 'active'; l.acceptedAt = shNow();
  shLog(me, 'accept', { to: l.by });
  shNotify(l.by, { from: me, tx: 'მიიღო შენი მოწვევა — გაზიარება აქტიურია.' });
  shEmit();
}
function shDecline(id) {
  const me = shMe(), l = SH.links.find(x => x.id === id); if (!l || l.status !== 'pending') return;
  const self = l.by === me;
  l.status = 'ended'; l.endedAt = shNow();
  if (self) shLog(me, 'stop', { to: shOther(l, me), note: 'მოწვევა გაუქმდა' });
  else { shLog(me, 'decline', { to: l.by }); shNotify(l.by, { from: me, tx: 'უარყო შენი მოწვევა.' }); }
  shEmit();
}
function shStop(id) {
  const me = shMe(), l = SH.links.find(x => x.id === id); if (!l) return;
  const other = shOther(l, me);
  l.status = 'ended'; l.endedAt = shNow();
  if (SH.whose === other) SH.whose = null;
  shLog(me, 'stop', { to: other });
  shNotify(other, { from: me, tx: 'შეწყვიტა წვდომის გაზიარება — ერთმანეთის სამუშაო აღარ ჩანს.' });
  shEmit();
}
// field 'see' | 'edit'; owner = whose work/account the grant is about
function shSetFlag(id, field, owner, val) {
  const me = shMe(), l = SH.links.find(x => x.id === id); if (!l) return '';
  const other = shOther(l, me);
  if (field === 'see' && owner === other && val && l.status === 'active') {
    // seeing someone else's work needs their consent
    l.ask = { by: me, at: shNow() };
    shLog(me, 'ask', { to: other });
    shNotify(other, { from: me, act: 'ask', link: l.id, tx: 'ითხოვს შენი სამუშაოს ნახვას — დაეთანხმე ან უარყავი.' });
    shEmit();
    return 'asked';
  }
  if (field === 'see') { l.see[owner] = val ? 'on' : 'off'; if (!val) { l.edit[owner] = false; if (owner === other && SH.whose === other) SH.whose = null; } }
  else l.edit[owner] = !!val;
  if (l.status === 'active') {
    shLog(me, 'grant', { to: other, note: shFlagText(field, owner === me, val) });
    if (owner === me) shNotify(other, { from: me, tx: shFlagText(field, false, val, true) });
  }
  shEmit();
  return 'set';
}
function shFlagText(field, mine, val, forOther) {
  if (forOther) return field === 'see' ? (val ? 'გაგიზიარა თავისი სამუშაო — ახლა ხედავ მის ჩანაწერებს.' : 'შენთვის დამალა თავისი სამუშაო.')
    : (val ? 'მოგცა უფლება, მის ანგარიშში შექმნა და რედაქტირება.' : 'მოგიხსნა მის ანგარიშში შექმნისა და რედაქტირების უფლება.');
  if (field === 'see') return (mine ? 'ჩემი სამუშაოს ჩვენება' : 'მისი სამუშაოს ნახვა') + (val ? ' — ჩართო' : ' — გამორთო');
  return 'ჩემ ნაცვლად შექმნა/რედაქტირება' + (val ? ' — ჩართო' : ' — გამორთო');
}
function shAnswerAsk(id, yes) {
  const me = shMe(), l = SH.links.find(x => x.id === id); if (!l || !l.ask) return;
  const by = l.ask.by; l.ask = null;
  if (yes) l.see[me] = 'on';
  shLog(me, yes ? 'grant' : 'decline', { to: by, note: yes ? 'ჩემი სამუშაოს ჩვენება — დაეთანხმა' : 'სამუშაოს ნახვის მოთხოვნა' });
  shNotify(by, { from: me, tx: yes ? 'დაეთანხმა — ახლა ხედავ მის სამუშაოს.' : 'უარყო სამუშაოს ნახვის მოთხოვნა.' });
  shEmit();
}
function shProtectOn(uid) { return SH.protect[uid] !== false; }
function shSetProtect(val) { const me = shMe(); SH.protect[me] = !!val; shLog(me, 'grant', { note: 'წაშლა მხოლოდ ჩემი დასტურით — ' + (val ? 'ჩართო' : 'გამორთო') }); shEmit(); }

// ---------------------------------------------------------------- create / edit hooks (called from the app)
function shOnCreate(t) {
  if (!t) return null;
  const me = shMe(), w = shWhose();
  const acc = w && shCanEdit(me, w) ? w : me;
  t.account = acc; t.createdBy = me;
  if (acc !== me) {
    shTaskLog(t, me, 'შექმნა ასისტენტმა — ანგარიში: ' + shName(acc));
    shLog(me, 'create', { acc, uid: t.uid, title: t.title });
    shNotify(acc, { from: me, tx: 'შექმნა ჩანაწერი შენს ანგარიშში — ' + t.uid + ' ' + t.title, go: { view: 'task', taskId: t.uid } });
  }
  if (acc !== SH_ME0 || me !== SH_ME0) shTouch(t);
  shEmit();
  return acc;
}
// prev = the item before the edit (JSON string from the edit-mode snapshot, or a shPick snapshot)
function shOnEdit(t, prev) {
  if (!t) return;
  const me = shMe(), acc = shAccountOf(t);
  let before = null;
  try { before = prev ? shPick(typeof prev === 'string' ? JSON.parse(prev) : prev) : (SH_BASE[t.uid] || null); } catch (e) {}
  const c = before ? shRecord(t, before, me, 'edit') : null;
  if (acc === me || !acc) { if (c) shTouch(t); if (c || SH.tasks[t.uid]) shEmit(); return; }
  const wait = c && c.status === 'pending';
  shTaskLog(t, me, 'შეცვალა — ანგარიში: ' + shName(acc) + (wait ? ' · ელოდება მფლობელის დასტურს' : ''));
  shLog(me, 'edit', { acc, uid: t.uid, title: t.title, ch: c && c.id, note: c ? shKeysText(c.keys) : '' });
  shNotify(acc, { from: me, act: wait ? 'edit' : null, ch: c && c.id, uid: t.uid,
    tx: 'შეცვალა ჩანაწერი შენს ანგარიშში — ' + t.uid + ' ' + t.title + (wait ? ' (' + shKeysText(c.keys) + '). წინა ვერსია შენახულია — დატოვე ან დააბრუნე.' : ''),
    go: wait ? { view: 'settings', sec: 'access', tab: 'approvals' } : { view: 'task', taskId: t.uid } });
  shTouch(t); shEmit();
}
// view-mode edits (status pill, inline controls): the task card remembers the version it opened with
function shSeen(t) { if (t && SH && !SH_BASE[t.uid]) SH_BASE[t.uid] = shPick(t); }
function shViewEdit(t) { if (t && SH_BASE[t.uid] && shKeysDiff(SH_BASE[t.uid], shPick(t)).length) shOnEdit(t, SH_BASE[t.uid]); }

// ---------------------------------------------------------------- versions: keep / return / apply again / back to a version
const shChange = (id) => (SH && SH.changes || []).find(c => c.id === id);
const shPendingFor = (acc) => SH.changes.filter(c => c.status === 'pending' && c.acc === acc && shTaskBy(c.uid));
const shPendingOf = (uid) => SH.changes.find(c => c.status === 'pending' && c.uid === uid);
const shByOther = (c) => !!c && c.who !== c.acc;
// may the current user take this item back to an earlier version? (owner, or someone with edit rights there)
function shCanVersion(acc) { const me = shMe(); return !!acc && (acc === me || shCanEdit(me, acc)); }
function shTargetOf(c, which) {
  const t = shTaskBy(c.uid), s = shPick(t);
  if (which === 'before' || which === 'after') { c.keys.forEach(k => { s[k] = shClone(c[which][k]); }); return s; }
  return Object.assign(s, shClone(which === 'vbefore' ? c.before : c.after));
}
function shApplyTo(c, which, kind) {
  const me = shMe(), t = shTaskBy(c.uid); if (!t) return null;
  const before = shPick(t);
  shPut(t, shTargetOf(c, which));
  const r = shRecord(t, before, me, kind, c.id);
  return { t, r };
}
function shKeep(id) {
  const me = shMe(), c = shChange(id); if (!c || c.status !== 'pending' || c.acc !== me) return false;
  c.status = 'kept'; c.dec = { by: me, at: shNow() };
  const t = shTaskBy(c.uid);
  if (t) shTaskLog(t, me, 'დაადასტურა ცვლილება — ' + shName(c.who) + ' (' + shKeysText(c.keys) + ')');
  shLog(me, 'keep', { acc: me, uid: c.uid, title: c.title, to: c.who, ch: c.id, note: shKeysText(c.keys) });
  shNotify(c.who, { from: me, tx: 'დაადასტურა შენი ცვლილება — ' + c.uid + ' ' + c.title + '.', go: { view: 'task', taskId: c.uid } });
  if (t) shTouch(t); shEmit();
  return true;
}
// owner returns the previous version of the fields this change touched; the change stays in the history
function shReturn(id) {
  const me = shMe(), c = shChange(id); if (!c || c.acc !== me || !['pending', 'kept'].includes(c.status)) return false;
  const x = shApplyTo(c, 'before', 'return'); if (!x) return false;
  c.status = 'returned'; c.dec = { by: me, at: shNow() };
  shTaskLog(x.t, me, 'დააბრუნა წინა ვერსია — ' + shName(c.who) + '-ის ცვლილება (' + shKeysText(c.keys) + ') ისტორიაშია');
  shLog(me, 'return', { acc: me, uid: c.uid, title: c.title, to: c.who, ch: c.id, note: shKeysText(c.keys) });
  shNotify(c.who, { from: me, tx: 'დააბრუნა წინა ვერსია — ' + c.uid + ' ' + c.title + '. შენი ცვლილება ისტორიაშია.', go: { view: 'task', taskId: c.uid } });
  shTouch(x.t); shEmit();
  return true;
}
// a returned change is applied again
function shReapply(id) {
  const me = shMe(), c = shChange(id); if (!c || c.acc !== me || c.status !== 'returned') return false;
  const x = shApplyTo(c, 'after', 'reapply'); if (!x) return false;
  c.status = 'kept'; c.dec = { by: me, at: shNow(), again: true };
  shTaskLog(x.t, me, 'ხელახლა გამოიყენა ' + shName(c.who) + '-ის ცვლილება (' + shKeysText(c.keys) + ')');
  shLog(me, 'reapply', { acc: me, uid: c.uid, title: c.title, to: c.who, ch: c.id, note: shKeysText(c.keys) });
  shNotify(c.who, { from: me, tx: 'ხელახლა გამოიყენა შენი ცვლილება — ' + c.uid + ' ' + c.title + '.', go: { view: 'task', taskId: c.uid } });
  shTouch(x.t); shEmit();
  return true;
}
// the whole item back to the version before ('vbefore') or right after ('vafter') a change
function shToVersion(id, which) {
  const me = shMe(), c = shChange(id); if (!c || !shCanVersion(c.acc)) return null;
  const x = shApplyTo(c, which, 'restore'); if (!x) return null;
  const label = shVerLabel(c, which);
  shTaskLog(x.t, me, 'დააბრუნა ვერსიაზე — ' + label);
  shLog(me, 'version', { acc: c.acc, uid: c.uid, title: c.title, ch: x.r && x.r.id, note: label });
  if (x.r && x.r.status === 'pending') shNotify(c.acc, { from: me, act: 'edit', ch: x.r.id, uid: c.uid,
    tx: 'დააბრუნა ვერსიაზე — ' + c.uid + ' ' + c.title + ' (' + shKeysText(x.r.keys) + '). წინა ვერსია შენახულია — დატოვე ან დააბრუნე.', go: { view: 'settings', sec: 'access', tab: 'approvals' } });
  shTouch(x.t); shEmit();
  return x.r;
}
const shVerLabel = (c, which) => which === 'vbefore' ? 'ვერსია ' + c.at + '-მდე (' + shName(c.who) + '-ის ცვლილებამდე)' : 'ვერსია ' + c.at + ' · ' + shName(c.who);
// display a field value
function shFmt(k, v) {
  if (v === undefined || v === null || v === '' || (Array.isArray(v) && !v.length)) return '—';
  if (k === 'status') return (UTMS_STATUS[v] || {}).label || String(v);
  if (k === 'owner' || k === 'curator') return shName(v);
  if (k === 'stakeholders') return v.map(shName).join(', ');
  if (k === 'priority') return ({ high: 'მაღალი', med: 'საშუალო', low: 'დაბალი' })[v] || String(v);
  if (k === 'budget' || k === 'spent') return Number(v).toLocaleString('ka-GE') + ' ₾';
  if (k === 'progress') return v + '%';
  if (k === 'kpis') return v.map(x => (x.label || 'KPI') + ': ' + x.current + ' / ' + x.target).join(' · ');
  if (k === 'files') return v.map(f => f.name + (f.ver > 1 ? ' v' + f.ver : '')).join(', ');
  if (k === 'tags') return v.join(', ');
  const s = String(v);
  return s.length > 110 ? s.slice(0, 108) + '…' : s;
}

// ---------------------------------------------------------------- delete with owner approval + trash
// Anyone other than the account owner who deletes an item in that account only creates a request.
function shNeedsApproval(t) {
  const me = shMe(), acc = shAccountOf(t);
  if (!acc || acc === me) return false;
  const u = window.userById && userById(acc);
  return !!u && !u.group && shProtectOn(acc);
}
// rights for the delete menu item: null = fall back to the role rules
function shDelRight(t) {
  if (!t) return null;
  if (t.pendingDel) return { ok: false, why: 'წაშლის მოთხოვნა უკვე გაგზავნილია — ელოდება ანგარიშის მფლობელის დასტურს (' + shName(shAccountOf(t)) + ').' };
  const me = shMe();
  if (me === SH_ME0) return null;
  const acc = shAccountOf(t);
  if (acc === me) return { ok: true };
  if (shCanEdit(me, acc)) return { ok: true, pending: true };
  return { ok: false, why: 'ამ ანგარიშში მხოლოდ ნახვის უფლება გაქვს — წაშლა მიუწვდომელია.' };
}
function shDelete(t, reason) {
  const me = shMe(), acc = shAccountOf(t);
  if (shNeedsApproval(t)) {
    t.pendingDel = { by: me, at: shNow(), reason: reason || '' };
    shTaskLog(t, me, 'ითხოვს წაშლას — ჩანაწერი რჩება, სანამ ანგარიშის მფლობელი არ დაადასტურებს (' + shName(acc) + ')');
    shLog(me, 'delreq', { acc, uid: t.uid, title: t.title, note: reason });
    shNotify(acc, { from: me, act: 'del', uid: t.uid, tx: 'ითხოვს წაშლას — ' + t.uid + ' ' + t.title + (reason ? ' · საფუძველი: ' + reason : '') + '. ჩანაწერი რჩება, სანამ არ დაადასტურებ.',
      go: { view: 'settings', sec: 'access', tab: 'approvals' } });
    shTouch(t); shEmit();
    return { pending: true, to: acc, n: 0 };
  }
  const n = softDeleteTask(t, reason, me);
  shLog(me, 'delete', { acc, uid: t.uid, title: t.title, note: reason });
  shTouch(t); shEmit();
  return { pending: false, to: acc, n };
}
function shApprove(uid) {
  const me = shMe(), t = UTMS_TASKS.find(x => x.uid === uid); if (!t || !t.pendingDel) return false;
  const p = t.pendingDel; t.pendingDel = null;
  softDeleteTask(t, 'დადასტურებული წაშლა' + (p.reason ? ' — ' + p.reason : ''), p.by);
  if (t.deleted) t.deleted.approvedBy = me;
  shTaskLog(t, me, 'დაადასტურა წაშლა — ჩანაწერი ნაგავშია, ' + SH_TRASH_DAYS + ' დღე აღდგენადია');
  shLog(me, 'approve', { acc: me, uid, title: t.title, to: p.by });
  shNotify(p.by, { from: me, tx: 'დაადასტურა წაშლა — ' + uid + ' ' + t.title + ' ნაგავშია.', go: { view: 'task', taskId: uid } });
  shTouch(t); shEmit();
  return true;
}
function shReject(uid) {
  const me = shMe(), t = UTMS_TASKS.find(x => x.uid === uid); if (!t || !t.pendingDel) return false;
  const p = t.pendingDel; t.pendingDel = null;
  shTaskLog(t, me, 'უარყო წაშლის მოთხოვნა — ჩანაწერი დაბრუნდა');
  shLog(me, 'reject', { acc: me, uid, title: t.title, to: p.by });
  shNotify(p.by, { from: me, tx: 'უარყო წაშლის მოთხოვნა — ' + uid + ' ' + t.title + ' რჩება.', go: { view: 'task', taskId: uid } });
  shTouch(t); shEmit();
  return true;
}
function shCancelReq(uid) {
  const me = shMe(), t = UTMS_TASKS.find(x => x.uid === uid); if (!t || !t.pendingDel) return false;
  t.pendingDel = null;
  shTaskLog(t, me, 'გააუქმა წაშლის მოთხოვნა');
  shLog(me, 'cancel', { acc: shAccountOf(t), uid, title: t.title });
  shTouch(t); shEmit();
  return true;
}
function shRestore(uid) {
  const me = shMe(), t = UTMS_TASKS.find(x => x.uid === uid); if (!t || !t.deleted) return false;
  undeleteTask(t);
  shLog(me, 'restore', { acc: shAccountOf(t), uid, title: t.title });
  shTouch(t); shEmit();
  return true;
}
const shDaysLeft = (t) => {
  if (!t.deleted || !t.deleted.at) return SH_TRASH_DAYS;
  const d = (GANTT_TODAY - new Date(t.deleted.at)) / 864e5;
  return Math.max(0, SH_TRASH_DAYS - Math.floor(isNaN(d) ? 0 : d));
};

// ---------------------------------------------------------------- accounts I control (AIL-321)
// A user names other accounts they control; the account's owner must accept (like an invitation) and either side
// can stop it any time. Control = back up, download and restore that account + see its log.
const shCtlMine = (me) => SH.ctl.filter(k => k.by === me && k.status !== 'ended');
const shCtlOver = (me) => SH.ctl.filter(k => k.acc === me && k.status !== 'ended');
const shCtlAccounts = (me) => SH.ctl.filter(k => k.by === me && k.status === 'active').map(k => k.acc);
const shManaged = (me) => [me].concat(shCtlAccounts(me).filter(a => a !== me));
function shCtlReq(acc) {
  const me = shMe();
  if (!acc || acc === me || SH.ctl.some(k => k.by === me && k.acc === acc && k.status !== 'ended')) return null;
  const k = { id: 'C' + (++SH.seq), by: me, acc, status: 'pending', at: shNow() };
  SH.ctl.push(k);
  shLog(me, 'ctlreq', { to: acc, acc });
  shNotify(acc, { from: me, act: 'ctl', link: k.id, tx: 'ითხოვს შენი ანგარიშის მართვას — ბექაფი, აღდგენა და ჟურნალი. დაეთანხმე ან უარყავი.' });
  shEmit();
  return k;
}
function shCtlAnswer(id, yes) {
  const me = shMe(), k = SH.ctl.find(x => x.id === id); if (!k || k.status !== 'pending' || k.acc !== me) return;
  if (yes) { k.status = 'active'; k.acceptedAt = shNow(); } else { k.status = 'ended'; k.endedAt = shNow(); }
  shLog(me, yes ? 'ctlok' : 'ctlno', { to: k.by, acc: k.acc });
  shNotify(k.by, { from: me, tx: yes ? 'დაეთანხმა — ახლა მართავ მის ანგარიშს: ბექაფი, აღდგენა, ჟურნალი.' : 'უარყო ანგარიშის მართვის მოთხოვნა.', go: { view: 'settings', sec: 'access', tab: yes ? 'backup' : 'people' } });
  shEmit();
}
// either side: cancel a pending request or stop an active one
function shCtlStop(id) {
  const me = shMe(), k = SH.ctl.find(x => x.id === id); if (!k || k.status === 'ended') return;
  const other = k.by === me ? k.acc : k.by;
  k.status = 'ended'; k.endedAt = shNow();
  shLog(me, 'ctlstop', { to: other, acc: k.acc });
  shNotify(other, { from: me, tx: k.by === me ? 'შეწყვიტა შენი ანგარიშის მართვა.' : 'შეწყვიტა შენთვის თავისი ანგარიშის მართვის უფლება.' });
  shEmit();
}
// log entries the current user may read: their own, about them, their account and every account they control
function shLogFor(me) {
  const accs = shManaged(me);
  return SH.log.filter(e => accs.includes(e.acc) || e.who === me || e.to === me);
}

// ---------------------------------------------------------------- backup
function shAccountItems(me) {
  const roots = UTMS_TASKS.filter(t => !t.parent && shAccountOf(t) === me);
  const ids = roots.map(r => r.uid);
  return roots.concat(UTMS_TASKS.filter(t => t.parent && ids.includes(t.parent)));
}
function shCounts(items) {
  const live = items.filter(t => !t.deleted && !t.parent);
  return {
    tasks: live.filter(t => !t.aiSource && t.status !== 'draft').length,
    drafts: live.filter(t => !t.aiSource && t.status === 'draft').length,
    tickets: live.filter(t => !!t.aiSource).length,
    trash: items.filter(t => t.deleted && !t.parent).length,
  };
}
const shCountText = (c) => `${c.tasks} ამოცანა · ${c.drafts} პროექტი · ${c.tickets} AI თიქეთი`;
function shSnapshot(me, kind) {
  const items = shAccountItems(me).map(shClone);
  return { id: 'B' + (++SH.seq), user: me, kind, at: shNow(), items, counts: shCounts(items) };
}
function shBackupsOf(me) {
  if (!SH.backups.some(b => b.user === me) && me !== SH_ME0) {
    // every user gets simulated automatic daily backups
    [2, 1, 0].forEach(d => { const b = shSnapshot(me, 'auto'); b.at = shStamp(d, 3, 0); SH.backups.push(b); });
  }
  return SH.backups.filter(b => b.user === me);
}
function shPrune(me) {
  const mine = SH.backups.filter(b => b.user === me);
  const keep = new Set(mine.slice(0, 14).map(b => b.id));
  SH.backups = SH.backups.filter(b => b.user !== me || keep.has(b.id));
}
function shBackupNow(acc) {
  const me = shMe(); acc = acc || me;
  const b = shSnapshot(acc, 'manual');
  SH.backups.unshift(b); shPrune(acc);
  shLog(me, 'backup', { acc, note: shCountText(b.counts) });
  shEmit();
  return b;
}
function shBackupFile(b) {
  return { format: 'utms-backup', version: 1, user: { id: b.user, name: shName(b.user) }, kind: b.kind, createdAt: b.at, counts: b.counts, items: b.items };
}
function shDownload(b) {
  const me = shMe();
  const blob = new Blob([JSON.stringify(shBackupFile(b), null, 2)], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url; a.download = 'utms-backup-' + b.user + '-' + b.at.replace(/[^0-9]+/g, '-').replace(/-+$/, '') + '.json';
  document.body.appendChild(a); a.click(); a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1500);
  shLog(me, 'download', { acc: b.user, note: b.at });
  shEmit();
}
// parse an uploaded file → { items, at, user } or { err }
function shParseFile(text, allowed) {
  let j; try { j = JSON.parse(text); } catch (e) { return { err: 'ფაილი ვერ წაიკითხა — ეს არ არის JSON.' }; }
  if (!j || j.format !== 'utms-backup' || !Array.isArray(j.items)) return { err: 'ეს არ არის UTMS-ის ბექაფის ფაილი (format: utms-backup).' };
  if (!j.items.every(x => x && typeof x.uid === 'string' && typeof x.title === 'string' && typeof x.status === 'string')) return { err: 'ფაილში ჩანაწერები დაზიანებულია — აღდგენა შეუძლებელია.' };
  const uid = j.user && j.user.id;
  const ok = allowed || [shMe()];
  if (uid && !ok.includes(uid)) return { err: 'ეს ბექაფი სხვა მომხმარებლისაა (' + ((j.user && j.user.name) || uid) + '). აღადგენ მხოლოდ საკუთარ ბექაფს ან იმ ანგარიშისას, რომელსაც მართავ.' };
  return { items: j.items, at: j.createdAt || '—', user: uid || shMe() };
}
const shSig = (t) => JSON.stringify([t.title, t.status, t.owner, t.end, t.budget, t.progress, t.kpi && t.kpi.current, !!t.deleted, !!t.pendingDel]);
function shDiff(me, items) {
  const cur = shAccountItems(me).filter(t => !t.parent), snap = items.filter(t => !t.parent);
  const back = [], gone = [], changed = [];
  snap.forEach(s => {
    const c = cur.find(x => x.uid === s.uid);
    if (!c || (c.deleted && !s.deleted)) back.push(s);
    else if (shSig(c) !== shSig(s)) changed.push(s);
  });
  cur.forEach(c => { if (!c.deleted && !snap.some(s => s.uid === c.uid)) gone.push(c); });
  return { before: shCounts(cur), after: shCounts(snap), back, gone, changed, none: !back.length && !gone.length && !changed.length };
}
function shRestoreBackup(items, label, acc) {
  const actor = shMe(), me = acc || actor;   // me = the account being restored
  const safety = shSnapshot(me, 'safety');
  SH.backups.unshift(safety);
  const snapIds = items.map(x => x.uid);
  items.forEach(x => {
    const c = shClone(x);
    const t = UTMS_TASKS.find(y => y.uid === x.uid);
    if (t) { Object.keys(t).forEach(k => { delete t[k]; }); Object.assign(t, c); }
    else UTMS_TASKS.push(c);
    SH.tasks[c.uid] = shClone(c);
  });
  shAccountItems(me).filter(t => !t.parent && !t.deleted && !snapIds.includes(t.uid)).forEach(t => {
    softDeleteTask(t, 'აღდგენა ბექაფიდან — ' + label, actor); shTouch(t);
  });
  items.filter(x => !x.parent).forEach(x => { const t = UTMS_TASKS.find(y => y.uid === x.uid); if (t) { shTaskLog(t, actor, 'აღდგა ბექაფიდან — ' + label); SH_BASE[t.uid] = shPick(t); } });
  shPrune(me);
  shLog(actor, 'restorebk', { acc: me, note: label });
  if (me !== actor) shNotify(me, { from: actor, tx: 'აღადგინა შენი ანგარიში ბექაფიდან — ' + label + '. მანამდე არსებული მდგომარეობა შენახულია ბექაფად „აღდგენამდე“.', go: { view: 'settings', sec: 'access', tab: 'backup' } });
  shEmit();
  return safety;
}

// ---------------------------------------------------------------- small UI pieces used across views
const ShAv = ({ id, size }) => {
  const u = shUser(id);
  return <span className="sh-av" style={{ background: u.color, width: size || 28, height: size || 28 }} aria-hidden="true">{u.initials}</span>;
};
// list / Kanban / Gantt / cards: who created it + pending delete
function ShareMark({ t }) {
  if (!t) return null;
  const acc = shAccountOf(t);
  const by = t.createdBy && t.createdBy !== acc ? t.createdBy : null;
  const ch = SH && shPendingOf(t.uid);
  if (!by && !t.pendingDel && !ch) return null;
  return (
    <>
      {ch && <span className="sh-mark ed" title={'ცვლილება დასტურის მოლოდინში — ' + shName(ch.who) + ': ' + shKeysText(ch.keys) + '; დასტური: ' + shName(acc)}>
        <Icon n="pencil" size={11}/>დასტურის მოლოდინში</span>}
      {t.pendingDel && <span className="sh-mark pend" title={'წაშლის მოლოდინში — ითხოვს ' + shName(t.pendingDel.by) + '; დასტური: ' + shName(acc)}>
        <Icon n="trash" size={11}/>წაშლის მოლოდინში</span>}
      {by && <span className="sh-mark by" title={'შექმნა ' + shName(by) + (shLinkBetween(by, acc) && shLinkBetween(by, acc).asst === by ? ' — ასისტენტი' : '') + ' · ანგარიში: ' + shName(acc)}>
        <i style={{ background: shUser(by).color }} aria-hidden="true">{shUser(by).initials}</i>შექმნა: {shFirst(by)}</span>}
    </>
  );
}

// "ვისი სამუშაო" switcher — page head of tasks, AI tickets, projects and drafts
function ShWhose() {
  useShare();
  const me = shMe(), opts = shVisibleAccounts(me), w = shWhose();
  const id = React.useId();
  if (!opts.length) return null;
  return (
    <div className="sh-whose">
      <span className="sh-whose-l" id={id}><Icon n="users" size={13}/>ვისი სამუშაო</span>
      <USelect className="sel sh-whose-sel" aria-labelledby={id} value={w || ''} onChange={(e) => shSetWhose(e.target.value || null)}>
        <option value="">ჩემი ანგარიში</option>
        {opts.map(u => <option key={u} value={u}>{shName(u) + ' · ' + shRelLabel(shLinkBetween(me, u), me)}</option>)}
      </USelect>
    </div>
  );
}
function ShWhoseBanner({ count }) {
  useShare();
  const me = shMe(), w = shWhose();
  if (!w) return null;
  const can = shCanEdit(me, w);
  return (
    <div className="sh-banner" role="status">
      <ShAv id={w} size={30}/>
      <div className="tx">
        <b>ხედავ: {shName(w)} — {shRelLabel(shLinkBetween(me, w), me)}</b>
        <span>{count != null ? count + ' ჩანაწერი · ' : ''}{can ? 'შეგიძლია მის ანგარიშში შექმნა და რედაქტირება. წაშლა მის დასტურს საჭიროებს.' : 'მხოლოდ ნახვა — ცვლილებას ვერ შეიტან.'}</span>
      </div>
      <button className="tb-btn outline sm" onClick={() => shSetWhose(null)}><Icon n="back" size={13}/> ჩემს ანგარიშზე დაბრუნება</button>
    </div>
  );
}

// task card: pending edit / pending delete banners with the account owner's decision
function SharePendingBanner(props) {
  useShare();
  const t = props.t;
  if (!t || !SH) return null;
  const ch = shPendingOf(t.uid);
  if (!ch && !t.pendingDel) return null;
  return <>{ch && <ShEditBanner c={ch} {...props}/>}{t.pendingDel && <ShDelBanner {...props}/>}</>;
}
function ShEditBanner({ t, c, onChange, onToast }) {
  const [dlg, setDlg] = useStateSh(null);
  const owner = c.acc === shMe();
  return (
    <div className="ed-banner sh-ed-banner">
      <span className="ic"><Icon n="pencil" size={15}/></span>
      <div className="tx"><b>ცვლილება დასტურის მოლოდინში — წინა ვერსია შენახულია</b>
        <span>შეცვალა {shName(c.who)} · {c.at}. {owner ? 'დატოვე ცვლილება ან დააბრუნე წინა ვერსია — დაბრუნებული ცვლილებაც ისტორიაში რჩება.' : 'დასტური: ' + shName(c.acc) + '.'}</span>
        <ShDiff c={c}/>
      </div>
      {owner && <span className="sh-pend-acts">
        <ShChangeActs c={c} onPick={(x, w) => setDlg({ c: x, which: w })} onToast={(m) => { onChange && onChange(); onToast && onToast(m); }}/>
      </span>}
      {dlg && <ShVersionDialog d={dlg} onClose={() => setDlg(null)} onToast={onToast}/>}
    </div>
  );
}
function ShDelBanner({ t, onChange, onToast }) {
  const me = shMe(), acc = shAccountOf(t), p = t.pendingDel;
  const owner = acc === me, mine = p.by === me;
  const done = (m) => { onChange && onChange(); onToast && onToast(m); };
  return (
    <div className="ed-banner sh-pend-banner">
      <span className="ic"><Icon n="trash" size={15}/></span>
      <div className="tx"><b>წაშლის მოლოდინში — ჩანაწერი ჯერ არ წაშლილა</b>
        <span>ითხოვს {shName(p.by)} · {p.at}{p.reason ? ' — ' + p.reason : ''}. {owner ? 'დადასტურების შემდეგ გადავა ნაგავში (' + SH_TRASH_DAYS + ' დღე აღდგენადია).' : 'დასტური: ' + shName(acc) + '.'}</span></div>
      <span className="sh-pend-acts">
        {owner && <>
          <button className="tb-btn outline sm" onClick={() => { shReject(t.uid); done(t.uid + ' — წაშლა უარყოფილია, ჩანაწერი რჩება'); }}><Icon n="ban" size={13}/> უარყოფა</button>
          <button className="tb-btn danger sm" onClick={() => { shApprove(t.uid); done(t.uid + ' — წაშლა დადასტურდა, ნაგავშია ' + SH_TRASH_DAYS + ' დღე'); }}><Icon n="check" size={13}/> დადასტურება</button>
        </>}
        {!owner && mine && <button className="tb-btn outline sm" onClick={() => { shCancelReq(t.uid); done(t.uid + ' — წაშლის მოთხოვნა გაუქმდა'); }}><Icon n="revert" size={13}/> მოთხოვნის გაუქმება</button>}
      </span>
    </div>
  );
}

// notifications page: inline decision buttons
function ShNotifActs({ n, onToast }) {
  useShare();
  if (!n || !n.act) return null;
  if (!shNotifOpen(n)) return <span className="sh-n-done">{n.act === 'del' || n.act === 'edit' ? 'გადაწყვეტილია' : 'პასუხი გაცემულია'}</span>;
  const toast = (m) => onToast && onToast(m);
  if (n.act === 'del') return (
    <span className="sh-n-acts">
      <button className="tb-btn outline sm" onClick={() => { shReject(n.uid); toast(n.uid + ' — წაშლა უარყოფილია, ჩანაწერი რჩება'); }}>უარყოფა</button>
      <button className="tb-btn danger sm" onClick={() => { shApprove(n.uid); toast(n.uid + ' — წაშლა დადასტურდა, ნაგავშია ' + SH_TRASH_DAYS + ' დღე'); }}>დადასტურება</button>
    </span>
  );
  if (n.act === 'edit') return (
    <span className="sh-n-acts">
      <button className="tb-btn outline sm" onClick={() => window.UTMS_NAV && UTMS_NAV({ view: 'task', taskId: n.uid })}>გახსნა</button>
      <button className="tb-btn primary sm" onClick={() => { shKeep(n.ch); toast(n.uid + ' — ცვლილება დატოვებულია'); }}>დატოვება</button>
    </span>
  );
  if (n.act === 'ctl') return (
    <span className="sh-n-acts">
      <button className="tb-btn outline sm" onClick={() => { shCtlAnswer(n.link, false); toast('ანგარიშის მართვა უარყოფილია'); }}>უარყოფა</button>
      <button className="tb-btn primary sm" onClick={() => { shCtlAnswer(n.link, true); toast('დაეთანხმე — ' + shName(n.from) + ' მართავს შენს ანგარიშს'); }}>დათანხმება</button>
    </span>
  );
  if (n.act === 'invite') return (
    <span className="sh-n-acts">
      <button className="tb-btn outline sm" onClick={() => { shDecline(n.link); toast('მოწვევა უარყოფილია'); }}>უარყოფა</button>
      <button className="tb-btn primary sm" onClick={() => { shAccept(n.link); toast('მოწვევა მიღებულია — გაზიარება აქტიურია'); }}>მიღება</button>
    </span>
  );
  return (
    <span className="sh-n-acts">
      <button className="tb-btn outline sm" onClick={() => { shAnswerAsk(n.link, false); toast('მოთხოვნა უარყოფილია'); }}>უარყოფა</button>
      <button className="tb-btn primary sm" onClick={() => { shAnswerAsk(n.link, true); toast('დაეთანხმე — შენი სამუშაო ჩანს'); }}>დათანხმება</button>
    </span>
  );
}

// prototype: acting as another user
function ShActAsBar() {
  useShare();
  const me = shMe();
  if (me === SH_ME0) return null;
  return (
    <div className="sh-actas" role="status">
      <Icon n="user" size={14}/>
      <span>პროტოტიპი: შესული ხარ როგორც <b>{shName(me)}</b>. წვდომა, მოთხოვნები, ბექაფი და შეტყობინებები მისია.</span>
      <button className="tb-btn outline sm" onClick={() => { SH.actAs = SH_ME0; SH.whose = null; shEmit(); }}>თამარზე დაბრუნება</button>
    </div>
  );
}

// ---------------------------------------------------------------- versions UI (AIL-321)
const SH_CST = { pending: ['amber', 'დასტურის მოლოდინში'], kept: ['green', 'დატოვებული'], returned: ['rose', 'დაბრუნებული — ისტორიაშია'] };
// before → after per field
const ShDiff = ({ c }) => (
  <ul className="sh-diff">
    {c.keys.map(k => (
      <li key={k}><span className="k">{shFLabel(k)}</span>
        <span className="v"><s><span className="sr-only">იყო: </span>{shFmt(k, c.before[k])}</s><span className="ar" aria-hidden="true">→</span><b><span className="sr-only">გახდა: </span>{shFmt(k, c.after[k])}</b></span></li>
    ))}
  </ul>
);
// the account owner's decision on another person's change
function ShChangeActs({ c, onPick, onToast }) {
  if (!c || c.acc !== shMe()) return null;
  if (c.status === 'pending') return (<>
    <button className="tb-btn outline sm" onClick={() => onPick(c, 'before')}><Icon n="revert" size={13}/> წინა ვერსიის დაბრუნება</button>
    <button className="tb-btn primary sm" onClick={() => { shKeep(c.id); onToast && onToast(c.uid + ' — ცვლილება დატოვებულია'); }}><Icon n="check" size={13}/> დატოვება</button>
  </>);
  if (c.status === 'returned') return <button className="tb-btn outline sm" onClick={() => onPick(c, 'after')}><Icon n="revert" size={13}/> ხელახლა გამოყენება</button>;
  return null;
}
function useShModal(boxRef, onClose, setShown) {
  useEffectSh(() => {
    const prev = document.activeElement;
    let tm = 0;
    const id = requestAnimationFrame(() => { setShown(true); tm = setTimeout(() => { const b = boxRef.current && boxRef.current.querySelector('.modal-f button:not([disabled])'); b && b.focus(); }, 60); });
    const key = (e) => {
      if (e.key === 'Escape') { e.stopPropagation(); onClose(); }
      if (e.key === 'Tab' && boxRef.current) { // keep focus inside the dialog
        const f = [...boxRef.current.querySelectorAll('button:not([disabled])')]; if (!f.length) return;
        const i = f.indexOf(document.activeElement);
        if (e.shiftKey && i <= 0) { e.preventDefault(); f[f.length - 1].focus(); }
        else if (!e.shiftKey && i === f.length - 1) { e.preventDefault(); f[0].focus(); }
      }
    };
    document.addEventListener('keydown', key, true);
    return () => { cancelAnimationFrame(id); clearTimeout(tm); document.removeEventListener('keydown', key, true); prev && prev.focus && prev.focus(); };
  }, []);
}
// preview + confirmation: return the previous version / apply a returned change again / back to a version
function ShVersionDialog({ d, onClose, onToast }) {
  const boxRef = useRefSh(null);
  const [shown, setShown] = useStateSh(false);
  useShModal(boxRef, onClose, setShown);
  const { c, which } = d;
  const t = shTaskBy(c.uid);
  if (!t) return null;
  const me = shMe(), cur = shPick(t), target = shTargetOf(c, which), keys = shKeysDiff(cur, target);
  const toOwner = c.acc !== me;
  const back = 'მიმდინარე ვერსია ისტორიაში შეინახება — ნაბიჯი შექცევადია.';
  const M = {
    before: { h: 'წინა ვერსიის დაბრუნება', sub: shName(c.who) + '-ის ცვლილება · ' + c.at, ok: 'დაბრუნების დადასტურება',
      note: 'ცვლილება არ იკარგება: ის ჩანაწერის ისტორიაში რჩება და ნებისმიერ დროს შეგიძლია ხელახლა გამოიყენო.', run: () => shReturn(c.id), done: c.uid + ' — წინა ვერსია დაბრუნდა. ცვლილება ისტორიაშია.' },
    after: { h: 'ცვლილების ხელახლა გამოყენება', sub: shName(c.who) + '-ის ცვლილება · ' + c.at, ok: 'გამოყენების დადასტურება',
      note: back, run: () => shReapply(c.id), done: c.uid + ' — ცვლილება ხელახლა გამოიყენე' },
    vbefore: { h: 'ამ ვერსიაზე დაბრუნება', sub: shVerLabel(c, 'vbefore'), ok: 'დაბრუნების დადასტურება',
      note: toOwner ? 'ჩანაწერი ' + shName(c.acc) + '-ის ანგარიშშია — დაბრუნება გადავა მის დასტურის მოლოდინში. ' + back : back, run: () => shToVersion(c.id, 'vbefore'), done: c.uid + ' — ვერსია დაბრუნდა' },
    vafter: { h: 'ამ ვერსიაზე დაბრუნება', sub: shVerLabel(c, 'vafter'), ok: 'დაბრუნების დადასტურება',
      note: toOwner ? 'ჩანაწერი ' + shName(c.acc) + '-ის ანგარიშშია — დაბრუნება გადავა მის დასტურის მოლოდინში. ' + back : back, run: () => shToVersion(c.id, 'vafter'), done: c.uid + ' — ვერსია დაბრუნდა' },
  }[which];
  const run = () => { M.run(); onToast && onToast(M.done); onClose(); };
  return ReactDOM.createPortal(
    <div className={'modal-overlay' + (shown ? ' show' : '')} onClick={e => { if (e.target.classList.contains('modal-overlay')) onClose(); }}>
      <div className="modal sh-vd" role="dialog" aria-modal="true" aria-labelledby="sh-vd-h" aria-describedby="sh-vd-s" ref={boxRef}>
        <div className="modal-h">
          <div className="ti">
            <span className="ta-dlg-ic"><Icon n="revert" size={16}/></span>
            <div><h2 id="sh-vd-h">{M.h}</h2><span className="sub" id="sh-vd-s"><span className="mono">{c.uid}</span> {t.title} · {M.sub}</span></div>
          </div>
          <button className="x" onClick={onClose} aria-label="დახურვა"><Icon n="x" size={17}/></button>
        </div>
        <div className="modal-b nt-body">
          <DSec icon="info" title="რა შეიცვლება">
            {keys.length ? (
              <table className="sh-vt">
                <caption className="sr-only">ველები, რომლებიც შეიცვლება</caption>
                <thead><tr><th scope="col">ველი</th><th scope="col">ახლა</th><th scope="col">დასტურის შემდეგ</th></tr></thead>
                <tbody>{keys.map(k => <tr key={k}><th scope="row">{shFLabel(k)}</th><td>{shFmt(k, cur[k])}</td><td><b>{shFmt(k, target[k])}</b></td></tr>)}</tbody>
              </table>
            ) : <div className="note-box"><Icon n="check" size={14}/><span>ეს ვერსია უკვე მიმდინარეა — შესაცვლელი არაფერია.</span></div>}
          </DSec>
          <div className="note-box"><Icon n="info" size={14}/><span>{M.note}</span></div>
        </div>
        <div className="modal-f">
          <button className="tb-btn outline" onClick={onClose}>გაუქმება</button>
          <button className="tb-btn primary" style={{ marginLeft: 'auto' }} disabled={!keys.length} onClick={run}><Icon n="revert" size={13}/> {M.ok}</button>
        </div>
      </div>
    </div>, document.body);
}
// task card › „ვერსიები“: every saved version — who, when, what changed (before → after)
function ShVersions({ t, onToast }) {
  useShare();
  const [dlg, setDlg] = useStateSh(null);
  if (!t || !SH) return null;
  const list = SH.changes.filter(c => c.uid === t.uid);
  if (!list.length) return <p className="sh-hint sh-ver-empty">ჯერ არცერთი ცვლილება არ შენახულა. ყოველი შენახვისას წინა ვერსია აქ დარჩება — ვინ, როდის და რა შეცვალა.</p>;
  const acc = shAccountOf(t), canV = shCanVersion(acc), cur = shPick(t), n = list.length;
  const isCur = (snap) => !shKeysDiff(cur, Object.assign({}, cur, snap)).length;
  const pick = (c, which) => setDlg({ c, which });
  const relOf = (c) => { if (!shByOther(c)) return 'ანგარიშის მფლობელი'; const l = shLinkBetween(c.who, c.acc); return l && l.asst === c.who ? 'ასისტენტი' : 'სხვა მომხმარებელი'; };
  let curShown = false;
  const base = list[n - 1], baseCur = list.every(c => !isCur(c.after)) && isCur(base.before);
  return (
    <div className="sh-vwrap">
      <p className="sh-hint">{n + 1} ვერსია · ასისტენტის ცვლილებები ცალკეა მონიშნული. ნებისმიერ ვერსიაზე დაბრუნება — წინასწარი ნახვით და დასტურით.</p>
      <ol className="sh-vers">
        {list.map((c, i) => {
          const here = !curShown && isCur(c.after); if (here) curShown = true;
          const st = SH_CST[c.status], v = 'v' + (n - i + 1);
          return (
            <li key={c.id} className={'sh-ver' + (shByOther(c) ? ' other' : '') + (c.status === 'pending' ? ' pend' : '') + (c.status === 'returned' ? ' ret' : '')}>
              <div className="sh-ver-h">
                <span className="sh-ver-n mono">{v}</span>
                <ShAv id={c.who} size={24}/>
                <span className="tx"><b>{shName(c.who)}</b> <span className="sh-ver-rel">{relOf(c)}</span> {SH_KIND[c.kind] || 'შეცვალა'}</span>
                <time>{c.at}</time>
              </div>
              <div className="sh-ver-pills">
                {st && <span className={'pill ' + st[0]}><span className="pdot"/>{st[1]}</span>}
                {here && <span className="pill gray">მიმდინარე ვერსია</span>}
                {c.dec && c.status !== 'pending' && <span className="sh-since">{c.status === 'returned' ? 'დააბრუნა' : c.dec.again ? 'ხელახლა გამოიყენა' : 'დაადასტურა'} {shName(c.dec.by)} · {c.dec.at}</span>}
              </div>
              <ShDiff c={c}/>
              <span className="sh-row-a">
                <ShChangeActs c={c} onPick={pick} onToast={onToast}/>
                {canV && !here && <button className="tb-btn outline sm" aria-label={'ამ ვერსიაზე დაბრუნება — ' + v} onClick={() => pick(c, 'vafter')}><Icon n="revert" size={13}/> ამ ვერსიაზე დაბრუნება</button>}
              </span>
            </li>
          );
        })}
        <li className="sh-ver base">
          <div className="sh-ver-h">
            <span className="sh-ver-n mono">v1</span>
            <span className="tx"><b>ვერსია პირველ შენახულ ცვლილებამდე</b></span>
            <time>{base.at}-მდე</time>
          </div>
          {baseCur && <div className="sh-ver-pills"><span className="pill gray">მიმდინარე ვერსია</span></div>}
          {canV && !baseCur && <span className="sh-row-a"><button className="tb-btn outline sm" aria-label="ამ ვერსიაზე დაბრუნება — v1" onClick={() => pick(base, 'vbefore')}><Icon n="revert" size={13}/> ამ ვერსიაზე დაბრუნება</button></span>}
        </li>
      </ol>
      {dlg && <ShVersionDialog d={dlg} onClose={() => setDlg(null)} onToast={onToast}/>}
    </div>
  );
}
const shVerCount = (t) => { const n = SH ? SH.changes.filter(c => c.uid === t.uid).length : 0; return n ? n + 1 : 1; };

// ---------------------------------------------------------------- Settings › წვდომა და ასისტენტი
const SH_TABS = [
  { k: 'people', icon: 'users', label: 'ხალხი და წვდომა' },
  { k: 'approvals', icon: 'check', label: 'დასტური და ნაგავი' },
  { k: 'log', icon: 'clock', label: 'ჟურნალი' },
  { k: 'backup', icon: 'download', label: 'ბექაფი' },
];

function ShSwitch({ on, onChange, label, disabled, hint }) {
  return (
    <label className={'sh-sw' + (disabled ? ' dis' : '')}>
      <button type="button" className="sw" role="switch" aria-checked={!!on} disabled={disabled} aria-label={label} onClick={() => !disabled && onChange(!on)}/>
      <span><b>{label}</b>{hint && <small>{hint}</small>}</span>
    </label>
  );
}

function ShAddForm({ onDone, onToast }) {
  const me = shMe();
  const taken = SH.links.filter(l => l.status !== 'ended' && (l.a === me || l.b === me)).map(l => shOther(l, me));
  const avail = shPeople().filter(u => u.id !== me && !taken.includes(u.id));
  const [who, setWho] = useStateSh(avail[0] ? avail[0].id : '');
  const [kind, setKind] = useStateSh('assistant');
  const [seeMine, setSeeMine] = useStateSh(true);
  const [seeTheirs, setSeeTheirs] = useStateSh(true);
  const [editMine, setEditMine] = useStateSh(true);
  const pickKind = (k) => { setKind(k); if (k === 'assistant') { setSeeMine(true); setSeeTheirs(true); setEditMine(true); } else { setSeeMine(true); setSeeTheirs(false); setEditMine(false); } };
  const send = () => {
    if (!who || (!seeMine && !seeTheirs)) return;
    const l = shInvite(who, { kind, seeMine, seeTheirs, editMine });
    if (l) { onToast && onToast('მოწვევა გაეგზავნა — ' + shName(who) + '. წვდომა ჩაირთვება, როცა მიიღებს.'); onDone && onDone(); }
  };
  if (!avail.length) return <p className="sh-hint">ყველა თანამშრომელთან უკვე გაქვს გაზიარება ან მოწვევა.</p>;
  return (
    <div className="sh-add">
      <div className="sh-add-row">
        <div className="field-group sh-add-who">
          <label htmlFor="sh-add-who">ვის ამატებ</label>
          <USelect id="sh-add-who" className="sel" value={who} onChange={(e) => setWho(e.target.value)}>
            {avail.map(u => <option key={u.id} value={u.id}>{u.name}</option>)}
          </USelect>
        </div>
        <div className="sh-kind" role="radiogroup" aria-label="რა როლით">
          <button type="button" role="radio" aria-checked={kind === 'assistant'} className={kind === 'assistant' ? 'on' : ''} onClick={() => pickKind('assistant')}>
            <b>ასისტენტი</b><small>ორმხრივი ხილვა · შეუძლია ჩემ ნაცვლად შექმნა</small></button>
          <button type="button" role="radio" aria-checked={kind === 'custom'} className={kind === 'custom' ? 'on' : ''} onClick={() => pickKind('custom')}>
            <b>გაზიარება</b><small>თავად აირჩიე, ვინ რას ხედავს</small></button>
        </div>
      </div>
      <div className="sh-sws">
        <ShSwitch on={seeMine} onChange={(v) => { setSeeMine(v); if (!v) setEditMine(false); }} label="ხედავს ჩემს სამუშაოს"/>
        <ShSwitch on={seeTheirs} onChange={setSeeTheirs} label="ვხედავ მის სამუშაოს"/>
        <ShSwitch on={editMine} disabled={!seeMine} onChange={setEditMine} label="შეუძლია ჩემ ნაცვლად შექმნა/რედაქტირება" hint="წაშლა ყოველთვის ჩემს დასტურს საჭიროებს"/>
      </div>
      <div className="sh-add-f">
        <span className="sh-hint">{shName(who)} მიიღებს შეტყობინებას. წვდომა ჩაირთვება მხოლოდ მაშინ, როცა მოწვევას მიიღებს.</span>
        <button className="tb-btn outline" onClick={onDone}>გაუქმება</button>
        <button className="tb-btn primary" disabled={!who || (!seeMine && !seeTheirs)} onClick={send}><Icon n="send" size={13}/> მოწვევის გაგზავნა</button>
      </div>
    </div>
  );
}

// accounts I control + who controls mine
function ShCtlCard({ onToast, onBackup }) {
  const me = shMe();
  const [adding, setAdding] = useStateSh(false);
  const [stopId, setStopId] = useStateSh(null);
  const [who, setWho] = useStateSh('');
  const toast = (m) => onToast && onToast(m);
  const mine = shCtlMine(me), over = shCtlOver(me).filter(k => k.status === 'active');
  const avail = shPeople().filter(u => u.id !== me && !mine.some(k => k.acc === u.id));
  const sel = avail.some(u => u.id === who) ? who : (avail[0] ? avail[0].id : '');
  const stopBtn = (k, label, done) => stopId === k.id
    ? <span className="sh-confirm" role="alert">შეწყდეს მართვა?
        <button className="tb-btn outline sm" onClick={() => setStopId(null)}>არა</button>
        <button className="tb-btn danger sm" onClick={() => { shCtlStop(k.id); setStopId(null); toast(done); }}>შეწყვეტა</button></span>
    : <button className="tb-btn outline sm sh-stop" onClick={() => setStopId(k.id)}><Icon n="x" size={13}/> {label}</button>;
  const send = () => { if (!sel) return; if (shCtlReq(sel)) { toast('მოთხოვნა გაეგზავნა — ' + shName(sel) + '. მართვა ჩაირთვება, როცა დაეთანხმება.'); setAdding(false); } };
  return (
    <div className="card sh-card">
      <SecHead title="ანგარიშები, რომლებსაც ვმართავ" sub="მართვა = ბექაფი, აღდგენა და ჟურნალი. ჩაირთვება ანგარიშის მფლობელის დასტურით — ნებისმიერ მხარეს შეუძლია ნებისმიერ დროს შეწყვიტოს"/>
      <div className="card-b sh-list">
        {mine.length === 0 && over.length === 0 && !adding && <p className="sh-hint">ჯერ სხვა ანგარიშს არ მართავ. დაამატე ანგარიში — მისი ბექაფი და აღდგენა გამოჩნდება „ბექაფის“ ჩანართში.</p>}
        {mine.map(k => { const pend = k.status === 'pending'; return (
          <div className={'sh-item sh-ctl' + (pend ? ' pend' : '')} key={k.id}>
            <ShAv id={k.acc} size={34}/>
            <div className="tx"><b>{shName(k.acc)}</b>
              <span className="sh-pills">{pend ? <span className="pill sky"><span className="pdot"/>ელოდება დასტურს</span> : <span className="pill green"><span className="pdot"/>ვმართავ</span>}
                <span className="sh-since">{pend ? 'გაიგზავნა: ' + k.at : 'აქტიურია: ' + (k.acceptedAt || k.at)}</span></span></div>
            <span className="sh-row-a">
              {!pend && <button className="tb-btn outline sm" onClick={() => onBackup && onBackup(k.acc)}><Icon n="download" size={13}/> ბექაფი</button>}
              {pend ? <button className="tb-btn outline sm" onClick={() => { shCtlStop(k.id); toast('მოთხოვნა გაუქმდა — ' + shName(k.acc)); }}>მოთხოვნის გაუქმება</button>
                : stopBtn(k, 'მართვის შეწყვეტა', 'მართვა შეწყდა — ' + shName(k.acc))}
            </span>
          </div>); })}
        {over.map(k => (
          <div className="sh-item sh-ctl" key={k.id}>
            <ShAv id={k.by} size={34}/>
            <div className="tx"><b>{shName(k.by)} მართავს ჩემს ანგარიშს</b>
              <span className="sh-pills"><span className="pill amber">ბექაფი, აღდგენა, ჟურნალი</span><span className="sh-since">აქტიურია: {k.acceptedAt || k.at}</span></span></div>
            <span className="sh-row-a">{stopBtn(k, 'უფლების მოხსნა', 'უფლება მოიხსნა — ' + shName(k.by))}</span>
          </div>
        ))}
        {adding ? (
          <div className="sh-add">
            <div className="sh-add-row">
              <div className="field-group sh-add-who">
                <label htmlFor="sh-ctl-who">რომელ ანგარიშს მართავ</label>
                {avail.length ? <USelect id="sh-ctl-who" className="sel" value={sel} onChange={(e) => setWho(e.target.value)}>
                  {avail.map(u => <option key={u.id} value={u.id}>{u.name}</option>)}
                </USelect> : <p className="sh-hint">ყველა ანგარიშზე უკვე გაგზავნილია მოთხოვნა.</p>}
              </div>
            </div>
            <div className="sh-add-f">
              <span className="sh-hint">ანგარიშის მფლობელი მიიღებს მოთხოვნას. მართვა ჩაირთვება მხოლოდ მისი დასტურის შემდეგ.</span>
              <button className="tb-btn outline" onClick={() => setAdding(false)}>გაუქმება</button>
              <button className="tb-btn primary" disabled={!sel} onClick={send}><Icon n="send" size={13}/> მოთხოვნის გაგზავნა</button>
            </div>
          </div>
        ) : <button className="tb-btn primary sh-add-btn" onClick={() => setAdding(true)}><Icon n="plus" size={13}/> ანგარიშის დამატება</button>}
      </div>
    </div>
  );
}

function ShPeopleTab({ onToast, onBackup }) {
  const me = shMe();
  const [adding, setAdding] = useStateSh(false);
  const [stopId, setStopId] = useStateSh(null);
  const mine = SH.links.filter(l => l.status !== 'ended' && (l.a === me || l.b === me));
  const incoming = mine.filter(l => l.status === 'pending' && l.by !== me);
  const asks = mine.filter(l => l.status === 'active' && l.ask && l.ask.by !== me);
  const ctlIn = SH.ctl.filter(k => k.acc === me && k.status === 'pending');
  const list = mine.filter(l => !(l.status === 'pending' && l.by !== me));
  const toast = (m) => onToast && onToast(m);
  const nav = (r) => window.UTMS_NAV && UTMS_NAV(r);
  const offerText = (l, other) => {
    const p = [];
    if (l.see[other] === 'on') p.push('ხედავ მის სამუშაოს');
    if (l.see[me] === 'on') p.push('ხედავს შენს სამუშაოს');
    if (l.edit[other]) p.push('შეგიძლია მის ანგარიშში შექმნა/რედაქტირება');
    if (l.edit[me]) p.push('შეუძლია შენს ანგარიშში შექმნა/რედაქტირება');
    return p.join(' · ');
  };
  return (
    <>
      {(incoming.length > 0 || asks.length > 0 || ctlIn.length > 0) && (
        <div className="card sh-card">
          <SecHead title="შემოსული მოწვევები" sub="წვდომა ჩაირთვება მხოლოდ შენი დასტურით"/>
          <div className="card-b sh-list">
            {incoming.map(l => { const o = l.by; return (
              <div className="sh-inv" key={l.id}>
                <ShAv id={o} size={34}/>
                <div className="tx"><b>{shName(o)} {l.kind === 'assistant' ? 'გიწვევს ასისტენტად' : 'გიზიარებს წვდომას'}</b><span>{offerText(l, o)} · {l.at}</span></div>
                <span className="sh-row-a">
                  <button className="tb-btn outline sm" onClick={() => { shDecline(l.id); toast('მოწვევა უარყოფილია — ' + shName(o)); }}>უარყოფა</button>
                  <button className="tb-btn primary sm" onClick={() => { shAccept(l.id); toast('მოწვევა მიღებულია — გაზიარება აქტიურია: ' + shName(o)); }}><Icon n="check" size={13}/> მიღება</button>
                </span>
              </div>); })}
            {asks.map(l => { const o = l.ask.by; return (
              <div className="sh-inv" key={l.id + 'a'}>
                <ShAv id={o} size={34}/>
                <div className="tx"><b>{shName(o)} ითხოვს შენი სამუშაოს ნახვას</b><span>{l.ask.at}</span></div>
                <span className="sh-row-a">
                  <button className="tb-btn outline sm" onClick={() => { shAnswerAsk(l.id, false); toast('მოთხოვნა უარყოფილია'); }}>უარყოფა</button>
                  <button className="tb-btn primary sm" onClick={() => { shAnswerAsk(l.id, true); toast('დაეთანხმე — ' + shName(o) + ' ხედავს შენს სამუშაოს'); }}><Icon n="check" size={13}/> დათანხმება</button>
                </span>
              </div>); })}
            {ctlIn.map(k => (
              <div className="sh-inv" key={k.id}>
                <ShAv id={k.by} size={34}/>
                <div className="tx"><b>{shName(k.by)} ითხოვს შენი ანგარიშის მართვას</b><span>შეძლებს შენი ანგარიშის ბექაფს, აღდგენას და ჟურნალის ნახვას · {k.at}</span></div>
                <span className="sh-row-a">
                  <button className="tb-btn outline sm" onClick={() => { shCtlAnswer(k.id, false); toast('ანგარიშის მართვა უარყოფილია'); }}>უარყოფა</button>
                  <button className="tb-btn primary sm" onClick={() => { shCtlAnswer(k.id, true); toast('დაეთანხმე — ' + shName(k.by) + ' მართავს შენს ანგარიშს'); }}><Icon n="check" size={13}/> დათანხმება</button>
                </span>
              </div>
            ))}
          </div>
        </div>
      )}

      <div className="card sh-card">
        <SecHead title="ვისთან მაქვს გაზიარება" sub="ყოველი ადამიანისთვის ცალ-ცალკე — ორივე მხარეს შეუძლია ნებისმიერ დროს შეწყვიტოს"/>
        <div className="card-b sh-list">
          {list.length === 0 && !adding && (
            <div className="dr-empty sh-empty"><Icon n="users" size={22}/><b>ჯერ არავისთან გაქვს გაზიარება</b>
              <span>დაამატე ასისტენტი: ის დაინახავს შენს სამუშაოს, შენ — მისას. მისი წაშლილი არაფერი გაქრება შენი დასტურის გარეშე.</span></div>
          )}
          {list.map(l => {
            const o = shOther(l, me), pend = l.status === 'pending';
            const seeMine = l.see[me] === 'on', seeTheirs = l.see[o] === 'on', asked = l.ask && l.ask.by === me;
            return (
              <div className={'sh-person' + (pend ? ' pend' : '')} key={l.id}>
                <div className="sh-person-h">
                  <ShAv id={o} size={36}/>
                  <div className="tx">
                    <b>{shName(o)}</b>
                    <span className="sh-pills">
                      <span className={'pill ' + (l.kind === 'assistant' ? 'amber' : 'gray')}>{shRelLabel(l, me)}</span>
                      {pend ? <span className="pill sky"><span className="pdot"/>ელოდება დასტურს</span> : <span className="pill green"><span className="pdot"/>აქტიური</span>}
                      <span className="sh-since">{pend ? 'გაიგზავნა: ' : 'აქტიურია: '}{l.acceptedAt || l.at}</span>
                    </span>
                  </div>
                  <span className="sh-row-a">
                    {!pend && seeTheirs && <button className="tb-btn outline sm" onClick={() => { shSetWhose(o); nav({ view: 'tasks' }); }}><Icon n="list" size={13}/> მისი სამუშაოს ნახვა</button>}
                    {pend
                      ? <button className="tb-btn outline sm" onClick={() => { shDecline(l.id); toast('მოწვევა გაუქმდა — ' + shName(o)); }}>მოწვევის გაუქმება</button>
                      : stopId === l.id
                        ? <span className="sh-confirm" role="alert">შეწყდეს გაზიარება?
                            <button className="tb-btn outline sm" onClick={() => setStopId(null)}>არა</button>
                            <button className="tb-btn danger sm" onClick={() => { shStop(l.id); setStopId(null); toast('გაზიარება შეწყდა — ' + shName(o)); }}>შეწყვეტა</button></span>
                        : <button className="tb-btn outline sm sh-stop" onClick={() => setStopId(l.id)}><Icon n="x" size={13}/> გაზიარების შეწყვეტა</button>}
                  </span>
                </div>
                <div className="sh-sws">
                  <ShSwitch on={seeMine} disabled={pend} label="ხედავს ჩემს სამუშაოს"
                    onChange={(v) => { shSetFlag(l.id, 'see', me, v); toast(v ? shName(o) + ' ხედავს შენს სამუშაოს' : shName(o) + ' ვეღარ ხედავს შენს სამუშაოს'); }}/>
                  <ShSwitch on={seeTheirs} disabled={pend || asked} label="ვხედავ მის სამუშაოს" hint={asked ? 'მოთხოვნა გაიგზავნა — ელოდება მის დასტურს' : (!seeTheirs && !pend ? 'ჩართვა მის დასტურს საჭიროებს' : null)}
                    onChange={(v) => { const r = shSetFlag(l.id, 'see', o, v); toast(r === 'asked' ? 'მოთხოვნა გაეგზავნა — ' + shName(o) : 'მისი სამუშაო დაიმალა'); }}/>
                  <ShSwitch on={!!l.edit[me]} disabled={pend || !seeMine} label="შეუძლია ჩემ ნაცვლად შექმნა/რედაქტირება" hint="წაშლა ყოველთვის ჩემს დასტურს საჭიროებს"
                    onChange={(v) => { shSetFlag(l.id, 'edit', me, v); toast(v ? shName(o) + ' შეძლებს შენს ანგარიშში შექმნას და რედაქტირებას' : 'უფლება მოიხსნა — ' + shName(o)); }}/>
                </div>
              </div>
            );
          })}
          {adding ? <ShAddForm onDone={() => setAdding(false)} onToast={onToast}/> : (
            <button className="tb-btn primary sh-add-btn" onClick={() => setAdding(true)}><Icon n="plus" size={13}/> ადამიანის დამატება</button>
          )}
        </div>
      </div>

      <ShCtlCard onToast={onToast} onBackup={onBackup}/>

      <div className="card sh-card">
        <SecHead title="ჩემი ანგარიშის დაცვა"/>
        <div className="card-b">
          <SetRow title="წაშლა მხოლოდ ჩემი დასტურით" desc="სხვის (მაგ. ასისტენტის) მიერ ჩემს ანგარიშში წაშლილი ჩანაწერი არ ქრება: ჩანს „წაშლის მოლოდინში“ და მე ვწყვეტ — დადასტურება ან უარყოფა. დადასტურებული ჩანაწერი 30 დღე ნაგავშია და აღდგენადია.">
            <Toggle on={shProtectOn(me)} onChange={(v) => { shSetProtect(v); toast(v ? 'დაცვა ჩართულია' : 'დაცვა გამორთულია — სხვისი წაშლა პირდაპირ ნაგავში წავა'); }} label="წაშლა მხოლოდ ჩემი დასტურით"/>
          </SetRow>
        </div>
      </div>
    </>
  );
}

function ShApprovalsTab({ onToast }) {
  const me = shMe();
  const [dlg, setDlg] = useStateSh(null);
  const pick = (c, which) => setDlg({ c, which });
  const toast = (m) => onToast && onToast(m);
  const pendEd = shPendingFor(me);
  const sentEd = SH.changes.filter(c => c.status === 'pending' && c.who === me && c.acc !== me && shTaskBy(c.uid));
  const returned = SH.changes.filter(c => c.status === 'returned' && c.acc === me && shTaskBy(c.uid)).slice(0, 12);
  const nav = (r) => window.UTMS_NAV && UTMS_NAV(r);
  const toMe = UTMS_TASKS.filter(t => t.pendingDel && shAccountOf(t) === me);
  const fromMe = UTMS_TASKS.filter(t => t.pendingDel && t.pendingDel.by === me && shAccountOf(t) !== me);
  const trash = UTMS_TASKS.filter(t => t.deleted && !t.parent && shAccountOf(t) === me);
  const Item = ({ t, children, sub, extra }) => (
    <div className="sh-item">
      <div className="tx">
        <button className="sh-item-t" onClick={() => nav({ view: 'task', taskId: t.uid })}><span className="mono">{t.uid}</span> {t.title}</button>
        <span>{sub}</span>
        {extra}
      </div>
      <span className="sh-row-a">{children}</span>
    </div>
  );
  return (
    <>
      <div className="card sh-card">
        <SecHead title="ჩემი დასტურის მოლოდინში" sub={pendEd.length ? pendEd.length + ' ცვლილება ჩემს ანგარიშში — წინა ვერსია შენახულია' : 'ახალი ცვლილება არ არის'}/>
        <div className="card-b sh-list">
          {pendEd.length === 0 && <p className="sh-hint">როცა ვინმე (მაგ. ასისტენტი) შენს ანგარიშში ჩანაწერს შეცვლის, ცვლილება აქ გამოჩნდება — წინა ვერსია ინახება, სანამ არ გადაწყვეტ.</p>}
          {pendEd.map(c => (
            <Item key={c.id} t={shTaskBy(c.uid)} sub={<>შეცვალა <b>{shName(c.who)}</b> · {c.at}</>} extra={<ShDiff c={c}/>}>
              <ShChangeActs c={c} onPick={pick} onToast={onToast}/>
            </Item>
          ))}
        </div>
      </div>
      <div className="card sh-card">
        <SecHead title="წაშლის მოთხოვნები ჩემს ანგარიშში" sub={toMe.length ? toMe.length + ' ელოდება შენს გადაწყვეტილებას' : 'ახალი მოთხოვნა არ არის'}/>
        <div className="card-b sh-list">
          {toMe.length === 0 && <p className="sh-hint">როცა ვინმე შენს ანგარიშში ჩანაწერს წაშლის, ის აქ გამოჩნდება — ჩანაწერი მანამდე რჩება ადგილზე.</p>}
          {toMe.map(t => (
            <Item key={t.uid} t={t} sub={<>ითხოვს <b>{shName(t.pendingDel.by)}</b> · {t.pendingDel.at}{t.pendingDel.reason ? ' — ' + t.pendingDel.reason : ''}</>}>
              <button className="tb-btn outline sm" onClick={() => { shReject(t.uid); toast(t.uid + ' — წაშლა უარყოფილია, ჩანაწერი რჩება'); }}><Icon n="ban" size={13}/> უარყოფა</button>
              <button className="tb-btn danger sm" onClick={() => { shApprove(t.uid); toast(t.uid + ' — წაშლა დადასტურდა, ნაგავშია ' + SH_TRASH_DAYS + ' დღე'); }}><Icon n="check" size={13}/> დადასტურება</button>
            </Item>
          ))}
        </div>
      </div>
      {(fromMe.length > 0 || sentEd.length > 0) && (
        <div className="card sh-card">
          <SecHead title="ჩემი გაგზავნილი მოთხოვნები" sub="სხვის ანგარიშში — ელოდება მფლობელის დასტურს"/>
          <div className="card-b sh-list">
            {sentEd.map(c => (
              <Item key={c.id} t={shTaskBy(c.uid)} sub={<>ცვლილება · დასტური: <b>{shName(c.acc)}</b> · {c.at}</>} extra={<ShDiff c={c}/>}/>
            ))}
            {fromMe.map(t => (
              <Item key={t.uid} t={t} sub={<>დასტური: <b>{shName(shAccountOf(t))}</b> · {t.pendingDel.at}</>}>
                <button className="tb-btn outline sm" onClick={() => { shCancelReq(t.uid); toast(t.uid + ' — წაშლის მოთხოვნა გაუქმდა'); }}><Icon n="revert" size={13}/> მოთხოვნის გაუქმება</button>
              </Item>
            ))}
          </div>
        </div>
      )}
      {returned.length > 0 && (
        <div className="card sh-card">
          <SecHead title="დაბრუნებული ცვლილებები" sub="არაფერი იკარგება — ნებისმიერი შეგიძლია ხელახლა გამოიყენო"/>
          <div className="card-b sh-list">
            {returned.map(c => (
              <Item key={c.id} t={shTaskBy(c.uid)} sub={<><b>{shName(c.who)}</b>-ის ცვლილება · {c.at}{c.dec ? ' · დააბრუნა ' + shName(c.dec.by) + ' ' + c.dec.at : ''}</>} extra={<ShDiff c={c}/>}>
                <ShChangeActs c={c} onPick={pick} onToast={onToast}/>
              </Item>
            ))}
          </div>
        </div>
      )}
      <div className="card sh-card">
        <SecHead title="ნაგავი" sub={'ჩემი ანგარიშის წაშლილი ჩანაწერები — აღდგენადია ' + SH_TRASH_DAYS + ' დღე'}/>
        <div className="card-b sh-list">
          {trash.length === 0 && <p className="sh-hint">ნაგავი ცარიელია.</p>}
          {trash.map(t => (
            <Item key={t.uid} t={t} sub={<>წაშალა {shName(t.deleted.by)}{t.deleted.approvedBy ? ' · დაადასტურა ' + shName(t.deleted.approvedBy) : ''} · {arFmt(t.deleted.at)} · დარჩა {shDaysLeft(t)} დღე</>}>
              <button className="tb-btn outline sm" onClick={() => { shRestore(t.uid); toast(t.uid + ' — აღდგა ნაგვიდან'); }}><Icon n="revert" size={13}/> აღდგენა</button>
            </Item>
          ))}
        </div>
      </div>
      {dlg && <ShVersionDialog d={dlg} onClose={() => setDlg(null)} onToast={onToast}/>}
    </>
  );
}

function ShLogTab({ onToast }) {
  const me = shMe();
  const [f, setF] = useStateSh('all');
  const [acc, setAcc] = useStateSh('');
  const [dlg, setDlg] = useStateSh(null);
  const ctl = shCtlAccounts(me);
  const all = shLogFor(me);
  const accs = [...new Set([me].concat(ctl, all.map(e => e.acc).filter(Boolean)))];
  const byAcc = acc ? all.filter(e => e.acc === acc || (!e.acc && acc === me && e.who === me)) : all;
  const rows = byAcc.filter(e => f === 'all' || (f === 'acc' ? (e.acc === me && e.who !== me) : f === 'mine' ? e.who === me : !e.uid));
  const F = ({ k, children }) => <button className={'f-btn' + (f === k ? ' has-value' : '')} aria-pressed={f === k} onClick={() => setF(k)}>{children}</button>;
  return (
    <div className="card sh-card">
      <SecHead title="აქტივობის ჟურნალი" sub="ვინ რა გააკეთა და როდის — შექმნა, ცვლილება, დასტური, დაბრუნება, წაშლის მოთხოვნა, აღდგენა"/>
      <div className="sh-log-top">
        <div className="filter-bar sh-log-f" role="group" aria-label="ჟურნალის ფილტრი">
          <F k="all">ყველა <span className="dt-n">{byAcc.length}</span></F>
          <F k="acc">სხვები ჩემს ანგარიშში</F>
          <F k="mine">ჩემი მოქმედებები</F>
          <F k="access">წვდომა და ბექაფი</F>
        </div>
        <span className="sh-log-acc">
          <label htmlFor="sh-log-acc">ანგარიში</label>
          <USelect id="sh-log-acc" className="sel" value={acc} onChange={(e) => setAcc(e.target.value)}>
            <option value="">ყველა ანგარიში</option>
            {accs.map(a => <option key={a} value={a}>{a === me ? 'ჩემი ანგარიში' : shName(a) + (ctl.includes(a) ? ' · ვმართავ' : '')}</option>)}
          </USelect>
        </span>
      </div>
      <div className="card-b sh-list">
        {rows.length === 0 && <p className="sh-hint">ჩანაწერი არ არის.</p>}
        <ol className="sh-log">
          {rows.map(e => {
            const a = SH_ACTS[e.act] || { l: e.act, i: 'info' };
            const c = e.ch && shChange(e.ch);
            const asst = c && shByOther(c) && c.who === e.who && (e.act === 'edit' || e.act === 'version');
            const st = asst && SH_CST[c.status];
            return (
              <li key={e.id} className={'sh-log-i a-' + e.act}>
                <span className="sh-log-ic"><Icon n={a.i} size={13}/></span>
                <div className="tx">
                  <span><b>{shName(e.who)}</b> {a.l}{e.to && !e.uid ? <> · <b>{shName(e.to)}</b></> : null}</span>
                  {e.uid && <span className="sh-log-x"><span className="mono">{e.uid}</span> {e.title}{e.acc && e.acc !== e.who ? ' · ანგარიში: ' + shName(e.acc) : ''}</span>}
                  {!e.uid && e.acc && e.acc !== e.who && <span className="sh-log-x">ანგარიში: {shName(e.acc)}</span>}
                  {e.note && <span className="sh-log-x">{e.note}</span>}
                  {asst && (
                    <span className="sh-log-v">
                      {st && <span className={'pill ' + st[0]}><span className="pdot"/>{st[1]}</span>}
                      {shCanVersion(c.acc) && <button className="tb-btn outline sm" onClick={() => setDlg({ c, which: 'vafter' })}><Icon n="revert" size={13}/> ამ ვერსიაზე დაბრუნება</button>}
                    </span>
                  )}
                </div>
                <time>{e.at}</time>
              </li>
            );
          })}
        </ol>
      </div>
      {dlg && <ShVersionDialog d={dlg} onClose={() => setDlg(null)} onToast={onToast}/>}
    </div>
  );
}

const SH_BK_KIND = { auto: 'ავტომატური', manual: 'ხელით', safety: 'აღდგენამდე', file: 'ფაილიდან' };
function ShRestoreDialog({ src, onClose, onToast }) {
  const me = src.acc || shMe();   // the account being restored
  const d = shDiff(me, src.items);
  const okRef = useRefSh(null), boxRef = useRefSh(null);
  const [shown, setShown] = useStateSh(false);
  useEffectSh(() => {
    const prev = document.activeElement;
    let tm = 0;
    const id = requestAnimationFrame(() => { setShown(true); tm = setTimeout(() => { const b = boxRef.current && boxRef.current.querySelector('.modal-f button:not([disabled])'); b && b.focus(); }, 60); });
    const key = (e) => {
      if (e.key === 'Escape') { e.stopPropagation(); onClose(); }
      if (e.key === 'Tab' && boxRef.current) { // keep focus inside the dialog
        const f = [...boxRef.current.querySelectorAll('button:not([disabled])')]; if (!f.length) return;
        const i = f.indexOf(document.activeElement);
        if (e.shiftKey && i <= 0) { e.preventDefault(); f[f.length - 1].focus(); }
        else if (!e.shiftKey && i === f.length - 1) { e.preventDefault(); f[0].focus(); }
      }
    };
    document.addEventListener('keydown', key, true);
    return () => { cancelAnimationFrame(id); clearTimeout(tm); document.removeEventListener('keydown', key, true); prev && prev.focus && prev.focus(); };
  }, []);
  const run = () => {
    shRestoreBackup(src.items, src.label, me);
    onToast && onToast('აღდგა ბექაფიდან — ' + src.label + '. მანამდე არსებული მდგომარეობა შენახულია ბექაფად „აღდგენამდე“.');
    onClose();
  };
  const L = ({ title, list, tone }) => list.length ? (
    <div className={'sh-dl ' + tone}><b>{title} <span>{list.length}</span></b>
      <ul>{list.slice(0, 6).map(t => <li key={t.uid}><span className="mono">{t.uid}</span> {t.title}</li>)}{list.length > 6 && <li>… და კიდევ {list.length - 6}</li>}</ul></div>) : null;
  const row = (k, l) => (
    <div className="r" key={k}><span>{l}</span><b>{d.before[k]} → {d.after[k]}{d.before[k] !== d.after[k] ? <em className={d.after[k] > d.before[k] ? 'up' : 'dn'}>{d.after[k] > d.before[k] ? ' +' : ' '}{d.after[k] - d.before[k]}</em> : null}</b></div>
  );
  return (
    <div className={'modal-overlay' + (shown ? ' show' : '')} onClick={e => { if (e.target.classList.contains('modal-overlay')) onClose(); }}>
      <div className="modal" role="dialog" aria-modal="true" aria-labelledby="sh-rs-h" ref={boxRef}>
        <div className="modal-h">
          <div className="ti">
            <span className="ta-dlg-ic"><Icon n="revert" size={16}/></span>
            <div><h2 id="sh-rs-h">აღდგენა ბექაფიდან</h2><span className="sub">{me !== shMe() ? 'ანგარიში: ' + shName(me) + ' · ' : ''}{src.label}</span></div>
          </div>
          <button className="x" onClick={onClose} aria-label="დახურვა"><Icon n="x" size={17}/></button>
        </div>
        <div className="modal-b nt-body">
          <DSec icon="info" title="რა შეიცვლება">
            <div className="ta-sum">
              {row('tasks', 'ამოცანები')}
              {row('drafts', 'პროექტები / დრაფტები')}
              {row('tickets', 'AI თიქეთები')}
            </div>
            {d.none && <div className="note-box"><Icon n="check" size={14}/><span>ბექაფი ემთხვევა მიმდინარე მდგომარეობას — აღსადგენი არაფერია.</span></div>}
            <L title="დაბრუნდება" list={d.back} tone="up"/>
            <L title="შეიცვლება ბექაფის ვერსიით" list={d.changed} tone="ch"/>
            <L title="გადავა ნაგავში (30 დღე აღდგენადია)" list={d.gone} tone="dn"/>
          </DSec>
          <div className="note-box"><Icon n="info" size={14}/><span>{me === shMe() ? 'აღდგენა ეხება მხოლოდ შენს ანგარიშს.' : 'აღდგენა ეხება მხოლოდ ' + shName(me) + '-ის ანგარიშს; ის მიიღებს შეტყობინებას.'} მანამდე მიმდინარე მდგომარეობა ავტომატურად შეინახება ბექაფად „აღდგენამდე“, ასე რომ ნაბიჯი შექცევადია.</span></div>
        </div>
        <div className="modal-f">
          <button className="tb-btn outline" onClick={onClose}>გაუქმება</button>
          <button className="tb-btn primary" ref={okRef} style={{ marginLeft: 'auto' }} disabled={d.none} onClick={run}><Icon n="revert" size={13}/> აღდგენის დადასტურება</button>
        </div>
      </div>
    </div>
  );
}

function ShBackupTab({ onToast, acc: acc0, setAcc }) {
  const me0 = shMe();
  const toast = (m, o) => onToast && onToast(m, o);
  const [src, setSrc] = useStateSh(null);
  const [err, setErr] = useStateSh('');
  const file = useRefSh(null);
  const accs = shManaged(me0);
  const me = accs.includes(acc0) ? acc0 : me0;   // the account whose backups are shown
  const list = shBackupsOf(me);
  const cur = shCounts(shAccountItems(me));
  const auto = SH.auto[me] !== false;
  const onFile = (e) => {
    const f = e.target.files && e.target.files[0]; e.target.value = '';
    if (!f) return;
    const rd = new FileReader();
    rd.onload = () => {
      const r = shParseFile(String(rd.result || ''), accs);
      if (r.err) { setErr(r.err); return; }
      if (r.user !== me && setAcc) setAcc(r.user);
      setErr(''); setSrc({ items: r.items, acc: r.user, label: 'ფაილი ' + f.name + ' · ' + r.at });
    };
    rd.onerror = () => setErr('ფაილი ვერ წაიკითხა.');
    rd.readAsText(f);
  };
  return (
    <>
      <div className="card sh-card">
        <SecHead title="ბექაფი" sub={(me === me0 ? 'ჩემი ანგარიშის' : shName(me) + '-ის ანგარიშის (ვმართავ)') + ' ჩანაწერები — ამოცანები, პროექტები, დრაფტები, AI თიქეთები'}/>
        <div className="card-b">
          {accs.length > 1 && (
            <div className="sh-bk-acc">
              <label htmlFor="sh-bk-acc">ანგარიში</label>
              <USelect id="sh-bk-acc" className="sel" value={me} onChange={(e) => { setAcc && setAcc(e.target.value); setErr(''); }}>
                {accs.map(a => <option key={a} value={a}>{a === me0 ? 'ჩემი ანგარიში — ' + shName(a) : shName(a) + ' · ვმართავ'}</option>)}
              </USelect>
              <span className="sh-hint">ბექაფი, ჩამოტვირთვა და აღდგენა — არჩეული ანგარიშისთვის.</span>
            </div>
          )}
          <SetRow title="ავტომატური ყოველდღიური ბექაფი" desc="ყოველ ღამე 03:00-ზე; ინახება ბოლო 14 ასლი.">
            <Toggle on={auto} onChange={(v) => { SH.auto[me] = v; shLog(me, 'grant', { note: 'ავტომატური ბექაფი — ' + (v ? 'ჩართო' : 'გამორთო') }); shEmit(); toast(v ? 'ავტომატური ბექაფი ჩართულია' : 'ავტომატური ბექაფი გამორთულია'); }} label="ავტომატური ბექაფი"/>
          </SetRow>
          <div className="sh-bk-now">
            <div className="tx"><b>ახლა ანგარიშში{me !== me0 ? ' — ' + shName(me) : ''}</b><span>{shCountText(cur)}{cur.trash ? ' · ნაგავში ' + cur.trash : ''}</span></div>
            <span className="sh-row-a">
              <button className="tb-btn outline" onClick={() => file.current && file.current.click()}><Icon n="revert" size={13}/> JSON ფაილიდან აღდგენა</button>
              <button className="tb-btn primary" onClick={() => { const b = shBackupNow(me); toast('ბექაფი შეიქმნა — ' + (me !== me0 ? shName(me) + ' · ' : '') + b.at); }}><Icon n="plus" size={13}/> ბექაფის შექმნა ახლა</button>
            </span>
            <input ref={file} type="file" accept="application/json,.json" className="sr-only" tabIndex={-1} aria-hidden="true" onChange={onFile}/>
          </div>
          {err && <div className="sh-err" role="alert"><Icon n="ban" size={14}/><span>{err}</span></div>}
        </div>
      </div>
      <div className="card sh-card">
        <SecHead title="ბექაფების სია" sub={list.length + ' ასლი · აღდგენა ყოველთვის წინასწარი ნახვით და დასტურით'}/>
        <div className="card-b sh-list">
          {list.map(b => (
            <div className="sh-bk" key={b.id}>
              <span className={'sh-bk-k k-' + b.kind}>{SH_BK_KIND[b.kind] || b.kind}</span>
              <div className="tx"><b>{b.at}</b><span>{shCountText(b.counts)}</span></div>
              <span className="sh-row-a">
                <button className="tb-btn outline sm" onClick={() => { shDownload(b); toast('ბექაფი ჩამოიტვირთა — JSON'); }}><Icon n="download" size={13}/> JSON</button>
                <button className="tb-btn outline sm" onClick={() => setSrc({ items: b.items, acc: me, label: (SH_BK_KIND[b.kind] || '') + ' ბექაფი · ' + b.at })}><Icon n="revert" size={13}/> აღდგენა</button>
              </span>
            </div>
          ))}
        </div>
      </div>
      {src && <ShRestoreDialog src={src} onClose={() => setSrc(null)} onToast={onToast}/>}
    </>
  );
}

function ShAccessPanel({ onToast, tab: tab0 }) {
  useShare();
  const me = shMe();
  const [tab, setTab] = useStateSh(SH_TABS.some(x => x.k === tab0) ? tab0 : 'people');
  const [bkAcc, setBkAcc] = useStateSh(me);
  const pendMe = UTMS_TASKS.filter(t => t.pendingDel && shAccountOf(t) === me).length + shPendingFor(me).length;
  const links = SH.links.filter(l => l.status !== 'ended' && (l.a === me || l.b === me));
  const incoming = links.filter(l => (l.status === 'pending' && l.by !== me) || (l.ask && l.ask.by !== me)).length + SH.ctl.filter(k => k.acc === me && k.status === 'pending').length;
  const n = { people: links.length, approvals: pendMe, log: shLogFor(me).length, backup: shBackupsOf(me).length };
  const alert = { people: incoming, approvals: pendMe };
  return (
    <div className="okn sh" data-nodirty="">
      <div className="card okn-head">
        <SecHead title="წვდომა და ასისტენტი" sub="პირადი პარამეტრი — აქვს ყველა მომხმარებელს, როლის მიუხედავად"/>
        <div className="sh-intro">
          <ShAv id={me} size={38}/>
          <div className="tx"><b>{shName(me)}</b>
            <span>აირჩიე, ვინ ხედავს შენს სამუშაოს და ვისას ხედავ შენ. ასისტენტის წაშლილი არაფერი გაქრება შენი დასტურის გარეშე, ხოლო ბექაფით ანგარიშს ნებისმიერ დღეზე დააბრუნებ.</span></div>
        </div>
        <div className="sh-proto">
          <span className="sh-proto-k">პროტოტიპი</span>
          <label htmlFor="sh-actas">შესვლა როგორც</label>
          <USelect id="sh-actas" className="sel" value={me} onChange={(e) => { SH.actAs = e.target.value; SH.whose = null; shEmit(); onToast && onToast('პროტოტიპი: ახლა შესული ხარ როგორც ' + shName(e.target.value)); }}>
            {UTMS_USERS.map(u => <option key={u.id} value={u.id}>{u.name}</option>)}
          </USelect>
          <span className="sh-hint">ორივე მხარის სანახავად: შედი ასისტენტად, შექმენი ან წაშალე რამე, შემდეგ დაბრუნდი.</span>
          <button className="tb-btn sm sh-reset" onClick={shReset}><Icon n="revert" size={12}/> საწყისი მდგომარეობა</button>
        </div>
        <div className="okn-tabs" role="tablist" aria-label="წვდომა და ასისტენტი">
          {SH_TABS.map(x => (
            <button key={x.k} role="tab" aria-selected={tab === x.k} className={tab === x.k ? 'on' : ''} onClick={() => setTab(x.k)}>
              <Icon n={x.icon} size={14}/><span>{x.label}</span><b className={alert[x.k] ? 'sh-alert' : ''}>{alert[x.k] || n[x.k]}</b>
            </button>
          ))}
        </div>
      </div>
      {tab === 'people' && <ShPeopleTab onToast={onToast} onBackup={(a) => { setBkAcc(a); setTab('backup'); }}/>}
      {tab === 'approvals' && <ShApprovalsTab onToast={onToast}/>}
      {tab === 'log' && <ShLogTab onToast={onToast}/>}
      {tab === 'backup' && <ShBackupTab onToast={onToast} acc={bkAcc} setAcc={setBkAcc}/>}
    </div>
  );
}

Object.assign(window, {
  UTMS_SHARE: () => SH, useShare, shMe, shAccountOf, shCanSee, shCanEdit, shVisibleAccounts, shSetWhose, shWhose, shScope,
  shOnCreate, shOnEdit, shSeen, shViewEdit, shNeedsApproval, shDelRight, shDelete, shApprove, shReject, shCancelReq, shRestore,
  shBackupNow, shRestoreBackup, shParseFile, shDiff, shAccountItems, shCounts, shNotifsFor, utmsNotifs, shNotifOpen,
  ShareMark, ShWhose, ShWhoseBanner, SharePendingBanner, ShNotifActs, ShActAsBar, ShAccessPanel,
  shChange, shPendingFor, shKeep, shReturn, shReapply, shToVersion, shPick, ShVersions, shVerCount,
  shCtlReq, shCtlAnswer, shCtlStop, shCtlAccounts, shManaged, shLogFor,
});
