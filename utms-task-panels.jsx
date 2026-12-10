// UTMS — Task detail interactive panels: status editing, KPI, description, attachments (upload + rename), comments, activity log
const { useState: useStateT, useRef: useRefT } = React;

const ME = 'u1';
const nowLabel = () => {
  const d = new Date();
  return `${String(d.getDate()).padStart(2,'0')}.${String(d.getMonth()+1).padStart(2,'0')}.${d.getFullYear()} · ${String(d.getHours()).padStart(2,'0')}:${String(d.getMinutes()).padStart(2,'0')}`;
};
let TSEQ = 0;
const tuid = (p) => p + '-' + (++TSEQ) + '-' + Date.now().toString(36);
const fmtSize = (b) => b >= 1048576 ? (b/1048576).toFixed(1) + ' MB' : Math.max(1, Math.round(b/1024)) + ' KB';

// one-time seed of the mutable per-task collections
function seedTask(t) {
  // KPI records: the ticket's primary KPI is kpis[0]; extra indicators may be added in edit mode
  if (!t.kpis) t.kpis = [Object.assign({ id: tuid('k') }, t.kpi)];
  t.kpi = t.kpis[0];
  if (t.__seeded) return t;
  t.comments = t.comments || (t.uid === 'FAC-2025-0184' ? [
    { id: tuid('c'), u: 'u4', at: 'დღეს · 12:30', x: 'Call for Papers-ის ვადა საჭიროებს გადახედვას. გთხოვ, წარმოადგინო ფორმალური CR.' },
    { id: tuid('c'), u: 'u2', at: 'გუშინ · 09:15', x: 'გასაგებია, CR გავგზავნი დღეს — AI-ის შემოთავაზების გათვალისწინებით.' },
  ] : []);
  t.files = t.files || (t.uid === 'FAC-2025-0184' ? [
    { id: tuid('f'), name: 'conference-cfp.pdf', size: 284000, by: 'u2', at: '02.08.2026 · 10:12', ver: 1, note: 'Call for Papers-ის საბოლოო ტექსტი — ინგლისური ვერსია, დასამტკიცებლად.', history: [] },
    { id: tuid('f'), name: 'budget-v2.xlsx', size: 61000, by: 'u3', at: '03.08.2026 · 16:40', ver: 3, note: 'ბიუჯეტი დაზუსტდა სამივლინებო ხარჯების ჩათვლით.', history: [
      { ver: 2, name: 'budget-v2.xlsx', size: 58000, by: 'u3', at: '02.08.2026 · 09:20', note: 'დაემატა კვების ხარჯების ხაზი.' },
      { ver: 1, name: 'budget-v2.xlsx', size: 52000, by: 'u2', at: '28.07.2026 · 15:02', note: 'პირველადი ბიუჯეტის პროექტი.' },
    ] },
    { id: tuid('f'), name: 'program-draft.docx', size: 128000, by: 'u4', at: '05.08.2026 · 11:05', ver: 1, note: 'პროგრამის სამუშაო ვერსია — სესიების თანმიმდევრობა შესათანხმებელია.', history: [] },
  ] : []);
  t.log = t.log || [
    { id: tuid('l'), who: t.owner, text: `განაახლა KPI: ${Math.max(0, t.kpi.current-1)} → ${t.kpi.current}`, at: 'დღეს · 14:22' },
    { id: tuid('l'), who: t.curator, text: 'დაამატა კომენტარი', at: 'გუშინ · 11:08' },
    { id: tuid('l'), who: 'ai', text: 'შემოგვთავაზა გრაფიკის კორექტირება', at: '2 დღის წინ · 09:14' },
    { id: tuid('l'), who: 'sys', text: 'სტატუსი → ' + UTMS_STATUS[t.status].label, at: '3 დღის წინ · 08:00' },
  ];
  t.__seeded = true;
  return t;
}
const logAdd = (t, who, text) => { (t.log = t.log || []).unshift({ id: tuid('l'), who, text, at: nowLabel() }); };

