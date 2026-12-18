// UTMS — shared UI primitives & app chrome (Icon, Avatar, Pills, Sidebar, Topbar)

const { useState, useRef, useEffect } = React;

// Escape ვოკი ყველა popover/menu-ისთვის (M15)
const useEsc = (on, fn) => {
  useEffect(() => {
    if (!on) return;
    const h = (e) => { if (e.key === 'Escape') { e.stopPropagation(); fn(); } };
    window.addEventListener('keydown', h);
    return () => window.removeEventListener('keydown', h);
  }, [on, fn]);
};

// ============ ICONS (inline SVG, 24-grid, 1.8 stroke) ============
// Icons: Lucide (https://lucide.dev) — ISC License, Copyright (c) Lucide Icons and Contributors. See LICENSES/lucide-ISC.txt
const ICON_PATHS = {
  dash:    <><rect width="7" height="9" x="3" y="3" rx="1"/><rect width="7" height="5" x="14" y="3" rx="1"/><rect width="7" height="9" x="14" y="12" rx="1"/><rect width="7" height="5" x="3" y="16" rx="1"/></>,
  check:   <><path d="M20 6 9 17l-5-5"/></>,
  play:    <><path d="M9 9.003a1 1 0 0 1 1.517-.859l4.997 2.997a1 1 0 0 1 0 1.718l-4.997 2.997A1 1 0 0 1 9 14.996z"/><circle cx="12" cy="12" r="10"/></>,
  checkc:  <><circle cx="12" cy="12" r="10"/><path d="m16 9-5.5 5.5L8 12"/></>,
  list:    <><path d="M3 5h.01"/><path d="M3 12h.01"/><path d="M3 19h.01"/><path d="M8 5h13"/><path d="M8 12h13"/><path d="M8 19h13"/></>,
  menu:    <><path d="M4 5h16"/><path d="M4 12h16"/><path d="M4 19h16"/></>,
  kanban:  <><rect width="18" height="18" x="3" y="3" rx="2"/><path d="M8 7v7"/><path d="M12 7v4"/><path d="M16 7v9"/></>,
  gantt:   <><path d="M10 6h8"/><path d="M12 16h6"/><path d="M3 3v16a2 2 0 0 0 2 2h16"/><path d="M8 11h7"/></>,
  cal:     <><path d="M8 2v3"/><path d="M16 2v3"/><rect x="3" y="3" width="18" height="18" rx="2"/><path d="M3 9h18"/></>,
  chart:   <><path d="M3 3v16a2 2 0 0 0 2 2h16"/><path d="M18 17V9"/><path d="M13 17V5"/><path d="M8 17v-3"/></>,
  folder:  <><path d="M20 20a2 2 0 0 0 2-2V8a2 2 0 0 0-2-2h-7.9a2 2 0 0 1-1.69-.9L9.6 3.9A2 2 0 0 0 7.93 3H4a2 2 0 0 0-2 2v13a2 2 0 0 0 2 2Z"/></>,
  cog:     <><path d="M9.671 4.136a2.34 2.34 0 0 1 4.659 0 2.34 2.34 0 0 0 3.319 1.915 2.34 2.34 0 0 1 2.33 4.033 2.34 2.34 0 0 0 0 3.831 2.34 2.34 0 0 1-2.33 4.033 2.34 2.34 0 0 0-3.319 1.915 2.34 2.34 0 0 1-4.659 0 2.34 2.34 0 0 0-3.32-1.915 2.34 2.34 0 0 1-2.33-4.033 2.34 2.34 0 0 0 0-3.831A2.34 2.34 0 0 1 6.35 6.051a2.34 2.34 0 0 0 3.319-1.915"/><circle cx="12" cy="12" r="3"/></>,
  sparkle: <><path d="M11.017 2.814a1 1 0 0 1 1.966 0l1.051 5.558a2 2 0 0 0 1.594 1.594l5.558 1.051a1 1 0 0 1 0 1.966l-5.558 1.051a2 2 0 0 0-1.594 1.594l-1.051 5.558a1 1 0 0 1-1.966 0l-1.051-5.558a2 2 0 0 0-1.594-1.594l-5.558-1.051a1 1 0 0 1 0-1.966l5.558-1.051a2 2 0 0 0 1.594-1.594z"/><path d="M20 2v4"/><path d="M22 4h-4"/><circle cx="4" cy="20" r="2"/></>,
  plus:    <><path d="M5 12h14"/><path d="M12 5v14"/></>,
  search:  <><path d="m21 21-4.34-4.34"/><circle cx="11" cy="11" r="8"/></>,
  hash:    <><line x1="4" x2="20" y1="9" y2="9"/><line x1="4" x2="20" y1="15" y2="15"/><line x1="10" x2="8" y1="3" y2="21"/><line x1="16" x2="14" y1="3" y2="21"/></>,
  bell:    <><path d="M10.268 21a2 2 0 0 0 3.464 0"/><path d="M3.262 15.326A1 1 0 0 0 4 17h16a1 1 0 0 0 .74-1.673C19.41 13.956 18 12.499 18 8A6 6 0 0 0 6 8c0 4.499-1.411 5.956-2.738 7.326"/></>,
  filter:  <><path d="M10 20a1 1 0 0 0 .553.895l2 1A1 1 0 0 0 14 21v-7a2 2 0 0 1 .517-1.341L21.74 4.67A1 1 0 0 0 21 3H3a1 1 0 0 0-.742 1.67l7.225 7.989A2 2 0 0 1 10 14z"/></>,
  bot:     <><path d="M12 8V4H8"/><rect width="16" height="12" x="4" y="8" rx="2"/><path d="M2 14h2"/><path d="M20 14h2"/><path d="M15 13v2"/><path d="M9 13v2"/></>,
  sort:    <><path d="m21 16-4 4-4-4"/><path d="M17 20V4"/><path d="m3 8 4-4 4 4"/><path d="M7 4v16"/></>,
  user:    <><path d="M19 21v-2a4 4 0 0 0-4-4H9a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/></>,
  logout:  <><path d="m16 17 5-5-5-5"/><path d="M21 12H9"/><path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/></>,
  users:   <><path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><path d="M16 3.128a4 4 0 0 1 0 7.744"/><path d="M22 21v-2a4 4 0 0 0-3-3.87"/><circle cx="9" cy="7" r="4"/></>,
  msg:     <><path d="M22 17a2 2 0 0 1-2 2H6.828a2 2 0 0 0-1.414.586l-2.202 2.202A.71.71 0 0 1 2 21.286V5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2z"/></>,
  dots:    <><circle cx="12" cy="12" r="1"/><circle cx="19" cy="12" r="1"/><circle cx="5" cy="12" r="1"/></>,
  arrow:   <><path d="M5 12h14"/><path d="m12 5 7 7-7 7"/></>,
  back:    <><path d="m12 19-7-7 7-7"/><path d="M19 12H5"/></>,
  revert:  <><path d="M9 14 4 9l5-5"/><path d="M4 9h10.5a5.5 5.5 0 0 1 5.5 5.5 5.5 5.5 0 0 1-5.5 5.5H11"/></>,
  money:   <><rect width="20" height="12" x="2" y="6" rx="2"/><circle cx="12" cy="12" r="2"/><path d="M6 12h.01M18 12h.01"/></>,
  clock:   <><circle cx="12" cy="12" r="10"/><path d="M12 6v6l4 2"/></>,
  flag:    <><path d="M4 22V4a1 1 0 0 1 .4-.8A6 6 0 0 1 8 2c3 0 5 2 7.333 2q2 0 3.067-.8A1 1 0 0 1 20 4v10a1 1 0 0 1-.4.8A6 6 0 0 1 16 16c-3 0-5-2-8-2a6 6 0 0 0-4 1.528"/></>,
  download: <><path d="M12 15V3"/><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><path d="m7 10 5 5 5-5"/></>,
  x:       <><path d="M18 6 6 18"/><path d="m6 6 12 12"/></>,
  trash:   <><path d="M10 11v6"/><path d="M14 11v6"/><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6"/><path d="M3 6h18"/><path d="M8 6V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/></>,
  copy:    <><rect width="14" height="14" x="8" y="8" rx="2" ry="2"/><path d="M4 16c-1.1 0-2-.9-2-2V4c0-1.1.9-2 2-2h10c1.1 0 2 .9 2 2"/></>,
  chev:    <><path d="m9 18 6-6-6-6"/></>,
  chevDown: <><path d="m6 9 6 6 6-6"/></>,
  chevUp:  <><path d="m18 15-6-6-6 6"/></>,
  send:    <><path d="M10.03 15.76a3 3 0 0 0-1.8-1.8l-5.71-2.08a1 1 0 0 1 .1-1.8l17-7a1 1 0 0 1 1.3 1.3l-7 17a1 1 0 0 1-1.86-.04z"/><path d="M20.7 3.3 9.34 14.66"/></>,
  draft:   <><path d="M14.364 13.634a2 2 0 0 0-.506.854l-.837 2.87a.5.5 0 0 0 .62.62l2.87-.837a2 2 0 0 0 .854-.506l4.013-4.009a1 1 0 0 0-3.004-3.004z"/><path d="M14.487 7.858A1 1 0 0 1 14 7V2"/><path d="M20 19.645V20a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h8a2.4 2.4 0 0 1 1.704.706l2.516 2.516"/><path d="M8 18h1"/></>,
  box:     <><path d="M11 21.73a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73z"/><path d="M12 22V12"/><polyline points="3.29 7 12 12 20.71 7"/><path d="m7.5 4.27 9 5.15"/></>,
  pencil:  <><path d="M21.174 6.812a1 1 0 0 0-3.986-3.987L3.842 16.174a2 2 0 0 0-.5.83l-1.321 4.352a.5.5 0 0 0 .623.622l4.353-1.32a2 2 0 0 0 .83-.497z"/><path d="m15 5 4 4"/></>,
  link:    <><path d="m11 6 1.5-1.5a5 5 0 0 1 8.415 3.51A5 5 0 0 1 19.5 11.5L18 13"/><path d="m13 18-1.5 1.5a5 5 0 0 1-8.415-3.51A5 5 0 0 1 4.5 12.5L6 11"/><path d="m9 15 6-6"/></>,
  ban:     <><circle cx="12" cy="12" r="10"/><path d="M4.929 4.929 19.07 19.071"/></>,
  sun:     <><circle cx="12" cy="12" r="4"/><path d="M12 2v2"/><path d="M12 20v2"/><path d="m4.93 4.93 1.41 1.41"/><path d="m17.66 17.66 1.41 1.41"/><path d="M2 12h2"/><path d="M20 12h2"/><path d="m6.34 17.66-1.41 1.41"/><path d="m19.07 4.93-1.41 1.41"/></>,
  moon:    <><path d="M20.985 12.486a9 9 0 1 1-9.473-9.472c.405-.022.617.46.402.803a6 6 0 0 0 8.268 8.268c.344-.215.825-.004.803.401"/></>,
  half:    <><rect width="18" height="18" x="3" y="3" rx="2"/><path d="M12 3v18"/></>,
  full:    <><rect x="2" y="5" width="20" height="14" rx="2"/></>,
  info:    <><circle cx="12" cy="12" r="10"/><path d="M12 16v-4"/><path d="M12 8h.01"/></>,
  'st-alert':  <><path d="m21.73 18-8-14a2 2 0 0 0-3.48 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.73-3"/><path d="M12 9v4"/><path d="M12 17h.01"/></>,
  'st-refresh': <><path d="M21 12a9 9 0 1 1-9-9c2.52 0 4.93 1 6.74 2.74L21 8"/><path d="M21 3v5h-5"/></>,
  'st-offline': <><path d="M12 20h.01"/><path d="M8.5 16.429a5 5 0 0 1 7 0"/><path d="M5 12.859a10 10 0 0 1 5.17-2.69"/><path d="M19 12.859a10 10 0 0 0-2.007-1.523"/><path d="M2 8.82a15 15 0 0 1 4.177-2.643"/><path d="M22 8.82a15 15 0 0 0-11.288-3.764"/><path d="m2 2 20 20"/></>,
  'st-server': <><rect width="20" height="8" x="2" y="2" rx="2" ry="2"/><rect width="20" height="8" x="2" y="14" rx="2" ry="2"/><line x1="6" x2="6.01" y1="6" y2="6"/><line x1="6" x2="6.01" y1="18" y2="18"/></>,
  'st-lock':   <><rect width="18" height="11" x="3" y="11" rx="2" ry="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/></>,
  'st-inbox':  <><polyline points="22 12 16 12 14 15 10 15 8 12 2 12"/><path d="M5.45 5.11 2 12v6a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2v-6l-3.45-6.89A2 2 0 0 0 16.76 4H7.24a2 2 0 0 0-1.79 1.11"/></>,
  'st-search0': <><path d="m13.5 8.5-5 5"/><path d="m8.5 8.5 5 5"/><circle cx="11" cy="11" r="8"/><path d="m21 21-4.3-4.3"/></>,
  'st-db':     <><ellipse cx="12" cy="5" rx="9" ry="3"/><path d="M3 5v14a9 3 0 0 0 18 0V5"/><path d="M3 12a9 3 0 0 0 18 0"/></>,
};
const Icon = ({ n, size = 16 }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor"
    strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" focusable="false">
    {ICON_PATHS[n] || null}
  </svg>
);

