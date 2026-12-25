// UTMS — Organization knowledge: structure, unit functions, employee duties, strategy + action plan.
// Uploaded as CSV/JSON/XLSX/DOCX/PDF (all parsed in the browser), reviewed before apply, versioned.
// The ticket AI reads it to suggest the owner (with the duty it is based on), re-routing, wording,
// the deadline inside the action-plan item, references and the strategy link. Prototype: no model calls,
// all data in localStorage. Builds on the stores in utms-voice.jsx (ost*, kb*, vcLoad/vcSave, useVC).
const { useState: useStOk, useEffect: useEfOk, useRef: useRfOk } = React;

Object.assign(ICON_PATHS, {
  upload: <><path d="M12 3v12"/><path d="m17 8-5-5-5 5"/><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/></>,
  target: <><circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="5"/><circle cx="12" cy="12" r="1.5"/></>,
  route: <><circle cx="6" cy="19" r="2.5"/><path d="M8.5 19h8a3.5 3.5 0 0 0 0-7h-9a3.5 3.5 0 0 1 0-7H15"/><circle cx="18" cy="5" r="2.5"/></>,
  idcard: <><rect x="3" y="4" width="18" height="16" rx="2"/><circle cx="9" cy="10" r="2"/><path d="M14 9h4"/><path d="M14 13h4"/><path d="M6.5 16h5"/></>,
  history: <><path d="M3 12a9 9 0 1 0 2.64-6.36L3 8"/><path d="M3 3v5h5"/><path d="M12 7v5l3.5 2"/></>,
});

// ---------------------------------------------------------------- sample seed (ნიმუში — not the real SEU strategy)
const OKN_KEY = 'utms.okn.v1';
const OKN_SEED_UNITS = {
  'o-cs': ['საბაკალავრო და სამაგისტრო პროგრამების განხორციელება კომპიუტერულ მეცნიერებებში',
    'ფაკულტეტის სამეცნიერო კონფერენციების, სემინარების და ღონისძიებების ორგანიზება',
    'ფაკულტეტის აკადემიური კალენდრის და სილაბუსების დამტკიცება'],
  'o-cs-se': ['პროგრამული ინჟინერიის კურსების სწავლება და სილაბუსების განახლება',
    'სტუდენტური პროექტების, ჰაკათონების და პრაქტიკის ხელმძღვანელობა',
    'კონფერენციების პროგრამის მომზადება და მონაწილეებთან კომუნიკაცია'],
  'o-cs-lab': ['კომპიუტერული ლაბორატორიის აღჭურვილობის მოვლა, მიწოდება და შესყიდვის მოთხოვნები',
    'ლაბორატორიული სამუშაოების განრიგი'],
  'o-cs-ds': ['მონაცემთა მეცნიერების პროგრამების შემუშავება',
    'ფაკულტეტის გამოკითხვების და კვლევითი მონაცემების ანალიზი, ანგარიშები',
    'ზაფხულის სკოლები სტატისტიკაში'],
  'o-biz': ['ბიზნესის საგანმანათლებლო პროგრამების განხორციელება',
    'პარტნიორ კომპანიებთან პრაქტიკის მემორანდუმები',
    'სერტიფიკატის პროგრამების მართვა'],
  'o-biz-mg': ['მენეჯმენტის კურსების სწავლება', 'ბიზნეს ანალიტიკის სერტიფიკატის პროგრამა'],
  'o-it': ['IT ინფრასტრუქტურის დაგეგმვა, აუდიტი და განახლება',
    'ადმინისტრაციული პროცესების ციფრიზაცია და ავტომატიზაცია (HR, არქივი)',
    'ონლაინ სწავლების პლატფორმების მართვა და მიგრაცია',
    'ღონისძიებების ტექნიკური მხარდაჭერა: რეგისტრაციის სისტემა, ტრანსლაცია'],
  'o-it-sup': ['მომხმარებელთა ტექნიკური მხარდაჭერა', 'აუდიტორიების ტექნიკური აღჭურვა'],
  'o-qa': ['საგანმანათლებლო პროგრამების ხარისხის შეფასება და აკრედიტაციის მომზადება',
    'სტუდენტების, თანამშრომლების და ღონისძიებების მონაწილეების კმაყოფილების გამოკითხვები',
    'პერსონალურ მონაცემებზე თანხმობის ფორმები და შიდა კონტროლის სახელმძღვანელო'],
  'o-res': ['კვლევითი პროექტების კოორდინაცია და ბიუჯეტის კონტროლი', 'ეთიკის კომისიის ნებართვები',
    'ღია წვდომის პუბლიკაციების მხარდაჭერა', 'ახალი კვლევითი ლაბორატორიების დაფუძნება და აღჭურვა'],
  'o-res-gr': ['საერთაშორისო გრანტების (Horizon Europe, NSF, Erasmus+) განაცხადების მომზადება', 'გრანტების ანგარიშგება'],
};
const OKN_SEED_PEOPLE = {
  u1: { duties: ['ციფრული სერვისების განვითარების დაგეგმვა', 'კონფერენციების ლოგისტიკა და რეგისტრაციის სისტემა', 'IT ბიუჯეტის დაგეგმვა'] },
  u2: { duties: ['პროგრამული ინჟინერიის კურსების სწავლება', 'ფაკულტეტის კონფერენციების ორგანიზება და მონაწილეებთან კომუნიკაცია', 'სტუდენტური პროექტების ხელმძღვანელობა'] },
  u3: { duties: ['მონაცემთა ანალიზის კურსების სწავლება', 'გამოკითხვების მონაცემების ანალიზი და ანგარიშების მომზადება', 'ზაფხულის სკოლის კოორდინაცია'] },
  u4: { duties: ['ფაკულტეტის აკადემიური მართვა', 'სილაბუსების და აკადემიური კალენდრის დამტკიცება', 'ორმაგი დიპლომის და გაცვლითი პარტნიორობები'] },
  u5: { duties: ['აკრედიტაციის მომზადება', 'კმაყოფილების კვლევების და გამოკითხვების დიზაინი', 'თანხმობის ფორმები და ხელშეკრულებები'] },
  u6: { duties: ['კვლევითი პროექტების ბიუჯეტის კონტროლი', 'ეთიკის ნებართვების მოპოვება', 'ახალი ლაბორატორიების დაგეგმვა'] },
  s1: { duties: ['სერვერების და ქსელის ადმინისტრირება', 'IT ინფრასტრუქტურის აუდიტი'] },
  s2: { duties: ['მომხმარებელთა ტექნიკური მხარდაჭერა', 'აუდიტორიების ტექნიკის მომზადება'] },
  s3: { duties: ['ლაბორატორიის აღჭურვილობის მოვლა და მიწოდების კონტროლი', 'შესყიდვის მოთხოვნების მომზადება'] },
  s4: { duties: ['გამოკითხვების ტექნიკური ადმინისტრირება: ფორმები, გაგზავნა, უკუკავშირის შეგროვება', 'შიდა კონტროლის დოკუმენტაცია'] },
  s5: { duties: ['საერთაშორისო გრანტების განაცხადების მომზადება', 'კონსორციუმების კოორდინაცია'] },
  s6: { duties: ['სამეცნიერო პუბლიკაციები', 'ღია წვდომის ფონდის ადმინისტრირება'] },
  s7: { duties: ['ფაკულტეტის მართვა', 'პარტნიორ კომპანიებთან ურთიერთობა'] },
  s8: { duties: ['მენეჯმენტის კურსების სწავლება', 'ბიზნეს ანალიტიკის სერტიფიკატის პროგრამა', 'პრაქტიკის მემორანდუმები'] },
  s9: { duties: ['ბიზნესის კურსების სწავლება', 'სტუდენტთა პრაქტიკის კოორდინაცია'] },
};
const OKN_SEED_STRAT = { period: '2024–2030', goals: [
  { code: '1', name: 'სწავლების ხარისხი და სტუდენტზე ორიენტირებული განათლება', objectives: [
    { code: '1.1', name: 'საგანმანათლებლო პროგრამების განვითარება', actions: [
      { code: '1.1.1', name: 'სილაბუსების ყოველწლიური განახლება შრომის ბაზრის მოთხოვნებით', unit: 'o-cs', co: ['o-qa'], due: '2026-Q1', kpi: 'განახლებული სილაბუსების 100%', status: 'in_progress' },
      { code: '1.1.2', name: 'ახალი სამაგისტრო პროგრამის (Data Science) შემუშავება და აკრედიტაცია', unit: 'o-cs-ds', co: ['o-qa'], due: '2026-Q3', kpi: 'აკრედიტებული პროგრამა', status: 'planned' }] },
    { code: '1.2', name: 'ხარისხის უზრუნველყოფა და უკუკავშირი', actions: [
      { code: '1.2.1', name: 'სტუდენტების და მონაწილეების კმაყოფილების გამოკითხვები, შედეგების ანალიზი', unit: 'o-qa', co: ['o-cs-ds'], due: '2026-Q1', kpi: 'გამოკითხვაში მონაწილეობა ≥ 60%', status: 'in_progress' }] },
    { code: '1.3', name: 'ციფრული სწავლება', actions: [
      { code: '1.3.1', name: 'ონლაინ კურსების პლატფორმის მიგრაცია და ლექტორების ტრენინგი', unit: 'o-it', co: ['o-cs'], due: '2026-Q2', kpi: 'კურსების 80% ახალ პლატფორმაზე', status: 'in_progress' }] }] },
  { code: '2', name: 'კვლევა და ინტერნაციონალიზაცია', objectives: [
    { code: '2.1', name: 'კვლევითი დაფინანსების ზრდა', actions: [
      { code: '2.1.1', name: 'საერთაშორისო გრანტების განაცხადები (Horizon Europe, NSF)', unit: 'o-res-gr', co: ['o-res'], due: '2026-Q2', kpi: '4 განაცხადი წელიწადში', status: 'in_progress' },
      { code: '2.1.2', name: 'ახალი კვლევითი ლაბორატორიების დაფუძნება და აღჭურვილობის მიწოდება', unit: 'o-res', co: ['o-cs-lab'], due: '2026-Q4', kpi: '1 ახალი ლაბორატორია', status: 'planned' }] },
    { code: '2.2', name: 'სამეცნიერო ღონისძიებები და პუბლიკაციები', actions: [
      { code: '2.2.1', name: 'ყოველწლიური საერთაშორისო კონფერენცია „AI განათლებაში“ და მონაწილეების უკუკავშირი', unit: 'o-cs', co: ['o-qa', 'o-it'], due: '2026-Q1', kpi: '150 მონაწილე, კმაყოფილება ≥ 80%', status: 'in_progress' },
      { code: '2.2.2', name: 'ღია წვდომის პუბლიკაციების მხარდაჭერა', unit: 'o-res', co: [], due: '2026-Q4', kpi: '20 სტატია ღია წვდომით', status: 'planned' }] },
    { code: '2.3', name: 'საერთაშორისო პარტნიორობა', actions: [
      { code: '2.3.1', name: 'ორმაგი დიპლომის და გაცვლითი პროგრამების მემორანდუმები', unit: 'o-cs', co: ['o-biz'], due: '2026-Q2', kpi: '2 ახალი მემორანდუმი', status: 'at_risk' }] }] },
  { code: '3', name: 'ეფექტიანი მართვა და ციფრული ინფრასტრუქტურა', objectives: [
    { code: '3.1', name: 'ციფრული ტრანსფორმაცია', actions: [
      { code: '3.1.1', name: 'IT ინფრასტრუქტურის აუდიტი და აუდიტორიების ტექნიკური განახლება', unit: 'o-it', co: ['o-it-sup'], due: '2026-Q1', kpi: 'აუდიტის ანგარიში, 90% განახლებული აღჭურვილობა', status: 'in_progress' },
      { code: '3.1.2', name: 'ადმინისტრაციული პროცესების ავტომატიზაცია: HR, ციფრული არქივი', unit: 'o-it', co: [], due: '2026-Q3', kpi: '5 ავტომატიზებული პროცესი', status: 'in_progress' }] },
    { code: '3.2', name: 'შიდა კონტროლი და ხარისხის მართვა', actions: [
      { code: '3.2.1', name: 'შიდა კონტროლის სახელმძღვანელოს შემუშავება', unit: 'o-qa', co: [], due: '2026-Q2', kpi: 'დამტკიცებული სახელმძღვანელო', status: 'planned' }] }] },
] };
// sample links of existing tickets to action-plan items (by action code)
const OKN_SEED_LINKS = {
  'FAC-2025-0184': '2.2.1', 'FAC-2025-0166': '1.2.1', 'FAC-2025-0142': '1.1.1', 'FAC-2025-0221': '1.1.2', 'FAC-2026-0027': '1.3.1',
  'RES-2025-0014': '2.1.1', 'RES-2026-0007': '2.1.1', 'RES-2026-0019': '2.1.2', 'RES-2026-0025': '2.2.2', 'FAC-2025-0177': '2.2.2',
  'FAC-2026-0012': '2.3.1', 'ADM-2025-0118': '3.1.1', 'ADM-2026-0021': '3.1.1', 'ADM-2026-0003': '3.1.2', 'ADM-2026-0014': '3.1.2', 'ADM-2026-0009': '3.2.1',
};
const OK_ST = { planned: { l: 'დაგეგმილი', c: 'gray' }, in_progress: { l: 'მიმდინარე', c: 'sky' }, done: { l: 'შესრულებული', c: 'green' }, at_risk: { l: 'რისკის ქვეშ', c: 'rose' } };
const OK_TABS = [
  { k: 'structure', label: 'სტრუქტურა', icon: 'org' },
  { k: 'units', label: 'ერთეულების ფუნქციები', icon: 'list' },
  { k: 'people', label: 'თანამშრომლების მოვალეობები', icon: 'idcard' },
  { k: 'strategy', label: 'სტრატეგია და სამოქმედო გეგმა', icon: 'target' },
];

