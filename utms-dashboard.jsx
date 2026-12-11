// UTMS — Dashboard: per-user customizable widget board (same flow as Analytics)
const DB_KEY = 'utms.dashboard.layout.v2.';
const DB_VIEWS_KEY = 'utms.dashboard.views.v1';
const DB_ROLE_KEY = 'utms.dashboard.roledefaults.v2';

const DB_METRICS = [
  { id:'active',   label:'აქტიური ამოცანა', icon:'check', tone:'' },
  { id:'budget',   label:'ბიუჯეტი — ათვისება', icon:'money', tone:'g' },
  { id:'ontime',   label:'დროულობა', icon:'clock', tone:'a' },
  { id:'overdue',  label:'ვადაგადაცილებული', icon:'flag', tone:'r' },
  { id:'mine',     label:'ჩემზეა მიბმული', icon:'user', tone:'' },
  { id:'review',   label:'დამტკიცების მოლოდინში', icon:'check', tone:'a' },
  { id:'approved', label:'დამტკიცებული', icon:'check', tone:'g' },
  { id:'drafts',   label:'პროექტები', icon:'list', tone:'' },
  { id:'curated',  label:'ჩემს კურაციაში', icon:'users', tone:'a' },
  { id:'users',    label:'მომხმარებლები', icon:'user', tone:'', roles:['Administrator'] },
  { id:'audit',    label:'მოქმედებების ჟურნალი · 24 სთ', icon:'list', tone:'', roles:['Administrator'] },
];

const DB_TONE = { active:'var(--primary)', budget:'var(--green)', ontime:'var(--sky)', overdue:'var(--rose)', mine:'var(--violet)', review:'var(--amber)', approved:'var(--teal)', drafts:'var(--muted-2)', curated:'var(--amber)', users:'var(--primary)', audit:'var(--sky)' };

const DB_WIDGETS = [
  { id:'mytasks',   title:'ჩემი ამოცანები',            desc:'სადაც შემსრულებელი ან კურატორი ხარ', cat:'ჩემი სამუშაო', size:'half' },
  { id:'attention', title:'საჭიროებს ჩემს ქმედებას',    desc:'დამტკიცების და ცვლილების მოლოდინში', cat:'ჩემი სამუშაო', size:'half' },
  { id:'deadlines', title:'მოახლოებული ვადები',        desc:'უახლოესი 60 დღის deadline-ები', cat:'ჩემი სამუშაო', size:'half' },
  { id:'ai',        title:'AI შეჯამება',               desc:'რისკები და რეკომენდაციები', cat:'AI', size:'half' },
  { id:'kpi',       title:'KPI პროგრესი',              desc:'12-კვირიანი ტრენდი', cat:'KPI', size:'half' },
  { id:'spaces',    title:'ამოცანები სივრცეების მიხედვით', desc:'დასრულების პროგრესი სივრცეზე', cat:'პორტფელი', size:'half' },
  { id:'budget',    title:'ბიუჯეტი სივრცეების მიხედვით', desc:'ათვისება თითოეულ სივრცეში', cat:'ფინანსები', size:'half' },
  { id:'team',      title:'გუნდის დატვირთვა',           desc:'ამოცანები და პროგრესი პასუხისმგებელზე', cat:'ადამიანები', size:'half' },
  { id:'feed',      title:'აქტივობის ჟურნალი',          desc:'ბოლო 24 საათის მოვლენები', cat:'ჩემი სამუშაო', size:'half' },
  { id:'portfolio', title:'პორტფელის ცხრილი',          desc:'ყველა მთავარი ამოცანა ერთ სიაში', cat:'პორტფელი', size:'full', fixed:'full' },
  { id:'system',    title:'სისტემის მდგომარეობა',       desc:'სერვისები, მომხმარებლები როლებით, აუდიტი', cat:'სისტემა', size:'full', fixed:'full', roles:['Administrator'] },
  { id:'status',    title:'ამოცანები სტატუსების მიხედვით', desc:'სასიცოცხლო ციკლის განაწილება', cat:'პორტფელი', size:'half' },
  { id:'subdrafts', title:'დაქვემდებარებულთა დრაფტები', desc:'ჯერ არწარდგენილი პროექტები', cat:'ადამიანები', size:'half', roles:['Head'] },
  { id:'subtasks',  title:'დაქვემდებარებულთა ამოცანები', desc:'სადაც ძირ. განმახორციელებელი ან ჩართული მხარეა', cat:'ადამიანები', size:'full', fixed:'full', roles:['Head'] },
];
const dbAllow = (x, role) => !x || !x.roles || x.roles.includes(role);

const DB_PRESETS = [
  { id:'default', label:'სტანდარტული',
    metrics:['active','budget','ontime','overdue'],
    widgets:['mytasks','ai','kpi','spaces','feed'] },
  { id:'myday', label:'ჩემი დღე',
    metrics:['mine','review','overdue','active'],
    widgets:['mytasks','attention','deadlines','feed'] },
  { id:'exec', label:'ხელმძღვანელობა',
    metrics:['active','budget','ontime','approved'],
    widgets:['ai','kpi','spaces','budget','portfolio'] },
  { id:'coord', label:'კოორდინატორი',
    metrics:['active','review','overdue','drafts'],
    widgets:['attention','deadlines','team','feed'] },
  { id:'lean', label:'მინიმალური',
    metrics:['active','overdue'],
    widgets:['mytasks','feed'] },
  { id:'admin', label:'სისტემური მიმოხილვა', roles:['Administrator'],
    metrics:['active','budget','ontime','overdue','users','audit','review','drafts'],
    widgets:['system','status','spaces','budget','team','ai','kpi','feed','attention','portfolio'] },
  { id:'head', label:'დაქვემდებარებული ერთეული', roles:['Head'],
    metrics:['drafts','active','overdue','review'],
    widgets:['subdrafts','team','subtasks','deadlines','status'] },
  { id:'curator', label:'კურატორის ხედი', roles:['Curator','Administrator'],
    metrics:['curated','review','overdue','mine'],
    widgets:['attention','team','deadlines','mytasks','status','feed'] },
];
const dbRolePreset = role => DB_PRESETS.find(p=>p.id===roleDefaultsOf(role).dash) || DB_PRESETS[0];
const dbRdKey = r => r==='Head' ? 'Dean' : r;

// ხედვის არეალი — მონაცემები იფილტრება როლით, რომელი ხედიც არ უნდა იყოს არჩეული
const dbAllPeople = () => [...UTMS_USERS.map(u=>u.id), ...(window.UTMS_ORG_STAFF||[]).map(u=>u.id)];
const dbMgrOf = id => ((window.UTMS_USER_META||{})[id]||{}).mgr || ((window.UTMS_ORG_STAFF||[]).find(u=>u.id===id)||{}).mgr;
const dbTitleOf = id => ((window.UTMS_USER_META||{})[id]||{}).title || ((window.UTMS_ORG_STAFF||[]).find(u=>u.id===id)||{}).title || '';
const dbSubordinates = me => {
  const out = [], q = [me], all = dbAllPeople();
  while (q.length) { const x = q.shift(); all.forEach(id => { if (dbMgrOf(id)===x && !out.includes(id)) { out.push(id); q.push(id); } }); }
  return out;
};
const dbScopeFor = role => {
  const d = roleDefaultsOf(role), me = d.persona, kind = d.scope;
  if (kind==='system') return { kind, me, people: dbAllPeople(), test: () => true };
  if (kind==='curated') {
    const team = [...new Set(UTMS_TASKS.filter(t=>t.curator===me).map(t=>t.owner))].filter(id=>id!==me);
    return { kind, me, people: team, test: t => t.curator===me || involves(t, me) };
  }
  if (kind==='subordinates') {
    const subs = dbSubordinates(me);
    const rel = t => subs.includes(t.owner) || stakeholderIds(t).some(id=>subs.includes(id));
    return { kind, me, people: subs, subs, test: t => involves(t, me) || rel(t) };
  }
  return { kind:'own', me, people: [], test: t => involves(t, me) };
};