// ============ AVATARS ============
const Avatar = ({ user, size }) => {
  const u = typeof user === 'string' ? userById(user) : user;
  if (!u) return null;
  const cls = 'avatar' + (size === 'lg' ? ' lg' : size === 'xl' ? ' xl' : '') + (u.group ? ' grp' : '');
  return <span className={cls} style={{ background: u.color }} data-tip={u.name} aria-hidden="true">{u.initials}</span>;
};
// ერთიანი hover-tooltip ავატარებისთვის: [data-tip] ან .avatar[title] — სრული სახელი და გვარი
(() => {
  if (window.__utmsTip) return; window.__utmsTip = true;
  let tip, cur;
  const hide = () => { cur = null; if (tip) tip.classList.remove('on'); };
  const show = (el) => {
    if (el.hasAttribute('title')) { el.setAttribute('data-tip', el.getAttribute('title')); el.removeAttribute('title'); }
    const txt = el.getAttribute('data-tip'); if (!txt) return;
    if (!tip) { tip = document.createElement('div'); tip.className = 'utms-tip'; tip.setAttribute('role', 'tooltip'); document.body.appendChild(tip); }
    cur = el; tip.textContent = txt; tip.classList.add('on');
    const r = el.getBoundingClientRect(), w = tip.offsetWidth, h = tip.offsetHeight;
    let x = r.left + r.width / 2 - w / 2; x = Math.max(8, Math.min(x, innerWidth - w - 8));
    let y = r.top - h - 8; if (y < 8) y = r.bottom + 8;
    tip.style.left = x + 'px'; tip.style.top = y + 'px';
  };
  document.addEventListener('mouseover', (e) => {
    const el = e.target.closest && e.target.closest('[data-tip], .avatar[title]');
    if (el === cur) return; if (!el || el.matches('.tb-btn.icon, .sz button, .nt-tog')) return hide(); show(el);
  });
  document.addEventListener('scroll', hide, true);
  document.addEventListener('mousedown', hide);
})();
const AvatarStack = ({ ids, max = 4, label }) => {
  const uniq = [...new Set(ids.filter(Boolean))];
  const list = uniq.slice(0, max);
  const extra = uniq.length - max;
  const names = uniq.map(id => (userById(id) || {}).name).filter(Boolean).join(', ');
  return (
    <span className="stack-avatars">
      {list.map(id => <Avatar key={id} user={id} />)}
      {extra > 0 && <span className="avatar" style={{ background: '#7A8399' }} data-tip={uniq.slice(max).map(id => (userById(id) || {}).name).filter(Boolean).join(', ')} aria-hidden="true">+{extra}</span>}
      <span className="sr-only">{(label ? label + ': ' : '') + names}</span>
    </span>
  );
};

