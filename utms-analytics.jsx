// UTMS — Analytics view: per-user customizable widget dashboard
// User picks metrics + widgets, reorders by drag, resizes, hides, saves presets (localStorage).

const LS_KEY = 'utms.analytics.layout.v1';

// ============ WIDGET / METRIC CATALOG ============
const AN_METRICS = [
  { id:'progress', label:'საშუალო პროგრესი', icon:'chart', tone:'' },
  { id:'budget',   label:'ბიუჯეტის ათვისება', icon:'money', tone:'g' },
  { id:'ontime',   label:'დროულობა', icon:'clock', tone:'a' },
  { id:'cr',       label:'Change Requests', icon:'revert', tone:'r' },
  { id:'tasks',    label:'აქტიური ამოცანები', icon:'list', tone:'' },
  { id:'overdue',  label:'ვადაგადაცილებული', icon:'flag', tone:'r' },
  { id:'approval', label:'დამტკიცების ვადა', icon:'check', tone:'g' },
  { id:'kpi',      label:'KPI მიღწევა', icon:'sparkle', tone:'' },
];

const AN_TONE = { progress:'var(--primary)', budget:'var(--green)', ontime:'var(--sky)', cr:'var(--amber)', tasks:'var(--teal)', overdue:'var(--rose)', approval:'var(--violet)', kpi:'var(--lime)' };

const AN_WIDGETS = [
  { id:'ai',        title:'AI შეჯამება',                 desc:'სემესტრის ავტომატური ანალიზი და რეკომენდაცია', cat:'AI', size:'full', fixed:'full' },
  { id:'status',    title:'სტატუსების განაწილება',        desc:'რამდენი ამოცანაა თითოეულ სტატუსში', cat:'ამოცანები', size:'half' },
  { id:'trend',     title:'KPI ეფექტურობა',               desc:'16-კვირიანი ტრენდი', cat:'KPI', size:'half' },
  { id:'heatmap',   title:'ბიუჯეტის Heatmap',            desc:'სივრცე × თვე, % წლიური ჭერიდან', cat:'ფინანსები', size:'full', fixed:'full' },
  { id:'budget',    title:'ბიუჯეტი სივრცის მიხედვით',     desc:'ათვისება თითოეულ სამუშაო სივრცეში', cat:'ფინანსები', size:'half' },
  { id:'cr',        title:'Top Change Requests',          desc:'ყველაზე ხშირად რევიზირებული ამოცანები', cat:'ამოცანები', size:'half' },
  { id:'risk',      title:'რისკის ქვეშ მყოფი ვადები',     desc:'ამოცანები, სადაც პროგრესი ვადას ჩამორჩება', cat:'ამოცანები', size:'half' },
  { id:'team',      title:'გუნდის დატვირთვა',             desc:'ამოცანები და პროგრესი პასუხისმგებელზე', cat:'ადამიანები', size:'half' },
  { id:'tags',      title:'თემატური განაწილება',          desc:'ტეგების სიხშირე პორტფელში', cat:'ამოცანები', size:'half' },
  { id:'funnel',    title:'დამტკიცების ფანელი',           desc:'გზა პროექტიდან დამტკიცებამდე', cat:'ამოცანები', size:'half' },
  { id:'kpitable',  title:'KPI ცხრილი',                   desc:'თითოეული ამოცანის KPI მიღწევა', cat:'KPI', size:'full', fixed:'full' },
  { id:'snapshots', title:'სემესტრული Snapshot-ები',      desc:'ისტორიული benchmarking', cat:'ისტორია', size:'full', fixed:'full' },
];

const AN_PRESETS = [
  { id:'full',    label:'სრული ხედი',
    metrics:['progress','budget','ontime','cr'],
    widgets:['ai','status','trend','heatmap','budget','cr','snapshots'] },
  { id:'rector',  label:'რექტორატი',
    metrics:['progress','budget','ontime','overdue'],
    widgets:['ai','snapshots','heatmap','budget'] },
  { id:'dean',    label:'დეკანატი',
    metrics:['tasks','progress','ontime','cr'],
    widgets:['status','risk','team','kpitable'] },
  { id:'finance', label:'ფინანსური',
    metrics:['budget','tasks','approval','overdue'],
    widgets:['budget','heatmap','snapshots'] },
  { id:'lean',    label:'მინიმალური',
    metrics:['progress','ontime','overdue'],
    widgets:['risk','status'] },
];

const defaultLayout = () => ({
  preset: 'full',
  metrics: AN_PRESETS[0].metrics.slice(),
  widgets: AN_PRESETS[0].widgets.map(id => ({ id, size: (AN_WIDGETS.find(w=>w.id===id).fixed) || AN_WIDGETS.find(w=>w.id===id).size })),
  spaces: UTMS_SPACES.map(s=>s.id),
  density: 'comfort',
});
const loadLayout = () => {
  try { const r = JSON.parse(localStorage.getItem(LS_KEY)); if (r && r.widgets) return { ...defaultLayout(), ...r }; } catch(e){}
  return defaultLayout();
};
const layoutFromPreset = (p, base) => ({
  ...base, preset: p.id, metrics: p.metrics.slice(),
  widgets: p.widgets.map(id => { const w = AN_WIDGETS.find(x=>x.id===id); return { id, size: w.fixed || w.size }; }),
});

