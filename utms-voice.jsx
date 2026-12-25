// UTMS — Voice conversation with the AI assistant (scripted prototype, no real model calls),
// the shared AI knowledge base and the organization structure.
// Data lives in localStorage; the conversation hands an agreement to the ticket AI, which makes a draft.
const { useState: useStV, useEffect: useEfV, useRef: useRfV } = React;

Object.assign(ICON_PATHS, {
  waves: <><path d="M2 10v3"/><path d="M6 6v11"/><path d="M10 3v18"/><path d="M14 8v7"/><path d="M18 5v13"/><path d="M22 10v3"/></>,
  book: <><path d="M12 7v14"/><path d="M3 18a1 1 0 0 1-1-1V4a1 1 0 0 1 1-1h5a4 4 0 0 1 4 4 4 4 0 0 1 4-4h5a1 1 0 0 1 1 1v13a1 1 0 0 1-1 1h-6a3 3 0 0 0-3 3 3 3 0 0 0-3-3z"/></>,
  org: <><rect x="16" y="16" width="6" height="6" rx="1"/><rect x="2" y="16" width="6" height="6" rx="1"/><rect x="9" y="2" width="6" height="6" rx="1"/><path d="M5 16v-3a1 1 0 0 1 1-1h12a1 1 0 0 1 1 1v3"/><path d="M12 12V8"/></>,
  handshake: <><path d="m11 17 2 2a1 1 0 1 0 3-3"/><path d="m14 14 2.5 2.5a1 1 0 1 0 3-3l-3.88-3.88a3 3 0 0 0-4.24 0l-.88.88a1 1 0 1 1-3-3l2.81-2.81a5.79 5.79 0 0 1 7.06-.87l.47.28a2 2 0 0 0 1.42.25L21 4"/><path d="m21 3 1 11h-2"/><path d="M3 3 2 14l6.5 6.5a1 1 0 1 0 3-3"/><path d="M3 4h8"/></>,
  move: <><path d="M12 2v20"/><path d="m15 19-3 3-3-3"/><path d="m19 9 3 3-3 3"/><path d="M2 12h20"/><path d="m5 9-3 3 3 3"/><path d="m9 5 3-3 3 3"/></>,
});
Object.assign(MI_PATHS, { waves: ICON_PATHS.waves });

// ---------------------------------------------------------------- tiny store
const vcLoad = (k, d) => { try { const v = JSON.parse(localStorage.getItem(k)); return v == null ? d : v; } catch (e) { return d; } };
const vcSave = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} };
const VC = { v: 0, ls: new Set() };
const vcEmit = () => { VC.v++; VC.ls.forEach(f => f(VC.v)); };
function useVC() { const [, s] = useStV(0); useEfV(() => { VC.ls.add(s); return () => { VC.ls.delete(s); }; }, []); return VC; }
let vcSeq = 0;
const vcFirst = (uid) => ((userById(uid) || {}).name || '').split(' ')[0];
const vcPersona = () => (roleDefaultsOf(window.UTMS_ROLE || 'Administrator') || {}).persona || MS_ME;
const vcToast = (m, o) => window.utmsToast && window.utmsToast(m, o);

// ---------------------------------------------------------------- voice modes (Settings › AI Gateway)
const VC_MODES = [
  { k: 'claude', label: 'Claude', think: 'Claude', speak: 'Claude', sub: 'ზუსტი მსჯელობა, კარგად აზუსტებს დეტალებს',
    desc: 'Claude ფიქრობს და თვითონვე პასუხობს ხმით.' },
  { k: 'gemini', label: 'Gemini', think: 'Gemini', speak: 'Gemini', sub: 'სწრაფი პასუხი და ბუნებრივი ხმა',
    desc: 'Gemini ფიქრობს და თვითონვე პასუხობს ხმით.' },
  { k: 'hybrid', label: 'ჰიბრიდი', think: 'Claude', speak: 'Gemini', sub: 'Claude ფიქრობს, Gemini ლაპარაკობს',
    desc: 'Claude აანალიზებს საუბარს და წყვეტს, რა იკითხოს; Gemini ამას ხმით ამბობს. სიზუსტე Claude-ისგან, ბუნებრივი ხმა Gemini-სგან.' },
];
const VC_MODES_KEY = 'utms.voice.modes.v1';
let vcModes = Object.assign({ claude: true, gemini: true, hybrid: true, def: 'hybrid' }, vcLoad(VC_MODES_KEY, {}));
function vcSetModes(p) {
  vcModes = Object.assign({}, vcModes, p);
  if (!vcModes[vcModes.def]) vcModes.def = (VC_MODES.find(m => vcModes[m.k]) || VC_MODES[0]).k;
  vcSave(VC_MODES_KEY, vcModes); vcEmit();
}
const vcModeOf = (k) => VC_MODES.find(m => m.k === k) || VC_MODES[0];
// each user's own model for the voice talk (agent settings), within the modes the admin left on
const VC_PREF_KEY = 'utms.voice.pref.v1';
let vcPref = vcLoad(VC_PREF_KEY, {});
const vcFallback = () => (vcModes[vcModes.def] ? vcModes.def : (VC_MODES.find(m => vcModes[m.k]) || {}).k) || null;
const vcPrefOf = (uid) => { const k = vcPref[uid]; return k && vcModes[k] ? k : vcFallback(); };
function vcSetPref(uid, k) { vcPref = Object.assign({}, vcPref, { [uid]: k }); vcSave(VC_PREF_KEY, vcPref); vcEmit(); }
const vcModeOpts = () => VC_MODES.map(m => <option key={m.k} value={m.k} disabled={!vcModes[m.k]}>{m.label + (vcModes[m.k] ? '' : ' — გამორთულია')}</option>);

// the agent's settings (messenger › Bond info panel / menu): which model the voice talk starts with
function VcAgentModel({ id }) {
  useVC();
  const uid = vcPersona();
  const cur = vcPrefOf(uid);
  const saved = vcPref[uid];
  const M = cur ? vcModeOf(cur) : null;
  const pick = (k) => { vcSetPref(uid, k); vcToast('ხმოვანი საუბრის მოდელი — ' + vcModeOf(k).label); };
  return (
    <div className="vc-am">
      <label className="vc-am-l" htmlFor={id}>ხმოვანი საუბრის მოდელი</label>
      <USelect id={id} className="sel vc-am-sel" value={cur || ''} disabled={!cur} onChange={e => pick(e.target.value)}>{vcModeOpts()}</USelect>
      <small className="vc-am-s">{!cur ? 'ხმოვანი რეჟიმები გამორთულია. ჩართავს ადმინისტრატორი.'
        : saved && saved !== cur ? 'შენი არჩეული ' + vcModeOf(saved).label + ' ადმინისტრატორმა გამორთო, ამიტომ ახლა ' + M.label + ' მუშაობს.'
        : M.sub + '. ხმოვანი საუბარი ამ მოდელით დაიწყება.'}</small>
    </div>
  );
}

// ---------------------------------------------------------------- shared AI knowledge (assistant + ticket AI)
const KB_KEY = 'utms.kb.v1';
const KB_SEED = [
  { id: 'kb1', text: 'ხელშეკრულებებს ჩვეულებრივ ანა ჭელიძე ამზადებს.', who: 'u5', src: 'ticket', ref: 'FAC-2025-0184', date: '2025-11-04' },
  { id: 'kb2', text: 'მონაწილეების პერსონალურ მონაცემებზე თანხმობის ფორმას ანა ჭელიძე ამზადებს (ხარისხის სამსახური).', who: 'u5', src: 'conv', date: '2025-12-09', tag: 'consent' },
  { id: 'kb3', text: 'კონფერენციის ლოგისტიკასა და რეგისტრაციაზე თამარ ქორელი აგებს პასუხს.', who: 'u1', src: 'ticket', ref: 'FAC-2025-0184.3', date: '2025-11-15' },
  { id: 'kb4', text: 'კვლევითი პროექტების ბიუჯეტს დავით კიკნაძე ამოწმებს.', who: 'u6', src: 'ticket', ref: 'RES-2026-0011', date: '2025-12-05' },
  { id: 'kb5', text: 'დეკანატისთვის ანგარიშები პარასკევამდე უნდა გაიგზავნოს.', src: 'conv', date: '2026-01-09' },
  { id: 'kb6', text: 'გამოკითხვების ანალიტიკაში ნინო მათიაშვილს დავით კიკნაძე ეხმარება.', who: 'u6', src: 'conv', date: '2026-01-12' },
];
let kbList = vcLoad(KB_KEY, null) || KB_SEED.map(x => Object.assign({}, x));
const kbCommit = () => { vcSave(KB_KEY, kbList); vcEmit(); };
function kbAdd(e) { const x = Object.assign({ id: 'kb' + Date.now() + (++vcSeq), date: msToday() }, e); kbList = [x, ...kbList]; kbCommit(); return x; }
function kbUpdate(id, p) { kbList = kbList.map(x => x.id === id ? Object.assign({}, x, p, { edited: msToday() }) : x); kbCommit(); }
function kbRemove(id) { const i = kbList.findIndex(x => x.id === id); if (i < 0) return null; const x = kbList[i]; kbList = kbList.filter(y => y.id !== id); kbCommit(); return { x, i }; }
function kbRestore(r) { if (!r) return; const l = [...kbList]; l.splice(Math.min(r.i, l.length), 0, r.x); kbList = l; kbCommit(); }
function kbReset() { kbList = KB_SEED.map(x => Object.assign({}, x)); kbCommit(); }
// the ticket AI learns from tickets made out of AI drafts
function kbLearnFromTicket(t) {
  if (!t || !t.aiSource || kbList.some(e => e.ref === t.uid)) return; // a conversation already taught this one
  kbAdd({ text: '„' + t.title + '“ — შემსრულებელი ' + ((userById(t.owner) || {}).name || '—') + '.', who: t.owner, src: 'ticket', ref: t.uid });
}

