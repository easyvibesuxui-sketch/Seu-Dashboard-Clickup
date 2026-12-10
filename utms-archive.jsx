// UTMS — არქივი: ავტომატური დაარქივება (grace period), აღდგენა, შაბლონად გამოყენება
const { useState: useStateAr } = React;

// --- policy ---------------------------------------------------------------
// mode: 'instant' → დამტკიცებისთანავე; 'grace' → N თვის შემდეგ (default 6).
// ხელით დაარქივება განზრახ არ არსებობს — ერთადერთი გზა სტატუსია.
const ARCHIVE_POLICY = { mode: 'grace', months: 6 };
const AR_OPTIONS = [
  { mode:'instant', months:0,  label:'მყისიერად' },
  { mode:'grace',   months:3,  label:'3 თვე' },
  { mode:'grace',   months:6,  label:'6 თვე' },
  { mode:'grace',   months:12, label:'12 თვე' },
];

const arIso = (d) => d.toISOString().slice(0, 10);
const arToday = () => arIso(GANTT_TODAY);
const arAddMonths = (iso, m) => { const d = new Date(iso), day = d.getDate(); d.setMonth(d.getMonth() + m); if (d.getDate() < day) d.setDate(0); return arIso(d); };
const arDaysTo = (iso) => Math.round((new Date(iso) - new Date(arToday())) / 86400000);
const arFmt = (iso) => { if (!iso) return '—'; const [y, m, d] = iso.split('-'); return `${d}.${m}.${y}`; };
const arKids = (t) => UTMS_TASKS.filter(x => x.parent === t.uid);
const arRoot = (t) => t.parent ? (UTMS_TASKS.find(x => x.uid === t.parent) || t) : t;
const arBundle = (root) => [root, ...arKids(root)];
const arLog = (t, who, text) => { if (t && t.log && window.logAdd) window.logAdd(t, who, text); };

// --- rollup: პროექტი მთლიანად დამტკიცებულია, თუ ყველა ქვე-თიკეთი დამტკიცებულია ---
function rollupApprovals() {
  UTMS_TASKS.forEach(p => {
    if (p.parent || p.rollupOff) return;
    const kids = arKids(p);
    if (!kids.length) return;
    if (kids.every(k => k.status === 'approved') && p.status !== 'approved') {
      p.status = 'approved'; p.progress = 100; p.autoApproved = true;
      p.approvedAt = kids.map(k => k.approvedAt).filter(Boolean).sort().pop() || arToday();
      arLog(p, 'sys', `ყველა ქვე-ამოცანა დამტკიცდა (${kids.length}/${kids.length}) — პროექტი ავტომატურად დამტკიცებულია`);
    }
  });
}

// --- archive state --------------------------------------------------------
// ქვე-თიკეთი დამოუკიდებლად არასოდეს არქივდება: არქივის ერთეული = პროექტი + მისი ქვე-თიკეთები.
function arApprovedOn(root) {
  if (root.status !== 'approved') return null;
  const dates = [root.approvedAt, ...arKids(root).map(k => k.approvedAt)].filter(Boolean).sort();
  return dates.length ? dates[dates.length - 1] : null;
}
function archiveDueOf(root) {
  const a = arApprovedOn(root);
  if (!a) return null;
  return ARCHIVE_POLICY.mode === 'instant' ? a : arAddMonths(a, ARCHIVE_POLICY.months);
}
function archiveStateOf(task) {
  const root = arRoot(task);
  // ხელით დაარქივება (ადმინისტრატორი) ჭრის ავტომატურ ათვლას
  if (root.archivedManual) return { state: 'archived', root, manual: root.archivedManual, approvedOn: root.approvedAt || null, due: root.archivedManual.at, days: 0 };
  const approvedOn = arApprovedOn(root);
  if (!approvedOn) return { state: 'active', root };
  const due = archiveDueOf(root);
  return { state: due <= arToday() ? 'archived' : 'grace', root, approvedOn, due, days: arDaysTo(due) };
}
const isArchived = (t) => archiveStateOf(t).state === 'archived';
const isDeletedTask = (t) => !!t.deleted;
const activeTasks = () => { rollupApprovals(); return UTMS_TASKS.filter(t => !t.deleted && !isArchived(t)); };
const archivedRoots = () => { rollupApprovals(); return UTMS_TASKS.filter(t => !t.parent && !t.deleted && archiveStateOf(t).state === 'archived'); };
const graceRoots = () => { rollupApprovals(); return UTMS_TASKS.filter(t => !t.parent && !t.deleted && archiveStateOf(t).state === 'grace'); };
// წაშლილი (soft delete) — ჩანს მხოლოდ არქივის შესაბამის ჩანართში
const deletedRoots = () => UTMS_TASKS.filter(t => t.deleted && !(t.parent && (UTMS_TASKS.find(x => x.uid === t.parent) || {}).deleted));

