// UTMS — Messenger store + James Bond agent logic (shared by mini panel and expanded page)

const MS_ME = 'u1';
const MS_JB = { id: 'jb', name: 'ჯეიმს ბონდი', short: 'ბონდი', sub: 'AI აგენტი · 007' };
const MS_LABEL = 'AI · Messenger';
const MS_MENTION_RE = /@(ბონდ|ჯეიმს|james|bond|007)/i;
const msNow = () => { const d = new Date(); return String(d.getHours()).padStart(2, '0') + ':' + String(d.getMinutes()).padStart(2, '0'); };
const msToday = () => { try { return arToday(); } catch (e) { return new Date().toISOString().slice(0, 10); } };
const msPlus = (iso, n) => { const d = new Date(iso); d.setDate(d.getDate() + n); return d.toISOString().slice(0, 10); };
const msFmtD = (iso) => { if (!iso) return '—'; const [y, m, d] = iso.split('-'); return d + '.' + m + '.' + y.slice(2); };
const msFirst = (uid) => { const u = userById(uid); return u ? u.name.split(' ')[0] : ''; };

const MS_STEMS = { u2: ['გიორგ'], u3: ['ნინო'], u4: ['ლევან'], u5: ['ანას', 'ანასთ', 'ანა '], u6: ['დავით'] };
function msUserIn(text) {
  const low = ' ' + text.toLowerCase() + ' ';
  for (const id in MS_STEMS) if (MS_STEMS[id].some(s => low.includes(s))) return id;
  return null;
}

const MS = { v: 0, listeners: new Set(), seq: 100, active: null, threads: {}, order: [], created: [] };
const msEmit = () => { MS.v++; MS.listeners.forEach(f => f(MS.v)); };
function useMS() {
  const [, set] = React.useState(0);
  React.useEffect(() => { MS.listeners.add(set); return () => MS.listeners.delete(set); }, []);
  return MS;
}
function msPush(tid, m) {
  const th = MS.threads[tid]; if (!th) return null;
  const msg = Object.assign({ id: 'm' + (++MS.seq), at: msNow() }, m);
  th.msgs.push(msg); th.ts = MS.seq;
  if (MS.active !== tid && m.from !== MS_ME) th.unread = (th.unread || 0) + 1;
  msEmit();
  return msg;
}
const msRead = (tid) => { const th = MS.threads[tid]; if (th && th.unread) { th.unread = 0; msEmit(); } };
const msUnread = () => MS.order.reduce((a, id) => a + (MS.threads[id].unread || 0), 0);