// ---------------------------------------------------------------- organization structure
// Faculty / service → department → unit, each with a head. Seeded from SSO data (department + direct manager).
const OST_KEY = 'utms.org.v1';
const OST_SEED = [
  { id: 'o-cs', name: 'კომპ. მეცნ. ფაკულტეტი', kind: 'faculty', head: 'u4', space: 'FAC.CS', parent: null },
  { id: 'o-cs-se', name: 'პროგრამული ინჟინერიის დეპარტამენტი', head: 'u2', parent: 'o-cs' },
  { id: 'o-cs-lab', name: 'კომპიუტერული ლაბორატორია', head: 's3', parent: 'o-cs-se' },
  { id: 'o-cs-ds', name: 'მონაცემთა მეცნიერების დეპარტამენტი', head: 'u3', parent: 'o-cs' },
  { id: 'o-biz', name: 'ბიზნესის ფაკულტეტი', kind: 'faculty', head: 's7', space: 'FAC.BIZ', parent: null },
  { id: 'o-biz-mg', name: 'მენეჯმენტის დეპარტამენტი', head: 's8', parent: 'o-biz' },
  { id: 'o-it', name: 'IT ადმინისტრაცია', kind: 'service', head: 'u1', space: 'ADM', parent: null },
  { id: 'o-it-sup', name: 'IT მხარდაჭერის ერთეული', head: 's1', parent: 'o-it' },
  { id: 'o-qa', name: 'ხარისხის სამსახური', kind: 'service', head: 'u5', parent: null },
  { id: 'o-res', name: 'კვლევითი ცენტრი', kind: 'service', head: 'u6', space: 'RES', parent: null },
  { id: 'o-res-gr', name: 'გრანტების ჯგუფი', head: 's5', parent: 'o-res' },
].map(n => Object.assign({ src: 'sso' }, n));
let ostNodes = vcLoad(OST_KEY, null) || OST_SEED.map(x => Object.assign({}, x));
const ostCommit = (nodes) => { ostNodes = nodes; vcSave(OST_KEY, ostNodes); vcEmit(); };
const ostById = (id) => ostNodes.find(n => n.id === id);
const ostKids = (id) => ostNodes.filter(n => (n.parent || null) === (id || null));
const ostDepth = (n) => { let d = 0, p = n && n.parent; while (p && d < 9) { d++; p = (ostById(p) || {}).parent; } return d; };
const ostSubtree = (id) => { const out = [id]; ostKids(id).forEach(k => out.push(...ostSubtree(k.id))); return out; };
const ostHeight = (id) => { const k = ostKids(id); return k.length ? 1 + Math.max(...k.map(x => ostHeight(x.id))) : 0; };
const ostKindLabel = (n) => { const d = ostDepth(n); return d === 0 ? (n.kind === 'service' ? 'სამსახური' : 'ფაკულტეტი') : d === 1 ? 'დეპარტამენტი' : 'ერთეული'; };
function ostPeople() {
  const meta = window.UTMS_USER_META || {};
  return [...UTMS_USERS.map(u => Object.assign({}, u, meta[u.id] || {})), ...(window.UTMS_ORG_STAFF || [])]
    .filter((u, i, a) => a.findIndex(x => x.id === u.id) === i);
}
// direct reports of the head (from SSO "direct manager") who don't head a unit of their own
const ostMembers = (n) => ostPeople().filter(p => p.mgr && p.mgr === n.head && !ostNodes.some(x => x.head === p.id)).map(p => p.id);
// everyone in a unit and its sub-units: heads + their direct reports
const ostPeopleIn = (id) => [...new Set(ostSubtree(id).flatMap(x => { const n = ostById(x); return n ? [n.head, ...ostMembers(n)].filter(Boolean) : []; }))];
const ostNodeOf = (uid) => ostNodes.find(n => n.head === uid) || ostNodes.find(n => ostMembers(n).includes(uid));
// manager chain of a person, walking up the tree: [own unit head, …, faculty head]
function ostChain(uid) {
  const out = []; let n = ostNodeOf(uid), g = 0;
  while (n && g++ < 6) { if (n.head && n.head !== uid) out.push(n.head); n = n.parent ? ostById(n.parent) : null; }
  return out;
}
// who the assistant suggests for work in a space: the head of the first department under that space's faculty
function ostSuggest(space) {
  const root = ostNodes.find(n => !n.parent && n.space === space) || ostNodes.find(n => !n.parent);
  if (!root) return { owner: null };
  const dept = ostKids(root.id)[0];
  return { root, dept, owner: (dept && dept.head) || root.head };
}
function ostReset() { ostCommit(OST_SEED.map(x => Object.assign({}, x))); }

// ---------------------------------------------------------------- speech (browser Web Speech API)
const vcKaVoice = () => { try { return (window.speechSynthesis && speechSynthesis.getVoices() || []).find(v => /^ka/i.test(v.lang)) || null; } catch (e) { return null; } };
function vcSpeak(text) {
  const v = vcKaVoice(); if (!v) return false;
  try { const u = new SpeechSynthesisUtterance(text); u.voice = v; u.lang = v.lang; u.rate = 1.02; speechSynthesis.cancel(); speechSynthesis.speak(u); return true; } catch (e) { return false; }
}
const vcHush = () => { try { window.speechSynthesis && speechSynthesis.cancel(); } catch (e) {} };
const VC_SR = () => window.SpeechRecognition || window.webkitSpeechRecognition || null;

