// UTMS — Shared access with an assistant, delete approval, trash and per-user backup (AIL-182)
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
const shClone = (x) => JSON.parse(JSON.stringify(x));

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

(function shInit() {
  const stored = SH_PERSIST ? shRead() : null;
  SH = stored || shSeedState();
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
};
function shLog(who, act, x) {
  x = x || {};
  SH.log.unshift({ id: 'g' + (++SH.seq), at: shNow(), who, act, acc: x.acc, uid: x.uid, title: x.title, to: x.to, note: x.note });
  if (SH.log.length > 300) SH.log.length = 300;
}
function shNotify(to, n) {
  if (!to || to === n.from) return;
  SH.notifs.unshift({ id: 'sh' + (++SH.seq) + '-' + Date.now().toString(36), to, from: n.from, tx: n.tx, act: n.act || null, link: n.link, uid: n.uid,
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
function shOnEdit(t) {
  if (!t) return;
  const me = shMe(), acc = shAccountOf(t);
  if (acc === me) { if (SH.tasks[t.uid]) shEmit(); return; }
  shTaskLog(t, me, 'შეცვალა — ანგარიში: ' + shName(acc));
  shLog(me, 'edit', { acc, uid: t.uid, title: t.title });
  shNotify(acc, { from: me, tx: 'შეცვალა ჩანაწერი შენს ანგარიშში — ' + t.uid + ' ' + t.title, go: { view: 'task', taskId: t.uid } });
  shTouch(t); shEmit();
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
function shBackupNow() {
  const me = shMe(), b = shSnapshot(me, 'manual');
  SH.backups.unshift(b); shPrune(me);
  shLog(me, 'backup', { note: shCountText(b.counts) });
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
  shLog(me, 'download', { note: b.at });
  shEmit();
}
// parse an uploaded file → { items, at, user } or { err }
function shParseFile(text) {
  let j; try { j = JSON.parse(text); } catch (e) { return { err: 'ფაილი ვერ წაიკითხა — ეს არ არის JSON.' }; }
  if (!j || j.format !== 'utms-backup' || !Array.isArray(j.items)) return { err: 'ეს არ არის UTMS-ის ბექაფის ფაილი (format: utms-backup).' };
  if (!j.items.every(x => x && typeof x.uid === 'string' && typeof x.title === 'string' && typeof x.status === 'string')) return { err: 'ფაილში ჩანაწერები დაზიანებულია — აღდგენა შეუძლებელია.' };
  const uid = j.user && j.user.id;
  if (uid && uid !== shMe()) return { err: 'ეს ბექაფი სხვა მომხმარებლისაა (' + ((j.user && j.user.name) || uid) + '). აღადგენ მხოლოდ საკუთარ ბექაფს.' };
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
function shRestoreBackup(items, label) {
  const me = shMe();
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
    softDeleteTask(t, 'აღდგენა ბექაფიდან — ' + label, me); shTouch(t);
  });
  items.filter(x => !x.parent).forEach(x => { const t = UTMS_TASKS.find(y => y.uid === x.uid); if (t) shTaskLog(t, me, 'აღდგა ბექაფიდან — ' + label); });
  shPrune(me);
  shLog(me, 'restorebk', { note: label });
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
  if (!by && !t.pendingDel) return null;
  return (
    <>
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

// task card: pending delete banner with approve / reject for the account owner
function SharePendingBanner({ t, onChange, onToast }) {
  useShare();
  if (!t || !t.pendingDel) return null;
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
  if (!shNotifOpen(n)) return <span className="sh-n-done">{n.act === 'del' ? 'გადაწყვეტილია' : 'პასუხი გაცემულია'}</span>;
  const toast = (m) => onToast && onToast(m);
  if (n.act === 'del') return (
    <span className="sh-n-acts">
      <button className="tb-btn outline sm" onClick={() => { shReject(n.uid); toast(n.uid + ' — წაშლა უარყოფილია, ჩანაწერი რჩება'); }}>უარყოფა</button>
      <button className="tb-btn danger sm" onClick={() => { shApprove(n.uid); toast(n.uid + ' — წაშლა დადასტურდა, ნაგავშია ' + SH_TRASH_DAYS + ' დღე'); }}>დადასტურება</button>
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

// ---------------------------------------------------------------- Settings › წვდომა და ასისტენტი
const SH_TABS = [
  { k: 'people', icon: 'users', label: 'ხალხი და წვდომა' },
  { k: 'approvals', icon: 'trash', label: 'წაშლის დასტური და ნაგავი' },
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

function ShPeopleTab({ onToast }) {
  const me = shMe();
  const [adding, setAdding] = useStateSh(false);
  const [stopId, setStopId] = useStateSh(null);
  const mine = SH.links.filter(l => l.status !== 'ended' && (l.a === me || l.b === me));
  const incoming = mine.filter(l => l.status === 'pending' && l.by !== me);
  const asks = mine.filter(l => l.status === 'active' && l.ask && l.ask.by !== me);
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
      {(incoming.length > 0 || asks.length > 0) && (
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
  const toast = (m) => onToast && onToast(m);
  const nav = (r) => window.UTMS_NAV && UTMS_NAV(r);
  const toMe = UTMS_TASKS.filter(t => t.pendingDel && shAccountOf(t) === me);
  const fromMe = UTMS_TASKS.filter(t => t.pendingDel && t.pendingDel.by === me && shAccountOf(t) !== me);
  const trash = UTMS_TASKS.filter(t => t.deleted && !t.parent && shAccountOf(t) === me);
  const Item = ({ t, children, sub }) => (
    <div className="sh-item">
      <div className="tx">
        <button className="sh-item-t" onClick={() => nav({ view: 'task', taskId: t.uid })}><span className="mono">{t.uid}</span> {t.title}</button>
        <span>{sub}</span>
      </div>
      <span className="sh-row-a">{children}</span>
    </div>
  );
  return (
    <>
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
      {fromMe.length > 0 && (
        <div className="card sh-card">
          <SecHead title="ჩემი გაგზავნილი მოთხოვნები" sub="სხვის ანგარიშში — ელოდება მფლობელის დასტურს"/>
          <div className="card-b sh-list">
            {fromMe.map(t => (
              <Item key={t.uid} t={t} sub={<>დასტური: <b>{shName(shAccountOf(t))}</b> · {t.pendingDel.at}</>}>
                <button className="tb-btn outline sm" onClick={() => { shCancelReq(t.uid); toast(t.uid + ' — წაშლის მოთხოვნა გაუქმდა'); }}><Icon n="revert" size={13}/> მოთხოვნის გაუქმება</button>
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
    </>
  );
}

function ShLogTab() {
  const me = shMe();
  const [f, setF] = useStateSh('all');
  const all = SH.log.filter(e => e.acc === me || e.who === me || e.to === me);
  const rows = all.filter(e => f === 'all' || (f === 'acc' ? (e.acc === me && e.who !== me) : f === 'mine' ? e.who === me : !e.uid));
  const F = ({ k, children }) => <button className={'f-btn' + (f === k ? ' has-value' : '')} aria-pressed={f === k} onClick={() => setF(k)}>{children}</button>;
  return (
    <div className="card sh-card">
      <SecHead title="აქტივობის ჟურნალი" sub="ვინ რა გააკეთა და როდის — შექმნა, ცვლილება, წაშლის მოთხოვნა, დადასტურება, უარყოფა, აღდგენა"/>
      <div className="filter-bar sh-log-f" role="group" aria-label="ჟურნალის ფილტრი">
        <F k="all">ყველა <span className="dt-n">{all.length}</span></F>
        <F k="acc">სხვები ჩემს ანგარიშში</F>
        <F k="mine">ჩემი მოქმედებები</F>
        <F k="access">წვდომა და ბექაფი</F>
      </div>
      <div className="card-b sh-list">
        {rows.length === 0 && <p className="sh-hint">ჩანაწერი არ არის.</p>}
        <ol className="sh-log">
          {rows.map(e => {
            const a = SH_ACTS[e.act] || { l: e.act, i: 'info' };
            return (
              <li key={e.id} className={'sh-log-i a-' + e.act}>
                <span className="sh-log-ic"><Icon n={a.i} size={13}/></span>
                <div className="tx">
                  <span><b>{shName(e.who)}</b> {a.l}{e.to && !e.uid ? <> · <b>{shName(e.to)}</b></> : null}</span>
                  {e.uid && <span className="sh-log-x"><span className="mono">{e.uid}</span> {e.title}{e.acc && e.acc !== e.who ? ' · ანგარიში: ' + shName(e.acc) : ''}</span>}
                  {e.note && <span className="sh-log-x">{e.note}</span>}
                </div>
                <time>{e.at}</time>
              </li>
            );
          })}
        </ol>
      </div>
    </div>
  );
}

const SH_BK_KIND = { auto: 'ავტომატური', manual: 'ხელით', safety: 'აღდგენამდე', file: 'ფაილიდან' };
function ShRestoreDialog({ src, onClose, onToast }) {
  const me = shMe();
  const d = shDiff(me, src.items);
  const okRef = useRefSh(null), boxRef = useRefSh(null);
  const [shown, setShown] = useStateSh(false);
  useEffectSh(() => {
    const prev = document.activeElement;
    const id = requestAnimationFrame(() => { setShown(true); const b = boxRef.current && boxRef.current.querySelector('.modal-f button:not([disabled])'); b && b.focus(); });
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
    return () => { cancelAnimationFrame(id); document.removeEventListener('keydown', key, true); prev && prev.focus && prev.focus(); };
  }, []);
  const run = () => {
    shRestoreBackup(src.items, src.label);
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
            <div><h2 id="sh-rs-h">აღდგენა ბექაფიდან</h2><span className="sub">{src.label}</span></div>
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
          <div className="note-box"><Icon n="info" size={14}/><span>აღდგენა ეხება მხოლოდ შენს ანგარიშს. მანამდე მიმდინარე მდგომარეობა ავტომატურად შეინახება ბექაფად „აღდგენამდე“, ასე რომ ნაბიჯი შექცევადია.</span></div>
        </div>
        <div className="modal-f">
          <button className="tb-btn outline" onClick={onClose}>გაუქმება</button>
          <button className="tb-btn primary" ref={okRef} style={{ marginLeft: 'auto' }} disabled={d.none} onClick={run}><Icon n="revert" size={13}/> აღდგენის დადასტურება</button>
        </div>
      </div>
    </div>
  );
}

function ShBackupTab({ onToast }) {
  const me = shMe();
  const toast = (m, o) => onToast && onToast(m, o);
  const [src, setSrc] = useStateSh(null);
  const [err, setErr] = useStateSh('');
  const file = useRefSh(null);
  const list = shBackupsOf(me);
  const cur = shCounts(shAccountItems(me));
  const auto = SH.auto[me] !== false;
  const onFile = (e) => {
    const f = e.target.files && e.target.files[0]; e.target.value = '';
    if (!f) return;
    const rd = new FileReader();
    rd.onload = () => {
      const r = shParseFile(String(rd.result || ''));
      if (r.err) { setErr(r.err); return; }
      setErr(''); setSrc({ items: r.items, label: 'ფაილი ' + f.name + ' · ' + r.at });
    };
    rd.onerror = () => setErr('ფაილი ვერ წაიკითხა.');
    rd.readAsText(f);
  };
  return (
    <>
      <div className="card sh-card">
        <SecHead title="ბექაფი" sub="ჩემი ანგარიშის ჩანაწერები — ამოცანები, პროექტები, დრაფტები, AI თიქეთები"/>
        <div className="card-b">
          <SetRow title="ავტომატური ყოველდღიური ბექაფი" desc="ყოველ ღამე 03:00-ზე; ინახება ბოლო 14 ასლი.">
            <Toggle on={auto} onChange={(v) => { SH.auto[me] = v; shLog(me, 'grant', { note: 'ავტომატური ბექაფი — ' + (v ? 'ჩართო' : 'გამორთო') }); shEmit(); toast(v ? 'ავტომატური ბექაფი ჩართულია' : 'ავტომატური ბექაფი გამორთულია'); }} label="ავტომატური ბექაფი"/>
          </SetRow>
          <div className="sh-bk-now">
            <div className="tx"><b>ახლა ანგარიშში</b><span>{shCountText(cur)}{cur.trash ? ' · ნაგავში ' + cur.trash : ''}</span></div>
            <span className="sh-row-a">
              <button className="tb-btn outline" onClick={() => file.current && file.current.click()}><Icon n="revert" size={13}/> JSON ფაილიდან აღდგენა</button>
              <button className="tb-btn primary" onClick={() => { const b = shBackupNow(); toast('ბექაფი შეიქმნა — ' + b.at); }}><Icon n="plus" size={13}/> ბექაფის შექმნა ახლა</button>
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
                <button className="tb-btn outline sm" onClick={() => setSrc({ items: b.items, label: (SH_BK_KIND[b.kind] || '') + ' ბექაფი · ' + b.at })}><Icon n="revert" size={13}/> აღდგენა</button>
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
  const pendMe = UTMS_TASKS.filter(t => t.pendingDel && shAccountOf(t) === me).length;
  const links = SH.links.filter(l => l.status !== 'ended' && (l.a === me || l.b === me));
  const incoming = links.filter(l => (l.status === 'pending' && l.by !== me) || (l.ask && l.ask.by !== me)).length;
  const n = { people: links.length, approvals: pendMe, log: SH.log.filter(e => e.acc === me || e.who === me || e.to === me).length, backup: shBackupsOf(me).length };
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
      {tab === 'people' && <ShPeopleTab onToast={onToast}/>}
      {tab === 'approvals' && <ShApprovalsTab onToast={onToast}/>}
      {tab === 'log' && <ShLogTab/>}
      {tab === 'backup' && <ShBackupTab onToast={onToast}/>}
    </div>
  );
}

Object.assign(window, {
  UTMS_SHARE: () => SH, useShare, shMe, shAccountOf, shCanSee, shCanEdit, shVisibleAccounts, shSetWhose, shWhose, shScope,
  shOnCreate, shOnEdit, shNeedsApproval, shDelRight, shDelete, shApprove, shReject, shCancelReq, shRestore,
  shBackupNow, shRestoreBackup, shParseFile, shDiff, shAccountItems, shCounts, shNotifsFor, utmsNotifs, shNotifOpen,
  ShareMark, ShWhose, ShWhoseBanner, SharePendingBanner, ShNotifActs, ShActAsBar, ShAccessPanel,
});