// ---------- status ----------
// edit mode: the full "სტატუსი:" dropdown; view mode: the status pill itself opens the same menu,
// so the status can be changed by hand without turning edit mode on (only for people who may edit the card)
const StatusEditor = ({ t, onChange, onToast, edit, canChange }) => {
  const [open, setOpen] = useStateT(false);
  const keys = Object.keys(UTMS_STATUS).filter(k => k !== 'draft');
  const apply = (k) => {
    if (k === t.status) return;
    const prev = UTMS_STATUS[t.status].label;
    t.status = k;
    if (k === 'approved') { t.progress = 100; t.approvedAt = arToday(); t.rollupOff = false; }
    else { t.approvedAt = null; }
    logAdd(t, ME, `სტატუსი: ${prev} → ${UTMS_STATUS[k].label}`);
    rollupApprovals();
    onChange(); onToast && onToast('სტატუსი განახლდა — ' + UTMS_STATUS[k].label);
  };
  const rows = (close) => (<>
    <div className="drop-h">სტატუსის შეცვლა</div>
    {keys.map(k => (
      <DropRow key={k} selected={t.status === k} onClick={() => { close(); apply(k); }}>
        <span className="st-dot" style={{ '--sc': UTMS_STATUS[k].dot }}/>
        <span>{k === t.status ? statusOf(t).label : UTMS_STATUS[k].label}</span>
      </DropRow>
    ))}
  </>);
  if (edit) return (
    <Dropdown icon="flag" active width={270} label={<span>სტატუსი: <b>{UTMS_STATUS[t.status].label}</b></span>}>
      {rows}
    </Dropdown>
  );
  const m = statusOf(t);
  if (!canChange) return <span className={'pill ' + m.pill}><span className="st-dot" style={{ '--sc': m.dot }}/>{m.label}</span>;
  return (
    <span className="st-menu">
      <button className={'pill ' + m.pill + ' st-btn'} aria-haspopup="listbox" aria-expanded={open}
        title="სტატუსის შეცვლა — რედაქტირების რეჟიმის გარეშე" onClick={() => setOpen(!open)}>
        <span className="st-dot" style={{ '--sc': m.dot }}/>{m.label}<Icon n={open ? 'chevUp' : 'chevDown'} size={12}/>
      </button>
      {open && (<>
        <div className="scrim-inv" onClick={() => setOpen(false)}/>
        <div className="drop" role="listbox" style={{ minWidth: 270 }}>{rows(() => setOpen(false))}</div>
      </>)}
    </span>
  );
};

// ---------- inline editable primitives ----------
const InlineEdit = ({ value, display, type = 'text', suffix, min, onSave, label, wide }) => {
  const [edit, setEdit] = useStateT(false);
  const [v, setV] = useStateT(value);
  if (!edit) return (
    <button className="inline-ed" onClick={() => { setV(value); setEdit(true); }} title={label + ' — რედაქტირება'}>
      <span className={(type === 'number' || type === 'date') && display == null ? 'mono' : undefined}>{display != null ? display : value}{suffix}</span>
      <Icon n="pencil" size={12}/>
    </button>
  );
  const commit = () => { setEdit(false); if (String(v) !== String(value)) onSave(type === 'number' ? +v : v); };
  return (
    <span className="inline-ed-on" style={wide ? { width: '100%' } : null}>
      <input autoFocus type={type} min={min} value={v} aria-label={label}
        onChange={e => setV(e.target.value)}
        onKeyDown={e => { if (e.key === 'Enter') commit(); if (e.key === 'Escape') setEdit(false); }}/>
      <button className="ie-ok" onClick={commit} aria-label="შენახვა"><Icon n="check" size={13}/></button>
      <button className="ie-no" onClick={() => setEdit(false)} aria-label="გაუქმება"><Icon n="x" size={13}/></button>
    </span>
  );
};