const dbDefault = () => ({
  preset:'default',
  metrics: DB_PRESETS[0].metrics.slice(),
  widgets: DB_PRESETS[0].widgets.map(id => { const w = DB_WIDGETS.find(x=>x.id===id); return { id, size: w.fixed||w.size }; }),
  spaces: UTMS_SPACES.map(s=>s.id),
});
const dbLoad = () => { try { const r = JSON.parse(localStorage.getItem(DB_KEY)); if (r && r.widgets) return { ...dbDefault(), ...r }; } catch(e){} return dbDefault(); };
const dbFromPreset = (p, base) => ({ ...base, preset:p.id, metrics:p.metrics.slice(),
  widgets: p.widgets.map(id => { const w = DB_WIDGETS.find(x=>x.id===id); return { id, size: w.fixed||w.size }; }) });

const DB_SEED_VIEWS = [
  { id:'dv-morning', name:'რექტორის დილის ხედი', owner:'u4', scope:'org', sharedWith:[], roles:['Rector'], updated:'2 დღის წინ',
    layout:{ preset:'custom', metrics:['active','budget','ontime','overdue'],
      widgets:[{id:'ai',size:'half'},{id:'attention',size:'half'},{id:'portfolio',size:'full'}], spaces:UTMS_SPACES.map(s=>s.id) } },
  { id:'dv-fin', name:'ფინანსური კონტროლი', owner:'u3', scope:'space', sharedWith:['u1'], roles:[], updated:'დღეს',
    layout:{ preset:'custom', metrics:['budget','drafts','review'],
      widgets:[{id:'budget',size:'half'},{id:'spaces',size:'half'},{id:'portfolio',size:'full'}], spaces:['ADM','RES'] } },
];
const dbNormScope = v => ({ ...v, scope: v.scope==='role' ? 'org' : v.scope==='people' ? ((v.sharedWith||[]).length?'space':'private') : v.scope });
const dbLoadViews = () => { try { const r = JSON.parse(localStorage.getItem(DB_VIEWS_KEY)); if (Array.isArray(r)) return r.map(dbNormScope); } catch(e){} return DB_SEED_VIEWS.map(dbNormScope); };
const dbSaveViews = v => { try { localStorage.setItem(DB_VIEWS_KEY, JSON.stringify(v)); } catch(e){} };
const DB_SEEN_KEY = 'utms.dash.seenshares.v1';
const dbLoadSeen = () => { try { const r = JSON.parse(localStorage.getItem(DB_SEEN_KEY)); if (Array.isArray(r)) return r; } catch(e){} return []; };
const dbSaveSeen = s => { try { localStorage.setItem(DB_SEEN_KEY, JSON.stringify(s)); } catch(e){} };
const dbLoadRoleDefaults = () => {
  const map = { Administrator:'admin', Rector:'exec', Dean:'head', Curator:'curator', Stakeholder:'lean' };
  const base = {}; AN_ROLES.forEach(r => base[r.id] = { kind:'preset', ref: map[r.id] || 'default' });
  try { const r = JSON.parse(localStorage.getItem(DB_ROLE_KEY)); if (r) return { ...base, ...r }; } catch(e){}
  return base;
};
const dbSaveRoleDefaults = d => { try { localStorage.setItem(DB_ROLE_KEY, JSON.stringify(d)); } catch(e){} };
// პირველი შესვლა: შენახული პირადი განლაგება → როლის ნაგულისხმევი (ხედი ან მზა შაბლონი)
const dbInitial = role => {
  try { const r = JSON.parse(localStorage.getItem(DB_KEY+role)); if (r && r.widgets) return { lay:{ ...dbDefault(), ...r }, view:null }; } catch(e){}
  const d = dbLoadRoleDefaults()[dbRdKey(role)];
  if (d && d.kind==='view') { const v = dbLoadViews().find(x=>x.id===d.ref); if (v) return { lay:{ ...dbDefault(), ...v.layout }, view:v.id }; }
  const p = (d && DB_PRESETS.find(x=>x.id===d.ref && dbAllow(x, role))) || dbRolePreset(role);
  return { lay: dbFromPreset(p, dbDefault()), view:null };
};

