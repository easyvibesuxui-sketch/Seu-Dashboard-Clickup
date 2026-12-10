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

const DraftsView = ({ onNav, onToast }) => {
  const [scope, setScope] = useStateD('all');
  const [sort, setSort] = useStateD('updated');
  const [src, setSrc] = useStateD('all');
  const [removed, setRemoved] = useStateD([]);
  const [sent, setSent] = useStateD([]);
  const [, setBump] = useStateD(0);

  let drafts = UTMS_TASKS.filter(t => t.status === 'draft' && !t.deleted && !removed.includes(t.uid));
  if (scope === 'mine') drafts = drafts.filter(t => t.owner === 'u1' || t.curator === 'u1' || (t.stakeholders || []).includes('u1'));
  const srcBase = drafts;
  if (src !== 'all') drafts = drafts.filter(t => srcMatch(src, t));
  drafts = [...drafts].sort((a, b) => sort === 'ready'
    ? draftReadiness(b).pct - draftReadiness(a).pct
    : (b.draft?.updated || '').localeCompare(a.draft?.updated || ''));

  const ready = drafts.filter(t => draftReadiness(t).pct === 100 && !sent.includes(t.uid));
  const submit = (t) => { setSent(s => [...s, t.uid]); onToast(`${t.uid} გაიგზავნა დამტკიცებაზე`); };
  const discard = (t) => { setRemoved(r => [...r, t.uid]); onToast(`${t.uid} წაიშალა პროექტებიდან`); };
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
          <div className="tabs" role="group" aria-label="ხედის მოცულობა">
            <button className="tab" aria-pressed={scope==='mine'} onClick={()=>setScope('mine')}><Icon n="user" size={14}/> ჩემი</button>
            <button className="tab" aria-pressed={scope==='all'} onClick={()=>setScope('all')}><Icon n="users" size={14}/> გუნდი</button>
          </div>
        </div>
      </div>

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
                <span className="mono" style={{ marginLeft: 'auto', fontSize: 11, color: 'var(--muted-2)' }}>{srcBase.filter(t => srcMatch(o.k, t)).length}</span>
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
            <div className={'dr-card'+(isSent?' sent':'')} key={t.uid}>
              <div className="dr-top">
                <span className="dr-id">{t.uid}</span>
                <span className="dr-upd">{t.draft?.updated || '—'}</span>
              </div>
              <button className="dr-title" onClick={()=>onNav({ view:'task', taskId:t.uid })}><AiMark t={t}/>{t.title}</button>
              <div className="dr-meta">
                <span className="pill gray"><span className="pdot" style={{ background: sp.color }}/>{sp.name}</span>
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
                    <button className="dr-act icon danger" title="წაშლა" aria-label="წაშლა" onClick={()=>discard(t)}><Icon n="trash" size={14}/></button>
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

Object.assign(window, { DraftsView, draftReadiness });
