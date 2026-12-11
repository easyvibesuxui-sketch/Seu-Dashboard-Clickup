// UTMS — AI workspace: inline generative-UI blocks (cards the assistant renders in the thread)
const { useState: useStateAb } = React;

const AiCard = ({ icon, title, meta, tone, children }) => (
  <section className={'aiw-card' + (tone ? ' ' + tone : '')}>
    <header>
      <span className="ic"><Icon n={icon || 'sparkle'} size={15}/></span>
      <span className="ti"><b>{title}</b>{meta ? <span>{meta}</span> : null}</span>
    </header>
    <div className="bd">{children}</div>
  </section>
);

// --- rich text: **bold** segments ---
const AiText = ({ md }) => {
  const parts = String(md).split('**');
  return <div className="aiw-bub">{parts.map((p, i) => i % 2 ? <b key={i}>{p}</b> : <span key={i}>{p}</span>)}</div>;
};

const AiNone = ({ text }) => <div className="aiw-none"><Icon n="info" size={15}/><span>{text}</span></div>;

// --- ticket rows ---
const AiRows = ({ items, onNav, empty, cap }) => {
  if (!items.length) return <AiNone text={empty || 'ჩანაწერი ვერ მოიძებნა.'}/>;
  const list = cap ? items.slice(0, cap) : items;
  return (
    <div className="aiw-rows">
      {list.map(t => (
        <button key={t.uid} className="aiw-row" onClick={() => onNav({ view: 'task', taskId: t.uid })} title={'ბარათის გახსნა — ' + t.uid}>
          <span className="sp" style={{ background: (spaceById(t.space) || {}).color }} aria-hidden="true"/>
          <span className="tx"><b>{t.title}</b><span className="mono">{t.uid}</span></span>
          <StatusPill status={t.status}/>
          <span className="pg"><span className="bar"><i style={{ width: t.progress + '%' }}/></span><em className="mono">{t.progress}%</em></span>
          <span className="go" aria-hidden="true"><Icon n="chev" size={14}/></span>
        </button>
      ))}
      {cap && items.length > cap && <div className="aiw-more mono">+ კიდევ {items.length - cap} ჩანაწერი</div>}
    </div>
  );
};

// --- risk rows ---
const AiRiskRows = ({ items, onNav }) => {
  if (!items.length) return <AiNone text="რისკის ნიშანი არ აღმოჩნდა — ყველა მაჩვენებელი ნორმაშია."/>;
  return (
    <div className="aiw-rows">
      {items.map(({ t, why, sev }) => (
        <button key={t.uid + sev} className={'aiw-row risk ' + sev} onClick={() => onNav({ view: 'task', taskId: t.uid })}>
          <span className="sv" aria-hidden="true"/>
          <span className="tx"><b>{t.title}</b><span>{why}</span></span>
          <span className="uid mono">{t.uid}</span>
          <span className="go" aria-hidden="true"><Icon n="chev" size={14}/></span>
        </button>
      ))}
    </div>
  );
};

// --- numbers ---
const AiStats = ({ items }) => (
  <div className="aiw-stats">
    {items.map((s, i) => (
      <div key={i} className="aiw-stat">
        <span className="k">{s.k}</span>
        <b className="mono">{s.v}</b>
        {s.d ? <span className="d">{s.d}</span> : null}
      </div>
    ))}
  </div>
);

const AiBars = ({ rows }) => {
  const max = Math.max(1, ...rows.map(r => r.v));
  return (
    <div className="aiw-bars">
      {rows.map((r, i) => (
        <div key={i} className="aiw-brow">
          <span className="lb">{r.k}</span>
          <span className="tr"><i style={{ width: Math.max(2, (r.v / max) * 100) + '%', background: r.c || 'var(--primary)' }}/></span>
          <em className="mono">{r.t != null ? r.t : r.v}</em>
        </div>
      ))}
    </div>
  );
};

// --- before → after diff ---
const AiDiff = ({ changes }) => (
  <div className="aiw-diff">
    {changes.map((c, i) => (
      <div key={i} className="aiw-drow">
        <span className="f">{c.label}</span>
        <span className="a mono">{c.from}</span>
        <Icon n="arrow" size={13}/>
        <span className="b mono">{c.to}</span>
      </div>
    ))}
  </div>
);