// ---------------------------------------------------------------- agreement card + script
const VC_FIELDS = [
  { k: 'what', label: 'რა უნდა გაკეთდეს', req: true },
  { k: 'end', label: 'ვადა', req: true },
  { k: 'owner', label: 'შემსრულებელი', req: true },
  { k: 'stakeholders', label: 'ჩართული მხარეები' },
  { k: 'space', label: 'სივრცე' },
  { k: 'priority', label: 'პრიორიტეტი' },
  { k: 'kpi', label: 'KPI' },
];
const VC_ASK = { what: 'რა უნდა გაკეთდეს?', end: 'რა ვადაში უნდა დასრულდეს?', owner: 'ვინ შეასრულოს?' };
const VC_PRI = { high: 'მაღალი', med: 'საშუალო', low: 'დაბალი' };
const vcHas = (f, k) => { const v = f[k]; return Array.isArray(v) ? v.length > 0 : !!v; };
const vcNames = (ids) => (ids || []).map(id => (userById(id) || {}).name).filter(Boolean);
function vcSummary(f) {
  const st = vcNames(f.stakeholders);
  return 'შევაჯამებ: ' + (f.what || '—') + '. შემსრულებელი — ' + ((userById(f.owner) || {}).name || 'ჯერ არ არის') +
    (st.length ? ', ჩართული — ' + st.join(', ') : '') + '. ვადა — ' + (f.end ? msFmtD(f.end) : 'ჯერ არ არის') +
    (f.priority ? ', პრიორიტეტი ' + VC_PRI[f.priority] : '') + (f.kpi ? ', KPI — ' + f.kpi.target + ' ' + f.kpi.label.toLowerCase() : '') +
    '. ყველაფერი სწორია? თუ თანახმა ხარ, დააჭირე „შევთანხმდით“ — შეთანხმებას თიქეთის AI-ს გადავცემ და ის დრაფტს შექმნის.';
}
// built when the talk starts, so it reflects the current org structure and knowledge base
function vcScript(persona) {
  const me = vcFirst(persona) || 'კოლეგა';
  const sug = ostSuggest('FAC.CS');
  const owner = sug.owner || 'u2';
  const org = sug.root
    ? 'ორგანიზაციული სტრუქტურით კონფერენცია „' + sug.root.name + '“-ს ეკუთვნის: ხელმძღვანელი — ' + ((userById(sug.root.head) || {}).name || '—') +
      (sug.dept ? ', „' + sug.dept.name + '“ — ' + ((userById(sug.dept.head) || {}).name || '—') : '') + '. '
    : '';
  const conf = (UTMS_TASKS || []).find(t => t.uid === 'FAC-2025-0184');
  const organiser = conf && conf.owner === owner ? ' — კონფერენციის ორგანიზატორიც ისაა' : '';
  const kb = kbList.find(e => e.who && (e.tag === 'consent' || /თანხმობ/.test(e.text)));
  const space = (spaceById('FAC.CS') || {}).name || 'FAC.CS';
  // organization knowledge (AIL-168): duty behind the suggested owner, action-plan item behind the deadline
  const what0 = 'AI კონფერენციის მონაწილეების უკუკავშირის გამოკითხვა';
  const why = window.okWhySay ? okWhySay(owner, what0) : '';
  const okS = window.okSuggestFor ? okSuggestFor({ title: what0, desc: '', owner, end: '2026-02-22', by: persona }) : null;
  const plan = okS && okS.best && okS.due && okS.due.kind === 'ok'
    ? ' სამოქმედო გეგმით ეს ღონისძიება ' + okS.best.a.code + '-ს ეკუთვნის და ' + okDueLabel(okS.best.a.due) + '-ში უნდა დასრულდეს — 22 თებერვალი ჯდება.' : '';
  return [
    { ai: 'გამარჯობა, ' + me + '. ბონდი ვარ. ერთად გავიაზროთ იდეა: დაგისვამ კითხვებს და როცა შევთანხმდებით, შეთანხმებას თიქეთის AI-ს გადავცემ — ის დრაფტს შექმნის. რაზე ვისაუბროთ?',
      say: 'მინდა, AI კონფერენციის მონაწილეებისგან უკუკავშირი შევაგროვოთ მოკლე გამოკითხვით.',
      fill: { what: 'AI კონფერენციის მონაწილეების უკუკავშირის გამოკითხვა' } },
    { ai: 'კარგი იდეაა. შედეგი რისთვის გვჭირდება — შემდეგი კონფერენციის გასაუმჯობესებლად თუ დეკანატის ანგარიშისთვის? და რამდენი პასუხი ჩაითვლება წარმატებად?',
      say: 'ორივესთვის. 150 მონაწილიდან მინიმუმ 100 პასუხი გვინდა.',
      fill: { kpi: { label: 'მიღებული პასუხი', target: 100 } } },
    { ai: 'ჩავწერე: KPI — 100 პასუხი. ახლა ვადა. კონფერენცია 15 თებერვალს მთავრდება — გამოკითხვა ერთ კვირაში დავხუროთ, 22 თებერვალს?' + plan + ' და რამდენად სასწრაფოა?',
      say: 'კი, 22 თებერვალი კარგია. პრიორიტეტი საშუალო იყოს.',
      fill: { end: '2026-02-22', priority: 'med' } },
    { ai: 'ვინ შეასრულოს? ' + org + vcFirst(owner) + ' შემოგთავაზებ' + organiser + '.' + (why ? ' ' + why + '.' : ''),
      say: vcFirst(owner) + ' იყოს. ნინოც ჩართე, ანალიტიკაში დაეხმარება.',
      fill: { owner, stakeholders: owner === 'u3' ? [] : ['u3'], space: 'FAC.CS' } },
    { ai: 'ჩავწერე, სივრცე — „' + space + '“. ' + (kb
        ? 'ცოდნის ბაზაში მაქვს: „' + kb.text + '“ გამოკითხვა მონაწილეების მონაცემებს აგროვებს — ' + vcFirst(kb.who) + ' ჩავრთო ჩართულ მხარედ?'
        : 'კიდევ ვინმე ჩავრთო ჩართულ მხარედ?'),
      say: kb ? 'კი, ' + vcFirst(kb.who) + 'ც დაამატე.' : 'არა, საკმარისია.',
      addStake: kb ? kb.who : null, kb: kb ? kb.id : null },
  ];
}

// ---------------------------------------------------------------- the conversation dialog
const VcMark = ({ k }) => k === 'hybrid'
  ? <span className="vc-mark hybrid" aria-hidden="true"><i className="c">C</i><i className="g">G</i></span>
  : <span className={'vc-mark ' + k} aria-hidden="true">{k === 'claude' ? 'C' : 'G'}</span>;
