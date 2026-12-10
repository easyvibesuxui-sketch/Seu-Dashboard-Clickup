// UTMS — სატესტო მონაცემთა რეჟიმები: ნორმალური · 150 · 300 · ცარიელი · შეცდომა
// რეჟიმი ინახება localStorage-ში; გადართვა გვერდს გადატვირთავს, რომ ყველა მოდული ახალ მონაცემზე აიგოს.
const DS_KEY = 'utms.dataset.v1', DS_ERR_KEY = 'utms.dataset.err.v1';
const DS_MODES = [
  { id: 'normal', label: 'ნორმალური', short: 'ნორმ.' },
  { id: 'x150', label: '150 ამოცანა', short: '150' },
  { id: 'x300', label: '300 ამოცანა', short: '300' },
  { id: 'empty', label: 'ცარიელი', short: 'ცარიელი' },
  { id: 'error', label: 'შეცდომა', short: 'შეცდომა' },
];
const DS_ERRORS = [
  { id: 'network', label: 'კავშირი', icon: 'st-offline', code: 'ERR_NETWORK',
    title: 'სერვერთან კავშირი ვერ დამყარდა', text: 'შეამოწმე ინტერნეტ-კავშირი. მონაცემები არ დაკარგულა — კავშირის აღდგენისთანავე ჩაიტვირთება.' },
  { id: 'server', label: '500', icon: 'st-server', code: 'HTTP 500',
    title: 'სერვერზე მოხდა შეცდომა', text: 'მოთხოვნა ვერ დამუშავდა. სცადე ხელახლა რამდენიმე წუთში — თუ პრობლემა გაგრძელდა, მიმართე IT მხარდაჭერას.' },
  { id: 'forbidden', label: '403', icon: 'st-lock', code: 'HTTP 403',
    title: 'ამ გვერდზე წვდომა არ გაქვს', text: 'შენი როლით ეს მონაცემები დახურულია. წვდომის მოთხოვნისთვის მიმართე სისტემის ადმინისტრატორს.' },
  { id: 'timeout', label: 'ვადა', icon: 'clock', code: 'TIMEOUT 30s',
    title: 'პასუხის მოლოდინის დრო ამოიწურა', text: 'სერვერი ძალიან დიდხანს პასუხობს. სცადე ხელახლა ან შეამცირე ფილტრის მოცულობა.' },
];
const dsRead = (k, d) => { try { return localStorage.getItem(k) || d; } catch (e) { return d; } };
const UTMS_DATASET = DS_MODES.some(m => m.id === dsRead(DS_KEY)) ? dsRead(DS_KEY) : 'normal';
const UTMS_DATASET_ERR = DS_ERRORS.find(e => e.id === dsRead(DS_ERR_KEY)) || DS_ERRORS[0];
const UTMS_BASE_COUNT = UTMS_TASKS.length;
function setDataset(mode, err) {
  try { localStorage.setItem(DS_KEY, mode); if (err) localStorage.setItem(DS_ERR_KEY, err); } catch (e) {}
  location.reload();
}