// ---------- auto-save field (commits on blur — spec: focus loss = save) ----------
const AutoField = ({ value, type = 'text', label, min, options, rows, mono, wide, size, placeholder, onSave }) => {
  const [v, setV] = useStateT(value);
  const [flash, setFlash] = useStateT(false);
  const tm = useRefT(null);
  React.useEffect(() => { setV(value); }, [value]);
  React.useEffect(() => () => clearTimeout(tm.current), []);
  const commit = (nv) => {
    const cur = nv === undefined ? v : nv;
    if (String(cur) === String(value)) return;
    onSave(type === 'number' ? (+cur || 0) : cur);
    setFlash(true);
    clearTimeout(tm.current);
    tm.current = setTimeout(() => setFlash(false), 1600);
  };
  const cls = 'auto-f' + (mono || type === 'number' || type === 'date' ? ' mono' : '') + (size ? ' ' + size : '');
  const selRef = useRefT(null);
  React.useEffect(() => {
    const el = selRef.current; if (!el) return;
    // keep the markup in sync with the live selection (screenshots/print read attributes)
    Array.from(el.options).forEach(o => { if (o.value === String(v)) o.setAttribute('selected', ''); else o.removeAttribute('selected'); });
  });
  let field;
  if (options) field = (
    <select ref={selRef} className={cls} value={v} aria-label={label}
      onChange={e => { setV(e.target.value); commit(e.target.value); }} onBlur={() => commit()}>
      {options.map(o => <option key={o.v} value={o.v}>{o.t}</option>)}
    </select>
  );
  else if (rows) field = (
    <textarea className={cls} rows={rows} value={v} aria-label={label} placeholder={placeholder}
      onChange={e => setV(e.target.value)} onBlur={() => commit()}
      onKeyDown={e => { if (e.key === 'Escape') { setV(value); e.target.blur(); } }}/>
  );
  else field = (
    <input className={cls} type={type} min={min} value={v} aria-label={label} placeholder={placeholder}
      onChange={e => setV(e.target.value)} onBlur={() => commit()}
      onKeyDown={e => { if (e.key === 'Enter') e.target.blur(); if (e.key === 'Escape') { setV(value); e.target.blur(); } }}/>
  );
  return (
    <span className={'auto-w' + (wide ? ' wide' : '')}>
      {field}
      {flash && <span className="saved-chip"><Icon n="check" size={11}/>შენახულია</span>}
    </span>
  );
};

const TitleEdit = ({ t, onChange, onToast, edit }) => {
  if (edit) return (
    <><div className="td-title-auto">
      <AutoField value={t.title} rows={2} wide label="სათაური" onSave={(nv) => {
        const val = String(nv).trim(); if (!val) return;
        t.title = val; logAdd(t, ME, 'განაახლა სათაური'); onChange();
      }}/>
    </div></>
  );
  return <><h1 className="td-title"><span>{t.title}</span></h1></>;
};

const LegacyTitleEdit = ({ t, onChange, onToast }) => {
  const [edit, setEdit] = useStateT(false);
  const [v, setV] = useStateT(t.title);
  if (!edit) return (
    <><h1 className="td-title">
      <span onDoubleClick={() => { setV(t.title); setEdit(true); }}>{t.title}</span>
      <button className="td-title-btn" onClick={() => { setV(t.title); setEdit(true); }} title="სათაური — რედაქტირება" aria-label="სათაურის რედაქტირება"><Icon n="pencil" size={13}/></button>
    </h1></>
  );
  const commit = () => {
    const nv = v.trim();
    setEdit(false);
    if (!nv || nv === t.title) return;
    t.title = nv; logAdd(t, ME, 'განაახლა სათაური');
    onChange(); onToast && onToast('სათაური შენახულია');
  };
  return (
    <div className="td-title-ed">
      <textarea autoFocus rows={2} value={v} aria-label="სათაური"
        onChange={e => setV(e.target.value)}
        onKeyDown={e => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); commit(); } if (e.key === 'Escape') setEdit(false); }}/>
      <div className="td-title-acts">
        <button className="tb-btn outline sm" onClick={() => setEdit(false)}>გაუქმება</button>
        <button className="tb-btn primary sm" onClick={commit}><Icon n="check" size={13}/> შენახვა</button>
      </div>
    </div>
  );
};