function VoiceConv({ onClose, onNav }) {
  useVC();
  const persona = vcPersona();
  const me = userById(persona) || {};
  const deny = aiDenyFor(persona, 'conv', []);
  const enabled = VC_MODES.filter(m => vcModes[m.k]);
  const [mode, setMode] = useStV(() => vcPrefOf(persona)); // the agent-settings model; a change here is for this talk only
  const [voiceOn, setVoiceOn] = useStV(true);
  const [phase, setPhase] = useStV('setup');
  const [lines, setLines] = useStV([]);
  const [busy, setBusy] = useStV(null);
  const [step, setStep] = useStV(0);
  const [fields, setFields] = useStV({});
  const [flash, setFlash] = useStV([]);
  const [val, setVal] = useStV('');
  const [listen, setListen] = useStV(false);
  const [tab, setTab] = useStV('talk');
  const [secs, setSecs] = useStV(0);
  const [made, setMade] = useStV(null);
  const [note, setNote] = useStV(null);
  const [usedKb, setUsedKb] = useStV(null);
  const timers = useRfV([]), box = useRfV(null), cardRef = useRfV(null), recRef = useRfV(null), stepRef = useRfV(0), fieldsRef = useRfV({}), scriptRef = useRfV(null), startBtn = useRfV(null);
  const M = vcModeOf(mode);
  const kaVoice = !!vcKaVoice();

  const later = (fn, ms) => { const t = setTimeout(fn, ms); timers.current.push(t); return t; };
  const stopAll = () => { timers.current.forEach(t => { clearTimeout(t); clearInterval(t); }); timers.current = []; vcHush(); try { recRef.current && recRef.current.abort(); } catch (e) {} };
  useEfV(() => () => stopAll(), []);
  useEfV(() => { if (phase === 'setup' && startBtn.current) startBtn.current.focus(); }, []);
  useEfV(() => { if (phase !== 'live') return; const iv = setInterval(() => setSecs(s => s + 1), 1000); return () => clearInterval(iv); }, [phase]);
  useEfV(() => { const el = box.current; if (el) el.scrollTop = el.scrollHeight; }, [lines, busy]);
  useEfV(() => { if (phase === 'live' || phase === 'setup') return; const t = setTimeout(() => { const el = cardRef.current; if (el) el.scrollTop = el.scrollHeight; }, 60); return () => clearTimeout(t); }, [phase]);
  useEfV(() => { if (!note) return; const t = setTimeout(() => setNote(null), 4200); return () => clearTimeout(t); }, [note]);
  useEfV(() => { try { window.speechSynthesis && speechSynthesis.getVoices(); } catch (e) {} }, []);

  const typeLine = (who, text, done) => {
    const id = 'vl' + (++vcSeq);
    setLines(ls => [...ls, { id, who, text, shown: 0 }]);
    const iv = setInterval(() => setLines(ls => ls.map(l => l.id === id ? Object.assign({}, l, { shown: Math.min(l.text.length, l.shown + 4) }) : l)), 26);
    timers.current.push(iv);
    later(() => { clearInterval(iv); setLines(ls => ls.map(l => l.id === id ? Object.assign({}, l, { shown: l.text.length }) : l)); done && done(); }, Math.ceil(text.length / 4) * 26 + 80);
  };
  const aiSay = (text) => {
    setBusy('think');
    later(() => { setBusy('speak'); if (voiceOn) vcSpeak(text); typeLine('ai', text, () => setBusy(null)); }, 750);
  };
  const applyFill = (fill) => {
    const nf = Object.assign({}, fieldsRef.current, fill);
    fieldsRef.current = nf; setFields(nf);
    setFlash(Object.keys(fill)); later(() => setFlash([]), 1700);
    return nf;
  };
  const onUser = (text, custom) => {
    const S = scriptRef.current, s = S[stepRef.current];
    if (!s) { aiSay('ჩავინიშნე. თუ შეთანხმება სწორია, დააჭირე „შევთანხმდით“ — ან მითხარი, რა შევცვალო.'); return; }
    const fill = Object.assign({}, s.fill || {});
    if (custom && stepRef.current === 0) fill.what = text.trim().replace(/[.!?…]+$/, '').slice(0, 90);
    const named = custom ? msUserIn(text) : null;
    if (named && fill.owner) fill.owner = named;
    if (s.addStake) { fill.stakeholders = [...new Set([...(fieldsRef.current.stakeholders || []), s.addStake])]; setUsedKb(s.kb); }
    let warn = '';
    if (fill.owner) { const d = aiDenyFor(persona, 'conv', [fill.owner]); if (d) { warn = 'ყურადღება: ' + d + ' შემსრულებელი ჯერ ცარიელია. '; delete fill.owner; } }
    const nf = applyFill(fill);
    stepRef.current += 1; setStep(stepRef.current);
    const nx = S[stepRef.current];
    aiSay(warn + (nx ? nx.ai : vcSummary(nf)));
  };
  const userSay = (text, how) => {
    if (!text || busy) return;
    if (how === 'chip') { setBusy('user'); typeLine('me', text, () => { setBusy(null); onUser(text, false); }); return; }
    setLines(ls => [...ls, { id: 'vl' + (++vcSeq), who: 'me', text, shown: text.length }]);
    onUser(text, true);
  };
  const start = () => {
    if (deny || !mode) return;
    scriptRef.current = vcScript(persona);
    stepRef.current = 0; fieldsRef.current = {};
    setPhase('live');
    aiSay(scriptRef.current[0].ai);
  };
  const send = () => { const t = val.trim(); if (!t) return; setVal(''); userSay(t, 'typed'); };
  const mic = () => {
    if (busy) return;
    if (listen) { try { recRef.current && recRef.current.stop(); } catch (e) {} return; }
    const SR = VC_SR(), s = scriptRef.current && scriptRef.current[stepRef.current];
    if (!SR) { if (s) { setNote('ამ ბრაუზერში ხმის ამოცნობა არ არის — პროტოტიპი შემოთავაზებულ პასუხს „გაჟღერებს“.'); userSay(s.say, 'chip'); } return; }
    try {
      const r = new SR(); let fin = '';
      r.lang = 'ka-GE'; r.interimResults = true; r.maxAlternatives = 1;
      r.onresult = (e) => { let t = ''; for (let i = 0; i < e.results.length; i++) t += e.results[i][0].transcript; setVal(t); if (e.results[e.results.length - 1].isFinal) fin = t; };
      r.onerror = (e) => { setListen(false); setNote(e.error === 'not-allowed' || e.error === 'service-not-allowed' ? 'მიკროფონზე წვდომა არ არის — დაწერე პასუხი ან აირჩიე შემოთავაზებული.' : 'ხმა ვერ ამოვიცანი — სცადე თავიდან ან დაწერე.'); };
      r.onend = () => { setListen(false); if (fin.trim()) { setVal(''); userSay(fin.trim(), 'typed'); } };
      recRef.current = r; r.start(); setListen(true);
    } catch (e) { setListen(false); setNote('მიკროფონი ვერ ჩაირთო — დაწერე პასუხი.'); }
  };
  const missing = VC_FIELDS.filter(f => f.req && !vcHas(fields, f.k));
  const agree = () => {
    if (busy) return;
    if (missing.length) { aiSay('სანამ თიქეთის AI-ს გადავცემ, მჭირდება: ' + missing.map(f => f.label.toLowerCase()).join(', ') + '. ' + VC_ASK[missing[0].k]); return; }
    vcHush(); setPhase('handoff');
    later(() => {
      const f = fieldsRef.current;
      const st = vcNames(f.stakeholders);
      const d = { title: f.what, owner: f.owner, due: f.end, space: f.space || 'ADM', priority: f.priority || 'med', stakeholders: f.stakeholders || [],
        kpi: f.kpi ? { label: f.kpi.label, base: 0, target: f.kpi.target, current: 0 } : undefined,
        desc: 'ხმოვანი საუბრიდან (' + M.label + '). შეთანხმება: ' + f.what + '. შემსრულებელი — ' + ((userById(f.owner) || {}).name || '—') + (st.length ? '; ჩართული — ' + st.join(', ') : '') + '. ვადა — ' + msFmtD(f.end) + '.' + (f.kpi ? ' KPI — ' + f.kpi.target + ' ' + f.kpi.label.toLowerCase() + '.' : '') };
      const t = msCreateTask(d, { kind: 'conv', thread: 'jb', user: f.owner, by: persona,
        record: { at: msNow(), dur: secs, mode: M.k, lines: lines.map(l => ({ from: l.who === 'ai' ? 'jb' : persona, text: l.text })) } }, 'draft');
      t.aiSource.agreement = Object.assign({}, f); t.aiSource.mode = M.k;
      const k = kbAdd({ text: '„' + f.what + '“ — შემსრულებელი ' + ((userById(f.owner) || {}).name || '—') + (st.length ? ', ჩართული: ' + st.join(', ') : '') + '.', who: f.owner, src: 'conv', ref: t.uid });
      msPush('jb', { from: 'jb', log: true, text: 'ხმოვანი საუბრიდან (' + M.label + ') შეთანხმება გადავეცი თიქეთის AI-ს — შეიქმნა დრაფტი.', task: t.uid });
      setMade({ uid: t.uid, kb: k.text, link: window.okLinkOf ? okLinkOf(t) : null });
      setPhase('done');
    }, 1500);
  };
  const close = () => { stopAll(); onClose(); };
  const go = (r) => { stopAll(); onClose(); onNav && onNav(r); };
  const status = phase === 'handoff' ? 'შეთანხმება გადაეცა თიქეთის AI-ს' : phase === 'done' ? 'დასრულდა · ' + msDur(secs)
    : busy === 'think' ? M.think + ' ფიქრობს…' : busy === 'speak' ? M.speak + ' ლაპარაკობს' : busy === 'user' || listen ? 'გისმენ…' : phase === 'live' ? 'შენი ჯერია' : 'საუბარი ჯერ არ დაწყებულა';
  const filled = VC_FIELDS.filter(f => vcHas(fields, f.k)).length;
  const sug = phase === 'live' && !busy && scriptRef.current && scriptRef.current[step];
  const val2 = (f) => {
    const v = fields[f.k];
    if (!vcHas(fields, f.k)) return <span className={'vc-miss' + (f.req ? ' req' : '')}>{f.req ? 'აკლია' : '—'}</span>;
    if (f.k === 'end') return msFmtD(v);
    if (f.k === 'owner') { const u = userById(v); return <span className="vc-who"><Avatar user={u}/>{u ? u.name : v}</span>; }
    if (f.k === 'stakeholders') return <span className="vc-whos">{v.map(id => { const u = userById(id); return u ? <span key={id} className="vc-who"><Avatar user={u}/>{u.name}</span> : null; })}</span>;
    if (f.k === 'space') { const sp = spaceById(v) || { name: v, color: 'var(--muted-2)' }; return <span className="pill gray"><span className="pdot" style={{ background: sp.color }}/>{sp.name}</span>; }
    if (f.k === 'priority') return VC_PRI[v] || v;
    if (f.k === 'kpi') return v.label + ' — ' + v.target;
    return v;
  };

  return ReactDOM.createPortal(
    <div className="vc-scrim" onMouseDown={e => { if (e.target === e.currentTarget && phase !== 'live' && phase !== 'handoff') close(); }}>
      <div className={'vc' + (phase !== 'setup' ? ' live' : '') + ' tab-' + tab} role="dialog" aria-modal="true" aria-label="ხმოვანი საუბარი AI ასისტენტთან"
        onKeyDown={e => { if (e.key === 'Escape') { e.stopPropagation(); close(); } }}>
        <header className="vc-h">
          <span className={'vc-orb' + (busy === 'speak' ? ' speak' : busy === 'think' ? ' think' : busy === 'user' || listen ? ' hear' : '')} aria-hidden="true"><MI n="waves" size={18}/></span>
          <div className="vc-ht">
            <b>ხმოვანი საუბარი · {MS_JB.name}</b>
            <span aria-live="polite">{phase !== 'setup' && mode ? <span className="vc-tag">{M.label}</span> : null}{status}{phase === 'live' ? <span className="mono vc-time">{msDur(secs)}</span> : null}</span>
          </div>
          <button className="ms-ib" onClick={close} aria-label="საუბრის დახურვა"><Icon n="x" size={18}/></button>
        </header>

        {phase === 'setup' ? (
          <div className="vc-setup">
            <p className="vc-lead">ისაუბრე იდეაზე. ბონდი დაგისვამს კითხვებს, თანდათან შეავსებს შეთანხმების ბარათს და როცა შეთანხმდებით, ბარათს თიქეთის AI-ს გადასცემს — ის დრაფტს შექმნის „დრაფტებში“.</p>
            {mode === 'hybrid' ? <p className="vc-hyb"><Icon n="info" size={14}/><span><b>ჰიბრიდი:</b> {vcModeOf('hybrid').desc}</span></p> : null}
            {!enabled.length ? <div className="vc-deny" role="note"><Icon n="ban" size={14}/><span>ხმოვანი რეჟიმები გამორთულია. ჩართავს ადმინისტრატორი — პარამეტრები › AI Gateway.</span></div> : null}
            <div className="vc-opts">
              <label className="vc-opt"><button type="button" className="sw" role="switch" aria-checked={voiceOn} onClick={() => setVoiceOn(!voiceOn)} aria-label="პასუხების ხმით წაკითხვა"/>
                <span><b>პასუხების ხმით წაკითხვა</b><small>{kaVoice ? 'ბრაუზერის ქართული ხმით' : 'ამ ბრაუზერში ქართული ხმა არ არის — პასუხები ტექსტად გამოჩნდება'}</small></span></label>
              <div className="vc-opt"><Avatar user={me}/><span><b>{me.name || '—'}</b><small>საუბრობ როგორც: {permsOf(window.UTMS_ROLE || 'Administrator').label}</small></span></div>
            </div>
            {deny ? <div className="vc-deny" role="alert"><Icon n="ban" size={14}/><span>{deny.replace('ხმოვანი საუბრიდან', 'ხმოვანი საუბრით')}</span></div> : null}
            <p className="vc-proto"><Icon n="flag" size={13}/>პროტოტიპი: საუბარი სცენარით მიდის, რეალური მოდელი არ არის ჩართული.</p>
            <div className="vc-acts">
              <button className="tb-btn outline" onClick={close}>გაუქმება</button>
              <span className="vc-msel">
                <label htmlFor="vc-model">მოდელი</label>
                <USelect id="vc-model" className="sel" value={mode || ''} disabled={!enabled.length} onChange={e => setMode(e.target.value)}
                  title="მხოლოდ ამ საუბრისთვის. მუდმივად იცვლება აგენტის პარამეტრებში">{vcModeOpts()}</USelect>
              </span>
              <button ref={startBtn} className="tb-btn vc-go" disabled={!!deny || !mode} onClick={start}><MI n="mic" size={15}/> საუბრის დაწყება</button>
            </div>
          </div>
        ) : (
          <>
          <div className="vc-tabs" role="tablist" aria-label="ხედი">
            <button role="tab" aria-selected={tab === 'talk'} className={tab === 'talk' ? 'on' : ''} onClick={() => setTab('talk')}><MI n="waves" size={14}/>საუბარი</button>
            <button role="tab" aria-selected={tab === 'card'} className={tab === 'card' ? 'on' : ''} onClick={() => setTab('card')}><Icon n="handshake" size={14}/>შეთანხმება <b>{filled}/{VC_FIELDS.length}</b></button>
          </div>
          <div className="vc-body">
            <section className="vc-talk" aria-label="ცოცხალი ტრანსკრიპტი">
              <div className="vc-lines" ref={box}>
                <span className="vc-lh"><Icon n="sparkle" size={12}/>ცოცხალი ტრანსკრიპტი</span>
                {lines.map(l => (
                  <div key={l.id} className={'vc-ln ' + l.who}>
                    {l.who === 'ai' ? <JBAvatar size={28}/> : <Avatar user={me}/>}
                    <div className="vc-bb"><span className="vc-who2">{l.who === 'ai' ? MS_JB.short + ' · ' + M.speak : (me.name || 'შენ')}</span>
                      <p>{l.text.slice(0, l.shown)}{l.shown < l.text.length ? <i className="vc-caret"/> : null}</p></div>
                  </div>
                ))}
                {busy === 'think' ? <div className="vc-ln ai"><JBAvatar size={28}/><div className="vc-bb think"><span className="vc-who2">{M.think} ფიქრობს</span><p className="dots"><i/><i/><i/></p></div></div> : null}
              </div>
              {phase === 'live' ? (
                <div className="vc-comp">
                  {sug ? <button className="vc-sug" onClick={() => userSay(sug.say, 'chip')}><MI n="mic" size={13}/><span><small>შემოთავაზებული პასუხი — დააჭირე და „თქვი“</small>{sug.say}</span></button> : null}
                  <div className="vc-in">
                    <button className={'vc-mic' + (listen ? ' on' : '')} onClick={mic} disabled={!!busy && !listen} aria-pressed={listen} aria-label={listen ? 'მოსმენის გაჩერება' : 'ლაპარაკი'} title={listen ? 'გაჩერება' : 'ლაპარაკი (მიკროფონი)'}><MI n={listen ? 'stop' : 'mic'} size={18}/></button>
                    <input className="inp" value={val} onChange={e => setVal(e.target.value)} onKeyDown={e => { if (e.key === 'Enter') send(); }} placeholder={listen ? 'გისმენ…' : 'დაწერე პასუხი ან ილაპარაკე…'} aria-label="შენი პასუხი" disabled={!!busy && !listen}/>
                    <button className="ms-send" onClick={send} disabled={!val.trim() || !!busy} aria-label="გაგზავნა"><Icon n="send" size={16}/></button>
                  </div>
                </div>
              ) : null}
            </section>

            <aside ref={cardRef} className={'vc-card' + (phase === 'done' ? ' done' : '')} aria-label="შეთანხმების ბარათი">
              <div className="vc-ch"><Icon n="handshake" size={16}/><b>შეთანხმების ბარათი</b><span className="mono">{filled}/{VC_FIELDS.length}</span></div>
              <div className="vc-bar" aria-hidden="true"><i style={{ width: Math.round(filled / VC_FIELDS.length * 100) + '%' }}/></div>
              <dl className="vc-kv">
                {VC_FIELDS.map(f => (
                  <div key={f.k} className={(flash.includes(f.k) ? 'fl ' : '') + (vcHas(fields, f.k) ? 'ok' : '')}>
                    <dt>{f.label}{f.req ? <em title="აუცილებელი"> *</em> : null}</dt><dd>{val2(f)}</dd>
                  </div>
                ))}
              </dl>
              {fields.what && window.okSuggestFor ? (() => {
                const s = okSuggestFor({ title: fields.what, desc: '', owner: fields.owner, end: fields.end, by: persona });
                const why = fields.owner ? okWhyText(fields.owner, fields.what, true) : '';
                if (!s.best && !why) return null;
                return (
                  <div className="vc-okx" aria-label="ორგანიზაციის ცოდნით">
                    <span className="vc-okx-h"><Icon n="target" size={13}/>ორგანიზაციის ცოდნით</span>
                    {s.best ? <span><OkChip code={s.best.a.code} small still/></span> : null}
                    {why ? <span><b>რატომ ეს შემსრულებელი:</b> {why}</span> : null}
                    {s.misrouted && s.top ? <span className="vc-okx-w">ფუნქციებით უფრო ეკუთვნის: {(userById(s.top.uid) || {}).name}</span> : null}
                    {s.due && s.due.kind === 'late' ? <span className="vc-okx-w">ვადა გვიანაა ღონისძიების ვადაზე ({okDueLabel(s.best.a.due)})</span> : s.due && fields.end ? <span>ვადა ჯდება ღონისძიების ვადაში — {okDueLabel(s.best.a.due)}</span> : null}
                  </div>
                );
              })() : null}
              {usedKb && phase !== 'done' ? <p className="vc-kbused"><Icon n="book" size={13}/>ასისტენტმა გამოიყენა AI ცოდნა</p> : null}
              {phase === 'live' ? (
                <div className="vc-cf">
                  <p>{missing.length ? 'აუცილებელია: ' + missing.map(f => f.label.toLowerCase()).join(', ') + '. ბონდი იკითხავს.' : 'ყველა აუცილებელი ველი შევსებულია. „შევთანხმდით“ ბარათს თიქეთის AI-ს გადასცემს.'}</p>
                  <button className="tb-btn vc-agree" onClick={agree} disabled={!!busy}><Icon n="handshake" size={15}/> შევთანხმდით</button>
                </div>
              ) : phase === 'handoff' ? (
                <div className="vc-hand" role="status"><span className="vc-spin" aria-hidden="true"/><span><b>თიქეთის AI ქმნის დრაფტს…</b><small>ასისტენტმა გადასცა შეთანხმება, არა თიქეთი</small></span></div>
              ) : made ? (
                <div className="vc-done" role="status">
                  <div className="vc-ok"><Icon n="checkc" size={16}/><span><b>დრაფტი შეიქმნა · {made.uid}</b><small>წყარო: ხმოვანი საუბრიდან · „დრაფტებში“ ელოდება გათიქეთებას</small></span></div>
                  <div className="vc-learn"><Icon n="book" size={13}/><span><b>AI ცოდნას დაემატა:</b> {made.kb}</span></div>
                  {made.link && window.OkChip ? <div className="vc-learn"><Icon n="target" size={13}/><span><b>სტრატეგიული კავშირი შენახულია:</b> <OkChip code={made.link} small still/></span></div> : null}
                  <div className="vc-dacts">
                    <button className="tb-btn primary sm" onClick={() => go({ view: 'draftbox' })}><Icon n="draft" size={13}/> დრაფტებში</button>
                    <button className="tb-btn outline sm" onClick={() => go({ view: 'task', taskId: made.uid })}>დრაფტის გახსნა</button>
                    <button className="tb-btn outline sm" onClick={() => go({ view: 'settings', sec: 'kb' })}><Icon n="book" size={13}/> AI ცოდნა</button>
                  </div>
                </div>
              ) : null}
            </aside>
          </div>
          </>
        )}
        {note ? <div className="mx-note vc-note" role="status">{note}</div> : null}
      </div>
    </div>, document.body);
}