const DashboardView = ({ onNav, role = 'Administrator' }) => {
  const init = React.useMemo(() => dbInitial(role), []);
  const S = React.useMemo(() => dbScopeFor(role), [role]);
  const rolePreset = dbRolePreset(role);
  const [lay, setLay] = React.useState(init.lay);
  const [edit, setEdit] = React.useState(false);
  const [lib, setLib] = React.useState(false);
  const [libQ, setLibQ] = React.useState('');
  const [drag, setDrag] = React.useState(null);
  const [saved, setSaved] = React.useState(false);
  const [viewOpen, setViewOpen] = React.useState(false);
  const [views, setViews] = React.useState(dbLoadViews);
  const [roleDefaults, setRoleDefaults] = React.useState(dbLoadRoleDefaults);
  const [activeView, setActiveView] = React.useState(init.view);
  const [shareOpen, setShareOpen] = React.useState(false);
  const [shareFor, setShareFor] = React.useState(null);
  const [mgrOpen, setMgrOpen] = React.useState(false);
  const [mgrTab, setMgrTab] = React.useState('mine');
  const [seen, setSeen] = React.useState(dbLoadSeen);
  const [toast, setToast] = React.useState('');

  const flash = m => { setToast(m); setTimeout(()=>setToast(''), 2600); };
  const visibleViews = views.filter(v => v.owner===AN_ME || v.scope!=='private' || (v.sharedWith||[]).includes(AN_ME));
  const myViews = visibleViews.filter(v => v.owner===AN_ME);
  const sharedViews = visibleViews.filter(v => v.owner!==AN_ME);
  const unseen = sharedViews.filter(v => !seen.includes(v.id));

  const applyView = v => { setLay({ ...dbDefault(), ...v.layout }); setActiveView(v.id); };

  const commitView = v => {
    const next = views.some(x=>x.id===v.id) ? views.map(x=>x.id===v.id?v:x) : [...views, v];
    setViews(next); dbSaveViews(next); setActiveView(v.id);
    flash(v.scope==='private' ? 'ხედი შენახულია' : 'ხედი შენახულია და გაზიარებულია');
  };
  const setRoleDefault = (roleId, d) => setRoleDefaults(prev => { const n = { ...prev, [roleId]: d }; dbSaveRoleDefaults(n); return n; });
  const copyView = v => {
    const id = 'dv-'+Date.now().toString(36);
    const copy = { id, name: v.name+' — ჩემი ვერსია', owner:AN_ME, scope:'private', sharedWith:[], roles:[], updated:'დღეს', layout: JSON.parse(JSON.stringify(v.layout)) };
    const next = [...views, copy]; setViews(next); dbSaveViews(next); setActiveView(id);
    flash('დაემატა ჩემს ხედებში — უკვე შეგიძლია შეცვლა');
  };
  const delView = id => { const n = views.filter(v=>v.id!==id); setViews(n); dbSaveViews(n); if (activeView===id) setActiveView(null); flash('ხედი წაშლილია'); };
  const patchView = (id, patch, msg) => { const n = views.map(v=>v.id===id?{...v,...patch,updated:'დღეს'}:v); setViews(n); dbSaveViews(n); if (msg) flash(msg); };
  const revoke = (id, uid) => {
    const v = views.find(x=>x.id===id); if (!v) return;
    const left = (v.sharedWith||[]).filter(u=>u!==uid);
    patchView(id, { sharedWith:left, scope: left.length?'space':'private' }, `${(userById(uid)||{}).name} — წვდომა მოხსნილია`);
  };
  const unshareAll = id => patchView(id, { scope:'private', sharedWith:[] }, 'გაზიარება გაუქმებულია — ხედი ისევ მხოლოდ შენია');
  const markSeen = () => { const ids = sharedViews.map(v=>v.id); setSeen(ids); dbSaveSeen(ids); };
  const openMgr = tab => { setMgrTab(tab||'mine'); setMgrOpen(true); if ((tab||'mine')==='inbox') markSeen(); };

  const put = patch => { setLay(l => ({ ...l, ...patch, preset: patch.preset || 'custom' })); setActiveView(null); };
  const save = () => { try { localStorage.setItem(DB_KEY+role, JSON.stringify(lay)); } catch(e){} setSaved(true); setEdit(false); setTimeout(()=>setSaved(false), 2200); };
  const reset = () => { setLay(l => dbFromPreset(rolePreset, l)); setActiveView(null); };
  const snap = React.useRef(null);
  const startEdit = () => { snap.current = { lay, activeView }; setEdit(true); };
  const cancelEdit = () => { if (snap.current) { setLay(snap.current.lay); setActiveView(snap.current.activeView); } setLib(false); setEdit(false); flash('ცვლილებები გაუქმდა'); };
  const editDirty = edit && !!snap.current && JSON.stringify(snap.current.lay) !== JSON.stringify(lay);

  const D = React.useMemo(() => {
    const inSpace = t => lay.spaces.includes(t.space);
    const me = S.me;
    const all = activeTasks().filter(inSpace).filter(S.test);
    const parents = all.filter(t=>!t.parent);
    const today = GANTT_TODAY;
    const totalBudget = parents.reduce((a,t)=>a+t.budget,0);
    const totalSpent = parents.reduce((a,t)=>a+t.spent,0);
    const overdue = all.filter(t=>t.progress<100 && new Date(t.end) < today);
    const mine = all.filter(t=>t.owner===me || t.curator===me);
    const curated = all.filter(t=>t.curator===me);
    const attAll = all.filter(t=>t.status==='pending_review' || t.status==='pending_cr');
    const attention = S.kind==='curated' ? attAll.filter(t=>t.curator===me) : attAll;
    const deadlines = all.filter(t=>t.progress<100).map(t=>({ ...t, days: Math.round((new Date(t.end)-today)/864e5) }))
      .filter(t=>t.days <= 60).sort((a,b)=>a.days-b.days).slice(0,5);
    const spaceData = UTMS_SPACES.filter(s=>lay.spaces.includes(s.id)).map(s => {
      const ts = parents.filter(t=>t.space===s.id);
      const done = ts.filter(t=>t.status==='approved').length;
      const b = ts.reduce((a,t)=>a+t.budget,0), sp = ts.reduce((a,t)=>a+t.spent,0);
      return { ...s, count: ts.length, done, donePct: pct(done, ts.length||1), budget:b, spent:sp, pct: pct(sp, b||1) };
    });
    const avgOf = ts => ts.length ? Math.round(ts.reduce((a,t)=>a+t.progress,0)/ts.length) : 0;
    const isPend = t => t.status==='pending_review' || t.status==='pending_cr';
    let team;
    if (S.kind==='subordinates') team = S.subs.map(id => {
      const own = all.filter(t=>t.owner===id && t.status!=='draft');
      return { ...userById(id), n: own.length, avg: avgOf(own),
        stake: all.filter(t=>t.owner!==id && t.status!=='draft' && stakeholderIds(t).includes(id)).length,
        drafts: all.filter(t=>t.status==='draft' && t.owner===id).length };
    });
    else if (S.kind==='curated') team = S.people.map(id => {
      const ts = curated.filter(t=>t.owner===id);
      return { ...userById(id), n: ts.length, avg: avgOf(ts), pend: ts.filter(isPend).length };
    }).filter(u=>u.n).sort((a,b)=>b.n-a.n);
    else team = dbAllPeople().map(id => {
      const ts = all.filter(t=>t.owner===id);
      return { ...userById(id), n: ts.length, avg: avgOf(ts) };
    }).filter(u=>u.n).sort((a,b)=>b.n-a.n);
    const subs = S.subs || [];
    const subDrafts = all.filter(t=>t.status==='draft' && subs.includes(t.owner));
    const subTasks = all.filter(t=>t.status!=='draft').map(t => ({ t,
      owners: subs.filter(id=>t.owner===id),
      stakes: subs.filter(id=>t.owner!==id && stakeholderIds(t).includes(id)) })).filter(r=>r.owners.length || r.stakes.length);
    const statusDist = Object.keys(UTMS_STATUS).map(k => ({ k, n: parents.filter(t=>t.status===k).length })).filter(x=>x.n);
    return { all, parents, me, curated, subDrafts, subTasks, statusDist, uids: new Set(all.map(t=>t.uid)), totalBudget, totalSpent, util: pct(totalSpent, totalBudget||1),
      active: parents.filter(t=>t.status==='in_progress').length,
      approved: parents.filter(t=>t.status==='approved').length,
      drafts: parents.filter(t=>t.status==='draft').length,
      review: all.filter(t=>t.status==='pending_review').length,
      overdue: overdue.length, mine, attention, deadlines, spaceData, team };
  }, [lay.spaces, S]);

  const metricVal = {
    active:   { v: D.active, u:'/ '+D.parents.length, d:D.parents.length ? <div className="delta"><b>+3</b> წინა კვირასთან შედარებით</div> : <div className="delta">ამოცანა ჯერ არ არის</div> },
    budget:   { v: D.totalBudget ? D.util : '—', u:D.totalBudget ? '%' : '', d:D.totalBudget ? <div className="delta"><b>{fmtMoney(D.totalSpent)}</b> / {fmtMoney(D.totalBudget)}</div> : <div className="delta">ბიუჯეტი არ არის განაწილებული</div> },
    ontime:   { v: D.parents.length ? 78 : '—', u:D.parents.length ? '%' : '', d:D.parents.length ? <div className="delta"><b className="dn">−4%</b> წინა სემესტრთან</div> : <div className="delta">მონაცემი ჯერ არ არის</div> },
    overdue:  { v: D.overdue, u:'ამოცანა', d:<div className="delta">საჭიროებს ყურადღებას</div> },
    mine:     { v: D.mine.length, u:'ამოცანა', d:<div className="delta">{D.mine.filter(t=>t.status!=='approved').length} აქტიური</div> },
    review:   { v: D.review, u:'ცალი', d:<div className="delta">{D.review ? 'საშუალო რევიზია 2.4 დღე' : 'რიგი ცარიელია'}</div> },
    approved: { v: D.approved, u:'ცალი', d:<div className="delta">სემესტრის დასაწყისიდან</div> },
    drafts:   { v: D.drafts, u:'ცალი', d:<div className="delta">{S.kind==='subordinates' ? <><b>{D.subDrafts.length}</b> დაქვემდებარებულის</> : 'ჯერ არ წარდგენილა'}</div> },
    curated:  { v: D.curated.length, u:'ამოცანა', d:<div className="delta"><b>{D.team.length}</b> თანამშრომელი გუნდში</div> },
    users:    { v: dbAllPeople().length, u:'ანგარიში', d:<div className="delta">სინქრონიზაცია 14:05</div> },
    audit:    { v: '1 284', u:'მოვლენა', d:<div className="delta"><b>0</b> კრიტიკული · 3 გაფრთხილება</div> },
  };
  const shownMetrics = lay.metrics.filter(id => dbAllow(DB_METRICS.find(m=>m.id===id), role));
  const shownWidgets = lay.widgets.filter(w => dbAllow(DB_WIDGETS.find(x=>x.id===w.id), role));
  const presets = DB_PRESETS.filter(p => dbAllow(p, role)).sort((a,b) => (b.id===rolePreset.id) - (a.id===rolePreset.id));
  const sc = UTMS_SCOPE_META[S.kind];
  const meU = userById(S.me) || {};

  const move = (arr, from, to) => { const a = arr.slice(); a.splice(to, 0, a.splice(from,1)[0]); return a; };
  const onWidgetOver = id => {
    if (!drag || drag.kind!=='w' || drag.id===id) return;
    const from = lay.widgets.findIndex(w=>w.id===drag.id), to = lay.widgets.findIndex(w=>w.id===id);
    if (from<0||to<0) return; put({ widgets: move(lay.widgets, from, to) });
  };
  const onMetricOver = id => {
    if (!drag || drag.kind!=='m' || drag.id===id) return;
    const from = lay.metrics.indexOf(drag.id), to = lay.metrics.indexOf(id);
    if (from<0||to<0) return; put({ metrics: move(lay.metrics, from, to) });
  };
  const undoable = (msg) => { const prev = lay, pv = activeView; window.utmsToast && window.utmsToast(msg, { undo: () => { setLay(prev); setActiveView(pv); } }); };
  const toggleWidget = id => {
    const on = lay.widgets.some(w=>w.id===id);
    if (on) { put({ widgets: lay.widgets.filter(w=>w.id!==id) }); undoable('ბლოკი „' + ((DB_WIDGETS.find(x=>x.id===id)||{}).title||'') + '“ დაიმალა'); }
    else { const w = DB_WIDGETS.find(x=>x.id===id); put({ widgets: [...lay.widgets, { id, size: w.fixed||w.size }] }); }
  };
  const setSize = (id, size) => put({ widgets: lay.widgets.map(w=>w.id===id?{...w,size}:w) });
  const toggleMetric = id => { const on = lay.metrics.includes(id); put({ metrics: on ? lay.metrics.filter(m=>m!==id) : [...lay.metrics, id] }); if (on) undoable('მეტრიკა „' + ((DB_METRICS.find(x=>x.id===id)||{}).label||'') + '“ დაიმალა'); };
  const [focusW, setFocusW] = React.useState(null);
  const [focusOpen, setFocusOpen] = React.useState(false);
  const openFocus = id => { setFocusW(id); setFocusOpen(true); };
  const closeFocus = () => { setFocusOpen(false); setTimeout(()=>setFocusW(f=>f), 0); };
  React.useEffect(() => { if (!focusOpen) return; const h = e => { if (e.key==='Escape') setFocusOpen(false); }; window.addEventListener('keydown', h); return () => window.removeEventListener('keydown', h); }, [focusOpen]);
  const toggleSpace = id => { const next = lay.spaces.includes(id) ? lay.spaces.filter(s=>s!==id) : [...lay.spaces, id]; if (next.length) put({ spaces: next }); };

  const activeIds = lay.widgets.map(w=>w.id);
  const presetLabel = (DB_PRESETS.find(p=>p.id===lay.preset)||{}).label || 'ჩემი ხედი';
  const curView = activeView ? views.find(v=>v.id===activeView) : null;

  return (
    <div>
      <div className="page-head">
        <div>
          <h1>დეშბორდი</h1>
          <p className="sub">შემოდგომის სემესტრი 2025/2026 · ბოლო განახლება დღეს, 14:22</p>
        </div>
        <div className="actions">
          <div className="an-drop-wrap">
          <button className={'an-vpick'+(viewOpen?' act':'')} onClick={()=>setViewOpen(!viewOpen)}>
            <span className="lb">ხედი</span>
            <b>{curView ? curView.name : presetLabel}</b>
            {curView && curView.owner!==AN_ME && <Avatar user={curView.owner}/>}
            <Icon n="chevDown" size={13}/>
          </button>
          {viewOpen && (
            <div className="an-drop wide from-right">
              <div className="an-drop-h">მზა ხედები</div>
              {presets.map(p => (
                <div key={p.id} role="option" tabIndex={0} onKeyDown={anKey} className={'an-drop-row'+(lay.preset===p.id&&!activeView?' act':'')}
                  onClick={()=>{setLay(l=>dbFromPreset(p,l));setActiveView(null);setViewOpen(false);}}>
                  <span className="sp-dot" style={{ background: lay.preset===p.id&&!activeView?'var(--primary)':'var(--line)' }}/>
                  <span>{p.label}</span>
                  <span className="meta">{p.id===rolePreset.id ? 'როლის ნაგულისხმევი' : p.widgets.length+' ბლოკი'}</span>
                </div>
              ))}
              {myViews.length > 0 && <div className="an-drop-h">ჩემი ხედები</div>}
              {myViews.map(v => (
                <div key={v.id} role="option" tabIndex={0} onKeyDown={anKey} className={'an-drop-row'+(activeView===v.id?' act':'')} onClick={()=>{applyView(v);setViewOpen(false);}}>
                  <span className="sp-dot" style={{ background: activeView===v.id?'var(--primary)':'var(--line)' }}/>
                  <span>{v.name}</span>
                  <button className="rw-x" title="წაშლა" onClick={e=>{e.stopPropagation();delView(v.id);}}><Icon n="x" size={11}/></button>
                </div>
              ))}
              {sharedViews.length > 0 && <div className="an-drop-h">კოლეგებმა გამიზიარეს</div>}
              {sharedViews.map(v => (
                <div key={v.id} role="option" tabIndex={0} onKeyDown={anKey} className={'an-drop-row'+(activeView===v.id?' act':'')} onClick={()=>{applyView(v);setViewOpen(false);}}>
                  <Avatar user={v.owner}/>
                  <span>{v.name}</span>
                  <span className="meta">{(userById(v.owner)||{}).name}</span>
                </div>
              ))}
              <div className="an-drop-f">
                <button onClick={()=>{setViewOpen(false);setShareFor(null);setShareOpen(true);}}><Icon n="plus" size={12}/> ამჟამინდელი ხედის შენახვა და გაზიარება</button>
                <button onClick={()=>{setViewOpen(false);openMgr('mine');}}><Icon n="list" size={12}/> ხედების მართვა — ვის რა ვუზიარე</button>
              </div>
            </div>
          )}
        </div>
          {!!unseen.length && (
            <button className="an-inbox" onClick={()=>openMgr('inbox')}>
              <Icon n="bell" size={12}/> {unseen.length} ახალი გაზიარებული ხედი
              <AvatarStack ids={unseen.map(v=>v.owner)} max={3}/>
            </button>
          )}
          {saved && <span className="an-saved"><Icon n="check" size={12}/> შენახულია</span>}
          {!!toast && <span className="an-saved"><Icon n="check" size={12}/> {toast}</span>}
          {!edit && <>
            <button className="tb-btn outline" onClick={startEdit}><Icon n="cog" size={14}/> მორგება</button>
          </>}
        </div>
      </div>

      {!UTMS_TASKS.length && <div style={{ marginBottom: 18 }}><UtFirstRun onNew={() => window.dispatchEvent(new CustomEvent('utms:newtask'))}/></div>}
      <div className="db-scope">
        <span className="ic"><Icon n={S.kind==='system'?'cog':'users'} size={16}/></span>
        <div className="tx">
          <b>ხედვის არეალი — {sc.label}</b>
          <span>{sc.desc}.</span>
        </div>
        <div className="db-scope-m">
          {S.kind!=='system' && S.people.length > 0 && <AvatarStack ids={S.people} max={5}/>}
          <span className="mono">{S.kind==='system' ? `${UTMS_SPACES.length} სივრცე · ${dbAllPeople().length} მომხმარებელი` : `${S.people.length ? S.people.length+' თანამშრ. · ' : ''}${D.all.length} ამოცანა`}</span>
        </div>
        <div className="db-scope-as">
          <Avatar user={S.me}/>
          <span><b>{meU.name}</b><small>{permsOf(role).label}{dbTitleOf(S.me) ? ' · '+dbTitleOf(S.me) : ''}</small></span>
        </div>
        {(lay.preset!==rolePreset.id || activeView) && (
          <button className="tb-btn outline sm" onClick={()=>{reset();flash('დაბრუნდა როლის ნაგულისხმევ ხედზე');}}><Icon n="revert" size={12}/> როლის ნაგულისხმევი</button>
        )}
      </div>

      {curView && curView.owner!==AN_ME && (
        <div className="an-borrow">
          <Avatar user={curView.owner} size="lg"/>
          <div className="tx">
            <b>ეს დეშბორდი {(userById(curView.owner)||{}).name}-მა გაგიზიარა</b>
            <span>შეგიძლია დაათვალიერო, ან დაიმატო შენს ხედებში და შენზე მოირგო — ავტორის ორიგინალი არ იცვლება.</span>
          </div>
          <button className="tb-btn outline" onClick={()=>{setActiveView(null);flash('დაბრუნდი შენს ხედზე');}}>დახურვა</button>
          <button className="tb-btn primary" onClick={()=>copyView(curView)}><Icon n="plus" size={13}/> ჩემს ხედებში დამატება</button>
        </div>
      )}

      <AnShareModal open={shareOpen} onClose={()=>setShareOpen(false)} view={shareFor}
        layout={lay} onCommit={commitView} roleDefaults={roleDefaults} onRoleDefault={setRoleDefault}
        onManage={openMgr} linkBase="utms.seu.edu.ge/dashboard/v/"/>

      <AnViewsManager open={mgrOpen} onClose={()=>setMgrOpen(false)} tab={mgrTab} setTab={t=>{setMgrTab(t); if(t==='inbox') markSeen();}}
        views={views} roleDefaults={roleDefaults}
        onApply={v=>{applyView(v);setMgrOpen(false);}}
        onCopy={v=>{copyView(v);setMgrTab('mine');}}
        onDelete={delView} onEditShare={v=>{setShareFor(v);setMgrOpen(false);setShareOpen(true);}}
        onRevoke={revoke} onUnshareAll={unshareAll}/>

      {edit && (
        <div className="an-editbar">
          <span className="ic"><Icon n="cog" size={14}/></span>
          <div className="tx">
            <b>რედაქტირების რეჟიმი</b>
            <span>გადაათრიე ბლოკები რიგის შესაცვლელად · სიგანის ღილაკები ცვლის განლაგებას · × მალავს ბლოკს</span>
          </div>
          <button className="tb-btn outline" onClick={reset}>გადატვირთვა</button>
          <button className="tb-btn outline" onClick={()=>setLib(true)}><Icon n="plus" size={13}/> ბლოკები და მეტრიკები</button>
          <EditDock dirty={editDirty} onSave={save} onDiscard={cancelEdit}/>
        </div>
      )}

      {shownMetrics.length > 0 && (
        <div className={'an-kpis'+(edit?' edit':'')} style={{ gridTemplateColumns:`repeat(${Math.min(4,Math.max(2,shownMetrics.length))},minmax(0,1fr))` }}>
          {shownMetrics.map(id => {
            const m = DB_METRICS.find(x=>x.id===id); if (!m) return null;
            const val = metricVal[id];
            return (
              <div key={id} className={'stat-card an-tile'+(drag&&drag.kind==='m'&&drag.id===id?' dragging':'')}
                style={{ '--tone': DB_TONE[id] || 'var(--primary)' }}
                draggable={edit} onDragStart={()=>setDrag({kind:'m',id})} onDragEnd={()=>setDrag(null)}
                onDragOver={e=>{e.preventDefault(); onMetricOver(id);}}>
                {edit && <button className="an-x" title="დამალვა" onClick={()=>toggleMetric(id)}><Icon n="x" size={11}/></button>}
                <div className="top"><span className="lbl">{m.label}</span><span className={'ic '+m.tone}><Icon n={m.icon} size={16}/></span></div>
                <div className="val">{val.v}<span className="u">{val.u}</span></div>
                {val.d}
              </div>
            );
          })}
          {edit && shownMetrics.length < DB_METRICS.filter(m=>dbAllow(m, role)).length && (
            <button className="an-add-tile" onClick={()=>setLib(true)}><Icon n="plus" size={16}/><span>მეტრიკის დამატება</span></button>
          )}
        </div>
      )}

      <div className="an-grid">
        {shownWidgets.map(w => {
          const meta = DB_WIDGETS.find(x=>x.id===w.id); if (!meta) return null;
          return (
            <div key={w.id}
              className={'an-w '+(w.size==='full'?'full ':'')+(edit?'edit ':'')+(drag&&drag.kind==='w'&&drag.id===w.id?'dragging':'')}
              draggable={edit} onDragStart={()=>setDrag({kind:'w',id:w.id})} onDragEnd={()=>setDrag(null)}
              onDragOver={e=>{e.preventDefault(); onWidgetOver(w.id);}}>
              {edit && (
                <div className="an-wc">
                  <span className="h"><Icon n="dots" size={14}/></span>
                  <span className="t">{meta.title}</span>
                  {!meta.fixed && (
                    <span className="sz">
                      <button className={w.size==='half'?'act':''} onClick={()=>setSize(w.id,'half')} aria-label="ნახევარი სიგანე" title="ნახევარი სიგანე"><Icon n="half" size={13}/></button>
                      <button className={w.size==='full'?'act':''} onClick={()=>setSize(w.id,'full')} aria-label="სრული სიგანე" title="სრული სიგანე"><Icon n="full" size={13}/></button>
                    </span>
                  )}
                  <button className="cl" title="დამალვა" onClick={()=>toggleWidget(w.id)}><Icon n="x" size={12}/></button>
                </div>
              )}
              {!edit && <button type="button" className="an-exp" data-mo-from=".an-w" aria-label={'გაშლა — ' + meta.title} title="სრულ ეკრანზე" onClick={()=>openFocus(w.id)}><Icon n="full" size={13}/></button>}
              <DbWidget id={w.id} D={D} S={S} role={role} onNav={onNav}/>
            </div>
          );
        })}
        {shownWidgets.length === 0 && (
          <div className="an-empty full">
            <b>დეშბორდი ცარიელია</b>
            <span>დაამატე ბლოკები, რომ დეშბორდი შენს საჭიროებაზე მოირგო.</span>
            <button className="tb-btn primary" onClick={()=>{setLib(true);if(!edit)startEdit();}}><Icon n="plus" size={13}/> ბლოკის დამატება</button>
          </div>
        )}
      </div>

      <div className={'modal-overlay wf-overlay'+(focusOpen?' show':'')} {...(focusOpen?{}:{inert:'','aria-hidden':'true'})} onClick={()=>setFocusOpen(false)}>
        <div className="modal wf-modal" role="dialog" aria-modal="true" aria-label={focusW ? ((DB_WIDGETS.find(x=>x.id===focusW)||{}).title||'') : 'ბლოკი'} onClick={e=>e.stopPropagation()}>
          <button type="button" className="wf-x" onClick={()=>setFocusOpen(false)} aria-label="დახურვა"><Icon n="x" size={16}/></button>
          <div className="wf-b">{focusW && <DbWidget id={focusW} D={D} S={S} role={role} onNav={r=>{setFocusOpen(false);onNav(r);}}/>}</div>
        </div>
      </div>

      <div className={'modal-overlay'+(lib?' show':'')} {...(lib?{}:{inert:'','aria-hidden':'true'})} onClick={()=>setLib(false)}>
        <div className="modal" role="dialog" aria-modal="true" aria-label="ბლოკებისა და მეტრიკების ბიბლიოთეკა" onClick={e=>e.stopPropagation()}>
          <div className="modal-h">
            <div className="ti">
              <div>
                <h2>დეშბორდის მორგება</h2>
                <div className="sub">{activeIds.length} ბლოკი · {lay.metrics.length} მეტრიკა · {lay.spaces.length} სივრცე</div>
              </div>
            </div>
            <button className="x" onClick={()=>setLib(false)} aria-label="დახურვა"><Icon n="x" size={17}/></button>
          </div>
          <div className="modal-b nt-body">
            <div className="an-lib-search" style={{ background:'var(--panel)' }}><Icon n="search" size={13}/>
              <input type="search" aria-label="ბიბლიოთეკის ძებნა" placeholder="მოძებნე ბლოკი ან მეტრიკა…" value={libQ} onChange={e=>setLibQ(e.target.value)}/>
            </div>

            <DSec icon="folder" title="სამუშაო სივრცეები" sub="რომელი სივრცეები ჩაითვალოს">
            <div className="an-people">
              {UTMS_SPACES.map(s => (
                <button key={s.id} className={'an-person'+(lay.spaces.includes(s.id)?' act':'')} onClick={()=>toggleSpace(s.id)}>
                  <span className="sp-dot" style={{ background:s.color }}/>
                  <span>{s.name}</span>
                  {lay.spaces.includes(s.id) && <Icon n="check" size={12}/>}
                </button>
              ))}
            </div>
            </DSec>

            <DSec icon="chart" title="მეტრიკის ბარათები" sub="KPI ბარათები გვერდის თავში">
            {DB_METRICS.filter(m=>dbAllow(m, role) && m.label.toLowerCase().includes(libQ.toLowerCase())).map(m => (
              <label key={m.id} className="an-lib-row">
                <span className="ico"><Icon n={m.icon} size={15}/></span>
                <span className="tx"><b>{m.label}</b><span>KPI ბარათი გვერდის თავში</span></span>
                <input type="checkbox" className="sw" checked={lay.metrics.includes(m.id)} onChange={()=>toggleMetric(m.id)}/>
              </label>
            ))}
            </DSec>

            {['სისტემა','ჩემი სამუშაო','AI','KPI','პორტფელი','ფინანსები','ადამიანები'].map(cat => {
              const items = DB_WIDGETS.filter(w=>w.cat===cat && dbAllow(w, role) && (w.title+w.desc).toLowerCase().includes(libQ.toLowerCase()));
              if (!items.length) return null;
              return (
                <DSec key={cat} icon={cat==='ფინანსები'?'money':cat==='ადამიანები'?'user':cat==='AI'?'sparkle':cat==='სისტემა'?'cog':cat==='ჩემი სამუშაო'?'list':cat==='ისტორია'?'clock':'chart'} title={cat} sub={items.length + ' ბლოკი'}>
                  {items.map(w => {
                    const cur = lay.widgets.find(x=>x.id===w.id);
                    return (
                      <label key={w.id} className="an-lib-row">
                        <span className="ico"><Icon n={w.cat==='სისტემა'?'cog':w.cat==='ფინანსები'?'money':w.cat==='ადამიანები'?'user':w.cat==='AI'?'sparkle':w.cat==='ჩემი სამუშაო'?'list':'chart'} size={15}/></span>
                        <span className="tx"><b>{w.title}</b><span>{w.desc}</span></span>
                        {cur && !w.fixed && (
                          <span className="sz">
                            <button type="button" className={cur.size==='half'?'act':''} onClick={e=>{e.preventDefault();setSize(w.id,'half');}} aria-label="ნახევარი სიგანე" data-tip="ნახევარი სიგანე"><Icon n="half" size={13}/></button>
                            <button type="button" className={cur.size==='full'?'act':''} onClick={e=>{e.preventDefault();setSize(w.id,'full');}} aria-label="სრული სიგანე" data-tip="სრული სიგანე"><Icon n="full" size={13}/></button>
                          </span>
                        )}
                        <input type="checkbox" className="sw" checked={!!cur} onChange={()=>toggleWidget(w.id)}/>
                      </label>
                    );
                  })}
                </DSec>
              );
            })}
          </div>
          <div className="modal-f">
            <button className="tb-btn outline" onClick={reset}>როლის ნაგულისხმევზე დაბრუნება</button>
            <button className="tb-btn primary" style={{ marginLeft:'auto' }} onClick={()=>setLib(false)}>მზადაა</button>
          </div>
        </div>
      </div>
    </div>
  );
};