// --- restore --------------------------------------------------------------
// 'work'   → სამუშაო ხელახლა იხსნება: მთელი კვანძი მიმდინარეზე ბრუნდება, დამტკიცება უქმდება.
// 'review' → მხოლოდ დოკუმენტური შესწორება: პროექტი უბრუნდება კურატორს, ქვე-თიკეთები ხელუხლებელია.
function restoreBundle(root, mode, reason) {
  const items = arBundle(root);
  root.archivedManual = null;
  root.rollupOff = true;
  root.restored = { at: arToday(), mode, reason };
  if (mode === 'work') {
    items.forEach(x => {
      x.approvedAt = null;
      if (x.status === 'approved') { x.status = 'in_progress'; x.autoApproved = false; }
      arLog(x, 'sys', `არქივიდან აღდგენა — სტატუსი: დამტკიცებული → ${UTMS_STATUS.in_progress.label} · საფუძველი: ${reason}`);
    });
  } else {
    root.approvedAt = null; root.autoApproved = false;
    root.status = 'pending_review'; root.reviewStage = 1;
    arLog(root, 'sys', `არქივიდან აღდგენა შესწორებისთვის — სტატუსი: დამტკიცებული → ${UTMS_STATUS.pending_review.label} · საფუძველი: ${reason}`);
  }
  return items.length;
}

// --- template -------------------------------------------------------------
// არქივირებული ჩანაწერი → ახალი დრაფტი: სტრუქტურა და გეგმა ნარჩუნდება, ფაქტი — არა.
function arNextUid(space) {
  const pre = space.split('.')[0], yr = GANTT_TODAY.getFullYear();
  let n = UTMS_TASKS.length + 1, uid;
  do { uid = `${pre}-${yr}-${String(n).padStart(4, '0')}`; n++; } while (UTMS_TASKS.some(t => t.uid === uid));
  return uid;
}
function arShift(iso, days) { const d = new Date(iso); d.setDate(d.getDate() + days); return arIso(d); }
function templateFrom(root) {
  const uid = arNextUid(root.space);
  const shift = Math.round((new Date(arToday()) - new Date(root.start)) / 86400000);
  const blank = (t, newUid, parent) => ({
    ...t, uid: newUid, parent, status: 'draft', progress: 0, spent: 0,
    start: arShift(t.start, shift), end: arShift(t.end, shift),
    kpi: { ...t.kpi, current: t.kpi.base }, kpis: undefined, tags: [...(t.tags || [])],
    approvedAt: null, autoApproved: false, restored: null, rollupOff: false, templateOf: root.uid,
    comments: undefined, files: undefined, log: undefined, __seeded: false,
    draft: { updated: arToday(), author: UTMS_ME, missing: [] },
  });
  const copy = blank(root, uid, null);
  copy.title = root.title + ' — ახალი ციკლი';
  UTMS_TASKS.push(copy);
  arKids(root).forEach((k, i) => UTMS_TASKS.push(blank(k, `${uid}.${i + 1}`, uid)));
  copy.hasChildren = arKids(root).length > 0;
  return copy;
}