// ---------------------------------------------------------------- Settings › AI Gateway: voice modes
function VcModesCard({ role }) {
  useVC();
  const admin = !role || role === 'Administrator';
  const on = VC_MODES.filter(m => vcModes[m.k]);
  const flip = (k, v) => {
    if (!v && on.length === 1) { vcToast('მინიმუმ ერთი რეჟიმი ჩართული უნდა დარჩეს'); return; }
    vcSetModes({ [k]: v }); vcToast(vcModeOf(k).label + (v ? ' — ჩართულია ხმოვან საუბარში' : ' — გამორთულია, მომხმარებლები ვეღარ აირჩევენ'));
  };
  return (
    <div className="card" data-nodirty="">
      <SecHead title="ხმოვანი ასისტენტი — რეჟიმები" sub="ცვლილება მაშინვე ინახება"/>
      <div className="card-b">
        <p className="vc-set-note">რომელი მოდელით შეიძლება ხმოვანი საუბარი მესენჯერის AI ასისტენტთან. გამორთულ რეჟიმს მომხმარებელი ვერ აირჩევს. ყველა მოთხოვნა გადის AI Gateway-ზე — მონაცემთა განთავსება და PII-ის მოცილება ზემოთ მითითებული წესებით.</p>
        {VC_MODES.map(m => (
          <SetRow key={m.k} title={<span className="vc-set-t"><VcMark k={m.k}/>{m.label}</span>} desc={m.desc}>
            <Toggle on={!!vcModes[m.k]} disabled={!admin} onChange={(v) => flip(m.k, v)} label={m.label}/>
          </SetRow>
        ))}
        <SetRow title="ნაგულისხმევი რეჟიმი" desc="ხმოვანი საუბარი ამით დაიწყება, თუ მომხმარებელს აგენტის პარამეტრებში საკუთარი მოდელი არ აურჩევია.">
          <USelect className="sel" value={vcModes.def} disabled={!admin} onChange={e => { vcSetModes({ def: e.target.value }); vcToast('ნაგულისხმევი რეჟიმი — ' + vcModeOf(e.target.value).label); }}>
            {on.map(m => <option key={m.k} value={m.k}>{m.label}</option>)}
          </USelect>
        </SetRow>
      </div>
    </div>
  );
}