// ============ WIDGET BODIES ============
const DB_CHART = [38,45,42,52,48,55,62,58,72,68,80,76];
const DB_FEED = [
  { av:'გჯ', color:'#10B981', b:'გიორგი ჯანელიძე', tx:'განაახლა KPI: ', ref:'FAC-2025-0184', post:' · 2 → 3', t:'დღეს, 14:22' },
  { av:'ლბ', color:'#F59E0B', b:'კურატორი', tx:'დაამტკიცა Change Request: ', ref:'ADM-2025-0091', post:'', t:'დღეს, 11:08' },
  { av:'AI', color:'linear-gradient(135deg,#021B50,#1D4E89)', b:'AI Engine', tx:'იდენტიფიცირდა რისკი: ფაზა 02 ფარავს ფაზა 03-ის 12 დღეს', ref:'', post:'', t:'2 სთ წინ' },
  { av:'ნმ', color:'#0EA5E9', b:'ნინო მათიაშვილი', tx:'წარადგინა ', ref:'FAC-2025-0177', post:' რევიზიისთვის', t:'გუშინ, 17:40' },
  { av:'დკ', color:'#8A6A12', b:'დავით კიკნაძე', tx:'შექმნა ახალი ამოცანა: ', ref:'FAC-2025-0221', post:'', t:'გუშინ, 14:20' },
];