// ============ PILLS ============
const StatusPill = ({ status }) => {
  const m = UTMS_STATUS[status];
  if (!m) return null;
  return <span className={`pill ${m.pill}`}><span className="st-dot" style={{ '--sc': m.dot }}/>{m.label}</span>;
};
const SpacePill = ({ id }) => {
  const s = spaceById(id);
  if (!s) return null;
  return <span className="pill gray"><span className="pdot" style={{ background: s.color }}/>{s.id}</span>;
};
const Tag = ({ children }) => <span className="tag">#{children}</span>;

// ============ SEARCH (topbar, keyboard reachable, ⌘K) ============
const TopSearch = ({ onNav }) => {
  const [q, setQ] = useState('');
  const [open, setOpen] = useState(false);
  const ref = useRef(null);
  const focusSoon = () => setTimeout(() => ref.current && ref.current.focus(), 0);
  useEffect(() => {
    const h = (e) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') { e.preventDefault(); setOpen(true); focusSoon(); }
      if (e.key === 'Escape') { setOpen(false); }
    };
    window.addEventListener('keydown', h);
    return () => window.removeEventListener('keydown', h);
  }, []);
  const term = q.trim().toLowerCase();
  const hits = term
    ? activeTasks().filter(t => t.title.toLowerCase().includes(term) || t.uid.toLowerCase().includes(term)
        || (t.tags || []).some(g => g.toLowerCase().includes(term))).slice(0, 7)
    : [];
  const recent = activeTasks().slice(0, 5);
  const nav = (r) => { setQ(''); setOpen(false); if (ref.current) ref.current.blur(); onNav(r); };
  const go = (t) => nav({ view: 'task', taskId: t.uid });
  // Jira-style: typed query splits into categories; empty field shows recents only
  const spaceHits = term ? UTMS_SPACES.filter(s => s.name.toLowerCase().includes(term) || s.id.toLowerCase().includes(term)) : [];
  const userHits = term ? UTMS_USERS.filter(u => u.name.toLowerCase().includes(term) || roleKa(u.role).toLowerCase().includes(term)).slice(0, 4) : [];
  const tagHits = term ? Array.from(new Set(activeTasks().flatMap(t => t.tags || []))).filter(g => g.toLowerCase().includes(term)).slice(0, 4) : [];
  const groups = term ? [
    { key: 'tasks', label: 'ამოცანები', items: hits.map(t => ({
        id: t.uid, dot: (spaceById(t.space) || {}).color, main: t.title, meta: t.uid, on: () => go(t) })) },
    { key: 'spaces', label: 'სამუშაო სივრცეები', items: spaceHits.map(s => ({
        id: s.id, dot: s.color, main: s.name, meta: s.id, on: () => nav({ view: 'tasks', space: s.id }) })) },
    { key: 'people', label: 'ადამიანები', items: userHits.map(u => ({
        id: u.id, av: u, main: u.name, meta: roleKa(u.role), on: () => nav({ view: 'tasks', owner: u.id }) })) },
    { key: 'tags', label: 'თეგები', items: tagHits.map(g => ({
        id: g, hash: true, main: g, meta: activeTasks().filter(t => (t.tags || []).includes(g)).length + ' ამოცანა', on: () => nav({ view: 'tasks', tag: g }) })) },
  ].filter(g => g.items.length) : [
    { key: 'recent', label: 'ბოლოს ნანახი', items: recent.map(t => ({
        id: t.uid, dot: (spaceById(t.space) || {}).color, main: t.title, meta: t.uid, on: () => go(t) })) },
  ];
  const total = groups.reduce((n, g) => n + g.items.length, 0);
  const goAll = () => nav({ view: 'search', q: q.trim() });
  return (
    <div className={'tb-search-wrap' + (open ? ' on' : '')}>
      <div className="tb-search" onMouseDown={() => focusSoon()}>
        <Icon n="search" size={15}/>
        <input ref={ref} value={q} type="text" className="ph" aria-label="ძიება ამოცანებში"
          placeholder="ძიება ამოცანებში…" role="combobox" aria-expanded={open} aria-controls="tb-search-res"
          onFocus={() => setOpen(true)}
          onChange={e => { setQ(e.target.value); setOpen(true); }}
          onKeyDown={e => { if (e.key === 'Enter' && term) { e.preventDefault(); goAll(); } }}/>
        <span className="kbd" aria-hidden="true">⌘K</span>
        {open && (
          <button className="tb-search-x" aria-label="ძიების დახურვა"
            onMouseDown={e => { e.preventDefault(); e.stopPropagation(); setQ(''); setOpen(false); if (ref.current) ref.current.blur(); }}>
            <Icon n="x" size={15}/>
          </button>
        )}
      </div>
      {open && (
        <>
          <div className="scrim-inv" onMouseDown={() => setOpen(false)} aria-hidden="true"/>
          <div className="top-res-flyout" id="tb-search-res" role="listbox" aria-label={term ? 'ძიების შედეგები' : 'ბოლოს ნანახი'}>
            {groups.map(g => (
              <div className="res-grp" key={g.key} role="group" aria-label={g.label}>
                <div className="res-grp-h">{g.label}<span>{g.items.length}</span></div>
                {g.items.map(it => (
                  <button key={g.key + it.id} className="side-res-i" role="option" aria-selected="false" onClick={it.on}>
                    {it.av
                      ? <span className="res-av" style={{ background: it.av.color }} aria-hidden="true">{it.av.initials}</span>
                      : it.hash
                        ? <span className="res-hash" aria-hidden="true">#</span>
                        : <span className="sp-dot" style={{ background: it.dot, width: 9, height: 9, borderRadius: 3, flex: 'none' }}/>}
                    <span className="tx"><b>{it.main}</b><span className="mono">{it.meta}</span></span>
                  </button>
                ))}
              </div>
            ))}
            {term && !total && <div className="an-none">ვერაფერი მოიძებნა „{q}“-ზე.</div>}
            {term && (
              <button className="res-all" onClick={goAll}>
                <Icon n="search" size={14}/><span>ყველა შედეგი „{q.trim()}“-ზე</span><em>Enter</em>
              </button>
            )}
          </div>
        </>
      )}
    </div>
  );
};