// --- action footer shared by every proposal block ---
const AiGate = ({ deny, done, doneLabel, applyLabel, onApply, onCancel, disabled, hint }) => {
  if (done) return <div className="aiw-done"><Icon n="checkc" size={15}/><span>{doneLabel || 'შესრულებულია — ჟურნალში დაფიქსირდა'}</span></div>;
  if (deny) return <div className="aiw-deny"><Icon n="ban" size={15}/><span><b>მოქმედება დახურულია.</b> {deny}</span></div>;
  return (
    <div className="aiw-gate">
      {hint ? <span className="hint">{hint}</span> : null}
      <div className="aiw-act">
        <button className="tb-btn outline sm" onClick={onCancel}>უარი</button>
        <button className="tb-btn primary sm" onClick={onApply} disabled={!!disabled}>
          <Icon n="check" size={14}/> {applyLabel || 'დადასტურება'}
        </button>
      </div>
    </div>
  );
};

// --- editable numeric proposal (KPI, budget, spent) ---
const AiNumEdit = ({ b, done, onApply, onCancel }) => {
  const [v, setV] = useStateAb(b.value);
  const step = b.step || 1;
  const fmt = (n) => b.money ? fmtMoney(n) : String(n);
  return (
    <AiCard icon={b.icon} title={b.title} meta={b.meta} tone={done ? 'ok' : null}>
      {b.changes ? <AiDiff changes={b.changes}/> : null}
      <div className="aiw-num">
        <span className="lb">{b.label}</span>
        <div className="ctl">
          <button className="st" onClick={() => setV(x => Math.max(b.min != null ? b.min : 0, +x - step))} aria-label="შემცირება" disabled={done}>−</button>
          <input type="number" value={v} disabled={done} min={b.min != null ? b.min : 0} max={b.max}
            onChange={e => setV(e.target.value === '' ? '' : +e.target.value)} aria-label={b.label}/>
          <button className="st" onClick={() => setV(x => +x + step)} aria-label="გაზრდა" disabled={done}>+</button>
          {b.unit ? <span className="un">{b.unit}</span> : null}
        </div>
        <span className="pv mono">{fmt(b.value)} → <b>{fmt(+v || 0)}</b></span>
      </div>
      {b.hint ? <p className="aiw-hint">{b.hint}</p> : null}
      <AiGate deny={b.deny} done={done} applyLabel={b.applyLabel || 'ცვლილების შენახვა'}
        onApply={() => onApply(+v || 0)} onCancel={onCancel}/>
    </AiCard>
  );
};

// --- plain confirm with a diff ---
const AiConfirm = ({ b, done, onApply, onCancel }) => (
  <AiCard icon={b.icon} title={b.title} meta={b.meta} tone={done ? 'ok' : b.tone}>
    {b.body ? <p className="aiw-p">{b.body}</p> : null}
    {b.changes ? <AiDiff changes={b.changes}/> : null}
    {b.list ? <ul className="aiw-list">{b.list.map((x, i) => <li key={i}><span>{x[0]}</span><em className="mono">{x[1]}</em></li>)}</ul> : null}
    {b.warn ? <div className="aiw-warn"><Icon n="flag" size={14}/><span>{b.warn}</span></div> : null}
    <AiGate deny={b.deny} done={done} applyLabel={b.applyLabel} doneLabel={b.doneLabel} onApply={() => onApply()} onCancel={onCancel}/>
  </AiCard>
);