// ---------------------------------------------------------------- seed
(function seed() {
  const T = (id, user, online, msgs, extra) => { MS.threads[id] = Object.assign({ id, kind: 'dm', user, online, msgs: msgs.map((m, i) => Object.assign({ id: id + 's' + i }, m)), unread: 0 }, extra || {}); MS.order.push(id); };
  MS.threads.jb = { id: 'jb', kind: 'agent', msgs: [
    { id: 'jb0', from: 'jb', at: '09:02', text: 'დილა მშვიდობისა, თამარ. მე ვარ ბონდი — **ჯეიმს ბონდი**. ვუსმენ ვოისებს, ვკითხულობ ჩატებს და ზარის ჩანაწერებიდან ვადგენ თიქეთებს. ნებისმიერ ჩატში მომნიშნე **@ბონდი** და იქვე ჩავასწორებ ამოცანას ან მოგაწვდი სტატისტიკას.', chips: ['მოუსმინე გიორგის ვოისს და შეადგინე თასქი', 'ნინოსთან რაც ვილაპარაკეთ, შეადგინე თასქი', 'ჩემი გუნდის სტატისტიკა'] },
    { id: 'jb1', from: 'jb', at: 'გუშინ', log: true, text: 'შევქმენი თიქეთი ლევანთან ზარის ჩანაწერიდან.', task: 'FAC-2025-0203' },
  ], unread: 0 };
  MS.order.push('jb');
  T('u2', 'u2', true, [
    { from: 'u2', at: '10:12', text: 'თამარ, კონფერენციის ქეითერინგზე სამი შემოთავაზება მოვიდა.' },
    { from: MS_ME, at: '10:14', text: 'კარგია. დეტალები გამომიგზავნე, დღეს ვნახავ.' },
    { from: 'u2', at: '10:21', voice: { dur: 42, transcript: 'თამარ, ქეითერინგზე სამი კომპანიიდან მივიღე ფასები. საუკეთესოა „სუფრა კეიტერინგი“ — 150 მონაწილეზე 4 300 ლარი. გთხოვ, 15 ნოემბრამდე დავამტკიცოთ, თორემ თარიღს ვერ დაგვიჯავშნიან. ხელშეკრულებას ანა მოამზადებს.' },
      draft: { title: 'ქეითერინგის კონტრაქტორის შერჩევა — AI კონფერენცია', priority: 'high', due: '2025-11-15', budget: 4300, space: 'FAC.CS', owner: 'u2', stakeholders: ['u5'], parent: 'FAC-2025-0184', kpi: { label: 'მონაწილე', base: 0, target: 150, current: 0 }, desc: '3 შემოთავაზებიდან რეკომენდებულია „სუფრა კეიტერინგი“ (150 მონაწ. · 4 300 ₾). დამტკიცების ბოლო ვადა — 15.11. ხელშეკრულებას ამზადებს ანა ჭელიძე.' } },
  ], { unread: 2 });
  T('u3', 'u3', true, [
    { from: 'u3', at: '09:40', text: 'სილაბუსების გამოკითხვის შედეგები მზადაა — 412 პასუხი.' },
    { from: MS_ME, at: '09:44', text: 'სუპერ. დეკანატისთვის მოკლე ანგარიში გვჭირდება, პარასკევამდე მოასწრებ?' },
    { from: 'u3', at: '09:46', text: 'კი, მაგრამ ანალიტიკისთვის დავითის დახმარება დამჭირდება, განსაკუთრებით CS ფაკულტეტზე.' },
    { from: MS_ME, at: '09:47', text: 'შევუთანხმდები. პრიორიტეტი — CS და BIZ ფაკულტეტები.' },
  ], { chatDraft: { title: 'გამოკითხვის ანგარიში დეკანატისთვის — სილაბუსები', priority: 'med', due: 7, space: 'FAC.CS', owner: 'u3', stakeholders: ['u6', 'g-deans'], kpi: { label: 'გაანალიზებული პასუხი', base: 0, target: 412, current: 0 }, desc: 'ჩატიდან: 412 პასუხის ანალიზი, მოკლე ანგარიში დეკანატისთვის პარასკევამდე. პრიორიტეტი — CS და BIZ ფაკულტეტები. ანალიტიკაში ეხმარება დავით კიკნაძე.' } });
  T('u4', 'u4', false, [
    { from: MS_ME, at: 'გუშინ', call: { dur: 312, recorded: true } },
    { from: 'jb', at: 'გუშინ', text: 'ზარის ჩანაწერიდან შევადგინე თიქეთი და შევავსე დეტალები.', task: 'FAC-2025-0203' },
    { from: 'u4', at: 'გუშინ', text: 'მადლობა, ბიუჯეტს ხვალ გადავხედავ.' },
  ]);
  T('u6', 'u6', true, [
    { from: 'u6', at: 'ორშ', text: 'NSF-ის განაცხადზე რეცენზენტების კომენტარები მოვიდა, ხვალ შევხვდეთ?' },
    { from: MS_ME, at: 'ორშ', text: 'კი, 11:00 მომწონს.' },
  ]);
  T('u5', 'u5', false, [
    { from: 'u5', at: 'პარ', text: 'ხელშეკრულებების შაბლონები განვაახლე, საერთო ფოლდერშია.' },
  ]);
  MS.threads.gconf = { id: 'gconf', kind: 'group', title: 'AI კონფერენციის გუნდი', members: ['u2', 'u4', 'u5'], online: true, unread: 1, msgs: [
    { id: 'gc0', sys: true, from: MS_ME, at: 'ორშ', text: 'თამარმა შექმნა ჯგუფი' },
    { id: 'gc1', from: 'u4', at: '08:55', text: 'სპიკერების სია დავამტკიცე, დღეს გავუგზავნი მოსაწვევებს.' },
    { id: 'gc2', from: 'u5', at: '09:10', text: 'ქეითერინგის ხელშეკრულების შაბლონი მზადაა, ველოდები კონტრაქტორის შერჩევას.' },
  ] };
  MS.order.splice(2, 0, 'gconf');
  MS.threads.u2.callScript = [
    { who: 'u2', t: 'ქეითერინგის ფასები შევადარე, „სუფრა“ ყველაზე ხელსაყრელია.' },
    { who: MS_ME, t: 'მენიუში ვეგეტარიანული ვარიანტიც უნდა იყოს, დაახლოებით 20%.' },
    { who: 'u2', t: 'კარგი, დავაზუსტებ. დეგუსტაცია 10 ნოემბერს შეგვიძლია.' },
    { who: MS_ME, t: 'მოდი, თიქეთი გავაკეთოთ — შენ ხარ პასუხისმგებელი, ვადა 12 ნოემბერი.' },
  ];
  MS.threads.u2.callDraft = { title: 'ქეითერინგის დეგუსტაცია და მენიუს დაზუსტება', priority: 'med', due: '2025-11-12', space: 'FAC.CS', owner: 'u2', stakeholders: ['u5'], parent: 'FAC-2025-0184', budget: 0, kpi: { label: 'დამტკიცებული მენიუ', base: 0, target: 1, current: 0 }, desc: 'ზარიდან: დეგუსტაცია 10.11; მენიუში ~20% ვეგეტარიანული პოზიცია; პასუხისმგებელი — გიორგი ჯანელიძე; ვადა 12.11.' };
})();
const MS_GENERIC_SCRIPT = (uid) => [
  { who: uid, t: 'მოკლედ მოგიყვები სად ვართ: ძირითადი ნაწილი დასრულებულია.' },
  { who: MS_ME, t: 'რა გვაკლია დასასრულებლად?' },
  { who: uid, t: 'ორი დამტკიცება და ბიუჯეტის საბოლოო ციფრი.' },
  { who: MS_ME, t: 'გავაკეთოთ თიქეთი, ვადა — ერთი კვირა.' },
];
// the messenger history says Bond made FAC-2025-0203 from the call with u4 — mark it as an AI ticket
(function seedAiTickets() {
  const t203 = (window.UTMS_TASKS || []).find(t => t.uid === 'FAC-2025-0203');
  if (t203 && !t203.aiSource) t203.aiSource = { via: 'messenger', kind: 'call', thread: 'u4', label: MS_LABEL, at: 'გუშინ',
    record: msSnapRecord({ kind: 'call', thread: 'u4' }), edited: true,
    extracted: { title: t203.title, owner: t203.owner, end: t203.end, priority: t203.priority, budget: t203.budget || 0, desc: t203.desc || '' } };
})();