// ============ ORG SWITCHER ============
const UTMS_ORGS = [
  { id: 'seu',  short: 'SEU', name: 'SEU — მთავარი კამპუსი', meta: 'UTMS · უნივერსიტეტი', color: 'var(--accent)' },
  { id: 'seub', short: 'SEU', name: 'SEU Business School', meta: 'ბიზნესის სკოლა · ფილიალი', color: '#0E8F62' },
  { id: 'seur', short: 'SRI', name: 'SEU კვლევითი ინსტიტუტი', meta: 'სამეცნიერო ერთეული', color: '#7C4DD1' },
];

const OrgSwitcher = ({ onClose, onToast, wide, onToggleWide }) => {
  const [org, setOrg] = useState(UTMS_ORGS[0].id);
  const [open, setOpen] = useState(false);
  useEsc(open, () => setOpen(false));
  const cur = UTMS_ORGS.find(o => o.id === org) || UTMS_ORGS[0];
  const pick = (o) => {
    setOrg(o.id); setOpen(false);
    if (o.id !== org && onToast) onToast(`გადართულია: ${o.name}`);
  };
  return (
    <div className="brand">
      <button className="brand-btn" aria-haspopup="menu" aria-expanded={open} onClick={() => setOpen(!open)}
        aria-label={'უნივერსიტეტის გადართვა — ამჟამად: ' + cur.name} title={cur.name + ' · დააჭირეთ გადართვისთვის'}>
        <span className="glyph" aria-hidden="true" style={{ background: cur.color }}>
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" width="19" height="19"><path d="M5 13l7-6 7 6"/><path d="M5 18l7-6 7 6"/></svg>
          <span className="glyph-badge" aria-hidden="true">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3.4" strokeLinecap="round" strokeLinejoin="round" width="9" height="9"><path d="M6 9l6 6 6-6"/></svg>
          </span>
        </span>
        <span className="brand-lb">
          <span className="rl">{cur.short}</span>
        </span>
      </button>
      <button className="side-toggle" onClick={onToggleWide} aria-expanded={!!wide}
        title={wide ? 'მენიუს ჩაკეცვა' : 'მენიუს გაშლა'} aria-label={wide ? 'მენიუს ჩაკეცვა' : 'მენიუს გაშლა'}>
        <span className={'chev' + (wide ? ' back' : '')} aria-hidden="true">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" width="16" height="16"><path d="M6 7l5 5-5 5"/><path d="M13 7l5 5-5 5"/></svg>
        </span>
      </button>
      <button className="side-x" onClick={onClose} aria-label="მენიუს დახურვა"><Icon n="x" size={16}/></button>
      {open && (
        <>
          <div className="org-scrim" onClick={() => setOpen(false)} aria-hidden="true"/>
          <div className="org-pop" role="menu" aria-label="უნივერსიტეტები">
            <div className="org-h">ორგანიზაციები</div>
            {UTMS_ORGS.map(o => (
              <button key={o.id} className={'org-i' + (o.id === org ? ' on' : '')} role="menuitem" onClick={() => pick(o)}>
                <span className="org-av" style={{ background: o.color }}>{o.short[0]}</span>
                <span className="org-tx"><b>{o.name}</b><span>{o.meta}</span></span>
                {o.id === org && <Icon n="check" size={15}/>}
              </button>
            ))}
            <div className="org-f"><Icon n="cog" size={13}/>ორგანიზაციის მართვა — პარამეტრებში</div>
          </div>
        </>
      )}
    </div>
  );
};

// ============ EDIT DOCK — ერთიანი მცურავი პანელი ყველა რედაქტირების რეჟიმისთვის (გაუქმება · შენახვა) ============
const EditDock = ({ dirty, onSave, onDiscard }) => ReactDOM.createPortal(
  <div className="ed-dock" role="toolbar" aria-label="რედაქტირების ქმედებები">
    <span className={'ed-dock-st' + (dirty ? ' dirty' : '')}><span className="d" aria-hidden="true"/>{dirty ? 'შეუნახავი ცვლილებები' : 'ცვლილება არ არის'}</span>
    <span className="ed-actions">
      <button className="tb-btn outline ed-btn" onClick={onDiscard} title="ცვლილებების გაუქმება">
        <Icon n="x" size={14}/><span className="lb">გაუქმება</span>
      </button>
      <button className="tb-btn primary ed-btn" onClick={onSave} title={dirty ? 'ცვლილებების შენახვა' : 'ცვლილება არ არის'}>
        <Icon n="check" size={14}/><span className="lb">შენახვა</span>
      </button>
    </span>
  </div>, document.body);

// ============ EDIT ACTIONS (role-gated: რედაქტირება / შენახვა · გაუქმება) ============
const EditActions = ({ on, dirty, onStart, onSave, onDiscard, role }) => {
  const p = permsOf(role);
  if (!p.scope) return (
    <span className="ro-pill" title={p.note}><Icon n="ban" size={13}/><span className="lb">მხოლოდ ნახვა</span></span>
  );
  if (!on) return (
    <button className="tb-btn outline ed-btn" onClick={onStart} title={'რედაქტირების რეჟიმი — ' + p.label}>
      <Icon n="pencil" size={14}/><span className="lb">რედაქტირება</span>
    </button>
  );
  return (
    <>
      <span className="ed-on-pill"><Icon n="pencil" size={13}/><span className="lb">რედაქტირების რეჟიმი</span></span>
      <EditDock dirty={dirty} onSave={onSave} onDiscard={onDiscard}/>
    </>
  );
};