// ---------------------------------------------------------------- store
const okClone = (x) => JSON.parse(JSON.stringify(x));
let okn = (() => {
  const base = { units: okClone(OKN_SEED_UNITS), people: okClone(OKN_SEED_PEOPLE), strat: okClone(OKN_SEED_STRAT), links: {}, ver: {}, cur: {} };
  const s = vcLoad(OKN_KEY, null);
  return s && typeof s === 'object' ? Object.assign(base, s) : base;
})();
const okCommit = () => { vcSave(OKN_KEY, okn); vcEmit(); };
const okSnap = (tab) => okClone(tab === 'structure' ? ostNodes : tab === 'units' ? okn.units : tab === 'people' ? okn.people : okn.strat);
function okPut(tab, data) {
  if (tab === 'structure') { ostCommit(okClone(data)); return; }
  okn[tab === 'units' ? 'units' : tab === 'people' ? 'people' : 'strat'] = okClone(data);
  okCommit();
}
// the first version of every tab is the seed, so it can always be restored
OK_TABS.forEach(({ k }) => {
  if (Array.isArray(okn.ver[k]) && okn.ver[k].length) return;
  okn.ver[k] = [{ id: 'v0-' + k, file: k === 'structure' ? 'SSO-ს საწყისი მონაცემები' : 'ნიმუში (საწყისი)', by: 'სისტემა', at: '2026-01-14', time: '09:00', n: okCount(k, okSnap(k)), seed: true, data: okSnap(k) }];
  okn.cur[k] = 'v0-' + k;
});
function okCount(tab, d) {
  if (tab === 'structure') return d.length;
  if (tab === 'units') return Object.keys(d).reduce((n, k) => n + (d[k] || []).length, 0);
  if (tab === 'people') return Object.keys(d).reduce((n, k) => n + ((d[k] || {}).duties || []).length, 0);
  return d.goals.reduce((n, g) => n + g.objectives.reduce((m, o) => m + o.actions.length, 0), 0);
}

// ---------------------------------------------------------------- accessors
const okPName = (id) => (userById(id) || {}).name || '—';
const okPInfo = (uid) => ostPeople().find(p => p.id === uid) || {};
const okUnitDuties = (id) => okn.units[id] || [];
function okPerson(uid) {
  const p = okn.people[uid] || {};
  const n = p.unit && ostById(p.unit) ? ostById(p.unit) : ostNodeOf(uid);
  return { uid, title: p.title || okPInfo(uid).title || '', unit: n ? n.id : null, duties: p.duties || [] };
}
const okUnitName = (id) => (ostById(id) || {}).name || id || '—';
// own recursive helper: recursive top-level arrow consts from other babel scripts (ostSubtree) are not global
function okSubtree(id) { const out = [id]; ostKids(id).forEach(k => out.push(...okSubtree(k.id))); return out; }
function okTreeOrder() { const out = []; const walk = (n, d) => { out.push({ n, d }); ostKids(n.id).forEach(k => walk(k, d + 1)); }; ostKids(null).forEach(r => walk(r, 0)); return out; }
function okActions() {
  const out = [];
  (okn.strat.goals || []).forEach(g => g.objectives.forEach(o => o.actions.forEach(a => out.push({ g, o, a }))));
  return out;
}
const okAction = (code) => code ? okActions().find(x => x.a.code === code) || null : null;
const okQEnd = (due) => { const m = /^(\d{4})-Q([1-4])$/.exec(due || ''); if (!m) return due || ''; return m[1] + '-' + ['03-31', '06-30', '09-30', '12-31'][+m[2] - 1]; };
const okDueLabel = (due) => { const m = /^(\d{4})-Q([1-4])$/.exec(due || ''); return m ? ['I', 'II', 'III', 'IV'][+m[2] - 1] + ' კვ. ' + m[1] : (due ? msFmtD(due) : '—'); };
const okPath = (x) => x ? 'მიზანი ' + x.g.code + ' › ამოცანა ' + x.o.code + ' › ღონისძიება ' + x.a.code : '';
// strategy link of a ticket: AI drafts keep it on the ticket object, seeded tickets in localStorage
function okLinkOf(t) {
  if (!t) return null;
  if (Object.prototype.hasOwnProperty.call(t, 'okLink')) return t.okLink || null;
  if (Object.prototype.hasOwnProperty.call(okn.links, t.uid)) return okn.links[t.uid] || null;
  return OKN_SEED_LINKS[t.uid] || null;
}
function okSetLink(t, code, by) {
  if (t.aiSource) t.okLink = code || null; else { okn.links[t.uid] = code || null; okCommit(); }
  t.okAuto = false;
  try { logAdd(t, by || UTMS_ME, code ? 'სტრატეგიული კავშირი — ' + okPath(okAction(code)) : 'სტრატეგიული კავშირი მოიხსნა'); } catch (e) {}
  vcEmit();
}
const okTicketsOf = (code) => UTMS_TASKS.filter(t => !t.deleted && !t.parent && okLinkOf(t) === code);

// ---------------------------------------------------------------- matching (keyword stems; a real system would ask the model)
const OK_STOP = new Set(['უნდა', 'არის', 'ერთი', 'კიდევ', 'ყველა', 'ახალი', 'შემდე', 'ჩვენ', 'მინდა', 'გვინდ', 'რომელ', 'ამოცა', 'თიქეთ', 'დრაფტ', 'შეადგ', 'შექმნ',
  'საუბრ', 'ხმოვა', 'შეთან', 'შემსრ', 'ჩართუ', 'პრიორ', 'წყარო', 'მხარე', 'ჩატიდ', 'ჩატის', 'ზარიდ', 'ვოისი', 'მესიჯ', 'ასევე', 'მხოლო', 'უკვე', 'როგორ', 'სადაც',
  'თუმცა', 'ძალია', 'საშუა', 'დაბალ', 'მაღალ', 'ბონდი', 'ვადა', 'claude', 'gemini', 'ჰიბრი', 'მოთხო', 'სამი', 'ორივე', 'მიზან', 'ღონის']);
function okStems(s) {
  const m = String(s || '').toLowerCase().match(/[a-z0-9\u10D0-\u10FA]{4,}/g) || [];
  const out = new Set(); m.forEach(w => { const st = w.slice(0, 5); if (!OK_STOP.has(st)) out.add(st); });
  return out;
}
const okQ = (title, desc) => ({ title: okStems(title), desc: okStems(desc) });
function okScore(q, text) { let n = 0; okStems(text).forEach(x => { if (q.title.has(x)) n += 2; else if (q.desc.has(x)) n += 1; }); return n; }
// best evidence (own job description first, then the unit's functions) for one person
function okEvidence(q, uid) {
  const P = okPerson(uid);
  let ev = null, sc = 0;
  P.duties.forEach((d, i) => { const s = okScore(q, d); if (s > sc) { sc = s; ev = { kind: 'person', uid, i, text: d }; } });
  let us = 0, uev = null;
  if (P.unit) okUnitDuties(P.unit).forEach((d, i) => { const s = okScore(q, d); if (s > us) { us = s; uev = { kind: 'unit', unit: P.unit, i, text: d }; } });
  const isHead = P.unit && (ostById(P.unit) || {}).head === uid;
  return { P, ev: ev || uev, score: sc + us * (isHead ? 0.75 : 0.4) };
}
function okEvText(ev, short) {
  if (!ev) return '';
  return ev.kind === 'person' ? (short ? '' : okPName(ev.uid) + ' · ') + 'სამუშაო აღწერილობა, მოვალეობა ' + (ev.i + 1) + ': „' + ev.text + '“'
    : okUnitName(ev.unit) + ' · ფუნქცია ' + (ev.i + 1) + ': „' + ev.text + '“';
}
function okSuggestFor(d) {
  const q = okQ(d.title, d.desc);
  const by = d.by || MS_ME;
  // tie-break: the action whose responsible / co-executing unit already contains the requested owner
  const ownU = d.owner ? okPerson(d.owner).unit : null;
  const near = (a) => !!ownU && [a.unit, ...(a.co || [])].filter(u => ostById(u)).some(u => okSubtree(u).includes(ownU));
  const acts = okActions().map(x => { const s = okScore(q, x.a.name + ' ' + x.a.kpi + ' ' + x.o.name); return { x, s: s > 0 ? s + (near(x.a) ? 0.5 : 0) : 0 }; }).filter(r => r.s > 0).sort((a, b) => b.s - a.s);
  const best = acts.length ? acts[0].x : null;
  const resp = best && best.a.unit && ostById(best.a.unit) ? okSubtree(best.a.unit) : [];
  const coSub = best ? (best.a.co || []).filter(u => ostById(u)).flatMap(u => okSubtree(u)) : [];
  const cands = ostPeople().map(p => {
    const e = okEvidence(q, p.id);
    let score = e.score;
    const u = e.P.unit;
    if (score > 0 && u && resp.includes(u)) score += 1; else if (score > 0 && u && coSub.includes(u)) score += 0.5;
    return { uid: p.id, score, ev: e.ev, unit: u, allowed: !!aiRuleFor(by, p.id) };
  }).filter(c => c.score > 0 && c.ev).sort((a, b) => b.score - a.score);
  const allowed = cands.filter(c => c.allowed);
  const top = allowed[0] || null;
  const cur = cands.find(c => c.uid === d.owner) || null;
  const misrouted = !!top && !!d.owner && top.uid !== d.owner && (!cur || cur.score < top.score * 0.6);
  const alts = allowed.filter(c => c.uid !== d.owner).slice(0, 2);
  const today = msToday();
  let due = null;
  if (best) {
    const lim = okQEnd(best.a.due), soon = msPlus(today, 14);
    if (lim && lim < today) due = { kind: 'past', propose: d.end || soon, limit: lim };
    else if (!d.end) due = { kind: 'none', propose: lim && lim < soon ? lim : soon, limit: lim };
    else if (lim && d.end > lim) due = { kind: 'late', propose: lim, limit: lim };
    else due = { kind: 'ok', propose: d.end, limit: lim };
  }
  const kb = (window.UTMS_KB ? UTMS_KB() : []).filter(e => !d.uid || e.ref !== d.uid).map(e => ({ e, s: okScore(q, e.text) })).filter(r => r.s >= 2).sort((a, b) => b.s - a.s).slice(0, 2).map(r => r.e);
  return { q, by, best, acts: acts.slice(0, 3), cands, allowed, hidden: cands.length - allowed.length, top, cur, misrouted, alts, due, kb };
}
const okSuggest = (t) => okSuggestFor({ uid: t.uid, title: t.title, desc: t.desc, owner: t.owner, end: t.end, by: (t.aiSource && t.aiSource.by) || t.curator || MS_ME });
function okWording(t, s) {
  const who = s.misrouted ? s.top : (s.cur || s.top);
  const un = who && who.unit ? ostById(who.unit) : null;
  const t0 = (t.title || '').trim();
  const title = un && !t0.includes(un.name) ? t0 + ' — ' + un.name : t0;
  const L = [];
  if (s.best) L.push('სტრატეგიული კავშირი: ' + okPath(s.best) + ' — ' + s.best.a.name + '.');
  if (un) L.push('შემსრულებელი ერთეული: ' + un.name + '.');
  if (s.best) { const co = (s.best.a.co || []).filter(c => c !== s.best.a.unit); L.push('ღონისძიებაზე პასუხისმგებელი: ' + okUnitName(s.best.a.unit) + (co.length ? '; თანაშემსრულებელი: ' + co.map(okUnitName).join(', ') : '') + '.'); }
  if (s.best && s.best.a.kpi) L.push('საზომი (KPI): ' + s.best.a.kpi + '.');
  if (t.desc) L.push('მოთხოვნა: ' + t.desc);
  return { title, desc: L.join('\n') };
}
// why the current owner (one line, for ticket detail / drafts / voice)
function okWhy(t, short) { const e = okEvidence(okQ(t.title, t.desc), t.owner); return e.score > 0 ? okEvText(e.ev, short) : ''; }
function okWhySay(uid, text) {
  const e = okEvidence(okQ(text, ''), uid); if (!(e.score > 0) || !e.ev) return '';
  return e.ev.kind === 'person' ? 'სამუშაო აღწერილობით ეს მისი მოვალეობაა: „' + e.ev.text + '“'
    : '„' + okUnitName(e.ev.unit) + '“-ის ფუნქციაა „' + e.ev.text + '“';
}
function okWhyText(uid, text, short) { const e = okEvidence(okQ(text, ''), uid); return e.score > 0 ? okEvText(e.ev, short) : ''; }
// called by msCreateTask for every AI draft/ticket: save the suggested strategy link on it
function okAttach(t) {
  if (!t || Object.prototype.hasOwnProperty.call(t, 'okLink')) return;
  const s = okSuggest(t);
  t.okLink = s.best ? s.best.a.code : null; t.okAuto = !!s.best; t.okDec = {};
}
UTMS_TASKS.filter(t => t.aiSource && !t.deleted).forEach(okAttach);
// a manager's change teaches the shared AI knowledge (same as AIL-167 learning)
function okLearn(t, what) { try { kbAdd({ text: 'მენეჯერმა შეასწორა AI-ის შეთავაზება („' + t.title + '“): ' + what, who: t.owner, src: 'ticket', ref: t.uid }); } catch (e) {} }
function okRoute(t, uid, by, learn) {
  const old = t.owner; t.owner = uid;
  t.okDec = Object.assign({}, t.okDec, { owner: 'routed' });
  const u = userById(uid) || {};
  try { logAdd(t, 'ai', 'გადამისამართდა მოვალეობების მიხედვით: ' + okPName(old) + ' → ' + (u.name || uid)); } catch (e) {}
  try { NOTIFS.unshift({ id: 'nr' + Date.now(), av: u.initials || '??', color: u.color || '#0B1C3F', b: MS_JB.name, tx: 'გადმოგიმისამართა ' + (t.status === 'draft' ? 'დრაფტი' : 'თიქეთი') + ' — ' + t.uid + ' · ' + (u.name || ''), t: 'დღეს, ახლახან', day: 'დღეს', kind: 'update', taskId: t.uid }); } catch (e) {}
  try { msPush('jb', { from: 'jb', log: true, text: t.uid + ' — შემსრულებელი შევცვალე მოვალეობების მიხედვით: ' + okPName(old) + ' → ' + (u.name || uid) + '. შეტყობინება გაეგზავნა.', task: t.uid }); } catch (e) {}
  if (learn) okLearn(t, 'შემსრულებელი — ' + (u.name || uid) + ' (იყო ' + okPName(old) + (learn !== true ? ', AI სთავაზობდა ' + okPName(learn) : '') + ').');
  vcEmit();
}

