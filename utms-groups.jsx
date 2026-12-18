// UTMS — მომხმარებელთა ჯგუფები
// ადმინ-პანელი (პარამეტრები › მომხმარებლები › ჯგუფები) + „ჩართული მხარეების“ ამომრჩევი.
// წესი: ჯგუფი ირჩევა მხოლოდ ველში „ჩართული მხარეები“; ძირითადი განმახორციელებელი — მხოლოდ პირი.

const { useState: useStateG, useEffect: useEffectG, useRef: useRefG } = React;
const GROUP_COLORS = ['#1D4E89', '#0EA5E9', '#10B981', '#F59E0B', '#8A6A12', '#F43F5E', '#0F766E', '#64748B'];
const grpInitials = (s) => { const p = s.trim().split(/\s+/).filter(Boolean); return ((p[0] || '').slice(0, 1) + (p[1] || '').slice(0, 1)) || '?'; };
const allPeople = () => [
  ...UTMS_USERS.map(u => ({ ...u, ...((window.UTMS_USER_META || {})[u.id] || {}) })),
  ...(window.UTMS_ORG_STAFF || []),
];

// ---------- chips (view mode + inside picker) ----------
const StakeholderChips = ({ ids, onRemove, empty }) => {
  const list = ids || [];
  if (!list.length) return empty === undefined ? <span style={{ color: 'var(--muted-2)' }}>—</span> : empty;
  const groups = list.filter(isGroupId).map(groupById).filter(Boolean);
  const people = list.filter(id => !isGroupId(id)).map(userById).filter(Boolean);
  const rm = (id, name) => onRemove && (
    <button type="button" className="rm" aria-label={'მოხსნა: ' + name} onClick={() => onRemove(id)}><Icon n="x" size={11}/></button>
  );
  return (
    <span className="grp-chips">
      {groups.map(g => (
        <span key={g.id} className="grp-chip" style={{ '--gc': g.color }} title={g.name + ' — ' + groupMembers(g).length + ' წევრი'}>
          <span className="gi"><Icon n="users" size={12}/></span>{g.name}<em>{groupMembers(g).length}</em>{rm(g.id, g.name)}
        </span>
      ))}
      {people.map(u => (
        <span key={u.id} className="grp-chip person" title={u.name}>
          <Avatar user={u}/>{u.name}{rm(u.id, u.name)}
        </span>
      ))}
    </span>
  );
};

