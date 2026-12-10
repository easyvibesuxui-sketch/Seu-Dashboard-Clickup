// UTMS — AI ასისტენტი: conversational surface over the whole system
// Intent engine → proposal blocks → confirmed mutation on the real data + undo journal.

const { useState: useStateAi, useEffect: useEffectAi, useRef: useRefAi } = React;

const AI_ME = 'u1';
let AI_SEQ = 0;

// Thinking robot (dotLottie "thinking" segment, frames 271-390). Fetched once, reused.
let AI_BOT_DATA = null;
const aiBotLoad = () => {
  if (!AI_BOT_DATA) AI_BOT_DATA = fetch('lottie/ai-robot.json').then(r => r.json()).catch(() => null);
  return AI_BOT_DATA;
};
function AIThinkBot({ size = 68 }) {
  const host = useRefAi(null);
  const [ok, setOk] = useStateAi(false);
  useEffectAi(() => {
    let anim = null, dead = false;
    aiBotLoad().then(data => {
      if (dead || !data || !window.lottie || !host.current) return;
      anim = window.lottie.loadAnimation({
        container: host.current, renderer: 'svg', loop: true, autoplay: true,
        animationData: data, initialSegment: [271, 390]
      });
      setOk(true);
    });
    return () => { dead = true; if (anim) anim.destroy(); };
  }, []);
  return (
    <span className="aiw-bot" aria-hidden="true" style={{ width: size, height: size }}>
      <span className="aiw-bot-l" ref={host}/>
      {ok ? null : <span className="aiw-bot-fb"><i/><i/><i/></span>}
    </span>
  );
}
const aiNow = () => {
  const d = new Date();
  return `${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`;
};
const aiIso = (d) => d.toISOString().slice(0, 10);
const aiPlus = (iso, days) => { const d = new Date(iso); d.setDate(d.getDate() + days); return aiIso(d); };

// ---------------------------------------------------------------- capabilities
const AI_CAPS = [
  { id: 'create',   icon: 'plus',   title: 'ამოცანის შექმნა',      ex: 'შექმენი ახალი ამოცანა — ზაფხულის სკოლა Data Science, RES, ბიუჯეტი 14000' },
  { id: 'find',     icon: 'search', title: 'ძებნა და ფილტრი',       ex: 'მაჩვენე ყველა შეჩერებული ამოცანა' },
  { id: 'status',   icon: 'checkc', title: 'სტატუსის ცვლილება',     ex: 'დაამტკიცე FAC-2025-0177' },
  { id: 'kpi',      icon: 'flag',   title: 'KPI ფიქსაცია',          ex: 'განაახლე KPI FAC-2025-0184.3 — 90 რეგისტრირებული მონაწილე' },
  { id: 'budget',   icon: 'money',  title: 'ბიუჯეტი და ათვისება',   ex: 'გაზარდე ADM-2026-0021 ბიუჯეტი 30000-მდე' },
  { id: 'split',    icon: 'kanban', title: 'ქვე-ამოცანებად დაშლა',  ex: 'დაშალე RES-2026-0019 ეტაპებად' },
  { id: 'assign',   icon: 'users',  title: 'შემსრულებლის ცვლილება', ex: 'გადააბარე ADM-2026-0014 ნინო მათიაშვილს' },
  { id: 'report',   icon: 'chart',  title: 'ანალიტიკა და ანგარიში', ex: 'ბიუჯეტის ათვისება სივრცეების მიხედვით' },
  { id: 'risk',     icon: 'flag',   title: 'რისკების სკანირება',     ex: 'სად მაქვს რისკი?' },
  { id: 'dates',    icon: 'cal',    title: 'ვადები და კალენდარი',   ex: 'რა ვადები მაქვს 30 დღეში?' },
  { id: 'archive',  icon: 'box',    title: 'არქივი და აღდგენა',      ex: 'აღადგინე არქივიდან FAC-2025-0142' },
  { id: 'export',   icon: 'download', title: 'ექსპორტი',            ex: 'გამოიტანე ანგარიში Excel-ში' },
  { id: 'role',     icon: 'user',   title: 'როლები და წვდომა',       ex: 'გადამრთე კურატორის როლზე' },
  { id: 'day',      icon: 'dash',   title: 'დღის შეჯამება',          ex: 'შემიჯამე დღევანდელი მდგომარეობა' },
];
const AI_SLASH = [
  { c: '/new', cap: 'create' }, { c: '/find', cap: 'find' }, { c: '/status', cap: 'status' },
  { c: '/kpi', cap: 'kpi' }, { c: '/budget', cap: 'budget' }, { c: '/split', cap: 'split' },
  { c: '/assign', cap: 'assign' }, { c: '/report', cap: 'report' }, { c: '/risk', cap: 'risk' },
  { c: '/dates', cap: 'dates' }, { c: '/archive', cap: 'archive' }, { c: '/export', cap: 'export' },
  { c: '/role', cap: 'role' }, { c: '/day', cap: 'day' },
].map(s => Object.assign({}, s, AI_CAPS.find(c => c.id === s.cap)));

// ---------------------------------------------------------------- resolvers
const AI_UID_RE = /[A-Za-z]{3}-20\d\d-\d{4}(?:\.\d+)?/;
function aiTaskFrom(text, ctx) {
  const m = text.match(AI_UID_RE);
  if (m) {
    const t = UTMS_TASKS.find(x => x.uid.toLowerCase() === m[0].toLowerCase());
    if (t) return t;
  }
  const low = text.toLowerCase();
  let best = null, sc = 0;
  UTMS_TASKS.forEach(t => {
    let s = 0;
    (t.title + ' ' + (t.tags || []).join(' ')).toLowerCase().split(/[^\p{L}\d]+/u)
      .forEach(w => { if (w.length > 4 && low.includes(w)) s += w.length; });
    if (s > sc) { sc = s; best = t; }
  });
  if (sc >= 6) return best;
  return ctx && ctx.activeTask ? UTMS_TASKS.find(x => x.uid === ctx.activeTask) || null : null;
}
function aiNums(text) {
  return (text.replace(new RegExp(AI_UID_RE.source, 'g'), '').match(/\d+(?:[.,]\d+)?/g) || [])
    .map(s => parseFloat(s.replace(/,/g, '.'))).filter(n => !isNaN(n));
}
function aiSpaceFrom(text) {
  const low = text.toLowerCase();
  return UTMS_SPACES.find(s => low.includes(s.id.toLowerCase()) || low.includes(s.name.slice(0, 7).toLowerCase())) || null;
}
function aiUserFrom(text) {
  const low = text.toLowerCase();
  return UTMS_USERS.find(u => u.name.toLowerCase().split(/\s+/).some(p => p.length > 3 && low.includes(p.slice(0, p.length - 1)))) || null;
}
const aiHas = (low, words) => words.some(w => low.includes(w));

const AI_STATUS_WORDS = [
  ['approved',       ['დაამტკიცე', 'დამტკიცებ', 'დაამტკიც', 'approve']],
  ['suspended',      ['შეაჩერე', 'შეჩერ', 'გააჩერე', 'გააუქმე', 'suspend']],
  ['pending_review', ['წარადგინე', 'დაასრულე', 'დასრულებულ', 'რევიზიაზე', 'review']],
  ['in_progress',    ['გაუშვი', 'დაიწყე', 'დაწყებ', 'გააქტიურე', 'მიმდინარეზე', 'აღადგინე მუშაობა', 'resume']],
  ['pending_cr',     ['ცვლილების მოთხოვნა', 'change request', 'cr-ად', 'cr ']],
  ['pending',        ['შესრულების მოლოდინ', 'აქტივაცია']],
];
function aiStatusFrom(low) {
  for (const [k, ws] of AI_STATUS_WORDS) if (aiHas(low, ws)) return k;
  return null;
}