// --- option picker proposal (status, owner, format…) ---
const AiPick = ({ b, done, onApply, onCancel }) => {
  const [sel, setSel] = useStateAb(b.value);
  return (
    <AiCard icon={b.icon} title={b.title} meta={b.meta} tone={done ? 'ok' : null}>
      {b.body ? <p className="aiw-p">{b.body}</p> : null}
      <div className="aiw-opts" role="radiogroup" aria-label={b.title}>
        {b.options.map(o => (
          <button key={o.v} className={'aiw-opt' + (sel === o.v ? ' on' : '')} role="radio" aria-checked={sel === o.v}
            disabled={done} onClick={() => setSel(o.v)}>
            {o.dot ? <span className="d" style={{ background: o.dot }}/> : null}
            <span className="tx"><b>{o.label}</b>{o.sub ? <span>{o.sub}</span> : null}</span>
            {sel === o.v ? <Icon n="check" size={14}/> : null}
          </button>
        ))}
      </div>
      <AiGate deny={b.deny} done={done} applyLabel={b.applyLabel} onApply={() => onApply(sel)} onCancel={onCancel}/>
    </AiCard>
  );
};

// --- create-task form ---
const AiTaskForm = ({ b, done, onApply, onCancel }) => {
  const [d, setD] = useStateAb(b.init);
  const set = (k, v) => setD(x => Object.assign({}, x, { [k]: v }));
  const clash = d.owner === d.curator;
  const bad = !String(d.title).trim() || clash;
  return (
    <AiCard icon="plus" title={b.title || 'ახალი ამოცანა — შემოთავაზებული ბარათი'} meta={b.meta} tone={done ? 'ok' : null}>
      {b.note ? <p className="aiw-p">{b.note}</p> : null}
      <div className="aiw-form">
        <div className="field-group">
          <label htmlFor="aif-t">დასახელება *</label>
          <input id="aif-t" value={d.title} disabled={done} onChange={e => set('title', e.target.value)} placeholder="მაგ. ზაფხულის სკოლა — Applied Statistics"/>
        </div>
        <div className="field-group">
          <label htmlFor="aif-d">აღწერა</label>
          <textarea id="aif-d" rows="3" value={d.desc} disabled={done} onChange={e => set('desc', e.target.value)}/>
        </div>
        <div className="field-row-2">
          <div className="field-group">
            <label htmlFor="aif-s">სამუშაო სივრცე *</label>
            <USelect id="aif-s" value={d.space} disabled={done} onChange={e => set('space', e.target.value)}>
              {UTMS_SPACES.map(s => <option key={s.id} value={s.id}>{s.id} — {s.name}</option>)}
            </USelect>
          </div>
          <div className="field-group">
            <label htmlFor="aif-o">შემსრულებელი *</label>
            <USelect id="aif-o" value={d.owner} disabled={done} onChange={e => set('owner', e.target.value)}>
              {UTMS_USERS.map(u => <option key={u.id} value={u.id}>{u.name}</option>)}
            </USelect>
          </div>
        </div>
        <div className="field-row-2">
          <div className="field-group">
            <label htmlFor="aif-c">კურატორი *</label>
            <USelect id="aif-c" value={d.curator} disabled={done} onChange={e => set('curator', e.target.value)}>
              {UTMS_USERS.map(u => <option key={u.id} value={u.id}>{u.name} · {roleKa(u.role)}</option>)}
            </USelect>
          </div>
          <div className="field-group">
            <label htmlFor="aif-b">ბიუჯეტი (₾)</label>
            <input id="aif-b" type="number" min="0" value={d.budget} disabled={done} onChange={e => set('budget', +e.target.value)}/>
          </div>
        </div>
        <div className="field-row-2">
          <div className="field-group">
            <label htmlFor="aif-st">დაწყება *</label>
            <input id="aif-st" type="date" value={d.start} disabled={done} onChange={e => set('start', e.target.value)}/>
          </div>
          <div className="field-group">
            <label htmlFor="aif-en">დასრულება *</label>
            <input id="aif-en" type="date" value={d.end} disabled={done} onChange={e => set('end', e.target.value)}/>
          </div>
        </div>
        <div className="field-row-2">
          <div className="field-group">
            <label htmlFor="aif-kl">KPI დასახელება</label>
            <input id="aif-kl" value={d.kpiLabel} disabled={done} onChange={e => set('kpiLabel', e.target.value)} placeholder="მაგ. მონაწილე"/>
          </div>
          <div className="field-group">
            <label htmlFor="aif-kt">KPI სამიზნე</label>
            <input id="aif-kt" type="number" min="0" value={d.kpiTarget} disabled={done} onChange={e => set('kpiTarget', +e.target.value)}/>
          </div>
        </div>
        <div className="field-group">
          <label htmlFor="aif-tg">თეგები (მძიმით)</label>
          <input id="aif-tg" value={d.tags} disabled={done} onChange={e => set('tags', e.target.value)}/>
        </div>
      </div>
      {clash && !done ? <div className="aiw-warn"><Icon n="ban" size={14}/><span>შემსრულებელი და კურატორი ერთი პირი ვერ იქნება — შეცვალე ერთი მათგანი.</span></div> : null}
      <AiGate deny={b.deny} done={done} disabled={bad} applyLabel="შენახვა პროექტად"
        doneLabel="დრაფტი შექმნილია — იხ. „პროექტები“" hint="ჩანაწერი გადადის „პროექტებში“ და ანგარიშგებაში არ აისახება დამტკიცებამდე."
        onApply={() => onApply(d)} onCancel={onCancel}/>
    </AiCard>
  );
};