// ---------- picker: groups + people ----------
const StakeholderPicker = ({ value, onChange, exclude = [], id, owner }) => {
  const [open, setOpen] = useStateG(false);
  const [q, setQ] = useStateG('');
  const ref = useRefG(null);
  useEffectG(() => {
    if (!open) return;
    const down = e => { if (ref.current && !ref.current.contains(e.target)) setOpen(false); };
    const key = e => { if (e.key === 'Escape') { e.stopPropagation(); setOpen(false); } };
    document.addEventListener('mousedown', down);
    document.addEventListener('keydown', key, true);
    return () => { document.removeEventListener('mousedown', down); document.removeEventListener('keydown', key, true); };
  }, [open]);
  const sel = value || [];
  const has = x => sel.includes(x);
  const flip = x => onChange(has(x) ? sel.filter(v => v !== x) : [...sel, x]);
  const ql = q.trim().toLowerCase();
  const hit = (...xs) => !ql || xs.some(x => (x || '').toLowerCase().split(/[\s,.·—-]+/).some(w => w.startsWith(ql)) || (x || '').toLowerCase().includes(ql));
  const everyone = allPeople();
  const ownerDept = ((everyone.find(u => u.id === owner) || {}).dept) || '';
  const byName = (x, y) => x.name.localeCompare(y.name, 'ka');
  const groups = UTMS_GROUPS.filter(g => hit(g.name)).sort(byName);
  const people = everyone.filter(u => !exclude.includes(u.id) && hit(u.name, u.title, u.dept));
  const unit = ownerDept ? people.filter(u => u.dept === ownerDept).sort(byName) : [];
  const rest = people.filter(u => !unit.includes(u)).sort(byName);
  const via = uid => sel.filter(isGroupId).map(groupById).find(g => g && groupMembers(g).includes(uid));

  return (
    <div className="shp" ref={ref}>
      <div className="shp-box">
        <StakeholderChips ids={sel} onRemove={flip} empty={null}/>
        <button type="button" id={id} className="shp-add" aria-expanded={open} aria-haspopup="listbox" onClick={() => setOpen(o => !o)}>
          <Icon n="plus" size={12}/>{sel.length ? 'დამატება' : 'ჯგუფი ან პირი'}
        </button>
      {open && (
        <div className="shp-pop">
          <div className="shp-srch">
            <Icon n="search" size={13}/>
            <input autoFocus value={q} onChange={e => setQ(e.target.value)} aria-label="ძებნა" placeholder="სახელი, გვარი, თანამდებობა, ერთეული ან ჯგუფი…"/>
          </div>
          <div className="shp-list" role="listbox" aria-multiselectable="true" aria-label="ჩართული მხარეები">
            {unit.length > 0 && <div className="shp-sec">ძირ. შემსრულებლის ერთეული — {ownerDept}</div>}
            {unit.map(u => {
              const g = !has(u.id) && via(u.id);
              return (
                <button key={u.id} type="button" role="option" aria-selected={has(u.id)} className="shp-opt" onClick={() => flip(u.id)}>
                  <Avatar user={u}/>
                  <span className="tx"><b>{u.name}</b><small>{g ? 'უკვე ჩართულია ჯგუფით — ' + g.name : [u.title, u.dept].filter(Boolean).join(' · ') || '—'}</small></span>
                  <span className="ck">{has(u.id) && <Icon n="check" size={12}/>}</span>
                </button>
              );
            })}
            {rest.length > 0 && <div className="shp-sec">{unit.length || ownerDept ? 'სხვა თანამშრომლები' : 'პირები'}</div>}
            {rest.map(u => {
              const g = !has(u.id) && via(u.id);
              return (
                <button key={u.id} type="button" role="option" aria-selected={has(u.id)} className="shp-opt" onClick={() => flip(u.id)}>
                  <Avatar user={u}/>
                  <span className="tx"><b>{u.name}</b><small>{g ? 'უკვე ჩართულია ჯგუფით — ' + g.name : [u.title, u.dept].filter(Boolean).join(' · ') || '—'}</small></span>
                  <span className="ck">{has(u.id) && <Icon n="check" size={12}/>}</span>
                </button>
              );
            })}
            {groups.length > 0 && <div className="shp-sec">ჯგუფები</div>}
            {groups.map(g => (
              <button key={g.id} type="button" role="option" aria-selected={has(g.id)} className="shp-opt" onClick={() => flip(g.id)}>
                <span className="gi" style={{ '--gc': g.color }}><Icon n="users" size={13}/></span>
                <span className="tx"><b>{g.name}</b><small>{groupMembers(g).length} წევრი{g.dynamic ? ' · ავტომატური' : ''}</small></span>
                <span className="ck">{has(g.id) && <Icon n="check" size={12}/>}</span>
              </button>
            ))}
            {!groups.length && !people.length && <div className="shp-empty">შედეგი ვერ მოიძებნა</div>}
          </div>
        </div>
      )}
      </div>
      <span className="shp-hint"><Icon n="info" size={12}/>ჯგუფი ემატება მთლიანად — წევრობის ცვლილება ავტომატურად აისახება.</span>
    </div>
  );
};