// ---------------------------------------------------------------- permissions
function aiGuard(kind, t, role) {
  const p = permsOf(role);
  if (kind === 'approve') return (role === 'Administrator' || role === 'Curator') ? null
    : `დამტკიცება და უარი კურატორის ან ადმინისტრატორის უფლებაა. მიმდინარე როლი — ${p.label}.`;
  if (kind === 'create') return p.scope ? null : p.note;
  if (kind === 'sub') return p.addSub ? null : `ქვე-ამოცანის შექმნა ამ როლისთვის დახურულია — ${p.label}.`;
  if (kind === 'kpi') return (p.addKpi && canEditTask(role, AI_ME, t)) ? null : editDenyReason(role, AI_ME, t);
  if (kind === 'read') return null;
  return canEditTask(role, AI_ME, t) ? null : editDenyReason(role, AI_ME, t);
}

// ---------------------------------------------------------------- mutations
const aiSnap = (t) => { const j = JSON.stringify(t); return () => { const o = JSON.parse(j); Object.keys(t).forEach(k => delete t[k]); Object.assign(t, o); }; };
function aiLog(t, text) { try { seedTask(t); logAdd(t, 'ai', text); } catch (e) {} }

function aiRisks() {
  const today = arToday();
  const out = [];
  activeTasks().forEach(t => {
    if (t.status === 'draft' || t.parent) return;
    if (t.end < today && t.progress < 100) out.push({ t, sev: 'high', why: `ვადა გადაცილებულია — ${arFmt(t.end)} · პროგრესი ${t.progress}%` });
    else if (t.budget && pct(t.spent, t.budget) > 70 && t.progress < 50) out.push({ t, sev: 'high', why: `ბიუჯეტის ${pct(t.spent, t.budget)}% ათვისებულია, პროგრესი კი ${t.progress}%` });
    else if (t.status === 'suspended') out.push({ t, sev: 'med', why: 'შეჩერებულია — განახლების გადაწყვეტილება საჭიროა' });
    else if (t.status === 'in_progress' && kpiProgress(t.kpi) < 30) out.push({ t, sev: 'med', why: `KPI წითელ ზონაშია — ${t.kpi.current}/${t.kpi.target} ${t.kpi.label}` });
    else if (t.status === 'pending_cr') out.push({ t, sev: 'low', why: 'Change Request კურატორის განხილვაშია' });
  });
  const rank = { high: 0, med: 1, low: 2 };
  return out.sort((a, b) => rank[a.sev] - rank[b.sev]);
}