const DescEditor = ({ t, onChange, onToast, edit }) => {
  if (edit) return (
    <section className="td-desc">
      <h4><span>აწერა</span><span className="auto-hint mono">ავტოშენახვა ფოკუსიდან გასვლისას</span></h4>
      <AutoField value={t.desc || ''} rows={5} wide label="აწერა" placeholder="აწერა, მოსალოდნელი შედეგები…"
        onSave={(nv) => { t.desc = String(nv).trim(); logAdd(t, ME, 'განაახლა აწერა'); onChange(); }}/>
    </section>
  );
  return (
    <section className="td-desc">
      <h4><span>აწერა</span></h4>
      <p>{t.desc || '—'}</p>
    </section>
  );
};

const LegacyDescEditor = ({ t, onChange, onToast }) => {
  const [edit, setEdit] = useStateT(false);
  const [v, setV] = useStateT(t.desc || '');
  return (
    <section className="td-desc">
      <h4><span>აღწერა</span>
        {!edit && <button className="tb-btn outline sm" onClick={() => { setV(t.desc || ''); setEdit(true); }}><Icon n="pencil" size={12}/> რედაქტირება</button>}
      </h4>
      {edit ? (
        <div className="field-group">
          <textarea autoFocus rows={5} value={v} onChange={e => setV(e.target.value)} aria-label="აღწერა"/>
          <div style={{ display: 'flex', gap: 8, justifyContent: 'flex-end' }}>
            <button className="tb-btn outline sm" onClick={() => setEdit(false)}>გაუქმება</button>
            <button className="tb-btn primary sm" onClick={() => {
              t.desc = v.trim(); setEdit(false); logAdd(t, ME, 'განაახლა აღწერა');
              onChange(); onToast && onToast('აღწერა შენახულია');
            }}><Icon n="check" size={13}/> შენახვა</button>
          </div>
        </div>
      ) : <p>{t.desc || '—'}</p>}
    </section>
  );
};