const dbDate = s => s ? s.split('-').reverse().join('.') : '—';
const DB_ROLE_COLOR = { Administrator:'#1D4E89', Head:'#0F766E', Author:'#0EA5E9', Owner:'#10B981', Curator:'#F59E0B', Stakeholder:'#F43F5E' };

const DbSubTasks = ({ D, onNav, ChIc }) => {
  const [f, setF] = React.useState('all');
  const rows = D.subTasks.filter(r => f==='all' || (f==='owner' ? r.owners.length : r.stakes.length));
  const nO = D.subTasks.filter(r=>r.owners.length).length, nS = D.subTasks.filter(r=>r.stakes.length).length;
  return (
    <div className="card">
      <div className="card-h" style={{ flexWrap:'wrap', gap:10 }}>
        <h3><ChIc n="users" c="var(--teal)"/>დაქვემდებარებულთა ამოცანები</h3>
        <div className="db-seg" role="group" aria-label="ფილტრი როლის მიხედვით">
          <button className={f==='all'?'on':''} aria-pressed={f==='all'} onClick={()=>setF('all')}>ყველა · {D.subTasks.length}</button>
          <button className={f==='owner'?'on':''} aria-pressed={f==='owner'} onClick={()=>setF('owner')}>ძირ. განმახორციელებელი · {nO}</button>
          <button className={f==='stake'?'on':''} aria-pressed={f==='stake'} onClick={()=>setF('stake')}>ჩართული მხარე · {nS}</button>
        </div>
      </div>
      <div style={{ padding:'2px 0 10px' }}>
        {rows.map(({ t, owners, stakes }) => (
          <div key={t.uid} className="db-sub" onClick={()=>onNav({ view:'task', taskId:t.uid })}>
            <span className="mono uid">{t.uid}</span>
            <span className="tt"><b>{t.title}</b><small>{spaceById(t.space).name}</small></span>
            <span className="db-who">
              {owners.map(id => <span key={'o'+id}><Avatar user={id}/><span className="pill indigo"><span className="pdot"/>ძირ. განმახ.</span></span>)}
              {stakes.map(id => <span key={'s'+id}><Avatar user={id}/><span className="pill gray"><span className="pdot"/>ჩართული</span></span>)}
            </span>
            <span className="st"><StatusPill status={t.status}/></span>
            <span className="pg"><div className="bar"><i style={{ width:t.progress+'%', background: t.progress>=100?'var(--green)':'var(--primary)' }}/></div></span>
          </div>
        ))}
        {!rows.length && <div className="an-none">ამ ფილტრით ამოცანა არ მოიძებნა.</div>}
      </div>
    </div>
  );
};