// ---------------------------------------------------------------- upload: parse, preview, apply, versions
const OK_KEYS = {
  id: 'id', code: 'id', 'კოდი': 'id', name: 'name', 'დასახელება': 'name', person: 'name', 'სახელი': 'name', type: 'type', 'ტიპი': 'type',
  parent: 'parent', parent_id: 'parent', parent_code: 'parent', 'ზედა ერთეული': 'parent', head: 'head', head_email: 'head', 'ხელმძღვანელი': 'head',
  unit: 'unit', unit_id: 'unit', 'ერთეული': 'unit', unit_name: 'unit_name', duty: 'duty', function: 'duty', 'ფუნქცია': 'duty', 'მოვალეობა': 'duty',
  email: 'email', 'ელფოსტა': 'email', title: 'title', 'თანამდებობა': 'title', goal_code: 'goal_code', goal: 'goal', 'მიზანი': 'goal',
  objective_code: 'objective_code', objective: 'objective', 'ამოცანა': 'objective', action_code: 'action_code', action: 'action', 'ღონისძიება': 'action',
  co_units: 'co', co: 'co', 'თანაშემსრულებელი': 'co', deadline: 'deadline', due: 'deadline', 'ვადა': 'deadline', kpi: 'kpi', 'ინდიკატორი': 'kpi', status: 'status', 'სტატუსი': 'status',
};
const okKey = (h) => OK_KEYS[String(h || '').replace(/^\uFEFF/, '').trim().toLowerCase()] || String(h || '').trim().toLowerCase();
function okCSV(text) {
  text = String(text || '').replace(/^\uFEFF/, '');
  const first = text.split(/\r?\n/)[0] || '';
  const dl = (first.match(/;/g) || []).length > (first.match(/,/g) || []).length ? ';' : ',';
  const rows = []; let row = [], cell = '', q = false;
  for (let i = 0; i < text.length; i++) {
    const c = text[i];
    if (q) { if (c === '"') { if (text[i + 1] === '"') { cell += '"'; i++; } else q = false; } else cell += c; }
    else if (c === '"') q = true;
    else if (c === dl) { row.push(cell); cell = ''; }
    else if (c === '\n' || c === '\r') { if (c === '\r' && text[i + 1] === '\n') i++; row.push(cell); rows.push(row); row = []; cell = ''; }
    else cell += c;
  }
  if (cell || row.length) { row.push(cell); rows.push(row); }
  const good = rows.filter(r => r.some(x => String(x).trim()));
  if (!good.length) return [];
  const head = good.shift().map(okKey);
  return good.map(r => { const o = {}; head.forEach((h, i) => { o[h] = String(r[i] == null ? '' : r[i]).trim(); }); return o; });
}
function okJSON(text) {
  const j = JSON.parse(text);
  const arr = Array.isArray(j) ? j : (j && Array.isArray(j.rows) ? j.rows : null);
  if (!arr) throw new Error('JSON უნდა იყოს ჩანაწერების მასივი');
  return arr.map(r => { const o = {}; Object.keys(r || {}).forEach(k => { const v = r[k]; o[okKey(k)] = Array.isArray(v) ? v.join('|') : String(v == null ? '' : v).trim(); }); return o; });
}
const okEmailOf = (uid) => okPInfo(uid).email || okPName(uid);
const OK_COLS = {
  structure: ['id', 'name', 'type', 'parent', 'head'],
  units: ['unit', 'unit_name', 'duty'],
  people: ['email', 'name', 'title', 'unit', 'duty'],
  strategy: ['goal_code', 'goal', 'objective_code', 'objective', 'action_code', 'action', 'unit', 'co_units', 'deadline', 'kpi', 'status'],
};
// template = current data + one new sample row, so a test upload shows a real "added" line
function okTemplateRows(tab) {
  if (tab === 'structure') {
    const rows = okTreeOrder().map(({ n, d }) => ({ id: n.id, name: n.name, type: d === 0 ? (n.kind || 'faculty') : d === 1 ? 'department' : 'unit', parent: n.parent || '', head: n.head ? okEmailOf(n.head) : '' }));
    if (!ostById('o-cs-ai')) rows.push({ id: 'o-cs-ai', name: 'ხელოვნური ინტელექტის ლაბორატორია', type: 'unit', parent: ostById('o-cs-ds') ? 'o-cs-ds' : '', head: 't.bakradze@university.ge' });
    return rows;
  }
  if (tab === 'units') {
    const rows = [];
    okTreeOrder().forEach(({ n }) => okUnitDuties(n.id).forEach(d => rows.push({ unit: n.id, unit_name: n.name, duty: d })));
    const extra = 'საუნივერსიტეტო ღონისძიებების ონლაინ ტრანსლაცია და ჩაწერა';
    if (ostById('o-it') && !okUnitDuties('o-it').includes(extra)) rows.push({ unit: 'o-it', unit_name: okUnitName('o-it'), duty: extra });
    return rows;
  }
  if (tab === 'people') {
    const rows = [];
    ostPeople().forEach(p => { const P = okPerson(p.id); P.duties.forEach(d => rows.push({ email: p.email || '', name: p.name, title: P.title, unit: P.unit || '', duty: d })); });
    const extra = 'გამოკითხვის შედეგების ვიზუალიზაცია დეკანატისთვის';
    if (!okPerson('s4').duties.includes(extra)) rows.push({ email: 'k.nozadze@university.ge', name: okPName('s4'), title: okPerson('s4').title, unit: okPerson('s4').unit || 'o-qa', duty: extra });
    return rows;
  }
  const rows = okActions().map(({ g, o, a }) => ({ goal_code: g.code, goal: g.name, objective_code: o.code, objective: o.name, action_code: a.code, action: a.name, unit: a.unit || '', co_units: (a.co || []).join('|'), deadline: a.due || '', kpi: a.kpi || '', status: a.status || 'planned' }));
  const g3 = (okn.strat.goals || []).find(g => g.code === '3'), o31 = g3 && g3.objectives.find(o => o.code === '3.1');
  if (o31 && !okAction('3.1.3')) rows.push({ goal_code: '3', goal: g3.name, objective_code: '3.1', objective: o31.name, action_code: '3.1.3', action: 'კიბერუსაფრთხოების ტრენინგი თანამშრომლებისთვის', unit: 'o-it-sup', co_units: 'o-it', deadline: '2026-Q2', kpi: 'თანამშრომლების 70% გადამზადებული', status: 'planned' });
  return rows;
}
function okToCSV(tab, rows) {
  const cols = OK_COLS[tab];
  const esc = (v) => { const s = String(v == null ? '' : v); return /[",\n;]/.test(s) ? '"' + s.replace(/"/g, '""') + '"' : s; };
  return '\uFEFF' + [cols.join(','), ...rows.map(r => cols.map(c => esc(r[c])).join(','))].join('\r\n');
}
function okDownload(tab) {
  const blob = new Blob([okToCSV(tab, okTemplateRows(tab))], { type: 'text/csv;charset=utf-8' });
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob); a.download = 'utms-' + tab + '-template.csv';
  document.body.appendChild(a); a.click(); setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 200);
}
const okLow = (s) => String(s || '').trim().toLowerCase();
const okUnitRef = (v, extra) => { const s = okLow(v); if (!s) return null; const pool = extra || ostNodes; return pool.find(n => okLow(n.id) === s) || pool.find(n => okLow(n.name) === s) || null; };
const okPersonRef = (r) => { const em = okLow(r.email), nm = okLow(r.name); return ostPeople().find(p => (em && okLow(p.email) === em) || okLow(p.id) === em) || ostPeople().find(p => nm && okLow(p.name) === nm) || null; };
const okStatusRef = (v) => { const s = okLow(v); if (OK_ST[s]) return s; const k = Object.keys(OK_ST).find(x => okLow(OK_ST[x].l) === s); return k || (s.replace(/\s+/g, '_') in OK_ST ? s.replace(/\s+/g, '_') : 'planned'); };
const okDueRef = (v) => { const s = String(v || '').trim().toUpperCase().replace(/\s+/g, ''); if (/^\d{4}-Q[1-4]$/.test(s)) return s; const m = /^Q([1-4])[-/]?(\d{4})$/.exec(s); if (m) return m[2] + '-Q' + m[1]; return /^\d{4}-\d{2}-\d{2}$/.test(String(v || '').trim()) ? String(v).trim() : ''; };