// --- seed: ისტორიული, უკვე დაარქივებული ჩანაწერები + დამტკიცების თარიღები ---
(function arSeed() {
  const stamp = { 'FAC-2025-0184.1': '2025-10-09', 'FAC-2025-0142': '2025-09-26', 'ADM-2025-0058': '2025-10-31', 'FAC-2025-0131': '2025-10-02' };
  UTMS_TASKS.forEach(t => { if (stamp[t.uid]) t.approvedAt = stamp[t.uid]; });
  const mk = (o) => Object.assign({ priority: 'med', stakeholders: [], parent: null, hasChildren: false, status: 'approved', progress: 100 }, o);
  UTMS_TASKS.push(
    mk({ uid:'FAC-2024-0102', title:'საბაკალავრო პროგრამის აკრედიტაცია — CS', space:'FAC.CS', priority:'high',
      owner:'u2', curator:'u4', stakeholders:['u1','u5'], start:'2024-09-02', end:'2025-04-18', budget:36000, spent:34120,
      kpi:{ label:'აკრედიტაციის კრიტერიუმი', base:0, target:31, current:31 }, tags:['აკრედიტაცია','პროგრამა'],
      hasChildren:true, approvedAt:'2025-04-20', desc:'შვიდწლიანი აკრედიტაცია მოპოვებულია — თვითშეფასების ანგარიში, ვიზიტი და სამოქმედო გეგმა დასრულებულია.' }),
    mk({ uid:'FAC-2024-0102.1', title:'თვითშეფასების ანგარიში', space:'FAC.CS', parent:'FAC-2024-0102', owner:'u2', curator:'u4',
      start:'2024-09-02', end:'2024-12-20', budget:9000, spent:8600, kpi:{ label:'შევსებული სტანდარტი', base:0, target:5, current:5 },
      tags:['დოკუმენტაცია'], approvedAt:'2025-01-08' }),
    mk({ uid:'FAC-2024-0102.2', title:'აკრედიტაციის ვიზიტი და ინტერვიუები', space:'ADM', parent:'FAC-2024-0102', owner:'u1', curator:'u4',
      start:'2025-01-15', end:'2025-03-01', budget:14000, spent:13200, kpi:{ label:'ჩატარებული სესია', base:0, target:9, current:9 },
      tags:['ვიზიტი'], approvedAt:'2025-03-14' }),
    mk({ uid:'FAC-2024-0102.3', title:'სამოქმედო გეგმა რეკომენდაციებზე', space:'RES', parent:'FAC-2024-0102', owner:'u6', curator:'u4',
      start:'2025-03-05', end:'2025-04-18', budget:13000, spent:12320, kpi:{ label:'დახურული რეკომენდაცია', base:0, target:12, current:12 },
      tags:['რეკომენდაცია'], approvedAt:'2025-04-20' }),
    mk({ uid:'ADM-2024-0077', title:'ენერგოეფექტურობის აუდიტი — კორპუსი B', space:'ADM', owner:'u3', curator:'u1',
      start:'2024-10-01', end:'2025-01-31', budget:11000, spent:10450, kpi:{ label:'აუდიტირებული სისტემა', base:0, target:14, current:14 },
      tags:['აუდიტი','ინფრასტრუქტ.'], approvedAt:'2025-02-10', desc:'დასკვნა გადაეცა ადმინისტრაციას; დანაზოგის პროგნოზი — წლიურად 12%.' }),
    mk({ uid:'RES-2024-0031', title:'სამეცნიერო კრებულის გამოცემა — ტომი VII', space:'RES', owner:'u6', curator:'u1', stakeholders:['u2'],
      start:'2024-11-01', end:'2025-04-30', budget:8200, spent:8050, kpi:{ label:'გამოქვეყნებული სტატია', base:0, target:18, current:19 },
      tags:['პუბლიკაცია'], approvedAt:'2025-05-05', desc:'ტომი დაბეჭდილია და განთავსებულია ღია წვდომის რეპოზიტორიაში.' }),
    mk({ uid:'FAC-2025-0009', title:'ზაფხულის სკოლა 2025 — Data Literacy', space:'FAC.BIZ', priority:'high', owner:'u2', curator:'u4', stakeholders:['u3'],
      start:'2025-02-01', end:'2025-07-05', budget:15400, spent:14980, kpi:{ label:'მონაწილე', base:0, target:55, current:61 },
      tags:['სწავლება','ზაფხული'], approvedAt:'2025-07-08', desc:'61 მონაწილე, კმაყოფილების ინდექსი 4.6/5 — შემდეგი ციკლისთვის შაბლონად გამოსადეგი.' }),
    mk({ uid:'ADM-2025-0044', title:'დოკუმენტბრუნვის რეგლამენტის განახლება', space:'ADM', owner:'u1', curator:'u1', stakeholders:['u3'],
      start:'2025-03-01', end:'2025-07-31', budget:2600, spent:2480, kpi:{ label:'განახლებული პროცედურა', base:0, target:16, current:16 },
      tags:['რეგულაცია'], approvedAt:'2025-08-05', desc:'რეგლამენტი ძალაშია 2025 წლის სექტემბრიდან.' }),
  );
})();