// --- capability catalog ---
const AiCaps = ({ items, onPick, title, meta }) => (
  <AiCard icon="sparkle" title={title} meta={meta}>
    <div className="aiw-caps">
      {items.map(c => (
        <button key={c.id} className="aiw-cap" onClick={() => onPick(c.ex)}>
          <span className="ic"><Icon n={c.icon} size={15}/></span>
          <span className="tx"><b>{c.title}</b><span>{c.ex}</span></span>
        </button>
      ))}
    </div>
  </AiCard>
);

// --- role / access switch ---
const AiRoles = ({ b, onPick, role }) => (
  <AiCard icon="user" title={b.title || 'როლი და წვდომის დონე'} meta="RBAC — spec §3">
    <div className="aiw-opts">
      {UTMS_ROLE_ORDER.map(r => {
        const p = permsOf(r);
        return (
          <button key={r} className={'aiw-opt' + (r === role ? ' on' : '')} onClick={() => onPick(r)}>
            <span className={'rk' + (p.scope ? ' can' : '')}><Icon n={p.scope ? 'pencil' : 'ban'} size={13}/></span>
            <span className="tx"><b>{p.label}</b><span>{p.note}</span></span>
            {r === role ? <Icon n="check" size={14}/> : null}
          </button>
        );
      })}
    </div>
  </AiCard>
);

// --- navigation chips ---
const AiLinks = ({ items }) => (
  <div className="aiw-links">
    {items.map((l, i) => (
      <button key={i} className="aiw-link" onClick={l.go}><Icon n={l.icon || 'arrow'} size={13}/>{l.label}</button>
    ))}
  </div>
);

// --- receipt with undo ---
const AiReceipt = ({ b, entry, onUndo, onNav }) => (
  <section className={'aiw-card receipt' + (entry && entry.undone ? ' undone' : '')}>
    <header>
      <span className="ic"><Icon n={entry && entry.undone ? 'revert' : 'checkc'} size={15}/></span>
      <span className="ti"><b>{entry && entry.undone ? 'გაუქმებულია — ' + b.title : b.title}</b><span>{(entry && entry.at) || ''} · ჟურნალში ჩაიწერა</span></span>
    </header>
    <div className="bd">
      {b.lines && b.lines.length ? <ul className="aiw-list">{b.lines.map((x, i) => <li key={i}><span>{x[0]}</span><em className="mono">{x[1]}</em></li>)}</ul> : null}
      <div className="aiw-act">
        {b.taskId ? <button className="tb-btn outline sm" onClick={() => onNav({ view: 'task', taskId: b.taskId })}><Icon n="link" size={13}/> ბარათის გახსნა</button> : null}
        {entry && !entry.undone && entry.revert
          ? <button className="tb-btn outline sm" onClick={() => onUndo(entry.id)}><Icon n="revert" size={13}/> გაუქმება</button>
          : null}
      </div>
    </div>
  </section>
);

Object.assign(window, {
  AiCard, AiText, AiNone, AiRows, AiRiskRows, AiStats, AiBars, AiDiff, AiGate,
  AiNumEdit, AiConfirm, AiPick, AiTaskForm, AiCaps, AiRoles, AiLinks, AiReceipt,
});