// rows → { data (full new snapshot), diff, warn, n }
function okBuild(tab, rows, scope) {
  const warn = [], add = [], chg = [], del = [];
  const cut = (s) => String(s).length > 70 ? String(s).slice(0, 68) + '…' : String(s);
  if (tab === 'structure') {
    const nodes = rows.filter(r => r.name).map((r, i) => ({ r, id: r.id || ('o-up-' + Date.now() + '-' + i) }));
    const pseudo = nodes.map(x => ({ id: x.id, name: x.r.name }));
    const data = nodes.map(({ r, id }) => {
      let parent = null;
      if (r.parent) { const p = okUnitRef(r.parent, pseudo); if (p) parent = p.id; else warn.push('„' + r.name + '“ — ზედა ერთეული ვერ მოიძებნა („' + r.parent + '“), დაემატება ძირეულ დონეზე'); }
      let head = '';
      if (r.head) { const p = ostPeople().find(x => okLow(x.email) === okLow(r.head) || okLow(x.name) === okLow(r.head) || x.id === r.head); if (p) head = p.id; else warn.push('„' + r.name + '“ — ხელმძღვანელი ვერ მოიძებნა („' + r.head + '“)'); }
      const n = { id, name: r.name, head, parent, src: 'upload' };
      if (!parent) n.kind = /service|სამსახ/i.test(r.type) ? 'service' : 'faculty';
      const old = ostById(id); if (old && old.space) n.space = old.space;
      return n;
    });
    data.forEach(n => {
      const old = ostById(n.id);
      if (!old) { add.push('დაემატება: „' + n.name + '“' + (n.parent ? ' → ' + ((data.find(x => x.id === n.parent) || {}).name || '') : ' (ძირეული დონე)') + (n.head ? ' · ' + okPName(n.head) : '')); return; }
      if (old.name !== n.name) chg.push('გადაერქმევა: „' + old.name + '“ → „' + n.name + '“');
      if ((old.parent || null) !== (n.parent || null)) chg.push('გადაადგილდება: „' + n.name + '“ → ' + (n.parent ? '„' + ((data.find(x => x.id === n.parent) || {}).name || n.parent) + '“' : 'ძირეული დონე'));
      if ((old.head || '') !== (n.head || '')) chg.push('ხელმძღვანელი: „' + n.name + '“ — ' + okPName(old.head) + ' → ' + (n.head ? okPName(n.head) : '—'));
    });
    ostNodes.forEach(o => { if (!data.some(n => n.id === o.id)) del.push('წაიშლება: „' + o.name + '“'); });
    if (!data.length) warn.push('ფაილში ერთეული ვერ მოიძებნა — საჭიროა სვეტი name');
    return { data, add, chg, del, warn, n: data.length };
  }
  if (tab === 'units') {
    const data = okClone(okn.units), grp = {};
    rows.forEach(r => { if (!r.duty) return; const u = scope ? ostById(scope) : (okUnitRef(r.unit) || okUnitRef(r.unit_name)); if (!u) { warn.push('ერთეული ვერ მოიძებნა: „' + (r.unit || r.unit_name || '—') + '“ — სტრიქონი გამოტოვებულია'); return; } (grp[u.id] = grp[u.id] || []).push(r.duty); });
    Object.keys(grp).forEach(id => {
      const old = okUnitDuties(id), nw = [...new Set(grp[id])];
      nw.filter(d => !old.includes(d)).forEach(d => add.push(okUnitName(id) + ': + „' + cut(d) + '“'));
      old.filter(d => !nw.includes(d)).forEach(d => del.push(okUnitName(id) + ': − „' + cut(d) + '“'));
      data[id] = nw;
    });
    return { data, add, chg, del, warn: [...new Set(warn)], n: Object.values(grp).reduce((n, a) => n + a.length, 0) };
  }
  if (tab === 'people') {
    const data = okClone(okn.people), grp = {};
    rows.forEach(r => {
      const p = scope ? okPInfo(scope) : okPersonRef(r);
      if (!p || !p.id) { warn.push('თანამშრომელი ვერ მოიძებნა: „' + (r.email || r.name || '—') + '“ — სტრიქონი გამოტოვებულია'); return; }
      const g = grp[p.id] = grp[p.id] || { title: '', unit: '', duties: [] };
      if (r.title) g.title = r.title;
      if (r.unit) { const u = okUnitRef(r.unit); if (u) g.unit = u.id; else warn.push(p.name + ' — ერთეული ვერ მოიძებნა („' + r.unit + '“)'); }
      if (r.duty) g.duties.push(r.duty);
    });
    Object.keys(grp).forEach(uid => {
      const old = okPerson(uid), g = grp[uid], nw = [...new Set(g.duties)];
      const rec = Object.assign({}, data[uid] || {});
      if (g.title && g.title !== old.title) { chg.push(okPName(uid) + ': თანამდებობა — „' + old.title + '“ → „' + g.title + '“'); rec.title = g.title; }
      if (g.unit && g.unit !== old.unit) { chg.push(okPName(uid) + ': ერთეული — ' + okUnitName(old.unit) + ' → ' + okUnitName(g.unit)); rec.unit = g.unit; }
      if (nw.length) {
        nw.filter(d => !old.duties.includes(d)).forEach(d => add.push(okPName(uid) + ': + „' + cut(d) + '“'));
        old.duties.filter(d => !nw.includes(d)).forEach(d => del.push(okPName(uid) + ': − „' + cut(d) + '“'));
        rec.duties = nw;
      }
      data[uid] = rec;
    });
    return { data, add, chg, del, warn: [...new Set(warn)], n: Object.values(grp).reduce((n, g) => n + g.duties.length, 0) };
  }
  // strategy
  const goals = [];
  rows.forEach(r => {
    const code = r.action_code; if (!code || !r.action) { if (r.action || r.action_code) warn.push('ღონისძიებას აკლია კოდი ან დასახელება — გამოტოვებულია'); return; }
    const gc = r.goal_code || code.split('.')[0], oc = r.objective_code || code.split('.').slice(0, 2).join('.');
    let g = goals.find(x => x.code === gc); if (!g) { g = { code: gc, name: r.goal || ('მიზანი ' + gc), objectives: [] }; goals.push(g); }
    let o = g.objectives.find(x => x.code === oc); if (!o) { o = { code: oc, name: r.objective || ('ამოცანა ' + oc), actions: [] }; g.objectives.push(o); }
    const u = okUnitRef(r.unit); if (r.unit && !u) warn.push(code + ' — ერთეული ვერ მოიძებნა („' + r.unit + '“)');
    const co = String(r.co || '').split(/[|;]/).map(s => s.trim()).filter(Boolean).map(v => { const x = okUnitRef(v); if (!x) warn.push(code + ' — თანაშემსრულებელი ვერ მოიძებნა („' + v + '“)'); return x ? x.id : null; }).filter(Boolean);
    const due = okDueRef(r.deadline); if (r.deadline && !due) warn.push(code + ' — ვადა ვერ წავიკითხე („' + r.deadline + '“), ფორმატი: 2026-Q2 ან 2026-06-30');
    o.actions.push({ code, name: r.action, unit: u ? u.id : '', co, due, kpi: r.kpi || '', status: okStatusRef(r.status) });
  });
  const data = { period: okn.strat.period, goals };
  const nw = []; goals.forEach(g => g.objectives.forEach(o => o.actions.forEach(a => nw.push(a))));
  nw.forEach(a => {
    const x = okAction(a.code);
    if (!x) { add.push('დაემატება: ' + a.code + ' „' + cut(a.name) + '“ · ' + okUnitName(a.unit) + ' · ' + okDueLabel(a.due)); return; }
    const d = [];
    if (x.a.name !== a.name) d.push('დასახელება'); if ((x.a.unit || '') !== a.unit) d.push('ერთეული'); if ((x.a.due || '') !== a.due) d.push('ვადა ' + okDueLabel(x.a.due) + ' → ' + okDueLabel(a.due));
    if ((x.a.kpi || '') !== a.kpi) d.push('KPI'); if ((x.a.status || '') !== a.status) d.push('სტატუსი ' + OK_ST[x.a.status].l + ' → ' + OK_ST[a.status].l);
    if ((x.a.co || []).join('|') !== a.co.join('|')) d.push('თანაშემსრულებელი');
    if (d.length) chg.push(a.code + ': ' + d.join(', '));
  });
  okActions().forEach(x => { if (!nw.some(a => a.code === x.a.code)) del.push('წაიშლება: ' + x.a.code + ' „' + cut(x.a.name) + '“' + (okTicketsOf(x.a.code).length ? ' — ' + okTicketsOf(x.a.code).length + ' თიქეთი კავშირს დაკარგავს' : '')); });
  if (!nw.length) warn.push('ფაილში ღონისძიება ვერ მოიძებნა — საჭიროა სვეტები action_code და action');
  return { data, add, chg, del, warn: [...new Set(warn)], n: nw.length };
}
// Word / Excel / PDF are read in the browser with free libraries, loaded on first use:
// mammoth (docx → HTML), SheetJS (xlsx/xls → cells), pdf.js (pdf → positioned text).
// Tables map to rows exactly like CSV; plain paragraphs become AI-knowledge entries.
const OK_LIBS = {
  docx: { g: 'mammoth', src: 'https://unpkg.com/mammoth@1.13.1/mammoth.browser.min.js', sri: 'sha384-bQoq4ieEm8Csj50AInBmWbAeEP4t5EXnDZS9LUXf3XyBh09kWLkOpaMb7BxarpIL' },
  xlsx: { g: 'XLSX', src: 'https://cdn.sheetjs.com/xlsx-0.20.3/package/dist/xlsx.full.min.js', sri: 'sha384-EnyY0/GSHQGSxSgMwaIPzSESbqoOLSexfnSMN2AP+39Ckmn92stwABZynq1JyzdT' },
  pdf: { g: 'pdfjsLib', src: 'https://unpkg.com/pdfjs-dist@3.11.174/build/pdf.min.js', sri: 'sha384-/1qUCSGwTur9vjf/z9lmu/eCUYbpOTgSjmpbMQZ1/CtX2v/WcAIKqRv+U1DUCG6e', worker: 'https://unpkg.com/pdfjs-dist@3.11.174/build/pdf.worker.min.js' },
};
const okLibP = {};
const okErr = (ka, en) => new Error(/^en/i.test(document.documentElement.lang || '') ? en : ka);
function okLib(k) {
  const L = OK_LIBS[k];
  if (window[L.g]) return Promise.resolve(window[L.g]);
  if (okLibP[k]) return okLibP[k];
  return okLibP[k] = new Promise((res, rej) => {
    const s = document.createElement('script');
    s.src = L.src; s.integrity = L.sri; s.crossOrigin = 'anonymous'; s.async = true;
    s.onload = () => { const g = window[L.g]; if (!g) return s.onerror(); if (L.worker) g.GlobalWorkerOptions.workerSrc = L.worker; res(g); };
    s.onerror = () => { delete okLibP[k]; s.remove(); rej(okErr('ფაილის წამკითხველი ვერ ჩაიტვირთა — შეამოწმე ინტერნეტი და სცადე თავიდან', 'The file reader could not load — check the connection and try again')); };
    document.head.appendChild(s);
  });
}
const okBuf = (file) => new Promise((res, rej) => { const fr = new FileReader(); fr.onload = () => res(fr.result); fr.onerror = () => rej(okErr('ფაილი ვერ წავიკითხე', 'The file could not be read')); fr.readAsArrayBuffer(file); });
const okSig = (buf, bytes) => { const u = new Uint8Array(buf, 0, Math.min(bytes.length, buf.byteLength)); return bytes.every((b, i) => u[i] === b); };
const okBroken = (kind) => okErr('ფაილი დაზიანებულია ან არ არის ნამდვილი ' + kind + ' — გახსენი და შეინახე თავიდან', 'The file is damaged or is not a real ' + kind + ' file — open it and save it again');
const okTidy = (s) => String(s == null ? '' : s).replace(/\u00A0/g, ' ').replace(/\s+/g, ' ').trim();
// doc = { tables: [ [ [cell, …], … ] ], lines: [ { t: text, k: 'p' | 'li' | 'h' } ] }
async function okDocx(buf) {
  if (!okSig(buf, [0x50, 0x4B])) throw okBroken('Word (.docx)');
  const m = await okLib('docx');
  let html;
  try { html = (await m.convertToHtml({ arrayBuffer: buf })).value; } catch (e) { throw okBroken('Word (.docx)'); }
  const body = new DOMParser().parseFromString('<body>' + html + '</body>', 'text/html').body;
  const doc = { tables: [], lines: [] };
  Array.from(body.children).forEach(el => {
    const tg = el.tagName;
    if (tg === 'TABLE') doc.tables.push(Array.from(el.querySelectorAll('tr')).map(tr => Array.from(tr.children).map(c => okTidy(c.textContent))));
    else if (tg === 'UL' || tg === 'OL') el.querySelectorAll('li').forEach(li => { const t = okTidy(Array.from(li.childNodes).filter(n => !/^(UL|OL)$/.test(n.nodeName)).map(n => n.textContent).join(' ')); if (t) doc.lines.push({ t, k: 'li' }); });
    else { const t = okTidy(el.textContent); if (t) doc.lines.push({ t, k: /^H\d$/.test(tg) ? 'h' : 'p' }); }
  });
  return doc;
}
async function okXlsx(buf, name) {
  const xls = /\.xls$/i.test(name);
  if (!okSig(buf, xls ? [0xD0, 0xCF, 0x11, 0xE0] : [0x50, 0x4B]) && !(xls && okSig(buf, [0x50, 0x4B]))) throw okBroken('Excel (' + (xls ? '.xls' : '.xlsx') + ')');
  const X = await okLib('xlsx');
  let wb;
  try { wb = X.read(new Uint8Array(buf), { type: 'array' }); } catch (e) { throw okBroken('Excel'); }
  return { tables: wb.SheetNames.map(n => X.utils.sheet_to_json(wb.Sheets[n], { header: 1, raw: false, defval: '' }).map(r => r.map(okTidy))), lines: [] };
}
async function okPdf(buf) {
  if (!okSig(buf, [0x25, 0x50, 0x44, 0x46])) throw okBroken('PDF');
  const P = await okLib('pdf');
  let pdf;
  try { pdf = await P.getDocument({ data: new Uint8Array(buf), isEvalSupported: false }).promise; } catch (e) { throw okBroken('PDF'); }
  const lines = []; // { items: [{ s, x, e, h }], y }
  for (let p = 1; p <= pdf.numPages; p++) {
    const tc = await (await pdf.getPage(p)).getTextContent();
    const its = tc.items.filter(i => i.str && i.str.trim()).map(i => ({ s: i.str, x: i.transform[4], e: i.transform[4] + i.width, y: i.transform[5], h: Math.abs(i.transform[3]) || i.height || 10 }));
    its.sort((a, b) => b.y - a.y || a.x - b.x);
    const pl = [];
    its.forEach(i => { const l = pl.find(L => Math.abs(L.y - i.y) <= Math.max(2, i.h * 0.35)); if (l) l.items.push(i); else pl.push({ y: i.y, items: [i] }); });
    pl.sort((a, b) => b.y - a.y).forEach(l => { l.items.sort((a, b) => a.x - b.x); lines.push(l); });
  }
  // cells = runs of items separated by a wide gap
  const cellsOf = (l) => { const out = []; l.items.forEach(i => { const c = out[out.length - 1]; if (c && i.x - c.e < i.h * 0.9) { c.t = okJoin(c.t, i, c.e); c.e = Math.max(c.e, i.e); } else out.push({ t: i.s, x: i.x, e: i.e }); }); return out.map(c => Object.assign(c, { t: okTidy(c.t) })); };
  return { pdfLines: lines.map(l => ({ items: l.items, cells: cellsOf(l) })) };
}
// glue two pdf text pieces: a space only for a real gap, never before closing or after opening punctuation
const okJoin = (t, i, prevEnd) => t + (!/\s$/.test(t) && !/^\s/.test(i.s) && i.x - prevEnd > i.h * 0.15 && !/^[,.;:!?)\]»“%]/.test(i.s) && !/[(\[„«]$/.test(t) ? ' ' : '') + i.s;
// header row = the row where (almost) every filled cell is a known column of this tab
function okHeadAt(cells, keys) {
  const fill = cells.filter(c => c), hit = fill.filter(c => keys.has(okKey(c))).length;
  return hit > 0 && hit >= Math.min(2, fill.length) && hit >= fill.length - 1;
}
function okPdfDoc(d, keys) {
  const doc = { tables: [], lines: [] };
  const L = d.pdfLines;
  const hi = L.findIndex(l => okHeadAt(l.cells.map(c => c.t), keys));
  const hs = L.flatMap(l => l.items.map(i => i.h)).sort((a, b) => a - b), mid = hs[hs.length >> 1] || 10;
  const asLine = (l) => { const t = okTidy(l.cells.map(c => c.t).join(' ')); if (t) doc.lines.push({ t, k: Math.max(...l.items.map(i => i.h)) > mid * 1.5 ? 'h' : /^\s*(\d+[.)]|[-•*–])\s+/.test(t) ? 'li' : 'p' }); };
  if (hi < 0) { L.forEach(asLine); return doc; }
  L.slice(0, hi).forEach(asLine);
  const head = L[hi].cells, hx = head.map(c => c.x), sig = head.map(c => c.t).join('|');
  const rows = [head.map(c => c.t)];
  L.slice(hi + 1).forEach(l => {
    if (l.cells.map(c => c.t).join('|') === sig) return; // header repeated on the next page
    const r = head.map(() => '');
    const ends = head.map(() => -1e9);
    l.items.forEach(i => { let k = 0; hx.forEach((x, j) => { if (x <= i.x + 3) k = j; }); r[k] = r[k] ? okJoin(r[k], i, ends[k]) : i.s; ends[k] = i.e; });
    rows.push(r.map(okTidy));
  });
  doc.tables.push(rows);
  return doc;
}
// doc → rows (tables), duties (scoped text) or knowledge text; never invents content
function okFromDoc(doc, tab, scope) {
  const keys = new Set(OK_COLS[tab].map(okKey));
  const rows = []; let seen = 0, miss = 0;
  const lines = doc.lines.slice();
  doc.tables.forEach(t => {
    const nz = t.filter(r => r.some(c => c)); if (!nz.length) return;
    seen++;
    const hi = nz.slice(0, 12).findIndex(r => okHeadAt(r, keys));
    if (hi < 0) { miss++; return; }
    nz.slice(0, hi).forEach(r => { const s = okTidy(r.join(' ')); if (s) lines.push({ t: s, k: 'h' }); }); // caption above the table
    const head = nz[hi].map(okKey);
    nz.slice(hi + 1).forEach(r => { const o = {}; head.forEach((h, i) => { if (h) o[h] = okTidy(r[i]); }); if (Object.values(o).some(Boolean)) rows.push(o); });
  });
  const words = (s) => s.split(/\s+/).filter(Boolean).length;
  const strip = (s) => s.replace(/^\s*(\d+[.)]|[-•*–])\s+/, '').trim();
  if (!rows.length && scope && (tab === 'units' || tab === 'people')) {
    const li = lines.filter(l => l.k === 'li'), body = li.length ? li : lines.filter(l => l.k === 'p');
    const duties = body.map(l => strip(l.t)).filter(s => s.length >= 3);
    if (duties.length) {
      const kb = li.length ? lines.filter(l => l.k === 'p' && words(l.t) >= 5).map(l => l.t) : [];
      return { rows: duties.map(d => ({ duty: d })), kb, warn: [] };
    }
  }
  const kb = [...new Set(lines.filter(l => l.k !== 'h' && words(l.t) >= 5 && l.t.length >= 25).map(l => strip(l.t)))].slice(0, 30);
  if (!rows.length && !kb.length) {
    if (seen) throw okErr('ცხრილის სვეტები ვერ ვიცანი — საჭიროა სათაურები: ' + OK_COLS[tab].join(', '), 'The table columns were not recognised — the header row needs: ' + OK_COLS[tab].join(', '));
    throw okErr('ფაილში ვერც ცხრილი ვიპოვე და ვერც წასაკითხი ტექსტი (სკანირებული PDF?)', 'No table and no readable text found in the file (a scanned PDF?)');
  }
  const warn = miss ? [okErr((miss > 1 ? miss + ' ცხრილი' : 'ცხრილი') + ' ამ ჩანართის სვეტებს არ ემთხვევა და გამოტოვებულია — საჭიროა: ' + OK_COLS[tab].join(', '), (miss > 1 ? miss + ' tables do' : 'A table does') + ' not match this tab and was skipped — needed columns: ' + OK_COLS[tab].join(', ')).message] : [];
  return { rows, kb, warn };
}
async function okReadDoc(file, tab, scope) {
  const buf = await okBuf(file);
  const nm = file.name;
  if (/\.doc$/i.test(nm)) throw okErr('ძველი .doc ფორმატი არ იკითხება — შეინახე .docx-ად', 'Old .doc files are not supported — save it as .docx');
  let doc;
  if (/\.docx$/i.test(nm)) doc = await okDocx(buf);
  else if (/\.xlsx?$/i.test(nm)) doc = await okXlsx(buf, nm);
  else doc = okPdfDoc(await okPdf(buf), new Set(OK_COLS[tab].map(okKey)));
  const { rows, kb, warn } = okFromDoc(doc, tab, scope);
  if (!rows.length) return { data: okSnap(tab), add: [], chg: [], del: [], warn, n: kb.length, kb, kbOnly: true };
  const r = okBuild(tab, rows, scope);
  if (!r.n && !kb.length) throw okErr('ფაილის ცხრილი ამ ჩანართს ვერ დავუკავშირე — ' + (r.warn[0] || 'საჭიროა სვეტები: ' + OK_COLS[tab].join(', ')), 'The table in the file does not fit this tab — needed columns: ' + OK_COLS[tab].join(', '));
  if (!r.n) return { data: okSnap(tab), add: [], chg: [], del: [], warn: warn.concat(r.warn), n: kb.length, kb, kbOnly: true };
  return Object.assign(r, { kb, warn: warn.concat(r.warn) });
}
const OK_DOC = /\.(xlsx|xls|docx|doc|pdf)$/i;
function okReadFile(file, tab, scope) {
  return new Promise((resolve) => {
    const meta = { file: file.name, by: okPName(vcPersona()), at: msToday(), time: new Date().toTimeString().slice(0, 5), tab, scope };
    if (OK_DOC.test(file.name)) {
      okReadDoc(file, tab, scope).then(r => resolve(Object.assign(meta, r)), e => resolve(Object.assign(meta, { error: (e && e.message) || String(e) })));
      return;
    }
    const fr = new FileReader();
    fr.onerror = () => resolve(Object.assign(meta, { error: 'ფაილი ვერ წავიკითხე' }));
    fr.onload = () => {
      try {
        const txt = String(fr.result || '');
        let rows;
        if (/\.json$/i.test(file.name)) rows = okJSON(txt);
        else if (scope && /\.txt$/i.test(file.name)) rows = txt.split(/\r?\n/).map(s => s.replace(/^\s*(\d+[.)]|[-•*])\s*/, '').trim()).filter(Boolean).map(d => ({ duty: d }));
        else rows = okCSV(txt);
        resolve(Object.assign(meta, okBuild(tab, rows, scope)));
      } catch (e) { resolve(Object.assign(meta, { error: 'ფაილი ვერ წავიკითხე: ' + (e.message || e) })); }
    };
    fr.readAsText(file, 'utf-8');
  });
}
function okApply(pv) {
  (pv.kb || []).forEach(text => kbAdd({ text, src: 'doc', file: pv.file }));
  if (pv.kbOnly) return;
  const v = { id: 'v' + Date.now(), file: pv.file, by: pv.by, at: pv.at, time: pv.time, n: pv.n, sim: !!pv.sim, scope: pv.scope || null, data: okClone(pv.data) };
  okn.ver[pv.tab] = [v, ...(okn.ver[pv.tab] || [])];
  okn.cur[pv.tab] = v.id;
  okPut(pv.tab, pv.data); okCommit();
}
function okRestore(tab, id) { const v = (okn.ver[tab] || []).find(x => x.id === id); if (!v) return; okn.cur[tab] = id; okPut(tab, v.data); okCommit(); }