// ---------- create / edit modal ----------
const GroupModal = ({ open, group, people, onClose, onSave }) => {
  const g = group || {};
  const dyn = !!g.dynamic;
  const [name, setName] = useStateG('');
  const [desc, setDesc] = useStateG('');
  const [color, setColor] = useStateG(GROUP_COLORS[0]);
  const [members, setMembers] = useStateG(() => new Set());
  const [q, setQ] = useStateG('');
  const [dept, setDept] = useStateG('');
  const [onlySel, setOnlySel] = useStateG(false);
  const [touched, setTouched] = useStateG(false);
  useEffectG(() => {
    if (!open) return;
    setName(g.name || ''); setDesc(g.desc || ''); setColor(g.color || GROUP_COLORS[UTMS_GROUPS.length % GROUP_COLORS.length]);
    setMembers(new Set(g.members || [])); setQ(''); setDept(''); setOnlySel(false); setTouched(false);
  }, [open, group]);

  const dupe = UTMS_GROUPS.some(x => x.id !== g.id && x.name.trim().toLowerCase() === name.trim().toLowerCase());
  const errName = !name.trim() ? 'დასახელება სავალდებულოა' : dupe ? 'ასეთი ჯგუფი უკვე არსებობს' : null;
  const errMem = !dyn && !members.size ? 'აირჩიე მინიმუმ ერთი წევრი' : null;
  const depts = [...new Set(people.map(p => p.dept).filter(Boolean))];
  const ql = q.trim().toLowerCase();
  const list = people.filter(p => (!dept || p.dept === dept) && (!onlySel || members.has(p.id)) &&
    (!ql || p.name.toLowerCase().includes(ql) || (p.title || '').toLowerCase().includes(ql)));
  const allOn = list.length > 0 && list.every(p => members.has(p.id));
  const flip = (pid) => setMembers(m => { const n = new Set(m); n.has(pid) ? n.delete(pid) : n.add(pid); return n; });
  const flipAll = () => setMembers(m => { const n = new Set(m); list.forEach(p => allOn ? n.delete(p.id) : n.add(p.id)); return n; });
  const submit = (e) => {
    e.preventDefault(); setTouched(true);
    if (errName || errMem) return;
    onSave({ ...g, name: name.trim(), desc: desc.trim(), color, members: dyn ? [] : [...members] });
  };

  return ReactDOM.createPortal(
    <div className={'modal-overlay' + (open ? ' show' : '')} {...(open ? {} : { inert: '', 'aria-hidden': 'true' })}
      onClick={e => { if (e.target.classList.contains('modal-overlay')) onClose(); }}>
      <form className="modal grp-modal" role="dialog" aria-modal="true" aria-label={g.id ? 'ჯგუფის რედაქტირება' : 'ახალი ჯგუფი'} onSubmit={submit}>
        <div className="modal-h">
          <div className="ti">
            <span className="grp-ic" style={{ '--gc': color }}><Icon n="users" size={17}/></span>
            <div><h2>{g.id ? 'ჯგუფის რედაქტირება' : 'ახალი ჯგუფი'}</h2><span className="sub">გამოიყენება მხოლოდ ველში „ჩართული მხარეები“</span></div>
          </div>
          <button type="button" className="x" onClick={onClose} aria-label="დახურვა"><Icon n="x" size={17}/></button>
        </div>

        <div className="modal-b nt-body">
          <DSec icon="users" title="ძირითადი ინფორმაცია" sub="სახელი, აღწერა და ფერი">
          <div className="field-group">
            <label htmlFor="grp-name">დასახელება *</label>
            <input id="grp-name" value={name} disabled={dyn} onChange={e => setName(e.target.value)} placeholder="მაგ. ხარისხის საბჭო"/>
            {touched && errName && <span className="grp-err"><Icon n="info" size={12}/>{errName}</span>}
          </div>
          <div className="field-group">
            <label htmlFor="grp-desc">აღწერა</label>
            <input id="grp-desc" value={desc} onChange={e => setDesc(e.target.value)} placeholder="ვინ შედის ჯგუფში და რისთვის გამოიყენება"/>
          </div>
          <div className="field-group">
            <span className="fld-label">ფერი</span>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
              {GROUP_COLORS.map(c => (
                <button key={c} type="button" onClick={() => setColor(c)} aria-label={c} aria-pressed={color === c}
                  style={{ width: 28, height: 28, borderRadius: 8, background: c, flex: 'none', boxShadow: color === c ? '0 0 0 2px var(--panel), 0 0 0 4px ' + c : 'none' }}/>
              ))}
            </div>
          </div>
          </DSec>

          <DSec icon="user" title="წევრები" sub={dyn ? 'ავტომატური წევრობა' : members.size + ' არჩეული'}>
          <div className="field-group">
            {dyn ? (
              <p className="note-box"><Icon n="info" size={15}/>
                <span>წევრობა <b>ავტომატურია</b> — ჯგუფში შედის ყველა აქტიური მომხმარებელი ({people.filter(p => !p.pending).length}). სია სინქრონიზდება IdP-დან (SCIM 2.0).</span>
              </p>
            ) : (
              <>
                <div className="grp-mtools">
                  <div className="search-inp" style={{ maxWidth: 'none' }}>
                    <span className="si"><Icon n="search" size={14}/></span>
                    <input type="search" value={q} onChange={e => setQ(e.target.value)} aria-label="წევრის ძებნა" placeholder="ძებნა სახელით ან თანამდებობით…"/>
                  </div>
                  <USelect className="sel" value={dept} onChange={e => setDept(e.target.value)} aria-label="სტრუქტურული ერთეული">
                    <option value="">ყველა ერთეული</option>
                    {depts.map(d => <option key={d} value={d}>{d}</option>)}
                  </USelect>
                </div>
                <div className="grp-mlist">
                  <div className="grp-mhead">
                    <button type="button" className="grp-mrow all" role="checkbox" aria-checked={allOn} onClick={flipAll} disabled={!list.length}>
                      <span className="ck">{allOn && <Icon n="check" size={12}/>}</span>
                      <span className="tx"><b>{allOn ? 'მონიშვნის მოხსნა' : 'ყველას მონიშვნა'}</b><small>{list.length} ჩანაწერი ფილტრით</small></span>
                    </button>
                    <button type="button" className={'grp-only' + (onlySel ? ' on' : '')} aria-pressed={onlySel} onClick={() => setOnlySel(v => !v)}>მხოლოდ არჩეულები</button>
                  </div>
                  {list.map(p => (
                    <button key={p.id} type="button" className="grp-mrow" role="checkbox" aria-checked={members.has(p.id)} onClick={() => flip(p.id)}>
                      <span className="ck">{members.has(p.id) && <Icon n="check" size={12}/>}</span>
                      <Avatar user={p}/>
                      <span className="tx"><b>{p.name}</b><small>{[p.title, p.dept].filter(Boolean).join(' · ')}</small></span>
                    </button>
                  ))}
                  {!list.length && <div className="shp-empty">შედეგი ვერ მოიძებნა</div>}
                </div>
                {touched && errMem && <span className="grp-err"><Icon n="info" size={12}/>{errMem}</span>}
              </>
            )}
          </div>
          </DSec>
        </div>

        <div className="modal-f">
          <button type="button" className="tb-btn outline" onClick={onClose}>გაუქმება</button>
          <button type="submit" className="tb-btn primary" style={{ marginLeft:'auto' }}>{g.id ? 'შენახვა' : 'ჯგუფის შექმნა'}</button>
        </div>
      </form>
    </div>,
    document.body
  );
};