// ---------- attachments ----------
const AttachmentsCard = ({ t, onChange, onToast, edit }) => {
  const inputRef = useRefT(null);
  const [drawer, setDrawer] = useStateT(false);
  const [file, setFile] = useStateT(null);
  const [label, setLabel] = useStateT('');
  const [note, setNote] = useStateT('');
  const [editId, setEditId] = useStateT(null); // null = ახალი დანართი
  const [openHist, setOpenHist] = useStateT(null);
  const [openMenu, setOpenMenu] = useStateT(null);
  const uid = React.useId();
  const fid = (k) => 'up-' + k + uid;

  const extOf = (n) => (n.includes('.') ? n.split('.').pop().toLowerCase() : 'file');
  const pick = (e) => {
    const f = (e.target.files || [])[0];
    e.target.value = '';
    if (!f) return;
    setFile(f);
    if (!label.trim()) setLabel(f.name.replace(/\.[^.]+$/, ''));
  };
  const close = () => { setDrawer(false); setFile(null); setLabel(''); setNote(''); setEditId(null); };
  const openNew = () => { setEditId(null); setFile(null); setLabel(''); setNote(''); setDrawer(true); };
  const openEdit = (f) => { setEditId(f.id); setFile(null); setLabel(f.name.replace(/\.[^.]+$/, '')); setNote(f.note || ''); setDrawer(true); };
  const edited = editId ? t.files.find(x => x.id === editId) : null;
  React.useEffect(() => {
    if (!drawer) return;
    const esc = (e) => { if (e.key === 'Escape') close(); };
    window.addEventListener('keydown', esc);
    return () => window.removeEventListener('keydown', esc);
  }, [drawer]);
  const valid = (editId ? !!label.trim() : !!file) && note.trim().length >= 3;
  const submit = () => {
    if (!valid) return;
    const src = file ? file.name : (edited ? edited.name : '');
    const base = label.trim() || src.replace(/\.[^.]+$/, '');
    const name = /\.[^.]+$/.test(base) ? base : base + '.' + extOf(src);
    if (edited) {
      const old = edited.name;
      if (file) {
        edited.history = [{ ver: edited.ver || 1, name: old, size: edited.size, by: edited.by, at: edited.at, note: edited.note, url: edited.url }, ...(edited.history || [])];
        edited.ver = (edited.ver || 1) + 1;
        edited.size = file.size; edited.url = URL.createObjectURL(file); edited.by = ME; edited.at = nowLabel();
      }
      edited.name = name;
      edited.note = note.trim();
      logAdd(t, ME, file ? `ატვირთა ახალი ვერსია v${edited.ver} — ${name}` : `განაახლა დანართის მონაცემები — ${name}`);
      close();
      onChange(); onToast && onToast(file ? `${name} — ვერსია v${edited.ver}` : 'დანართი განახლდა — ' + name);
      return;
    }
    t.files.unshift({ id: tuid('f'), name, size: file.size, by: ME, at: nowLabel(), url: URL.createObjectURL(file), ver: 1, note: note.trim(), history: [] });
    logAdd(t, ME, 'ატვირთა ფაილი — ' + name + ' (v1)');
    close();
    onChange(); onToast && onToast('ფაილი ატვირთულია — ' + name);
  };

  return (
    <div className="card">
      <div className="card-h">
        <h3>დანართები</h3>
        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          <span className="sub">{t.files.length} ფაილი</span>
          {edit && <button className="tb-btn outline" onClick={openNew}><Icon n="plus" size={13}/> დამატება</button>}
        </div>
      </div>
      <div className="card-b" style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
        {t.files.length === 0 && <p className="side-empty">დანართი ჯერ არ არის</p>}

        {t.files.map(f => (
          <React.Fragment key={f.id}>
          <div className="file-row">
            <span className="ext mono">{extOf(f.name).toUpperCase()}</span>
            <span className="nm">
              <span className="fn-w">
                <span className="fn" tabIndex={0}>{f.name}</span>
                <span className="fn-tip" role="tooltip">
                  <b>აღწერა</b>
                  <span className="tx">{f.note || '—'}</span>
                  <span className="mono mt">ვერსია v{f.ver || 1} · ატვირთა {userById(f.by) ? userById(f.by).name : '—'} · {f.at}</span>
                </span>
              </span>
              <span className="fm mono">{fmtSize(f.size)} · {userById(f.by) ? userById(f.by).initials : '—'} · ატვირთვა: {f.at}</span>
            </span>
            <span className="acts">
              <button className={'vchip mono' + (openHist === f.id ? ' on' : '')} onClick={() => setOpenHist(openHist === f.id ? null : f.id)}
                aria-label="ვერსიების ისტორია" title={(f.history || []).length ? `ვერსიების ისტორია — ${(f.history || []).length + 1} ვერსია` : 'ერთადერთი ვერსია'}>v{f.ver || 1}</button>
              <span className="fm-menu-wrap">
                <button className={openMenu === f.id ? 'act' : ''} onClick={() => setOpenMenu(openMenu === f.id ? null : f.id)}
                  aria-label="მოქმედებები" title="მოქმედებები" aria-haspopup="true" aria-expanded={openMenu === f.id}><Icon n="dots" size={14}/></button>
                {openMenu === f.id && (
                  <>
                    <div className="scrim-inv" onClick={() => setOpenMenu(null)}/>
                    <div className="drop right fm-menu">
                      <button className="nav-item" hidden={!edit} onClick={() => { setOpenMenu(null); openEdit(f); }}>
                        <span className="ico"><Icon n="pencil" size={14}/></span><span>რედაქტირება</span>
                      </button>
                      {f.url
                        ? <a className="nav-item" href={f.url} download={f.name} onClick={() => setOpenMenu(null)}>
                            <span className="ico"><Icon n="download" size={14}/></span><span>ჩამოტვირთვა</span>
                          </a>
                        : <button className="nav-item" onClick={() => { setOpenMenu(null); onToast && onToast('დემო ფაილი — ჩამოტვირთვა მიუწვდომელია'); }}>
                            <span className="ico"><Icon n="download" size={14}/></span><span>ჩამოტვირთვა</span>
                          </button>}
                      <button className="nav-item danger" hidden={!edit} onClick={() => {
                        setOpenMenu(null);
                        t.files = t.files.filter(x => x.id !== f.id);
                        logAdd(t, ME, 'წაშალა ფაილი — ' + f.name);
                        onChange(); onToast && onToast('ფაილი წაშლილია');
                      }}>
                        <span className="ico"><Icon n="trash" size={14}/></span><span>წაშლა</span>
                      </button>
                    </div>
                  </>
                )}
              </span>
            </span>
          </div>
          {openHist === f.id && (
            <div className="fver-list">
              <div className="fver cur">
                <span className="mono v">v{f.ver || 1}</span>
                <span className="c"><b>მიმდინარე</b><span className="n">{f.note || '—'}</span></span>
                <span className="mono m">{userById(f.by) ? userById(f.by).initials : '—'} · {f.at} · {fmtSize(f.size)}</span>
              </div>
              {(f.history || []).map(h => (
                <div className="fver" key={f.id + '-v' + h.ver}>
                  <span className="mono v">v{h.ver}</span>
                  <span className="c"><span className="n">{h.note || '—'}</span></span>
                  <span className="mono m">{userById(h.by) ? userById(h.by).initials : '—'} · {h.at} · {fmtSize(h.size)}</span>
                </div>
              ))}
              {(f.history || []).length === 0 && <p className="fver-empty mono">წინა ვერსიები არ არის — ფაილი ერთხელ აიტვირთა</p>}
            </div>
          )}
          </React.Fragment>
        ))}
      </div>

      <div className={'modal-overlay' + (drawer ? ' show' : '')} {...(drawer ? {} : { inert: '', 'aria-hidden': 'true' })}
        onClick={e => { if (e.target.classList.contains('modal-overlay')) close(); }}>
        <div className="modal" role="dialog" aria-modal="true" aria-label={edited ? 'დანართის რედაქტირება' : 'დანართის დამატება'}>
          <div className="modal-h">
            <div className="ti">
              <span style={{ width: 34, height: 34, borderRadius: 10, background: 'var(--primary-soft)', color: 'var(--primary)', display: 'flex', alignItems: 'center', justifyContent: 'center', flex: 'none' }}><Icon n="folder" size={17}/></span>
              <div><h2>{edited ? 'დანართის რედაქტირება' : 'დანართის დამატება'}</h2><span className="sub">{t.uid}</span></div>
            </div>
            <button className="x" onClick={close} aria-label="დახურვა"><Icon n="x" size={17}/></button>
          </div>

          <div className="modal-b nt-body">
            <DSec icon="msg" title="ინფორმაცია" sub="სახელი და აღწერა">
            <div className="field-group">
              <label htmlFor={fid('name')}>ფაილის სახელი *</label>
              <input id={fid('name')} value={label} onChange={e => setLabel(e.target.value)} placeholder="მაგ. ბრძანება N142"
                onKeyDown={e => { if (e.key === 'Enter') submit(); }}/>
              <span className="up-meta mono">{'.' + extOf(file ? file.name : (edited ? edited.name : 'file')) + ' გაფართოება დაემატება ავტომატურად'}</span>
            </div>

            <div className="field-group">
              <label htmlFor={fid('note')}>აღწერა (კომენტარი) *</label>
              <textarea id={fid('note')} value={note} rows={3} onChange={e => setNote(e.target.value)}
                placeholder={edited ? 'რა შეიცვალა ამ ვერსიაში…' : 'რას შეიცავს ფაილი, რისთვის აიტვირთა…'}/>
              <span className="up-meta mono">{note.trim().length < 3 ? 'სავალდებულო — მინიმუმ 3 სიმბოლო' : 'აღწერა გამოჩნდება ფაილის სახელზე კურსორის მიყვანისას'}</span>
            </div>
            </DSec>

            <DSec icon="folder" title="ფაილი" sub="PDF, DOCX, XLSX, JPG — მაქს. 25 MB">
            <div className="field-group">
              <span className="fld-label">{edited ? 'ფაილი — ახალი ვერსიის ატვირთვა (არასავალდებულო)' : 'ფაილი *'}</span>
              <input ref={inputRef} type="file" onChange={pick} style={{ display: 'none' }} aria-hidden="true" tabIndex={-1}/>
              {file ? (
                <div className="up-row">
                  <span className="ext mono">{extOf(file.name).toUpperCase()}</span>
                  <span className="nm" style={{ flex: 1, minWidth: 0, display: 'flex', flexDirection: 'column', gap: 2 }}>
                    <span className="fn" style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{file.name}</span>
                    <span className="up-meta mono">{fmtSize(file.size)}</span>
                  </span>
                  <button className="ie-no" onClick={() => setFile(null)} aria-label="ფაილის მოხსნა"><Icon n="x" size={13}/></button>
                </div>
              ) : edited ? (
                <div className="up-row">
                  <span className="ext mono">{extOf(edited.name).toUpperCase()}</span>
                  <span className="nm" style={{ flex: 1, minWidth: 0, display: 'flex', flexDirection: 'column', gap: 2 }}>
                    <span className="fn" style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{edited.name}</span>
                    <span className="up-meta mono">{fmtSize(edited.size)} · {edited.at}</span>
                  </span>
                  <button className="tb-btn outline" onClick={() => inputRef.current && inputRef.current.click()}>ახალი ვერსია</button>
                </div>
              ) : (
                <button className="up-drop" onClick={() => inputRef.current && inputRef.current.click()}>
                  <Icon n="download" size={16}/><span>ფაილის არჩევა</span>
                  <span className="hint">PDF, DOCX, XLSX, JPG — მაქს. 25 MB</span>
                </button>
              )}
            </div>
            </DSec>
          </div>

          <div className="modal-f">
            <button className="tb-btn outline" onClick={close}>გაუქმება</button>
              <button className="tb-btn primary" style={{ marginLeft:'auto' }} disabled={!valid} onClick={submit}>{edited ? (file ? 'ვერსიის შენახვა (v' + ((edited.ver || 1) + 1) + ')' : 'შენახვა') : 'ატვირთვა'}</button>
          </div>
        </div>
      </div>
    </div>
  );
};