// ---------------------------------------------------------------- small UI bits
const OkSample = () => <span className="okn-sample" title="საჩვენებელი მონაცემები — არ არის უნივერსიტეტის რეალური სტრატეგია">ნიმუში</span>;
const OkStatus = ({ s }) => { const m = OK_ST[s] || OK_ST.planned; return <span className={'pill ' + m.c}><span className="pdot"/>{m.l}</span>; };
function OkChip({ code, onNav, small, still }) {
  const x = okAction(code);
  if (!x) return null;
  if (still) return <span className={'ok-chip still' + (small ? ' sm' : '')} title={x.a.name}><Icon n="target" size={small ? 11 : 12}/><span>მიზანი {x.g.code}</span><i>›</i><span>ამოცანა {x.o.code}</span><i>›</i><b>ღონისძიება {x.a.code}</b></span>;
  const go = (e) => { e.stopPropagation(); (onNav || window.UTMS_NAV)({ view: 'settings', sec: 'org', tab: 'strategy', focus: code }); };
  return (
    <button type="button" className={'ok-chip' + (small ? ' sm' : '')} onClick={go} title={x.a.name + ' — სტრატეგიის ჩანართში გახსნა'}>
      <Icon n="target" size={small ? 11 : 12}/><span>მიზანი {x.g.code}</span><i>›</i><span>ამოცანა {x.o.code}</span><i>›</i><b>ღონისძიება {x.a.code}</b>
    </button>
  );
}
function OkActionSelect({ value, onChange, id }) {
  return (
    <USelect id={id} value={value || ''} onChange={e => onChange(e.target.value)}>
      <option value="">— სტრატეგიასთან კავშირის გარეშე —</option>
      {okActions().map(({ g, o, a }) => <option key={a.code} value={a.code}>{a.code} · {a.name}</option>)}
    </USelect>
  );
}

// ---------------------------------------------------------------- upload bar (per tab): upload, template, versions, preview
function OknPreview({ pv, onApply, onCancel }) {
  const kb = pv.kb || [];
  const total = pv.error ? 0 : pv.add.length + pv.chg.length + pv.del.length + kb.length;
  const List = ({ k, items, cls, label }) => items.length ? (
    <div className={'okp-grp ' + cls}><div className="okp-gh">{label} <b>{items.length}</b></div>
      <ul>{items.slice(0, 8).map((x, i) => <li key={k + i}>{x}</li>)}{items.length > 8 ? <li className="okp-more">და კიდევ {items.length - 8}</li> : null}</ul></div>
  ) : null;
  return (
    <div className="okp" role="region" aria-label="ატვირთვის გადახედვა">
      <div className="okp-h">
        <span className="okp-ic"><Icon n="sparkle" size={15}/></span>
        <div className="okp-ht"><b>{pv.file}</b><small>ატვირთა {pv.by} · {msFmtD(pv.at)}, {pv.time}{pv.scope ? ' · ' + (pv.tab === 'units' ? okUnitName(pv.scope) : okPName(pv.scope)) : ''}</small></div>
        <span className="okp-found">AI-მ იპოვა {pv.n} ჩანაწერი</span>
      </div>
      {pv.sim ? <p className="okp-sim"><Icon n="flag" size={13}/>პროტოტიპი: XLSX / DOCX / PDF ფაილის შინაარსს რეალურად არ კითხულობს — ნაჩვენებია, როგორ გამოიყურება ამოღებული შედეგი. რეალური წაკითხვისთვის ატვირთე CSV ან JSON.</p> : null}
      {pv.error ? <div className="okp-err" role="alert"><Icon n="ban" size={14}/>{pv.error}</div> : (<>
        <p className="okp-sum">{total ? 'გამოყენებამდე შეამოწმე ცვლილებები:' : 'მიმდინარე მონაცემებთან შედარებით ცვლილება არ არის.'}</p>
        <div className="okp-body">
          <List k="a" items={pv.add} cls="add" label="დაემატება"/>
          <List k="c" items={pv.chg} cls="chg" label="შეიცვლება"/>
          <List k="d" items={pv.del} cls="del" label="წაიშლება"/>
          <List k="k" items={kb.map(t => '„' + (t.length > 110 ? t.slice(0, 108) + '…' : t) + '“')} cls="kb" label="AI ცოდნაში დაემატება (ტექსტი)"/>
          {pv.warn.length ? <div className="okp-grp warn"><div className="okp-gh">გაფრთხილება <b>{pv.warn.length}</b></div><ul>{pv.warn.slice(0, 6).map((x, i) => <li key={'w' + i}>{x}</li>)}</ul></div> : null}
        </div>
      </>)}
      <div className="okp-acts">
        <button className="tb-btn outline sm" onClick={onCancel}>გაუქმება</button>
        <button className="tb-btn primary sm" disabled={!!pv.error || !pv.n} onClick={onApply}><Icon n="check" size={12}/> გამოყენება</button>
      </div>
    </div>
  );
}
function OknBar({ tab, admin, toast }) {
  useVC();
  const [pv, setPv] = useStOk(null);
  const [showVer, setShowVer] = useStOk(false);
  const [del, setDel] = useStOk(null);
  const inp = useRfOk(null);
  const vers = okn.ver[tab] || [];
  const cur = vers.find(v => v.id === okn.cur[tab]) || vers[vers.length - 1];
  const last = vers[0];
  const edited = cur && JSON.stringify(okSnap(tab)) !== JSON.stringify(cur.data);
  const pick = (e) => { const f = e.target.files && e.target.files[0]; e.target.value = ''; if (!f) return; okReadFile(f, tab).then(setPv); };
  const apply = () => { okApply(pv); toast(pv.kbOnly ? pv.file + ' — ' + pv.n + ' ტექსტი დაემატა AI ცოდნაში' : pv.file + ' — გამოყენებულია · ' + pv.n + ' ჩანაწერი · ახალი ვერსია'); setPv(null); };
  const restore = (v) => { const snap = { data: okSnap(tab), cur: okn.cur[tab] }; okRestore(tab, v.id); toast('აღდგა ვერსია: ' + v.file, { undo: () => { okn.cur[tab] = snap.cur; okPut(tab, snap.data); okCommit(); } }); };
  const remove = (v) => {
    const snap = { ver: okn.ver[tab].slice(), cur: okn.cur[tab], data: okSnap(tab) };
    const rest = vers.filter(x => x.id !== v.id);
    okn.ver[tab] = rest;
    if (okn.cur[tab] === v.id) { okn.cur[tab] = rest[0].id; okPut(tab, rest[0].data); }
    okCommit(); setDel(null);
    toast('ვერსია წაიშალა: ' + v.file + (snap.cur === v.id ? ' — აღდგა წინა ვერსია' : ''), { undo: () => { okn.ver[tab] = snap.ver; okn.cur[tab] = snap.cur; okPut(tab, snap.data); okCommit(); } });
  };
  const T = OK_TABS.find(x => x.k === tab);
  return (
    <div className="card okn-bar" data-nodirty="">
      <div className="okn-bar-r">
        <div className="okn-last">
          <span className="okn-last-ic" aria-hidden="true"><Icon n="upload" size={15}/></span>
          <span><b>{last ? last.file : '—'}</b><small>{last ? (last.seed ? 'საწყისი ვერსია · ' + last.n + ' ჩანაწერი' : 'ატვირთა ' + last.by + ' · ' + msFmtD(last.at) + ', ' + last.time + ' · ' + last.n + ' ჩანაწერი') : ''}{edited ? ' · შემდეგ შესწორდა ხელით' : ''}</small></span>
        </div>
        <div className="okn-bar-a">
          <input ref={inp} type="file" accept=".csv,.json,.xlsx,.xls,.docx,.pdf" className="sr-only" tabIndex={-1} aria-hidden="true" onChange={pick}/>
          <button className="tb-btn primary" disabled={!admin} onClick={() => inp.current && inp.current.click()}><Icon n="upload" size={13}/> ატვირთვა</button>
          <button className="tb-btn outline" onClick={() => okDownload(tab)} title={'CSV შაბლონი — ' + T.label}><Icon n="download" size={13}/> CSV შაბლონი</button>
          <button className="tb-btn outline" aria-expanded={showVer} onClick={() => setShowVer(!showVer)}><Icon n="history" size={13}/> ვერსიები <b className="okn-n">{vers.length}</b></button>
        </div>
      </div>
      <p className="okn-hint">CSV, JSON, XLSX, DOCX და PDF იკითხება ბრაუზერში: ცხრილი ხდება ჩანაწერები, ჩვეულებრივი ტექსტი — AI ცოდნა. გამოყენებამდე ნახავ, რა დაემატება, შეიცვლება ან წაიშლება.</p>
      {pv ? <OknPreview pv={pv} onApply={apply} onCancel={() => setPv(null)}/> : null}
      {showVer ? (
        <div className="okv" role="list" aria-label="ვერსიების ისტორია">
          {vers.map(v => {
            const isCur = v.id === (cur || {}).id;
            return (
              <div key={v.id} className={'okv-row' + (isCur ? ' cur' : '')} role="listitem">
                <span className="okv-ic" aria-hidden="true"><Icon n={v.seed ? 'flag' : 'upload'} size={14}/></span>
                <div className="okv-m"><b>{v.file}</b><small>{v.seed ? 'საწყისი' : v.by + ' · ' + msFmtD(v.at) + ', ' + v.time}{' · ' + v.n + ' ჩანაწერი'}{v.sim ? ' · სიმულაცია' : ''}{v.scope ? ' · ' + (tab === 'units' ? okUnitName(v.scope) : okPName(v.scope)) : ''}</small></div>
                {isCur ? <span className="okv-cur">მიმდინარე{edited ? ' · შესწორებული' : ''}</span> : null}
                <div className="okv-a">
                  {del === v.id ? (<>
                    <button className="tb-btn outline sm grp-danger" onClick={() => remove(v)}>წაშლა</button>
                    <button className="tb-btn outline sm" onClick={() => setDel(null)}>არა</button>
                  </>) : (<>
                    {!isCur || edited ? <button className="tb-btn outline sm" disabled={!admin} onClick={() => restore(v)}><Icon n="revert" size={12}/> აღდგენა</button> : null}
                    {vers.length > 1 ? <button className="tb-btn icon" disabled={!admin} onClick={() => setDel(v.id)} aria-label={'ვერსიის წაშლა: ' + v.file} data-tip="წაშლა"><Icon n="trash" size={14}/></button> : null}
                  </>)}
                </div>
              </div>
            );
          })}
        </div>
      ) : null}
    </div>
  );
}

// per-unit / per-person document upload (inline in the row)
function OkDocUpload({ tab, scope, admin, toast, label }) {
  const [pv, setPv] = useStOk(null);
  const inp = useRfOk(null);
  const pick = (e) => { const f = e.target.files && e.target.files[0]; e.target.value = ''; if (!f) return; okReadFile(f, tab, scope).then(setPv); };
  return (<>
    <input ref={inp} type="file" accept=".txt,.csv,.json,.docx,.xlsx,.xls,.pdf" className="sr-only" tabIndex={-1} aria-hidden="true" onChange={pick}/>
    <button className="tb-btn icon" disabled={!admin} onClick={() => inp.current && inp.current.click()} aria-label={label} data-tip={label}><Icon n="upload" size={14}/></button>
    {pv ? <div className="ok-docpv"><OknPreview pv={pv} onCancel={() => setPv(null)} onApply={() => { okApply(pv); toast(pv.file + ' — გამოყენებულია'); setPv(null); }}/></div> : null}
  </>);
}