const DbWidget = ({ id, D, S, role, onNav }) => {
  const ChIc = ({ n, c }) => <span className="ch-ic" style={{ '--c': c }} aria-hidden="true"><Icon n={n} size={15}/></span>;
  const ShowAll = ({ n, go }) => n > 5 ? (
    <button className="tb-btn outline sm" onClick={go}>მაჩვენე ყველა</button>
  ) : null;
  if (id === 'mytasks') {
    const all = D.mine.filter(t=>t.status!=='approved'&&t.status!=='draft');
    const rows = all.slice(0,5);
    return (
      <div className="card">
        <div className="card-h"><h3><ChIc n="user" c="var(--primary)"/>ჩემი ამოცანები</h3><div style={{ display:'flex', alignItems:'center', gap:10 }}><span className="sub">{all.length} აქტიური</span><ShowAll n={all.length} go={()=>onNav({ view:'tasks', scope:'mine' })}/></div></div>
        <div className="card-b" style={{ paddingTop:6 }}>
          {rows.map(t => (
            <div className="task-row" key={t.uid} onClick={()=>onNav({ view:'task', taskId:t.uid })}>
              <span className={'cb'+(t.status==='approved'?' done':'')}/>
              <div className="info">
                <div className="id">{t.uid}</div>
                <div className="tt">{t.title}</div>
                <div className="meta">{spaceById(t.space).name} · {t.kpi.current}/{t.kpi.target} {t.kpi.label}</div>
              </div>
              <StatusPill status={t.status}/>
              <AvatarStack ids={[t.owner, t.curator]} max={2}/>
            </div>
          ))}
          {!rows.length && <div className="an-none">აქტიური ამოცანა არ არის — ყველაფერი დამტკიცებულია.</div>}
        </div>
      </div>
    );
  }

  if (id === 'attention') return (
    <div className="card">
      <div className="card-h"><h3><ChIc n="flag" c="var(--violet)"/>საჭიროებს ჩემს ქმედებას</h3><div style={{ display:'flex', alignItems:'center', gap:10 }}><span className="sub">{D.attention.length} მოთხოვნა</span><ShowAll n={D.attention.length} go={()=>onNav({ view:'tasks', statuses:['pending_review','pending_cr'] })}/></div></div>
      <div className="card-b" style={{ paddingTop:6 }}>
        {D.attention.slice(0,5).map(t => (
          <div className="task-row" key={t.uid} onClick={()=>onNav({ view:'task', taskId:t.uid })}>
            <span style={{ width:32,height:32,borderRadius:8,background: t.status==='pending_cr'?'var(--amber-soft)':'var(--violet-soft)', color: t.status==='pending_cr'?'#B57400':'var(--violet-ink)', display:'flex',alignItems:'center',justifyContent:'center' }}>
              <Icon n={t.status==='pending_cr'?'revert':'check'} size={14}/>
            </span>
            <div className="info">
              <div className="id">{t.uid}</div>
              <div className="tt">{t.title}</div>
              <div className="meta">{t.status==='pending_cr' ? 'ცვლილების მოთხოვნა შენს დასტურს ელოდება' : 'დამტკიცების მოლოდინში · '+spaceById(t.space).name}</div>
            </div>
            <StatusPill status={t.status}/>
            <Icon n="chev" size={14}/>
          </div>
        ))}
        {!D.attention.length && <div className="an-none">ქმედება არ საჭიროებს — სუფთაა.</div>}
      </div>
    </div>
  );

  if (id === 'deadlines') return (
    <div className="card">
      <div className="card-h"><h3><ChIc n="clock" c="var(--amber)"/>მოახლოებული ვადები</h3><span className="sub">14 იან. 2026-დან</span></div>
      <div className="card-b" style={{ paddingTop:6 }}>
        {D.deadlines.map(t => (
          <div className="task-row" key={t.uid} onClick={()=>onNav({ view:'task', taskId:t.uid })}>
            <span style={{ width:44, textAlign:'center', fontFamily:'HelveticaNeueGEO, HelveticaWorld, Noto Sans Georgian, sans-serif', fontSize:12, fontWeight:700, color: t.days<0?'var(--rose)':t.days<21?'var(--amber)':'var(--muted)' }}>
              {t.days<0 ? t.days : '+'+t.days}<span style={{ display:'block', fontSize:12, fontWeight:500, color:'var(--muted-2)' }}>დღე</span>
            </span>
            <div className="info">
              <div className="id">{t.uid}</div>
              <div className="tt">{t.title}</div>
              <div className="meta">{spaceById(t.space).name} · პროგრესი {t.progress}%</div>
            </div>
            <div style={{ width:70 }}><div className="bar"><i style={{ width:t.progress+'%', background: t.days<0?'var(--rose)':t.days<21?'var(--amber)':'var(--green)' }}/></div></div>
            <Icon n="chev" size={14}/>
          </div>
        ))}
        {!D.deadlines.length && <div className="an-none">უახლოეს 60 დღეში ვადა არ იწურება.</div>}
      </div>
    </div>
  );

  if (id === 'ai') return (
    <div className="ai-insight">
      <div className="top"><Icon n="sparkle" size={14}/> AI Engine · ანალიზი</div>
      <h3>FAC-2025-0184 აღემატება ვადებს 12 დღით</h3>
      <p>Call for Papers ფაზამ მიიღო 38% მეტი წერილი, ვიდრე გეგმაში. რეკომენდაცია: ვადა +14 დღე და ბიუჯეტი +₾ 5 500.</p>
      <div className="ai-sigs">
        <div className="ai-sig"><span className="d" style={{ background:'#FF8FA6' }}/><span className="tx">ვადის რისკი · FAC-2025-0184</span><span className="vv">+12 დღე</span></div>
        <div className="ai-sig"><span className="d" style={{ background:'#FFC275' }}/><span className="tx">ბიუჯეტის გადახარჯვა · ადმინისტრაცია</span><span className="vv">108%</span></div>
        <div className="ai-sig"><span className="d" style={{ background:'#6EE7B7' }}/><span className="tx">KPI ტემპი გეგმაზე მაღალია · კვლევა</span><span className="vv">+6%</span></div>
        <div className="ai-sig"><span className="d" style={{ background:'#8FB4F7' }}/><span className="tx">დამტკიცების საშუალო დრო · ბოლო 30 დღე</span><span className="vv">2.4 დღე</span></div>
      </div>
      <div className="ai-foot"><Icon n="clock" size={12}/> განახლდა 14:22</div>
      <button className="btn" onClick={()=>onNav({ view:'task', taskId:'FAC-2025-0184' })}>ნახე დეტალები <Icon n="arrow" size={14}/></button>
    </div>
  );

  if (id === 'kpi') return (
    <div className="card">
      <div className="card-h"><h3><ChIc n="chart" c="var(--sky)"/>KPI პროგრესი</h3><span className="sub">ბოლო 12 კვირა</span></div>
      <div className="card-b" style={{ display:'flex', flexDirection:'column', flex:1, minHeight:0 }}>
        <div className="spark" style={{ flex:1, minHeight:80, height:'auto' }}>
          {DB_CHART.map((h,i) => <b key={i} style={{ height:h+'%' }}/>)}
        </div>
        <div style={{ display:'flex', justifyContent:'space-between', marginTop:10, fontFamily:'HelveticaNeueGEO, HelveticaWorld, Noto Sans Georgian, sans-serif', fontSize:12, color:'var(--muted-2)', letterSpacing:'0.08em' }}>
          <span>OCT</span><span>NOV</span><span>DEC</span><span>JAN</span>
        </div>
      </div>
    </div>
  );

  if (id === 'spaces') return (
    <div className="card">
      <div className="card-h"><h3><ChIc n="kanban" c="var(--teal)"/>აქტიური ამოცანები სივრცეების მიხედვით</h3></div>
      <div className="card-b" style={{ display:'flex', flexDirection:'column', gap:14 }}>
        {D.spaceData.map(s => (
          <div key={s.id}>
            <div style={{ display:'flex', justifyContent:'space-between', marginBottom:6, fontSize:13 }}>
              <span style={{ display:'flex', alignItems:'center', gap:8 }}>
                <span style={{ width:10, height:10, borderRadius:3, background:s.color }}/>
                <b style={{ fontWeight:600 }}>{s.name}</b>
                <span className="mono" style={{ color:'var(--muted-2)', fontSize:12 }}>{s.id}</span>
              </span>
              <span className="mono" style={{ color:'var(--muted)', fontSize:12 }}>{s.done}/{s.count}</span>
            </div>
            <div className="bar"><i style={{ width:s.donePct+'%', background:s.color }}/></div>
          </div>
        ))}
      </div>
    </div>
  );

  if (id === 'budget') {
    const maxB = Math.max(...D.spaceData.map(s=>s.budget), 1);
    return (
      <div className="card">
        <div className="card-h"><h3><ChIc n="money" c="var(--green)"/>ბიუჯეტი სივრცეების მიხედვით</h3><span className="sub">{fmtMoney(D.totalBudget)}</span></div>
        <div className="card-b" style={{ display:'flex', flexDirection:'column', gap:16 }}>
          {D.spaceData.map(s => (
            <div key={s.id}>
              <div style={{ display:'flex', justifyContent:'space-between', alignItems:'flex-end', marginBottom:6 }}>
                <span style={{ display:'flex', alignItems:'center', gap:8, fontSize:13 }}>
                  <span style={{ width:10,height:10,borderRadius:3,background:s.color }}/>
                  <b style={{ fontWeight:600 }}>{s.name}</b>
                </span>
                <span className="mono" style={{ fontSize:12, color:'var(--ink-2)' }}>{fmtMoney(s.spent)} <span style={{ color:'var(--muted-2)' }}>/ {fmtMoney(s.budget)}</span></span>
              </div>
              <div style={{ position:'relative', height:8, background:'var(--line-2)', borderRadius:4, overflow:'hidden' }}>
                <div style={{ position:'absolute', left:0, top:0, bottom:0, width:((s.budget/maxB)*100)+'%', background:'var(--line)' }}/>
                <div style={{ position:'absolute', left:0, top:0, bottom:0, width:((s.spent/maxB)*100)+'%', background:s.color }}/>
              </div>
              <div style={{ marginTop:4, fontSize:12, fontFamily:'HelveticaNeueGEO, HelveticaWorld, Noto Sans Georgian, sans-serif', color:'var(--muted)', letterSpacing:'0.06em' }}>ათვისებული: {s.pct}%</div>
            </div>
          ))}
        </div>
      </div>
    );
  }

  if (id === 'subtasks') return <DbSubTasks D={D} onNav={onNav} ChIc={ChIc}/>;

  if (id === 'subdrafts') {
    const rows = D.subDrafts;
    return (
      <div className="card">
        <div className="card-h"><h3><ChIc n="list" c="var(--muted-2)"/>დაქვემდებარებულთა დრაფტები</h3><div style={{ display:'flex', alignItems:'center', gap:10 }}><span className="sub">{rows.length} დრაფტი</span><ShowAll n={rows.length} go={()=>onNav({ view:'drafts' })}/></div></div>
        <div className="card-b" style={{ paddingTop:6 }}>
          {rows.slice(0,5).map(t => {
            const miss = (t.draft && t.draft.missing) || [];
            return (
              <div className="task-row" key={t.uid} onClick={()=>onNav({ view:'task', taskId:t.uid })}>
                <Avatar user={t.owner}/>
                <div className="info">
                  <div className="id">{t.uid}</div>
                  <div className="tt"><AiMark t={t}/>{t.title}</div>
                  <div className="meta">{(userById(t.owner)||{}).name} · განახლდა {dbDate(t.draft && t.draft.updated)}</div>
                </div>
                {miss.length ? <span className="pill amber"><span className="pdot"/>აკლია {miss.length}</span> : <span className="pill green"><span className="pdot"/>მზადაა</span>}
                <Icon n="chev" size={14}/>
              </div>
            );
          })}
          {!rows.length && <div className="an-none">დაქვემდებარებულებს დრაფტი არ აქვთ.</div>}
        </div>
      </div>
    );
  }

  if (id === 'status') {
    const tot = D.statusDist.reduce((a,x)=>a+x.n,0) || 1;
    return (
      <div className="card">
        <div className="card-h"><h3><ChIc n="chart" c="var(--primary)"/>ამოცანები სტატუსების მიხედვით</h3><span className="sub">{D.parents.length} მთავარი</span></div>
        <div className="card-b">
          <div className="db-stack">{D.statusDist.map(x => <i key={x.k} style={{ width:(x.n/tot*100)+'%', background:UTMS_STATUS[x.k].dot }} title={UTMS_STATUS[x.k].label}/>)}</div>
          <div className="db-leg">
            {D.statusDist.map(x => (
              <button key={x.k} onClick={()=>onNav({ view: x.k==='draft'?'drafts':'tasks', statuses:[x.k] })}>
                <span className="d" style={{ background:UTMS_STATUS[x.k].dot }}/>{UTMS_STATUS[x.k].label}
                <span className="n mono">{x.n} · {Math.round(x.n/tot*100)}%</span>
              </button>
            ))}
            {!D.statusDist.length && <div className="an-none">ამოცანა არ არის.</div>}
          </div>
        </div>
      </div>
    );
  }

  if (id === 'system') {
    const people = dbAllPeople().map(userById);
    const byRole = UTMS_ROLE_ORDER.map(r => ({ r, n: people.filter(u=>u && u.role===r).length })).filter(x=>x.n);
    const tot = people.length || 1;
    const svc = [
      ['მომხმარებელთა დირექტორია', 'სინქი 14:05 · 0 შეცდომა', 'var(--green)'],
      ['AI სერვისი', '99.8% · p95 1.4 წმ', 'var(--green)'],
      ['შეტყობინებების რიგი', '3 მოლოდინში', 'var(--amber)'],
      ['სარეზერვო ასლი', 'დღეს, 03:00', 'var(--green)'],
    ];
    return (
      <div className="card">
        <div className="card-h"><h3><ChIc n="cog" c="var(--primary)"/>სისტემის მდგომარეობა</h3><button className="tb-btn outline sm" onClick={()=>onNav({ view:'settings', sec:'users' })}>მომხმარებლების მართვა</button></div>
        <div className="card-b db-sys">
          <div>
            <h4>სერვისები</h4>
            {svc.map(([a,b,c]) => <div key={a} className="db-svc"><span className="d" style={{ background:c }}/><span>{a}</span><span className="v mono">{b}</span></div>)}
          </div>
          <div>
            <h4>მომხმარებლები როლებით · {people.length}</h4>
            <div className="db-stack">{byRole.map(x => <i key={x.r} style={{ width:(x.n/tot*100)+'%', background:DB_ROLE_COLOR[x.r] }}/>)}</div>
            <div className="db-leg">
              {byRole.map(x => (
                <button key={x.r} onClick={()=>onNav({ view:'settings', sec:'users' })}>
                  <span className="d" style={{ background:DB_ROLE_COLOR[x.r] }}/>{permsOf(x.r).label}<span className="n mono">{x.n}</span>
                </button>
              ))}
            </div>
          </div>
          <div>
            <h4>აქტივობა · ბოლო 12 სთ</h4>
            <div className="db-big">
              <div><b>{UTMS_SPACES.length}</b><span>სივრცე</span></div>
              <div><b>{D.all.length}</b><span>ამოცანა</span></div>
              <div><b>1 284</b><span>Audit მოვლენა</span></div>
            </div>
            <div className="spark" style={{ height:54, marginTop:14 }}>{[22,18,30,44,62,70,58,76,66,80,54,48].map((h,i) => <b key={i} style={{ height:h+'%' }}/>)}</div>
          </div>
        </div>
      </div>
    );
  }

  if (id === 'team') return (
    <div className="card">
      <div className="card-h"><h3><ChIc n="users" c="var(--violet)"/>{S.kind==='subordinates' ? 'დაქვემდებარებული თანამშრომლები' : S.kind==='curated' ? 'ჩემი კურაციის გუნდი' : 'გუნდის დატვირთვა'}</h3><span className="sub">{D.team.length} {S.kind==='subordinates' ? 'თანამშრომელი' : 'პასუხისმგებელი'}</span></div>
      <div className="card-b" style={{ display:'flex', flexDirection:'column', gap:14 }}>
        {D.team.map(u => (
          <div key={u.id} style={{ display:'flex', alignItems:'center', gap:12 }}>
            <Avatar user={u}/>
            <div style={{ flex:1, minWidth:0 }}>
              <div style={{ display:'flex', justifyContent:'space-between', fontSize:13, marginBottom:5 }}>
                <b style={{ fontWeight:600 }}>{u.name}</b>
                <span className="mono" style={{ fontSize:12, color:'var(--muted)' }}>{S.kind==='subordinates' ? `${u.n} ძირ. · ${u.stake} ჩართ. · ${u.drafts} დრაფტი` : S.kind==='curated' ? `${u.n} ამოცანა · ${u.pend} მოლოდინში · ${u.avg}%` : `${u.n} ამოცანა · ${u.avg}%`}</span>
              </div>
              <div className="bar"><i style={{ width:u.avg+'%', background:u.color }}/></div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );

  if (id === 'feed') return (
    <div className="card">
      <div className="card-h"><h3><ChIc n="msg" c="var(--sky)"/>აქტივობის ჟურნალი</h3><span className="sub">ბოლო 24 სთ</span></div>
      <div className="card-b">
        <div className="feed">
          {DB_FEED.filter(f => f.ref ? D.uids.has(f.ref) : role==='Administrator').map((f,i) => (
            <div className="feed-item" key={i}>
              <span className="av" style={{ background:f.color }}>{f.av}</span>
              <div className="text"><b>{f.b}</b> {f.tx}{f.ref && <span className="ref">{f.ref}</span>}{f.post}<span className="t">{f.t}</span></div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );

  if (id === 'portfolio') return (
    <div className="card">
      <div className="card-h"><h3><ChIc n="folder" c="var(--primary)"/>პორტფელის ცხრილი</h3><span className="sub">{D.parents.length} მთავარი ამოცანა</span></div>
      <div style={{ padding:'2px 0 10px' }}>
        {D.parents.map(t => (
          <div key={t.uid} className="resp-row" onClick={()=>onNav({ view:'task', taskId:t.uid })}
            style={{ display:'grid', gridTemplateColumns:'150px minmax(0,1fr) 210px 110px 90px', gap:16, alignItems:'center', padding:'12px 26px', borderBottom:'1px solid var(--line-2)', cursor:'pointer' }}>
            <span className="mono" style={{ fontSize:12, color:'var(--muted)' }}>{t.uid}</span>
            <span style={{ fontSize:13, fontWeight:600, overflow:'hidden', textOverflow:'ellipsis', whiteSpace:'nowrap' }}>{t.title}</span>
            <StatusPill status={t.status}/>
            <div className="bar"><i style={{ width:t.progress+'%', background: t.progress>=100?'var(--green)':'var(--primary)' }}/></div>
            <span className="mono" style={{ fontSize:12, textAlign:'right', color:'var(--ink-2)' }}>{fmtMoney(t.spent)}</span>
          </div>
        ))}
      </div>
    </div>
  );

  return null;
};

Object.assign(window, { DashboardView, DbWidget, DB_PRESETS });