// ---------------------------------------------------------------- intent → blocks
function aiPlan(text, ctx) {
  const low = ' ' + text.toLowerCase() + ' ';
  const role = ctx.role;
  const nums = aiNums(text);
  const T = aiTaskFrom(text, ctx);
  const nav = ctx.onNav;
  const B = [];

  // --- role / access -------------------------------------------------------
  if (aiHas(low, ['როლ', 'წვდომ', 'უფლებ', 'rbac', 'პარამეტრ'])) {
    B.push({ k: 'text', md: `მიმდინარე როლი — **${permsOf(role).label}**. ${permsOf(role).note} აირჩიე სხვა დონე და ვნახავთ, რა იცვლება ჩემს შესაძლებლობებში.` });
    B.push({ k: 'roles' });
    B.push({ k: 'links', items: [{ label: 'RBAC მატრიცა პარამეტრებში', icon: 'cog', go: () => nav({ view: 'settings' }) }] });
    return B;
  }

  // --- export --------------------------------------------------------------
  if (aiHas(low, ['ექსპორტ', 'ჩამოტვირთ', 'excel', 'xlsx', 'pdf', 'csv', 'გამოიტანე'])) {
    const scope = aiSpaceFrom(text);
    const rows = activeTasks().filter(t => !t.parent && (!scope || t.space === scope.id));
    B.push({ k: 'text', md: `ექსპორტისთვის მომზადებულია **${rows.length} ჩანაწერი**${scope ? ' — სივრცე ' + scope.id : ''}. აირჩიე ფორმატი.` });
    B.push({
      k: 'pick', icon: 'download', title: 'ანგარიშის ექსპორტი', meta: (scope ? scope.name : 'ყველა სივრცე') + ' · ' + rows.length + ' ჩანაწერი',
      value: 'xlsx', applyLabel: 'ფაილის აწყობა',
      options: [
        { v: 'xlsx', label: 'Excel (.xlsx)', sub: 'ცხრილი KPI, ბიუჯეტისა და ვადების სვეტებით' },
        { v: 'pdf', label: 'PDF ანგარიში', sub: 'ფორმატირებული ანგარიშგება ხელმოწერისთვის' },
        { v: 'csv', label: 'CSV', sub: 'ნედლი მონაცემები გარე სისტემისთვის' },
      ],
      apply: (fmt) => ({
        title: 'ექსპორტი მომზადდა — ' + fmt.toUpperCase(),
        lines: [['ჩანაწერი', rows.length], ['სივრცე', scope ? scope.id : 'ყველა'], ['ფორმატი', fmt.toUpperCase()]],
        toast: 'ექსპორტი მზადდება — ფაილი ჩამოიტვირთება მალე',
      }),
    });
    return B;
  }

  // --- archive / restore ---------------------------------------------------
  if (aiHas(low, ['არქივ', 'აღადგინე', 'აღდგენ', 'restore'])) {
    const arch = archivedRoots(), grace = graceRoots();
    const wantRestore = aiHas(low, ['აღადგინე', 'აღდგენ', 'restore']) && T;
    if (wantRestore) {
      const st = archiveStateOf(T);
      const root = st.root;
      B.push({ k: 'text', md: `**${root.uid}** — ${st.state === 'archived' ? 'არქივშია' : st.state === 'grace' ? 'არქივის რიგშია' : 'აქტიურია'}. აღდგენა მთელ კვანძს ეხება: პროექტი + ${UTMS_TASKS.filter(x => x.parent === root.uid).length} ქვე-თიკეთი.` });
      B.push({
        k: 'pick', icon: 'revert', title: 'არქივიდან აღდგენა — ' + root.uid, meta: root.title,
        value: 'work', applyLabel: 'აღდგენა',
        deny: aiGuard('edit', root, role),
        options: [
          { v: 'work', label: 'სამუშაოს ხელახლა გახსნა', sub: 'მთელი კვანძი ბრუნდება „მიმდინარეზე“, დამტკიცება უქმდება' },
          { v: 'review', label: 'დოკუმენტური შესწორება', sub: 'მხოლოდ პროექტი უბრუნდება კურატორს, ქვე-თიკეთები ხელუხლებელია' },
        ],
        apply: (mode) => {
          const snaps = [root, ...UTMS_TASKS.filter(x => x.parent === root.uid)].map(aiSnap);
          restoreBundle(root, mode, 'AI ასისტენტის მეშვეობით — ' + permsOf(role).label);
          aiLog(root, 'აღდგენა არქივიდან — რეჟიმი: ' + (mode === 'work' ? 'სამუშაო' : 'შესწორება'));
          return {
            title: 'აღდგენილია არქივიდან — ' + root.uid, taskId: root.uid,
            lines: [['რეჟიმი', mode === 'work' ? 'სამუშაო' : 'შესწორება'], ['სტატუსი', UTMS_STATUS[root.status].label]],
            revert: () => snaps.forEach(f => f()),
          };
        },
      });
      return B;
    }
    B.push({ k: 'text', md: `არქივში **${arch.length} პროექტია**, რიგში კიდევ **${grace.length}**. დაარქივება ავტომატურია — ხელით გადატანა არ არსებობს.` });
    B.push({ k: 'rows', title: 'არქივი', meta: 'დამტკიცებული და დახურული კვანძები', icon: 'box', items: arch, cap: 6, empty: 'არქივი ცარიელია.' });
    if (grace.length) B.push({ k: 'rows', title: 'რიგში — ათვლის პერიოდი', icon: 'clock', items: grace, cap: 4 });
    B.push({ k: 'links', items: [{ label: 'არქივის გვერდი', icon: 'box', go: () => nav({ view: 'archive' }) }] });
    return B;
  }

  // --- risks ---------------------------------------------------------------
  if (aiHas(low, ['რისკ', 'პრობლემ', 'გადაცილებ', 'ვადაგადაცილ', 'შეფერხებ', 'ყურადღებ'])) {
    const r = aiRisks();
    B.push({ k: 'text', md: `სკანირებულია **${activeTasks().filter(t => !t.parent).length} აქტიური პროექტი**. აღმოჩენილია **${r.length} სიგნალი** — პრიორიტეტულობის მიხედვით.` });
    B.push({ k: 'risk', title: 'რისკის სიგნალები', meta: 'ვადა · ბიუჯეტი · KPI · შეჩერება', icon: 'flag', items: r });
    if (r[0]) B.push({
      k: 'confirm', icon: 'clock', title: 'შემოთავაზება — ვადის კორექცია ' + r[0].t.uid, meta: r[0].t.title, tone: 'warn',
      body: 'ყველაზე მწვავე სიგნალზე რეაგირება: ვადა გადაიწევს 14 დღით და ჩანაწერი გადადის Change Request-ის ნაკადში კურატორის განხილვისთვის.',
      changes: [['ვადა', arFmt(r[0].t.end), arFmt(aiPlus(r[0].t.end, 14))], ['სტატუსი', UTMS_STATUS[r[0].t.status].label, UTMS_STATUS.pending_cr.label]]
        .map(([label, from, to]) => ({ label, from, to })),
      deny: aiGuard('edit', r[0].t, role), applyLabel: 'CR-ის ინიცირება',
      apply: () => {
        const t = r[0].t, revert = aiSnap(t);
        const oldEnd = t.end;
        t.end = aiPlus(t.end, 14); t.status = 'pending_cr';
        aiLog(t, `ვადა: ${oldEnd} → ${t.end} · Change Request ინიცირებულია AI-ის შემოთავაზებით`);
        return { title: 'CR ინიცირებულია — ' + t.uid, taskId: t.uid, lines: [['ახალი ვადა', arFmt(t.end)], ['სტატუსი', UTMS_STATUS.pending_cr.label]], revert };
      },
    });
    return B;
  }

  // --- deadlines / calendar ------------------------------------------------
  if (aiHas(low, ['ვად', 'დედლაინ', 'კალენდარ', 'დღეშ', 'კვირაშ', 'თვეშ'])) {
    const days = nums.find(n => n >= 3 && n <= 365) || 30;
    const from = arToday(), to = aiPlus(from, days);
    const list = activeTasks().filter(t => t.status !== 'draft' && t.end >= from && t.end <= to)
      .sort((a, b) => a.end.localeCompare(b.end));
    B.push({ k: 'text', md: `უახლოესი **${days} დღეში** ვადა ეწურება **${list.length} ჩანაწერს** (${arFmt(from)} — ${arFmt(to)}).` });
    B.push({ k: 'rows', title: 'ვადები რიგის მიხედვით', icon: 'cal', items: list, cap: 8, empty: 'ამ პერიოდში ვადა არ იწურება.' });
    B.push({ k: 'links', items: [{ label: 'კალენდარში ნახვა', icon: 'cal', go: () => nav({ view: 'calendar' }) }, { label: 'Gantt ხედი', icon: 'gantt', go: () => nav({ view: 'tasks' }) }] });
    return B;
  }

  // --- day summary ---------------------------------------------------------
  if (aiHas(low, ['შეჯამ', 'დღის მდგომარეობ', 'დღევანდელ', 'overview', 'მოკლედ'])) {
    const act = activeTasks().filter(t => !t.parent && t.status !== 'draft');
    const budget = act.reduce((a, t) => a + t.budget, 0), spent = act.reduce((a, t) => a + t.spent, 0);
    const drafts = UTMS_TASKS.filter(t => t.status === 'draft').length;
    const rev = act.filter(t => t.status === 'pending_review').length;
    const cr = act.filter(t => t.status === 'pending_cr').length;
    B.push({ k: 'text', md: `დღეს — **${arFmt(arToday())}**. აქტიურია ${act.length} პროექტი, ${drafts} დრაფტი, ${rev} დამტკიცების მოლოდინში.` });
    B.push({ k: 'stats', title: 'დღის ჭრილი', icon: 'dash', items: [
      { k: 'აქტიური', v: act.length, d: 'პროექტი' },
      { k: 'ბიუჯეტი', v: fmtMoney(budget), d: 'ათვისება ' + pct(spent, budget) + '%' },
      { k: 'დამტკიცებაზე', v: rev, d: 'კურატორის რიგში' },
      { k: 'CR', v: cr, d: 'ცვლილების მოთხოვნა' },
    ] });
    B.push({ k: 'risk', title: 'ყურადღების ზონა', icon: 'flag', items: aiRisks().slice(0, 4) });
    B.push({ k: 'links', items: [
      { label: 'დეშბორდი', icon: 'dash', go: () => nav({ view: 'dashboard' }) },
      { label: 'დამტკიცების რიგი', icon: 'checkc', go: () => nav({ view: 'tasks', statuses: ['pending_review'] }) },
    ] });
    return B;
  }

  // --- create --------------------------------------------------------------
  if (aiHas(low, ['შექმ', 'დაამატე', 'ახალი ამოცან', 'ახალი პროექტ', 'დრაფტ', 'ინიცირ'])
    && !aiHas(low, ['ანალიტიკ', 'ანგარიშ', 'რეპორტ', 'ექსპორტ'])) {
    const sp = aiSpaceFrom(text) || UTMS_SPACES[0];
    const u = aiUserFrom(text);
    const budget = nums.find(n => n >= 100) || 0;
    let title = text.replace(new RegExp(AI_UID_RE.source, 'g'), '')
      .replace(/^[^—:]*(შექმენი|შექმნა|დაამატე|ინიცირება)[^—:]*(—|:)?/i, '').trim();
    title = title.replace(/(ბიუჯეტ\S*\s*\d[\d\s.,]*)/gi, '').replace(/\s*,\s*$/, '').trim();
    const curMe = role === 'Curator' ? (((window.ROLE_DEFAULTS || {}).Curator || {}).persona || 'u4') : null;
    let owner = (u && u.id) || 'u2';
    if (curMe && owner === curMe) owner = 'u2';
    const curator = curMe || (owner === 'u4' ? 'u1' : 'u4');
    B.push({ k: 'text', md: 'ბარათი მომზადებულია — შეავსე ან შეასწორე პირდაპირ აქ. UID გენერირდება შენახვისას.' });
    B.push({
      k: 'form', meta: 'დრაფტი — ხილული მხოლოდ ავტორისთვის', deny: aiGuard('create', null, role),
      note: 'ველები შევსებულია მოთხოვნიდან და მსგავსი წარსული აქტივობების ანალიზით.',
      init: {
        title: title || '', desc: '', space: sp.id, owner, curator,
        start: arToday(), end: aiPlus(arToday(), 90), budget,
        kpiLabel: '', kpiTarget: 10, tags: '',
      },
      apply: (d) => {
        let n = UTMS_TASKS.length + 1, uid;
        do { uid = `${d.space.split('.')[0]}-2026-${String(n).padStart(4, '0')}`; n++; } while (UTMS_TASKS.some(t => t.uid === uid));
        const task = {
          uid, title: String(d.title).trim(), space: d.space, status: 'draft', priority: 'med',
          owner: d.owner, curator: d.curator, stakeholders: [], start: d.start, end: d.end,
          budget: +d.budget || 0, spent: 0,
          kpi: { label: d.kpiLabel || 'ერთეული', base: 0, target: +d.kpiTarget || 0, current: 0 },
          tags: String(d.tags).split(',').map(s => s.trim()).filter(Boolean),
          progress: 0, parent: null, hasChildren: false, desc: d.desc,
          draft: { updated: arToday(), author: d.owner, missing: (+d.budget ? [] : ['ბიუჯეტი']) },
        };
        UTMS_TASKS.push(task);
        return {
          title: 'დრაფტი შეიქმნა — ' + uid, taskId: uid,
          lines: [['სივრცე', d.space], ['შემსრულებელი', userById(d.owner).name], ['ვადა', arFmt(d.start) + ' — ' + arFmt(d.end)], ['ბიუჯეტი', fmtMoney(+d.budget || 0)]],
          toast: 'შექმნილია დრაფტი ' + uid + ' — იხ. „პროექტები“',
          revert: () => { const ix = UTMS_TASKS.findIndex(x => x.uid === uid); if (ix > -1) UTMS_TASKS.splice(ix, 1); },
        };
      },
    });
    return B;
  }

  // --- analytics / report --------------------------------------------------
  if (aiHas(low, ['ანალიტიკ', 'ანგარიშ', 'რეპორტ', 'სტატისტიკ', 'ათვისებ', 'შედარებ', 'დინამიკ', 'მიხედვით'])) {
    const byBudget = aiHas(low, ['ბიუჯეტ', 'ათვისებ', 'ხარჯ']);
    const rows = UTMS_SPACES.map(s => {
      const list = activeTasks().filter(t => t.space === s.id && !t.parent);
      const bg = list.reduce((a, t) => a + t.budget, 0), sp = list.reduce((a, t) => a + t.spent, 0);
      const pr = list.length ? Math.round(list.reduce((a, t) => a + t.progress, 0) / list.length) : 0;
      return byBudget
        ? { k: s.id, v: sp, t: fmtMoney(sp) + ' / ' + pct(sp, bg) + '%', c: s.color }
        : { k: s.id, v: pr, t: pr + '%', c: s.color };
    });
    const statusRows = Object.keys(UTMS_STATUS).filter(k => k !== 'draft').map(k => ({
      k: UTMS_STATUS[k].label, v: activeTasks().filter(t => !t.parent && t.status === k).length,
      c: UTMS_STATUS[k].dot,
    }));
    B.push({ k: 'text', md: byBudget
      ? 'ბიუჯეტის ათვისება სამუშაო სივრცეების ჭრილში — აქტიური პროექტების მიხედვით.'
      : 'შესრულების საშუალო პროგრესი სივრცეების ჭრილში, პლუს სტატუსების განაწილება.' });
    B.push({ k: 'bars', title: byBudget ? 'ათვისებული ბიუჯეტი — სივრცეები' : 'საშუალო პროგრესი — სივრცეები', icon: 'chart', rows });
    B.push({ k: 'bars', title: 'სტატუსების განაწილება', icon: 'kanban', rows: statusRows });
    B.push({ k: 'links', items: [
      { label: 'ანალიტიკის კონსტრუქტორი', icon: 'chart', go: () => nav({ view: 'analytics' }) },
      { label: 'ექსპორტი Excel-ში', icon: 'download', go: () => ctx.onAsk('გამოიტანე ანგარიში Excel-ში') },
    ] });
    return B;
  }

  // --- KPI -----------------------------------------------------------------
  if (aiHas(low, ['kpi', 'კპი', 'მაჩვენებელ', 'შედეგობრივ'])) {
    if (!T) { B.push({ k: 'text', md: 'რომელ ამოცანაზე? მიუთითე ID (მაგ. **FAC-2025-0184.3**) ან დასახელების ნაწილი.' }); B.push({ k: 'rows', title: 'აქტიური ამოცანები', icon: 'list', items: activeTasks().filter(t => t.status === 'in_progress'), cap: 5 }); return B; }
    const k = T.kpi;
    const target = nums.find(n => n !== T.budget) ;
    const val = target != null ? target : k.current;
    B.push({ k: 'text', md: `**${T.uid}** · KPI „${k.label}“ — ამჟამად ${k.current}/${k.target} (${kpiProgress(k)}%).` });
    B.push({
      k: 'num', icon: 'flag', title: 'KPI ფიქსაცია — ' + k.label, meta: T.uid + ' · ' + T.title,
      label: 'მიმდინარე მნიშვნელობა', value: val, min: 0, max: Math.max(k.target * 2, val + 10), unit: '/ ' + k.target,
      hint: `პროგრესი გადაითვლება ფორმულით (მიმდინარე − საწყისი) / (სამიზნე − საწყისი). ამჟამად ${T.progress}%.`,
      deny: aiGuard('kpi', T, role),
      apply: (v) => {
        const revert = aiSnap(T), old = k.current, oldP = T.progress;
        k.current = Math.max(0, v); T.kpi = k; T.progress = kpiProgress(k);
        aiLog(T, `KPI «${k.label}» · მიმდინარე: ${old} → ${k.current}`);
        return { title: 'KPI განახლდა — ' + T.uid, taskId: T.uid, revert,
          lines: [[k.label, old + ' → ' + k.current], ['პროგრესი', oldP + '% → ' + T.progress + '%']] };
      },
    });
    return B;
  }

  // --- budget --------------------------------------------------------------
  if (aiHas(low, ['ბიუჯეტ', 'თანხ', 'ხარჯ', 'დაფინანს', 'ლარ'])) {
    if (!T) { B.push({ k: 'text', md: 'მიუთითე ამოცანა — ID ან დასახელება — და ბიუჯეტს მოვამზადებ ცვლილებისთვის.' }); return B; }
    const spentMode = aiHas(low, ['ათვისებ', 'დახარჯ', 'ხარჯ']);
    const cur = spentMode ? T.spent : T.budget;
    const want = nums.find(n => n > 50) != null ? nums.find(n => n > 50) : Math.round(cur * 1.1);
    B.push({ k: 'text', md: `**${T.uid}** — ბიუჯეტი ${fmtMoney(T.budget)}, ათვისებული ${fmtMoney(T.spent)} (${pct(T.spent, T.budget)}%).` });
    B.push({
      k: 'num', icon: 'money', title: (spentMode ? 'ათვისებული თანხის' : 'ბიუჯეტის') + ' ცვლილება', meta: T.uid + ' · ' + T.title,
      label: spentMode ? 'ათვისებული (₾)' : 'ბიუჯეტი (₾)', value: want, min: 0, step: 500, money: true,
      changes: [{ label: spentMode ? 'ათვისებული' : 'ბიუჯეტი', from: fmtMoney(cur), to: fmtMoney(want) }],
      hint: spentMode ? 'ათვისების ცვლილება აისახება ანალიტიკის „ბიუჯეტის“ ხედში.' : 'ბიუჯეტის ზრდა 10%-ზე მეტად ჩვეულებრივ საჭიროებს Change Request-ს — შემიძლია ჩავრთო იმავე ნაკადში.',
      deny: aiGuard('edit', T, role),
      apply: (v) => {
        const revert = aiSnap(T);
        const old = cur;
        if (spentMode) T.spent = Math.max(0, v); else T.budget = Math.max(0, v);
        aiLog(T, (spentMode ? 'ათვისებული ბიუჯეტი' : 'ბიუჯეტი') + `: ${fmtMoney(old)} → ${fmtMoney(spentMode ? T.spent : T.budget)}`);
        return { title: (spentMode ? 'ათვისება' : 'ბიუჯეტი') + ' განახლდა — ' + T.uid, taskId: T.uid, revert,
          lines: [[spentMode ? 'ათვისებული' : 'ბიუჯეტი', fmtMoney(old) + ' → ' + fmtMoney(spentMode ? T.spent : T.budget)], ['ათვისება', pct(T.spent, T.budget) + '%']] };
      },
    });
    return B;
  }

  // --- split into subtasks -------------------------------------------------
  if (aiHas(low, ['დაშალე', 'ქვე-ამოცან', 'ქვეამოცან', 'ეტაპებ', 'ფაზებ', 'გამიგენერირე ქვე'])) {
    if (!T) { B.push({ k: 'text', md: 'რომელი პროექტი დავშალო ეტაპებად? მიუთითე ID ან დასახელება.' }); return B; }
    const n = Math.min(6, Math.max(3, nums.find(x => x >= 2 && x <= 6) || 4));
    const names = ['მომზადება და გუნდის ფორმირება', 'ძირითადი შესრულების ფაზა', 'შუალედური ვერიფიკაცია', 'დასრულება და ანგარიშგება', 'გავრცელება და კომუნიკაცია', 'დახურვის დოკუმენტაცია'].slice(0, n);
    const span = Math.max(1, Math.round((new Date(T.end) - new Date(T.start)) / 86400000 / n));
    const plan = names.map((nm, i) => ({ nm, start: aiPlus(T.start, i * span), end: aiPlus(T.start, (i + 1) * span - 1), budget: Math.round(T.budget / n) }));
    B.push({ k: 'text', md: `**${T.uid}** დაიშლება **${n} ეტაპად** — ვადა და ბიუჯეტი გადანაწილებულია პროპორციულად. ქვე-თიკეთები შეიქმნება „შესრულების მოლოდინში“.` });
    B.push({
      k: 'confirm', icon: 'kanban', title: 'ქვე-ამოცანების გენერაცია (' + n + ')', meta: T.uid + ' · ' + T.title,
      list: plan.map(p => [p.nm, arFmt(p.start) + ' — ' + arFmt(p.end)]),
      warn: 'ქვე-თიკეთების ჯამური ბიუჯეტი ' + fmtMoney(T.budget) + ' — მთავარი ბარათის ლიმიტის ფარგლებში.',
      deny: aiGuard('sub', T, role), applyLabel: 'შექმნა (' + n + ')',
      apply: () => {
        const revert0 = aiSnap(T);
        const made = [];
        plan.forEach((p, i) => {
          const sub = {
            uid: T.uid + '.' + (UTMS_TASKS.filter(x => x.parent === T.uid).length + i + 1),
            title: p.nm, space: T.space, status: 'pending', priority: T.priority,
            owner: T.owner, curator: T.curator, stakeholders: [], start: p.start, end: p.end,
            budget: p.budget, spent: 0, kpi: { label: 'ეტაპის შედეგი', base: 0, target: 1, current: 0 },
            tags: T.tags || [], progress: 0, parent: T.uid, hasChildren: false,
          };
          UTMS_TASKS.push(sub); made.push(sub.uid);
        });
        T.hasChildren = true;
        aiLog(T, 'AI-მ დაამატა ' + made.length + ' ქვე-ამოცანა — ' + made.join(', '));
        return {
          title: made.length + ' ქვე-ამოცანა შეიქმნა — ' + T.uid, taskId: T.uid,
          lines: plan.map((p, i) => [made[i], p.nm]),
          revert: () => { made.forEach(u => { const ix = UTMS_TASKS.findIndex(x => x.uid === u); if (ix > -1) UTMS_TASKS.splice(ix, 1); }); revert0(); },
        };
      },
    });
    return B;
  }

  // --- reassign ------------------------------------------------------------
  if (aiHas(low, ['გადააბარე', 'დაავალე', 'შემსრულებელ', 'კურატორ', 'owner', 'გადაეცი'])) {
    const u = aiUserFrom(text);
    if (!T) { B.push({ k: 'text', md: 'მიუთითე ამოცანა და პირი — მაგ. „გადააბარე ADM-2026-0014 ნინო მათიაშვილს“.' }); return B; }
    const asCurator = aiHas(low, ['კურატორ']);
    B.push({ k: 'text', md: `**${T.uid}** — ამჟამად ${asCurator ? 'კურატორი' : 'შემსრულებელი'}: ${userById(asCurator ? T.curator : T.owner).name}.` });
    B.push({
      k: 'pick', icon: 'users', title: (asCurator ? 'კურატორის' : 'შემსრულებლის') + ' ცვლილება', meta: T.uid + ' · ' + T.title,
      value: (u || userById(asCurator ? T.curator : T.owner)).id, applyLabel: 'გადაცემა',
      options: UTMS_USERS.filter(x => x.id !== (asCurator ? T.owner : T.curator)).map(x => ({ v: x.id, label: x.name, sub: roleKa(x.role), dot: x.color })),
      deny: aiGuard('edit', T, role),
      apply: (uid) => {
        const revert = aiSnap(T);
        const old = userById(asCurator ? T.curator : T.owner).name;
        if (asCurator) T.curator = uid; else T.owner = uid;
        aiLog(T, (asCurator ? 'კურატორი' : 'შემსრულებელი') + `: ${old} → ${userById(uid).name}`);
        return { title: (asCurator ? 'კურატორი' : 'შემსრულებელი') + ' შეიცვალა — ' + T.uid, taskId: T.uid, revert,
          lines: [[asCurator ? 'კურატორი' : 'შემსრულებელი', old + ' → ' + userById(uid).name]] };
      },
    });
    return B;
  }

  // --- status transition ---------------------------------------------------
  const listy = aiHas(low, ['მაჩვენე', 'მოძებნე', 'ჩამომითვალე', 'სია ', 'რომელ', 'ვნახო', 'ვინ ']);
  const st = listy ? null : aiStatusFrom(low);
  if (st) {
    if (!T) {
      B.push({ k: 'text', md: `რომელ ჩანაწერზე გავიდეს სტატუსი **${UTMS_STATUS[st].label}**? აირჩიე სიიდან ან მიუთითე ID.` });
      B.push({ k: 'rows', title: 'შესაძლო ჩანაწერები', icon: 'list', items: activeTasks().filter(t => t.status !== st && t.status !== 'draft'), cap: 6 });
      return B;
    }
    const guard = aiGuard(st === 'approved' ? 'approve' : 'edit', T, role);
    B.push({ k: 'text', md: `**${T.uid}** — ${T.title}. სტატუსი გადავიდეს **${UTMS_STATUS[st].label}**-ზე.` });
    B.push({
      k: 'confirm', icon: st === 'approved' ? 'checkc' : st === 'suspended' ? 'ban' : 'play',
      title: 'სტატუსის ცვლილება', meta: T.uid + ' · ' + userById(T.owner).name,
      changes: [
        { label: 'სტატუსი', from: UTMS_STATUS[T.status].label, to: UTMS_STATUS[st].label },
        st === 'approved' ? { label: 'პროგრესი', from: T.progress + '%', to: '100%' } : null,
      ].filter(Boolean),
      warn: st === 'approved'
        ? 'დამტკიცება იწყებს არქივის ათვლას — პოლიტიკის მიხედვით ჩანაწერი ავტომატურად გადავა არქივში.'
        : st === 'suspended' ? 'შეჩერება აჩერებს KPI-ის ათვლას; ქვე-თიკეთები რჩება უცვლელი.' : null,
      deny: guard, applyLabel: 'სტატუსის დაფიქსირება',
      apply: () => {
        const revert = aiSnap(T);
        const prev = UTMS_STATUS[T.status].label;
        T.status = st;
        if (st === 'approved') { T.progress = 100; T.approvedAt = arToday(); T.rollupOff = false; }
        else T.approvedAt = null;
        if (st === 'pending_review') T.reviewStage = 1;
        aiLog(T, `სტატუსი: ${prev} → ${UTMS_STATUS[st].label}`);
        rollupApprovals();
        return { title: 'სტატუსი განახლდა — ' + T.uid, taskId: T.uid, revert,
          lines: [['სტატუსი', prev + ' → ' + UTMS_STATUS[st].label]] };
      },
    });
    return B;
  }

  // --- find / list ---------------------------------------------------------
  const stFilter = Object.keys(UTMS_STATUS).find(k => low.includes(UTMS_STATUS[k].label.slice(0, 6).toLowerCase()));
  if (stFilter || aiSpaceFrom(text) || aiHas(low, ['მაჩვენე', 'მოძებნე', 'ძებნ', 'სია', 'რომელ', 'რა მაქვს', 'ჩემი', 'ყველა', 'ვინ'])) {
    const sp = aiSpaceFrom(text);
    const mine = aiHas(low, ['ჩემი', 'მე მაქვს']);
    let list = activeTasks().filter(t => !t.parent);
    if (stFilter) list = list.filter(t => t.status === stFilter);
    if (sp) list = list.filter(t => t.space === sp.id);
    if (mine) list = list.filter(t => t.owner === AI_ME || t.curator === AI_ME);
    if (aiHas(low, ['დრაფტ', 'პროექტებ'])) list = UTMS_TASKS.filter(t => t.status === 'draft');
    const words = text.toLowerCase().split(/[^\p{L}\d]+/u).filter(w => w.length > 4 && !['მაჩვენე', 'ამოცან', 'ყველა', 'სივრცე', 'პროექტ'].some(s => w.startsWith(s)));
    if (!stFilter && !sp && !mine && words.length) {
      const hit = list.filter(t => words.some(w => (t.title + ' ' + (t.tags || []).join(' ')).toLowerCase().includes(w)));
      if (hit.length) list = hit;
    }
    const budget = list.reduce((a, t) => a + t.budget, 0), spent = list.reduce((a, t) => a + t.spent, 0);
    B.push({ k: 'text', md: `მოიძებნა **${list.length} ჩანაწერი**${stFilter ? ' — სტატუსი „' + UTMS_STATUS[stFilter].label + '“' : ''}${sp ? ' — სივრცე ' + sp.id : ''}${mine ? ' — სადაც ჩართული ხარ' : ''}.` });
    B.push({ k: 'rows', title: 'შედეგები', icon: 'list', items: list, cap: 8, meta: 'დააჭირე სტრიქონს ბარათის გასახსნელად' });
    if (list.length) B.push({ k: 'stats', title: 'ჭრილი', icon: 'chart', items: [
      { k: 'ჩანაწერი', v: list.length },
      { k: 'ბიუჯეტი', v: fmtMoney(budget) },
      { k: 'ათვისება', v: pct(spent, budget) + '%' },
      { k: 'საშ. პროგრესი', v: (list.length ? Math.round(list.reduce((a, t) => a + t.progress, 0) / list.length) : 0) + '%' },
    ] });
    B.push({ k: 'links', items: [
      { label: 'სიაში გახსნა', icon: 'list', go: () => nav(stFilter ? { view: 'tasks', statuses: [stFilter] } : sp ? { view: 'tasks', space: sp.id } : { view: 'tasks' }) },
      { label: 'ექსპორტი', icon: 'download', go: () => ctx.onAsk('გამოიტანე ანგარიში Excel-ში') },
    ] });
    return B;
  }

  // --- fallback ------------------------------------------------------------
  B.push({ k: 'text', md: 'ვერ დავადგინე ზუსტი მოქმედება — მაგრამ სისტემის ყველა ფუნქცია აქედან ხელმისაწვდომია. აირჩიე ან გადამისამართე კითხვა:' });
  B.push({ k: 'caps', title: 'შესაძლებლობები', meta: 'დააჭირე ბარათს — მოთხოვნა ავტომატურად ჩაიწერება' });
  return B;
}