// ============ ARCHIVE BANNER (ამოცანის ბარათზე) ============
const ArchiveBanner = ({ t, onNav, onToast, onChange }) => {
  const st = archiveStateOf(t);
  if (st.state === 'active') return null;
  const root = st.root, isRoot = root.uid === t.uid;
  const archived = st.state === 'archived';
  return (
    <div className={'ar-banner' + (archived ? ' on' : '')}>
      <span className="ic"><Icon n={archived ? 'box' : 'clock'} size={15}/></span>
      <div className="tx">
        <b>{archived ? 'არქივირებული — მხოლოდ წასაკითხად' : `დაარქივების რიგში — ${st.days} დღე`}</b>
        <span>
          {st.manual
            ? `დაარქივდა ხელით ${arFmt(st.manual.at)} · ${(userById(st.manual.by) || {}).name || '—'} — ${st.manual.reason}`
            : archived
            ? `დაარქივდა ${arFmt(st.due)} · დამტკიცდა ${arFmt(st.approvedOn)}`
            : `დამტკიცდა ${arFmt(st.approvedOn)} — ავტომატურად გადავა არქივში ${arFmt(st.due)}`}
          {!isRoot && ` · კვანძი: ${root.uid}`}
        </span>
      </div>
      <button className="tb-btn outline sm" onClick={() => onNav({ view: 'archive' })}>არქივში ნახვა</button>
    </div>
  );
};