// ============ MAIN ============
const AnalyticsView = ({ onNav }) => {
  const [lay, setLay] = React.useState(loadLayout);
  const [edit, setEdit] = React.useState(false);
  const [lib, setLib] = React.useState(false);
  const [libQ, setLibQ] = React.useState('');
  const [drag, setDrag] = React.useState(null);
  const [saved, setSaved] = React.useState(false);
  const [viewOpen, setViewOpen] = React.useState(false);
  const [role, setRole] = React.useState(() => (AN_ROLES.find(r=>r.id===(userById(AN_ME)||{}).role) || AN_ROLES[0]).id);
  const [views, setViews] = React.useState(loadViews);
  const [roleDefaults, setRoleDefaults] = React.useState(loadRoleDefaults);
  const [activeView, setActiveView] = React.useState(null);
  const [shareOpen, setShareOpen] = React.useState(false);
  const [shareFor, setShareFor] = React.useState(null);
  const [mgrOpen, setMgrOpen] = React.useState(false);
  const [mgrTab, setMgrTab] = React.useState('mine');
  const [seen, setSeen] = React.useState(loadSeen);
  const [toast, setToast] = React.useState('');

  const flash = m => { setToast(m); setTimeout(()=>setToast(''), 2600); };
  const visibleViews = views.filter(v => v.owner===AN_ME || v.scope!=='private' || (v.sharedWith||[]).includes(AN_ME));
  const myViews = visibleViews.filter(v => v.owner===AN_ME);
  const sharedViews = visibleViews.filter(v => v.owner!==AN_ME);
  const unseen = sharedViews.filter(v => !seen.includes(v.id));

  const applyView = (v) => { setLay({ ...defaultLayout(), ...v.layout }); setActiveView(v.id); };
  const applyRoleDefault = (roleId) => {
    const d = roleDefaults[roleId] || {};
    if (d.kind === 'view') { const v = views.find(x=>x.id===d.ref); if (v) { applyView(v); return; } }
    const p = AN_PRESETS.find(x=>x.id===(d.ref||anRole(roleId).preset)) || AN_PRESETS[0];
    setLay(l=>layoutFromPreset(p,l)); setActiveView(null);
  };
  React.useEffect(() => { if (!localStorage.getItem(LS_KEY)) applyRoleDefault(role); }, []);

  const commitView = (v) => {
    const next = views.some(x=>x.id===v.id) ? views.map(x=>x.id===v.id?v:x) : [...views, v];
    setViews(next); saveViews(next); setActiveView(v.id);
    flash(v.scope==='private' ? 'ხედი შენახულია' : 'ხედი შენახულია და გაზიარებულია');
  };
  const setRoleDefault = (roleId, d) => {
    setRoleDefaults(prev => { const n = { ...prev, [roleId]: d }; saveRoleDefaults(n); return n; });
  };
  const copyView = (v) => {
    const id = 'v-'+Date.now().toString(36);
    const copy = { id, name: v.name+' — ჩემი ვერსია', owner: AN_ME, scope:'private', sharedWith:[], roles:[], updated:'დღეს', layout: JSON.parse(JSON.stringify(v.layout)) };
    const next = [...views, copy]; setViews(next); saveViews(next); setActiveView(id);
    flash('დაემატა ჩემს ხედებში — უკვე შეგიძლია შეცვლა');
  };
  const delView = (id) => { const n = views.filter(v=>v.id!==id); setViews(n); saveViews(n); if (activeView===id) setActiveView(null); flash('ხედი წაშლილია'); };
  const patchView = (id, patch, msg) => {
    const n = views.map(v=>v.id===id?{...v,...patch,updated:'დღეს'}:v); setViews(n); saveViews(n); if (msg) flash(msg);
  };
  const revoke = (id, uid) => {
    const v = views.find(x=>x.id===id); if (!v) return;
    const left = (v.sharedWith||[]).filter(u=>u!==uid);
    patchView(id, { sharedWith:left, scope: left.length?'space':'private' }, `${(userById(uid)||{}).name} — წვდომა მოხსნილია`);
  };
  const unshareAll = (id) => patchView(id, { scope:'private', sharedWith:[] }, 'გაზიარება გაუქმებულია — ხედი ისევ მხოლოდ შენია');
  const openMgr = (tab) => { setMgrTab(tab||'mine'); setMgrOpen(true); if ((tab||'mine')==='inbox') markSeen(); };
  const markSeen = () => { const ids = sharedViews.map(v=>v.id); setSeen(ids); saveSeen(ids); };

  const put = (patch) => { setLay(l => ({ ...l, ...patch, preset: patch.preset || 'custom' })); setActiveView(null); };
  const save = () => {
    try { localStorage.setItem(LS_KEY, JSON.stringify(lay)); } catch(e){}
    setSaved(true); setEdit(false); setTimeout(()=>setSaved(false), 2200);
  };
  const reset = () => setLay(defaultLayout());
  const snap = React.useRef(null);
  const startEdit = () => { snap.current = { lay, activeView }; setEdit(true); };
  const cancelEdit = () => { if (snap.current) { setLay(snap.current.lay); setActiveView(snap.current.activeView); } setLib(false); setEdit(false); flash('ცვლილებები გაუქმდა'); };
  const editDirty = edit && !!snap.current && JSON.stringify(snap.current.lay) !== JSON.stringify(lay);

  // ---------- DATA (respects space filter) ----------
  const D = React.useMemo(() => {
    const inSpace = t => lay.spaces.includes(t.space);
    const all = activeTasks().filter(inSpace);
    const parents = all.filter(t=>!t.parent);
    const safe = parents.length ? parents : [{ progress:0, budget:0, spent:0 }];
    const avgProgress = Math.round(safe.reduce((a,t)=>a+t.progress,0)/safe.length);
    const totalBudget = parents.reduce((a,t)=>a+t.budget,0);
    const totalSpent  = parents.reduce((a,t)=>a+t.spent,0);
    const today = GANTT_TODAY;
    const overdue = all.filter(t=>t.progress<100 && new Date(t.end) < today);
    const kpiAvg = (() => {
      const ks = all.filter(t=>t.kpi && t.kpi.target);
      if (!ks.length) return 0;
      return Math.round(ks.reduce((a,t)=>a+Math.min(100,(t.kpi.current/t.kpi.target)*100),0)/ks.length);
    })();
    const statusOrder = ['draft','pending','in_progress','pending_cr','pending_review','approved','suspended'];
    const statusCounts = statusOrder.map(k => ({ k, label: UTMS_STATUS[k].label, color: UTMS_STATUS[k].dot, n: parents.filter(t=>t.status===k).length }));
    const spaceData = UTMS_SPACES.filter(s=>lay.spaces.includes(s.id)).map(s => {
      const ts = parents.filter(t=>t.space===s.id);
      const b = ts.reduce((a,t)=>a+t.budget,0), sp = ts.reduce((a,t)=>a+t.spent,0);
      return { ...s, budget:b, spent:sp, pct: pct(sp, b||1), count: ts.length };
    });
    const team = UTMS_USERS.map(u => {
      const ts = all.filter(t=>t.owner===u.id);
      return { ...u, n: ts.length, avg: ts.length ? Math.round(ts.reduce((a,t)=>a+t.progress,0)/ts.length) : 0 };
    }).filter(u=>u.n).sort((a,b)=>b.n-a.n);
    const tagMap = {};
    all.forEach(t => (t.tags||[]).forEach(g => tagMap[g] = (tagMap[g]||0)+1));
    const tags = Object.entries(tagMap).map(([g,n])=>({ g, n })).sort((a,b)=>b.n-a.n).slice(0,8);
    const risk = all.filter(t=>t.progress<100).map(t => {
      const days = Math.round((new Date(t.end) - today)/864e5);
      const span = Math.max(1,(new Date(t.end)-new Date(t.start))/864e5);
      const elapsed = Math.max(0, Math.min(100, ((today-new Date(t.start))/864e5/span)*100));
      return { ...t, days, gap: Math.round(elapsed - t.progress) };
    }).sort((a,b)=>b.gap-a.gap).slice(0,5);
    return { all, parents, avgProgress, totalBudget, totalSpent, util: pct(totalSpent, totalBudget||1),
      overdue: overdue.length, kpiAvg, statusCounts, spaceData, team, tags, risk };
  }, [lay.spaces]);

  const metricVal = {
    progress: { v: D.avgProgress, u:'%', d:<span className="delta"><b>+8%</b> წინა სემესტრთან</span> },
    budget:   { v: D.util, u:'%', d:<span className="delta">{fmtMoney(D.totalSpent)} / {fmtMoney(D.totalBudget)}</span> },
    ontime:   { v: 78, u:'%', d:<span className="delta"><b className="dn">−4%</b> წინა სემესტრთან</span> },
    cr:       { v: 7, u:'სულ', d:<span className="delta">აქედან 4 დამტკიცებული</span> },
    tasks:    { v: D.parents.length, u:'ამოცანა', d:<span className="delta">{D.all.length - D.parents.length} ქვე-ამოცანა</span> },
    overdue:  { v: D.overdue, u:'ცალი', d:<span className="delta">ვადა გასულია 14 იან.-ის მდგომარეობით</span> },
    approval: { v: '2.4', u:'დღე', d:<span className="delta">საშუალო რევიზიის დრო</span> },
    kpi:      { v: D.kpiAvg, u:'%', d:<span className="delta"><b>+37</b> ქულა სემესტრის დასაწყისიდან</span> },
  };

  // ---------- reorder helpers ----------
  const move = (arr, from, to) => { const a = arr.slice(); a.splice(to, 0, a.splice(from,1)[0]); return a; };
  const onWidgetOver = (id) => {
    if (!drag || drag.kind!=='w' || drag.id===id) return;
    const from = lay.widgets.findIndex(w=>w.id===drag.id), to = lay.widgets.findIndex(w=>w.id===id);
    if (from<0||to<0) return;
    put({ widgets: move(lay.widgets, from, to) });
  };
  const onMetricOver = (id) => {
    if (!drag || drag.kind!=='m' || drag.id===id) return;
    const from = lay.metrics.indexOf(drag.id), to = lay.metrics.indexOf(id);
    if (from<0||to<0) return;
    put({ metrics: move(lay.metrics, from, to) });
  };
  const toggleWidget = (id) => {
    const on = lay.widgets.some(w=>w.id===id);
    if (on) put({ widgets: lay.widgets.filter(w=>w.id!==id) });
    else { const w = AN_WIDGETS.find(x=>x.id===id); put({ widgets: [...lay.widgets, { id, size: w.fixed||w.size }] }); }
  };
  const setSize = (id, size) => put({ widgets: lay.widgets.map(w=>w.id===id?{...w,size}:w) });
  const toggleMetric = (id) => put({ metrics: lay.metrics.includes(id) ? lay.metrics.filter(m=>m!==id) : [...lay.metrics, id] });
  const toggleSpace = (id) => {
    const next = lay.spaces.includes(id) ? lay.spaces.filter(s=>s!==id) : [...lay.spaces, id];
    if (next.length) put({ spaces: next });
  };

  const activeIds = lay.widgets.map(w=>w.id);
  const presetLabel = (AN_PRESETS.find(p=>p.id===lay.preset)||{}).label || 'ჩემი ხედი';
  const curView = activeView ? views.find(v=>v.id===activeView) : null;

  return (
    <div>
      <div className="page-head">
        <div>
          <h1>ანალიტიკა</h1>
          <p className="sub">შემოდგომის სემესტრი 2025/2026 · ხედი აწყობილია შენს როლზე — ბლოკები და მეტრიკები იცვლება „მორგებაში“</p>
        </div>
        <div className="actions">
          {!edit && <>
            <button className="tb-btn outline" onClick={startEdit}><Icon n="cog" size={14}/> მორგება</button>
          </>}
        </div>
      </div>

      <div className="an-bar">
        <div className="an-drop-wrap">
          <button className={'an-vpick'+(viewOpen?' act':'')} onClick={()=>setViewOpen(!viewOpen)}>
            <span className="lb">ხედი</span>
            <b>{curView ? curView.name : presetLabel}</b>
            {curView && curView.owner!==AN_ME && <Avatar user={curView.owner}/>}
            <Icon n="chevDown" size={13}/>
          </button>
          {viewOpen && (
            <div className="an-drop wide">
              <div className="an-drop-h">მზა ხედები</div>
              {AN_PRESETS.map(p => (
                <div key={p.id} role="option" tabIndex={0} onKeyDown={anKey} className={'an-drop-row'+(lay.preset===p.id&&!activeView?' act':'')}
                  onClick={()=>{setLay(l=>layoutFromPreset(p,l));setActiveView(null);setViewOpen(false);}}>
                  <span className="sp-dot" style={{ background: lay.preset===p.id&&!activeView?'var(--primary)':'var(--line)' }}/>
                  <span>{p.label}</span>
                  <span className="meta">{p.widgets.length} ბლოკი</span>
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
        <span className="an-bar-hint">{lay.metrics.length} მეტრიკა · {activeIds.length} ბლოკი · {lay.spaces.length}/{UTMS_SPACES.length} სივრცე</span>
        {!!unseen.length && (
          <button className="an-inbox" onClick={()=>openMgr('inbox')}>
            <Icon n="bell" size={12}/> {unseen.length} ახალი გაზიარებული ხედი
            <AvatarStack ids={unseen.map(v=>v.owner)} max={3}/>
          </button>
        )}
        {saved && <span className="an-saved"><Icon n="check" size={12}/> შენახულია</span>}
        {!!toast && <span className="an-saved"><Icon n="check" size={12}/> {toast}</span>}
      </div>

      {/* borrowed view banner — how you use somebody else's analytics */}
      {curView && curView.owner!==AN_ME && (
        <div className="an-borrow">
          <Avatar user={curView.owner} size="lg"/>
          <div className="tx">
            <b>ეს ხედი {(userById(curView.owner)||{}).name}-მა გაგიზიარა</b>
            <span>შეგიძლია უბრალოდ დაათვალიერო, ან დაიმატო შენს ხედებში და შენზე მოირგო — ავტორის ორიგინალი არ იცვლება.</span>
          </div>
          <button className="tb-btn outline" onClick={()=>{setActiveView(null);flash('დაბრუნდი შენს ხედზე');}}>დახურვა</button>
          <button className="tb-btn primary" onClick={()=>copyView(curView)}><Icon n="plus" size={13}/> ჩემს ხედებში დამატება</button>
        </div>
      )}

      <AnShareModal open={shareOpen} onClose={()=>setShareOpen(false)} view={shareFor}
        layout={lay} onCommit={commitView} roleDefaults={roleDefaults} onRoleDefault={setRoleDefault}
        onManage={openMgr}/>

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

      {/* metric tiles */}
      {lay.metrics.length > 0 && (
        <div className={'an-kpis'+(edit?' edit':'')} style={{ gridTemplateColumns:`repeat(${Math.min(4,Math.max(2,lay.metrics.length))},minmax(0,1fr))` }}>
          {lay.metrics.map(id => {
            const m = AN_METRICS.find(x=>x.id===id); if (!m) return null;
            const val = metricVal[id];
            return (
              <div key={id} className={'stat-card an-tile'+(drag&&drag.kind==='m'&&drag.id===id?' dragging':'')}
                style={{ '--tone': AN_TONE[id] || 'var(--primary)' }}
                draggable={edit} onDragStart={()=>setDrag({kind:'m',id})} onDragEnd={()=>setDrag(null)}
                onDragOver={e=>{e.preventDefault(); onMetricOver(id);}}>
                {edit && <button className="an-x" title="დამალვა" onClick={()=>toggleMetric(id)}><Icon n="x" size={11}/></button>}
                <div className="top"><span className="lbl">{m.label}</span><span className={'ic '+m.tone}><Icon n={m.icon} size={16}/></span></div>
                <div className="val">{val.v}<span className="u">{val.u}</span></div>
                {val.d}
              </div>
            );
          })}
          {edit && lay.metrics.length < AN_METRICS.length && (
            <button className="an-add-tile" onClick={()=>setLib(true)}><Icon n="plus" size={16}/><span>მეტრიკის დამატება</span></button>
          )}
        </div>
      )}

      {/* widgets */}
      <div className="an-grid">
        {lay.widgets.map(w => {
          const meta = AN_WIDGETS.find(x=>x.id===w.id); if (!meta) return null;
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
              <AnWidget id={w.id} D={D} onNav={onNav}/>
            </div>
          );
        })}
        {lay.widgets.length === 0 && (
          <div className="an-empty full">
            <b>ხედი ცარიელია</b>
            <span>დაამატე ბლოკები, რომ ანალიტიკა შენს საჭიროებაზე მოირგო.</span>
            <button className="tb-btn primary" onClick={()=>{setLib(true);if(!edit)startEdit();}}><Icon n="plus" size={13}/> ბლოკის დამატება</button>
          </div>
        )}
      </div>

      {/* library drawer */}
      <div className={'modal-overlay'+(lib?' show':'')} {...(lib?{}:{inert:'','aria-hidden':'true'})} onClick={()=>setLib(false)}>
        <div className="modal" role="dialog" aria-modal="true" aria-label="ბლოკებისა და მეტრიკების ბიბლიოთეკა" onClick={e=>e.stopPropagation()}>
          <div className="modal-h">
            <div className="ti">
              <div>
                <h2>ხედის მორგება</h2>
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
            {AN_METRICS.filter(m=>m.label.toLowerCase().includes(libQ.toLowerCase())).map(m => (
              <label key={m.id} className="an-lib-row">
                <span className="ico"><Icon n={m.icon} size={15}/></span>
                <span className="tx"><b>{m.label}</b><span>KPI ბარათი გვერდის თავში</span></span>
                <input type="checkbox" className="sw" checked={lay.metrics.includes(m.id)} onChange={()=>toggleMetric(m.id)}/>
              </label>
            ))}
            </DSec>

            {['AI','ამოცანები','ფინანსები','KPI','ადამიანები','ისტორია'].map(cat => {
              const items = AN_WIDGETS.filter(w=>w.cat===cat && (w.title+w.desc).toLowerCase().includes(libQ.toLowerCase()));
              if (!items.length) return null;
              return (
                <DSec key={cat} icon={cat==='ფინანსები'?'money':cat==='ადამიანები'?'user':cat==='AI'?'sparkle':cat==='სისტემა'?'cog':cat==='ჩემი სამუშაო'?'list':cat==='ისტორია'?'clock':'chart'} title={cat} sub={items.length + ' ბლოკი'}>
                  {items.map(w => {
                    const cur = lay.widgets.find(x=>x.id===w.id);
                    return (
                      <label key={w.id} className="an-lib-row">
                        <span className="ico"><Icon n={w.cat==='ფინანსები'?'money':w.cat==='ადამიანები'?'user':w.cat==='AI'?'sparkle':w.cat==='ისტორია'?'clock':'chart'} size={15}/></span>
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
            <button className="tb-btn outline" onClick={reset}>ნაგულისხმევზე დაბრუნება</button>
            <button className="tb-btn primary" style={{ marginLeft:'auto' }} onClick={()=>setLib(false)}>მზადაა</button>
          </div>
        </div>
      </div>
    </div>
  );
};

// ============ WIDGET BODIES ============
const heatColor = v => `color-mix(in srgb, var(--primary) ${Math.round(v < 50 ? 8 + v * 0.38 : 68 + (Math.min(100, v) - 50) * 0.54)}%, var(--panel))`;
const heatText = v => v >= 50 ? 'var(--on-primary)' : 'var(--ink)';
const AN_HEAT = { 'FAC.CS':[22,38,51,64,72,28], 'FAC.BIZ':[85,92,88,12,6,4], 'ADM':[12,18,32,45,62,75], 'RES':[8,24,41,58,49,32] };
const AN_MONTHS = ['OCT','NOV','DEC','JAN','FEB','MAR'];
const AN_TREND = [42,48,51,46,55,58,62,60,67,71,68,74,78,76,81,79];
const AN_CR = [
  { uid:'FAC-2025-0184', title:'საერთაშორისო კონფერენცია', n:3 },
  { uid:'ADM-2025-0091', title:'წლიური ბიუჯეტის რევიზია', n:2 },
  { uid:'FAC-2025-0203', title:'ლაბორატ. აღჭურვილობის შესყიდვა', n:2 },
];
const AN_SNAPS = [
  { id:'S-2025-F', label:'შემოდგომა 2025', date:'მიმდინარე', live:true, tasks:9, budget:178100, util:36, on:78 },
  { id:'S-2025-S', label:'გაზაფხული 2025', date:'30 ივნ. 2025', live:false, tasks:12, budget:142800, util:91, on:82 },
  { id:'S-2024-F', label:'შემოდგომა 2024', date:'31 დეკ. 2024', live:false, tasks:11, budget:128400, util:88, on:74 },
];

const AnWidget = ({ id, D, onNav }) => {
  if (id === 'ai') return (
    <div className="ai-insight" style={{ padding:'20px 24px' }}>
      <div className="top"><Icon n="sparkle" size={14}/> AI Engine · შეჯამება · შემოდგ. 2025</div>
      <h3 style={{ fontSize:20 }}>სემესტრის ეფექტურობა გაუმჯობესდა 8%-ით წინა პერიოდთან.</h3>
      <p>ბიუჯეტის ათვისება ნორმალურ ფარგლებშია ({D.util}%). FAC.BIZ-მა დაასრულა ამოცანები გრაფიკით; FAC.CS იყენებს Change Request-ს ყველაზე ხშირად. რეკომენდაცია: გადახედე FAC-2025-0184-ის გრაფიკს — AI პროგნოზი მიუთითებს +14 დღის შეფერხებაზე.</p>
    </div>
  );

  if (id === 'status') {
    const max = Math.max(...D.statusCounts.map(s=>s.n)) || 1;
    return (
      <div className="card">
        <div className="card-h"><h3>სტატუსების განაწილება</h3><span className="sub">{D.parents.length} ამოცანა</span></div>
        <div className="card-b" style={{ display:'flex', flexDirection:'column', gap:12 }}>
          {D.statusCounts.map(s => (
            <div key={s.k}>
              <div style={{ display:'flex', justifyContent:'space-between', marginBottom:6, fontSize:13 }}>
                <span style={{ display:'flex', alignItems:'center', gap:8 }}><span style={{ width:8,height:8,borderRadius:'50%',background:s.color }}/>{s.label}</span>
                <span className="mono" style={{ color:'var(--muted)', fontSize:12 }}>{s.n}</span>
              </div>
              <div className="bar"><i style={{ width:((s.n/max)*100)+'%', background:s.color }}/></div>
            </div>
          ))}
        </div>
      </div>
    );
  }

  if (id === 'trend') return (
    <div className="card">
      <div className="card-h"><h3>KPI ეფექტურობა</h3><span className="sub">16 კვირა</span></div>
      <div className="card-b">
        <div style={{ display:'flex', alignItems:'baseline', gap:12, marginBottom:14 }}>
          <span style={{ fontSize:36, fontWeight:700, letterSpacing:'-0.02em', color:'var(--primary)' }}>{D.kpiAvg}%</span>
          <span style={{ fontSize:12, color:'var(--muted)' }}>საშუალო მიღწევა</span>
          <span style={{ marginLeft:'auto', display:'inline-flex', alignItems:'center', gap:5, fontSize:12, fontWeight:600, color:'var(--green-ink)' }}><Icon n="chevUp" size={12}/>+37 ქულა</span>
        </div>
        <div className="spark" style={{ height:80 }}>
          {AN_TREND.map((h,i)=><b key={i} style={{ height:h+'%', background: i===AN_TREND.length-1?'var(--primary-deep)':'var(--primary)' }}/>)}
        </div>
        <div style={{ display:'flex', justifyContent:'space-between', marginTop:10, fontFamily:'HelveticaNeueGEO, HelveticaWorld, Noto Sans Georgian, sans-serif', fontSize:12, color:'var(--muted-2)', letterSpacing:'0.08em' }}>
          <span>კვ. 1</span><span>კვ. 4</span><span>კვ. 8</span><span>კვ. 12</span><span>კვ. 16</span>
        </div>
      </div>
    </div>
  );

  if (id === 'heatmap') return (
    <div className="card">
      <div className="card-h"><h3>ბიუჯეტის ათვისება — Heatmap</h3><span className="sub">სივრცე × თვე · % წლიური ჭერიდან</span></div>
      <div className="card-b">
        <div className="an-heat" style={{ gridTemplateColumns:'minmax(140px,180px) repeat(6, minmax(0,1fr))' }}>
          <div></div>
          {AN_MONTHS.map(m => <div key={m} style={{ textAlign:'center', fontFamily:'HelveticaNeueGEO, HelveticaWorld, Noto Sans Georgian, sans-serif', fontSize:12, color:'var(--muted)', letterSpacing:'0.12em' }}>{m}</div>)}
          {D.spaceData.map(s => (
            <React.Fragment key={s.id}>
              <div style={{ display:'flex', alignItems:'center', gap:10, fontSize:13, color:'var(--ink-2)', paddingRight:8 }}>
                <span style={{ width:10,height:10,borderRadius:3,background:s.color }}/>
                <span style={{ fontWeight:500 }}>{s.id}</span>
                <span className="mono" style={{ color:'var(--muted-2)', fontSize:12 }}>{s.name}</span>
              </div>
              {(AN_HEAT[s.id]||[0,0,0,0,0,0]).map((v,i)=>(
                <div key={i} className="hc" style={{ background:heatColor(v), color:heatText(v) }}>{v}%</div>
              ))}
            </React.Fragment>
          ))}
        </div>
        <div style={{ display:'flex', alignItems:'center', justifyContent:'flex-end', gap:14, marginTop:14, fontFamily:'HelveticaNeueGEO, HelveticaWorld, Noto Sans Georgian, sans-serif', fontSize:12, color:'var(--muted)', letterSpacing:'0.08em' }}>
          <span>დაბალი</span>
          {[10,30,50,70,90].map(v=><span key={v} style={{ width:24,height:14,borderRadius:4,background:heatColor(v),display:'inline-block' }}/>)}
          <span>მაღალი</span>
        </div>
      </div>
    </div>
  );

  if (id === 'budget') {
    const maxB = Math.max(...D.spaceData.map(s=>s.budget)) || 1;
    return (
      <div className="card">
        <div className="card-h"><h3>ბიუჯეტი სამუშაო სივრცის მიხედვით</h3><span className="sub">{fmtMoney(D.totalBudget)}</span></div>
        <div className="card-b" style={{ display:'flex', flexDirection:'column', gap:16 }}>
          {D.spaceData.map(s => (
            <div key={s.id}>
              <div style={{ display:'flex', justifyContent:'space-between', alignItems:'flex-end', marginBottom:6 }}>
                <span style={{ display:'flex', alignItems:'center', gap:8, fontSize:13 }}>
                  <span style={{ width:10,height:10,borderRadius:3,background:s.color }}/>
                  <b style={{ fontWeight:600 }}>{s.name}</b>
                  <span className="mono" style={{ color:'var(--muted-2)', fontSize:12 }}>{s.count} ამოცანა</span>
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

  if (id === 'cr') return (
    <div className="card">
      <div className="card-h"><h3>Top Change Requests</h3><span className="sub">ყველაზე ხშირი</span></div>
      <div className="card-b">
        {AN_CR.map(c => (
          <div key={c.uid} className="task-row" onClick={()=>onNav({ view:'task', taskId:c.uid })}>
            <span style={{ width:32,height:32,borderRadius:8,background:'var(--amber-soft)',color:'#B57400',display:'flex',alignItems:'center',justifyContent:'center',fontFamily:'HelveticaNeueGEO, HelveticaWorld, Noto Sans Georgian, sans-serif', fontSize:13,fontWeight:700 }}>{c.n}</span>
            <div className="info">
              <div className="id">{c.uid}</div>
              <div className="tt">{c.title}</div>
              <div className="meta">{c.n} ცვლილების მოთხოვნა · აქედან {Math.max(1,c.n-1)} დამტკიცებული</div>
            </div>
            <span className="pill amber"><span className="pdot"/>CR · {c.n}</span>
            <Icon n="chev" size={14}/>
          </div>
        ))}
        <div style={{ padding:'14px 0 4px', textAlign:'center', fontSize:12, color:'var(--muted)' }}>
          საშუალო რევიზიის დრო: <b style={{ color:'var(--ink-2)', fontFamily:'JetBrains Mono,Noto Sans Georgian' }}>2.4 დღე</b>
        </div>
      </div>
    </div>
  );

  if (id === 'risk') return (
    <div className="card">
      <div className="card-h"><h3>რისკის ქვეშ მყოფი ვადები</h3><span className="sub">14 იან. 2026</span></div>
      <div className="card-b">
        {D.risk.map(t => (
          <div key={t.uid} className="task-row" onClick={()=>onNav({ view:'task', taskId:t.uid })}>
            <span style={{ width:44, textAlign:'center', fontFamily:'HelveticaNeueGEO, HelveticaWorld, Noto Sans Georgian, sans-serif', fontSize:12, fontWeight:700, color: t.days<0?'var(--rose)':t.days<21?'var(--amber)':'var(--muted)' }}>
              {t.days<0 ? t.days : '+'+t.days}<span style={{ display:'block', fontSize:12, fontWeight:500, color:'var(--muted-2)' }}>დღე</span>
            </span>
            <div className="info">
              <div className="id">{t.uid}</div>
              <div className="tt">{t.title}</div>
              <div className="meta">პროგრესი {t.progress}% · გრაფიკს ჩამორჩენა {Math.max(0,t.gap)} ქულა</div>
            </div>
            <div style={{ width:70 }}><div className="bar"><i style={{ width:t.progress+'%', background: t.gap>25?'var(--rose)':t.gap>10?'var(--amber)':'var(--green)' }}/></div></div>
            <Icon n="chev" size={14}/>
          </div>
        ))}
        {!D.risk.length && <div className="an-none">რისკი არ არის — ყველა ვადა კონტროლზეა.</div>}
      </div>
    </div>
  );

  if (id === 'team') return (
    <div className="card">
      <div className="card-h"><h3>გუნდის დატვირთვა</h3><span className="sub">{D.team.length} პასუხისმგებელი</span></div>
      <div className="card-b" style={{ display:'flex', flexDirection:'column', gap:14 }}>
        {D.team.map(u => (
          <div key={u.id} style={{ display:'flex', alignItems:'center', gap:12 }}>
            <Avatar user={u}/>
            <div style={{ flex:1, minWidth:0 }}>
              <div style={{ display:'flex', justifyContent:'space-between', fontSize:13, marginBottom:5 }}>
                <b style={{ fontWeight:600 }}>{u.name}</b>
                <span className="mono" style={{ fontSize:12, color:'var(--muted)' }}>{u.n} ამოცანა · {u.avg}%</span>
              </div>
              <div className="bar"><i style={{ width:u.avg+'%', background:u.color }}/></div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );

  if (id === 'tags') {
    const max = Math.max(...D.tags.map(t=>t.n), 1);
    return (
      <div className="card">
        <div className="card-h"><h3>თემატური განაწილება</h3><span className="sub">ტოპ {D.tags.length} ტეგი</span></div>
        <div className="card-b" style={{ display:'flex', flexDirection:'column', gap:10 }}>
          {D.tags.map(t => (
            <div key={t.g} style={{ display:'flex', alignItems:'center', gap:12 }}>
              <span className="tag" style={{ minWidth:110 }}>#{t.g}</span>
              <div className="bar" style={{ flex:1 }}><i style={{ width:((t.n/max)*100)+'%' }}/></div>
              <span className="mono" style={{ fontSize:12, color:'var(--muted)', width:20, textAlign:'right' }}>{t.n}</span>
            </div>
          ))}
        </div>
      </div>
    );
  }

  if (id === 'funnel') {
    const c = k => D.all.filter(t=>t.status===k).length;
    const steps = [
      { l:'პროექტი', n: D.all.length, color:'#8A93A3' },
      { l:'შესრულებაში', n: D.all.length - c('draft'), color:'#0EA5E9' },
      { l:'რევიზიაზე', n: c('pending_review')+c('approved'), color:'#1D4E89' },
      { l:'დამტკიცებული', n: c('approved'), color:'#10B981' },
    ];
    const top = steps[0].n || 1;
    return (
      <div className="card">
        <div className="card-h"><h3>დამტკიცების ფანელი</h3><span className="sub">კონვერსია {pct(steps[3].n, top)}%</span></div>
        <div className="card-b" style={{ display:'flex', flexDirection:'column', gap:10 }}>
          {steps.map((s,i) => (
            <div key={s.l} style={{ display:'flex', alignItems:'center', gap:12 }}>
              <span style={{ fontSize:12, color:'var(--muted)', width:96 }}>{s.l}</span>
              <div style={{ flex:1, height:30, background:'var(--line-2)', borderRadius:7, overflow:'hidden' }}>
                <div style={{ width:((s.n/top)*100)+'%', height:'100%', background:s.color, borderRadius:7, display:'flex', alignItems:'center', paddingLeft:10, color:'#fff', fontFamily:'HelveticaNeueGEO, HelveticaWorld, Noto Sans Georgian, sans-serif', fontSize:12, fontWeight:700 }}>{s.n}</div>
              </div>
              <span className="mono" style={{ fontSize:12, color:'var(--muted-2)', width:36, textAlign:'right' }}>{pct(s.n, top)}%</span>
            </div>
          ))}
        </div>
      </div>
    );
  }

  if (id === 'kpitable') {
    const rows = D.all.filter(t=>t.kpi && t.kpi.target).slice(0,8);
    return (
      <div className="card">
        <div className="card-h"><h3>KPI ცხრილი</h3><span className="sub">{rows.length} ინდიკატორი</span></div>
        <div style={{ padding:'2px 0 10px' }}>
          {rows.map(t => {
            const p = Math.min(100, Math.round((t.kpi.current/t.kpi.target)*100));
            return (
              <div key={t.uid} className="resp-row" onClick={()=>onNav({ view:'task', taskId:t.uid })}
                style={{ display:'grid', gridTemplateColumns:'150px 1fr 190px 110px 60px', gap:16, alignItems:'center', padding:'12px 26px', borderBottom:'1px solid var(--line-2)', cursor:'pointer' }}>
                <span className="mono" style={{ fontSize:12, color:'var(--muted)' }}>{t.uid}</span>
                <span style={{ fontSize:13, fontWeight:600, overflow:'hidden', textOverflow:'ellipsis', whiteSpace:'nowrap' }}>{t.title}</span>
                <span style={{ fontSize:12, color:'var(--muted)', overflow:'hidden', textOverflow:'ellipsis', whiteSpace:'nowrap' }}>{t.kpi.label}</span>
                <div className="bar"><i style={{ width:p+'%', background: p>=100?'var(--green)':p>=50?'var(--primary)':'var(--amber)' }}/></div>
                <span className="mono" style={{ fontSize:12, fontWeight:700, textAlign:'right' }}>{t.kpi.current}/{t.kpi.target}</span>
              </div>
            );
          })}
        </div>
      </div>
    );
  }

  if (id === 'snapshots') return (
    <div className="card">
      <div className="card-h"><h3>სემესტრული Snapshot-ები</h3><span className="sub">ისტორიული Benchmarking</span></div>
      <div style={{ padding:'4px 0' }}>
        {AN_SNAPS.map(s => (
          <div key={s.id} className="resp-snap" style={{ display:'grid', gridTemplateColumns:'auto 1fr repeat(4, 1fr) auto', gap:18, padding:'16px 22px', borderBottom:'1px solid var(--line-2)', alignItems:'center' }}>
            <span style={{ width:38,height:38,borderRadius:9, background: s.live?'var(--primary-soft)':'var(--panel-2)', color: s.live?'var(--primary)':'var(--muted)', display:'flex',alignItems:'center',justifyContent:'center',fontFamily:'HelveticaNeueGEO, HelveticaWorld, Noto Sans Georgian, sans-serif', fontSize:12,fontWeight:700,letterSpacing:'0.06em' }}>{s.id.split('-').slice(-1)[0]}</span>
            <div>
              <div style={{ fontSize:14, fontWeight:600, display:'flex', alignItems:'center', gap:8 }}>
                {s.label}
                {s.live ? <span className="pill indigo" style={{ fontSize:12 }}><span className="pdot"/>LIVE</span>
                        : <span className="pill gray" style={{ fontSize:12 }}><span className="pdot"/>ARCHIVED</span>}
              </div>
              <div style={{ fontSize:12, color:'var(--muted-2)', fontFamily:'HelveticaNeueGEO, HelveticaWorld, Noto Sans Georgian, sans-serif', marginTop:3, letterSpacing:'0.06em' }}>{s.date}</div>
            </div>
            <Stat l="ამოცანა" v={s.tasks}/>
            <Stat l="ბიუჯეტი" v={fmtMoney(s.budget)} small/>
            <Stat l="ათვისება" v={s.util+'%'} color={s.util>80?'var(--amber)':'var(--primary)'}/>
            <Stat l="On-Time" v={s.on+'%'} color={s.on>=80?'var(--green)':'var(--amber)'}/>
            <button className="tb-btn outline" style={{ whiteSpace:'nowrap' }}>
              {s.live ? <><Icon n="check" size={12}/> ნახე</> : <><Icon n="download" size={12}/> ჩამოტვირთვა</>}
            </button>
          </div>
        ))}
      </div>
    </div>
  );

  return null;
};

const Stat = ({ l, v, color, small }) => (
  <div>
    <div style={{ fontFamily:'HelveticaNeueGEO, HelveticaWorld, Noto Sans Georgian, sans-serif', fontSize:12, color:'var(--muted-2)', letterSpacing:'0.1em', textTransform:'uppercase', marginBottom:2 }}>{l}</div>
    <div style={{ fontSize: small?13:17, fontWeight:700, color: color||'var(--ink)', letterSpacing:'-0.01em' }}>{v}</div>
  </div>
);

Object.assign(window, { AnalyticsView, AnWidget });