// --- დეტერმინისტული გენერატორი (ერთი და იგივე seed → იგივე მონაცემი ყოველ ჩატვირთვაზე)
function dsGenerate(count) {
  let s = 20260114;
  const r = () => { s |= 0; s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
  const pick = (a) => a[Math.floor(r() * a.length)];
  const int = (a, b) => a + Math.floor(r() * (b - a + 1));
  const some = (a, n) => { const c = [...a], o = []; while (o.length < n && c.length) o.push(c.splice(Math.floor(r() * c.length), 1)[0]); return o; };
  const iso = (d) => d.toISOString().slice(0, 10);
  const addD = (d, n) => { const x = new Date(d); x.setDate(x.getDate() + n); return x; };
  const weighted = (w) => { let x = r() * w.reduce((a, b) => a + b[1], 0); for (const [k, v] of w) { if ((x -= v) < 0) return k; } return w[0][0]; };

  const OBJ = [
    ['სილაბუსების', 'FAC.CS'], ['ლაბორატორიის', 'FAC.CS'], ['ონლაინ სწავლების პლატფორმის', 'FAC.CS'], ['დოქტორანტურის პროგრამის', 'FAC.CS'],
    ['საგამოცდო ცენტრის', 'FAC.CS'], ['კიბერუსაფრთხოების კურსის', 'FAC.CS'], ['პრაქტიკის პროგრამის', 'FAC.BIZ'], ['კარიერული ცენტრის', 'FAC.BIZ'],
    ['ალუმნი ქსელის', 'FAC.BIZ'], ['MBA პროგრამის', 'FAC.BIZ'], ['საერთაშ. პარტნიორობის', 'FAC.BIZ'], ['სტიპენდიების', 'FAC.BIZ'],
    ['ბიბლიოთეკის', 'ADM'], ['HR პოლიტიკის', 'ADM'], ['შესყიდვების გეგმის', 'ADM'], ['კამპუსის ინფრასტრუქტურის', 'ADM'],
    ['IT უსაფრთხოების', 'ADM'], ['ხარისხის მართვის', 'ADM'], ['სტუდენტური სერვისების', 'ADM'], ['ვებგვერდის', 'ADM'],
    ['კვლევითი გრანტის', 'RES'], ['სამეცნიერო ჟურნალის', 'RES'], ['მონაცემთა ბაზის', 'RES'], ['ეთიკის კომისიის', 'RES'], ['ტექნოლოგიური ტრანსფერის', 'RES'],
  ];
  const ACT = ['განახლება', 'აუდიტი', 'რევიზია', 'დანერგვა', 'მიგრაცია', 'წლიური ანგარიში', 'შეფასება', 'ოპტიმიზაცია', 'დოკუმენტაცია', 'მომზადება', 'სტანდარტიზაცია', 'გაფართოება'];
  const SUF = ['', '', '', ' — ეტაპი II', ' — 2026', ' — გაზაფხ. სემესტრი', ' — პილოტი', ' — აკრედიტაციისთვის'];
  const LONG = ' — ფაკულტეტთაშორისი სამუშაო ჯგუფის რეკომენდაციების გათვალისწინებით და გარე ექსპერტების ჩართულობით';
  const SUB = ['მოთხოვნების შეგროვება', 'ტექნიკური დავალება', 'შესყიდვის პროცედურა', 'პილოტური ტესტირება', 'ტრენინგი თანამშრომლებისთვის', 'საბოლოო ანგარიში'];
  const KPI = ['დასრულებული ეტაპი', 'განახლებული დოკუმენტი', 'ჩართული თანამშრომელი', 'მომსახურებული სტუდენტი', 'ხელმოწერილი შეთანხმება', 'დანერგილი მოდული', 'გამოქვეყნებული სტატია', 'ჩატარებული ტრენინგი'];
  const TAGS = ['IT', 'კვლევა', 'სწავლება', 'ფინანსები', 'HR', 'ინფრასტრუქტ.', 'აკრედიტაცია', 'სტუდენტი', 'პარტნიორობა', 'გრანტი', 'რეგულაცია', 'პუბლიკაცია'];
  const DESC = ['ეტაპობრივი შესრულება კვარტალური ანგარიშგებით.', 'შემსრულებელი გუნდი დაკომპლექტებულია; მიმდინარეობს დაგეგმვა.', 'საჭიროებს კურატორის რეგულარულ ვერიფიკაციას.', 'ბიუჯეტი შეთანხმებულია ფინანსურ სამსახურთან.', 'მონაცემები გროვდება ფაკულტეტებიდან.'];
  const MISSING = ['ბიუჯეტი', 'KPI სამიზნე', 'Stakeholders', 'აღწერა'];
  const PEOPLE = ['u1', 'u2', 'u3', 'u4', 'u5', 'u6'];
  const STAKE = ['u1', 'u2', 'u3', 'u4', 'u5', 'u6', 'g-deans', 'g-prog', 'g-top', 'g-acad', 'g-adm'];
  const ST_W = [['in_progress', 30], ['pending', 14], ['pending_review', 11], ['pending_cr', 8], ['approved', 21], ['suspended', 7], ['draft', 9]];
  const today = new Date(GANTT_TODAY), seq = {};
  const nextUid = (space, y) => { const p = space.split('.')[0], k = p + y; seq[k] = (seq[k] || 1000) + 1; return `${p}-${y}-${seq[k]}`; };

  const mk = (o) => {
    const status = o.status || weighted(ST_W);
    const [obj, home] = o.obj || pick(OBJ);
    const space = o.space || (r() < 0.82 ? home : pick(SPACES).id);
    let start, end;
    if (status === 'approved') { end = addD(today, -int(5, 140)); start = addD(end, -int(20, 150)); }
    else if (status === 'pending' || status === 'draft') { start = addD(today, int(7, 120)); end = addD(start, int(30, 200)); }
    else if (status === 'pending_review') { end = addD(today, int(-20, 25)); start = addD(end, -int(30, 160)); }
    else { start = addD(today, -int(10, 150)); end = addD(today, r() < 0.2 ? -int(1, 40) : int(5, 160)); }
    if (o.within) { start = new Date(Math.max(start, new Date(o.within.start))); end = new Date(Math.min(Math.max(end, addD(start, 7)), new Date(o.within.end))); }
    const progress = status === 'approved' || status === 'pending_review' ? 100 : status === 'pending' || status === 'draft' ? 0 : int(4, 92);
    const target = pick([1, 3, 5, 8, 10, 12, 20, 40, 60, 150, 400]);
    const budget = r() < 0.15 ? 0 : int(8, 900) * 100;
    const owner = o.owner || pick(PEOPLE);
    const title = o.title || (obj + ' ' + pick(ACT) + pick(SUF) + (r() < 0.04 ? LONG : ''));
    const y = start.getFullYear() < 2026 ? 2025 : 2026;
    const t = {
      uid: o.uid || nextUid(space, y), title, space, status, priority: weighted([['high', 28], ['med', 50], ['low', 22]]),
      owner, curator: pick(['u1', 'u4']), stakeholders: some(STAKE.filter(x => x !== owner), int(0, 4)),
      start: iso(start), end: iso(end), budget, spent: Math.round(budget * progress / 100 * (0.6 + r() * 0.5) / 100) * 100,
      kpi: { label: pick(KPI), base: 0, target, current: Math.round(target * progress / 100) },
      tags: some(TAGS, int(1, 3)), progress, parent: o.parent || null, hasChildren: false, desc: pick(DESC), generated: true,
    };
    if (status === 'pending_review') t.reviewStage = 1;
    if (status === 'draft') t.draft = { updated: iso(addD(today, -int(0, 40))), author: owner, missing: r() < 0.5 ? [] : some(MISSING, int(1, 3)) };
    return t;
  };

  const out = [];
  while (out.length < count) {
    const p = mk({});
    out.push(p);
    if (p.status !== 'draft' && p.status !== 'pending' && r() < 0.12 && out.length + 2 <= count) {
      p.hasChildren = true;
      const n = Math.min(int(2, 4), count - out.length);
      for (let i = 0; i < n; i++) {
        const st = p.status === 'approved' ? 'approved' : pick(['approved', 'in_progress', 'in_progress', 'pending', 'pending_review']);
        out.push(mk({ status: st, parent: p.uid, uid: p.uid + '.' + (i + 1), title: SUB[i % SUB.length], within: { start: p.start, end: p.end }, obj: [null, p.space], space: r() < 0.7 ? p.space : pick(SPACES).id }));
      }
    }
  }
  return out;
}

if (UTMS_DATASET === 'x150') UTMS_TASKS.push(...dsGenerate(150));
if (UTMS_DATASET === 'x300') UTMS_TASKS.push(...dsGenerate(Math.max(0, 300 - UTMS_BASE_COUNT)));
if (UTMS_DATASET === 'empty') UTMS_TASKS.length = 0;

// --- ზოგადი მდგომარეობის ბლოკი: ცარიელი / შეცდომა / ვერ მოიძებნა
const UtStateBox = ({ icon = 'st-inbox', tone, title, text, code, children, compact }) => (
  <div className={'st-state' + (tone ? ' ' + tone : '') + (compact ? ' compact' : '')} role={tone === 'err' ? 'alert' : undefined}>
    <span className="st-ic"><Icon n={icon} size={compact ? 18 : 22}/></span>
    <b>{title}</b>
    {text && <span className="st-tx">{text}</span>}
    {code && <code className="st-code">{code}</code>}
    {children && <div className="st-acts">{children}</div>}
  </div>
);

// --- სრულგვერდიანი ჩატვირთვის შეცდომა — „ხელახლა ცდა“ აჩვენებს ჩატვირთვას და ისევ ვარდება
const UtLoadFail = ({ view }) => {
  const [busy, setBusy] = React.useState(false);
  const [tries, setTries] = React.useState(0);
  const e = UTMS_DATASET_ERR;
  const retry = () => { setBusy(true); setTimeout(() => { setBusy(false); setTries(n => n + 1); window.utmsToast && window.utmsToast('ხელახლა ცდა ვერ მოხერხდა — ' + e.code, { tone: 'err' }); }, 1300); };
  if (busy) return (
    <div className="st-skel" aria-busy="true" aria-label="იტვირთება">
      <div className="st-skel-h"><i/><i/></div>
      <div className="st-skel-g">{[0, 1, 2, 3].map(i => <i key={i}/>)}</div>
      {[0, 1, 2, 3, 4, 5].map(i => <div key={i} className="st-skel-r"><i/><i/><i/></div>)}
    </div>
  );
  return (
    <div className="st-page">
      <UtStateBox icon={e.icon} tone="err" title={e.title} text={e.text}
        code={e.code + ' · ' + (ROUTE_TITLES_DS[view] || view) + (tries ? ' · მცდელობა ' + (tries + 1) : '')}>
        {e.id !== 'forbidden' && <button className="tb-btn primary" onClick={retry}><Icon n="st-refresh" size={13}/> ხელახლა ცდა</button>}
        {e.id === 'forbidden' && <button className="tb-btn primary" onClick={() => window.utmsToast && window.utmsToast('წვდომის მოთხოვნა გაეგზავნა ადმინისტრატორს')}><Icon n="st-lock" size={13}/> წვდომის მოთხოვნა</button>}
        <button className="tb-btn outline" onClick={() => setDataset('normal')}>ნორმალურ მონაცემებზე დაბრუნება</button>
      </UtStateBox>
    </div>
  );
};
const ROUTE_TITLES_DS = { dashboard: 'დეშბორდი', tasks: 'ამოცანები', drafts: 'პროექტები', aitickets: 'AI თიქეთები', task: 'ამოცანა', calendar: 'კალენდარი', archive: 'არქივი', analytics: 'ანალიტიკა', search: 'ძიება', notifs: 'შეტყობინებები' };

// ამოცანა ვერ მოიძებნა (წაშლილი / არასწორი ბმული / ცარიელი რეჟიმი)
const UtTaskMissing = ({ id, onNav }) => (
  <div className="st-page">
    <UtStateBox icon="st-search0" title="ამოცანა ვერ მოიძებნა" code={id ? 'HTTP 404 · ' + id : 'HTTP 404'}
      text="შესაძლოა წაიშალა, გადავიდა არქივში ან ბმული არასწორია. შეამოწმე იდენტიფიკატორი ან მოძებნე სიაში.">
      <button className="tb-btn primary" onClick={() => onNav({ view: 'tasks' })}><Icon n="list" size={13}/> ამოცანების სია</button>
      <button className="tb-btn outline" onClick={() => onNav({ view: 'archive' })}>არქივში ნახვა</button>
    </UtStateBox>
  </div>
);

// ცარიელი სისტემა — პირველი ამოცანის შექმნამდე
const UtFirstRun = ({ onNew, what = 'ამოცანა' }) => (
  <UtStateBox icon="st-inbox" title={'ჯერ არცერთი ' + what + ' არ არის'}
    text="სისტემა ცარიელია. შექმენი პირველი ამოცანა — ის დრაფტად შეინახება და კურატორის დამტკიცების შემდეგ გამოჩნდება აქ.">
    {onNew && <button className="tb-btn primary" onClick={onNew}><Icon n="plus" size={13}/> ახალი ამოცანა</button>}
  </UtStateBox>
);

// მონაცემთა რეჟიმის გადამრთველი — პროფილის მენიუში
const DatasetSwitch = () => (
  <div className="rp-theme ds-sw" role="radiogroup" aria-label="სატესტო მონაცემები">
    <span className="rp-theme-l"><Icon n="st-db" size={13}/>მონაცემები · ტესტი<em>{UTMS_TASKS.length} ჩანაწ.</em></span>
    <div className="ds-row">{DS_MODES.map(m => (
      <button key={m.id} role="radio" aria-checked={UTMS_DATASET === m.id} className={'ds-b' + (UTMS_DATASET === m.id ? ' on' : '') + (m.id === 'error' ? ' err' : '')}
        onClick={() => UTMS_DATASET !== m.id && setDataset(m.id)}>{m.short}</button>))}</div>
    {UTMS_DATASET === 'error' && <div className="ds-row ds-errs">{DS_ERRORS.map(e => (
      <button key={e.id} role="radio" aria-checked={UTMS_DATASET_ERR.id === e.id} className={'ds-b' + (UTMS_DATASET_ERR.id === e.id ? ' on' : '')}
        onClick={() => UTMS_DATASET_ERR.id !== e.id && setDataset('error', e.id)}>{e.label}</button>))}</div>}
  </div>
);

// ზედა ზოლის ინდიკატორი, როცა ნორმალური რეჟიმი არ არის
const DatasetBadge = () => {
  if (UTMS_DATASET === 'normal') return null;
  const m = DS_MODES.find(x => x.id === UTMS_DATASET);
  return (
    <span className={'ds-badge' + (UTMS_DATASET === 'error' ? ' err' : '')} title="სატესტო მონაცემთა რეჟიმი">
      <i/>{UTMS_DATASET === 'error' ? 'შეცდომა · ' + UTMS_DATASET_ERR.code : 'ტესტი · ' + m.label}
      <button onClick={() => setDataset('normal')} aria-label="ნორმალურ რეჟიმზე დაბრუნება"><Icon n="x" size={11}/></button>
    </span>
  );
};

Object.assign(window, { UTMS_DATASET, UTMS_DATASET_ERR, UTMS_DS_MODES: DS_MODES, UTMS_DS_ERRORS: DS_ERRORS, setDataset, dsGenerate, UtStateBox, UtLoadFail, UtTaskMissing, UtFirstRun, DatasetSwitch, DatasetBadge });