// ---------- admin panel ----------
const GroupsPanel = ({ people, role, onToast, onChange }) => {
  const admin = !role || role === 'Administrator';
  const [, setVer] = useStateG(0);
  const bump = () => { setVer(v => v + 1); onChange && onChange(); };
  const [q, setQ] = useStateG('');
  const [edit, setEdit] = useStateG(null);
  const [modal, setModal] = useStateG(false);
  const [del, setDel] = useStateG(null);
  const toast = (m) => onToast && onToast(m);

  const mem = g => g.dynamic ? people.filter(p => !p.pending) : g.members.map(id => people.find(p => p.id === id)).filter(Boolean);
  const usage = g => UTMS_TASKS.filter(t => (t.stakeholders || []).includes(g.id)).length;
  const ql = q.trim().toLowerCase();
  const list = UTMS_GROUPS.filter(g => !ql || g.name.toLowerCase().includes(ql) || (g.desc || '').toLowerCase().includes(ql));

  const openEdit = (g) => { setEdit(g); setModal(true); };
  const save = (d) => {
    if (d.id) Object.assign(groupById(d.id), d, { ab: grpInitials(d.name) });
    else UTMS_GROUPS.push({ ...d, id: 'g-' + Date.now().toString(36), ab: grpInitials(d.name) });
    setModal(false); bump();
    toast(d.id ? 'ჯგუფი განახლდა — ' + d.name : 'ჯგუფი შეიქმნა — ' + d.name);
  };
  const remove = (g) => {
    let n = 0;
    UTMS_TASKS.forEach(t => { if ((t.stakeholders || []).includes(g.id)) { t.stakeholders = t.stakeholders.filter(x => x !== g.id); n++; } });
    UTMS_GROUPS.splice(UTMS_GROUPS.indexOf(g), 1);
    setDel(null); bump();
    toast('ჯგუფი წაიშალა — ' + g.name + (n ? ' · მოიხსნა ' + n + ' ამოცანიდან' : ''));
  };

  return (
    <div className="card">
      <SecHead title="მომხმარებელთა ჯგუფები" sub={`${UTMS_GROUPS.length} ჯგუფი · მართავს ადმინისტრატორი`}/>
      <div className="grp-info">
        <Icon n="users" size={15}/>
        <span>ჯგუფი აერთიანებს რამდენიმე მომხმარებელს და ამოცანაში ემატება ერთი არჩევით — <b>მხოლოდ ველში „ჩართული მხარეები“</b>. ძირითადი განმახორციელებელი ყოველთვის კონკრეტული პირია; იქ ჯგუფის არჩევა დაუშვებელია.</span>
      </div>
      {!admin && (
        <div className="grp-lock" role="note">
          <Icon n="ban" size={15}/>
          <span><b>მხოლოდ ნახვა.</b> ჯგუფის შექმნა, რედაქტირება და წაშლა მხოლოდ ადმინისტრატორს შეუძლია. მიმდინარე როლი — {permsOf(role).label}.</span>
        </div>
      )}
      <div className="grp-tools">
        <div className="search-inp">
          <span className="si"><Icon n="search" size={14}/></span>
          <input value={q} type="search" aria-label="ჯგუფის ძებნა" onChange={e => setQ(e.target.value)} placeholder="ძებნა ჯგუფის სახელით…"/>
        </div>
        <button className="tb-btn primary" disabled={!admin} onClick={() => openEdit(null)}
          title={admin ? undefined : 'მხოლოდ ადმინისტრატორი'}><Icon n="plus" size={13}/> ახალი ჯგუფი</button>
      </div>

      <div role="list">
        {list.map(g => {
          const m = mem(g), used = usage(g);
          return (
            <div key={g.id} className="grp-row" role="listitem">
              <span className="grp-ic" style={{ '--gc': g.color }}><Icon n="users" size={17}/></span>
              <div style={{ minWidth: 0 }}>
                <div className="nm">
                  <span>{g.name}</span>
                  {g.dynamic ? <span className="pill sky" style={{ fontSize: 12 }}><span className="pdot"/>ავტომატური</span>
                    : g.preset ? <span className="pill gray" style={{ fontSize: 12 }}><span className="pdot"/>ტიპური</span>
                    : <span className="pill indigo" style={{ fontSize: 12 }}><span className="pdot"/>ახალი</span>}
                </div>
                {g.desc && <div className="ds">{g.desc}</div>}
              </div>
              <div className="mem">
                <span className="stack-avatars">
                  {m.slice(0, 4).map(u => <Avatar key={u.id} user={u}/>)}
                  {m.length > 4 && <span className="avatar" style={{ background: '#7A8399' }} data-tip={m.slice(4).map(u => u.name).join(', ')} aria-hidden="true">+{m.length - 4}</span>}
                </span>
                <span>{m.length} წევრი</span>
              </div>
              <div className="use">{used ? used + ' ამოცანაში' : 'არ გამოიყენება'}</div>
              <div className="acts">
                {del === g.id ? (
                  <>
                    <span className="cf">წაიშალოს?</span>
                    <button className="tb-btn outline sm grp-danger" onClick={() => remove(g)}><Icon n="trash" size={12}/> წაშლა</button>
                    <button className="tb-btn outline sm" onClick={() => setDel(null)}>არა</button>
                  </>
                ) : (
                  <>
                    <button className="tb-btn outline sm" disabled={!admin} onClick={() => openEdit(g)}><Icon n="pencil" size={12}/> რედაქტირება</button>
                    <button className="tb-btn icon" disabled={!admin || g.dynamic} onClick={() => setDel(g.id)}
                      aria-label={'წაშლა: ' + g.name} title={g.dynamic ? 'სისტემური ჯგუფი არ იშლება' : 'წაშლა'}><Icon n="trash" size={14}/></button>
                  </>
                )}
              </div>
            </div>
          );
        })}
        {!list.length && <div className="shp-empty" style={{ padding: 24 }}>შედეგი ვერ მოიძებნა</div>}
      </div>
      <div style={{ padding: '14px 20px', fontSize: 12, color: 'var(--muted)' }}>
        ჯგუფის ცვლილება აისახება Audit Log-ში. წაშლისას ჯგუფი ავტომატურად მოიხსნება ყველა ამოცანის „ჩართული მხარეებიდან“; წევრებს წვდომა რჩება მხოლოდ პირადი მინიჭებით.
      </div>
      <GroupModal open={modal} group={edit} people={people} onClose={() => setModal(false)} onSave={save}/>
    </div>
  );
};