// ---------------------------------------------------------------- Settings › AI knowledge
const KB_SRC = { conv: { label: 'საუბრიდან', icon: 'waves' }, ticket: { label: 'თიქეთიდან', icon: 'list' }, manual: { label: 'ხელით', icon: 'pencil' }, doc: { label: 'ფაილიდან', icon: 'upload' } };
function KnowledgePanel({ role, onToast }) {
  useVC();
  const admin = !role || role === 'Administrator';
  const [f, setF] = useStV('all');
  const [q, setQ] = useStV('');
  const [edit, setEdit] = useStV(null);
  const [add, setAdd] = useStV(null);
  const [del, setDel] = useStV(null);
  const toast = (m, o) => onToast && onToast(m, o);
  const ql = q.trim().toLowerCase();
  const base = kbList.filter(e => !ql || (e.text + ' ' + ((userById(e.who) || {}).name || '') + ' ' + (e.ref || '')).toLowerCase().includes(ql));
  const list = f === 'all' ? base : base.filter(e => e.src === f);
  const saveEdit = () => { const t = edit.text.trim(); if (t.length < 3) return; kbUpdate(edit.id, { text: t }); setEdit(null); toast('ჩანაწერი განახლდა — ორივე AI ახალ ვერსიას გამოიყენებს'); };
  const saveAdd = () => { const t = add.trim(); if (t.length < 3) return; kbAdd({ text: t, src: 'manual' }); setAdd(null); toast('ჩანაწერი დაემატა AI ცოდნას'); };
  const remove = (e) => { const r = kbRemove(e.id); setDel(null); toast('ჩანაწერი წაიშალა — AI მას აღარ გამოიყენებს', { undo: () => kbRestore(r) }); };
  const goRef = (uid) => { if (UTMS_TASKS.some(t => t.uid === uid)) window.UTMS_NAV && window.UTMS_NAV({ view: 'task', taskId: uid }); else toast(uid + ' — თიქეთი ამ სესიაში აღარ არის'); };
  return (
    <div className="card kb-card">
      <SecHead title="AI ცოდნა" sub={kbList.length + ' ჩანაწერი · საერთო ორივე AI-სთვის'}/>
      <div className="kb-flow" aria-label="ვინ იყენებს">
        <span className="kb-ai"><MI n="waves" size={14}/>AI ასისტენტი<small>ხმოვანი საუბარი</small></span>
        <span className="kb-eq" aria-hidden="true"><Icon n="arrow" size={14}/></span>
        <span className="kb-core"><Icon n="book" size={15}/>ერთი ცოდნის ბაზა</span>
        <span className="kb-eq" aria-hidden="true"><Icon n="back" size={14}/></span>
        <span className="kb-ai"><Icon n="sparkle" size={14}/>თიქეთის AI<small>დრაფტები და თიქეთები</small></span>
      </div>
      <div className="grp-info">
        <Icon n="book" size={15}/>
        <span>ცოდნა ივსება <b>საუბრებიდან</b> (როცა შეთანხმდებით) და <b>შექმნილი თიქეთებიდან</b>. ასისტენტი მას იყენებს კითხვების დასასმელად და ადამიანების შესათავაზებლად — მაგ. „ხელშეკრულებებს ჩვეულებრივ ანა ამზადებს“. შეასწორე ან წაშალე ნებისმიერი ჩანაწერი; წაშლილს AI აღარ გამოიყენებს.</span>
      </div>
      {!admin && <div className="grp-lock" role="note"><Icon n="ban" size={15}/><span><b>მხოლოდ ნახვა.</b> AI ცოდნას არედაქტირებს ადმინისტრატორი. მიმდინარე როლი — {permsOf(role).label}.</span></div>}
      <div className="grp-tools kb-tools">
        <div className="search-inp">
          <span className="si"><Icon n="search" size={14}/></span>
          <input value={q} type="search" aria-label="ცოდნაში ძებნა" onChange={e => setQ(e.target.value)} placeholder="ძებნა ტექსტით, ადამიანით ან თიქეთით…"/>
        </div>
        <div className="kb-flt" role="group" aria-label="წყარო">
          {[['all', 'ყველა'], ['conv', 'საუბრიდან'], ['ticket', 'თიქეთიდან'], ['manual', 'ხელით']].map(([k, l]) => (
            <button key={k} className={'f-btn' + (f === k ? ' has-value' : '')} aria-pressed={f === k} onClick={() => setF(k)}>{l}<span className="dt-n">{k === 'all' ? base.length : base.filter(e => e.src === k).length}</span></button>
          ))}
        </div>
        <button className="tb-btn primary" disabled={!admin || add !== null} onClick={() => setAdd('')}><Icon n="plus" size={13}/> ჩანაწერი</button>
      </div>
      {add !== null && (
        <div className="kb-row kb-edit">
          <label className="kb-el" htmlFor="kb-new">ახალი ჩანაწერი</label>
          <textarea id="kb-new" className="inp" rows={2} autoFocus value={add} onChange={e => setAdd(e.target.value)} placeholder="მაგ. სტუდენტური გამოკითხვების შაბლონს ნინო მათიაშვილი ინახავს."/>
          <div className="kb-eacts">
            <button className="tb-btn outline sm" onClick={() => setAdd(null)}>გაუქმება</button>
            <button className="tb-btn primary sm" disabled={add.trim().length < 3} onClick={saveAdd}><Icon n="check" size={12}/> დამატება</button>
          </div>
        </div>
      )}
      <div role="list" className="kb-list">
        {list.map(e => {
          const s = KB_SRC[e.src] || KB_SRC.manual, u = e.who && userById(e.who);
          if (edit && edit.id === e.id) return (
            <div key={e.id} className="kb-row kb-edit" role="listitem">
              <label className="kb-el" htmlFor={'kb-' + e.id}>ჩანაწერის რედაქტირება</label>
              <textarea id={'kb-' + e.id} className="inp" rows={2} autoFocus value={edit.text} onChange={ev => setEdit({ id: e.id, text: ev.target.value })}
                onKeyDown={ev => { if (ev.key === 'Escape') { ev.stopPropagation(); setEdit(null); } }}/>
              <div className="kb-eacts">
                <button className="tb-btn outline sm" onClick={() => setEdit(null)}>გაუქმება</button>
                <button className="tb-btn primary sm" disabled={edit.text.trim().length < 3} onClick={saveEdit}><Icon n="check" size={12}/> შენახვა</button>
              </div>
            </div>
          );
          return (
            <div key={e.id} className="kb-row" role="listitem">
              <span className={'kb-ic ' + e.src} aria-hidden="true"><Icon n={s.icon} size={14}/></span>
              <div className="kb-main">
                <p className="kb-tx">{e.text}</p>
                <div className="kb-meta">
                  <span className={'kb-src ' + e.src}>{s.label}</span>
                  {e.ref ? <button className="kb-ref mono" onClick={() => goRef(e.ref)}>{e.ref}</button> : null}
                  {u ? <span className="kb-who"><Avatar user={u}/>{u.name}</span> : null}
                  <span className="kb-date">{msFmtD(e.date)}{e.edited ? ' · შესწორდა ' + msFmtD(e.edited) : ''}</span>
                </div>
              </div>
              <div className="kb-acts">
                {del === e.id ? (<>
                  <button className="tb-btn outline sm grp-danger" onClick={() => remove(e)}>წაშლა</button>
                  <button className="tb-btn outline sm" onClick={() => setDel(null)}>არა</button>
                </>) : (<>
                  <button className="tb-btn icon" disabled={!admin} onClick={() => { setDel(null); setEdit({ id: e.id, text: e.text }); }} aria-label={'რედაქტირება: ' + e.text} data-tip="რედაქტირება"><Icon n="pencil" size={14}/></button>
                  <button className="tb-btn icon" disabled={!admin} onClick={() => setDel(e.id)} aria-label={'წაშლა: ' + e.text} data-tip="წაშლა"><Icon n="trash" size={14}/></button>
                </>)}
              </div>
            </div>
          );
        })}
        {!list.length && <div className="shp-empty" style={{ padding: 24 }}>{ql ? 'შედეგი ვერ მოიძებნა' : 'ამ წყაროდან ჩანაწერი ჯერ არ არის'}</div>}
      </div>
      <div className="kb-foot">
        <span>ჩანაწერები ინახება ამ ბრაუზერში (პროტოტიპი). ცვლილება ფიქსირდება Audit Log-ში.</span>
        {admin ? <button className="tb-btn outline sm" onClick={() => { kbReset(); toast('AI ცოდნა დაბრუნდა საწყის ჩანაწერებზე'); }}><Icon n="revert" size={12}/> საწყისი ჩანაწერები</button> : null}
      </div>
    </div>
  );
}

