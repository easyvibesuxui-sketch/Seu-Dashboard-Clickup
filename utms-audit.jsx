// UTMS — System Audit Log (Administrator): all activity, filter, pin/save, export, delete → trash, restore, purge, revert
const { useState: useStateL, useEffect: useEffectL, useMemo: useMemoL } = React;

const AL_CATS = {
  task:  { ka: 'ამოცანა',        icon: 'list',    c: 'sky' },
  cr:    { ka: 'Change Request', icon: 'revert',  c: 'amber' },
  user:  { ka: 'მომხმარებელი',   icon: 'user',    c: 'violet' },
  role:  { ka: 'როლი & წვდომა',  icon: 'check',   c: 'indigo' },
  space: { ka: 'სივრცე',         icon: 'folder',  c: 'green' },
  auth:  { ka: 'ავთენტიფიკაცია', icon: 'logout',  c: 'gray' },
  ai:    { ka: 'AI Gateway',     icon: 'sparkle', c: 'violet' },
  sys:   { ka: 'სისტემა',        icon: 'cog',     c: 'gray' },
  audit: { ka: 'ჟურნალი',        icon: 'clock',   c: 'rose' },
  ui:    { ka: 'UI ქმედება',     icon: 'dash',    c: 'sky' },
};
const AL_SEV = { info: { ka: 'ინფო', c: 'gray' }, warn: { ka: 'გაფრთხილება', c: 'amber' }, crit: { ka: 'კრიტიკული', c: 'rose' } };
const AL_SYS = { id: 'sys', name: 'სისტემა', initials: 'SYS', color: '#64748B', role: 'System' };

const AL_TPL = [
  ['task', 'info', 'სტატუსი შეიცვალა', 'UTMS-1042', { status: 'In Progress' }, { status: 'Pending Review' }, true],
  ['task', 'warn', 'ვადა გადაიწია', 'UTMS-1038', { due: '2026-10-01' }, { due: '2026-10-15' }, true],
  ['task', 'crit', 'ამოცანა წაიშალა (soft delete)', 'UTMS-1017', { is_deleted: false }, { is_deleted: true }, true],
  ['task', 'info', 'კომენტარი დაემატა', 'UTMS-1042', null, { comment: '„ბიუჯეტი დავაზუსტე“' }, false],
  ['task', 'info', 'KPI მნიშვნელობა განახლდა', 'UTMS-1029', { kpi: '62%' }, { kpi: '74%' }, true],
  ['cr', 'warn', 'Change Request შეიქმნა', 'CR-218', null, { field: 'due', reason: 'ლაბორატორიის დაგვიანება' }, false],
  ['cr', 'info', 'Change Request დამტკიცდა', 'CR-214', { state: 'Pending' }, { state: 'Approved' }, true],
  ['role', 'crit', 'მომხმარებლის როლი შეიცვალა', 'n.matiashvili', { role: 'Owner' }, { role: 'Curator' }, true],
  ['role', 'crit', 'RBAC მატრიცა განახლდა', 'rbac.Curator', { Update: '—' }, { Update: 'via CR' }, true],
  ['user', 'info', 'მომხმარებელი მოწვეულია', 't.bakradze', null, { status: 'pending', role: 'Author' }, false],
  ['user', 'warn', 'ანგარიში გაითიშა', 's.lomidze', { active: true }, { active: false }, true],
  ['space', 'warn', 'სივრცის ხილვადობა შეიცვალა', 'CS', { isolation: true }, { isolation: false }, true],
  ['space', 'info', 'სივრცის კურატორი შეიცვალა', 'RES', { curator: 'u6' }, { curator: 'u4' }, true],
  ['auth', 'info', 'წარმატებული შესვლა (SSO)', 'session', null, null, false],
  ['auth', 'warn', 'შესვლის 3 წარუმატებელი მცდელობა', '10.24.7.19', null, { attempts: 3 }, false],
  ['auth', 'info', 'სესია დასრულდა (idle timeout)', 'session', null, null, false],
  ['ai', 'info', 'Prompt-to-Task გენერაცია', 'UTMS-1051', null, { tokens: 1840, pii_removed: 2 }, false],
  ['ai', 'warn', 'AI Gateway timeout → Fallback', 'gateway', null, { latency_ms: 10240 }, false],
  ['sys', 'info', 'Incremental backup დასრულდა', 'backup-0926', null, { size: '2.4 GB' }, false],
  ['sys', 'info', 'SCIM სინქრონიზაცია', 'idp', null, { updated: 4, created: 1 }, false],
];
const AL_IPS = ['10.24.8.41', '10.24.9.117', '10.24.4.6', '10.24.3.88', '10.24.12.5'];
const AL_DEV = ['Chrome · macOS', 'Safari · iPhone', 'Edge · Windows', 'Firefox · Ubuntu'];
const alHash = (s) => { let h = 2166136261; for (const ch of s) { h ^= ch.charCodeAt(0); h = Math.imul(h, 16777619); } return ('00000000' + (h >>> 0).toString(16)).slice(-8); };