// ============ ARCHIVE VIEW ============
const ArchiveCard = ({ root, mode, onNav, onToast, onChange }) => {
  const [open, setOpen] = useStateAr(false);
  const [form, setForm] = useStateAr(null); // 'work' | 'review'
  const [reason, setReason] = useStateAr('');
  const st = archiveStateOf(root);
  const kids = arKids(root);
  const sp = spaceById(root.space);
  const doRestore = () => {
    if (!reason.trim()) return;
    const n = restoreBundle(root, form, reason.trim());
    setForm(null); setReason('');
    onToast(`${root.uid} აღდგა არქივიდან — ${n} ჩანაწერი · ${form === 'work' ? UTMS_STATUS.in_progress.label : UTMS_STATUS.pending_review.label}`);
    onChange();
  };
  const doTemplate = () => {
    const c = templateFrom(root);
    onToast(`${c.uid} შეიქმნა ${root.uid}-ის შაბლონიდან — სტატუსი „პროექტი"`);
    onChange();
    onNav({ view: 'drafts' });
  };
  return (
    <div className="ar-card">
      <div className="ar-top">
        <span className="ar-id mono">{root.uid}</span>
        <span className="pill gray"><span className="pdot" style={{ background: sp.color }}/>{sp.name}</span>
        {root.autoApproved && <span className="ar-chip auto">ავტო-დამტკიცება · {kids.length}/{kids.length} ქვე</span>}
        {st.manual && <span className="ar-chip auto">ხელით დაარქივებული</span>}
        <span className="ar-spacer"/>
        {mode === 'archived'
          ? <span className="ar-chip"><Icon n="box" size={11}/> {arFmt(st.due)}</span>
          : <span className={'ar-chip due' + (st.days <= 30 ? ' near' : '')}><Icon n="clock" size={11}/> {st.days} დღეში</span>}
      </div>
      <button className="ar-title" onClick={() => onNav({ view: 'task', taskId: root.uid })}>{root.title}</button>
      <div className="ar-meta">
        <span><i>დამტკიცდა</i> {arFmt(st.approvedOn)}</span>
        <span><i>ბიუჯეტი</i> {fmtMoney(root.spent)} / {fmtMoney(root.budget)}</span>
        <span><i>KPI</i> {root.kpi.current}/{root.kpi.target} {root.kpi.label}</span>
        <AvatarStack ids={[root.owner, root.curator, ...(root.stakeholders || [])]} max={3}/>
      </div>
      {kids.length > 0 && (
        <div className="ar-kids">
          <button className="ar-kids-h" onClick={() => setOpen(!open)} aria-expanded={open}>
            <Icon n={open ? 'chevUp' : 'chevDown'} size={12}/>
            <span>სტრუქტურა დაცულია — {kids.length} ქვე-თიკეთი {mode === 'archived' ? 'არქივში გადავიდა ერთად' : 'გადავა ერთად'}</span>
          </button>
          {open && kids.map(k => (
            <button className="ar-kid" key={k.uid} onClick={() => onNav({ view: 'task', taskId: k.uid })}>
              <span className="mono">{k.uid}</span>
              <span className="nm">{k.title}</span>
              <span className="dt mono">{arFmt(k.approvedAt)}</span>
            </button>
          ))}
        </div>
      )}
      {form ? (
        <div className="ar-form">
          <div className="ar-form-h">აღდგენა — {form === 'work' ? 'სამუშაო ხელახლა იხსნება' : 'დოკუმენტური შესწორება'}</div>
          <div className="ar-radio">
            <button className={'f-btn' + (form === 'work' ? ' has-value' : '')} onClick={() => setForm('work')}>
              <span>მიმდინარე — მთელი კვანძი ({arBundle(root).length} ჩანაწერი) ბრუნდება სამუშაოში, დამტკიცება უქმდება</span>
            </button>
            <button className={'f-btn' + (form === 'review' ? ' has-value' : '')} onClick={() => setForm('review')}>
              <span>დამტკიცების მოლოდინში — მხოლოდ პროექტი უბრუნდება კურატორს, ქვე-თიკეთები ხელუხლებელია</span>
            </button>
          </div>
          <label className="sr-only" htmlFor={'ar-r-' + root.uid}>აღდგენის საფუძველი</label>
          <textarea id={'ar-r-' + root.uid} value={reason} onChange={e => setReason(e.target.value)} rows={2}
            placeholder="აღდგენის საფუძველი — აუცილებელი (ჩაიწერება აქტივობის ჟურნალში)"/>
          <div className="ar-form-a">
            <button className="dr-act" onClick={() => { setForm(null); setReason(''); }}>გაუქმება</button>
            <button className="dr-act primary" disabled={!reason.trim()} onClick={doRestore}>აღდგენის დადასტურება</button>
          </div>
        </div>
      ) : (
        <div className="ar-acts">
          <button className="dr-act" onClick={() => onNav({ view: 'task', taskId: root.uid })}>ბარათის ნახვა</button>
          <button className="dr-act" onClick={() => setForm('work')}><Icon n="revert" size={13}/> აღდგენა</button>
          <button className="dr-act primary" onClick={doTemplate}><Icon n="copy" size={13}/> შაბლონად</button>
        </div>
      )}
    </div>
  );
};