function msNewThread(members, title) {
  if (members.length === 1) {
    const id = members[0];
    if (!MS.threads[id]) { MS.threads[id] = { id, kind: 'dm', user: id, online: true, msgs: [], unread: 0 }; MS.order.push(id); }
    MS.threads[id].ts = ++MS.seq; msEmit(); return id;
  }
  const id = 'g' + (++MS.seq);
  MS.threads[id] = { id, kind: 'group', title: title || members.map(msFirst).join(', '), members, online: true, msgs: [], unread: 0 };
  MS.order.push(id);
  msPush(id, { sys: true, from: MS_ME, text: 'თამარმა შექმნა ჯგუფი · ' + (members.length + 1) + ' წევრი' });
  return id;
}

// ---------------------------------------------------------------- task creation (adds AI · Messenger label)
function msNextUid(space) {
  const pre = (space || 'ADM').split('.')[0];
  const yr = msToday().slice(0, 4);
  let n = UTMS_TASKS.filter(t => t.uid.startsWith(pre + '-' + yr)).length + 41 + MS.created.length, uid;
  do { uid = pre + '-' + yr + '-' + String(n++).padStart(4, '0'); } while (UTMS_TASKS.some(t => t.uid === uid));
  return uid;
}
function msSnapRecord(src) {
  const th = MS.threads[src.thread]; if (!th) return null;
  if (src.kind === 'voice') { const m = src.msg || msFromVoice(src.thread); return m ? { from: m.from, at: m.at, dur: m.voice.dur, transcript: m.voice.transcript } : null; }
  if (src.kind === 'call') { const c = [...th.msgs].reverse().find(m => m.call); return { at: c ? c.at : msNow(), dur: c ? c.call.dur : 0, lines: (th.callScript || MS_GENERIC_SCRIPT(th.user)).map(l => ({ from: l.who, text: l.t })) }; }
  return { msgs: th.msgs.filter(m => m.text && !m.sys && m.from !== 'jb').slice(-8).map(m => ({ from: m.from, at: m.at, text: m.text })) };
}
// AI თიქეთის უფლება — ადმინის წესები (პარამეტრები › მომხმარებლები › AI თიქეთები).
// DM-ში ადრესატი თანამოსაუბრეა, ჯგუფურ ჩატში — ყველა წევრი.
function msAiTargets(tid) { const th = MS.threads[tid]; if (!th || th.kind === 'agent') return []; return th.kind === 'group' ? th.members : [th.user]; }
const MS_SRC_FROM = { chat: 'ჩატიდან', voice: 'ვოისიდან', call: 'ზარიდან', detail: 'თიქეთის დეტალურიდან', conv: 'ხმოვანი საუბრიდან' };
// why `who` may not create an AI ticket from `src` for `targets` (null → allowed)
function aiDenyFor(who, src, targets) {
  if (!aiIsCreator(who)) return 'AI თიქეთის შექმნის უფლება არ გაქვს — ადმინისტრატორს მენეჯერად არ მოუნიშნიხარ.';
  if (src && !aiCanSrc(who, src)) return MS_SRC_FROM[src] + ' AI თიქეთის შექმნის უფლება არ გაქვს. წყაროებს ანიჭებს ადმინისტრატორი.';
  const miss = (targets || []).filter(u => !aiRuleFor(who, u));
  if (!miss.length) return null;
  return (miss.length > 1 ? 'ამ ადრესატებისთვის' : 'ამ ადრესატისთვის') + ' AI თიქეთის შექმნის უფლება არ გაქვს: ' + miss.map(u => (userById(u) || {}).name || u).join(', ') + '. უფლებას ანიჭებს ადმინისტრატორი.';
}
function msAiDeny(tid, src) {
  return aiDenyFor(MS_ME, src, msAiTargets(tid));
}
// mode 'draft' (default): lands in დრაფტები; mode 'ticket': goes straight into the flow — შესრულების მოლოდინში
function msCreateTask(d, src, mode) {
  const asTicket = mode === 'ticket';
  const today = msToday();
  const end = typeof d.due === 'number' ? msPlus(today, d.due) : (d.due || msPlus(today, 7));
  const t = {
    uid: msNextUid(d.space), title: d.title, space: d.space || 'ADM', status: asTicket ? 'pending' : 'draft', priority: d.priority || 'med',
    owner: d.owner || src.user || MS_ME, curator: src.by || MS_ME, stakeholders: d.stakeholders || [],
    start: today < end ? today : end, end, budget: d.budget || 0, spent: 0,
    kpi: d.kpi || { label: 'შედეგი', base: 0, target: 1, current: 0 },
    tags: [MS_LABEL], progress: 0, parent: null, hasChildren: false, desc: d.desc || '',
    draft: asTicket ? undefined : { updated: today, author: src.by || MS_ME, missing: [] },
    aiSource: { via: src.via || 'messenger', from: src.from, by: src.by, kind: src.kind, thread: src.thread, label: MS_LABEL, at: msNow(), record: src.record || msSnapRecord(src), extracted: { title: d.title, owner: d.owner || src.user || MS_ME, end, priority: d.priority || 'med', budget: d.budget || 0, desc: d.desc || '' } },
  };
  UTMS_TASKS.unshift(t);
  try { window.okAttach && window.okAttach(t); } catch (e) {} // org knowledge: suggested strategy link
  try { seedTask(t); logAdd(t, 'ai', (asTicket ? 'თიქეთი' : 'დრაფტი') + ' შექმნა ჯეიმს ბონდმა — ' + (src.from ? 'თიქეთის დეტალურიდან (' + src.from + ') · ' : '') + ({ voice: 'ვოის მესიჯიდან', chat: 'ჩატის საუბრიდან', call: 'ზარის ჩანაწერიდან', conv: 'ხმოვანი საუბრიდან — შეთანხმება გადასცა თიქეთის AI-ს' }[src.kind] || 'მესენჯერიდან')); } catch (e) {}
  MS.created.unshift({ uid: t.uid, thread: src.thread, kind: src.kind, at: msNow() });
  return t;
}
const MS_SRC = { voice: 'ვოის მესიჯიდან', chat: 'ჩატის საუბრიდან', call: 'ზარის ჩანაწერიდან', conv: 'ხმოვანი საუბრიდან' };
// Posts the card to the employee chat (hyperlink) and logs it into Bond's thread
function msAnnounce(t, tid, kind, fromBondThread) {
  const th0 = MS.threads[tid];
  const who = th0.kind === 'group' ? '„' + th0.title + '“-' : msFirst(th0.user) + 'ს';
  const what = t.status === 'draft' ? 'დრაფტი' : 'თიქეთი';
  msPush(tid, { from: 'jb', text: 'შევქმენი ' + what + ' ' + MS_SRC[kind] + ' და შევავსე დეტალები.', task: t.uid });
  if (!fromBondThread) msPush('jb', { from: 'jb', log: true, text: 'შევქმენი ' + what + ' ' + who + 'თან ' + MS_SRC[kind] + '.', task: t.uid });
}