// ---------- AI თიქეთების უფლებები (პარამეტრები › მომხმარებლები › AI თიქეთები) ----------
// ადმინი ნიშნავს, ვის შეუძლია ბონდით AI თიქეთის შექმნა და ვისთვის: პირი · ჯგუფი · დეპარტამენტი.
// opens below, or above when the window has no room below; height is capped to the free space
const usePop = () => {
  const [open, setOpen] = useStateG(false);
  const [place, setPlace] = useStateG(null);
  const ref = useRefG(null);
  React.useLayoutEffect(() => {
    if (!open || !ref.current) { setPlace(null); return; }
    const r = ref.current.getBoundingClientRect();
    const below = window.innerHeight - r.bottom - 12, above = r.top - 12;
    const up = below < 300 && above > below;
    setPlace({ up, max: Math.max(180, Math.min(340, up ? above : below)) });
  }, [open]);
  useEffectG(() => {
    if (!open) return;
    const down = e => { if (ref.current && !ref.current.contains(e.target)) setOpen(false); };
    const key = e => { if (e.key === 'Escape') { e.stopPropagation(); setOpen(false); } };
    document.addEventListener('mousedown', down);
    document.addEventListener('keydown', key, true);
    return () => { document.removeEventListener('mousedown', down); document.removeEventListener('keydown', key, true); };
  }, [open]);
  return [open, setOpen, ref, place];
};
const aiDepts = () => [...new Set(allPeople().map(u => u.dept).filter(Boolean))].sort((a, b) => a.localeCompare(b, 'ka'));
const aiDeptCount = (d) => allPeople().filter(u => u.dept === d).length;