// წაშლილი (soft delete) — აღდგენადი ჩანაწერები
const DeletedCard = ({ t, onNav, onToast, onChange }) => {
  const kids = arKids(t);
  const sp = spaceById(t.space);
  const d = t.deleted || {};
  return (
    <div className="ar-card del">
      <div className="ar-top">
        <span className="ar-id mono">{t.uid}</span>
        <span className="pill gray"><span className="pdot" style={{ background: sp.color }}/>{sp.name}</span>
        <span className="ar-spacer"/>
        <span className="ar-chip del"><Icon n="trash" size={11}/> {arFmt(d.at)}</span>
      </div>
      <button className="ar-title" onClick={() => onNav({ view: 'task', taskId: t.uid })}>{t.title}</button>
      <div className="ar-meta">
        <span><i>წაშალა</i> {(userById(d.by) || {}).name || '—'}</span>
        <span><i>სტატუსი წაშლამდე</i> {UTMS_STATUS[t.status].label}</span>
        {kids.length > 0 && <span><i>ქვე-ამოცანა</i> {kids.length} — თან აღდგება</span>}
      </div>
      {d.reason && <p className="ar-reason"><i>საფუძველი</i> {d.reason}</p>}
      <div className="ar-acts">
        <button className="dr-act" onClick={() => onNav({ view: 'task', taskId: t.uid })}>ბარათის ნახვა</button>
        <button className="dr-act primary" onClick={() => {
          const n = undeleteTask(t);
          onToast(`${t.uid} აღდგა — ${n} ჩანაწერი დაბრუნდა სამუშაო ხედებში`);
          onChange();
        }}><Icon n="revert" size={13}/> აღდგენა</button>
      </div>
    </div>
  );
};