// ---------------------------------------------------------------- Bond brain
const MS_UID_RE = /[A-Za-z]{3}-20\d\d-\d{4}(?:\.\d+)?/;
const msHas = (low, ws) => ws.some(w => low.includes(w));
function msLastTaskIn(tid) {
  const th = MS.threads[tid]; if (!th) return null;
  for (let i = th.msgs.length - 1; i >= 0; i--) if (th.msgs[i].task) return th.msgs[i].task;
  return null;
}
function msStats(uid) {
  const list = uid ? UTMS_TASKS.filter(t => involves(t, uid)) : UTMS_TASKS;
  const today = msToday();
  const by = {}; list.forEach(t => { by[t.status] = (by[t.status] || 0) + 1; });
  const over = list.filter(t => t.end < today && !['approved', 'draft'].includes(t.status)).length;
  const aiN = UTMS_TASKS.filter(t => (t.tags || []).includes(MS_LABEL)).length;
  return { total: list.length, by, over, aiN };
}
function msFromVoice(tid) {
  const th = MS.threads[tid]; if (!th) return null;
  for (let i = th.msgs.length - 1; i >= 0; i--) { const m = th.msgs[i]; if (m.voice && m.from !== MS_ME) return m; }
  return null;
}
function msChatDraft(tid) {
  const th = MS.threads[tid];
  if (th.chatDraft) return th.chatDraft;
  const last = th.msgs.filter(m => m.text && !m.sys && m.from !== 'jb' && !m.voice && !MS_MENTION_RE.test(m.text)).slice(-3);
  if (!last.length) return null;
  const base = (last[0] && last[0].text) || 'ჩატიდან';
  return { title: base.replace(/[.?!].*$/, '').slice(0, 60), priority: 'med', due: 7, space: 'ADM', owner: th.user || th.members[0], stakeholders: th.members ? th.members.slice(1) : [], desc: 'ჩატიდან: ' + last.map(m => (m.from === MS_ME ? 'თამარ' : msFirst(m.from)) + ': ' + m.text).join(' / ') };
}
// returns {text, task?, chips?} and may mutate data. ctx.tid = thread where it was asked
function msBond(raw, ctx) {
  const low = ' ' + raw.toLowerCase() + ' ';
  const inBond = ctx.tid === 'jb';
  const cth = MS.threads[ctx.tid];
  const who = msUserIn(raw) || (inBond || cth.kind === 'group' ? null : cth.user);
  const wantsTask = msHas(low, ['თასქ', 'ამოცან', 'თიქეთ', 'შეადგინ', 'შექმენ']);
  const target = (raw.match(MS_UID_RE) || [])[0] || msLastTaskIn(ctx.tid) || (MS.created[0] || {}).uid;
  const T = target && UTMS_TASKS.find(t => t.uid === target);

  if (wantsTask && msHas(low, ['ვოის', 'ხმოვან', 'მოუსმინ', 'აუდიო'])) {
    if (!who) return { text: 'რომლის ვოისი მოვისმინო? დამიწერე სახელი — მაგ. „მოუსმინე გიორგის ვოისს“.' };
    const dv = msAiDeny(who, 'voice'); if (dv) return { text: dv };
    const v = msFromVoice(who);
    if (!v) return { text: msFirst(who) + 'სთან ჩატში ვოის მესიჯი ვერ ვიპოვე.' };
    const t = msCreateTask(v.draft || { title: v.voice.transcript.slice(0, 60), owner: who, desc: v.voice.transcript }, { kind: 'voice', thread: who, user: who, msg: v });
    msAnnounce(t, who, 'voice', inBond);
    return { text: 'მოვისმინე ' + msFirst(who) + 'ს ვოისი (' + v.voice.dur + ' წმ). თიქეთი შექმნილია და ბმული გავუგზავნე ჩატში.', task: t.uid };
  }
  if (wantsTask && cth.kind === 'group') {
    const dg = msAiDeny(ctx.tid, 'chat'); if (dg) return { text: dg };
    const gd = msChatDraft(ctx.tid);
    if (!gd) return { text: 'ჩატში ჯერ სათქმელი არაფერია — ჯერ ისაუბრეთ და მერე შევადგენ თიქეთს.' };
    const t = msCreateTask(gd, { kind: 'chat', thread: ctx.tid, user: cth.members[0] });
    msAnnounce(t, ctx.tid, 'chat');
    return { text: 'წავიკითხე ჯგუფის მიმოწერა და შევადგინე თიქეთი — შემსრულებელი ' + msFirst(t.owner) + ', დანარჩენი წევრები ჩართულ მხარეებად.' };
  }
  if (wantsTask && (msHas(low, ['ვილაპარაკ', 'ჩატ', 'საუბრ', 'მიმოწერ', 'ეხლა', 'ახლა']) || !inBond)) {
    if (!who) return { text: 'რომელი ჩატიდან შევადგინო? მაგ. „ნინოსთან რაც ვილაპარაკეთ, შეადგინე თასქი“.' };
    if (!MS.threads[who]) return { text: msFirst(who) + 'სთან ჩატი ჯერ არ გაქვს.' };
    const dc = msAiDeny(who, 'chat'); if (dc) return { text: dc };
    const cd = msChatDraft(who);
    if (!cd) return { text: 'ჩატში ჯერ სათქმელი არაფერია — ჯერ ისაუბრეთ და მერე შევადგენ თიქეთს.' };
    const t = msCreateTask(cd, { kind: 'chat', thread: who, user: who });
    msAnnounce(t, who, 'chat', inBond);
    return { text: 'წავიკითხე ' + msFirst(who) + 'სთან მიმოწერა და შევადგინე თიქეთი' + (inBond ? ' — ბმული ჩატშიც გავუგზავნე.' : '.'), task: inBond ? t.uid : null };
  }
  if (T && msHas(low, ['ვადა', 'გადაწი', 'გადაიტან', 'დღით'])) {
    const n = (raw.replace(MS_UID_RE, '').match(/\d+/) || [])[0];
    const days = n ? parseInt(n, 10) : 7;
    const old = T.end; T.end = msPlus(T.end, days);
    try { logAdd(T, 'ai', 'ვადა ' + msFmtD(old) + ' → ' + msFmtD(T.end) + ' (ბონდი, მესენჯერი)'); } catch (e) {}
    return { text: 'ვადა გადავიტანე: ' + msFmtD(old) + ' → **' + msFmtD(T.end) + '**.', task: T.uid };
  }
  if (T && msHas(low, ['პრიორიტეტ', 'სასწრაფ', 'მაღალ', 'დაბალ'])) {
    const p = msHas(low, ['დაბალ']) ? 'low' : 'high';
    T.priority = p;
    try { logAdd(T, 'ai', 'პრიორიტეტი → ' + p + ' (ბონდი, მესენჯერი)'); } catch (e) {}
    return { text: 'პრიორიტეტი შევცვალე — **' + (p === 'high' ? 'მაღალი' : 'დაბალი') + '**.', task: T.uid };
  }
  if (T && msHas(low, ['მიანიჭ', 'შემსრულებ', 'გადააბარ']) && msUserIn(raw)) {
    const u = msUserIn(raw); T.owner = u;
    try { logAdd(T, 'ai', 'შემსრულებელი → ' + userById(u).name + ' (ბონდი)'); } catch (e) {}
    return { text: 'შემსრულებლად დავნიშნე ' + userById(u).name + '.', task: T.uid };
  }
  if (T && msHas(low, ['აღწერ', 'დაამატე', 'ჩაწერე'])) {
    const note = raw.replace(/@\S+/g, '').replace(/.*?(დაამატე|ჩაწერე|აღწერაში)\s*:?/i, '').trim();
    T.desc = (T.desc ? T.desc + ' ' : '') + note;
    return { text: 'აღწერას დავამატე: „' + note + '“.', task: T.uid };
  }
  if (msHas(low, ['სტატისტ', 'რამდენ', 'მაჩვენე', 'სტატუს', 'ინფო', 'როგორ არის', 'ვადაგადაც'])) {
    if (T && msHas(low, ['სტატუს', 'როგორ არის']) && !msHas(low, ['გუნდ', 'სტატისტ'])) {
      return { text: '**' + T.title + '** — ' + UTMS_STATUS[T.status].label + ', პროგრესი ' + T.progress + '%, ვადა ' + msFmtD(T.end) + ', ბიუჯეტი ' + fmtMoney(T.spent) + ' / ' + fmtMoney(T.budget) + '.', task: T.uid };
    }
    const s = msStats(msHas(low, ['გუნდ', 'ყველა']) ? null : who);
    const top = Object.keys(s.by).sort((a, b) => s.by[b] - s.by[a]).slice(0, 3).map(k => UTMS_STATUS[k].label + ' — ' + s.by[k]).join(' · ');
    return { stats: s, text: (who && !msHas(low, ['გუნდ', 'ყველა']) ? userById(who).name + ': ' : 'გუნდი: ') + s.total + ' ამოცანა. ' + top + '. ვადაგადაცილებული — **' + s.over + '**. მესენჯერით შექმნილი — ' + s.aiN + '.' };
  }
  if (T && msHas(low, ['გახსენ', 'ბმულ', 'ლინკ'])) return { text: 'აი ბმული:', task: T.uid };
  return { text: 'ამის შესრულება ჯერ არ შემიძლია. სცადე:', chips: inBond
    ? ['მოუსმინე გიორგის ვოისს და შეადგინე თასქი', 'ნინოსთან რაც ვილაპარაკეთ, შეადგინე თასქი', 'ჩემი გუნდის სტატისტიკა']
    : ['@ბონდი შეადგინე თასქი ამ ჩატიდან', '@ბონდი ვადა გადაწიე 3 დღით', '@ბონდი სტატუსი', '@ბონდი სტატისტიკა'] };
}

