// UTMS — App shell, routing, theme, mount

const { useState: useStateA, useEffect: useEffectA, useRef: useRefA } = React;

const THEME_KEY = 'utms.theme.v1';
const UTMS_THEMES = [{ id:'light', label:'ღია' }, { id:'dark', label:'მუქი' }, { id:'dim', label:'გრაფიტი' }, { id:'skeuo', label:'სკევო' }];
window.UTMS_THEMES = UTMS_THEMES;
const SIDE_KEY = 'utms.side.wide.v1';
const readSideWide = () => { try { return localStorage.getItem(SIDE_KEY) === '1'; } catch (e) { return false; } };
const readTheme = () => {
  try { const t = localStorage.getItem(THEME_KEY); if (UTMS_THEMES.some(x => x.id === t)) return t; } catch (e) {}
  return window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
};

if (window.UTMS_DATASET === 'empty') { UTMS_TASKS.length = 0; if (window.NOTIFS) NOTIFS.length = 0; }
// deep links for sharing a screen: #/settings/access[/approvals|log|backup], #/tasks/u2, #/settings/kb, #/settings/org[/units|people|strategy], #/settings/ai, #/voice, #/ai, #/draftbox …
const HASH_VIEWS = ['dashboard', 'tasks', 'aitickets', 'drafts', 'draftbox', 'calendar', 'archive', 'analytics', 'notifs'];
const readHashRoute = () => {
  const h = (location.hash || '').replace(/^#\/?/, ''); if (!h) return null;
  const [a, b, c] = h.split('/');
  if (a === 'settings') return { view: 'settings', sec: b || 'spaces', tab: c ? decodeURIComponent(c) : undefined };
  if (a === 'voice') { MS.pageTid = 'jb'; return { view: 'ai', voice: true, k: 1 }; }
  if (a === 'ai') return { view: 'ai', k: 1 };
  if (a === 'task' && b) return { view: 'task', taskId: decodeURIComponent(b) };
  // #/tasks/u2 — open someone's shared work ("ვისი სამუშაო"), only if they share it with me
  if (b && ['tasks', 'aitickets', 'drafts', 'draftbox'].includes(a) && window.shSetWhose) shSetWhose(decodeURIComponent(b), true);
  return HASH_VIEWS.includes(a) ? { view: a } : null;
};
const HASH_ROUTE = readHashRoute();
const DS_DATA_VIEWS = ['dashboard', 'tasks', 'aitickets', 'drafts', 'draftbox', 'task', 'calendar', 'archive', 'analytics', 'search', 'notifs'];

function App() {
  const [route, setRoute] = useStateA(HASH_ROUTE || { view: 'dashboard' });
  const [aiOpen, setAiOpen] = useStateA(false);
  const [newTaskOpen, setNewTaskOpen] = useStateA(false);
  const [toast, setToast] = useStateA(null);
  const [sideOpen, setSideOpen] = useStateA(false);
  const [theme, setTheme] = useStateA(readTheme);
  const [sideWide, setSideWide] = useStateA(readSideWide);
  const toggleSideWide = () => setSideWide(v => { const n = !v; try { localStorage.setItem(SIDE_KEY, n ? '1' : '0'); } catch (e) {} return n; });
  const [narrow, setNarrow] = useStateA(() => window.matchMedia('(max-width:1024px)').matches);
  const [role, setRole] = useStateA('Administrator');
  window.UTMS_ROLE = role; // the voice assistant acts as the current role's persona (AI ticket rules)
  const [obOn, setObOn] = useStateA(() => !obDone() && !HASH_ROUTE);
  const [, shBump] = useStateA(0); // shared access / delete approval / backup changes re-render the shell
  useEffectA(() => { const h = () => shBump(x => x + 1); window.addEventListener('utms:share', h); return () => window.removeEventListener('utms:share', h); }, []);
  useEffectA(() => {
    const h = () => setObOn(true);
    window.addEventListener('utms:tour', h);
    const nt = () => setNewTaskOpen(true);
    window.addEventListener('utms:newtask', nt);
    return () => { window.removeEventListener('utms:tour', h); window.removeEventListener('utms:newtask', nt); };
  }, []);
  const [editOn, setEditOn] = useStateA(false);
  const [editDirty, setEditDirty] = useStateA(false);
  const editSnap = useRefA(null);

  const snapTask = (uid) => {
    const t = (window.UTMS_TASKS || []).find(x => x.uid === uid);
    return t ? { uid, json: JSON.stringify(t) } : null;
  };
  const startEdit = () => {
    editSnap.current = snapTask(route.taskId);
    setEditDirty(false); setEditOn(true);
    showToast('რედაქტირების რეჟიმი ჩართულია — დასრულებისას დააჭირე „შენახვა“');
  };
  const saveEdit = () => {
    if (window.UTMS_DATASET === 'error') { showToast('შენახვა ვერ მოხერხდა — ' + UTMS_DATASET_ERR.code + '. ცვლილებები ჯერ არ დაკარგულა, სცადე ხელახლა.', { tone: 'err' }); return; }
    if (editDirty) { const t = (window.UTMS_TASKS || []).find(x => x.uid === route.taskId); if (t && t.aiSource) t.aiSource.edited = true; if (t && window.shOnEdit) shOnEdit(t, editSnap.current && editSnap.current.json); }
    editSnap.current = null; setEditDirty(false); setEditOn(false);
    showToast('ცვლილებები შენახულია');
  };
  const discardEdit = () => {
    const s = editSnap.current;
    if (s) {
      const t = (window.UTMS_TASKS || []).find(x => x.uid === s.uid);
      if (t) { const old = JSON.parse(s.json); Object.keys(t).forEach(k => { delete t[k]; }); Object.assign(t, old); }
    }
    editSnap.current = null; setEditDirty(false); setEditOn(false);
    showToast('ცვლილებები გაუქმდა — ველები დაბრუნდა საწყის მდგომარეობაში');
  };
  const markDirty = () => {
    const s = editSnap.current;
    if (!s) return;
    const t = (window.UTMS_TASKS || []).find(x => x.uid === s.uid);
    setEditDirty(!!t && JSON.stringify(t) !== s.json);
  };

  const changeRole = (r) => {
    setRole(r);
    if (!permsOf(r).scope) { setEditOn(false); showToast('როლი: ' + permsOf(r).label + ' — რედაქტირება მიუწვდომელია'); }
    else showToast('როლი: ' + permsOf(r).label);
  };

  useEffectA(() => {
    const mq = window.matchMedia('(max-width:1024px)');
    const h = e => setNarrow(e.matches);
    mq.addEventListener('change', h);
    return () => mq.removeEventListener('change', h);
  }, []);

  useEffectA(() => {
    document.documentElement.setAttribute('data-theme', theme === 'light' ? 'light' : 'dark');
    document.documentElement.setAttribute('data-skin', theme);
    document.body.style.backgroundColor = '';
    try { localStorage.setItem(THEME_KEY, theme); } catch (e) {}
  }, [theme]);

  useEffectA(() => {
    const h = (e) => { if (e.key === 'Escape') { setSideOpen(false); setAiOpen(false); setNewTaskOpen(false); } };
    window.addEventListener('keydown', h);
    return () => window.removeEventListener('keydown', h);
  }, []);

  const nav = (r) => {
    if (location.hash) { try { history.replaceState(null, '', location.pathname + location.search); } catch (e) {} }
    setSideOpen(false);
    setAiOpen(false);
    // a card always opens as its profile (view mode); edit mode only when asked for ({ edit: true })
    const wantEdit = r.view === 'task' && r.edit && permsOf(role).scope;
    editSnap.current = wantEdit ? snapTask(r.taskId) : null;
    setEditDirty(false); setEditOn(!!wantEdit);
    setRoute(r);
    const c = document.querySelector('.content');
    if (c) c.scrollTop = 0;
  };
  window.UTMS_NAV = nav;

  const toastT = useRefA([]);
  const showToast = (msg, opts) => {
    window.utmsAuditUI && window.utmsAuditUI(msg);
    toastT.current.forEach(clearTimeout);
    const k = Date.now(), dur = opts && opts.undo ? 5200 : 3600;
    setToast({ msg, undo: opts && opts.undo, tone: opts && opts.tone, k, out: false, dur });
    toastT.current = [setTimeout(() => setToast(t => t && t.k === k ? { ...t, out: true } : t), dur - 320), setTimeout(() => setToast(t => t && t.k === k ? null : t), dur)];
  };
  window.utmsToast = showToast;
  const undoToast = () => { const u = toast && toast.undo; toastT.current.forEach(clearTimeout); setToast(t => t ? { ...t, undo: null, out: true } : t); setTimeout(() => setToast(null), 320); u && u(); };
  const handleCreate = (task) => {
    const acc = window.shOnCreate ? shOnCreate(task) : null;
    if (acc && acc !== window.shMe()) { showToast(`შექმნილია დრაფტი ${task.uid} — ანგარიში: ${(userById(acc) || {}).name || acc}`); nav({ view: 'drafts' }); return; }
    showToast(`შექმნილია დრაფტი ${task.uid} — იხ. „პროექტები“`);
    nav({ view: 'drafts' });
  };

  let body;
  const curView = route.view || 'dashboard';
  if (window.UTMS_DATASET === 'error' && DS_DATA_VIEWS.includes(curView)) body = <UtLoadFail key={curView} view={curView}/>;
  else if (route.view === 'task' && !(window.UTMS_TASKS || []).some(x => x.uid === route.taskId)) body = <UtTaskMissing id={route.taskId} onNav={nav}/>;
  else if (route.view === 'tasks') body = <TasksView key="tasks" route={route} onNav={nav} role={role} onToast={showToast}/>;
  else if (route.view === 'aitickets') body = <TasksView key="aitickets" route={{ ...route, ai: true }} onNav={nav} role={role} onToast={showToast}/>;
  else if (route.view === 'drafts') body = <DraftsView onNav={nav} onToast={showToast}/>;
  else if (route.view === 'draftbox') body = <DraftBoxView key={route.k || 'db'} onNav={nav} onToast={showToast}/>;
  else if (route.view === 'task') body = <TaskDetailView taskId={route.taskId} onNav={nav} onToast={(m) => { markDirty(); showToast(m); }} role={role} editOn={editOn} editDirty={editDirty} onDirty={markDirty}
    onEditStart={startEdit} onEditSave={saveEdit} onEditDiscard={discardEdit}/>;
  else if (route.view === 'calendar') body = <CalendarView onNav={nav}/>;
  else if (route.view === 'search') body = <SearchResultsView q={route.q} onNav={nav}/>;
  else if (route.view === 'notifs') body = <NotificationsView onNav={nav} onToast={showToast}/>;
  else if (route.view === 'archive') body = <ArchiveView onNav={nav} onToast={showToast}/>;
  else if (route.view === 'analytics') body = !(window.UTMS_TASKS || []).length
    ? <div><div className="page-head"><div><h1>ანალიტიკა</h1><p className="sub">შემოდგომის სემესტრი 2025/2026</p></div></div>
        <UtStateBox icon="chart" title="ანალიტიკისთვის მონაცემი ჯერ არ არის" text="გრაფიკები, KPI ტრენდი და ბიუჯეტის Heatmap გამოჩნდება, როგორც კი სისტემაში პირველი ამოცანა დამტკიცდება.">
          <button className="tb-btn primary" onClick={() => setNewTaskOpen(true)}><Icon n="plus" size={13}/> ახალი ამოცანა</button>
          <button className="tb-btn outline" onClick={() => nav({ view: 'archive' })}>წინა სემესტრების არქივი</button>
        </UtStateBox></div>
    : <AnalyticsView onNav={nav}/>;
  else if (route.view === 'ai') body = <MessengerPage key={'msp' + (route.k || 0)} onNav={nav} onToast={showToast} role={role} onRole={changeRole} voice={!!route.voice}/>;
  else if (route.view === 'settings') body = <SettingsView key={(route.sec || 'spaces') + ':' + (route.tab || '') + ':' + (route.focus || '')} sec={route.sec} tab={route.tab} focus={route.focus} onToast={showToast} role={role}/>;
  else body = <DashboardView key={role} onNav={nav} role={role}/>;

  return (
    <div className={'app-root' + (sideWide ? ' side-wide' : '')}>
      <a className="skip" href="#main">გადასვლა მთავარ შიგთავსზე</a>
      <Sidebar route={route} onNav={nav} wide={sideWide} onToggleWide={toggleSideWide} open={sideOpen} onClose={() => setSideOpen(false)} hidden={narrow && !sideOpen} onToast={showToast} role={role} onRole={changeRole}/>
      <div className={'side-scrim' + (sideOpen ? ' show' : '')} onClick={() => setSideOpen(false)} aria-hidden="true"/>
      <div className="app-main">
        <Topbar route={route} onNav={nav} theme={theme} onTheme={(t) => setTheme(typeof t === 'string' ? t : (theme === 'light' ? 'dark' : 'light'))}
          onOpenAI={() => setAiOpen(true)} onNewTask={() => setNewTaskOpen(true)}
          onMenu={() => setSideOpen(true)} onToast={showToast}
          role={role} onRole={changeRole}/>
        <main className="content" id="main" tabIndex={-1}>{window.ShActAsBar && <ShActAsBar/>}{body}</main>
      </div>
      <MessengerPanel open={aiOpen} onClose={() => setAiOpen(false)} onExpand={() => nav({ view: 'ai', k: Date.now() })} onNav={nav}/>
      <CreateTaskModal open={newTaskOpen} onClose={() => setNewTaskOpen(false)} onCreate={handleCreate} role={role}/>
      {obOn && <Onboarding onDone={() => setObOn(false)} onToast={showToast}/>}
      <div aria-live="polite" role="status">
        {toast && <div key={toast.k} className={'toast' + (toast.out ? ' out' : '') + (toast.undo ? ' has-undo' : '') + (toast.tone === 'err' ? ' err' : '')} style={{ '--toast-dur': toast.dur + 'ms' }}><span className="dot"/><span className="toast-msg">{toast.msg}</span>{toast.undo && <button type="button" className="toast-undo" onClick={undoToast}><Icon n="revert" size={12}/> დაბრუნება</button>}</div>}
      </div>
      {!aiOpen && route.view !== 'ai' && (
        <MessengerTrigger onClick={() => setAiOpen(true)}/>
      )}
    </div>
  );
}

const root = ReactDOM.createRoot(document.getElementById('root'));
root.render(<App />);