// ============ SIDEBAR ============
const RoleSwitch = ({ role, onRole, top, onNav, theme, onTheme }) => {
  const [open, setOpen] = useState(false);
  useEsc(open, () => setOpen(false));
  const p = permsOf(role);
  return (
    <div className={top ? 'tb-role' : 'side-foot'}>
      <button className="side-role" aria-haspopup="menu" aria-expanded={open} onClick={() => setOpen(!open)} title={'თამარ ქორელი — ' + p.label}>
        <span className="av" aria-hidden="true">თქ</span>
        {!top && <span className="lb">{p.label}</span>}
      </button>
      {open && (
        <>
          <div className="org-scrim" onClick={() => setOpen(false)} aria-hidden="true"/>
          <div className={'role-pop' + (top ? ' down' : '')} role="menu" aria-label="პროფილი და როლი">
            <div className="rp-user">
              <span className="av" aria-hidden="true">თქ</span>
              <span className="rp-ut"><b>თამარ ქორელი</b><span>t.koreli@utms.gov.ge</span></span>
            </div>
            <div className="rp-links">
              <button className="rp-link" role="menuitem" onClick={() => { setOpen(false); onNav && onNav({ view: 'settings', sec: 'me' }); }}><Icon n="user" size={13}/>ჩემი პროფილი და პირადი პარამეტრები</button>
              <button className="rp-link" role="menuitem" onClick={() => { setOpen(false); onNav && onNav({ view: 'settings', sec: 'access' }); }}><Icon n="users" size={13}/>წვდომა და ასისტენტი</button>
              {onTheme && <div className="rp-theme" role="radiogroup" aria-label="თემა">
                <span className="rp-theme-l"><Icon n={theme === 'light' ? 'sun' : 'moon'} size={13}/>თემა</span>
                <div className="rp-theme-row">{(window.UTMS_THEMES || []).map(t => (
                  <button key={t.id} role="radio" aria-checked={theme === t.id} className={'rp-th' + (theme === t.id ? ' on' : '')} onClick={() => onTheme(t.id)}>
                    <i className={'sw ' + t.id} aria-hidden="true"/><span>{t.label}</span>
                  </button>))}</div>
              </div>}
              {window.DatasetSwitch && <DatasetSwitch/>}
              <button className="rp-link out" role="menuitem" onClick={() => setOpen(false)}><Icon n="logout" size={13}/>გასვლა</button>
            </div>
            <div className="org-h">როლი — წვდომის დონე</div>
            {UTMS_ROLE_ORDER.map(r => {
              const rp = permsOf(r);
              return (
                <button key={r} className={'role-i' + (r === role ? ' on' : '')} role="menuitem"
                  onClick={() => { setOpen(false); onRole(r); }}>
                  <span className={'rk' + (rp.scope ? ' can' : '')}><Icon n={rp.scope ? 'pencil' : 'ban'} size={13}/></span>
                  <span className="rt"><b>{rp.label}</b><span>{rp.note}</span></span>
                  {r === role && <span className="ck"><Icon n="check" size={14}/></span>}
                </button>
              );
            })}
            <div className="org-f"><Icon n="cog" size={13}/>როლების მატრიცა — პარამეტრებში</div>
          </div>
        </>
      )}
    </div>
  );
};

const Sidebar = ({ route, onNav, open, onClose, hidden, onToast, role, onRole, wide, onToggleWide }) => {
  const [newSpace, setNewSpace] = useState(false);
  const [, bump] = useState(0);
  useEffect(() => {
    const onSpaces = () => bump(v => v + 1);
    window.addEventListener('utms-spaces', onSpaces);
    return () => window.removeEventListener('utms-spaces', onSpaces);
  }, []);
  const isTasksRoot = route.view === 'tasks' && !route.space;
  // softBadge = inventory count (neutral). Filled accent badge is reserved for "needs action".
  const item = (key, icon, label, badge, active, nc, softBadge, badgeWhat) => (
    <button key={key} className="rail-item" aria-current={active ? 'page' : undefined}
      title={label} aria-label={badge > 0 ? label + ', ' + badge + ' ' + (badgeWhat || '') : label}
      style={nc ? { '--nc': nc } : undefined}
      onClick={() => onNav({ view: key })}>
      <span className="ico"><Icon n={icon} size={22}/></span>
      <span className="lb">{label}</span>
      {badge != null && badge > 0 && <span className={'badge-dot' + (softBadge ? ' soft' : '')}>{badge}</span>}
    </button>
  );
  const spaceItem = (s) => {
    const active = route.view === 'tasks' && route.space === s.id;
    const count = activeTasks().filter(t => t.space === s.id && !t.parent && t.status !== 'draft').length;
    return (
      <button key={s.id} className="rail-item space" aria-current={active ? 'page' : undefined} title={s.name}
        style={{ '--nc': s.color }}
        onClick={() => onNav({ view: 'tasks', space: s.id })}>
        <span className="sp-ico" style={{ background: s.color }}>{s.id.slice(0, 2).toUpperCase()}</span>
        <span className="lb">{s.id}</span>
        {count > 0 && <span className="badge-dot soft">{count}</span>}
      </button>
    );
  };
  return (
    <aside className={'app-side' + (open ? ' open' : '') + (wide ? ' wide' : '')} aria-label="მთავარი ნავიგაცია" {...(hidden ? { inert: '', 'aria-hidden': 'true' } : {})}>
      <OrgSwitcher onClose={onClose} onToast={onToast} wide={wide} onToggleWide={onToggleWide}/>

      <nav className="nav" aria-label="განყოფილებები">
        {item('ai', 'sparkle', 'AI ასისტენტი', null, route.view === 'ai', 'var(--nav-ai)')}
        <div className="rail-div" aria-hidden="true"/>
        {item('dashboard', 'dash', 'დეშბორდი', null, route.view === 'dashboard', 'var(--nav-dash)')}
        {item('tasks', 'list', 'ამოცანები', activeTasks().filter(t => !t.parent && t.status !== 'draft').length, isTasksRoot, 'var(--nav-tasks)', true, 'აქტიური ამოცანა')}
        {item('drafts', 'folder', 'პროექტები', UTMS_TASKS.filter(isProjectDraft).length, route.view === 'drafts', 'var(--nav-drafts)', false, 'პროექტი ელოდება')}
        {item('draftbox', 'draft', 'დრაფტები', UTMS_TASKS.filter(isQuickDraft).length, route.view === 'draftbox', 'var(--nav-drafts)', false, 'დრაფტი ელოდება')}
        {item('aitickets', 'bot', 'AI თიქეთები', activeTasks().filter(t => !t.parent && t.aiSource).length, route.view === 'aitickets', 'var(--nav-ai)', true, 'AI თიქეთი')}
        {item('calendar', 'cal', 'კალენდარი', null, route.view === 'calendar', 'var(--nav-cal)')}
        {item('archive', 'box', 'არქივი', archivedRoots().length, route.view === 'archive', 'var(--nav-arch)', true, 'დაარქივებული')}

        <div className="rail-div" aria-hidden="true"/>
        {item('analytics', 'chart', 'ანალიტიკა', null, route.view === 'analytics', 'var(--nav-an)')}

        <div className="rail-div" aria-hidden="true"/>
        {UTMS_SPACES.map(spaceItem)}
        <button className="rail-item" onClick={() => setNewSpace(true)} title="ახალი სამუშაო სივრცე">
          <span className="ico"><Icon n="plus" size={20}/></span>
          <span className="lb">სივრცე</span>
        </button>

      </nav>

      <div className="side-foot">
        {item('settings', 'cog', 'პარამეტრები', null, route.view === 'settings', 'var(--nav-set)')}
      </div>

      <NewSpaceDrawer open={newSpace} onClose={() => setNewSpace(false)} taken={UTMS_SPACES.map(s => s.id)}
        onCreate={(s) => onToast && onToast('სივრცე შექმნილია — ' + s.id)}/>
    </aside>
  );
};