// user sends a message; Bond answers if in his thread or @mentioned
function msSend(tid, text, extra) {
  msPush(tid, Object.assign({ from: MS_ME, text }, extra || {}));
  const th = MS.threads[tid];
  if (tid === 'jb' || MS_MENTION_RE.test(text)) {
    th.typing = 'jb'; msEmit();
    setTimeout(() => { th.typing = null; let r; try { r = msBond(text, { tid }); } catch (e) { r = { text: 'შეფერხება მოხდა — სცადე თავიდან.' }; } msPush(tid, Object.assign({ from: 'jb' }, r)); }, 900);
  } else if (th.kind !== 'agent' && th.online && !extra) {
    const rp = th.user || th.members[MS.seq % th.members.length];
    setTimeout(() => { th.typing = rp; msEmit(); }, 700);
    setTimeout(() => { th.typing = null; msPush(tid, { from: rp, text: ['მივიღე, მადლობა.', 'გასაგებია, მივხედავ.', 'კარგი, დღესვე გავაკეთებ.'][MS.seq % 3] }); }, 2200);
  }
}
// თიქეთის დეტალურიდან: ბონდი AI თიქეთის იმავე წყაროდან ქმნის ახალს არჩეული ადრესატისთვის.
function msDetailToTask(t, d, by, mode) {
  const s = t.aiSource || {};
  if (aiDenyFor(by, 'detail', [d.owner])) return null;
  const nt = msCreateTask({ title: d.title, owner: d.owner, space: t.space, priority: t.priority, due: 7, desc: d.desc || ('თიქეთიდან ' + t.uid + ': ' + (t.desc || t.title)) },
    { kind: s.kind || 'chat', thread: s.thread, user: d.owner, record: s.record, by, via: 'detail', from: t.uid }, mode);
  try { logAdd(t, 'ai', 'ამ თიქეთიდან ბონდმა შექმნა ' + (mode === 'ticket' ? 'თიქეთი ' : 'დრაფტი ') + nt.uid + ' — ' + ((userById(d.owner) || {}).name || '')); } catch (e) {}
  if (s.thread && MS.threads[s.thread]) msPush('jb', { from: 'jb', log: true, text: 'შევქმენი ' + (mode === 'ticket' ? 'თიქეთი' : 'დრაფტი') + ' თიქეთის დეტალურიდან (' + t.uid + ').', task: nt.uid });
  return nt;
}
function msVoiceToTask(tid, msg, mode) {
  if (msAiDeny(tid, 'voice')) return null;
  const t = msCreateTask(msg.draft || { title: (msg.voice.transcript || 'ვოის მესიჯი').slice(0, 60), owner: MS.threads[tid].user, desc: msg.voice.transcript }, { kind: 'voice', thread: tid, user: MS.threads[tid].user, msg }, mode);
  msAnnounce(t, tid, 'voice');
  return t;
}
function msCallToTask(tid, lines, mode) {
  if (msAiDeny(tid, 'call')) return null;
  const th = MS.threads[tid];
  const d = th.callDraft || { title: 'ზარის შედეგები — ' + userById(th.user).name, priority: 'med', due: 7, space: 'ADM', owner: th.user, desc: 'ზარიდან: ' + lines.map(l => l.t).join(' ') };
  const t = msCreateTask(d, { kind: 'call', thread: tid, user: th.user }, mode);
  msAnnounce(t, tid, 'call');
  return t;
}