// ---------- comments ----------
const CommentsBody = ({ t, onChange, onToast }) => {
  const [draft, setDraft] = useStateT('');
  const [edit, setEdit] = useStateT(null); // {id, x}
  const add = () => {
    const x = draft.trim(); if (!x) return;
    t.comments.unshift({ id: tuid('c'), u: ME, at: nowLabel(), x });
    logAdd(t, ME, 'დაამატა კომენტარი');
    setDraft(''); onChange(); onToast && onToast('კომენტარი დამატებულია');
  };
  return (
    <React.Fragment>
        <div className="cmt-new">
          <Avatar user={ME}/>
          <textarea value={draft} onChange={e => setDraft(e.target.value)} rows={2} placeholder="დაწერე კომენტარი… (⌘/Ctrl + Enter — გაგზავნა)"
            aria-label="ახალი კომენტარი"
            onKeyDown={e => { if (e.key === 'Enter' && (e.metaKey || e.ctrlKey)) add(); }}/>
          <button className="tb-btn primary sm" disabled={!draft.trim()} onClick={add} aria-label="კომენტარის დამატება"><Icon n="send" size={13}/></button>
        </div>

        {t.comments.length === 0 && <p className="side-empty">კომენტარი ჯერ არ არის</p>}

        <div className="stream-scroll">
        {t.comments.map(c => (
          <div className="cmt" key={c.id}>
            <div className="ch">
              <Avatar user={c.u}/>
              <b>{userById(c.u).name}</b>
              <span className="mono at">{c.at}{c.edited ? ' · რედაქტირებულია' : ''}</span>
              {c.u === ME && (
                <span className="acts">
                  <button onClick={() => setEdit({ id: c.id, x: c.x })} aria-label="რედაქტირება" title="რედაქტირება"><Icon n="pencil" size={12}/></button>
                  <button className="dg" onClick={() => {
                    t.comments = t.comments.filter(x => x.id !== c.id);
                    onChange(); onToast && onToast('კომენტარი წაშლილია');
                  }} aria-label="წაშლა" title="წაშლა"><Icon n="trash" size={12}/></button>
                </span>
              )}
            </div>
            {edit && edit.id === c.id ? (
              <div className="field-group" style={{ gap: 6 }}>
                <textarea autoFocus rows={3} value={edit.x} onChange={e => setEdit({ id: c.id, x: e.target.value })} aria-label="კომენტარის რედაქტირება"/>
                <div style={{ display: 'flex', gap: 8, justifyContent: 'flex-end' }}>
                  <button className="tb-btn outline sm" onClick={() => setEdit(null)}>გაუქმება</button>
                  <button className="tb-btn primary sm" onClick={() => {
                    const v = edit.x.trim(); setEdit(null);
                    if (!v || v === c.x) return;
                    c.x = v; c.edited = true; onChange(); onToast && onToast('კომენტარი განახლდა');
                  }}><Icon n="check" size={13}/> შენახვა</button>
                </div>
              </div>
            ) : <p className="cx">{c.x}</p>}
          </div>
        ))}
        </div>
    </React.Fragment>
  );
};