const ArchiveView = ({ onNav, onToast }) => {
  const [tab, setTab] = useStateAr('archived');
  const [q, setQ] = useStateAr('');
  const [space, setSpace] = useStateAr('all');
  const [, setBump] = useStateAr(0);
  const rerender = () => setBump(b => b + 1);

  const setPolicy = (o) => {
    ARCHIVE_POLICY.mode = o.mode; ARCHIVE_POLICY.months = o.months;
    rerender();
    onToast(o.mode === 'instant'
      ? 'პოლიტიკა: დამტკიცებული ჩანაწერი მყისიერად გადადის არქივში'
      : `პოლიტიკა: არქივში გადასვლა დამტკიცებიდან ${o.months} თვეში`);
  };

  const filt = (list) => list.filter(t => (space === 'all' || t.space === space)
    && (!q.trim() || (t.title + ' ' + t.uid + ' ' + (t.tags || []).join(' ')).toLowerCase().includes(q.trim().toLowerCase())));
  const arch = filt(archivedRoots());
  const grace = filt(graceRoots());
  const del = filt(deletedRoots());
  const rows = tab === 'archived' ? arch : tab === 'grace' ? grace : del;
  const totalItems = archivedRoots().reduce((a, r) => a + arBundle(r).length, 0);

  return (
    <div>
      <div className="page-head">
        <div>
          <h1>არქივი</h1>
          <div className="sub">{archivedRoots().length} არქივირებული ჩანაწერი · სულ {totalItems} თიკეთი სტრუქტურასთან ერთად. დაარქივება ავტომატურია — ადმინისტრატორი დამატებით არქივებს ხელით, საფუძვლით.</div>
        </div>
        <div className="actions">
          <div className="tabs" role="group" aria-label="არქივის ხედი">
            <button className="tab" aria-pressed={tab === 'archived'} onClick={() => setTab('archived')}><Icon n="box" size={14}/> არქივი {arch.length}</button>
            <button className="tab" aria-pressed={tab === 'grace'} onClick={() => setTab('grace')}><Icon n="clock" size={14}/> რიგში {grace.length}</button>
            <button className="tab" aria-pressed={tab === 'deleted'} onClick={() => setTab('deleted')}><Icon n="trash" size={14}/> წაშლილი {del.length}</button>
          </div>
        </div>
      </div>

      <div className="ar-policy">
        <div className="ar-pol-l">
          <b>როდის გადადის არქივში</b>
          <span>სტატუსი „დამტკიცებული“ იწყებს ათვლას. პროექტი არქივდება მაშინ, როცა მისი <b>ყველა</b> ქვე-თიკეთი დამტკიცებულია — და მთელი კვანძი გადადის ერთად, კავშირების დარღვევის გარეშე.</span>
        </div>
        <div className="ar-pol-r">
          {AR_OPTIONS.map(o => (
            <button key={o.label} className={'ar-opt' + (ARCHIVE_POLICY.mode === o.mode && (o.mode === 'instant' || ARCHIVE_POLICY.months === o.months) ? ' on' : '')}
              onClick={() => setPolicy(o)}>{o.label}</button>
          ))}
        </div>
      </div>

      <div className="filter-bar">
        <div className="ar-search">
          <Icon n="search" size={14}/>
          <label className="sr-only" htmlFor="ar-q">ძებნა არქივში</label>
          <input id="ar-q" value={q} onChange={e => setQ(e.target.value)} placeholder="ძებნა — დასახელება, ID, თეგი"/>
        </div>
        <button className={'f-btn' + (space === 'all' ? ' has-value' : '')} onClick={() => setSpace('all')}>ყველა სივრცე</button>
        {UTMS_SPACES.map(s => (
          <button key={s.id} className={'f-btn' + (space === s.id ? ' has-value' : '')} onClick={() => setSpace(s.id)}>
            <span className="pdot" style={{ background: s.color }}/> {s.id}
          </button>
        ))}
      </div>

      {rows.length === 0 ? (
        <div className="dr-empty">
          <Icon n={tab === 'archived' ? 'box' : tab === 'grace' ? 'clock' : 'trash'} size={22}/>
          <b>{tab === 'archived' ? 'არქივი ცარიელია' : tab === 'grace' ? 'რიგი ცარიელია' : 'წაშლილი ჩანაწერი არ არის'}</b>
          <span>{tab === 'archived'
            ? 'დამტკიცებული ჩანაწერები აქ ავტომატურად ჩნდება ათვლის ვადის ამოწურვისას.'
            : tab === 'grace'
            ? 'ამჟამად არცერთი დამტკიცებული ჩანაწერი არ ელოდება დაარქივებას.'
            : 'წაშლა სანამდვილოა — წაშლილი ჩანაწერი აქ გამოჩნდება და აღდგენადია.'}</span>
        </div>
      ) : (
        <div className="dr-grid">
          {tab === 'deleted'
            ? rows.map(r => <DeletedCard key={r.uid} t={r} onNav={onNav} onToast={onToast} onChange={rerender}/>)
            : rows.map(r => <ArchiveCard key={r.uid} root={r} mode={tab} onNav={onNav} onToast={onToast} onChange={rerender}/>)}
        </div>
      )}
    </div>
  );
};

Object.assign(window, {
  ARCHIVE_POLICY, ArchiveView, ArchiveBanner,
  rollupApprovals, archiveStateOf, archiveDueOf, isArchived, isDeletedTask, activeTasks, archivedRoots, graceRoots, deletedRoots,
  restoreBundle, templateFrom, arFmt, arToday,
});
