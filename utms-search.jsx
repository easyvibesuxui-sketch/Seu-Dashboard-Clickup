// UTMS — ძიების შედეგების გვერდი (Enter ზედა ძიებიდან): ყველა შედეგი, კატეგორიები, ფილტრი, დალაგება
const { useState: useStateSr, useEffect: useEffectSr } = React;

const SR_PRIO = { high: { l: 'მაღალი', c: 'var(--rose)' }, med: { l: 'საშუალო', c: 'var(--amber)' }, low: { l: 'დაბალი', c: 'var(--sky)' } };
const srEsc = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
const srTerms = (q) => q.trim().toLowerCase().split(/\s+/).filter(Boolean);
const srFmt = (iso) => { if (!iso) return '—'; const [y, m, d] = iso.split('-'); return `${d}.${m}.${y}`; };

const SrHi = ({ text, terms }) => {
  if (!text) return null;
  if (!terms.length) return text;
  const re = new RegExp('(' + terms.map(srEsc).join('|') + ')', 'ig');
  return text.split(re).map((p, i) => i % 2 ? <mark key={i} className="sr-mark">{p}</mark> : p);
};
const srSnippet = (text, terms) => {
  if (!text) return '';
  const low = text.toLowerCase();
  const at = terms.map(t => low.indexOf(t)).filter(i => i >= 0).sort((a, b) => a - b)[0];
  if (at == null) return text.length > 160 ? text.slice(0, 160) + '…' : text;
  const s = Math.max(0, at - 60), e = Math.min(text.length, at + 120);
  return (s ? '…' : '') + text.slice(s, e) + (e < text.length ? '…' : '');
};

// ქულა: ყველა სიტყვა უნდა მოიძებნოს სადმე (AND); ID > სათაური > თეგი > აღწერა > ადამიანი
function srScoreTask(t, terms) {
  const owner = userById(t.owner) || {}, cur = userById(t.curator) || {};
  const sp = spaceById(t.space) || {};
  const f = { uid: t.uid.toLowerCase(), title: t.title.toLowerCase(), tags: (t.tags || []).join(' ').toLowerCase(),
    desc: (t.desc || '').toLowerCase(), ppl: ((owner.name || '') + ' ' + (cur.name || '')).toLowerCase(), sp: ((sp.name || '') + ' ' + (sp.id || '')).toLowerCase() };
  let score = 0;
  for (const w of terms) {
    let s = 0;
    if (f.uid === w) s += 60; else if (f.uid.includes(w)) s += 30;
    if (f.title.startsWith(w)) s += 24; else if (f.title.includes(w)) s += 18;
    if (f.tags.includes(w)) s += 10;
    if (f.desc.includes(w)) s += 5;
    if (f.ppl.includes(w)) s += 4;
    if (f.sp.includes(w)) s += 3;
    if (!s) return 0;
    score += s;
  }
  return score;
}
const srAll = (hay, terms) => terms.every(w => hay.toLowerCase().includes(w));

const SR_CATS = [
  { k: 'all', l: 'ყველა', i: 'search' },
  { k: 'tasks', l: 'ამოცანები', i: 'draft' },
  { k: 'spaces', l: 'სამუშაო სივრცეები', i: 'folder' },
  { k: 'people', l: 'ადამიანები', i: 'users' },
  { k: 'tags', l: 'თეგები', i: 'hash' },
];