const AiRuleChip = ({ r, onRemove }) => {
  const rm = onRemove && <button type="button" className="rm" aria-label={'მოხსნა: ' + aiRuleLabel(r)} onClick={() => onRemove(r)}><Icon n="x" size={11}/></button>;
  if (r === '*') return <span className="grp-chip" style={{ '--gc': '#F2AE1F' }}><span className="gi"><Icon n="users" size={12}/></span>ყველა თანამშრომელი{rm}</span>;
  if (r.startsWith('u:')) { const u = userById(r.slice(2)); return u ? <span className="grp-chip person"><Avatar user={u}/>{u.name}{rm}</span> : null; }
  if (r.startsWith('g:')) { const g = groupById(r.slice(2)); return g ? <span className="grp-chip" style={{ '--gc': g.color }} title={'ჯგუფი — ' + groupMembers(g).length + ' წევრი'}><span className="gi"><Icon n="users" size={12}/></span>{g.name}<em>{groupMembers(g).length}</em>{rm}</span> : null; }
  const d = r.slice(2);
  return <span className="grp-chip ai-dept" title={'დეპარტამენტი — ' + aiDeptCount(d) + ' თანამშრომელი'}><span className="gi"><Icon n="folder" size={12}/></span>{d}<em>{aiDeptCount(d)}</em>{rm}</span>;
};

