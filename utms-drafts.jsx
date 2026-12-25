// UTMS — Drafts ("პროექტი") workspace: dedicated menu for draft-status tickets
const { useState: useStateD } = React;

const DRAFT_FIELDS = [
  { k: 'title',  label: 'დასახელება',  ok: t => !!t.title },
  { k: 'space',  label: 'სივრცე',      ok: t => !!t.space },
  { k: 'people', label: 'Owner / Curator', ok: t => !!t.owner && !!t.curator },
  { k: 'dates',  label: 'ვადები',      ok: t => !!t.start && !!t.end },
  { k: 'budget', label: 'ბიუჯეტი',     ok: t => t.budget > 0 },
  { k: 'kpi',    label: 'KPI სამიზნე', ok: t => t.kpi && t.kpi.target > 0 },
];

const draftReadiness = (t) => {
  const done = DRAFT_FIELDS.filter(f => f.ok(t));
  return { done, missing: DRAFT_FIELDS.filter(f => !f.ok(t)), pct: Math.round((done.length / DRAFT_FIELDS.length) * 100) };
};


// ---------- დრაფტი vs პროექტი ----------
// დრაფტი — AI-ით (ჩატი, ვოისი, ზარი, თიქეთის დეტალური) ან სწრაფად შექმნილი ჩანაწერი, რომელიც თიქეთად ჯერ არ ქცეულა.
// პროექტი — ხელით დაგეგმილი დიდი ინიციატივა, რომელიც დამტკიცებაზე იგზავნება.
const isQuickDraft = (t) => t.status === 'draft' && !t.deleted && (!!t.aiSource || !!t.quick);
const isProjectDraft = (t) => t.status === 'draft' && !t.deleted && !isQuickDraft(t);
const dtToday = () => GANTT_TODAY.toISOString().slice(0, 10);
const DRAFT_SRC = [
  { k: 'all', label: 'ყველა' },
  { k: 'chat', label: 'ჩატი' },
  { k: 'voice', label: 'ვოისი' },
  { k: 'call', label: 'ზარი' },
  { k: 'detail', label: 'თიქეთის დეტალური' },
  { k: 'conv', label: 'ხმოვანი საუბარი' },
];
const draftSrcOf = (t) => { const a = t.aiSource || {}; return a.via === 'detail' ? 'detail' : (a.kind || 'chat'); };
const DRAFT_SRC_FROM = { chat: 'ჩატიდან', voice: 'ვოისიდან', call: 'ზარიდან', detail: 'თიქეთის დეტალურიდან', conv: 'ხმოვანი საუბრიდან' };
// თიქეთად გადაქცევისთვის აუცილებელი ველები
const TICKET_REQ = [
  { k: 'title', label: 'სათაური', ok: t => !!(t.title || '').trim() },
  { k: 'owner', label: 'შემსრულებელი', ok: t => !!t.owner },
  { k: 'end', label: 'ვადა', ok: t => !!t.end },
];
function draftToTicket(t, patch, by) {
  Object.assign(t, patch);
  if (!t.start || t.start > t.end) t.start = dtToday() < t.end ? dtToday() : t.end;
  t.status = 'pending';
  t.ticketed = { at: nowLabel(), by: by || UTMS_ME, from: 'draft', updated: t.draft && t.draft.updated };
  delete t.draft;
  logAdd(t, by || UTMS_ME, 'დრაფტი გადაიქცა თიქეთად — შესრულების მოლოდინში');
  try { window.kbLearnFromTicket && window.kbLearnFromTicket(t); } catch (e) {} // shared AI knowledge learns from created tickets
  return t;
}