// ---------------------------------------------------------------- tab: unit functions
function OkDutyList({ items, admin, onSave, label }) {
  const [edit, setEdit] = useStOk(null); // { i, text } ; i = -1 → new
  const save = () => { const t = edit.text.trim(); if (t.length < 3) return; const l = items.slice(); if (edit.i < 0) l.push(t); else l[edit.i] = t; onSave(l, edit.i < 0 ? 'add' : 'edit'); setEdit(null); };
  return (
    <div className="okd">
      <ol className="okd-l">
        {items.map((d, i) => edit && edit.i === i ? (
          <li key={i} className="okd-e">
            <input className="inp" autoFocus value={edit.text} aria-label={label + ' — რედაქტირება'} onChange={e => setEdit({ i, text: e.target.value })} onKeyDown={e => { if (e.key === 'Enter') save(); if (e.key === 'Escape') { e.stopPropagation(); setEdit(null); } }}/>
            <button className="tb-btn primary sm" disabled={edit.text.trim().length < 3} onClick={save}><Icon n="check" size={12}/> შენახვა</button>
            <button className="tb-btn outline sm" onClick={() => setEdit(null)}>გაუქმება</button>
          </li>
        ) : (
          <li key={i}><span className="okd-n">{i + 1}</span><span className="okd-t">{d}</span>
            {admin ? <span className="okd-a">
              <button className="tb-btn icon" onClick={() => setEdit({ i, text: d })} aria-label={'რედაქტირება: ' + d} data-tip="რედაქტირება"><Icon n="pencil" size={13}/></button>
              <button className="tb-btn icon" onClick={() => onSave(items.filter((_, j) => j !== i), 'del')} aria-label={'წაშლა: ' + d} data-tip="წაშლა"><Icon n="trash" size={13}/></button>
            </span> : null}
          </li>
        ))}
        {!items.length && !edit ? <li className="okd-none">ჯერ არ არის შევსებული</li> : null}
        {edit && edit.i < 0 ? (
          <li className="okd-e">
            <input className="inp" autoFocus value={edit.text} placeholder="მაგ. სტუდენტური ღონისძიებების კალენდარი" aria-label={label + ' — ახალი'} onChange={e => setEdit({ i: -1, text: e.target.value })} onKeyDown={e => { if (e.key === 'Enter') save(); if (e.key === 'Escape') { e.stopPropagation(); setEdit(null); } }}/>
            <button className="tb-btn primary sm" disabled={edit.text.trim().length < 3} onClick={save}><Icon n="check" size={12}/> დამატება</button>
            <button className="tb-btn outline sm" onClick={() => setEdit(null)}>გაუქმება</button>
          </li>
        ) : null}
      </ol>
      {admin && !edit ? <button className="ok-add" onClick={() => setEdit({ i: -1, text: '' })}><Icon n="plus" size={12}/> {label}</button> : null}
    </div>
  );
}
function OkUnitsTab({ admin, toast }) {
  useVC();
  const [q, setQ] = useStOk('');
  const ql = q.trim().toLowerCase();
  const rows = okTreeOrder().filter(({ n }) => !ql || (n.name + ' ' + okUnitDuties(n.id).join(' ')).toLowerCase().includes(ql));
  const save = (id) => (l, how) => { okn.units = Object.assign({}, okn.units, { [id]: l }); okCommit(); toast(okUnitName(id) + ' — ' + (how === 'add' ? 'ფუნქცია დაემატა' : how === 'del' ? 'ფუნქცია წაიშალა' : 'ფუნქცია შესწორდა')); };
  return (
    <div className="card okt">
      <SecHead title="ერთეულების ფუნქციები" sub={okCount('units', okn.units) + ' ფუნქცია · ' + ostNodes.length + ' ერთეული'}/>
      <div className="grp-info"><Icon n="list" size={15}/><span>თითოეული სტრუქტურული ერთეულის ფუნქციები დებულებიდან. თიქეთის AI ამით ხვდება, რომელ ერთეულს ეკუთვნის მოთხოვნა, და შემსრულებლის შეთავაზებისას ციტირებს ფუნქციას — მაგ. „ხარისხის სამსახური · ფუნქცია 2“. ატვირთე ერთი ფაილი ყველა ერთეულისთვის (ზემოთ) ან დოკუმენტი კონკრეტული ერთეულისთვის (<Icon n="upload" size={12}/> სტრიქონში).</span></div>
      <div className="grp-tools"><div className="search-inp"><span className="si"><Icon n="search" size={14}/></span><input value={q} type="search" aria-label="ფუნქციებში ძებნა" onChange={e => setQ(e.target.value)} placeholder="ძებნა ერთეულით ან ფუნქციით…"/></div></div>
      <div className="oku">
        {rows.map(({ n, d }) => (
          <div key={n.id} className={'oku-row d' + d}>
            <div className="oku-h" style={{ paddingLeft: 20 + d * 22 }}>
              <span className="oku-nm"><b>{n.name}</b><small><span className={'ost-kind k' + d}>{ostKindLabel(n)}</span>{n.head ? ' · ' + okPName(n.head) : ''}</small></span>
              <OkDocUpload tab="units" scope={n.id} admin={admin} toast={toast} label={'დებულების ატვირთვა — ' + n.name}/>
            </div>
            <div className="oku-b" style={{ paddingLeft: 20 + d * 22 }}><OkDutyList items={okUnitDuties(n.id)} admin={admin} onSave={save(n.id)} label="ფუნქცია"/></div>
          </div>
        ))}
        {!rows.length ? <div className="shp-empty" style={{ padding: 24 }}>შედეგი ვერ მოიძებნა</div> : null}
      </div>
    </div>
  );
}

// ---------------------------------------------------------------- tab: employee duties
function OkPeopleTab({ admin, toast }) {
  useVC();
  const [q, setQ] = useStOk('');
  const [form, setForm] = useStOk(null);
  const ql = q.trim().toLowerCase();
  const order = okTreeOrder().map(x => x.n.id);
  const people = ostPeople().map(p => Object.assign({ p }, okPerson(p.id)))
    .sort((a, b) => (order.indexOf(a.unit) - order.indexOf(b.unit)) || ((ostById(a.unit) || {}).head === a.uid ? -1 : (ostById(b.unit) || {}).head === b.uid ? 1 : a.p.name.localeCompare(b.p.name, 'ka')))
    .filter(x => !ql || (x.p.name + ' ' + x.title + ' ' + okUnitName(x.unit) + ' ' + x.duties.join(' ')).toLowerCase().includes(ql));
  const saveDuties = (uid) => (l, how) => { okn.people = Object.assign({}, okn.people, { [uid]: Object.assign({}, okn.people[uid] || {}, { duties: l }) }); okCommit(); toast(okPName(uid) + ' — ' + (how === 'add' ? 'მოვალეობა დაემატა' : how === 'del' ? 'მოვალეობა წაიშალა' : 'მოვალეობა შესწორდა')); };
  const saveForm = () => { const t = form.title.trim(); okn.people = Object.assign({}, okn.people, { [form.uid]: Object.assign({}, okn.people[form.uid] || {}, { title: t, unit: form.unit || undefined }) }); okCommit(); toast(okPName(form.uid) + ' — თანამდებობა და ერთეული შენახულია'); setForm(null); };
  return (
    <div className="card okt">
      <SecHead title="თანამშრომლების მოვალეობები" sub={people.length + ' თანამშრომელი · ' + okCount('people', okn.people) + ' მოვალეობა'}/>
      <div className="grp-info"><Icon n="idcard" size={15}/><span>თანამდებობა და მოვალეობები სამუშაო აღწერილობიდან, თავისი ერთეულით. თიქეთის AI შემსრულებელს ამით სთავაზობს და მიზეზად ციტირებს მოვალეობას. ატვირთე ერთი ფაილი ყველასთვის (ზემოთ) ან სამუშაო აღწერილობა კონკრეტული ადამიანისთვის.</span></div>
      <div className="grp-tools"><div className="search-inp"><span className="si"><Icon n="search" size={14}/></span><input value={q} type="search" aria-label="თანამშრომლებში ძებნა" onChange={e => setQ(e.target.value)} placeholder="ძებნა სახელით, ერთეულით ან მოვალეობით…"/></div></div>
      <div className="okpl">
        {people.map(x => (
          <div key={x.uid} className="okpl-row">
            <div className="okpl-h">
              <Avatar user={x.uid}/>
              <span className="okpl-nm"><b>{x.p.name}</b><small>{x.title || '—'} · {okUnitName(x.unit)}{x.unit && (ostById(x.unit) || {}).head === x.uid ? ' · ხელმძღვანელი' : ''}</small></span>
              <span className="okpl-a">
                <button className="tb-btn icon" disabled={!admin} onClick={() => setForm({ uid: x.uid, title: x.title, unit: x.unit || '' })} aria-label={'თანამდებობა და ერთეული: ' + x.p.name} data-tip="თანამდებობა, ერთეული"><Icon n="pencil" size={14}/></button>
                <OkDocUpload tab="people" scope={x.uid} admin={admin} toast={toast} label={'სამუშაო აღწერილობის ატვირთვა — ' + x.p.name}/>
              </span>
            </div>
            {form && form.uid === x.uid ? (
              <div className="ost-form okpl-form" role="group" aria-label="თანამდებობა და ერთეული">
                <div className="ost-f"><label htmlFor="okpl-t">თანამდებობა</label><input id="okpl-t" className="inp" autoFocus value={form.title} onChange={e => setForm(Object.assign({}, form, { title: e.target.value }))}/></div>
                <div className="ost-f"><label htmlFor="okpl-u">ერთეული</label>
                  <USelect id="okpl-u" value={form.unit} onChange={e => setForm(Object.assign({}, form, { unit: e.target.value }))}>
                    {okTreeOrder().map(({ n, d }) => <option key={n.id} value={n.id}>{'— '.repeat(d) + n.name}</option>)}
                  </USelect></div>
                <div className="ost-facts"><span className="ost-hint">AI ამ ერთეულის ფუნქციებსაც გაითვალისწინებს</span>
                  <button className="tb-btn outline sm" onClick={() => setForm(null)}>გაუქმება</button>
                  <button className="tb-btn primary sm" disabled={form.title.trim().length < 2} onClick={saveForm}><Icon n="check" size={12}/> შენახვა</button></div>
              </div>
            ) : null}
            <div className="okpl-b"><OkDutyList items={x.duties} admin={admin} onSave={saveDuties(x.uid)} label="მოვალეობა"/></div>
          </div>
        ))}
        {!people.length ? <div className="shp-empty" style={{ padding: 24 }}>შედეგი ვერ მოიძებნა</div> : null}
      </div>
    </div>
  );
}