const AiTargetPicker = ({ value, onChange, self, disabled }) => {
  const [open, setOpen, ref, place] = usePop();
  const [q, setQ] = useStateG('');
  const sel = value || [];
  const has = x => sel.includes(x);
  const flip = x => onChange(has(x) ? sel.filter(v => v !== x) : [...sel, x]);
  const ql = q.trim().toLowerCase();
  const hit = (...xs) => !ql || xs.some(x => (x || '').toLowerCase().includes(ql));
  const byName = (x, y) => x.name.localeCompare(y.name, 'ka');
  const depts = aiDepts().filter(d => hit(d));
  const groups = UTMS_GROUPS.filter(g => !g.dynamic && hit(g.name)).sort(byName);
  const people = allPeople().filter(u => u.id !== self && !u.pending && hit(u.name, u.title, u.dept)).sort(byName);
  const covered = (uid) => { const r = sel.find(x => x !== 'u:' + uid && (x === '*' || (x.startsWith('g:') && groupMembers(groupById(x.slice(2)) || { members: [] }).includes(uid)) || (x.startsWith('d:') && x.slice(2) === deptOf(uid)))); return r ? aiRuleLabel(r) : null; };
  const opt = (k, icon, title, sub, style) => (
    <button key={k} type="button" role="option" aria-selected={has(k)} className="shp-opt" onClick={() => flip(k)}>
      {icon}
      <span className="tx"><b>{title}</b><small>{sub}</small></span>
      <span className="ck">{has(k) && <Icon n="check" size={12}/>}</span>
    </button>
  );
  return (
    <div className="shp ai-tp" ref={ref}>
      <div className="shp-box">
        {sel.length ? <span className="grp-chips">{sel.map(r => <AiRuleChip key={r} r={r} onRemove={disabled ? null : flip}/>)}</span>
          : <span className="ai-none">ადამიანი არ არის მიბმული — თიქეთს ვერავისთვის შექმნის</span>}
        {!disabled && <button type="button" className="shp-add" aria-expanded={open} aria-haspopup="listbox" onClick={() => setOpen(o => !o)}>
          <Icon n="plus" size={12}/>{sel.length ? 'დამატება' : 'პირი, ჯგუფი ან დეპარტამენტი'}
        </button>}
        {open && (
          <div className={'shp-pop' + (place && place.up ? ' up' : '')} style={place ? { maxHeight: place.max } : { visibility: 'hidden' }}>
            <div className="shp-srch">
              <Icon n="search" size={13}/>
              <input autoFocus value={q} onChange={e => setQ(e.target.value)} aria-label="ძებნა" placeholder="პირი, დეპარტამენტი ან ჯგუფი…"/>
            </div>
            <div className="shp-list" role="listbox" aria-multiselectable="true" aria-label="ვისთვის შეუძლია AI თიქეთის შექმნა">
              {!ql && opt('*', <span className="gi" style={{ '--gc': '#F2AE1F' }}><Icon n="users" size={13}/></span>, 'ყველა თანამშრომელი', 'შეზღუდვის გარეშე — ' + allPeople().length + ' ადამიანი')}
              {depts.length > 0 && <div className="shp-sec">დეპარტამენტები</div>}
              {depts.map(d => opt('d:' + d, <span className="gi" style={{ '--gc': '#64748B' }}><Icon n="folder" size={13}/></span>, d, aiDeptCount(d) + ' თანამშრომელი'))}
              {groups.length > 0 && <div className="shp-sec">ჯგუფები</div>}
              {groups.map(g => opt('g:' + g.id, <span className="gi" style={{ '--gc': g.color }}><Icon n="users" size={13}/></span>, g.name, groupMembers(g).length + ' წევრი'))}
              {people.length > 0 && <div className="shp-sec">პირები</div>}
              {people.map(u => { const c = !has('u:' + u.id) && covered(u.id); return opt('u:' + u.id, <Avatar user={u}/>, u.name, c ? 'უკვე მოიცავს — ' + c : [u.title, u.dept].filter(Boolean).join(' · ') || '—'); })}
              {!depts.length && !groups.length && !people.length && <div className="shp-empty">შედეგი ვერ მოიძებნა</div>}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

const AiAccessPanel = ({ role, onToast }) => {
  const admin = !role || role === 'Administrator';
  const [, setV] = useStateG(0);
  const bump = () => setV(v => v + 1);
  const toast = (m) => onToast && onToast(m);
  const [q, setQ] = useStateG('');
  const [addOpen, setAddOpen, addRef, addPlace] = usePop();
  const [aq, setAq] = useStateG('');
  const [del, setDel] = useStateG(null);
  const P = UTMS_AI_POLICY;
  const people = allPeople().filter(u => !u.pending);
  const byId = id => people.find(u => u.id === id) || userById(id);
  const ql = q.trim().toLowerCase();
  const admins = people.filter(u => aiIsAdmin(u.id));
  const creators = [...admins, ...Object.keys(P).filter(id => !aiIsAdmin(id)).map(byId).filter(Boolean)]
    .filter(u => !ql || (aiIsAdmin(u.id) && 'ყველა თანამშრომელი'.includes(ql)) || u.name.toLowerCase().includes(ql) || (u.dept || '').toLowerCase().includes(ql) || ((P[u.id] || {}).to || []).some(r => aiRuleLabel(r).toLowerCase().includes(ql)));
  const candidates = people.filter(u => !aiIsCreator(u.id) && (!aq.trim() || (u.name + ' ' + (u.title || '') + ' ' + (u.dept || '')).toLowerCase().includes(aq.trim().toLowerCase())))
    .sort((a, b) => a.name.localeCompare(b.name, 'ka'));
  const addCreator = (u) => { P[u.id] = { src: ['chat', 'voice', 'call', 'detail', 'conv'], to: [] }; setAddOpen(false); setAq(''); bump(); toast(u.name + ' — მოინიშნა მენეჯერად. მიაბი ადამიანები, ვისთვისაც შექმნის AI თიქეთს.'); };
  const setRules = (uid, rules) => { P[uid] = { ...P[uid], to: rules }; bump(); };
  const flipSrc = (u, k) => {
    const cur = P[u.id].src || [];
    if (cur.includes(k) && cur.length === 1) { toast('მინიმუმ ერთი წყარო უნდა დარჩეს — ან მოხსენი მენეჯერი'); return; }
    P[u.id] = { ...P[u.id], src: cur.includes(k) ? cur.filter(x => x !== k) : [...cur, k] }; bump();
  };
  const remove = (u) => { delete P[u.id]; setDel(null); bump(); toast(u.name + ' — AI თიქეთის შექმნის უფლება მოიხსნა'); };
  const roleLbl = (u) => (permsOf(u.role) || {}).label;

  return (
    <div className="card">
      <SecHead title="AI თიქეთების უფლებები" sub={`${admins.length + Object.keys(P).filter(id => !aiIsAdmin(id)).length} მენეჯერი · მართავს ადმინისტრატორი`}/>
      <div className="grp-info">
        <Icon n="bot" size={15}/>
        <span>მონიშნე <b>მენეჯერი</b> და მიუწერე: <b>საიდან</b> შეუძლია ბონდით AI თიქეთის შექმნა — ჩატი, ვოისი, ზარი, თიქეთის დეტალური, ხმოვანი საუბარი — და <b>ვისთვის</b>: კონკრეტული ადამიანები, ჯგუფები ან დეპარტამენტები. ადმინისტრატორს სრული უფლება აქვს ყოველთვის. ჯგუფურ ჩატში უფლება საჭიროა ყველა წევრზე. ცვლილება მაშინვე მოქმედებს.</span>
      </div>
      {!admin && (
        <div className="grp-lock" role="note">
          <Icon n="ban" size={15}/>
          <span><b>მხოლოდ ნახვა.</b> მენეჯერებს, მათ წყაროებს და ადამიანებს ნიშნავს მხოლოდ ადმინისტრატორი. მიმდინარე როლი — {permsOf(role).label}.</span>
        </div>
      )}
      <div className="grp-tools">
        <div className="search-inp">
          <span className="si"><Icon n="search" size={14}/></span>
          <input value={q} type="search" aria-label="მენეჯერის ძებნა" onChange={e => setQ(e.target.value)} placeholder="ძებნა სახელით ან დეპარტამენტით…"/>
        </div>
        <div className="shp ai-add" ref={addRef}>
          <button className="tb-btn primary" disabled={!admin} aria-expanded={addOpen} aria-haspopup="listbox" onClick={() => setAddOpen(o => !o)}
            title={admin ? undefined : 'მხოლოდ ადმინისტრატორი'}><Icon n="plus" size={13}/> მენეჯერის მონიშვნა</button>
          {addOpen && (
            <div className={'shp-pop' + (addPlace && addPlace.up ? ' up' : '')} style={addPlace ? { maxHeight: addPlace.max } : { visibility: 'hidden' }}>
              <div className="shp-srch">
                <Icon n="search" size={13}/>
                <input autoFocus value={aq} onChange={e => setAq(e.target.value)} aria-label="მომხმარებლის ძებნა" placeholder="სახელი, თანამდებობა, დეპარტამენტი…"/>
              </div>
              <div className="shp-list" role="listbox" aria-label="მენეჯერი">
                {candidates.map(u => (
                  <button key={u.id} type="button" role="option" aria-selected="false" className="shp-opt" onClick={() => addCreator(u)}>
                    <Avatar user={u}/>
                    <span className="tx"><b>{u.name}</b><small>{[u.title, u.dept].filter(Boolean).join(' · ') || '—'}</small></span>
                    <span className="ck"/>
                  </button>
                ))}
                {!candidates.length && <div className="shp-empty">ყველა მომხმარებელი უკვე მენეჯერია</div>}
              </div>
            </div>
          )}
        </div>
      </div>

      <div className="ai-acc-hd" aria-hidden="true"><span>მენეჯერი</span><span>საიდან და ვისთვის ქმნის AI თიქეთს</span><span>მოცვა</span><span/></div>
      <div role="list">
        {creators.map(u => {
          const reach = aiReach(u.id).length;
          return (
            <div key={u.id} className="ai-acc-row" role="listitem">
              <div className="who">
                <Avatar user={u}/>
                <span className="tx"><b>{u.name}</b><small>{[roleLbl(u), u.dept].filter(Boolean).join(' · ')}</small></span>
              </div>
              {aiIsAdmin(u.id)
                ? <div className="ai-cell">
                    <div className="ai-srcs"><span className="ai-cl">საიდან</span>{UTMS_AI_SOURCES.map(x => <span key={x.k} className="ai-srcb on fixed"><Icon n="check" size={11}/>{x.label}</span>)}</div>
                    <div className="ai-full"><span className="ai-cl">ვისთვის</span><AiRuleChip r="*"/><span className="pill gray" style={{ fontSize: 12 }}><span className="pdot"/>ადმინისტრატორი — ყოველთვის სრული უფლება</span></div>
                  </div>
                : <div className="ai-cell">
                    <div className="ai-srcs" role="group" aria-label={'საიდან ქმნის — ' + u.name}>
                      <span className="ai-cl">საიდან</span>
                      {UTMS_AI_SOURCES.map(x => { const on = (P[u.id].src || []).includes(x.k); return (
                        <button key={x.k} type="button" className={'ai-srcb' + (on ? ' on' : '')} aria-pressed={on} disabled={!admin} onClick={() => flipSrc(u, x.k)}>
                          {on ? <Icon n="check" size={11}/> : null}{x.label}
                        </button>); })}
                    </div>
                    <div className="ai-to"><span className="ai-cl">ვისთვის</span>
                      <AiTargetPicker value={P[u.id].to} self={u.id} disabled={!admin} onChange={(r) => setRules(u.id, r)}/>
                    </div>
                  </div>}
              <div className="reach"><b>{reach}</b> ადამიანი</div>
              <div className="acts">
                {del === u.id ? (
                  <>
                    <button className="tb-btn outline sm grp-danger" onClick={() => remove(u)}>მოხსნა</button>
                    <button className="tb-btn outline sm" onClick={() => setDel(null)}>არა</button>
                  </>
                ) : (
                  <button className="tb-btn icon" disabled={!admin || aiIsAdmin(u.id)} onClick={() => setDel(u.id)} aria-label={'უფლების მოხსნა: ' + u.name} title={aiIsAdmin(u.id) ? 'ადმინისტრატორის უფლება არ იხსნება' : 'მენეჯერის უფლების მოხსნა'}><Icon n="trash" size={14}/></button>
                )}
              </div>
            </div>
          );
        })}
        {!creators.length && <div className="shp-empty" style={{ padding: 24 }}>{ql ? 'შედეგი ვერ მოიძებნა' : 'მენეჯერი ჯერ არავინაა მონიშნული'}</div>}
      </div>
      <div style={{ padding: '14px 20px', fontSize: 12, color: 'var(--muted)' }}>
        ვინც აქ არ არის, AI თიქეთს ვერ შექმნის — არც მესენჯერიდან, არც თიქეთის დეტალურიდან. ჯგუფისა და დეპარტამენტის წევრობის ცვლილება ავტომატურად აისახება. ცვლილება ფიქსირდება Audit Log-ში.
      </div>
    </div>
  );
};

Object.assign(window, { StakeholderChips, StakeholderPicker, GroupsPanel, GroupModal, AiAccessPanel });