// ---------------------------------------------------------------- view
const aiGreet = () => ({
  id: 'g0', role: 'ai', blocks: [
    { k: 'text', md: 'გამარჯობა, თამარ. მე UTMS-ის ასისტენტი ვარ — **სისტემის ყველა მოქმედება აქედან სრულდება**: შექმნა, ძებნა, სტატუსი, KPI, ბიუჯეტი, ქვე-ამოცანები, ანალიტიკა, ვადები, არქივი, ექსპორტი და წვდომა.' },
    { k: 'caps', title: 'რისი გაკეთება შემიძლია', meta: 'დააჭირე ბარათს ან დაწერე თავისუფლად — შეიძლება „/“ ბრძანებებიც' },
    { k: 'note', text: 'მონაცემები არასდროს იცვლება უკითხავად: ყოველი მოქმედება ჯერ შემოთავაზებად ჩნდება და მხოლოდ დადასტურების შემდეგ სრულდება.' },
  ],
});

let AI_HIST = [
  { id: 'h1', title: 'სად მაქვს რისკი?', at: 'გუშინ 17:42', day: 'გუშინ', n: 6, q: 'სად მაქვს რისკი?' },
  { id: 'h2', title: 'დამტკიცების მოლოდინში მყოფი ჩანაწერები', at: '19 სექ. 11:20', day: 'ამ კვირაში', n: 4, q: 'მაჩვენე დამტკიცების მოლოდინში' },
  { id: 'h3', title: 'ვადები მომდევნო 30 დღეში', at: '17 სექ. 09:05', day: 'ამ კვირაში', n: 3, q: 'რა ვადები მაქვს 30 დღეში?' },
  { id: 'h4', title: 'T-1042 — ბიუჯეტის გადახარჯვა', at: '12 სექ. 15:38', day: 'უფრო დროები', n: 9, q: 'რატომ აღემატა T-1042-ის დახარჯი?' },
  { id: 'h5', title: 'გუნდის დატვირთვა სექტემბერზე', at: '4 სექ. 10:12', day: 'უფრო დროები', n: 5, q: 'შემიჯამე დღევანდელი მდგომარეობა' },
];