const SearchResultsView = ({ q: q0, onNav }) => {
  const [q, setQ] = useStateSr(q0 || '');
  const [cat, setCat] = useStateSr('all');
  const [status, setStatus] = useStateSr('all');
  const [sort, setSort] = useStateSr('rel');
  const [scope, setScope] = useStateSr('active');
  useEffectSr(() => { setQ(q0 || ''); setCat('all'); }, [q0]);
  const terms = srTerms(q);
  const pool = scope === 'all' ? UTMS_TASKS.filter(t => !t.deleted) : activeTasks();
  let tasks = terms.length ? pool.map(t => ({ t, s: srScoreTask(t, terms) })).filter(x => x.s) : [];
  const statusesHit = Array.from(new Set(tasks.map(x => x.t.status)));
  if (status !== 'all') tasks = tasks.filter(x => x.t.status === status);
  tasks.sort(sort === 'due' ? (a, b) => (a.t.end || '').localeCompare(b.t.end || '') : (a, b) => b.s - a.s);
  const spaces = terms.length ? UTMS_SPACES.filter(s => srAll(s.name + ' ' + s.id, terms)) : [];
  const people = terms.length ? UTMS_USERS.filter(u => srAll(u.name + ' ' + roleKa(u.role), terms)) : [];
  const allTags = Array.from(new Set(pool.flatMap(t => t.tags || [])));
  const tags = terms.length ? allTags.filter(g => srAll(g, terms)) : [];
  const counts = { tasks: tasks.length, spaces: spaces.length, people: people.length, tags: tags.length };
  counts.all = counts.tasks + counts.spaces + counts.people + counts.tags;
  const show = (k) => cat === 'all' || cat === k;
  const submit = (e) => { e.preventDefault(); onNav({ view: 'search', q: q.trim() }); };

  const TaskRow = ({ t }) => {
    const sp = spaceById(t.space) || {}, owner = userById(t.owner), pr = SR_PRIO[t.priority];
    const par = t.parent ? UTMS_TASKS.find(x => x.uid === t.parent) : null;
    return (
      <li className="sr-row">
        <span className="sr-ic" style={{ '--c': sp.color }} aria-hidden="true"><Icon n={t.hasChildren ? 'gantt' : 'draft'} size={15}/></span>
        <div className="sr-body">
          <div className="sr-top">
            <button className="sr-title" onClick={() => onNav({ view: 'task', taskId: t.uid })}>
              <span className="mono"><SrHi text={t.uid} terms={terms}/></span>: <SrHi text={t.title} terms={terms}/>
            </button>
            <StatusPill status={t.status}/>
          </div>
          <div className="sr-meta">
            <span className="sp"><span className="d" style={{ background: sp.color }}/>{sp.name || t.space}</span>
            {par && <span>ქვე-ამოცანა · {par.uid}</span>}
            {pr && <span className="pr" style={{ '--c': pr.c }}><i/>{pr.l}</span>}
            <span>ვადა {srFmt(t.end)}</span>
            {owner && <span className="ow"><Avatar user={owner} size={16}/>{owner.name}</span>}
            {isArchived(t) && <span className="ar"><Icon n="box" size={11}/> არქივი</span>}
          </div>
          {(t.desc || (t.tags || []).length > 0) && (
            <p className="sr-snip">
              <SrHi text={srSnippet(t.desc, terms)} terms={terms}/>
              {(t.tags || []).map(g => <span key={g} className="sr-tag">#<SrHi text={g} terms={terms}/></span>)}
            </p>
          )}
        </div>
      </li>
    );
  };

  return (
    <div className="sr-page">
      <div className="page-head">
        <div>
          <h1>ძიების შედეგები: <span className="sr-q">„{q0}“</span></h1>
          <div className="sub">{counts.all} შედეგი · {counts.tasks} ამოცანა</div>
        </div>
        <div className="actions">
          <button className="tb-btn outline" onClick={() => onNav({ view: 'tasks' })}><Icon n="list" size={13}/> ყველა ამოცანა</button>
        </div>
      </div>

      <form className="filter-bar" onSubmit={submit} role="search">
        <div className="ar-search sr-input">
          <Icon n="search" size={14}/>
          <label className="sr-only" htmlFor="sr-q">ძიება</label>
          <input id="sr-q" value={q} onChange={e => setQ(e.target.value)} placeholder="ძიება — ID, სათაური, თეგი, ადამიანი"/>
          {q && <button type="button" className="sr-clear" aria-label="გასუფთავება" onClick={() => setQ('')}><Icon n="x" size={13}/></button>}
        </div>
        <span className="fb-sep" aria-hidden="true"/>
        <label className="sr-sel">
          <span className="sr-only">სტატუსი</span>
          <USelect className={'f-btn' + (status !== 'all' ? ' has-value' : '')} value={status} onChange={e => setStatus(e.target.value)}>
            <option value="all">სტატუსი: ყველა</option>
            {statusesHit.map(s => <option key={s} value={s}>{(UTMS_STATUS[s] || {}).label || s}</option>)}
          </USelect>
        </label>
        <label className="sr-sel">
          <span className="sr-only">ფარგლები</span>
          <USelect className={'f-btn' + (scope !== 'active' ? ' has-value' : '')} value={scope} onChange={e => setScope(e.target.value)}>
            <option value="active">აქტიური</option>
            <option value="all">არქივის ჩათვლით</option>
          </USelect>
        </label>
        <label className="sr-sel">
          <span className="sr-only">დალაგება</span>
          <USelect className="f-btn" value={sort} onChange={e => setSort(e.target.value)}>
            <option value="rel">დალაგება: შესაბამისობით</option>
            <option value="due">დალაგება: ვადით</option>
          </USelect>
        </label>
      </form>

      <div className="sr-grid">
        <div className="sr-main">
          {!terms.length && <div className="dr-empty"><Icon n="search" size={22}/><b>ჩაწერე საძიებო სიტყვა</b><span>ID, სათაური, თეგი ან ადამიანის სახელი.</span></div>}
          {!!terms.length && !counts.all && (
            <div className="dr-empty"><Icon n="search" size={22}/><b>„{q}“-ზე ვერაფერი მოიძებნა</b>
              <span>{scope === 'active' ? 'სცადე სხვა სიტყვა ან ჩართე „არქივის ჩათვლით“.' : 'სცადე სხვა ან ნაკლები სიტყვა.'}</span></div>
          )}
          {show('spaces') && spaces.length > 0 && (
            <section className="sr-sec"><h2>სამუშაო სივრცეები<span>{spaces.length}</span></h2>
              <div className="sr-chips">{spaces.map(s => (
                <button key={s.id} className="sr-chip" onClick={() => onNav({ view: 'tasks', space: s.id })}>
                  <span className="d" style={{ background: s.color }}/><b><SrHi text={s.name} terms={terms}/></b><span className="mono">{s.id}</span>
                </button>))}</div>
            </section>
          )}
          {show('people') && people.length > 0 && (
            <section className="sr-sec"><h2>ადამიანები<span>{people.length}</span></h2>
              <div className="sr-chips">{people.map(u => (
                <button key={u.id} className="sr-chip" onClick={() => onNav({ view: 'tasks', owner: u.id })}>
                  <Avatar user={u} size={20}/><b><SrHi text={u.name} terms={terms}/></b><span>{roleKa(u.role)}</span>
                </button>))}</div>
            </section>
          )}
          {show('tags') && tags.length > 0 && (
            <section className="sr-sec"><h2>თეგები<span>{tags.length}</span></h2>
              <div className="sr-chips">{tags.map(g => (
                <button key={g} className="sr-chip" onClick={() => onNav({ view: 'tasks', tag: g })}>
                  <span className="res-hash" aria-hidden="true">#</span><b><SrHi text={g} terms={terms}/></b><span>{pool.filter(t => (t.tags || []).includes(g)).length} ამოცანა</span>
                </button>))}</div>
            </section>
          )}
          {show('tasks') && tasks.length > 0 && (
            <section className="sr-sec"><h2>ამოცანები<span>{tasks.length}</span></h2>
              <ul className="sr-list">{tasks.map(x => <TaskRow key={x.t.uid} t={x.t}/>)}</ul>
            </section>
          )}
        </div>
        <aside className="sr-side" aria-label="შედეგების კატეგორიები">
          <nav className="sr-cats">
            {SR_CATS.map(c => (
              <button key={c.k} className="sr-cat" aria-pressed={cat === c.k} disabled={c.k !== 'all' && !counts[c.k]} onClick={() => setCat(c.k)}>
                <Icon n={c.i} size={15}/><span>{c.l}</span><em>{counts[c.k]}</em>
              </button>
            ))}
          </nav>
          <div className="sr-tip"><span className="kbd">⌘K</span> ძიება ნებისმიერი გვერდიდან · <span className="kbd">Enter</span> — ყველა შედეგი</div>
        </aside>
      </div>
    </div>
  );
};

Object.assign(window, { SearchResultsView });