// ფორმა: სათაური, შემსრულებელი, ვადა → „თიქეთად გადაქცევა“. ვალიდაცია ველის დატოვებისას, შეცდომა ქრება რედაქტირებისას.
const DraftTicketForm = ({ t, onDone, onCancel }) => {
  const [title, setTitle] = useStateD(t.title || '');
  const [owner, setOwner] = useStateD(t.owner || '');
  const [end, setEnd] = useStateD(t.end || '');
  const [err, setErr] = useStateD({});
  const ref = React.useRef(null);
  const id = 'dt-' + t.uid;
  const check = (k, v) => {
    if (k === 'title') return (v || '').trim() ? '' : 'შეიყვანე სათაური';
    if (k === 'owner') return v ? '' : 'აირჩიე შემსრულებელი';
    if (!v) return 'მიუთითე ვადა';
    return v < dtToday() ? 'ვადა წარსულშია — აირჩიე დღევანდელი ან უფრო გვიანი თარიღი' : '';
  };
  const blur = (k, v) => setErr(e => ({ ...e, [k]: check(k, v) }));
  const edit = (k, set) => (e) => { set(e.target.value); setErr(x => ({ ...x, [k]: '' })); };
  const submit = (e) => {
    e.preventDefault();
    const er = { title: check('title', title), owner: check('owner', owner), end: check('end', end) };
    setErr(er);
    const bad = ['title', 'owner', 'end'].find(k => er[k]);
    if (bad) { const el = ref.current && ref.current.querySelector('#' + id + '-' + bad); el && el.focus(); return; }
    draftToTicket(t, { title: title.trim(), owner, end }, UTMS_ME);
    onDone && onDone(t);
  };
  const f = (k) => ({ id: id + '-' + k, 'aria-invalid': err[k] ? 'true' : undefined, 'aria-describedby': err[k] ? id + '-' + k + '-e' : undefined });
  const E = ({ k }) => err[k] ? <span className="dt-err" id={id + '-' + k + '-e'}>{err[k]}</span> : null;
  return (
    <form className="dt-form" ref={ref} onSubmit={submit} noValidate>
      <div className="dt-f">
        <label htmlFor={id + '-title'}>სათაური</label>
        <input {...f('title')} value={title} onChange={edit('title', setTitle)} onBlur={e => blur('title', e.target.value)} autoComplete="off"/>
        <E k="title"/>
      </div>
      <div className="dt-row">
        <div className="dt-f">
          <label htmlFor={id + '-owner'}>შემსრულებელი</label>
          <USelect {...f('owner')} value={owner} onChange={edit('owner', setOwner)} onBlur={e => blur('owner', e.target.value)}>
            <option value="">აირჩიე…</option>
            {UTMS_USERS.map(u => <option key={u.id} value={u.id}>{u.name}</option>)}
          </USelect>
          <E k="owner"/>
        </div>
        <div className="dt-f">
          <label htmlFor={id + '-end'}>ვადა</label>
          <input type="date" {...f('end')} value={end} min={dtToday()} onChange={edit('end', setEnd)} onBlur={e => blur('end', e.target.value)}/>
          <E k="end"/>
        </div>
      </div>
      <div className="dt-note">თიქეთი გადავა „შესრულების მოლოდინში“ და გამოჩნდება ამოცანების სიაში.</div>
      <div className="dt-acts">
        <button type="button" className="dr-act" onClick={onCancel}><span>გაუქმება</span></button>
        <button type="submit" className="dr-act tk"><Icon n="send" size={13}/><span>თიქეთად გადაქცევა</span></button>
      </div>
    </form>
  );
};

// თიქეთის დეტალურ გვერდზე, როცა ჩანაწერი დრაფტია
const DraftTicketBanner = ({ t, onChange, onToast }) => {
  const [open, setOpen] = useStateD(false);
  if (!isQuickDraft(t)) return null;
  return (
    <div className="dt-banner">
      <div className="dt-bh">
        <span className="ic"><Icon n="draft" size={15}/></span>
        <div className="tx"><b>დრაფტი — ჯერ არ არის ოპერაციულ ნაკადში</b>
          <span>შეამოწმე სათაური, შემსრულებელი და ვადა, შემდეგ გადააქციე თიქეთად.</span></div>
        {!open && <button className="dr-act tk" onClick={() => setOpen(true)}><Icon n="send" size={13}/><span>გათიქეთება</span></button>}
      </div>
      {open && <DraftTicketForm t={t} onCancel={() => setOpen(false)}
        onDone={(x) => { setOpen(false); onChange && onChange(); onToast && onToast(x.uid + ' გადაიქცა თიქეთად — შესრულების მოლოდინში'); }}/>}
    </div>
  );
};