// ---------------------------------------------------------------- tab: strategy + action plan
const OK_QS = (() => { const o = []; for (let y = 2024; y <= 2030; y++) for (let q = 1; q <= 4; q++) o.push(y + '-Q' + q); return o; })();
function OkStrategyTab({ admin, toast, focus, onNav }) {
  useVC();
  const [gf, setGf] = useStOk('all');
  const [open, setOpen] = useStOk(() => new Set(focus ? [focus] : []));
  const [form, setForm] = useStOk(null); // { code, oc, isNew, name, unit, co, due, kpi, status }
  const fref = useRfOk(null);
  useEfOk(() => { if (!focus) return; const t = setTimeout(() => { const el = document.getElementById('oka-' + focus.replace(/\./g, '-')); if (el) { el.scrollIntoView({ block: 'center' }); el.classList.add('flash'); setTimeout(() => el.classList.remove('flash'), 1800); } }, 120); return () => clearTimeout(t); }, [focus]);
  const goals = okn.strat.goals || [];
  const shown = gf === 'all' ? goals : goals.filter(g => g.code === gf);
  const flip = (c) => setOpen(o => { const s = new Set(o); s.has(c) ? s.delete(c) : s.add(c); return s; });
  const all = okActions(), linked = all.reduce((n, x) => n + okTicketsOf(x.a.code).length, 0);
  const startEdit = (o, a) => setForm(a ? { code: a.code, oc: o.code, name: a.name, unit: a.unit || '', co: (a.co || []).slice(), due: a.due || '', kpi: a.kpi || '', status: a.status || 'planned' }
    : { isNew: true, oc: o.code, code: o.code + '.' + (o.actions.length + 1), name: '', unit: '', co: [], due: '2026-Q2', kpi: '', status: 'planned' });
  const fErr = form ? (form.name.trim().length < 3 ? 'შეიყვანე ღონისძიება' : !form.unit ? 'აირჩიე პასუხისმგებელი ერთეული' : (form.isNew && okAction(form.code.trim())) ? 'ეს კოდი უკვე არსებობს' : '') : '';
  const saveForm = () => {
    if (fErr) return;
    const s = okClone(okn.strat);
    s.goals.forEach(g => g.objectives.forEach(o => {
      if (o.code !== form.oc) return;
      const a = { code: form.code.trim(), name: form.name.trim(), unit: form.unit, co: form.co.filter(c => c !== form.unit), due: form.due, kpi: form.kpi.trim(), status: form.status };
      if (form.isNew) o.actions.push(a); else o.actions = o.actions.map(x => x.code === form.code ? a : x);
    }));
    okn.strat = s; okCommit();
    toast(form.code + ' — ' + (form.isNew ? 'ღონისძიება დაემატა' : 'ღონისძიება შენახულია'));
    setOpen(o => new Set([...o, form.code])); setForm(null);
  };
  const renderForm = () => (
    <div className="ost-form oka-form" role="group" aria-label={form.isNew ? 'ახალი ღონისძიება' : 'ღონისძიების რედაქტირება'} ref={fref}>
      {form.isNew ? <div className="ost-f oka-f-code"><label htmlFor="oka-code">კოდი</label><input id="oka-code" className="inp mono" value={form.code} onChange={e => setForm(Object.assign({}, form, { code: e.target.value }))}/></div> : null}
      <div className="ost-f oka-f-name"><label htmlFor="oka-name">ღონისძიება</label><input id="oka-name" className="inp" autoFocus value={form.name} onChange={e => setForm(Object.assign({}, form, { name: e.target.value }))} onKeyDown={e => { if (e.key === 'Escape') { e.stopPropagation(); setForm(null); } }}/></div>
      <div className="ost-f"><label htmlFor="oka-unit">პასუხისმგებელი ერთეული</label>
        <USelect id="oka-unit" value={form.unit} onChange={e => setForm(Object.assign({}, form, { unit: e.target.value }))}>
          <option value="">აირჩიე…</option>
          {okTreeOrder().map(({ n, d }) => <option key={n.id} value={n.id}>{'— '.repeat(d) + n.name}</option>)}
        </USelect></div>
      <div className="ost-f"><label htmlFor="oka-due">ვადა (კვარტალი)</label>
        <USelect id="oka-due" value={form.due} onChange={e => setForm(Object.assign({}, form, { due: e.target.value }))}>
          {OK_QS.map(q => <option key={q} value={q}>{okDueLabel(q)}</option>)}
        </USelect></div>
      <div className="ost-f"><label htmlFor="oka-st">სტატუსი</label>
        <USelect id="oka-st" value={form.status} onChange={e => setForm(Object.assign({}, form, { status: e.target.value }))}>
          {Object.keys(OK_ST).map(k => <option key={k} value={k}>{OK_ST[k].l}</option>)}
        </USelect></div>
      <div className="ost-f oka-f-name"><label htmlFor="oka-kpi">KPI / ინდიკატორი</label><input id="oka-kpi" className="inp" value={form.kpi} onChange={e => setForm(Object.assign({}, form, { kpi: e.target.value }))}/></div>
      <div className="ost-f oka-f-name"><span className="oka-lbl" id="oka-co-l">თანაშემსრულებლები</span>
        <div className="grp-chips" role="group" aria-labelledby="oka-co-l">
          {ostNodes.filter(n => n.id !== form.unit).map(n => { const on = form.co.includes(n.id); return <button key={n.id} type="button" className={'grp-chip' + (on ? ' on' : '')} aria-pressed={on} onClick={() => setForm(Object.assign({}, form, { co: on ? form.co.filter(c => c !== n.id) : [...form.co, n.id] }))}>{n.name}</button>; })}
        </div></div>
      <div className="ost-facts">{fErr ? <span className="ost-err">{fErr}</span> : <span className="ost-hint">თიქეთის AI ვადას ამ კვარტალის ფარგლებში შესთავაზებს</span>}
        <button className="tb-btn outline sm" onClick={() => setForm(null)}>გაუქმება</button>
        <button className="tb-btn primary sm" disabled={!!fErr} onClick={saveForm}><Icon n="check" size={12}/> {form.isNew ? 'დამატება' : 'შენახვა'}</button></div>
    </div>
  );
  return (
    <div className="card okt">
      <SecHead title="სტრატეგია და სამოქმედო გეგმა" sub={'სტრატეგიული პერიოდი ' + okn.strat.period + ' · ' + goals.length + ' მიზანი · ' + all.length + ' ღონისძიება · ' + linked + ' დაკავშირებული თიქეთი'}/>
      <div className="grp-info"><Icon n="target" size={15}/><span><b>მიზანი → ამოცანა → ღონისძიება.</b> თითოეულ ღონისძიებას აქვს პასუხისმგებელი ერთეული, თანაშემსრულებლები, ვადა (კვარტალი), KPI და სტატუსი. თიქეთის AI ახალ თიქეთს უკავშირებს შესაბამის ღონისძიებას და ვადას მის ფარგლებში სთავაზობს. <OkSample/> ნაჩვენები სტრატეგია საჩვენებელია და არ არის უნივერსიტეტის რეალური დოკუმენტი.</span></div>
      <div className="grp-tools">
        <div className="kb-flt" role="group" aria-label="მიზნის ფილტრი">
          <button className={'f-btn' + (gf === 'all' ? ' has-value' : '')} aria-pressed={gf === 'all'} onClick={() => setGf('all')}>ყველა მიზანი<span className="dt-n">{all.length}</span></button>
          {goals.map(g => <button key={g.code} className={'f-btn' + (gf === g.code ? ' has-value' : '')} aria-pressed={gf === g.code} onClick={() => setGf(g.code)} title={g.name}>მიზანი {g.code}<span className="dt-n">{g.objectives.reduce((n, o) => n + o.actions.length, 0)}</span></button>)}
        </div>
      </div>
      <div className="oks">
        {shown.map(g => (
          <section key={g.code} className="oks-g" aria-label={'მიზანი ' + g.code}>
            <h4 className="oks-gh"><span className="oks-gc">მიზანი {g.code}</span>{g.name}</h4>
            {g.objectives.map(o => (
              <div key={o.code} className="oks-o">
                <div className="oks-oh"><span className="mono">{o.code}</span><b>{o.name}</b>
                  {admin ? <button className="ok-add" onClick={() => startEdit(o, null)}><Icon n="plus" size={12}/> ღონისძიება</button> : null}</div>
                <div className="oka-hd" aria-hidden="true"><span>ღონისძიება</span><span>პასუხისმგებელი</span><span>ვადა</span><span>KPI</span><span>სტატუსი</span><span>თიქეთები</span><span/></div>
                {o.actions.map(a => {
                  const tk = okTicketsOf(a.code), dn = tk.filter(t => t.status === 'approved').length, isOpen = open.has(a.code);
                  if (form && !form.isNew && form.code === a.code) return <div key={a.code}>{renderForm()}</div>;
                  return (
                    <div key={a.code} className={'oka' + (isOpen ? ' open' : '')} id={'oka-' + a.code.replace(/\./g, '-')}>
                      <div className="oka-row">
                        <span className="oka-name"><span className="mono oka-code">{a.code}</span><span>{a.name}</span></span>
                        <span className="oka-unit"><b>{okUnitName(a.unit)}</b>{(a.co || []).length ? <small>+ {a.co.map(okUnitName).join(', ')}</small> : null}</span>
                        <span className="oka-due mono">{okDueLabel(a.due)}</span>
                        <span className="oka-kpi">{a.kpi || '—'}</span>
                        <span><OkStatus s={a.status}/></span>
                        <button type="button" className="oka-tk" aria-expanded={isOpen} onClick={() => flip(a.code)} title="დაკავშირებული თიქეთები">
                          <b>{tk.length}</b><small>{tk.length ? dn + '/' + tk.length + ' დასრ.' : 'არ არის'}</small>
                          {tk.length ? <span className="oka-bar" aria-hidden="true"><i style={{ width: Math.round(dn / tk.length * 100) + '%' }}/></span> : null}
                          <Icon n={isOpen ? 'chevUp' : 'chevDown'} size={13}/>
                        </button>
                        <span className="oka-a">{admin ? <button className="tb-btn icon" onClick={() => startEdit(o, a)} aria-label={'რედაქტირება: ' + a.code} data-tip="რედაქტირება"><Icon n="pencil" size={14}/></button> : null}</span>
                      </div>
                      {isOpen ? (
                        <div className="oka-tl">
                          {tk.length ? tk.map(t => (
                            <button key={t.uid} className="oka-t" onClick={() => onNav({ view: 'task', taskId: t.uid })}>
                              <span className="mono">{t.uid}</span><span className="oka-tt">{t.aiSource ? <span className="ai-mark"><Icon n="sparkle" size={10}/><b>AI</b></span> : null}{t.title}</span>
                              <span className="oka-tw"><Avatar user={t.owner}/>{okPName(t.owner)}</span><StatusPill status={t.status}/>
                            </button>
                          )) : <p className="oka-none">ამ ღონისძიებას თიქეთი ჯერ არ აქვს. თიქეთის AI აქ დააკავშირებს ახალ თიქეთებს, ან მიაბი ხელით — თიქეთის „სტრატეგია“ ველიდან.</p>}
                        </div>
                      ) : null}
                    </div>
                  );
                })}
                {form && form.isNew && form.oc === o.code ? renderForm() : null}
              </div>
            ))}
          </section>
        ))}
      </div>
    </div>
  );
}

// ---------------------------------------------------------------- Settings › Organization knowledge
function OrgKnowPanel({ role, onToast, tab: tab0, focus }) {
  useVC();
  const admin = !role || role === 'Administrator';
  const [tab, setTab] = useStOk(OK_TABS.some(x => x.k === tab0) ? tab0 : 'structure');
  const toast = (m, o) => onToast && onToast(m, o);
  const onNav = (r) => window.UTMS_NAV && window.UTMS_NAV(r);
  const n = { structure: ostNodes.length, units: okCount('units', okn.units), people: okCount('people', okn.people), strategy: okActions().length };
  return (
    <div className="okn" data-nodirty="">
      <div className="card okn-head">
        <SecHead title="ორგანიზაციის ცოდნა" sub="სტრუქტურა · ფუნქციები · მოვალეობები · სტრატეგია"/>
        <div className="okn-flow">
          <span className="kb-core"><Icon n="org" size={15}/>ორგანიზაციის ცოდნა</span>
          <span className="kb-eq" aria-hidden="true"><Icon n="arrow" size={14}/></span>
          <span className="kb-ai"><Icon n="sparkle" size={14}/>თიქეთის AI<small>შემსრულებელი და მიზეზი · გადამისამართება · ფორმულირება · ვადა · მითითებები · სტრატეგიული კავშირი</small></span>
        </div>
        {!admin && <div className="grp-lock" role="note"><Icon n="ban" size={15}/><span><b>მხოლოდ ნახვა.</b> ცოდნას ტვირთავს და არედაქტირებს ადმინისტრატორი. მიმდინარე როლი — {permsOf(role).label}.</span></div>}
        <div className="okn-tabs" role="tablist" aria-label="ცოდნის ტიპი">
          {OK_TABS.map(x => (
            <button key={x.k} role="tab" aria-selected={tab === x.k} className={tab === x.k ? 'on' : ''} onClick={() => setTab(x.k)}>
              <Icon n={x.icon} size={14}/><span>{x.label}</span><b>{n[x.k]}</b>
            </button>
          ))}
        </div>
      </div>
      <OknBar key={tab} tab={tab} admin={admin} toast={toast}/>
      {tab === 'structure' && <OrgPanel role={role} onToast={onToast}/>}
      {tab === 'units' && <OkUnitsTab admin={admin} toast={toast}/>}
      {tab === 'people' && <OkPeopleTab admin={admin} toast={toast}/>}
      {tab === 'strategy' && <OkStrategyTab admin={admin} toast={toast} focus={focus} onNav={onNav}/>}
    </div>
  );
}