// ---------------------------------------------------------------- Settings › Organization structure
function OrgPanel({ role, onToast }) {
  useVC();
  const admin = !role || role === 'Administrator';
  const [open, setOpen] = useStV(() => new Set(ostNodes.map(n => n.id)));
  const [q, setQ] = useStV('');
  const [form, setForm] = useStV(null); // { id?, parent, name, head, kind }
  const [del, setDel] = useStV(null);
  const toast = (m, o) => onToast && onToast(m, o);
  const people = ostPeople().sort((a, b) => a.name.localeCompare(b.name, 'ka'));
  const pname = (id) => (userById(id) || {}).name || '—';
  const ql = q.trim().toLowerCase();
  const hit = (n) => !ql || (n.name + ' ' + pname(n.head)).toLowerCase().includes(ql);
  const visible = (n) => hit(n) || ostKids(n.id).some(visible);
  const roots = ostKids(null);
  const flip = (id) => setOpen(o => { const s = new Set(o); s.has(id) ? s.delete(id) : s.add(id); return s; });
  const allOpen = ostNodes.filter(n => ostKids(n.id).length).every(n => open.has(n.id));
  const parentsFor = (n) => {
    const h = n.id ? ostHeight(n.id) : 0, sub = n.id ? ostSubtree(n.id) : [];
    return ostNodes.filter(p => !sub.includes(p.id) && ostDepth(p) + 1 + h <= 2);
  };
  const startAdd = (parent) => { setDel(null); setForm({ parent: parent || '', name: '', head: '', kind: 'faculty', isNew: true }); if (parent) setOpen(o => new Set([...o, parent])); };
  const startEdit = (n) => { setDel(null); setForm({ id: n.id, parent: n.parent || '', name: n.name, head: n.head || '', kind: n.kind || 'faculty' }); };
  const fErr = form ? (form.name.trim().length < 2 ? 'შეიყვანე დასახელება' : !form.head ? 'აირჩიე ხელმძღვანელი' : '') : '';
  const save = () => {
    if (fErr) return;
    const p = { name: form.name.trim(), head: form.head, parent: form.parent || null };
    if (!p.parent) p.kind = form.kind;
    if (form.isNew) {
      const id = 'o-' + Date.now();
      ostCommit([...ostNodes, Object.assign({ id, src: 'manual' }, p)]);
      toast('„' + p.name + '“ დაემატა სტრუქტურას');
    } else {
      const old = ostById(form.id);
      ostCommit(ostNodes.map(n => n.id === form.id ? Object.assign({}, n, p) : n));
      const moved = (old.parent || null) !== p.parent;
      toast('„' + p.name + '“ — ' + (moved ? 'გადატანილია: ' + (p.parent ? ostById(p.parent).name : 'ძირეული დონე') : 'შენახულია'));
    }
    setForm(null);
  };
  const remove = (n) => {
    const snap = ostNodes.map(x => Object.assign({}, x));
    ostCommit(ostNodes.filter(x => x.id !== n.id).map(x => x.parent === n.id ? Object.assign({}, x, { parent: n.parent || null }) : x));
    setDel(null);
    toast('„' + n.name + '“ წაიშალა' + (snap.some(x => x.parent === n.id) ? ' — ქვეერთეულები ავიდა ერთი დონით' : ''), { undo: () => ostCommit(snap) });
  };

  const renderForm = (key) => {
    const opts = parentsFor(form);
    return (
      <div key={key} className="ost-form" role="group" aria-label={form.isNew ? 'ახალი ერთეული' : 'ერთეულის რედაქტირება'}>
        <div className="ost-f">
          <label htmlFor="ost-name">დასახელება</label>
          <input id="ost-name" className="inp" autoFocus value={form.name} onChange={e => setForm(Object.assign({}, form, { name: e.target.value }))}
            onKeyDown={e => { if (e.key === 'Enter') save(); if (e.key === 'Escape') { e.stopPropagation(); setForm(null); } }} placeholder="მაგ. ფიზიკის დეპარტამენტი"/>
        </div>
        <div className="ost-f">
          <label htmlFor="ost-head">ხელმძღვანელი</label>
          <USelect id="ost-head" value={form.head} onChange={e => setForm(Object.assign({}, form, { head: e.target.value }))}>
            <option value="">აირჩიე…</option>
            {people.map(u => <option key={u.id} value={u.id}>{u.name}{u.title ? ' — ' + u.title : ''}</option>)}
          </USelect>
        </div>
        <div className="ost-f">
          <label htmlFor="ost-parent">{form.isNew && form.parent ? 'ზედა ერთეული' : 'მდებარეობა (გადატანა)'}</label>
          <USelect id="ost-parent" value={form.parent} onChange={e => setForm(Object.assign({}, form, { parent: e.target.value }))}>
            <option value="">— ძირეული დონე (ფაკულტეტი / სამსახური) —</option>
            {opts.map(p => <option key={p.id} value={p.id}>{'— '.repeat(ostDepth(p)) + p.name}</option>)}
          </USelect>
        </div>
        {!form.parent ? (
          <div className="ost-f">
            <label htmlFor="ost-kind">ტიპი</label>
            <USelect id="ost-kind" value={form.kind} onChange={e => setForm(Object.assign({}, form, { kind: e.target.value }))}>
              <option value="faculty">ფაკულტეტი</option>
              <option value="service">სამსახური</option>
            </USelect>
          </div>
        ) : null}
        <div className="ost-facts">
          {fErr ? <span className="ost-err">{fErr}</span> : <span className="ost-hint">{form.parent ? (ostDepth(ostById(form.parent)) === 0 ? 'იქნება დეპარტამენტი' : 'იქნება ერთეული') : 'იქნება ძირეული დონე'}</span>}
          <button className="tb-btn outline sm" onClick={() => setForm(null)}>გაუქმება</button>
          <button className="tb-btn primary sm" disabled={!!fErr} onClick={save}><Icon n="check" size={12}/> {form.isNew ? 'დამატება' : 'შენახვა'}</button>
        </div>
      </div>
    );
  };

  const rows = [];
  const walk = (n, depth) => {
    if (!visible(n)) return;
    const kids = ostKids(n.id).filter(visible);
    const isOpen = kids.length > 0 && (open.has(n.id) || !!ql);
    const mem = ostPeopleIn(n.id);
    const editing = form && !form.isNew && form.id === n.id;
    rows.push(
      <div key={n.id} className={'ost-row d' + depth + (editing ? ' editing' : '')} role="treeitem" aria-level={depth + 1} aria-expanded={kids.length ? isOpen : undefined}>
        <div className="ost-name" style={{ paddingLeft: 12 + depth * 26 }}>
          {kids.length ? <button className={'org-chev' + (isOpen ? ' on' : '')} aria-label={(isOpen ? 'ჩაკეცვა: ' : 'ჩაშლა: ') + n.name} onClick={() => flip(n.id)}><Icon n="chev" size={13}/></button> : <span className="ost-sp"/>}
          <span className="ost-nt"><b>{n.name}</b>
            <span className="ost-nm"><span className={'ost-kind k' + depth}>{ostKindLabel(n)}</span><span className="ost-src">{n.src === 'sso' ? 'SSO' : 'ხელით დამატებული'}</span></span></span>
        </div>
        <div className="ost-head">{n.head ? <><Avatar user={n.head}/><span><b>{pname(n.head)}</b><small>ხელმძღვანელი</small></span></> : <span className="vc-miss req">ხელმძღვანელი არ არის</span>}</div>
        <div className="ost-mem">{mem.length ? <><AvatarStack ids={mem} max={4}/><small>{mem.length} თანამშრომელი</small></> : <small className="ost-none">—</small>}</div>
        <div className="ost-acts">
          {del === n.id ? (<>
            <button className="tb-btn outline sm grp-danger" onClick={() => remove(n)}>წაშლა</button>
            <button className="tb-btn outline sm" onClick={() => setDel(null)}>არა</button>
          </>) : (<>
            {depth < 2 ? <button className="tb-btn icon" disabled={!admin} onClick={() => startAdd(n.id)} aria-label={'ქვეერთეულის დამატება: ' + n.name} data-tip={depth === 0 ? 'დეპარტამენტის დამატება' : 'ერთეულის დამატება'}><Icon n="plus" size={14}/></button> : <span className="ost-sp"/>}
            <button className="tb-btn icon" disabled={!admin} onClick={() => startEdit(n)} aria-label={'რედაქტირება, გადატანა, ხელმძღვანელი: ' + n.name} data-tip="სახელი, ხელმძღვანელი, გადატანა"><Icon n="pencil" size={14}/></button>
            <button className="tb-btn icon" disabled={!admin} onClick={() => { setForm(null); setDel(n.id); }} aria-label={'წაშლა: ' + n.name} data-tip="წაშლა"><Icon n="trash" size={14}/></button>
          </>)}
        </div>
      </div>
    );
    if (del === n.id && ostKids(n.id).length) rows.push(<div key={n.id + '-dw'} className="ost-warn" role="alert"><Icon n="info" size={13}/>„{n.name}“-ის {ostKids(n.id).length} ქვეერთეული ავა ერთი დონით — {n.parent ? '„' + ostById(n.parent).name + '“-ში' : 'ძირეულ დონეზე'}.</div>);
    if (editing) rows.push(renderForm(n.id + '-f'));
    if (isOpen) kids.forEach(k => walk(k, depth + 1));
    if (form && form.isNew && form.parent === n.id) rows.push(renderForm(n.id + '-nf'));
  };
  roots.forEach(r => walk(r, 0));

  return (
    <div className="card ost-card">
      <SecHead title="ორგანიზაციული სტრუქტურა" sub={ostNodes.length + ' ერთეული · საწყისი მონაცემები SSO-დან'}/>
      <div className="grp-info">
        <Icon n="org" size={15}/>
        <span><b>ფაკულტეტი / სამსახური → დეპარტამენტი → ერთეული</b>, თითოეულს თავისი ხელმძღვანელით. საწყისი ხე აწყობილია SSO-ს მონაცემებით (სტრუქტურული ერთეული + უშუალო ხელმძღვანელი). AI ასისტენტი ამ ხით სთავაზობს შემსრულებელს და ამოწმებს, ვისთვის შეიძლება თიქეთის შექმნა. „უფროსი / დეკანი“ როლის ხილვადობა უცვლელად მუშაობს.</span>
      </div>
      {!admin && <div className="grp-lock" role="note"><Icon n="ban" size={15}/><span><b>მხოლოდ ნახვა.</b> სტრუქტურას ცვლის ადმინისტრატორი. მიმდინარე როლი — {permsOf(role).label}.</span></div>}
      <div className="grp-tools">
        <div className="search-inp">
          <span className="si"><Icon n="search" size={14}/></span>
          <input value={q} type="search" aria-label="სტრუქტურაში ძებნა" onChange={e => setQ(e.target.value)} placeholder="ძებნა ერთეულით ან ხელმძღვანელით…"/>
        </div>
        <button className="tb-btn outline" onClick={() => setOpen(allOpen ? new Set() : new Set(ostNodes.map(n => n.id)))} aria-pressed={allOpen}><Icon n={allOpen ? 'chevUp' : 'chevDown'} size={13}/> {allOpen ? 'ყველას ჩაკეცვა' : 'ყველას ჩაშლა'}</button>
        <button className="tb-btn primary" disabled={!admin} onClick={() => startAdd('')}><Icon n="plus" size={13}/> ფაკულტეტი / სამსახური</button>
      </div>
      <div className="ost-hd" aria-hidden="true"><span>ერთეული</span><span>ხელმძღვანელი</span><span>თანამშრომლები (SSO)</span><span/></div>
      <div role="tree" aria-label="ორგანიზაციული სტრუქტურა" className="ost-tree">
        {form && form.isNew && !form.parent ? renderForm('root-nf') : null}
        {rows}
        {!rows.length && <div className="shp-empty" style={{ padding: 24 }}>{ql ? 'შედეგი ვერ მოიძებნა' : 'სტრუქტურა ცარიელია'}</div>}
      </div>
      <div className="kb-foot">
        <span>ცვლილებები ინახება ამ ბრაუზერში (პროტოტიპი). რეალურ სისტემაში SCIM სინქი ახალ თანამშრომლებს ავტომატურად დაამატებს.</span>
        {admin ? <button className="tb-btn outline sm" onClick={() => { ostReset(); setForm(null); setDel(null); toast('სტრუქტურა თავიდან აიწყო SSO-ს მონაცემებით'); }}><Icon n="revert" size={12}/> SSO-დან თავიდან</button> : null}
      </div>
    </div>
  );
}

Object.assign(window, { VC_MODE_LABEL: { claude: 'Claude', gemini: 'Gemini', hybrid: 'ჰიბრიდი (Claude + Gemini)' }, VoiceConv, VcModesCard, VcAgentModel, KnowledgePanel, OrgPanel, kbLearnFromTicket, ostSuggest, ostChain, ostMembers, vcPersona,
  UTMS_KB: () => kbList, UTMS_ORG: () => ostNodes, UTMS_VOICE_MODES: () => vcModes });