// ---------- activity ----------
const ActivityBody = ({ t }) => (
      <div className="feed stream-scroll">
        {t.log.map(l => {
          const u = userById(l.who);
          const av = l.who === 'ai' ? { bg: 'var(--primary)', tx: 'AI', nm: 'AI Engine' }
            : l.who === 'sys' ? { bg: 'var(--sky)', tx: 'სს', nm: 'სისტემა' }
            : { bg: u.color, tx: u.initials, nm: u.name };
          return (
            <div className="feed-item" key={l.id}>
              <span className="av" style={{ background: av.bg }} aria-hidden="true">{av.tx}</span>
              <div className="text"><b>{av.nm}</b> {l.text}<span className="t">{l.at}</span></div>
            </div>
          );
        })}
      </div>
);

// ---------- comments + activity in one tabbed card ----------
const StreamCard = ({ t, onChange, onToast }) => {
  const [tab, setTab] = useStateT('cmt');
  return (
    <div className="card">
      <div className="card-h stream-h">
        <div className="tabs mini" role="tablist" aria-label="კომენტარები და აქტივობა">
          <button className="tab" role="tab" aria-selected={tab === 'cmt'} onClick={() => setTab('cmt')}>კომენტარები<span className="n">{t.comments.length}</span></button>
          <button className="tab" role="tab" aria-selected={tab === 'log'} onClick={() => setTab('log')}>აქტივობა<span className="n">{t.log.length}</span></button>
        </div>
      </div>
      <div className="card-b" style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
        {tab === 'cmt'
          ? <CommentsBody t={t} onChange={onChange} onToast={onToast}/>
          : <ActivityBody t={t}/>}
      </div>
    </div>
  );
};

Object.assign(window, { seedTask, logAdd, nowLabel, tuid, StatusEditor, InlineEdit, AutoField, TitleEdit, DescEditor, AttachmentsCard, CommentsBody, ActivityBody, StreamCard, UTMS_ME: ME });