// composer „AI თიქეთი“ button: read this chat and make a draft (→ „დრაფტები“) or a ticket (→ ნაკადი)
function msChatToTask(tid, mode) {
  if (msAiDeny(tid, 'chat')) return null;
  const th = MS.threads[tid];
  const d = msChatDraft(tid);
  if (!d) return null;
  const t = msCreateTask(d, { kind: 'chat', thread: tid, user: th.kind === 'group' ? th.members[0] : th.user }, mode);
  msAnnounce(t, tid, 'chat');
  return t;
}

// seed: AI drafts already waiting in „დრაფტები“
(function seedAiDrafts() {
  const n0 = MS.created.length;
  const mk = (d, src, ago, at) => { const t = msCreateTask(d, src, 'draft'); t.draft.updated = msPlus(msToday(), -ago); t.aiSource.at = at; return t; };
  mk({ title: 'ქეითერინგის სამი შეთავაზების შედარება', owner: 'u2', space: 'FAC.CS', due: 9, priority: 'med',
       desc: 'სამი კომპანიის ფასი და მენიუ — შედარება და რეკომენდაცია კონფერენციისთვის.' },
     { kind: 'voice', thread: 'u2', user: 'u2', by: MS_ME }, 0, '10:24');
  const t2 = mk({ title: 'სტუდენტური გამოკითხვის შედეგების ანგარიში', owner: 'u3', space: 'ADM', priority: 'low',
       desc: 'ნინოს შეთავაზება ჩატში: გამოკითხვის შედეგები ერთ ანგარიშად.' },
     { kind: 'chat', thread: 'u3', user: 'u3', by: MS_ME }, 1, 'გუშინ');
  t2.end = null; t2.start = null; t2.aiSource.extracted.end = null;
  mk({ title: 'ლაბორატორიის აღჭურვილობის მიწოდების გრაფიკი', owner: 'u5', space: 'FAC.CS', due: 14, priority: 'high',
       desc: 'ზარიდან: მომწოდებელთან მიწოდების თარიღების შეთანხმება.' },
     { kind: 'call', thread: 'u4', user: 'u5', by: 'u4', via: 'detail', from: 'FAC-2025-0203' }, 2, '2 დღის წინ');
  MS.created.splice(0, MS.created.length - n0);
})();

Object.assign(window, { msNewThread, MS, MS_ME, MS_JB, MS_LABEL, useMS, msPush, msRead, msUnread, msSend, msVoiceToTask, msCallToTask, msChatToTask, msChatDraft, msAiDeny, aiDenyFor, msDetailToTask, MS_SRC_FROM, msFmtD, msFirst, MS_GENERIC_SCRIPT, MS_SRC, msStats });