// ============ NOTIFICATIONS ============
const NOTIFS = [
  { id: 'n1', av: 'ლბ', color: '#B87309', b: 'ლევან ბერიძე', tx: 'დაამტკიცა Change Request — ADM-2025-0091', t: 'დღეს, 11:08', day: 'დღეს', kind: 'cr', taskId: 'ADM-2025-0091' },
  { id: 'n2', av: 'გჯ', color: '#0E8F62', b: 'გიორგი ჯანელიძე', tx: 'განაახლა KPI — FAC-2025-0184', t: 'დღეს, 14:22', day: 'დღეს', kind: 'update', taskId: 'FAC-2025-0184' },
  { id: 'n3', av: 'ნმ', color: '#0A7EA8', b: 'ნინო მათიაშვილი', tx: 'წარადგინა FAC-2025-0177 რევიზიისთვის', t: 'გუშინ, 17:40', day: 'გუშინ', kind: 'review', taskId: 'FAC-2025-0177' },
  { id: 'n4', av: 'სს', color: '#6A4FC7', b: 'სისტემა', tx: 'ვადა 3 დღეში — FAC-2025-0203 ლაბორატორიის აღჭურვილობა', t: 'გუშინ, 09:00', day: 'გუშინ', kind: 'deadline', taskId: 'FAC-2025-0203' },
  { id: 'n5', av: 'გჯ', color: '#0E8F62', b: 'გიორგი ჯანელიძე', tx: 'მოგიხსენიათ კომენტარში — RES-2025-0014', t: 'გუშინ, 08:15', day: 'გუშინ', kind: 'mention', taskId: 'RES-2025-0014' },
  { id: 'n6', av: 'ლბ', color: '#B87309', b: 'ლევან ბერიძე', tx: 'გამოგზავნა Change Request — FAC-2026-0031 ბიუჯეტის ცვლილება', t: '27.10, 16:02', day: 'ამ კვირაში', kind: 'cr', taskId: 'FAC-2026-0031' },
  { id: 'n7', av: 'ნმ', color: '#0A7EA8', b: 'ნინო მათიაშვილი', tx: 'დაამტკიცა FAC-2025-0142 სილაბუსების განახლება', t: '26.10, 12:30', day: 'ამ კვირაში', kind: 'approve', taskId: 'FAC-2025-0142' },
  { id: 'n8', av: 'სს', color: '#6A4FC7', b: 'სისტემა', tx: 'შეჩერდა RES-2026-0011 — ეთიკის კომისიის ნებართვა', t: '26.10, 10:00', day: 'ამ კვირაში', kind: 'deadline', taskId: 'RES-2026-0011' },
  { id: 'n9', av: 'გჯ', color: '#0E8F62', b: 'გიორგი ჯანელიძე', tx: 'დაგნიშნათ კურატორად — FAC-2026-0024 ზაფხულის სკოლა', t: '21.10, 15:44', day: 'ადრე', kind: 'update', taskId: 'FAC-2026-0024' },
  { id: 'n10', av: 'ლბ', color: '#B87309', b: 'ლევან ბერიძე', tx: 'დაამტკიცა ADM-2025-0058 ვებინარის ციკლი', t: '18.10, 11:20', day: 'ადრე', kind: 'approve', taskId: 'ADM-2025-0058' },
];
const NOTIF_KINDS = {
  approve:  { l: 'დამტკიცება', i: 'check' },
  cr:       { l: 'Change Request', i: 'list' },
  review:   { l: 'რევიზია', i: 'clock' },
  update:   { l: 'განახლება', i: 'chart' },
  mention:  { l: 'ხსენება', i: 'user' },
  deadline: { l: 'ვადა / სისტემა', i: 'bell' },
};

// წაკითხულის სტატუსი ბრაუზერში ნარჩუნდება (M22) — ზარი და გვერდი სინქრონულია
const NREAD_KEY = 'utms.notif.read.v1';
const readNotifRead = () => {
  try { const j = JSON.parse(localStorage.getItem(NREAD_KEY)); return Array.isArray(j) ? j : []; } catch (e) { return []; }
};
const saveNotifRead = (ids) => { try { localStorage.setItem(NREAD_KEY, JSON.stringify(ids)); } catch (e) {} window.dispatchEvent(new CustomEvent('utms:nread')); };
const useNotifRead = () => {
  const [ids, setIds] = useState(readNotifRead);
  useEffect(() => { const h = () => setIds(readNotifRead()); window.addEventListener('utms:nread', h); return () => window.removeEventListener('utms:nread', h); }, []);
  const mark = (add) => saveNotifRead(Array.from(new Set(readNotifRead().concat(add))));
  const unmark = (rm) => saveNotifRead(readNotifRead().filter(x => rm.indexOf(x) < 0));
  return [ids, mark, unmark];
};

// ============ TOPBAR ============
const ROUTE_TITLES = {
  dashboard: ['დეშბორდი', 'შემოდგომის სემესტრი 2025/2026'],
  tasks: ['ამოცანები', 'ოპერაციული ნაკადი'],
  drafts: ['პროექტები', 'დაგეგმილი ინიციატივები — დამტკიცებამდე'],
  draftbox: ['დრაფტები', 'AI-ით შექმნილი — გათიქეთებამდე'],
  aitickets: ['AI თიქეთები', 'ჯეიმს ბონდის მიერ შექმნილი'],
  calendar: ['კალენდარი', 'ვადები და ეტაპები'],
  archive: ['არქივი', 'ავტომატურად დაარქივებული ჩანაწერები'],
  analytics: ['ანალიტიკა', 'მორგებადი ხედები'],
  settings: ['პარამეტრები', 'სისტემის კონფიგურაცია'],
  task: ['ამოცანის ბარათი', ''],
  ai: ['AI ასისტენტი', 'სისტემის ყველა მოქმედება — საუბრით'],
  notifs: ['შეტყობინებები', 'ყველა მოვლენა ერთ სიაში'],
  search: ['ძიება', 'ყველა შედეგი'],
};