// ---------- „დრაფტები“ სივრცე ----------
const DraftBoxView = ({ onNav, onToast }) => {
  const [scope, setScope] = useStateD('all');
  const [src, setSrc] = useStateD('all');
  const [openId, setOpenId] = useStateD(null);
  const [confirmId, setConfirmId] = useStateD(null);
  const [done, setDone] = useStateD([]);
  const [, setBump] = useStateD(0);

  const live = UTMS_TASKS.filter(t => isQuickDraft(t) || done.includes(t.uid));
  let base = window.shScope ? shScope(live) : live; // "ვისი სამუშაო"
  if (scope === 'mine') base = base.filter(t => t.owner === UTMS_ME || (t.aiSource && t.aiSource.by === UTMS_ME) || (t.draft && t.draft.author === UTMS_ME));
  const list = (src === 'all' ? base : base.filter(t => draftSrcOf(t) === src))
    .sort((a, b) => (b.draft?.updated || b.ticketed?.updated || '').localeCompare(a.draft?.updated || a.ticketed?.updated || ''));
  const waiting = live.filter(isQuickDraft).length;

  const remove = (t) => {
    setConfirmId(null);
    const res = window.shDelete ? shDelete(t, 'დრაფტი წაიშალა') : (softDeleteTask(t, 'დრაფტი წაიშალა', UTMS_ME), { pending: false });
    setBump(b => b + 1);
    if (res.pending) { onToast(t.uid + ' — წაშლის მოთხოვნა გაიგზავნა · დასტური: ' + userById(res.to).name, { undo: () => { shCancelReq(t.uid); setBump(b => b + 1); } }); return; }
    onToast(t.uid + ' — დრაფტი წაიშალა', { undo: () => { window.shRestore ? shRestore(t.uid) : undeleteTask(t); setBump(b => b + 1); } });
  };

  return (
    <div>
      <div className="page-head">
        <div>
          <h1>დრაფტები</h1>
          <div className="sub">{waiting} დრაფტი · AI-ით შექმნილი ჩატიდან, ვოისიდან, ზარიდან, ხმოვანი საუბრიდან და თიქეთის დეტალურიდან · ჯერ არ არის ნაკადში</div>
        </div>
        <div className="actions">
          {window.ShWhose && <ShWhose/>}
          <div className="tabs" role="group" aria-label="ხედის მოცულობა">
            <button className="tab" aria-pressed={scope === 'mine'} onClick={() => setScope('mine')}><Icon n="user" size={14}/> ჩემი</button>
            <button className="tab" aria-pressed={scope === 'all'} onClick={() => setScope('all')}><Icon n="users" size={14}/> გუნდი</button>
          </div>
        </div>
      </div>
      {window.ShWhoseBanner && <ShWhoseBanner count={base.length}/>}

      <div className="filter-bar dt-filters" role="group" aria-label="წყარო">
        {DRAFT_SRC.map(o => {
          const n = o.k === 'all' ? base.length : base.filter(t => draftSrcOf(t) === o.k).length;
          return <button key={o.k} className={'f-btn' + (src === o.k ? ' has-value' : '')} aria-pressed={src === o.k} onClick={() => setSrc(o.k)}>
            {o.label}<span className="dt-n">{n}</span></button>;
        })}
      </div>

      {list.length === 0 && (
        <div className="dr-empty">
          <Icon n="draft" size={22}/>
          <b>{base.length ? 'ამ წყაროდან დრაფტი არ არის' : 'დრაფტები არ არის'}</b>
          <span>{base.length ? 'აირჩიე სხვა წყარო ან „ყველა“.' : 'ჩატში, ვოისში ან ზარში ბონდს სთხოვე „დრაფტის შექმნა“ — დრაფტი აქ გამოჩნდება და აქედანვე გადააქცევ თიქეთად.'}</span>
          {!base.length && <button className="dr-act" style={{ flex: 'none' }} onClick={() => onNav({ view: 'ai', k: Date.now() })}><Icon n="msg" size={13}/><span>მესენჯერის გახსნა</span></button>}
        </div>
      )}

      <div className="dr-grid">
        {list.map(t => {
          const sp = spaceById(t.space) || { name: t.space, color: 'var(--muted-2)' };
          const s = draftSrcOf(t);
          const miss = TICKET_REQ.filter(f => !f.ok(t));
          const owner = userById(t.owner);
          const isDone = done.includes(t.uid);
          return (
            <div className={'dr-card dt-card' + (isDone ? ' sent' : '') + (t.pendingDel ? ' sh-pending' : '')} key={t.uid}>
              <div className="dr-top">
                <span className="dt-src"><Icon n="sparkle" size={11}/>AI · {DRAFT_SRC_FROM[s]}</span>
                <span className="dr-upd">{isDone ? 'ახლახან' : t.draft?.updated ? msFmtD(t.draft.updated) : '—'}</span>
              </div>
              <button className="dr-title" onClick={() => onNav({ view: 'task', taskId: t.uid })}>{t.title}</button>
              <div className="dt-facts">
                <span className="dr-id">{t.uid}</span>
                <span className="pill gray"><span className="pdot" style={{ background: sp.color }}/>{sp.name}</span>
                {window.ShareMark && <ShareMark t={t}/>}
              </div>
              <OkDraftLine t={t}/>
              <dl className="dt-kv">
                <div><dt>შემსრულებელი</dt><dd>{owner ? <><Avatar user={owner}/>{owner.name}</> : <span className="dt-miss">არ არის</span>}</dd></div>
                <div><dt>ვადა</dt><dd>{t.end ? msFmtD(t.end) : <span className="dt-miss">არ არის</span>}</dd></div>
              </dl>
              {isDone ? (
                <div className="dr-actions">
                  <span className="dr-sent"><Icon n="check" size={12}/> თიქეთია — შესრულების მოლოდინში</span>
                  <button className="dr-act" style={{ flex: 'none', marginLeft: 'auto' }} onClick={() => onNav({ view: 'task', taskId: t.uid })}><span>თიქეთის გახსნა</span></button>
                </div>
              ) : openId === t.uid ? (
                <DraftTicketForm t={t} onCancel={() => setOpenId(null)}
                  onDone={(x) => { setOpenId(null); setDone(d => [...d, x.uid]); onToast(x.uid + ' გადაიქცა თიქეთად — შესრულების მოლოდინში'); }}/>
              ) : confirmId === t.uid ? (
                <div className="dt-confirm" role="alert">
                  <span>{window.shNeedsApproval && shNeedsApproval(t) ? <>დრაფტი სხვის ანგარიშშია — გაიგზავნოს წაშლის მოთხოვნა <b>{t.uid}</b>?</> : <>წაიშალოს დრაფტი <b>{t.uid}</b>?</>}</span>
                  <button className="dr-act" onClick={() => setConfirmId(null)}><span>გაუქმება</span></button>
                  <button className="dr-act danger-solid" onClick={() => remove(t)}><Icon n="trash" size={13}/><span>დრაფტის წაშლა</span></button>
                </div>
              ) : (
                <>
                  {miss.length > 0 && <div className="dr-miss">{miss.map(f => <span className="dr-chip" key={f.k}>აკლია: {f.label}</span>)}</div>}
                  <div className="dr-actions">
                    <button className="dr-act tk" onClick={() => { setConfirmId(null); setOpenId(t.uid); }}><Icon n="send" size={13}/><span>გათიქეთება</span></button>
                    <button className="dr-act" onClick={() => onNav({ view: 'task', taskId: t.uid })}><span>გახსნა</span></button>
                    <button className="dr-act icon danger" aria-label={'დრაფტის წაშლა — ' + t.uid} data-tip={t.pendingDel ? 'წაშლის მოლოდინში' : 'წაშლა'} disabled={!!t.pendingDel} onClick={() => { setOpenId(null); setConfirmId(t.uid); }}><Icon n="trash" size={14}/></button>
                  </div>
                </>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
};

const DraftsView = ({ onNav, onToast }) => {
  const [scope, setScope] = useStateD('all');
  const [sort, setSort] = useStateD('updated');
  const [src, setSrc] = useStateD('all');
  const [removed, setRemoved] = useStateD([]);
  const [sent, setSent] = useStateD([]);
  const [, setBump] = useStateD(0);

  let drafts = UTMS_TASKS.filter(t => isProjectDraft(t) && !removed.includes(t.uid));
  if (window.shScope) drafts = shScope(drafts); // "ვისი სამუშაო"
  if (scope === 'mine') drafts = drafts.filter(t => t.owner === 'u1' || t.curator === 'u1' || (t.stakeholders || []).includes('u1'));
  const srcBase = drafts;
  if (src !== 'all') drafts = drafts.filter(t => srcMatch(src, t));
  drafts = [...drafts].sort((a, b) => sort === 'ready'
    ? draftReadiness(b).pct - draftReadiness(a).pct
    : (b.draft?.updated || '').localeCompare(a.draft?.updated || ''));

  const ready = drafts.filter(t => draftReadiness(t).pct === 100 && !sent.includes(t.uid));
  const submit = (t) => { setSent(s => [...s, t.uid]); onToast(`${t.uid} გაიგზავნა დამტკიცებაზე`); };
  const discard = (t) => {
    if (window.shDelete) {
      const res = shDelete(t, 'პროექტი წაიშალა');
      setBump(b => b + 1);
      if (res.pending) { onToast(`${t.uid} — წაშლის მოთხოვნა გაიგზავნა · დასტური: ${userById(res.to).name}. ჩანაწერი რჩება, სანამ არ დაადასტურებს`, { undo: () => { shCancelReq(t.uid); setBump(b => b + 1); } }); return; }
      onToast(`${t.uid} წაიშალა პროექტებიდან — წაშლილებშია`, { undo: () => { shRestore(t.uid); setBump(b => b + 1); } });
      return;
    }
    setRemoved(r => [...r, t.uid]); onToast(`${t.uid} წაიშალა პროექტებიდან`);
  };
  const duplicate = (t) => {
    let n = UTMS_TASKS.length + 1, uid;
    do { uid = `${t.space.split('.')[0]}-2026-${String(n).padStart(4,'0')}`; n++; } while (UTMS_TASKS.some(x => x.uid === uid));
    UTMS_TASKS.push({ ...t, uid, title: t.title + ' (ასლი)', kpi: { ...t.kpi }, tags: [...(t.tags||[])],
      draft: { ...(t.draft||{}), updated: GANTT_TODAY.toISOString().slice(0,10) } });
    setBump(b => b + 1);
    onToast(`${uid} შეიქმნა ${t.uid}-ის ასლად`);
  };

  return (
    <div>
      <div className="page-head">
        <div>
          <h1>პროექტები</h1>
          <div className="sub">{drafts.length} დრაფტი · {ready.length} მზადაა გასაგზავნად · ჯერ არ არის ოპერაციულ ნაკადში</div>
        </div>
        <div className="actions">
          {window.ShWhose && <ShWhose/>}
          <div className="tabs" role="group" aria-label="ხედის მოცულობა">
            <button className="tab" aria-pressed={scope==='mine'} onClick={()=>setScope('mine')}><Icon n="user" size={14}/> ჩემი</button>
            <button className="tab" aria-pressed={scope==='all'} onClick={()=>setScope('all')}><Icon n="users" size={14}/> გუნდი</button>
          </div>
        </div>
      </div>
      {window.ShWhoseBanner && <ShWhoseBanner count={drafts.length}/>}

      <div className="filter-bar">
        <button className={'f-btn'+(sort==='updated'?' has-value':'')} onClick={()=>setSort('updated')}><Icon n="clock" size={12}/> ბოლო ცვლილება</button>
        <button className={'f-btn'+(sort==='ready'?' has-value':'')} onClick={()=>setSort('ready')}><Icon n="check" size={12}/> მზადყოფნა</button>
        <Dropdown icon="sparkle" active={src !== 'all'} width={240}
          label={<span>წყარო: <b>{SRC_OPTS.find(o => o.k === src).label}</b></span>}>
          {(close) => (<>
            <div className="drop-h">ვინ შექმნა პროექტი</div>
            {SRC_OPTS.map(o => (
              <DropRow key={o.k} selected={src === o.k} onClick={() => { setSrc(o.k); close(); }}>
                {o.k === 'ai' && <span className="ai-mark"><Icon n="sparkle" size={11}/><b>AI</b></span>}
                <span>{o.label}</span>
                <span className="mono" style={{ marginLeft: 'auto', fontSize: 12, color: 'var(--muted-2)' }}>{srcBase.filter(t => srcMatch(o.k, t)).length}</span>
              </DropRow>
            ))}
          </>)}
        </Dropdown>
        <div style={{ marginLeft:'auto', display:'flex', alignItems:'center', gap:10 }}>
          {ready.length > 0 && (
            <button className="dr-act primary" onClick={()=>{ ready.forEach(t=>setSent(s=>[...s,t.uid])); onToast(`${ready.length} დრაფტი გაიგზავნა დამტკიცებაზე`); }}>
              <Icon n="send" size={13}/> ყველა მზა დრაფტის გაგზავნა
            </button>
          )}
        </div>
      </div>

      {drafts.length === 0 && (
        <div className="dr-empty">
          <Icon n="folder" size={22}/>
          <b>დრაფტები არ არის</b>
          <span>ახალი ამოცანა იქმნება „პროექტის" სტატუსით და აქ ჩნდება, სანამ არ გაიგზავნება დამტკიცებაზე.</span>
        </div>
      )}

      <div className="dr-grid">
        {drafts.map(t => {
          const r = draftReadiness(t);
          const isSent = sent.includes(t.uid);
          const sp = spaceById(t.space);
          return (
            <div className={'dr-card'+(isSent?' sent':'')+(t.pendingDel?' sh-pending':'')} key={t.uid}>
              <div className="dr-top">
                <span className="dr-id">{t.uid}</span>
                <span className="dr-upd">{t.draft?.updated || '—'}</span>
              </div>
              <button className="dr-title" onClick={()=>onNav({ view:'task', taskId:t.uid })}><AiMark t={t}/>{t.title}</button>
              <div className="dr-meta">
                <span className="pill gray"><span className="pdot" style={{ background: sp.color }}/>{sp.name}</span>
                {window.ShareMark && <ShareMark t={t}/>}
                <AvatarStack ids={[t.owner, t.curator, ...(t.stakeholders||[])]} max={3}/>
              </div>
              <div className="dr-ready">
                <div className="bar" style={{ flex:1 }}><i style={{ width:r.pct+'%', background: r.pct===100?'var(--green)':'var(--accent)' }}/></div>
                <span className="mono" style={{ color: r.pct===100?'var(--green-ink)':'var(--accent-deep)' }}>{r.pct}%</span>
              </div>
              <div className="dr-miss">
                {r.missing.length === 0
                  ? <span className="dr-chip ok"><Icon n="check" size={11}/> ყველა სავალდებულო ველი შევსებულია</span>
                  : r.missing.map(f => <span className="dr-chip" key={f.k}>{f.label}</span>)}
              </div>
              <div className="dr-actions">
                {isSent ? (
                  <span className="dr-sent"><Icon n="check" size={12}/> გაგზავნილია — შესრულების მოლოდინში</span>
                ) : (
                  <>
                    <button className="dr-act" onClick={()=>onNav({ view:'task', taskId:t.uid, edit:true })}><span>რედაქტირება</span></button>
                    <button className={'dr-act primary' + (r.pct !== 100 ? ' locked' : '')}
                      aria-disabled={r.pct !== 100}
                      title={r.pct!==100 ? 'დაუსრულებელია — დააჭირე მიზეზის სანახავად' : 'დამტკიცებაზე გაგზავნა'}
                      onClick={()=>{ if (r.pct !== 100) { onToast('დაუსრულებელია — შეავსე ' + r.missing.length + ' სავალდებულო ველი: ' + r.missing.map(f=>f.label).join(', ')); return; } submit(t); }}>
                      <span>დამტკიცებაზე</span></button>
                    <button className="dr-act icon" title="დუბლირება" aria-label="დუბლირება" onClick={()=>duplicate(t)}><Icon n="copy" size={14}/></button>
                    <button className="dr-act icon danger" title={t.pendingDel ? 'წაშლის მოლოდინში — ელოდება დასტურს' : 'წაშლა'} aria-label={'წაშლა — ' + t.uid} disabled={!!t.pendingDel} onClick={()=>discard(t)}><Icon n="trash" size={14}/></button>
                  </>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};

Object.assign(window, { DraftsView, draftReadiness, DraftBoxView, DraftTicketForm, DraftTicketBanner, draftToTicket, isQuickDraft, isProjectDraft });