const AL = window.UTMS_AUDIT = window.UTMS_AUDIT || (() => {
  const store = { items: [], seq: 184200 };
  const users = (window.UTMS_USERS || []);
  let t = Date.now() - 4 * 60000;
  for (let i = 0; i < 64; i++) {
    const tp = AL_TPL[(i * 7 + 3) % AL_TPL.length];
    const sysEv = tp[0] === 'sys' || (tp[0] === 'ai' && tp[1] === 'warn');
    const actor = sysEv ? 'sys' : (users[(i * 5) % Math.max(1, users.length)] || {}).id || 'u1';
    store.items.push({ id: 'EV-' + (store.seq - i), ts: t, cat: tp[0], sev: tp[1], action: tp[2], obj: tp[3], before: tp[4], after: tp[5], rev: tp[6],
      actor, ip: sysEv ? '127.0.0.1' : AL_IPS[i % AL_IPS.length], dev: sysEv ? 'server' : AL_DEV[i % AL_DEV.length], pinned: i === 7 || i === 19, deleted: false });
    t -= (7 + ((i * 37) % 90)) * 60000;
  }
  store.seq += 1;
  store.items.forEach((e, i, a) => { e.hash = alHash(e.id + (a[i + 1] ? a[i + 1].id : '0')); });
  store.emit = () => window.dispatchEvent(new CustomEvent('utms-audit'));
  store.add = (e) => {
    const prev = store.items[0];
    const n = { id: 'EV-' + (store.seq++), ts: Date.now(), actor: 'u1', ip: AL_IPS[0], dev: AL_DEV[0], sev: 'info', rev: false, before: null, after: null, pinned: false, deleted: false, fresh: true, ...e };
    n.hash = alHash(n.id + (prev ? prev.id : '0'));
    store.items.unshift(n); store.emit(); return n;
  };
  return store;
})();

// every toast in the app = a user action → log it (panel's own actions log themselves)
window.utmsAuditUI = (msg) => {
  if (window.__alSilent || !msg) return;
  const cat = /სივრც/.test(msg) ? 'space' : /როლ/.test(msg) ? 'role' : /მოწვევ|მომხმარებ/.test(msg) ? 'user' : /სესია|პაროლ/.test(msg) ? 'auth' : /დრაფტ|ამოცან|UTMS-/.test(msg) ? 'task' : /პარამეტრ/.test(msg) ? 'sys' : 'ui';
  AL.add({ cat, action: msg, obj: (msg.match(/[A-Z]{2,}[-.][A-Z0-9-]+|UTMS-\d+/) || ['—'])[0] });
};