const Topbar = ({ route, onNav, onOpenAI, onNewTask, onMenu, theme, onTheme, onToast, role, onRole, editOn, editDirty, onEditStart, onEditSave, onEditDiscard }) => {
  const [bell, setBell] = useState(false);
  const [readIds, markRead] = useNotifRead();
  const [more, setMore] = useState(false);
  const NL = window.utmsNotifs ? utmsNotifs() : NOTIFS; // + shared-access events of the current user
  const unread = NL.filter(n => readIds.indexOf(n.id) < 0);
  const markAll = () => { markRead(NL.map(n => n.id)); onToast && onToast('ყველა შეტყობინება წაკითხულად მოინიშნა'); };
  useEsc(bell, () => setBell(false));
  useEsc(more, () => setMore(false));
  const t = route.view === 'task' ? UTMS_TASKS.find(x => x.uid === route.taskId) : null;
  const space = route.view === 'tasks' && route.space ? spaceById(route.space) : null;
  const meta = (route.view === 'settings' && route.sec === 'me')
    ? ['ჩემი პროფილი', 'პირადი პარამეტრები']
    : (route.view === 'settings' && route.sec === 'access') ? ['წვდომა და ასისტენტი', 'პირადი — ყველა მომხმარებლისთვის']
    : (ROUTE_TITLES[route.view] || ROUTE_TITLES.dashboard);
  const title = space ? space.name : (t ? t.uid : meta[0]);
  const sub = space ? 'სამუშაო სივრცე' : (t ? t.title : meta[1]);
  const parentCrumb = space
    ? { label: 'ამოცანები', go: () => onNav({ view: 'tasks' }) }
    : (t ? { label: spaceById(t.space).name, go: () => onNav({ view: 'tasks', space: t.space }) } : null);
  return (
    <header className="topbar">
      <button className="tb-burger" onClick={onMenu} aria-label="მენიუს გახსნა"><Icon n="menu" size={18}/></button>
      {parentCrumb && (
        <button className="tb-back" onClick={parentCrumb.go} aria-label={'უკან — ' + parentCrumb.label} title={'უკან — ' + parentCrumb.label}>
          <Icon n="back" size={18}/>
        </button>
      )}
      <nav className="tb-title tb-crumb" aria-label="მდებარეობა">
        <span className="crumb-root">SEU</span>
        <span className="crumb-sep" aria-hidden="true">/</span>
        {parentCrumb && <>
          <button className="crumb-lnk" onClick={parentCrumb.go}>{parentCrumb.label}</button>
          <span className="crumb-sep" aria-hidden="true">/</span>
        </>}
        <b>{title}</b>
        {sub && <span className="crumb-sub">{sub}</span>}
      </nav>
      <div className="tb-spacer"/>
      <div className="tb-tools">
        {window.DatasetBadge && <DatasetBadge/>}
        <TopSearch onNav={onNav}/>
        <div className="tb-notif">
          <button className="tb-btn icon" style={{ position: 'relative' }} aria-expanded={bell} aria-haspopup="true"
            onClick={() => setBell(!bell)}
            aria-label={`შეტყობინებები${unread.length ? ' — ' + unread.length + ' წაუკითხავი' : ' — ყველა წაკითხულია'}`}>
            <Icon n="bell" size={17}/>
            {unread.length > 0 && <span className="nt-badge" aria-hidden="true">{unread.length}</span>}
          </button>
          {bell && (
            <>
              <div className="scrim-inv" onClick={() => setBell(false)}/>
              <div className="pop">
                <div className="pop-h">
                  <span>შეტყობინებები{unread.length > 0 && <span className="pop-n">{`${unread.length} ახალი`}</span>}</span>
                  {unread.length > 0
                    ? <button className="pop-act" onClick={markAll}>ყველას წაკითხულად</button>
                    : <span className="pop-done">ყველა წაკითხულია</span>}
                </div>
                <div className="pop-l">
                  {!NL.length && <p className="pop-empty">შეტყობინებები ჯერ არ არის</p>}
                  {NL.slice(0, 5).map((n) => {
                    const isNew = readIds.indexOf(n.id) < 0;
                    return (
                      <button key={n.id} className={'pop-i' + (isNew ? ' unread' : '')}
                        onClick={() => { markRead([n.id]); setBell(false); onNav(n.go || { view: 'task', taskId: n.taskId }); }}>
                        <span className="av" style={{ background: n.color }} aria-hidden="true">{n.av}</span>
                        <span className="tx"><b>{n.b}</b> {n.tx}<span className="t">{n.t}</span></span>
                        {isNew && <span className="nt-dot" aria-label="წაუკითხავი"/>}
                      </button>
                    );
                  })}
                </div>
                <div className="pop-foot">
                  <button className="pop-all" onClick={() => { setBell(false); onNav({ view: 'notifs' }); }}>
                    ყველა შეტყობინების ნახვა<Icon n="arrow" size={13}/>
                  </button>
                </div>
              </div>
            </>
          )}
        </div>
        <button className="tb-btn icon tb-collapse" onClick={() => onToast && onToast('ექსპორტი მზადდება — ფაილი ჩამოიტვირთება მალე')}
          data-tip="ექსპორტი — Excel / PDF" aria-label="ექსპორტი">
          <Icon n="download" size={17}/>
        </button>
        <div className="tb-more-wrap">
          <button className="tb-btn icon" aria-expanded={more} aria-haspopup="menu" onClick={() => setMore(!more)} aria-label="დამატებითი მოქმედებები">
            <Icon n="dots" size={18}/>
          </button>
          {more && (
            <>
              <div className="scrim-inv" onClick={() => setMore(false)}/>
              <div className="pop tb-menu" role="menu" aria-label="დამატებითი მოქმედებები">
                <button className="rp-link" role="menuitem" onClick={() => { setMore(false); onToast && onToast('ექსპორტი მზადდება — ფაილი ჩამოიტვირთება მალე'); }}>
                  <Icon n="download" size={14}/>ექსპორტი — Excel / PDF
                </button>
              </div>
            </>
          )}
        </div>
        <button className="tb-btn icon primary" onClick={onNewTask} data-tip="ახალი ამოცანა" aria-label="ახალი ამოცანა">
          <Icon n="plus" size={17}/>
        </button>
        <span className="tb-sep" aria-hidden="true"/>
        <RoleSwitch role={role} onRole={onRole} onNav={onNav} theme={theme} onTheme={onTheme} top/>
      </div>
    </header>
  );
};

function DSec({ icon, title, sub, aside, children }) {
  return (
    <section className="nt-sec">
      {title && <header className="nt-sec-h">
        {icon && <span className="nt-ic"><Icon n={icon} size={15}/></span>}
        <div><h3>{title}</h3>{sub && <span>{sub}</span>}</div>
        {aside && <div style={{ marginLeft:'auto', display:'flex', gap:8, alignItems:'center' }}>{aside}</div>}
      </header>}
      <div className="nt-sec-b">{children}</div>
    </section>
  );
}