// ---------------------------------------------------------------- ticket AI: suggestion block on AI drafts
function OkSuggestBlock({ t, role, onChange, onToast }) {
  useVC();
  const [mode, setMode] = useStOk(null); // 'owner' | 'words' | 'due' | 'link'
  const [val, setVal] = useStOk(null);
  if (!t || !t.aiSource || t.deleted) return null;
  const may = canEditTask(role || 'Administrator', UTMS_ME, t);
  const s = okSuggest(t);
  const dec = t.okDec || (t.okDec = {});
  const link = okLinkOf(t), lx = okAction(link);
  const done = () => { onChange && onChange(); vcEmit(); };
  const toast = (m) => onToast && onToast(m);
  const mark = (k, v) => { t.okDec = Object.assign({}, t.okDec, { [k]: v }); if (t.aiSource) t.aiSource.edited = true; };
  const ownerC = s.misrouted ? s.top : (s.cur || s.top);
  const words = okWording(t, s);
  const by = s.by;
  const choose = (k, v0) => { setMode(k); setVal(v0); };
  const acceptOwner = () => { if (ownerC && ownerC.uid !== t.owner) { okRoute(t, ownerC.uid, by); toast(t.uid + ' — გადამისამართდა: ' + okPName(ownerC.uid)); } mark('owner', 'ok'); done(); };
  const saveOwner = () => { if (!val || val === t.owner) { setMode(null); return; } const learn = !ownerC || val !== ownerC.uid ? (ownerC ? ownerC.uid : true) : false; okRoute(t, val, by, learn); mark('owner', 'changed'); setMode(null); toast(t.uid + ' — შემსრულებელი: ' + okPName(val) + (learn ? ' (AI ცოდნას დაემატა)' : '')); done(); };
  const acceptWords = () => { t.title = words.title; t.desc = words.desc; try { logAdd(t, UTMS_ME, 'სათაური და აღწერა ორგანიზაციის ტერმინებით (AI შეთავაზება)'); } catch (e) {} mark('words', 'ok'); done(); toast('ფორმულირება მიღებულია'); };
  const saveWords = () => { const ti = (val.title || '').trim(); if (!ti) return; t.title = ti; t.desc = val.desc; mark('words', 'changed'); okLearn(t, 'ფორმულირება შეიცვალა — „' + ti + '“.'); setMode(null); done(); toast('ფორმულირება შენახულია (AI ცოდნას დაემატა)'); };
  const acceptDue = () => { if (s.due && s.due.propose !== t.end) { const old = t.end; t.end = s.due.propose; if (!t.start || t.start > t.end) t.start = msToday() < t.end ? msToday() : t.end; try { logAdd(t, UTMS_ME, 'ვადა ' + (old ? msFmtD(old) : '—') + ' → ' + msFmtD(t.end) + ' (სამოქმედო გეგმის ფარგლებში)'); } catch (e) {} } mark('due', 'ok'); done(); toast('ვადა მიღებულია — ' + msFmtD(t.end)); };
  const saveDue = () => { if (!val) return; t.end = val; if (!t.start || t.start > t.end) t.start = msToday() < t.end ? msToday() : t.end; mark('due', 'changed'); okLearn(t, 'ვადა — ' + msFmtD(val) + (s.due ? ' (AI სთავაზობდა ' + msFmtD(s.due.propose) + ')' : '') + '.'); setMode(null); done(); toast('ვადა შენახულია (AI ცოდნას დაემატა)'); };
  const acceptLink = () => { okSetLink(t, link || (s.best && s.best.a.code), UTMS_ME); mark('link', 'ok'); done(); toast('სტრატეგიული კავშირი შენახულია თიქეთზე'); };
  const saveLink = () => { const before = link; okSetLink(t, val || null, UTMS_ME); mark('link', 'changed'); if ((val || null) !== (before || null)) okLearn(t, 'სტრატეგიული კავშირი — ' + (val ? okPath(okAction(val)) : 'არ არის') + (before ? ' (AI სთავაზობდა ' + before + ')' : '') + '.'); setMode(null); done(); toast('სტრატეგიული კავშირი შეიცვალა'); };
  const route = (uid) => { okRoute(t, uid, by, s.top && uid !== s.top.uid ? s.top.uid : false); mark('owner', 'routed'); done(); toast(t.uid + ' გადამისამართდა: ' + okPName(uid) + ' — შეტყობინება გაეგზავნა'); };
  const Dec = ({ k }) => dec[k] ? <span className={'oks-dec ' + dec[k]}><Icon n="check" size={11}/>{dec[k] === 'changed' ? 'შეცვლილია' : dec[k] === 'routed' ? 'გადამისამართდა' : 'მიღებულია'}</span> : null;
  const Acts = ({ k, onOk, onEdit, okLabel }) => (!may || mode === k) ? null : (
    <span className="oks-acts">
      {!dec[k] ? <button className="tb-btn outline sm" onClick={onOk}><Icon n="check" size={12}/> {okLabel || 'მიღება'}</button> : null}
      <button className="tb-btn sm" onClick={onEdit}><Icon n="pencil" size={12}/> შეცვლა</button>
    </span>
  );
  const nothing = !s.best && !s.cands.length;
  const dueTxt = !s.due ? null : s.due.kind === 'ok' ? 'ვადა ' + msFmtD(t.end) + ' ჯდება ღონისძიების ვადაში (' + okDueLabel(s.best.a.due) + ', ბოლო დღე ' + msFmtD(s.due.limit) + ').'
    : s.due.kind === 'late' ? 'მოთხოვნილი ვადა ' + msFmtD(t.end) + ' გვიანაა ღონისძიების ვადაზე (' + okDueLabel(s.best.a.due) + ', ბოლო დღე ' + msFmtD(s.due.limit) + '). გთავაზობ ' + msFmtD(s.due.propose) + '.'
    : s.due.kind === 'past' ? 'ღონისძიების ვადა (' + okDueLabel(s.best.a.due) + ') უკვე გავიდა — გადაამოწმე სამოქმედო გეგმა.'
    : 'ვადა არ არის მითითებული. გთავაზობ ' + msFmtD(s.due.propose) + ' — ღონისძიების ვადის (' + okDueLabel(s.best.a.due) + ') ფარგლებში.';
  return (
    <section className="oks-blk" aria-label="AI შეთავაზება ორგანიზაციის ცოდნით">
      <div className="oks-bh">
        <span className="oks-bic"><Icon n="sparkle" size={15}/></span>
        <div><b>AI შეთავაზება</b><small>ორგანიზაციის ცოდნით: ფუნქციები, მოვალეობები, სტრატეგია{s.kb.length ? ', AI ცოდნა' : ''} · ყოველი სტრიქონი იღებ ან ცვლი</small></div>
        <button className="oks-src" onClick={() => window.UTMS_NAV({ view: 'settings', sec: 'org', tab: 'units' })}><Icon n="book" size={12}/> ცოდნის წყარო</button>
      </div>
      {!may ? <p className="oks-ro"><Icon n="ban" size={13}/>შეთავაზების მიღება ან შეცვლა შეუძლია ამ დრაფტის რედაქტორს.</p> : null}
      {nothing ? <p className="oks-none">ამ დრაფტისთვის ორგანიზაციის ცოდნაში შესაბამისი ფუნქცია ან ღონისძიება ვერ მოიძებნა. შეავსე პარამეტრები › ორგ. ცოდნა.</p> : (
      <dl className="oks-l">
        <div className={'oks-r' + (s.misrouted ? ' warn' : '')}>
          <dt><Icon n="user" size={13}/>შემსრულებელი</dt>
          <dd>
            {mode === 'owner' ? (
              <span className="oks-edit">
                <USelect value={val || ''} onChange={e => setVal(e.target.value)} aria-label="შემსრულებლის არჩევა">
                  {[t.owner, ...s.allowed.map(c => c.uid), ...aiReach(by)].filter((x, i, a) => x && a.indexOf(x) === i).map(uid => <option key={uid} value={uid}>{okPName(uid)}</option>)}
                </USelect>
                <button className="tb-btn primary sm" onClick={saveOwner}><Icon n="check" size={12}/> შენახვა</button>
                <button className="tb-btn outline sm" onClick={() => setMode(null)}>გაუქმება</button>
              </span>
            ) : ownerC ? (<>
              <span className="oks-v"><Avatar user={ownerC.uid}/><b>{okPName(ownerC.uid)}</b><small>{okUnitName(ownerC.unit)}</small><Dec k="owner"/></span>
              <span className="oks-why"><Icon n="info" size={12}/>რატომ: {okEvText(ownerC.ev, true)}</span>
            </>) : <span className="oks-v muted">შესაბამისი ადამიანი ვერ მოიძებნა — დარჩა {okPName(t.owner)}</span>}
          </dd>
          <Acts k="owner" onOk={acceptOwner} okLabel={ownerC && ownerC.uid !== t.owner ? 'მიღება და გადამისამართება' : 'მიღება'} onEdit={() => choose('owner', t.owner)}/>
        </div>
        <div className={'oks-r' + (s.misrouted ? ' warn' : '')}>
          <dt><Icon n="route" size={13}/>გადამისამართება</dt>
          <dd>
            <span className="oks-rt">{s.misrouted ? <><b className="oks-wtx">მოთხოვნა სავარაუდოდ არასწორ ადრესატთან მოხვდა.</b> ამჟამინდელი შემსრულებლის ({okPName(t.owner)}) მოვალეობებში ეს {s.cur ? 'სუსტად ჩანს' : 'არ ჩანს'}.</> : <>ამჟამინდელი შემსრულებელი — <b>{okPName(t.owner)}</b>. სხვა შესაფერისი ვარიანტები:</>}</span>
            <span className="oks-alts">
              {s.alts.map(c => (
                <span key={c.uid} className="oks-alt">
                  <Avatar user={c.uid}/><span className="oks-alt-t"><b>{okPName(c.uid)}</b><small>{okEvText(c.ev, true)}</small></span>
                  {may ? <button className="tb-btn outline sm" onClick={() => route(c.uid)}><Icon n="route" size={12}/> გადამისამართება</button> : null}
                </span>
              ))}
              {!s.alts.length ? <small className="oks-muted">ალტერნატივა ვერ მოიძებნა.</small> : null}
            </span>
            {s.hidden ? <small className="oks-muted">კიდევ {s.hidden} ადამიანი არ ჩანს: შემქმნელს ({okPName(by)}) მათთვის AI თიქეთის უფლება არ აქვს.</small> : null}
          </dd>
        </div>
        <div className="oks-r">
          <dt><Icon n="pencil" size={13}/>ფორმულირება</dt>
          <dd>
            {mode === 'words' ? (
              <span className="oks-edit col">
                <input className="inp" aria-label="სათაური" value={val.title} onChange={e => setVal(Object.assign({}, val, { title: e.target.value }))}/>
                <textarea className="inp" rows={4} aria-label="აღწერა" value={val.desc} onChange={e => setVal(Object.assign({}, val, { desc: e.target.value }))}/>
                <span className="oks-edit"><button className="tb-btn primary sm" onClick={saveWords}><Icon n="check" size={12}/> შენახვა</button><button className="tb-btn outline sm" onClick={() => setMode(null)}>გაუქმება</button></span>
              </span>
            ) : dec.words ? <span className="oks-v"><b>{t.title}</b><Dec k="words"/></span> : (<>
              <span className="oks-v"><b>{words.title}</b></span>
              <span className="oks-pre">{words.desc}</span>
            </>)}
          </dd>
          <Acts k="words" onOk={acceptWords} onEdit={() => choose('words', dec.words ? { title: t.title, desc: t.desc || '' } : words)}/>
        </div>
        {s.due ? (
          <div className={'oks-r' + (s.due.kind === 'late' || s.due.kind === 'past' ? ' warn' : '')}>
            <dt><Icon n="cal" size={13}/>ვადა</dt>
            <dd>
              {mode === 'due' ? (
                <span className="oks-edit"><input type="date" className="inp" aria-label="ვადა" value={val || ''} min={msToday()} onChange={e => setVal(e.target.value)}/>
                  <button className="tb-btn primary sm" disabled={!val} onClick={saveDue}><Icon n="check" size={12}/> შენახვა</button><button className="tb-btn outline sm" onClick={() => setMode(null)}>გაუქმება</button></span>
              ) : (<>
                <span className="oks-v"><b className="mono">{msFmtD(dec.due ? t.end : s.due.propose)}</b><Dec k="due"/></span>
                <span className="oks-why">{s.due.kind === 'late' || s.due.kind === 'past' ? <Icon n="flag" size={12}/> : <Icon n="info" size={12}/>}{dueTxt}</span>
              </>)}
            </dd>
            <Acts k="due" onOk={acceptDue} onEdit={() => choose('due', t.end || s.due.propose)}/>
          </div>
        ) : null}
        <div className="oks-r">
          <dt><Icon n="link" size={13}/>მითითებები</dt>
          <dd><ul className="oks-refs">
            {ownerC && ownerC.ev ? <li><button className="oks-ref" onClick={() => window.UTMS_NAV({ view: 'settings', sec: 'org', tab: ownerC.ev.kind === 'person' ? 'people' : 'units' })}>{ownerC.ev.kind === 'person' ? 'სამუშაო აღწერილობა' : 'ერთეულის დებულება'}</button> — {okEvText(ownerC.ev)}</li> : null}
            {lx ? <li><button className="oks-ref" onClick={() => window.UTMS_NAV({ view: 'settings', sec: 'org', tab: 'strategy', focus: lx.a.code })}>სამოქმედო გეგმა {lx.a.code}</button> — {lx.a.name} · მიზანი {lx.g.code}: {lx.g.name}</li> : null}
            {s.kb.map(e => <li key={e.id}><button className="oks-ref" onClick={() => window.UTMS_NAV({ view: 'settings', sec: 'kb' })}>AI ცოდნა</button> — {e.text}</li>)}
            {!(ownerC && ownerC.ev) && !lx && !s.kb.length ? <li className="oks-muted">მითითება ვერ მოიძებნა</li> : null}
          </ul></dd>
        </div>
        <div className="oks-r">
          <dt><Icon n="target" size={13}/>სტრატეგია</dt>
          <dd>
            {mode === 'link' ? (
              <span className="oks-edit"><OkActionSelect value={val} onChange={setVal}/>
                <button className="tb-btn primary sm" onClick={saveLink}><Icon n="check" size={12}/> შენახვა</button><button className="tb-btn outline sm" onClick={() => setMode(null)}>გაუქმება</button></span>
            ) : lx ? (<>
              <span className="oks-v"><OkChip code={lx.a.code}/><Dec k="link"/></span>
              <span className="oks-why"><Icon n="info" size={12}/>{lx.a.name} · {okUnitName(lx.a.unit)} · {okDueLabel(lx.a.due)}{t.okAuto ? ' · AI-მ დააკავშირა, შენახულია თიქეთზე' : ''}</span>
            </>) : <span className="oks-v muted">სტრატეგიასთან კავშირი არ არის</span>}
          </dd>
          <Acts k="link" onOk={acceptLink} onEdit={() => choose('link', link || '')}/>
        </div>
      </dl>)}
    </section>
  );
}

// ticket detail fields: "Why this owner" + "Strategy"
function OkWhyField({ t }) {
  useVC();
  const why = okWhy(t);
  return (
    <div className="td-field">
      <span className="k">რატომ ეს შემსრულებელი</span>
      <span className="v ok-why">{why ? <><Icon n="info" size={13}/><span>{why}</span></> : <span className="oks-muted">ფუნქციებსა და მოვალეობებში დამთხვევა ვერ მოიძებნა</span>}</span>
    </div>
  );
}
function OkStrategyField({ t, role, onChange, onToast }) {
  useVC();
  const [ed, setEd] = useStOk(false);
  const [val, setVal] = useStOk('');
  const may = canEditTask(role || 'Administrator', UTMS_ME, t);
  const code = okLinkOf(t), x = okAction(code);
  const save = () => { okSetLink(t, val || null, UTMS_ME); setEd(false); onChange && onChange(); onToast && onToast(val ? 'სტრატეგიული კავშირი — ' + val : 'სტრატეგიული კავშირი მოიხსნა'); };
  return (
    <div className="td-field">
      <span className="k">სტრატეგია</span>
      <span className="v ok-sf">
        {ed ? (<span className="oks-edit"><OkActionSelect value={val} onChange={setVal}/>
          <button className="tb-btn primary sm" onClick={save}><Icon n="check" size={12}/> შენახვა</button><button className="tb-btn outline sm" onClick={() => setEd(false)}>გაუქმება</button></span>)
          : (<>
            {x ? <OkChip code={code}/> : <span className="oks-muted">არ არის დაკავშირებული</span>}
            {x ? <small className="ok-sf-n">{x.a.name}</small> : null}
            {may ? <button className="tb-btn sm" onClick={() => { setVal(code || ''); setEd(true); }}><Icon n="pencil" size={12}/> {x ? 'შეცვლა' : 'დაკავშირება'}</button> : null}
          </>)}
      </span>
    </div>
  );
}
// compact line on draft cards
function OkDraftLine({ t }) {
  useVC();
  const s = okSuggest(t);
  const code = okLinkOf(t);
  return (
    <div className="ok-dl">
      {code && okAction(code) ? <OkChip code={code} small/> : null}
      {s.misrouted && s.top ? <span className="ok-dl-w"><Icon n="route" size={12}/>AI: შესაფერისი შემსრულებელი — {okPName(s.top.uid)}</span>
        : okWhy(t) ? <span className="ok-dl-y" title={okWhy(t)}><Icon n="info" size={12}/>{okWhy(t, true)}</span> : null}
    </div>
  );
}
// strategy filter for lists / Kanban / Gantt
const okFilterMatch = (f, t) => { if (!f) return true; const c = okLinkOf(t); if (f === 'none') return !c || !okAction(c); if (!c) return false; return f.startsWith('g:') ? c.split('.')[0] === f.slice(2) : c === f.slice(2); };
const okFilterLabel = (f) => !f ? 'ყველა' : f === 'none' ? 'კავშირის გარეშე' : f.startsWith('g:') ? 'მიზანი ' + f.slice(2) : 'ღონისძიება ' + f.slice(2);
const okGoalOf = (t) => { const x = okAction(okLinkOf(t)); return x ? x.g : null; };

Object.assign(window, { OrgKnowPanel, OkSuggestBlock, OkWhyField, OkStrategyField, OkDraftLine, OkChip, okAttach, okSuggest, okSuggestFor, okWhy, okWhyText, okWhySay, okLinkOf, okSetLink, okRoute, okAction, okActions, okPath, okDueLabel, okQEnd, okFilterMatch, okFilterLabel, okGoalOf, okEvText, okParseCSV: okCSV, okBuild, okTemplateRows, okToCSV, UTMS_OKN: () => okn });