const alPad = (n) => String(n).padStart(2, '0');
const alFmt = (ts) => { const d = new Date(ts); return `${alPad(d.getDate())}.${alPad(d.getMonth() + 1)}.${d.getFullYear()}`; };
const alTime = (ts) => { const d = new Date(ts); return `${alPad(d.getHours())}:${alPad(d.getMinutes())}:${alPad(d.getSeconds())}`; };
const alRel = (ts) => { const m = Math.round((Date.now() - ts) / 60000); if (m < 1) return 'ახლახან'; if (m < 60) return m + ' წთ წინ'; const h = Math.round(m / 60); if (h < 24) return h + ' სთ წინ'; return Math.round(h / 24) + ' დღის წინ'; };
const alActor = (id) => id === 'sys' ? AL_SYS : ((window.UTMS_USERS || []).find(u => u.id === id) || AL_SYS);
const alDownload = (name, text, type) => { const b = new Blob([text], { type }); const a = document.createElement('a'); a.href = URL.createObjectURL(b); a.download = name; document.body.appendChild(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 1500); };
const alRow = (e) => ({ id: e.id, timestamp: new Date(e.ts).toISOString(), severity: e.sev, category: e.cat, actor: alActor(e.actor).name, action: e.action, object: e.obj, ip: e.ip, before: e.before, after: e.after, hash: e.hash });
const alExport = (rows, fmt) => {
  const stamp = new Date().toISOString().slice(0, 10);
  if (fmt === 'json') return alDownload(`utms-audit-${stamp}.json`, JSON.stringify(rows.map(alRow), null, 2), 'application/json');
  const cols = ['id', 'timestamp', 'severity', 'category', 'actor', 'action', 'object', 'ip', 'before', 'after', 'hash'];
  const q = (v) => '"' + String(v == null ? '' : typeof v === 'object' ? JSON.stringify(v) : v).replace(/"/g, '""') + '"';
  alDownload(`utms-audit-${stamp}.csv`, '\uFEFF' + [cols.join(','), ...rows.map(alRow).map(r => cols.map(c => q(r[c])).join(','))].join('\n'), 'text/csv;charset=utf-8');
};

const AlSwitch = ({ on, onChange, disabled, label }) => (
  <button type="button" className="sw" role="switch" aria-checked={!!on} disabled={disabled} aria-label={label} onClick={() => !disabled && onChange(!on)}/>
);
const AlSetRow = ({ title, desc, children }) => (
  <div className="set-row"><div className="tx"><div className="t">{title}</div>{desc && <div className="d">{desc}</div>}</div><div className="rc">{children}</div></div>
);

const AlDiff = ({ before, after }) => {
  const keys = [...new Set([...Object.keys(before || {}), ...Object.keys(after || {})])];
  if (!keys.length) return <div className="al-nodiff">მონაცემის ცვლილება არ ფიქსირდება — მხოლოდ მოვლენა.</div>;
  const v = (x) => x === undefined || x === null ? '—' : String(x);
  return (
    <div className="al-diff">
      <div className="al-diff-h"><span>ველი</span><span>მანამდე</span><span>შემდეგ</span></div>
      {keys.map(k => (
        <div key={k} className="al-diff-r">
          <span className="mono">{k}</span>
          <span className="b">{v((before || {})[k])}</span>
          <span className="a">{v((after || {})[k])}</span>
        </div>
      ))}
    </div>
  );
};

const AlConfirm = ({ cfg, onClose }) => {
  const [reason, setReason] = useStateL('');
  useEffectL(() => { setReason(''); }, [cfg]);
  const open = !!cfg;
  const ok = !cfg || !cfg.needReason || reason.trim().length >= 5;
  return ReactDOM.createPortal(
    <div className={'modal-overlay' + (open ? ' show' : '')} {...(open ? {} : { inert: '', 'aria-hidden': 'true' })} onClick={e => { if (e.target.classList.contains('modal-overlay')) onClose(); }}>
      {cfg && (
        <div className="modal al-modal" role="dialog" aria-modal="true" aria-label={cfg.title}>
          <div className="modal-h">
            <div className="ti">
              <span className={'al-mico ' + (cfg.danger ? 'd' : '')}><Icon n={cfg.icon || 'trash'} size={17}/></span>
              <div><h2>{cfg.title}</h2><div className="sub">{cfg.sub}</div></div>
            </div>
            <button className="x" onClick={onClose} aria-label="დახურვა"><Icon n="x" size={17}/></button>
          </div>
          <div className="modal-b al-modal-b">
            <p>{cfg.body}</p>
            {cfg.needReason && (
              <label className="inv-f">
                <span className="k">მიზეზი (სავალდებულო — აისახება ჟურნალში)</span>
                <input value={reason} autoFocus onChange={e => setReason(e.target.value)} placeholder="მაგ. ტესტური ჩანაწერები, GDPR მოთხოვნა #42"/>
              </label>
            )}
          </div>
          <div className="modal-f">
            <button className="tb-btn outline" onClick={onClose}>გაუქმება</button>
            <button className={'tb-btn ' + (cfg.danger ? 'al-danger' : 'primary')} style={{ marginLeft: 'auto' }} disabled={!ok} onClick={() => { cfg.onOk(reason.trim()); onClose(); }}>
              <Icon n={cfg.icon || 'trash'} size={14}/> {cfg.okLabel}
            </button>
          </div>
        </div>
      )}
    </div>, document.body);
};

const AuditLogPanel = ({ onToast }) => {
  const [, setV] = useStateL(0);
  const [tab, setTab] = useStateL('log');
  const [q, setQ] = useStateL('');
  const [cat, setCat] = useStateL('all');
  const [sev, setSev] = useStateL('all');
  const [actor, setActor] = useStateL('all');
  const [range, setRange] = useStateL('30');
  const [sel, setSel] = useStateL(() => new Set());
  const [open, setOpen] = useStateL(null);
  const [limit, setLimit] = useStateL(25);
  const [live, setLive] = useStateL(true);
  const [cfm, setCfm] = useStateL(null);
  const [pol, setPol] = useStateL({ retention: '5', trash: '30', siem: true, archive: true, schedule: 'weekly', immut: true });

  useEffectL(() => { const h = () => setV(v => v + 1); window.addEventListener('utms-audit', h); return () => window.removeEventListener('utms-audit', h); }, []);
  useEffectL(() => {
    if (!live) return;
    const users = window.UTMS_USERS || [];
    const t = setInterval(() => {
      const tp = AL_TPL[Math.floor(Math.random() * AL_TPL.length)];
      const u = users[Math.floor(Math.random() * users.length)];
      AL.add({ cat: tp[0], sev: tp[1], action: tp[2], obj: tp[3], before: tp[4], after: tp[5], rev: tp[6], actor: tp[0] === 'sys' ? 'sys' : (u ? u.id : 'u1'), ip: AL_IPS[Math.floor(Math.random() * AL_IPS.length)] });
    }, 9000);
    return () => clearInterval(t);
  }, [live]);
  useEffectL(() => { setSel(new Set()); setOpen(null); setLimit(25); }, [tab, q, cat, sev, actor, range]);
  useEffectL(() => { const t = setTimeout(() => { let ch = false; AL.items.forEach(e => { if (e.fresh) { e.fresh = false; ch = true; } }); if (ch) setV(v => v + 1); }, 2400); return () => clearTimeout(t); });

  const toast = (m) => { window.__alSilent = true; onToast && onToast(m); window.__alSilent = false; };
  const meta = (action, sevL, extra) => AL.add({ cat: 'audit', sev: sevL || 'warn', action, obj: 'audit_log', ...extra });

  const all = AL.items;
  const base = tab === 'trash' ? all.filter(e => e.deleted) : tab === 'saved' ? all.filter(e => e.pinned && !e.deleted) : all.filter(e => !e.deleted);
  const ql = q.trim().toLowerCase();
  const rows = base.filter(e => (cat === 'all' || e.cat === cat) && (sev === 'all' || e.sev === sev) && (actor === 'all' || e.actor === actor)
    && (range === 'all' || Date.now() - e.ts <= (+range) * 86400000)
    && (!ql || [e.id, e.action, e.obj, e.ip, alActor(e.actor).name].join(' ').toLowerCase().includes(ql)));
  const shown = rows.slice(0, limit);
  const selRows = rows.filter(e => sel.has(e.id));
  const allSel = shown.length > 0 && shown.every(e => sel.has(e.id));
  const flipSel = (id) => setSel(s => { const n = new Set(s); n.has(id) ? n.delete(id) : n.add(id); return n; });
  const day = all.filter(e => !e.deleted && Date.now() - e.ts < 86400000).length;
  const crit = all.filter(e => !e.deleted && e.sev === 'crit' && Date.now() - e.ts < 7 * 86400000).length;

  const pin = (list, v) => { list.forEach(e => { e.pinned = v; }); meta(v ? `${list.length} ჩანაწერი დაცულად შენახდა (legal hold)` : `${list.length} ჩანაწერს მოეხსნა დაცვა`, 'info'); setSel(new Set()); toast(v ? `შენახულია — ${list.length} ჩანაწერი დაცულია ავტო-წაშლისგან` : 'დაცვა მოიხსნა'); };
  const trash = (list) => {
    const ok = list.filter(e => !e.pinned), skip = list.length - ok.length;
    if (!ok.length) { toast('დაცული (შენახული) ჩანაწერის წაშლა შეუძლებელია — ჯერ მოხსენი დაცვა'); return; }
    setCfm({ title: `${ok.length} ჩანაწერის წაშლა`, sub: 'გადავა „წაშლილებში“ — ' + pol.trash + ' დღე აღდგენადია', icon: 'trash', danger: true, okLabel: 'წაშლილებში გადატანა',
      body: `ჩანაწერები დაიმალება მთავარი ჟურნალიდან, მაგრამ ${pol.trash} დღის განმავლობაში შეგიძლია აღადგინო.${skip ? ` ${skip} დაცული ჩანაწერი გამოტოვებულია.` : ''} თავად წაშლის ფაქტი ფიქსირდება ჟურნალში.`,
      onOk: () => { const now = Date.now(); ok.forEach(e => { e.deleted = true; e.deletedAt = now; }); meta(`${ok.length} ჩანაწერი გადავიდა წაშლილებში`, 'warn', { after: { ids: ok.slice(0, 4).map(e => e.id).join(', ') + (ok.length > 4 ? '…' : '') } }); setSel(new Set()); setOpen(null); toast(`${ok.length} ჩანაწერი გადავიდა „წაშლილებში“`); } });
  };
  const restore = (list) => { list.forEach(e => { e.deleted = false; delete e.deletedAt; }); meta(`${list.length} ჩანაწერი აღდგა`, 'info'); setSel(new Set()); toast(`აღდგა ${list.length} ჩანაწერი`); };
  const purge = (list) => setCfm({ title: 'სამუდამო წაშლა', sub: `${list.length} ჩანაწერი · შეუქცევადი ოპერაცია`, icon: 'ban', danger: true, okLabel: 'სამუდამოდ წაშლა', needReason: true,
    body: 'ჩანაწერები ფიზიკურად წაიშლება და აღდგენა შეუძლებელი იქნება. ჰეშ-ჯაჭვში დარჩება ნიშნული „tombstone“ და შენი მიზეზი.',
    onOk: (reason) => { const ids = new Set(list.map(e => e.id)); AL.items = AL.items.filter(e => !ids.has(e.id)); meta(`${list.length} ჩანაწერი სამუდამოდ წაიშალა`, 'crit', { after: { reason } }); setSel(new Set()); toast('ჩანაწერები სამუდამოდ წაიშალა'); } });
  const revert = (e) => setCfm({ title: 'ცვლილების დაბრუნება', sub: e.id + ' · ' + e.obj, icon: 'revert', okLabel: 'დაბრუნება',
    body: `ობიექტი „${e.obj}“ დაუბრუნდება მდგომარეობას ამ მოვლენამდე. ეს შექმნის ახალ ჩანაწერს — ორიგინალი უცვლელი რჩება.`,
    onOk: () => { e.reverted = true; AL.add({ cat: e.cat, sev: 'warn', action: 'ცვლილება დაბრუნდა: ' + e.action, obj: e.obj, before: e.after, after: e.before, ref: e.id }); toast(`დაბრუნდა — ${e.obj} (${e.id})`); } });
  const doExport = (list, fmt) => { alExport(list, fmt); meta(`ექსპორტი: ${list.length} ჩანაწერი (${fmt.toUpperCase()})`, 'info'); toast(`ექსპორტი — ${list.length} ჩანაწერი, ${fmt.toUpperCase()}`); };
  const emptyTrash = () => { const list = all.filter(e => e.deleted); if (list.length) purge(list); };

  const tabs = [
    ['log', 'clock', 'ჟურნალი', all.filter(e => !e.deleted).length],
    ['saved', 'flag', 'შენახული', all.filter(e => e.pinned && !e.deleted).length],
    ['trash', 'trash', 'წაშლილი', all.filter(e => e.deleted).length],
    ['policy', 'cog', 'პოლიტიკა', null],
  ];
  const users = window.UTMS_USERS || [];

  return (
    <>
      <div className="al-top">
        <div className="tabs" role="tablist" aria-label="ჟურნალის ხედები">
          {tabs.map(([k, ic, lb, n]) => (
            <button key={k} role="tab" className="tab" aria-selected={tab === k} onClick={() => setTab(k)}><Icon n={ic} size={14}/>{lb}{n != null && <span className="n">{n}</span>}</button>
          ))}
        </div>
        <button className={'al-live' + (live ? ' on' : '')} aria-pressed={live} onClick={() => setLive(!live)} title="ახალი მოვლენების რეალურ დროში ჩვენება">
          <i/>{live ? 'Live — რეალურ დროში' : 'Live შეჩერებულია'}
        </button>
      </div>

      {tab === 'policy' ? (
        <>
          <div className="card">
            <SecHead title="შენახვის პოლიტიკა" sub="Audit Log · §3.1"/>
            <div className="card-b">
              <AlSetRow title="ჩანაწერების შენახვის ვადა" desc="კანონმდებლობით მინიმუმ 5 წელი; ვადის გასვლისას — ავტომატური არქივი.">
                <USelect className="sel" value={pol.retention} onChange={e => setPol({ ...pol, retention: e.target.value })}>
                  <option value="5">5 წელი</option><option value="7">7 წელი</option><option value="10">10 წელი</option><option value="inf">უვადოდ</option>
                </USelect>
              </AlSetRow>
              <AlSetRow title="„წაშლილების“ ავტო-გასუფთავება" desc="ამ ვადის შემდეგ ჩანაწერი სამუდამოდ იშლება.">
                <USelect className="sel" value={pol.trash} onChange={e => setPol({ ...pol, trash: e.target.value })}>
                  <option value="7">7 დღე</option><option value="30">30 დღე</option><option value="90">90 დღე</option>
                </USelect>
              </AlSetRow>
              <AlSetRow title="12 თვეზე ძველის არქივირება" desc="ცივ საცავში გადატანა — ძიება ხელმისაწვდომი რჩება."><AlSwitch on={pol.archive} onChange={v => setPol({ ...pol, archive: v })} label="არქივირება"/></AlSetRow>
              <AlSetRow title="უცვლელობა (hash chain)" desc="ყოველი ჩანაწერი წინას ჰეშს ინახავს — ცვლილება მაშინვე ვლინდება."><AlSwitch on={pol.immut} disabled onChange={() => {}} label="Hash chain"/></AlSetRow>
            </div>
          </div>
          <div className="card">
            <SecHead title="ექსპორტი & ინტეგრაცია"/>
            <div className="card-b">
              <AlSetRow title="SIEM სტრიმინგი (syslog / CEF)" desc="ყველა მოვლენა რეალურ დროში იგზავნება უსაფრთხოების სისტემაში."><AlSwitch on={pol.siem} onChange={v => setPol({ ...pol, siem: v })} label="SIEM"/></AlSetRow>
              <AlSetRow title="ავტომატური სარეზერვო ექსპორტი" desc="CSV + JSON ფაილი ადმინისტრატორის ელ-ფოსტაზე და საცავში.">
                <USelect className="sel" value={pol.schedule} onChange={e => setPol({ ...pol, schedule: e.target.value })}>
                  <option value="off">გამორთული</option><option value="daily">ყოველდღე</option><option value="weekly">ყოველკვირა</option><option value="monthly">ყოველთვე</option>
                </USelect>
              </AlSetRow>
              <div className="al-pol-f">
                <span>სრული ჟურნალი — {all.length} ჩანაწერი</span>
                <div style={{ display: 'flex', gap: 8 }}>
                  <button className="tb-btn outline" onClick={() => doExport(all, 'csv')}><Icon n="download" size={13}/> CSV</button>
                  <button className="tb-btn outline" onClick={() => doExport(all, 'json')}><Icon n="download" size={13}/> JSON</button>
                  <button className="tb-btn primary" onClick={() => { meta('ჟურნალის პოლიტიკა განახლდა', 'warn', { after: { retention: pol.retention, trash_days: pol.trash, siem: pol.siem, schedule: pol.schedule } }); toast('პოლიტიკა შენახულია'); }}><Icon n="check" size={13}/> შენახვა</button>
                </div>
              </div>
            </div>
          </div>
        </>
      ) : (
        <div className="card al-card">
          {tab === 'log' && (
            <div className="al-stats">
              <div><b>{all.filter(e => !e.deleted).length}</b><span>ჩანაწერი ჟურნალში</span></div>
              <div><b>{day}</b><span>ბოლო 24 საათში</span></div>
              <div className={crit ? 'crit' : ''}><b>{crit}</b><span>კრიტიკული · 7 დღე</span></div>
              <div className="ok"><b><Icon n="checkc" size={17}/> მთლიანია</b><span>ჰეშ-ჯაჭვი · {AL.items[0] ? AL.items[0].hash : '—'}</span></div>
            </div>
          )}
          {tab === 'trash' && (
            <div className="al-note">
              <Icon n="info" size={15}/>
              <span>წაშლილი ჩანაწერები აღდგენადია <b>{pol.trash} დღის</b> განმავლობაში, შემდეგ ავტომატურად იშლება. თითოეული წაშლა და აღდგენა ცალკე ფიქსირდება ჟურნალში.</span>
              {base.length > 0 && <button className="tb-btn outline sm al-danger-o" onClick={emptyTrash}><Icon n="ban" size={12}/> ყველას სამუდამოდ წაშლა</button>}
            </div>
          )}
          {tab === 'saved' && (
            <div className="al-note"><Icon n="flag" size={15}/><span>შენახული ჩანაწერები დაცულია (legal hold) — მათი წაშლა და ავტო-გასუფთავება შეუძლებელია, სანამ დაცვას არ მოხსნი.</span></div>
          )}

          <div className="al-tools">
            <div className="search-inp">
              <span className="si"><Icon n="search" size={14}/></span>
              <input type="search" value={q} onChange={e => setQ(e.target.value)} placeholder="ძებნა: ID, ქმედება, ობიექტი, IP…" aria-label="ჟურნალში ძებნა"/>
            </div>
            <USelect className="sel" value={cat} onChange={e => setCat(e.target.value)} aria-label="კატეგორია">
              <option value="all">ყველა კატეგორია</option>
              {Object.entries(AL_CATS).map(([k, c]) => <option key={k} value={k}>{c.ka}</option>)}
            </USelect>
            <USelect className="sel" value={sev} onChange={e => setSev(e.target.value)} aria-label="დონე">
              <option value="all">ყველა დონე</option>
              {Object.entries(AL_SEV).map(([k, s]) => <option key={k} value={k}>{s.ka}</option>)}
            </USelect>
            <USelect className="sel" value={actor} onChange={e => setActor(e.target.value)} aria-label="ავტორი">
              <option value="all">ყველა მომხმარებელი</option>
              <option value="sys">სისტემა</option>
              {users.map(u => <option key={u.id} value={u.id}>{u.name}</option>)}
            </USelect>
            <USelect className="sel" value={range} onChange={e => setRange(e.target.value)} aria-label="პერიოდი">
              <option value="1">ბოლო 24 სთ</option><option value="7">7 დღე</option><option value="30">30 დღე</option><option value="all">ყველა</option>
            </USelect>
            <div className="al-exp">
              <button className="tb-btn outline" onClick={() => doExport(rows, 'csv')} disabled={!rows.length} title="გაფილტრულის ექსპორტი"><Icon n="download" size={13}/> CSV</button>
              <button className="tb-btn outline" onClick={() => doExport(rows, 'json')} disabled={!rows.length}><Icon n="download" size={13}/> JSON</button>
            </div>
          </div>

          {sel.size > 0 && (
            <div className="al-bulk" role="toolbar" aria-label="მონიშნულზე ქმედებები">
              <b>{sel.size} მონიშნული</b>
              {tab === 'trash' ? (
                <>
                  <button className="tb-btn outline sm" onClick={() => restore(selRows)}><Icon n="revert" size={12}/> აღდგენა</button>
                  <button className="tb-btn outline sm al-danger-o" onClick={() => purge(selRows)}><Icon n="ban" size={12}/> სამუდამოდ წაშლა</button>
                </>
              ) : (
                <>
                  <button className="tb-btn outline sm" onClick={() => pin(selRows, !selRows.every(e => e.pinned))}><Icon n="flag" size={12}/> {selRows.every(e => e.pinned) ? 'დაცვის მოხსნა' : 'შენახვა'}</button>
                  <button className="tb-btn outline sm" onClick={() => doExport(selRows, 'csv')}><Icon n="download" size={12}/> CSV</button>
                  <button className="tb-btn outline sm" onClick={() => doExport(selRows, 'json')}><Icon n="download" size={12}/> JSON</button>
                  <button className="tb-btn outline sm al-danger-o" onClick={() => trash(selRows)}><Icon n="trash" size={12}/> წაშლა</button>
                </>
              )}
              <button className="tb-btn icon" style={{ marginLeft: 'auto' }} aria-label="მონიშვნის მოხსნა" onClick={() => setSel(new Set())}><Icon n="x" size={14}/></button>
            </div>
          )}

          <div className="al-scroll">
            <table className="al-table">
              <colgroup><col className="c-cb"/><col className="c-t"/><col className="c-s"/><col className="c-a"/><col/><col className="c-c"/><col className="c-ch"/></colgroup>
              <thead>
                <tr>
                  <th className="cb"><input type="checkbox" checked={allSel} aria-label="ყველას მონიშვნა" onChange={() => setSel(allSel ? new Set() : new Set(shown.map(e => e.id)))}/></th>
                  <th>დრო</th><th>დონე</th><th>ავტორი</th><th>ქმედება</th><th className="c-cat">კატეგორია</th><th/>
                </tr>
              </thead>
              <tbody>
                {shown.map(e => {
                  const a = alActor(e.actor), c = AL_CATS[e.cat] || AL_CATS.ui, s = AL_SEV[e.sev], isO = open === e.id;
                  return (
                    <React.Fragment key={e.id}>
                      <tr className={'al-r' + (isO ? ' open' : '') + (e.fresh ? ' fresh' : '') + (sel.has(e.id) ? ' sel' : '') + (' s-' + e.sev)} onClick={() => setOpen(isO ? null : e.id)}>
                        <td className="cb" onClick={ev => ev.stopPropagation()}><input type="checkbox" checked={sel.has(e.id)} onChange={() => flipSel(e.id)} aria-label={'მონიშვნა ' + e.id}/></td>
                        <td className="t"><div className="mono">{alTime(e.ts)}</div><div className="sm">{alFmt(e.ts)} · {alRel(e.ts)}</div></td>
                        <td><span className={'pill ' + s.c}><span className="pdot"/>{s.ka}</span></td>
                        <td><div className="al-who"><span className="av" style={{ background: a.color }}>{a.initials}</span><span className="nm">{a.name}</span></div></td>
                        <td className="act">
                          <div className="ac">{e.action}{e.pinned && <span className="al-pin" title="შენახული / დაცული"><Icon n="flag" size={11}/></span>}{e.reverted && <span className="pill gray">დაბრუნებული</span>}</div>
                          <div className="mono sm">{e.id} · {e.obj}{tab === 'trash' && e.deletedAt ? ' · წაიშალა ' + alRel(e.deletedAt) : ''}</div>
                        </td>
                        <td className="c-cat"><span className="al-cat"><Icon n={c.icon} size={13}/>{c.ka}</span></td>
                        <td className="ch"><span className={'al-chev' + (isO ? ' on' : '')}><Icon n="chevDown" size={14}/></span></td>
                      </tr>
                      {isO && (
                        <tr className="al-det"><td colSpan={7}>
                          <div className="al-det-in">
                            <dl className="al-meta">
                              <div><dt>Event ID</dt><dd className="mono">{e.id}</dd></div>
                              <div><dt>ISO 8601</dt><dd className="mono">{new Date(e.ts).toISOString()}</dd></div>
                              <div><dt>ავტორი</dt><dd>{a.name} <span className="mono">· {a.role}</span></dd></div>
                              <div><dt>IP · მოწყობილობა</dt><dd className="mono">{e.ip} · {e.dev}</dd></div>
                              <div><dt>ჰეში</dt><dd className="mono">{e.hash}</dd></div>
                              {e.ref && <div><dt>ეხება</dt><dd className="mono">{e.ref}</dd></div>}
                            </dl>
                            <AlDiff before={e.before} after={e.after}/>
                          </div>
                          <div className="al-det-f">
                            {tab === 'trash' ? (
                              <>
                                <button className="tb-btn outline sm" onClick={() => restore([e])}><Icon n="revert" size={12}/> აღდგენა</button>
                                <button className="tb-btn outline sm al-danger-o" onClick={() => purge([e])}><Icon n="ban" size={12}/> სამუდამოდ წაშლა</button>
                              </>
                            ) : (
                              <>
                                {e.rev && !e.reverted && <button className="tb-btn primary sm" onClick={() => revert(e)}><Icon n="revert" size={12}/> ცვლილების დაბრუნება</button>}
                                <button className="tb-btn outline sm" onClick={() => pin([e], !e.pinned)}><Icon n="flag" size={12}/> {e.pinned ? 'დაცვის მოხსნა' : 'შენახვა'}</button>
                                <button className="tb-btn outline sm" onClick={() => { try { navigator.clipboard.writeText(JSON.stringify(alRow(e), null, 2)); } catch (x) {} toast('JSON დაკოპირდა — ' + e.id); }}><Icon n="copy" size={12}/> JSON</button>
                                <button className="tb-btn outline sm al-danger-o" style={{ marginLeft: 'auto' }} onClick={() => trash([e])} disabled={e.pinned} title={e.pinned ? 'დაცული ჩანაწერი' : undefined}><Icon n="trash" size={12}/> წაშლა</button>
                              </>
                            )}
                          </div>
                        </td></tr>
                      )}
                    </React.Fragment>
                  );
                })}
                {!shown.length && <tr><td colSpan={7} className="al-empty">{tab === 'trash' ? 'წაშლილი ჩანაწერი არ არის' : tab === 'saved' ? 'შენახული ჩანაწერი არ არის — გახსენი მოვლენა და დააჭირე „შენახვა“' : 'ფილტრს შესაბამისი ჩანაწერი არ მოიძებნა'}</td></tr>}
              </tbody>
            </table>
          </div>
          <div className="al-foot">
            <span>ნაჩვენებია {shown.length} / {rows.length}</span>
            {rows.length > limit && <button className="tb-btn outline sm" onClick={() => setLimit(limit + 25)}>მეტის ჩატვირთვა</button>}
          </div>
        </div>
      )}
      <AlConfirm cfg={cfm} onClose={() => setCfm(null)}/>
    </>
  );
};

Object.assign(window, { AuditLogPanel });