// ---------- USelect — custom dropdown (replaces native <select> everywhere) ----------
// Drop-in: same props as <select> (value/defaultValue/onChange(e)/onBlur/disabled/id/className/style/aria-*),
// children are <option>/<optgroup>. onChange receives { target: { value, name } }.
const uselText = (n) => {
  if (n == null || typeof n === 'boolean') return '';
  if (typeof n === 'string' || typeof n === 'number') return String(n);
  if (Array.isArray(n)) return n.map(uselText).join('');
  if (n.props) return uselText(n.props.children);
  return '';
};
const uselParse = (children) => {
  const out = [];
  const walk = (kids, group) => React.Children.toArray(kids).forEach(c => {
    if (!c || !c.props) return;
    if (c.type === 'optgroup') { out.push({ head: c.props.label }); walk(c.props.children, c.props.label); return; }
    if (c.type === 'option') {
      const label = uselText(c.props.children);
      out.push({ value: c.props.value != null ? String(c.props.value) : label, label, disabled: !!c.props.disabled });
      return;
    }
    if (c.type === React.Fragment) walk(c.props.children, group);
  });
  walk(children);
  return out;
};
let uselSeq = 0;
// note: no `...rest` destructuring — Babel's shared `_excluded` helper var collides across classic <script> files
const USEL_OWN = { value: 1, defaultValue: 1, onChange: 1, onBlur: 1, disabled: 1, children: 1, className: 1, style: 1, id: 1, name: 1, title: 1 };
function USelect(props) {
  const { value, defaultValue, onChange, onBlur, disabled, children, className, style, id, name, title } = props;
  const rest = {};
  Object.keys(props).forEach(k => { if (!USEL_OWN[k]) rest[k] = props[k]; });
  const controlled = value !== undefined;
  const [inner, setInner] = React.useState(defaultValue !== undefined ? String(defaultValue) : undefined);
  const [open, setOpen] = React.useState(false);
  const [pos, setPos] = React.useState(null);
  const [act, setAct] = React.useState(-1);
  const btn = React.useRef(null), list = React.useRef(null), typed = React.useRef({ s: '', t: 0 });
  const lid = React.useRef('usel-' + (++uselSeq)).current;
  const items = uselParse(children);
  const opts = items.filter(o => !o.head);
  const cur = controlled ? String(value) : inner;
  let sel = opts.find(o => o.value === cur);
  if (!sel) sel = opts[0];
  const idxOf = (o) => items.indexOf(o);
  const place = () => {
    const b = btn.current.getBoundingClientRect();
    const vh = window.innerHeight, vw = window.innerWidth;
    const want = Math.min(300, items.length * 38 + 14);
    const below = vh - b.bottom - 10, above = b.top - 10;
    const up = below < Math.min(want, 180) && above > below;
    const w = Math.min(Math.max(b.width, 200), vw - 16);
    const left = Math.max(8, Math.min(b.left, vw - w - 8));
    setPos(up ? { bottom: vh - b.top + 6, left, width: w, maxHeight: Math.min(300, above) }
              : { top: b.bottom + 6, left, width: w, maxHeight: Math.min(300, below) });
  };
  const openList = () => { if (disabled) return; place(); setAct(sel ? idxOf(sel) : items.findIndex(o => !o.head)); setOpen(true); };
  const close = (refocus = true) => { setOpen(false); if (refocus && btn.current) btn.current.focus(); };
  const choose = (o) => {
    if (!o || o.head || o.disabled) return;
    close();
    if (o.value === (sel && sel.value)) return;
    if (!controlled) setInner(o.value);
    try { btn.current && btn.current.dispatchEvent(new Event('input', { bubbles: true })); } catch (e) {} // dirty-tracking wrappers (onInputCapture)
    onChange && onChange({ target: { value: o.value, name }, currentTarget: { value: o.value, name } });
  };
  const step = (from, dir) => {
    let i = from;
    for (let k = 0; k < items.length; k++) { i += dir; if (i < 0 || i >= items.length) return from; if (!items[i].head && !items[i].disabled) return i; }
    return from;
  };
  const typeahead = (ch) => {
    const now = Date.now();
    typed.current = { s: (now - typed.current.t < 700 ? typed.current.s : '') + ch.toLowerCase(), t: now };
    const hit = items.findIndex(o => !o.head && !o.disabled && o.label.toLowerCase().startsWith(typed.current.s));
    if (hit >= 0) { if (open) setAct(hit); else choose(items[hit]); }
  };
  const onKey = (e) => {
    const k = e.key;
    if (!open) {
      if (k === 'ArrowDown' || k === 'ArrowUp' || k === 'Enter' || k === ' ') { e.preventDefault(); openList(); }
      else if (k.length === 1 && !e.metaKey && !e.ctrlKey) typeahead(k);
      return;
    }
    if (k === 'Escape' || k === 'Tab') { if (k === 'Escape') { e.preventDefault(); e.stopPropagation(); } close(k === 'Escape'); return; }
    if (k === 'ArrowDown') { e.preventDefault(); setAct(a => step(a, 1)); }
    else if (k === 'ArrowUp') { e.preventDefault(); setAct(a => step(a, -1)); }
    else if (k === 'Home') { e.preventDefault(); setAct(step(-1, 1)); }
    else if (k === 'End') { e.preventDefault(); setAct(step(items.length, -1)); }
    else if (k === 'Enter' || k === ' ') { e.preventDefault(); choose(items[act]); }
    else if (k.length === 1 && !e.metaKey && !e.ctrlKey) typeahead(k);
  };
  React.useEffect(() => {
    if (!open) return;
    const away = (e) => { if (btn.current && btn.current.contains(e.target)) return; if (list.current && list.current.contains(e.target)) return; close(false); };
    const re = () => place();
    document.addEventListener('mousedown', away, true);
    window.addEventListener('resize', re); window.addEventListener('scroll', re, true);
    return () => { document.removeEventListener('mousedown', away, true); window.removeEventListener('resize', re); window.removeEventListener('scroll', re, true); };
  }, [open]);
  React.useEffect(() => {
    if (!open || !list.current) return;
    const el = list.current.querySelector('[data-i="' + act + '"]');
    el && el.scrollIntoView({ block: 'nearest' });
  }, [open, act]);
  const pop = open && pos && ReactDOM.createPortal(
    <div ref={list} className="usel-pop" id={lid} role="listbox" aria-label={rest['aria-label'] || title}
      style={{ position: 'fixed', ...pos }} onMouseDown={e => e.preventDefault()}>
      {items.map((o, i) => o.head
        ? <div key={'h' + i} className="usel-grp" role="presentation">{o.head}</div>
        : <div key={o.value + i} data-i={i} id={lid + '-' + i} role="option" aria-selected={sel === o} aria-disabled={o.disabled || undefined}
            className={'usel-opt' + (sel === o ? ' on' : '') + (act === i ? ' act' : '') + (o.disabled ? ' dis' : '')}
            onMouseEnter={() => !o.disabled && setAct(i)} onClick={() => choose(o)}>
            <span className="usel-l">{o.label}</span>
            {sel === o && <Icon n="check" size={14}/>}
          </div>)}
    </div>, document.body);
  return (
    <>
      <button ref={btn} type="button" id={id} name={name} title={title} disabled={disabled}
        className={'u-sel' + (className ? ' ' + className : '') + (open ? ' open' : '')} style={style}
        role="combobox" aria-haspopup="listbox" aria-expanded={open} aria-controls={open ? lid : undefined}
        aria-activedescendant={open && act >= 0 ? lid + '-' + act : undefined} {...rest}
        onClick={() => (open ? close() : openList())} onKeyDown={onKey}
        onBlur={() => { if (!open && onBlur) onBlur({ target: { value: sel ? sel.value : '', name } }); }}>
        <span className="u-sel-v">{sel ? sel.label : ''}</span>
      </button>
      {pop}
    </>
  );
}

Object.assign(window, {
  DSec, USelect, Icon, Avatar, AvatarStack, StatusPill, SpacePill, Tag,
  Sidebar, Topbar, TopSearch, NOTIFS, NOTIF_KINDS, useNotifRead, EditActions, EditDock, RoleSwitch,
});