function AIChatView({ onNav, onToast, role, onRole }) {
  const [msgs, setMsgs] = useStateAi(() => [aiGreet()]);
  const [val, setVal] = useStateAi('');
  const [busy, setBusy] = useStateAi(false);
  const [ctxTask, setCtxTask] = useStateAi(null);
  const [journal, setJournal] = useStateAi([]);
  const [applied, setApplied] = useStateAi({});
  const [railOpen, setRailOpen] = useStateAi(false);
  const [hist, setHist0] = useStateAi(AI_HIST);
  const [curHist, setCurHist] = useStateAi(null);
  const [page, setPage] = useStateAi('chat');
  const [hq, setHq] = useStateAi('');
  const setHist = (fn) => setHist0(h => { const n = typeof fn === 'function' ? fn(h) : fn; AI_HIST = n; return n; });
  const scRef = useRefAi(null);
  const inpRef = useRefAi(null);

  useEffectAi(() => { const el = scRef.current; if (el) el.scrollTop = el.scrollHeight; }, [msgs, busy]);

  const ask = (text) => {
    const raw = String(text == null ? val : text).trim();
    if (!raw || busy) return;
    const n = ++AI_SEQ;
    setVal('');
    setMsgs(m => [...m, { id: 'u' + n, role: 'me', text: raw }, { id: 't' + n, role: 'ai', thinking: true }]);
    setBusy(true);
    setTimeout(() => {
      const ctx = { role, onNav, onToast, onRole, activeTask: ctxTask, onAsk: ask };
      let blocks;
      try { blocks = aiPlan(raw, ctx); }
      catch (e) { blocks = [{ k: 'text', md: 'მოთხოვნის დამუშავებაში შეფერხება მოხდა — სცადე სხვა ფორმულირება ან აირჩიე ბარათი.' }, { k: 'caps', title: 'შესაძლებლობები' }]; }
      const creating = /შექმ|დაამატე|ინიცირ/.test(raw.toLowerCase());
      const t = creating && !AI_UID_RE.test(raw) ? null : aiTaskFrom(raw, { activeTask: ctxTask });
      if (t) setCtxTask(t.uid);
      setMsgs(m => m.map(x => x.id === 't' + n ? { id: x.id, role: 'ai', blocks } : x));
      setBusy(false);
    }, 460);
  };

  const runApply = (key, b, value) => {
    let r = null;
    try { r = b.apply ? b.apply(value) : null; } catch (e) { onToast && onToast('მოქმედება ვერ შესრულდა'); return; }
    setApplied(a => Object.assign({}, a, { [key]: true }));
    if (!r) return;
    const entry = { id: 'j' + (++AI_SEQ), title: r.title, lines: r.lines || [], at: aiNow(), taskId: r.taskId, revert: r.revert, undone: false };
    setJournal(j => [entry, ...j]);
    setMsgs(m => [...m, { id: 'r' + entry.id, role: 'ai', blocks: [{ k: 'receipt', entryId: entry.id, title: r.title, lines: r.lines || [], taskId: r.taskId }] }]);
    onToast && onToast(r.toast || r.title);
  };
  const decline = (key) => {
    setApplied(a => Object.assign({}, a, { [key]: 'no' }));
    setMsgs(m => [...m, { id: 'n' + (++AI_SEQ), role: 'ai', blocks: [{ k: 'text', md: 'გასაგებია — მოქმედება არ შესრულდა, მონაცემები უცვლელია. დავაზუსტოთ პარამეტრები?' }] }]);
  };
  const undo = (id) => {
    setJournal(j => j.map(e => {
      if (e.id !== id || e.undone) return e;
      try { e.revert && e.revert(); } catch (err) {}
      return Object.assign({}, e, { undone: true });
    }));
    onToast && onToast('მოქმედება გაუქმებულია — მონაცემები დაბრუნდა');
  };
  const stash = () => {
    const first = msgs.find(m => m.role === 'me');
    if (!first) return;
    const entry = { id: 'h' + (++AI_SEQ), title: first.text, at: 'დღეს ' + aiNow(), day: 'დღეს', n: msgs.filter(m => m.role === 'me').length, msgs, applied, ctx: ctxTask };
    setHist(h => [entry].concat(h.filter(x => x.id !== curHist)));
  };
  const reset = () => { stash(); setMsgs([aiGreet()]); setCtxTask(null); setApplied({}); setCurHist(null); setPage('chat'); };
  const openHist = (h) => {
    stash();
    setCurHist(h.id);
    setRailOpen(false);
    setPage('chat');
    if (h.msgs) { setMsgs(h.msgs); setApplied(h.applied || {}); setCtxTask(h.ctx || null); return; }
    setMsgs([aiGreet()]); setApplied({}); setCtxTask(null);
    ask(h.q);
  };
  const dropHist = (id) => { setHist(h => h.filter(x => x.id !== id)); if (curHist === id) setCurHist(null); };

  const slash = val.startsWith('/') ? AI_SLASH.filter(s => s.c.startsWith(val.trim().toLowerCase())) : [];
  const ctxT = ctxTask ? UTMS_TASKS.find(t => t.uid === ctxTask) : null;
  const chips = ctxT
    ? [`დაამტკიცე ${ctxT.uid}`, `განაახლე KPI ${ctxT.uid}`, `დაშალე ${ctxT.uid} ეტაპებად`, `რისკები ${ctxT.uid}-ზე`]
    : ['სად მაქვს რისკი?', 'რა ვადები მაქვს 30 დღეში?', 'მაჩვენე დამტკიცების მოლოდინში', 'შემიჯამე დღევანდელი მდგომარეობა'];

  const renderBlock = (mid, b0, i) => {
    const key = mid + ':' + i;
    const done = applied[key] === true;
    const b = applied[key] === 'no' ? Object.assign({}, b0, { deny: 'მოქმედება უარყოფილია — მონაცემები უცვლელი დარჩა.' }) : b0;
    switch (b.k) {
      case 'text': return <AiText key={key} md={b.md}/>;
      case 'note': return <div key={key} className="aiw-note"><Icon n="info" size={15}/><span>{b.text}</span></div>;
      case 'rows': return <AiCard key={key} icon={b.icon} title={b.title} meta={b.meta}><AiRows items={b.items} onNav={onNav} cap={b.cap} empty={b.empty}/></AiCard>;
      case 'risk': return <AiCard key={key} icon={b.icon} title={b.title} meta={b.meta}><AiRiskRows items={b.items} onNav={onNav}/></AiCard>;
      case 'stats': return <AiCard key={key} icon={b.icon} title={b.title} meta={b.meta}><AiStats items={b.items}/></AiCard>;
      case 'bars': return <AiCard key={key} icon={b.icon} title={b.title} meta={b.meta}><AiBars rows={b.rows}/></AiCard>;
      case 'links': return <AiLinks key={key} items={b.items}/>;
      case 'caps': return <AiCaps key={key} title={b.title || 'შესაძლებლობები'} meta={b.meta} items={AI_CAPS} onPick={ask}/>;
      case 'roles': return <AiRoles key={key} b={b} role={role} onPick={(r) => { onRole(r); setMsgs(m => [...m, { id: 'rr' + (++AI_SEQ), role: 'ai', blocks: [{ k: 'text', md: `როლი გადართულია — **${permsOf(r).label}**. ${permsOf(r).note}` }] }]); }}/>;
      case 'num': return <AiNumEdit key={key} b={b} done={done} onApply={(v) => runApply(key, b, v)} onCancel={() => decline(key)}/>;
      case 'pick': return <AiPick key={key} b={b} done={done} onApply={(v) => runApply(key, b, v)} onCancel={() => decline(key)}/>;
      case 'form': return <AiTaskForm key={key} b={b} done={done} onApply={(d) => runApply(key, b, d)} onCancel={() => decline(key)}/>;
      case 'confirm': return <AiConfirm key={key} b={b} done={done} onApply={() => runApply(key, b)} onCancel={() => decline(key)}/>;
      case 'receipt': return <AiReceipt key={key} b={b} entry={journal.find(e => e.id === b.entryId)} onUndo={undo} onNav={onNav}/>;
      default: return null;
    }
  };

  const rail = (
    <aside className={'aiw-rail' + (railOpen ? ' show' : '')} aria-label="კონტექსტი და ისტორია">
      <section className="aiw-rcard">
        <h4>კონტექსტი</h4>
        <div className="aiw-ctx">
          <span className="rl"><Icon n="user" size={13}/>{permsOf(role).label}</span>
          <p>{permsOf(role).note}</p>
        </div>
        {ctxT ? (
          <button className="aiw-ctask" onClick={() => onNav({ view: 'task', taskId: ctxT.uid })}>
            <span className="sp" style={{ background: (spaceById(ctxT.space) || {}).color }}/>
            <span className="tx"><b>{ctxT.title}</b><span className="mono">{ctxT.uid}</span></span>
          </button>
        ) : <p className="aiw-rnone">აქტიური ჩანაწერი არ არის — მიუთითე ID და შემდეგი მოთხოვნები მასზე გავრცელდება.</p>}
        {ctxT ? <button className="aiw-clear" onClick={() => setCtxTask(null)}><Icon n="x" size={12}/> კონტექსტის მოხსნა</button> : null}
      </section>

      <section className="aiw-rcard">
        <h4>საუბრების ისტორია <button className="aiw-hall" onClick={() => { setPage('hist'); setRailOpen(false); setHq(''); }}>ყველას ნახვა <span className="mono">{hist.length}</span></button></h4>
        {hist.length === 0 ? <p className="aiw-rnone">ისტორია ცარიელია — დასრულებული საუბარი აქ შეინახება.</p> : (
          <div className="aiw-hl">
            {hist.slice(0, 4).map(h => (
              <div key={h.id} className={'aiw-hi' + (curHist === h.id ? ' on' : '')}>
                <button className="op" onClick={() => openHist(h)} title={h.title}>
                  <b>{h.title}</b>
                  <span className="t">{h.at} · {h.n} მოთხოვნა</span>
                </button>
                <button className="rm" onClick={() => dropHist(h.id)} aria-label="საუბრის წაშლა"><Icon n="trash" size={12}/></button>
              </div>
            ))}
          </div>
        )}
      </section>

      <section className="aiw-rcard">
        <h4>„/“ ბრძანებები</h4>
        <div className="aiw-cmds">
          {AI_SLASH.map(s => <button key={s.c} onClick={() => ask(s.ex)}><span className="mono">{s.c}</span>{s.title}</button>)}
        </div>
      </section>
    </aside>
  );

  const hfil = hist.filter(h => !hq.trim() || (h.title + ' ' + (h.q || '')).toLowerCase().includes(hq.trim().toLowerCase()));
  const hgroups = hfil.reduce((a, h) => { const d = h.day || 'უფრო დროები'; (a[d] = a[d] || []).push(h); return a; }, {});
  const histPage = (
    <div className="aiw-main">
      <div className="aiw-head">
        <div className="ti">
          <span className="glyph"><Icon n="clock" size={18}/></span>
          <div>
            <h1>საუბრების ისტორია</h1>
            <span>{hist.length} საუბარი · ინახება 90 დღე, შემდეგ ავტომატურად იშლება.</span>
          </div>
        </div>
        <div className="ac">
          <button className="tb-btn outline sm" onClick={() => setPage('chat')}><Icon n="back" size={13}/> <span className="lb">საუბარი</span></button>
          <button className="tb-btn primary sm" onClick={reset}><Icon n="plus" size={13}/> <span className="lb">ახალი საუბარი</span></button>
        </div>
      </div>
      <div className="aiw-hpage">
        <div className="aiw-hsearch">
          <Icon n="search" size={15}/>
          <input value={hq} onChange={e => setHq(e.target.value)} placeholder="ძებნა საუბრებში…" aria-label="ძებნა საუბრებში"/>
          {hq ? <button onClick={() => setHq('')} aria-label="გასუფთავება"><Icon n="x" size={13}/></button> : null}
        </div>
        {hfil.length === 0 ? <p className="aiw-hempty">{hist.length ? 'შესაბამისი საუბარი ვერ მოიძებნა.' : 'ისტორია ცარიელია — დაწყებისთვის დაბრუნდი საუბარში.'}</p> : Object.keys(hgroups).map(d => (
          <section key={d} className="aiw-hgrp">
            <h3>{d} <span className="mono">{hgroups[d].length}</span></h3>
            <div className="aiw-hrows">
              {hgroups[d].map(h => (
                <div key={h.id} className={'aiw-hrow' + (curHist === h.id ? ' on' : '')}>
                  <button className="op" onClick={() => openHist(h)}>
                    <b>{h.title}</b>
                    <span className="mt">{h.at} · {h.n} მოთხოვნა{h.ctx ? ' · ' : ''}{h.ctx ? <span className="mono">{h.ctx}</span> : null}</span>
                  </button>
                  <div className="ax">
                    <button onClick={() => openHist(h)}>გახსნა <Icon n="arrow" size={13}/></button>
                    <button className="rm" onClick={() => dropHist(h.id)} aria-label="საუბრის წაშლა"><Icon n="trash" size={14}/></button>
                  </div>
                </div>
              ))}
            </div>
          </section>
        ))}
      </div>
    </div>
  );

  return (
    <div className={'aiw' + (page === 'hist' ? ' one' : '')}>
      {page === 'hist' ? histPage : (
      <div className="aiw-main">
        <div className="aiw-head">
          <div className="ti">
            <span className="glyph"><Icon n="sparkle" size={18}/></span>
            <div>
              <h1>AI ასისტენტი</h1>
              <span>სისტემის ყველა ფუნქცია — საუბრით. შემოთავაზება → დადასტურება → შესრულება.</span>
            </div>
          </div>
          <div className="ac">
            <span className="aiw-mode mono" title="AI Gateway — on-prem, PII ანონიმიზებული">on-prem · PII ✓</span>
            <button className="tb-btn outline sm" onClick={reset}><Icon n="plus" size={13}/> <span className="lb">ახალი საუბარი</span></button>
            <button className="tb-btn outline sm aiw-railtog" onClick={() => setRailOpen(v => !v)} aria-expanded={railOpen}>
              <Icon n="clock" size={13}/> ისტორია
            </button>
          </div>
        </div>

        <div className="aiw-scroll" ref={scRef}>
          <div className="aiw-thread">
            {msgs.map(m => (
              <div key={m.id} className={'aiw-turn ' + (m.role === 'me' ? 'me' : 'ai')}>
                <span className="aiw-av" aria-hidden="true">{m.role === 'me' ? 'თქ' : 'AI'}</span>
                <div className="aiw-stack">
                  {m.role === 'me'
                    ? <div className="aiw-bub">{m.text}</div>
                    : m.thinking
                      ? <div className="aiw-bub thinking"><AIThinkBot/><span className="aiw-thinklb">ვამუშავებ…</span></div>
                      : (m.blocks || []).map((b, i) => renderBlock(m.id, b, i))}
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="aiw-comp">
          {slash.length ? (
            <div className="aiw-slash" role="listbox" aria-label="ბრძანებები">
              {slash.map(s => (
                <button key={s.c} role="option" aria-selected="false" onClick={() => ask(s.ex)}>
                  <span className="mono">{s.c}</span><b>{s.title}</b><span className="ex">{s.ex}</span>
                </button>
              ))}
            </div>
          ) : (
            <div className="aiw-chips">
              {chips.map(c => <button key={c} className="ai-sug" onClick={() => ask(c)}>{c}</button>)}
            </div>
          )}
          <div className="aiw-inp">
            {ctxT ? <span className="aiw-cchip mono" title={ctxT.title}>{ctxT.uid}<button onClick={() => setCtxTask(null)} aria-label="კონტექსტის მოხსნა"><Icon n="x" size={11}/></button></span> : null}
            <label className="sr-only" htmlFor="aiw-i">მოთხოვნა AI ასისტენტს</label>
            <textarea id="aiw-i" ref={inpRef} rows="1" value={val} disabled={busy}
              placeholder={ctxT ? `მოთხოვნა ${ctxT.uid}-ზე — ან „/“ ბრძანებისთვის…` : 'დაწერე რა გააკეთო — ან დააჭირე „/“ ბრძანებებისთვის…'}
              onChange={e => setVal(e.target.value)}
              onKeyDown={e => {
                if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); if (slash.length) ask(slash[0].ex); else ask(); }
              }}/>
            <button className="sn" onClick={() => ask()} disabled={busy || !val.trim()} aria-label="გაგზავნა"><Icon n="send" size={15}/></button>
          </div>
          <p className="aiw-foot">Enter — გაგზავნა · Shift+Enter — ახალი ხაზი · მოქმედება სრულდება მხოლოდ დადასტურების შემდეგ</p>
        </div>
      </div>
      )}
      {page === 'hist' ? null : rail}
    </div>
  );
}

Object.assign(window, { AIChatView, AI_CAPS, AI_SLASH, aiPlan, aiRisks });
