// UTMS — Settings view: Access & assistant (utms-share.jsx), Spaces, AI Gateway (+ voice modes), AI knowledge, Org structure, RBAC, Notifications, Security, IdP
// All defaults grounded in the Technical Specification v1.0.

const { useState: useStateS, useEffect: useEffectS } = React;

// ---------- small primitives ----------
const Toggle = ({ on, onChange, disabled, label }) => (
  <button type="button" className="sw" role="switch" aria-checked={!!on} disabled={disabled}
    aria-label={label || (on ? 'ჩართულია' : 'გამორთულია')}
    onClick={() => !disabled && onChange(!on)}/>
);

const SetRow = ({ title, desc, children, locked }) => (
  <div className="set-row">
    <div className="tx">
      <div className="t">{title}</div>
      {desc && <div className="d">{desc}</div>}
    </div>
    <div className="rc">{children}</div>
  </div>
);

const sel = {};
const numInput = {};

const SecHead = ({ title, sub }) => (
  <div className="card-h" style={{ borderBottom: '1px solid var(--line-2)' }}>
    <h3>{title}</h3>
    {sub && <span className="sub">{sub}</span>}
  </div>
);

// ---------- ჩემი პროფილი (personal, not system config) ----------
const MePanel = ({ onToast }) => {
  const [digest, setDigest] = useStateS(true);
  const [inapp, setInapp] = useStateS(true);
  const [push, setPush] = useStateS(false);
  const [mentions, setMentions] = useStateS(true);
  const sessions = [
    { d: 'Chrome · macOS', ip: '10.24.8.41', t: 'ახლა — მიმდინარე სესია', now: true },
    { d: 'Safari · iPhone', ip: '10.24.9.117', t: 'დღეს, 09:12' },
    { d: 'Edge · Windows', ip: '10.24.4.6', t: '3 სექტ., 17:40' },
  ];
  return (
    <>
      <div className="card">
        <SecHead title="პროფილი" sub="IdP-დან სინქრონიზებული"/>
        <div className="card-b">
          <div style={{ display: 'flex', gap: 14, alignItems: 'center', paddingBottom: 18, borderBottom: '1px solid var(--line-2)' }}>
            <span style={{ width: 46, height: 46, borderRadius: 14, background: '#1D4E89', color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 16, fontWeight: 700, flexShrink: 0 }}>თქ</span>
            <div style={{ minWidth: 0 }}>
              <div style={{ fontWeight: 600, fontSize: 15 }}>თამარ ქორელი</div>
              <div className="mono" style={{ fontSize: 12, color: 'var(--muted)', marginTop: 3 }}>t.koreli@utms.gov.ge</div>
            </div>
            <div style={{ marginLeft: 'auto', display: 'flex', alignItems: 'center', gap: 8 }}>
              <span className="pill indigo"><span className="pdot"/>Administrator</span>
            </div>
          </div>
          <SetRow title="თანამდებობა" desc="ორგანიზაციული ხე — SCIM სინქი." locked><span style={{ fontSize: 12.5 }}>ციფრული სერვისების უფროსი</span></SetRow>
          <SetRow title="სტრუქტურული ერთეული" desc="განსაზღვრავს Curator-ის ავტომატურ მინიჭებას." locked><span style={{ fontSize: 12.5 }}>ადმინისტრაცია / IT</span></SetRow>
          <SetRow title="სახელისა და ელ-ფოსტის ცვლილება" desc="მონაცემები იმართება უნივერსიტეტის დირექტორიაში." locked>
            <button className="tb-btn outline" onClick={() => onToast && onToast('გადამისამართება უნივერსიტეტის დირექტორიაზე')}><Icon n="link" size={13}/> დირექტორია</button>
          </SetRow>
          <SetRow title="გამაცნობი ტური" desc="ექვსნაბიჯიანი ტური ინტერფეისზე — ნავიგაცია, ძიება, შეტყობინებები, როლები.">
            <button className="tb-btn outline" onClick={() => { try { localStorage.removeItem(OB_KEY); } catch (e) {} window.dispatchEvent(new CustomEvent('utms:tour')); }}><Icon n="sparkle" size={13}/> ტურის გაშვება</button>
          </SetRow>
        </div>
      </div>

      <div className="card">
        <SecHead title="ინტერფეისი"/>
        <div className="card-b">
          <SetRow title="ენა" desc="ინტერფეისის ენა — მხოლოდ ჩემი ანგარიშისთვის.">
            <USelect className="sel" style={sel} defaultValue="ka" onChange={() => onToast && onToast('ენა შეიცვალა')}>
              <option value="ka">ქართული</option>
              <option value="en">English</option>
            </USelect>
          </SetRow>
          <SetRow title="საწყისი გვერდი" desc="ავტორიზაციის შემდეგ პირველად გამოჩენილი ხედი.">
            <USelect className="sel" style={sel} defaultValue="dash">
              <option value="dash">დეშბორდი</option>
              <option value="tasks">ამოცანები</option>
              <option value="calendar">კალენდარი</option>
            </USelect>
          </SetRow>
          <SetRow title="თარიღის ფორმატი" desc="სისტემა შიგნით ინახავს ISO 8601-ს.">
            <USelect className="sel" style={sel} defaultValue="dmy">
              <option value="dmy">31.12.2026</option>
              <option value="iso">2026-12-31</option>
            </USelect>
          </SetRow>
          <SetRow title="დროის სარტყელი" desc="Asia/Tbilisi (UTC+4) — ორგანიზაციის დონეზე." locked><span className="mono" style={{ fontSize: 12 }}>UTC+4</span></SetRow>
        </div>
      </div>

      <div className="card">
        <SecHead title="ჩემი შეტყობინებები" sub="არხების არჩევა — სისტემური წესები §12.1 ძალაში რჩება"/>
        <div className="card-b">
          <SetRow title="In-app" desc="ზარის ხატულა და ცენტრი აპლიკაციაში."><Toggle on={inapp} onChange={setInapp} label="In-app"/></SetRow>
          <SetRow title="Email digest" desc="ერთი შეჯამებული წერილი სამუშაო დღეს 09:00."><Toggle on={digest} onChange={setDigest} label="Email digest"/></SetRow>
          <SetRow title="PWA Push" desc="მხოლოდ კრიტიკული: ვადა და CR გადაწყვეტილება."><Toggle on={push} onChange={setPush} label="Push"/></SetRow>
          <SetRow title="ხსენებები (@)" desc="როცა კომუნიკაციის ველში მე მოვიხსენიები."><Toggle on={mentions} onChange={setMentions} label="ხსენებები"/></SetRow>
        </div>
      </div>

      <div className="card">
        <SecHead title="სესიები & უსაფრთხოება"/>
        <div className="card-b">
          <SetRow title="პაროლი" desc="ავტენტიფიკაცია SSO-თი; პაროლს მართავს დირექტორია." locked>
            <button className="tb-btn outline" onClick={() => onToast && onToast('პაროლის ცვლილება — SSO პროვაიდერთან')}><Icon n="cog" size={13}/> ცვლილება</button>
          </SetRow>
          <SetRow title="ორფაქტორიანი ავთენტიფიკაცია" desc="აქტიურია IdP-ის პოლიტიკით." locked><span className="pill green"><span className="pdot"/>ჩართული</span></SetRow>
          <div style={{ paddingTop: 16 }}>
            <div className="mono" style={{ fontSize: 12, letterSpacing: '0.1em', textTransform: 'uppercase', color: 'var(--muted-2)', marginBottom: 10 }}>აქტიური სესიები</div>
            <div style={{ display: 'grid', gap: 8 }}>
              {sessions.map(s => (
                <div key={s.ip} style={{ display: 'flex', alignItems: 'center', gap: 12, padding: '11px 13px', border: '1px solid var(--line-2)', borderRadius: 10, background: 'var(--panel-2)' }}>
                  <div style={{ minWidth: 0, flex: 1 }}>
                    <div style={{ fontSize: 12.5, fontWeight: 600 }}>{s.d}{s.now && <span className="pill green" style={{ marginLeft: 8 }}><span className="pdot"/>მიმდინარე</span>}</div>
                    <div className="mono" style={{ fontSize: 12, color: 'var(--muted)', marginTop: 3 }}>{s.ip} · {s.t}</div>
                  </div>
                  {!s.now && <button className="tb-btn outline" onClick={() => onToast && onToast('სესია დასრულდა — ' + s.d)}><Icon n="x" size={13}/> დასრულება</button>}
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </>
  );
};

// ---------- main ----------
const SettingsView = ({ onToast, sec: initSec, role, tab, focus }) => {
  const [sec, setSec] = useStateS(initSec || 'spaces');
  const [dirty, setDirty] = useStateS(false);
  const [rev, setRev] = useStateS(0);
  useEffectS(() => { setDirty(false); }, [sec]);
  // panels that save on their own (data-nodirty, AI knowledge, org structure) don't raise the save dock
  const mark = (e) => { if (e && e.target && e.target.closest && e.target.closest('[data-nodirty]')) return; setDirty(true); };
  const selfSaving = sec === 'audit' || sec === 'kb' || sec === 'org' || sec === 'access';
  const dirtyProps = selfSaving ? { key: sec } : { key: sec + ':' + rev, onChangeCapture: mark, onInputCapture: mark,
    onClickCapture: (e) => { if (e.target.closest && e.target.closest('.sw:not([disabled]), [role="radio"], [role="switch"], .seg button, .chip')) mark(e); } };
  const nav = [
    { k: 'access',   icon: 'users',  label: 'წვდომა და ასისტენტი' },
    { k: 'spaces',   icon: 'folder', label: 'სამუშაო სივრცეები' },
    { k: 'ai',       icon: 'sparkle', label: 'AI Gateway' },
    { k: 'kb',       icon: 'book',   label: 'AI ცოდნა' },
    { k: 'org',      icon: 'org',    label: 'ორგ. ცოდნა' },
    { k: 'users',    icon: 'user',   label: 'მომხმარებლები' },
    { k: 'rbac',     icon: 'check',  label: 'როლები & წვდომა' },
    { k: 'notif',    icon: 'bell',   label: 'შეტყობინებები' },
    { k: 'security', icon: 'cog',    label: 'უსაფრთხოება' },
    { k: 'idp',      icon: 'list',   label: 'ინტეგრაცია' },
    { k: 'audit',    icon: 'clock',  label: 'სისტემური ჟურნალი' },
  ];

  return (
    <div>
      <div className="page-head">
        <div>
          <h1>{sec === 'me' ? 'ჩემი პროფილი და პირადი პარამეტრები' : 'პარამეტრები'}</h1>
          <p className="sub">{sec === 'me' ? 'პირადი მონაცემები და ინდივიდუალური პრეფერენციები — მოქმედებს მხოლოდ ჩემს ანგარიშზე' : sec === 'access' ? 'წვდომა და ასისტენტი, წაშლის დასტური, ბექაფი — პირადი, ხელმისაწვდომია ყველა მომხმარებლისთვის' : 'სისტემის კონფიგურაცია — ხელმისაწვდომია მხოლოდ ადმინისტრატორისთვის'}</p>
        </div>
        <div className="actions"></div>
      </div>
      {dirty && <EditDock dirty onDiscard={() => { setDirty(false); setRev(r => r + 1); onToast && onToast('ცვლილებები გაუქმდა'); }} onSave={() => { setDirty(false); onToast && onToast(sec === 'me' ? 'პირადი პარამეტრები შენახულია' : 'პარამეტრები შენახულია'); }}/>}

      {sec === 'me' ? (
        <div className="set-body" {...dirtyProps}><MePanel onToast={onToast}/></div>
      ) : (
      <div className="set-grid">
        <nav className="card set-nav" aria-label="პარამეტრების სექციები">
          {nav.map(n => (
            <button key={n.k} className="nav-item" aria-current={sec === n.k ? 'page' : undefined} onClick={() => setSec(n.k)}>
              <span className="ico"><Icon n={n.icon} size={16}/></span>
              <span>{n.label}</span>
            </button>
          ))}
        </nav>

        <div className="set-body" {...dirtyProps}>
          {sec === 'access'   && <ShAccessPanel onToast={onToast} tab={tab}/>}
          {sec === 'spaces'   && <SpacesPanel onToast={onToast}/>}
          {sec === 'ai'       && <AIGatewayPanel role={role}/>}
          {sec === 'kb'       && <KnowledgePanel role={role} onToast={onToast}/>}
          {sec === 'org'      && <OrgKnowPanel role={role} onToast={onToast} tab={tab} focus={focus}/>}
          {sec === 'users'    && <UsersPanel role={role} onToast={onToast}/>}
          {sec === 'rbac'     && <RBACPanel/>}
          {sec === 'notif'    && <NotifPanel/>}
          {sec === 'security' && <SecurityPanel/>}
          {sec === 'idp'      && <IdPPanel/>}
          {sec === 'audit'    && <AuditLogPanel onToast={onToast}/>}
        </div>
      </div>
      )}
    </div>
  );
};

// ---------- Spaces ----------
const SPACE_COLORS = ['#1D4E89', '#10B981', '#F59E0B', '#8A6A12', '#0EA5E9', '#F43F5E', '#0F766E', '#64748B'];

const NewSpaceDrawer = ({ open, onClose, onCreate, onSave, taken, edit }) => {
  const uid = React.useId();
  const isEdit = !!edit;
  const fid = (k) => 'ns-' + k + uid;
  const [name, setName] = useStateS('');
  const [id, setId] = useStateS('');
  const [parent, setParent] = useStateS('');
  const [curator, setCurator] = useStateS('u1');
  const [color, setColor] = useStateS(SPACE_COLORS[4]);
  const [limit, setLimit] = useStateS(10000);
  const [isolation, setIsolation] = useStateS(true);
  const [active, setActive] = useStateS(true);

  const wasEdit = React.useRef(false);
  React.useEffect(() => {
    if (!open) return;
    if (edit) {
      const dot = edit.id.lastIndexOf('.');
      setName(edit.name); setParent(dot > -1 ? edit.id.slice(0, dot) : ''); setId(dot > -1 ? edit.id.slice(dot + 1) : edit.id);
      setCurator(edit.curator || 'u1'); setColor(edit.color); setLimit(edit.limit || 10000);
      setIsolation(edit.isolation !== false); setActive(edit.active !== false);
      wasEdit.current = true;
    } else if (wasEdit.current) { reset(); wasEdit.current = false; }
  }, [open, edit]);

  const fullId = isEdit ? edit.id : (parent ? parent + '.' : '') + id.trim().toUpperCase().replace(/[^A-Z0-9]/g, '');
  const dup = !isEdit && !!id.trim() && taken.includes(fullId);
  const changed = !isEdit || name.trim() !== edit.name || color !== edit.color || curator !== (edit.curator || 'u1')
    || isolation !== (edit.isolation !== false) || active !== (edit.active !== false);
  const valid = name.trim().length > 1 && id.trim().length > 1 && !dup && changed;
  const taskCount = isEdit ? UTMS_TASKS.filter(t => t.space === edit.id && !t.parent && !t.deleted).length : 0;

  const reset = () => { setName(''); setId(''); setParent(''); setCurator('u1'); setColor(SPACE_COLORS[4]); setLimit(10000); setIsolation(true); setActive(true); };
  const submit = () => {
    if (!valid) return;
    if (isEdit) {
      const patch = { name: name.trim(), color, curator, isolation, active };
      const tgt = UTMS_SPACES.find(s => s.id === edit.id);
      if (tgt) Object.assign(tgt, patch);
      window.dispatchEvent(new CustomEvent('utms-spaces', { detail: tgt }));
      onSave && onSave({ ...edit, ...patch });
      onClose();
      return;
    }
    const s = { id: fullId, name: name.trim(), color, active, limit, curator, isolation };
    UTMS_SPACES.push(s);
    window.dispatchEvent(new CustomEvent('utms-spaces', { detail: s }));
    onCreate && onCreate(s);
    reset(); onClose();
  };

  // პორტალი: drawer-ი აღარ ცხოვრობს transform-იან sidebar-ში (fixed იქ სივრცეს კარგავდა)
  return ReactDOM.createPortal(
    <div className={'modal-overlay' + (open ? ' show' : '')} {...(open ? {} : { inert: '', 'aria-hidden': 'true' })}
      onClick={e => { if (e.target.classList.contains('modal-overlay')) onClose(); }}>
      <div className="modal" role="dialog" aria-modal="true" aria-label={isEdit ? 'სივრცის რედაქტირება' : 'ახალი სამუშაო სივრცე'}>
        <div className="modal-h">
          <div className="ti">
            <span style={{ width: 34, height: 34, borderRadius: 10, background: color + '1f', color, display: 'flex', alignItems: 'center', justifyContent: 'center', flex: 'none' }}><Icon n={isEdit ? 'pencil' : 'folder'} size={17}/></span>
            <div><h2>{isEdit ? 'სივრცის რედაქტირება' : 'ახალი სამუშაო სივრცე'}</h2>{isEdit && <div className="sub mono">{edit.id} · {taskCount} ამოცანა</div>}</div>
          </div>
          <button className="x" onClick={onClose} aria-label="დახურვა"><Icon n="x" size={17}/></button>
        </div>

        <div className="modal-b nt-body">
          <DSec icon="folder" title="იდენტიფიკაცია" sub="სახელი და იერარქია">
          <div className="field-group">
            <label htmlFor={fid('name')}>დასახელება *</label>
            <input id={fid('name')} value={name} onChange={e => setName(e.target.value)} placeholder="მაგ. სამართლის ფაკულტეტი"/>
          </div>

          <div className="field-row-2">
            <div className="field-group">
              <label htmlFor={fid('parent')}>მშობელი სივრცე</label>
              <USelect id={fid('parent')} value={parent} disabled={isEdit} onChange={e => setParent(e.target.value)}>
                <option value="">— ძირეული —</option>
                {UTMS_SPACES.filter(s => !s.id.includes('.')).map(s => <option key={s.id} value={s.id}>{s.name} ({s.id})</option>)}
              </USelect>
            </div>
            <div className="field-group">
              <label htmlFor={fid('id')}>სივრცის ID *</label>
              <input id={fid('id')} className="mono" value={id} readOnly={isEdit} disabled={isEdit} onChange={e => setId(e.target.value)} placeholder="LAW" style={{ textTransform: 'uppercase' }}/>
            </div>
          </div>
          {isEdit && <p style={{ margin: 0, fontSize: 12, color: 'var(--muted)' }}>
            ID და იერარქია ფიქსირებულია — მათზეა მიბმული ამოცანების ნომრები და Audit ჟურნალი.
          </p>}
          {dup && <p style={{ margin: 0, fontSize: 12, color: 'var(--rose)' }}>
            ეს ID უკვე დაკავებულია.
          </p>}
          </DSec>

          <DSec icon="user" title="მართვა" sub="პასუხისმგებელი პირი და ფერი">
          <div className="field-group">
            <label htmlFor={fid('cur')}>კურატორი *</label>
            <USelect id={fid('cur')} value={curator} onChange={e => setCurator(e.target.value)}>
              {UTMS_USERS.map(u => <option key={u.id} value={u.id}>{u.name} — {roleKa(u.role)}</option>)}
            </USelect>
          </div>

          <div className="field-group">
            <span className="fld-label">იდენტიფიკაციის ფერი</span>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
              {SPACE_COLORS.map(c => (
                <button key={c} type="button" onClick={() => setColor(c)} aria-label={c} aria-pressed={color === c}
                  style={{ width: 30, height: 30, borderRadius: 9, background: c, flex: 'none',
                    boxShadow: color === c ? '0 0 0 2px var(--panel), 0 0 0 4px ' + c : 'none' }}/>
              ))}
            </div>
          </div>
          </DSec>

          <DSec icon="cog" title="წვდომის წესები" sub="იზოლაცია და სტატუსი">
          <div style={{ display: 'flex', flexDirection: 'column' }}>
            <SetRow title="სივრცის ხილვადობის შეზღუდვა" desc="მომხმარებელი ხედავს მხოლოდ ამ სივრცის ამოცანებს">
              <Toggle on={isolation} onChange={setIsolation} label="სივრცის ხილვადობის შეზღუდვა"/>
            </SetRow>
            <SetRow title="აქტიური" desc="არააქტიური სივრცე გადადის არქივში">
              <Toggle on={active} onChange={setActive} label="აქტიური"/>
            </SetRow>
          </div>
          </DSec>
        </div>

        <div className="modal-f">
          <button className="tb-btn outline" onClick={onClose}>გაუქმება</button>
          <button className="tb-btn primary" style={{ marginLeft:'auto' }} disabled={!valid} onClick={submit}>{isEdit ? <><Icon n="check" size={14}/> შენახვა</> : 'შექმნა'}</button>
        </div>
      </div>
    </div>,
    document.body
  );
};

const SpacesPanel = ({ onToast }) => {
  const [spaces, setSpaces] = useStateS(UTMS_SPACES.map(s => ({ ...s, active: true })));
  const [drawer, setDrawer] = useStateS(false);
  const [editSp, setEditSp] = useStateS(null);
  const [del, setDel] = useStateS(null);
  const [trash, setTrash] = useStateS(() => (window.UTMS_SPACES_TRASH = window.UTMS_SPACES_TRASH || []).slice());
  const toggle = (id) => setSpaces(spaces.map(s => s.id === id ? { ...s, active: !s.active } : s));
  const remove = (s) => {
    const i = UTMS_SPACES.findIndex(x => x.id === s.id);
    if (i > -1) UTMS_SPACES.splice(i, 1);
    window.UTMS_SPACES_TRASH.unshift({ ...s, deletedAt: (d => `${d.getDate()} ${(window.GE_MON || [])[d.getMonth()] || ''}, ${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`)(new Date()) });
    setTrash(window.UTMS_SPACES_TRASH.slice());
    window.dispatchEvent(new CustomEvent('utms-spaces', { detail: null }));
    setSpaces(prev => prev.filter(x => x.id !== s.id)); setDel(null);
    onToast && onToast('სივრცე წაიშალა — ' + s.id);
  };
  const restore = (s) => {
    const { deletedAt, ...sp } = s;
    window.UTMS_SPACES_TRASH = window.UTMS_SPACES_TRASH.filter(x => x.id !== s.id);
    setTrash(window.UTMS_SPACES_TRASH.slice());
    if (!UTMS_SPACES.some(x => x.id === sp.id)) UTMS_SPACES.push(sp);
    window.dispatchEvent(new CustomEvent('utms-spaces', { detail: sp }));
    setSpaces(prev => prev.some(x => x.id === sp.id) ? prev : [...prev, sp]);
    onToast && onToast('სივრცე აღდგა — ' + sp.id);
  };
  return (
    <div className="card">
      <SecHead title="სამუშაო სივრცეები" sub={`${spaces.length} / 100 ლიმიტი`}/>
      <div className="card-b">
        <div style={{ display: 'flex', flexDirection: 'column' }}>
          <div className="set-sp-row set-sp-head" aria-hidden="true">
            <span/><span>სივრცე</span><span>დატვირთვა</span><span>სტატუსი</span><span>ხილული</span><span/><span/><span/>
          </div>
          {spaces.map(s => {
            const count = UTMS_TASKS.filter(t => t.space === s.id && !t.parent).length;
            return (
              <div key={s.id} className="set-sp-row">
                <span style={{ width: 12, height: 12, borderRadius: 4, background: s.color, flexShrink: 0 }}/>
                <div style={{ flex: 1, minWidth: 0 }}>
                  <div style={{ fontSize: 13.5, fontWeight: 600 }}>{s.name}</div>
                  <div className="mono" style={{ fontSize: 12, color: 'var(--muted-2)', letterSpacing: '0.06em', marginTop: 2 }}>
                    {s.id} · {count} / 10 000 ამოცანა
                  </div>
                </div>
                <div className="bar" style={{ width: 120 }}><i style={{ width: Math.min(100, (count / 100) * 100) + '%', background: s.color }}/></div>
                <span className={'pill ' + (s.active ? 'green' : 'gray')} style={{ fontSize: 12 }}>
                  <span className="pdot"/>{s.active ? 'აქტიური' : 'არქივი'}
                </span>
                <span className={'set-sp-vis' + (s.isolation === false ? ' on' : '')} title="სივრცის ხილვადობა სხვა სივრცის მომხმარებლებისთვის">{s.isolation === false ? 'კი' : 'არა'}</span>
                <Toggle on={s.active} onChange={() => toggle(s.id)}/>
                <button className="sp-edit" title="რედაქტირება" aria-label={'რედაქტირება — ' + s.name} onClick={() => setEditSp(s)}><Icon n="pencil" size={15}/></button>
                <button className="sp-edit sp-del" title="წაშლა" aria-label={'წაშლა — ' + s.name} onClick={() => setDel(del === s.id ? null : s.id)}><Icon n="trash" size={15}/></button>
                {del === s.id && (
                  <div className="sp-del-cf" role="alert">
                    <span>წაიშალოს „{s.name}“?{count > 0 && <> მასზე მიბმულია {count} ამოცანა.</>}</span>
                    <button className="tb-btn outline sm grp-danger" onClick={() => remove(s)}><Icon n="trash" size={12}/> წაშლა</button>
                    <button className="tb-btn outline sm" onClick={() => setDel(null)}>გაუქმება</button>
                  </div>
                )}
              </div>
            );
          })}
        </div>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginTop: 16 }}>
          <span style={{ fontSize: 12, color: 'var(--muted)' }}>სივრცის ხილვადობის შეზღუდვა აქტიურია — მომხმარებელი ხედავს მხოლოდ საკუთარ სივრცეს (§3.1).</span>
          <button className="tb-btn outline" onClick={() => setDrawer(true)}><Icon n="plus" size={13}/> ახალი სივრცე</button>
        </div>
        {trash.length > 0 && (
          <div className="sp-trash">
            <div className="sp-trash-h"><Icon n="trash" size={13}/> წაშლილი სივრცეები <span className="mono">{trash.length}</span></div>
            {trash.map(s => (
              <div key={s.id} className="sp-trash-row">
                <span style={{ width: 12, height: 12, borderRadius: 4, background: s.color, flexShrink: 0, opacity: .5 }}/>
                <div style={{ flex: 1, minWidth: 0 }}>
                  <div style={{ fontSize: 13, fontWeight: 600, color: 'var(--ink-2)' }}>{s.name}</div>
                  <div className="mono" style={{ fontSize: 12, color: 'var(--muted-2)', letterSpacing: '0.06em', marginTop: 2 }}>{s.id} · წაიშალა {s.deletedAt}</div>
                </div>
                <button className="tb-btn outline sm" onClick={() => restore(s)}><Icon n="revert" size={12}/> აღდგენა</button>
              </div>
            ))}
          </div>
        )}
      </div>
      <NewSpaceDrawer open={drawer} onClose={() => setDrawer(false)} taken={spaces.map(s => s.id)}
        onCreate={(s) => { setSpaces(prev => [...prev, { ...s, active: s.active !== false }]); onToast && onToast('სივრცე შექმნილია — ' + s.id); }}/>
      <NewSpaceDrawer open={!!editSp} edit={editSp} onClose={() => setEditSp(null)} taken={spaces.map(s => s.id)}
        onSave={(s) => { setSpaces(prev => prev.map(x => x.id === s.id ? s : x)); onToast && onToast('სივრცე განახლდა — ' + s.id); }}/>
    </div>
  );
};

// ---------- AI Gateway ----------
const AIGatewayPanel = ({ role }) => {
  const [provider, setProvider] = useStateS('tbd');
  const [residency, setResidency] = useStateS('eu_ge');
  const [rate, setRate] = useStateS(10);
  const [timeout, setTimeout] = useStateS(10);
  const [privacy, setPrivacy] = useStateS(true);
  const [injection, setInjection] = useStateS(true);
  const [fallback, setFallback] = useStateS(true);
  const features = [
    ['Prompt-to-Task გენერატორი', 'AI ქმნის ამოცანის სრულ სტრუქტურას მოკლე კონცეფციიდან', true],
    ['Intelligent Copilot', 'კონტექსტური ჩატი ამოცანის ბარათში', true],
    ['Predictive Analytics', 'რისკისა და ვადის გადაცილების პროგნოზი', true],
    ['Change Request Justification', 'CR-ის არგუმენტირებული ფორმულირება', true],
    ['Smart Tags + Fuzzy Search', 'თეგების შემოთავაზება და დუბლიკატების პრევენცია', true],
  ];
  return (
    <>
      <div className="card">
        <SecHead title="AI Gateway — პროვაიდერი" sub="§7.6"/>
        <div className="card-b">
          <div style={{ background: 'var(--amber-soft)', border: '1px solid #FBC257', color: '#B57400', borderRadius: 12, padding: '12px 16px', fontSize: 12.5, lineHeight: 1.5, marginBottom: 4, display: 'flex', gap: 10 }}>
            <Icon n="flag" size={16}/>
            <span>პროვაიდერი <b>ჯერ არ არის შერჩეული</b>. სისტემა ინტეგრირებულია აბსტრაქციის შრით — პროვაიდერის შეცვლა კოდის ხელახალი წერის გარეშეა შესაძლებელი.</span>
          </div>
          <SetRow title="AI Engine პროვაიდერი" desc="შერჩევის კრიტერიუმები: Data Residency, on-prem deployment, ქართული ენა, SLA, ღირებულება 300 მომხმარებელზე.">
            <USelect className="sel" style={sel} value={provider} onChange={e => setProvider(e.target.value)}>
              <option value="tbd">ჯერ არ არის შერჩეული</option>
              <option value="a">Provider A (Self-hosted LLM)</option>
              <option value="b">Provider B (EU API)</option>
              <option value="c">Provider C (GE on-prem)</option>
            </USelect>
          </SetRow>
          <SetRow title="Data Residency" desc="მონაცემთა ფიზიკური განთავსების რეგიონი.">
            <USelect className="sel" style={sel} value={residency} onChange={e => setResidency(e.target.value)}>
              <option value="eu_ge">ევროპა / საქართველო</option>
              <option value="ge">მხოლოდ საქართველო</option>
              <option value="eu">მხოლოდ ევროპა</option>
            </USelect>
          </SetRow>
        </div>
      </div>

      <VcModesCard role={role}/>

      <div className="card">
        <SecHead title="Gateway — ტექნიკური ლიმიტები"/>
        <div className="card-b">
          <SetRow title="Privacy Layer (ანონიმიზაცია)" desc="ყველა მოთხოვნიდან იხსნება PII (სახელი, ID, ელ-ფოსტა) გაგზავნამდე." locked>
            <span className="pill green" style={{ fontSize: 12 }}><span className="pdot"/>სავალდებულო</span>
            <Toggle on={privacy} onChange={setPrivacy} disabled/>
          </SetRow>
          <SetRow title="Prompt Injection ფილტრი" desc="მომხმარებლის ტექსტი ფილტრდება injection-შეტევების პრევენციისთვის.">
            <Toggle on={injection} onChange={setInjection}/>
          </SetRow>
          <SetRow title="Fallback ლოგიკა" desc="AI-ის მიუწვდომლობისას CRUD უწყვეტია; UI აჩვენებს „AI ასისტენტი დროებით მიუწვდომელია“.">
            <Toggle on={fallback} onChange={setFallback}/>
          </SetRow>
          <SetRow title="Rate Limiting" desc="მაქს. AI-მოთხოვნა წამში სისტემის დონეზე (FIFO რიგი).">
            <input className="num" style={numInput} type="number" value={rate} onChange={e => setRate(+e.target.value)}/>
            <span className="mono" style={{ fontSize: 12, color: 'var(--muted)' }}>req/წმ</span>
          </SetRow>
          <SetRow title="Timeout" desc="პასუხის მაქს. ლოდინი; გადაცილებისას ერთვება Fallback.">
            <input className="num" style={numInput} type="number" value={timeout} onChange={e => setTimeout(+e.target.value)}/>
            <span className="mono" style={{ fontSize: 12, color: 'var(--muted)' }}>წმ</span>
          </SetRow>
        </div>
      </div>

      <div className="card">
        <SecHead title="AI ფუნქციები" sub="§7.1–7.5"/>
        <div className="card-b">
          {features.map(([t, d]) => <FeatureToggle key={t} title={t} desc={d}/>)}
        </div>
      </div>
    </>
  );
};
const FeatureToggle = ({ title, desc }) => {
  const [on, setOn] = useStateS(true);
  return <SetRow title={title} desc={desc}><Toggle on={on} onChange={setOn}/></SetRow>;
};

// ---------- Users (role assignment) ----------
const ROLE_OPTS = [
  { k: 'Administrator', ka: 'ადმინისტრატორი', color: '#1D4E89' },
  { k: 'Head',          ka: 'უფროსი / დეკანი', color: '#0F766E' },
  { k: 'Author',        ka: 'ავტორი',         color: '#0EA5E9' },
  { k: 'Owner',         ka: 'ძირ. შემსრულებელი', color: '#10B981' },
  { k: 'Curator',       ka: 'კურატორი',       color: '#F59E0B' },
  { k: 'Stakeholder',   ka: 'ჩართული მხარე',  color: '#F43F5E' },
];
const USER_META = {
  u1: { email: 't.koreli@university.ge',    title: 'ციფრული სერვისების უფროსი', dept: 'IT ადმინისტრაცია',        src: 'sso' },
  u2: { email: 'g.janelidze@university.ge', title: 'ასოცირებული პროფესორი', dept: 'კომპ. მეცნ. ფაკულტეტი',  src: 'sso', mgr: 'u4' },
  u3: { email: 'n.matiashvili@university.ge', title: 'ასისტენტ-პროფესორი', dept: 'კომპ. მეცნ. ფაკულტეტი', src: 'sso', mgr: 'u4' },
  u4: { email: 'l.beridze@university.ge',   title: 'დეპარტამენტის ხელმძღვანელი', dept: 'კომპ. მეცნ. ფაკულტეტი',  src: 'sso' },
  u5: { email: 'a.chelidze@university.ge',  title: 'ხარისხის უზრუნველყოფის მენეჯერი', dept: 'ხარისხის სამსახური',      src: 'manual' },
  u6: { email: 'd.kiknadze@university.ge',  title: 'მთავარი მკვლევარი', dept: 'კვლევითი ცენტრი',         src: 'sso' },
};
const ORG_STAFF = [
  { id: 's1', name: 'ირაკლი გოგუაძე',   color: '#0EA5E9', role: 'Stakeholder', email: 'i.goguadze@university.ge',   title: 'სისტემური ადმინისტრატორი', dept: 'IT ადმინისტრაცია', src: 'sso', mgr: 'u1' },
  { id: 's2', name: 'მარიამ ხარაიშვილი', color: '#8A6A12', role: 'Stakeholder', email: 'm.kharaishvili@university.ge', title: 'IT მხარდაჭერის სპეციალისტი', dept: 'IT ადმინისტრაცია', src: 'sso', mgr: 'u1' },
  { id: 's3', name: 'საბა ლომიძე',      color: '#F43F5E', role: 'Stakeholder', email: 's.lomidze@university.ge',    title: 'ლაბორანტი', dept: 'კომპ. მეცნ. ფაკულტეტი', src: 'sso', mgr: 'u2' },
  { id: 's4', name: 'ქეთევან ნოზაძე',   color: '#10B981', role: 'Stakeholder', email: 'k.nozadze@university.ge',    title: 'ხარისხის სპეციალისტი', dept: 'ხარისხის სამსახური', src: 'sso', mgr: 'u5' },
  { id: 's5', name: 'ლუკა ცინცაძე',     color: '#F59E0B', role: 'Owner',       email: 'l.tsintsadze@university.ge', title: 'უფროსი მკვლევარი', dept: 'კვლევითი ცენტრი', src: 'sso', mgr: 'u6' },
  { id: 's6', name: 'ელენე მაჭავარიანი', color: '#1D4E89', role: 'Owner',       email: 'e.machavariani@university.ge', title: 'მკვლევარი', dept: 'კვლევითი ცენტრი', src: 'sso', mgr: 'u6' },
  { id: 's7', name: 'ნათია კვარაცხელია', color: '#10B981', role: 'Head',        email: 'n.kvaratskhelia@university.ge', title: 'ფაკულტეტის დეკანი', dept: 'ბიზნესის ფაკულტეტი', src: 'sso' },
  { id: 's8', name: 'ზურაბ ჩხეიძე',     color: '#0EA5E9', role: 'Owner',       email: 'z.chkheidze@university.ge',  title: 'პროფესორი', dept: 'ბიზნესის ფაკულტეტი', src: 'sso', mgr: 's7' },
  { id: 's9', name: 'თეონა ბაქრაძე',    color: '#8A6A12', role: 'Author',      email: 't.bakradze@university.ge',   title: 'ასოცირებული პროფესორი', dept: 'ბიზნესის ფაკულტეტი', src: 'sso', mgr: 's7' },
];
const DEPT_OPTS = ['IT ადმინისტრაცია','კომპ. მეცნ. ფაკულტეტი','ხარისხის სამსახური','კვლევითი ცენტრი','ბიზნესის ფაკულტეტი'];
const AV_COLORS = ['#1D4E89','#0EA5E9','#10B981','#F59E0B','#F43F5E','#8A6A12'];
const geInitials = (name) => {
  const p = name.trim().split(/\s+/).filter(Boolean);
  return ((p[0] || '').slice(0,1) + (p[1] || '').slice(0,1)) || (p[0] || '?').slice(0,2);
};

const InviteModal = ({ open, onClose, onInvite, existing }) => {
  const [name, setName] = useStateS('');
  const [email, setEmail] = useStateS('');
  const [dept, setDept] = useStateS(DEPT_OPTS[1]);
  const [title, setTitle] = useStateS('');
  const [role, setRole] = useStateS('Author');
  const [touched, setTouched] = useStateS(false);

  useEffectS(() => {
    if (open) { setName(''); setEmail(''); setTitle(''); setDept(DEPT_OPTS[1]); setRole('Author'); setTouched(false); }
  }, [open]);

  const emailOk = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email.trim());
  const dupe = existing.some(u => (u.email || '').toLowerCase() === email.trim().toLowerCase());
  const errs = {
    name: !name.trim() ? 'სახელი სავალდებულოა' : null,
    email: !email.trim() ? 'ელ-ფოსტა სავალდებულოა' : !emailOk ? 'ელ-ფოსტის ფორმატი არასწორია' : dupe ? 'ეს ელ-ფოსტა უკვე დამატებულია' : null,
  };
  const valid = !errs.name && !errs.email;

  const submit = (e) => {
    e.preventDefault();
    setTouched(true);
    if (!valid) return;
    onInvite({ name: name.trim(), email: email.trim().toLowerCase(), title: title.trim(), dept, role });
  };

  return (
    <div className={'modal-overlay' + (open ? ' show' : '')} aria-hidden={open ? undefined : 'true'} onClick={onClose}>
      <form className="modal inv-modal" role="dialog" aria-modal="true" aria-label="მომხმარებლის მოწვევა"
        onClick={e => e.stopPropagation()} onSubmit={submit}>
        <div className="modal-h">
          <div className="ti"><div>
            <h2>მომხმარებლის მოწვევა</h2>
            <div className="sub">მოწვევა იგზავნება ელ-ფოსტით. როლი შეიძლება შემდეგაც შეიცვალოს.</div>
          </div></div>
          <button type="button" className="tb-btn icon" aria-label="დახურვა" onClick={onClose}><Icon n="x" size={15}/></button>
        </div>

        <div className="inv-body nt-body">
          <DSec icon="user" title="პირადი ინფორმაცია" sub="ვის ეგზავნება მოწვევა">
          <div className="field-row-2">
          <label className="inv-f">
            <span className="k">სახელი და გვარი</span>
            <input value={name} autoFocus onChange={e => setName(e.target.value)}
              className={touched && errs.name ? 'bad' : ''} placeholder="მაგ. ნინო მათიაშვილი"/>
            {touched && errs.name && <span className="er"><Icon n="info" size={12}/>{errs.name}</span>}
          </label>

          <label className="inv-f">
            <span className="k">ელ-ფოსტა</span>
            <input value={email} type="email" inputMode="email" onChange={e => setEmail(e.target.value)}
              className={touched && errs.email ? 'bad' : ''} placeholder="name@university.ge"/>
            {touched && errs.email && <span className="er"><Icon n="info" size={12}/>{errs.email}</span>}
          </label>
          </div>
          <div className="field-row-2">
          <label className="inv-f">
            <span className="k">თანამდებობა</span>
            <input value={title} onChange={e => setTitle(e.target.value)} placeholder="მაგ. ასისტენტ-პროფესორი"/>
          </label>

          <label className="inv-f">
            <span className="k">სტრუქტურული ერთეული</span>
            <USelect value={dept} onChange={e => setDept(e.target.value)}>
              {DEPT_OPTS.map(d => <option key={d} value={d}>{d}</option>)}
            </USelect>
          </label>
          </div>
          </DSec>

          <DSec icon="cog" title="როლი და უფლებები" sub="რას ხედავს და რა შეუძლია">
          <div className="inv-f">
            <span className="k">როლი</span>
            <div className="inv-roles">
              {ROLE_OPTS.map(r => (
                <button key={r.k} type="button" className={'inv-role' + (role === r.k ? ' on' : '')}
                  style={{ '--rc': r.color }} aria-pressed={role === r.k} onClick={() => setRole(r.k)}>
                  <i/><span>{r.ka}</span>
                </button>
              ))}
            </div>
            <span className="hint">როლი განსაზღვრავს, რა ხედავს და რა შეუძლია მომხმარებელს — §3 / §10.2</span>
          </div>
          <StdDefaults role={role}/>
          </DSec>
        </div>

        <div className="modal-f">
          <button type="button" className="tb-btn outline" onClick={onClose}>გაუქმება</button>
          <button type="submit" className="tb-btn primary" style={{ marginLeft:'auto' }}>მოწვევის გაგზავნა</button>
        </div>
      </form>
    </div>
  );
};

const dashPresetLabel = (id) => ((window.DB_PRESETS || []).find(p => p.id === id) || {}).label || id;
const StdDefaults = ({ role }) => {
  const p = defaultPrefsFor(role);
  const sc = UTMS_SCOPE_META[p.scope];
  const notif = [p.inapp && 'In-app', p.digest && 'Email digest 09:00', p.mentions && '@ხსენებები', p.push && 'Push'].filter(Boolean).join(' · ');
  return (
    <div className="inv-defs" aria-live="polite">
      <div className="inv-defs-h"><Icon n="check" size={13}/><b>სტანდარტული პარამეტრები</b><span>დაყენდება ავტომატურად</span></div>
      <dl>
        <div className="hl"><dt>დეშბორდის ხედი</dt><dd>{dashPresetLabel(p.dash)} <span>· {sc.label}</span></dd></div>
        <div><dt>საწყისი გვერდი</dt><dd>დეშბორდი</dd></div>
        <div><dt>ენა და ფორმატი</dt><dd>ქართული · 31.12.2026 · UTC+4</dd></div>
        <div><dt>შეტყობინებები</dt><dd>{notif}</dd></div>
      </dl>
      <p>{sc.desc}. პირად პარამეტრებს მომხმარებელი შემდეგ თავად შეცვლის; ხედვის არეალი როლით განისაზღვრება.</p>
    </div>
  );
};

const UsersPanel = ({ role, onToast }) => {
  const [tab, setTab] = useStateS('users');
  const [, setGv] = useStateS(0);
  const [users, setUsers] = useStateS(
    [...UTMS_USERS.map(u => ({ ...u, ...USER_META[u.id], active: true })),
     ...ORG_STAFF.map(u => ({ ...u, initials: geInitials(u.name), active: true }))]
  );
  const [open, setOpen] = useStateS(() => new Set(['u1']));
  const [q, setQ] = useStateS('');
  const [invOpen, setInvOpen] = useStateS(false);
  const [sent, setSent] = useStateS(null);

  const invite = ({ name, email, title, dept, role }) => {
    const id = 'inv' + Date.now();
    const head = users.find(u => u.dept === dept && !users.some(m => m.id === u.mgr && m.dept === dept));
    setUsers(prev => [{ id, name, initials: geInitials(name), color: AV_COLORS[prev.length % AV_COLORS.length],
      role, email, title, dept, src: 'manual', mgr: head ? head.id : undefined, active: false, pending: true, prefs: defaultPrefsFor(role) }, ...prev]);
    if (head) setOpen(o => new Set([...o, head.id]));
    setInvOpen(false);
    setSent(name);
  };
  useEffectS(() => { if (!sent) return; const t = setTimeout(() => setSent(null), 5000); return () => clearTimeout(t); }, [sent]);
  const setRole = (id, role) => {
    const u = users.find(x => x.id === id);
    setUsers(users.map(x => x.id === id ? { ...x, role, prefs: { ...(x.prefs || {}), dash: defaultPrefsFor(role).dash, scope: defaultPrefsFor(role).scope } } : x));
    onToast && u && onToast(`${u.name}: დეშბორდის ნაგულისხმევი ხედი → „${dashPresetLabel(defaultPrefsFor(role).dash)}“`);
  };
  const toggle = (id) => setUsers(users.map(u => u.id === id ? { ...u, active: !u.active } : u));
  const confirmInvite = (id) => setUsers(users.map(u => u.id === id ? { ...u, pending: false, active: true } : u));
  const ql = q.trim().toLowerCase();
  const hit = (u) => !ql || u.name.toLowerCase().includes(ql) || (u.email || '').includes(ql) || (u.title || '').toLowerCase().includes(ql);
  const kids = (id) => users.filter(u => u.mgr === id);
  const visible = (u) => hit(u) || kids(u.id).some(visible);
  const countAll = (id) => kids(id).reduce((n, k) => n + 1 + countAll(k.id), 0);
  const heads = users.filter(u => !users.some(m => m.id === u.mgr));
  const depts = [...DEPT_OPTS, ...heads.map(h => h.dept).filter(d => !DEPT_OPTS.includes(d))]
    .map(d => ({ d, heads: heads.filter(h => h.dept === d && visible(h)), n: users.filter(u => u.dept === d).length }))
    .filter(g => g.heads.length);
  const expandable = users.filter(u => kids(u.id).length).map(u => u.id);
  const allOpen = expandable.every(id => open.has(id));
  const flip = (id) => setOpen(o => { const n = new Set(o); n.has(id) ? n.delete(id) : n.add(id); return n; });
  const nameOf = (id) => (users.find(u => u.id === id) || {}).name;
  const td = { padding: '14px 16px', borderBottom: '1px solid var(--line-2)' };
  const roleColor = (k) => (ROLE_OPTS.find(r => r.k === k) || {}).color || 'var(--muted)';

  const tabs = (
    <div className="tabs grp-tabs" role="tablist" aria-label="მომხმარებლები და ჯგუფები">
      <button role="tab" className="tab" aria-selected={tab === 'users'} onClick={() => setTab('users')}><Icon n="user" size={14}/>მომხმარებლები<span className="n">{users.length}</span></button>
      <button role="tab" className="tab" aria-selected={tab === 'groups'} onClick={() => setTab('groups')}><Icon n="users" size={14}/>ჯგუფები<span className="n">{UTMS_GROUPS.length}</span></button>
      <button role="tab" className="tab" aria-selected={tab === 'ai'} onClick={() => setTab('ai')}><Icon n="bot" size={14}/>AI თიქეთები<span className="n">{users.filter(u => !u.pending && aiIsCreator(u.id)).length}</span></button>
    </div>
  );
  if (tab === 'groups') return <>{tabs}<GroupsPanel people={users} role={role} onToast={onToast} onChange={() => setGv(v => v + 1)}/></>;
  if (tab === 'ai') return <>{tabs}<AiAccessPanel role={role} onToast={(m) => { setGv(v => v + 1); onToast && onToast(m); }}/></>;

  return (
    <>
    {tabs}
    <div className="card">
      <SecHead title="მომხმარებლები & როლის მინიჭება" sub={`${users.length} მომხმარებელი · §3 / §10.2`}/>
      <div style={{ padding: '14px 20px', borderBottom: '1px solid var(--line-2)', display: 'flex', gap: 10, alignItems: 'flex-start', background: 'var(--panel-2)' }}>
        <Icon n="user" size={15}/>
        <span style={{ fontSize: 12, color: 'var(--muted)', lineHeight: 1.5 }}>
          აქ ხდება <b style={{ color: 'var(--ink)' }}>როლის მინიჭება კონკრეტულ მომხმარებელზე</b>. <span className="pill sky" style={{ fontSize: 12, verticalAlign: 'middle' }}><span className="pdot"/>SSO</span> მონიშნული მომხმარებლები სინქრონიზდება IdP-დან (SCIM 2.0); როლი იცვლება ხელით მხოლოდ Administrator-ის მიერ. <a href="#" onClick={e => e.preventDefault()} style={{ color: 'var(--primary)', fontWeight: 600 }}>როლების განსაზღვრება →</a>
        </span>
      </div>

      <div style={{ padding: '14px 20px', borderBottom: '1px solid var(--line-2)', display: 'flex', alignItems: 'center', gap: 12 }}>
        <div className="search-inp">
          <span className="si"><Icon n="search" size={14}/></span>
          <input value={q} type="search" aria-label="მომხმარებლების ძებნა" onChange={e => setQ(e.target.value)} placeholder="ძებნა სახელით, ელ-ფოსტით ან თანამდებობით…"/>
        </div>
        <button className="tb-btn outline" onClick={() => setOpen(allOpen ? new Set() : new Set(expandable))} aria-pressed={allOpen}>
          <Icon n={allOpen ? 'chevUp' : 'chevDown'} size={13}/> {allOpen ? 'ყველას ჩაკეცვა' : 'ყველას ჩაშლა'}
        </button>
        <button className="tb-btn outline"><Icon n="download" size={13}/> SCIM სინქი</button>
        <button className="tb-btn primary" onClick={() => setInvOpen(true)}><Icon n="plus" size={13}/> მოწვევა</button>
      </div>

      {sent && (
        <div className="inv-sent" role="status" aria-live="polite">
          <Icon n="check" size={14}/><span><b>{sent}</b> — მოწვევა გაიგზავნა, სტანდარტული პარამეტრები დაყენდა. სტატუსი დარჩება „მოლოდინში“, სანამ არ დაადასტურებს.</span>
          <button className="tb-btn icon" aria-label="დახურვა" onClick={() => setSent(null)}><Icon n="x" size={13}/></button>
        </div>
      )}
      <InviteModal open={invOpen} onClose={() => setInvOpen(false)} onInvite={invite} existing={users}/>

      <div style={{ overflowX: 'auto' }}>
        <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 12.5 }}>
          <thead>
            <tr>
              {['მომხმარებელი','თანამდებობა','წყარო','როლი','სტატუსი'].map((c, i) => (
                <th key={c} style={{ textAlign: i >= 2 && i <= 2 ? 'center' : 'left', padding: '12px 20px', fontFamily: 'HelveticaNeueGEO, HelveticaWorld, Noto Sans Georgian, sans-serif', fontSize: 12, letterSpacing: '0.08em', textTransform: 'uppercase', color: 'var(--muted)', background: 'var(--panel-2)', borderBottom: '1px solid var(--line)', whiteSpace: 'nowrap' }}>{c}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {(() => {
              const rows = [];
              const renderRow = (u, depth) => {
                const ch = kids(u.id).filter(visible);
                const isOpen = ch.length > 0 && (open.has(u.id) || !!ql);
                rows.push(
              <tr key={u.id} className={'org-row' + (depth ? ' sub' : ' head')}>
                <td style={{ ...td, paddingLeft: 16 + depth * 26 }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 11 }}>
                    {depth > 0 && <span className="org-elbow" aria-hidden="true"/>}
                    {ch.length ? (
                      <button className={'org-chev' + (isOpen ? ' on' : '')} aria-expanded={isOpen}
                        aria-label={(isOpen ? 'ჩაკეცვა: ' : 'ჩაშლა: ') + u.name} onClick={() => flip(u.id)}>
                        <Icon n="chev" size={13}/>
                      </button>
                    ) : depth === 0 ? <span style={{ width: 24, flexShrink: 0 }}/> : null}
                    <span data-tip={u.name} style={{ width: 32, height: 32, borderRadius: '50%', background: u.color, color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 12, fontWeight: 700, flexShrink: 0, opacity: u.pending ? .45 : 1, boxShadow: u.pending ? 'inset 0 0 0 2px var(--panel)' : 'none' }}>{u.initials}</span>
                    <div style={{ minWidth: 0 }}>
                      <div style={{ fontWeight: 600, fontSize: 13, display: 'flex', alignItems: 'center', gap: 7 }}>
                        <span style={{ whiteSpace: 'nowrap' }}>{u.name}</span>
                        {u.pending && <span className="pill amber" style={{ fontSize: 12 }}><span className="pdot"/>მოლოდინში</span>}
                      </div>
                      <div className="mono" style={{ fontSize: 12, color: 'var(--muted-2)' }}>{u.email}</div>
                      {ch.length > 0 && (
                        <div style={{ marginTop: 3 }}>
                          <button className="org-count" onClick={() => flip(u.id)} aria-expanded={isOpen}>
                            {countAll(u.id)} დაქვემდებარებული
                          </button>
                        </div>
                      )}
                    </div>
                  </div>
                </td>
                <td style={td}>
                  <div style={{ fontSize: 12.5, fontWeight: 500, color: u.title ? 'var(--ink)' : 'var(--muted-2)', textWrap: 'pretty', minWidth: 140 }}>{u.title || '—'}</div>
                  {u.mgr && <div style={{ fontSize: 12, color: 'var(--muted)', marginTop: 2 }}>ექვემდებარება: {nameOf(u.mgr)}</div>}
                </td>
                <td style={{ ...td, textAlign: 'center' }}>
                  <span className={'pill ' + (u.src === 'sso' ? 'sky' : 'gray')} style={{ fontSize: 12 }}><span className="pdot"/>{u.src === 'sso' ? 'SSO' : 'ხელით'}</span>
                </td>
                <td style={td}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 9 }}>
                    <span style={{ width: 9, height: 9, borderRadius: 3, background: roleColor(u.role), flexShrink: 0 }}/>
                    <USelect value={u.role} onChange={e => setRole(u.id, e.target.value)}
                      className="sel" style={{ minWidth: 150, maxWidth: 190 }} disabled={u.pending}
                      title={u.pending ? 'როლი მიენიჭება მოწვევის დადასტურების შემდეგ' : undefined}>
                      {ROLE_OPTS.map(r => <option key={r.k} value={r.k}>{r.ka}</option>)}
                    </USelect>
                  </div>
                </td>
                <td style={td}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                    {u.pending ? (
                      <button className="tb-btn outline conf-inv" onClick={() => confirmInvite(u.id)}
                        title="მოწვევის დადასტურება — როლი გააქტიურდება">
                        <Icon n="check" size={12}/> დადასტურება
                      </button>
                    ) : (
                      <>
                        <Toggle on={u.active} onChange={() => toggle(u.id)}/>
                        <span style={{ fontSize: 12, color: u.active ? 'var(--green)' : 'var(--muted-2)', fontWeight: 500 }}>
                          {u.active ? 'აქტიური' : 'გათიშული'}
                        </span>
                      </>
                    )}
                  </div>
                </td>
              </tr>
                );
                if (isOpen) ch.forEach(k => renderRow(k, depth + 1));
              };
              depts.forEach(g => {
                rows.push(
                  <tr key={'g-' + g.d} className="org-group">
                    <td colSpan={5}>
                      <div><Icon n="folder" size={14}/><b>{g.d}</b><span>{g.n} თანამშრომელი</span></div>
                    </td>
                  </tr>
                );
                g.heads.forEach(h => renderRow(h, 0));
              });
              if (!rows.length) rows.push(<tr key="empty"><td colSpan={5} style={{ ...td, textAlign: 'center', color: 'var(--muted)' }}>შედეგი ვერ მოიძებნა</td></tr>);
              return rows;
            })()}
          </tbody>
        </table>
      </div>
      <div style={{ padding: '14px 20px', fontSize: 12, color: 'var(--muted)' }}>
        როლის ცვლილება აისახება Audit Log-ში (user ID · ISO 8601 · ოპერაცია). ერთ მომხმარებელს — ერთი გლობალური როლი; ამოცანის დონეზე პასუხისმგებლობა (Owner / Curator / Stakeholder) ენიჭება ცალკე, ამოცანის ბარათში.
      </div>
    </div>
    </>
  );
};

// ---------- RBAC ----------
const RBACPanel = () => {
  const roles = [
    { k: 'Administrator', ka: 'ადმინისტრატორი', color: '#1D4E89', p: [1,1,1,1,1,1,1,1],
      desc: 'სრული პრივილეგია სისტემის ყველა პარამეტრზე — სამუშაო სივრცეების ფორმირება, მომხმარებელთა მართვა, გლობალური აუდიტი.' },
    { k: 'Head',          ka: 'სამსახურის უფროსი / დეკანი', color: '#0F766E', p: [0,1,0,0,1,0,0,0],
      desc: 'ხედავს დაქვემდებარებული თანამშრომლების ყველა დრაფტს და ამოცანებს, სადაც ისინი ძირ. განმახორციელებელი ან ჩართული მხარეა. რედაქტირების უფლების გარეშე.' },
    { k: 'Author',        ka: 'ავტორი',         color: '#0EA5E9', p: [1,1,2,2,1,0,0,0],
      desc: 'ახალი ამოცანის გენერირება. Draft სტატუსში ფლობს ცვლილებისა და წაშლის სრულ უფლებას — კურატორის თანხმობის გარეშე.' },
    { k: 'Owner',         ka: 'ძირ. შემსრულებელი', color: '#10B981', p: [0,1,3,0,1,0,0,0],
      desc: 'ოპერაციული შესრულება, მონაცემთა შეყვანა, KPI ფიქსაცია. ცვლილების მოთხოვნა მხოლოდ კურატორის თანხმობით.' },
    { k: 'Curator',       ka: 'კურატორი',       color: '#F59E0B', p: [0,1,0,0,1,1,0,0],
      desc: 'შინაარსობრივი ვერიფიკაცია, Change Request-ის განხილვა, შესრულების ფინალური ვალიდაცია — პირდაპირი რედაქტირების გარეშე.' },
    { k: 'Stakeholder',   ka: 'ჩართული მხარე',  color: '#F43F5E', p: [0,1,0,0,1,0,0,0],
      desc: 'გაცნობის რეჟიმი და კომენტარის დაფიქსირება კომუნიკაციის ველში. პარამეტრების რედაქტირების უფლების გარეშე.' },
  ];
  const cols = ['Create','Read','Update','Delete','Comment','Approve','AI Cfg','Space'];

  const [perms, setPerms]   = useStateS(roles.map(r => r.p));
  const [base, setBase]     = useStateS(roles.map(r => r.p));
  const [edit, setEdit]     = useStateS(false);
  const dirty = JSON.stringify(perms) !== JSON.stringify(base);

  const cycle = (ri, ci) => {
    if (!edit) return;
    setPerms(perms.map((row, r) => r !== ri ? row : row.map((v, c) => c !== ci ? v : (v + 1) % 4)));
  };
  const save   = () => { setBase(perms.map(r => [...r])); setEdit(false); };
  const cancel = () => { setPerms(base.map(r => [...r])); setEdit(false); };

  const cell = (v) => {
    if (v === 1) return <span style={{ color: 'var(--green-ink)', display: 'inline-flex' }} title="სრული უფლება"><Icon n="check" size={15}/></span>;
    if (v === 2) return <span className="pill gray" style={{ fontSize: 12 }}>Draft</span>;
    if (v === 3) return <span className="pill amber" style={{ fontSize: 12 }}>via CR</span>;
    return <span style={{ color: 'var(--line)', fontWeight: 700 }}>—</span>;
  };
  return (
    <>
      <div className="card">
        <div className="card-h" style={{ borderBottom: '1px solid var(--line-2)', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <div style={{ display: 'flex', alignItems: 'baseline', gap: 10, flexWrap: 'wrap' }}>
            <h3>როლები & წვდომის მატრიცა</h3>
            <span className="sub">§3 · 6-დონიანი მოდელი</span>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            {!edit && <button className="tb-btn outline" onClick={() => setEdit(true)}><Icon n="cog" size={13}/> რედაქტირება</button>}
            {edit && <span className="ed-on-pill"><Icon n="pencil" size={13}/><span className="lb">რედაქტირების რეჟიმი</span></span>}
            {edit && <EditDock dirty={dirty} onDiscard={cancel} onSave={save}/>}
          </div>
        </div>

        {!edit ? (
          <div style={{ padding: '14px 20px', borderBottom: '1px solid var(--line-2)', display: 'flex', gap: 10, alignItems: 'flex-start', background: 'var(--panel-2)' }}>
            <Icon n="user" size={15}/>
            <span style={{ fontSize: 12, color: 'var(--muted)', lineHeight: 1.5 }}>
              ცხრილი აღწერს <b style={{ color: 'var(--ink)' }}>როლების განსაზღვრებას</b> (role definition) და მათ უფლებებს — და არა კონკრეტულ მომხმარებლებს. რეალური იუზერების მინიჭება ხდება IdP სინქრონიზაციით.
            </span>
          </div>
        ) : (
          <div style={{ padding: '14px 20px', borderBottom: '1px solid var(--line-2)', display: 'flex', gap: 10, alignItems: 'flex-start', background: 'var(--amber-soft)', color: '#B57400' }}>
            <Icon n="flag" size={15}/>
            <span style={{ fontSize: 12, lineHeight: 1.5 }}>
              <b>რედაქტირების რეჟიმი.</b> დააწკაპეთ უჯრაზე უფლების გადასართავად:
              <span style={{ marginLeft: 6 }}>სრული → Draft → via CR → გათიშული.</span> ცვლილება ფიქსირდება Audit Log-ში და მოქმედებს მხოლოდ შენახვის შემდეგ.
            </span>
          </div>
        )}

        <div style={{ overflowX: 'auto' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 12.5 }}>
            <thead>
              <tr>
                <th style={{ textAlign: 'left', padding: '14px 20px', fontFamily: 'HelveticaNeueGEO, HelveticaWorld, Noto Sans Georgian, sans-serif', fontSize: 12, letterSpacing: '0.1em', textTransform: 'uppercase', color: 'var(--muted)', background: 'var(--panel-2)', borderBottom: '1px solid var(--line)' }}>როლი</th>
                {cols.map(c => (
                  <th key={c} style={{ textAlign: 'center', padding: '14px 8px', fontFamily: 'HelveticaNeueGEO, HelveticaWorld, Noto Sans Georgian, sans-serif', fontSize: 12, letterSpacing: '0.06em', textTransform: 'uppercase', color: 'var(--muted)', background: 'var(--panel-2)', borderBottom: '1px solid var(--line)' }}>{c}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {roles.map((r, ri) => (
                <tr key={r.k}>
                  <td style={{ padding: '16px 20px', borderBottom: '1px solid var(--line-2)', minWidth: 320 }}>
                    <div style={{ display: 'flex', alignItems: 'flex-start', gap: 11 }}>
                      <span style={{ width: 26, height: 26, borderRadius: 8, background: r.color, color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 12, fontWeight: 700, flexShrink: 0, marginTop: 1 }}>{r.k[0]}</span>
                      <div style={{ minWidth: 0 }}>
                        <div style={{ display: 'flex', alignItems: 'baseline', gap: 8, flexWrap: 'wrap' }}>
                          <span style={{ fontWeight: 600, fontSize: 13 }}>{r.ka}</span>
                          <span className="mono" style={{ fontSize: 12, color: 'var(--muted-2)', letterSpacing: '0.04em' }}>{r.k}</span>
                        </div>
                        <div style={{ fontSize: 12, color: 'var(--muted)', lineHeight: 1.5, marginTop: 4, maxWidth: 360, textWrap: 'pretty' }}>{r.desc}</div>
                      </div>
                    </div>
                  </td>
                  {perms[ri].map((v, ci) => {
                    const changed = edit && v !== base[ri][ci];
                    return (
                      <td key={ci} onClick={() => cycle(ri, ci)}
                        title={edit ? 'დააწკაპეთ გადასართავად' : undefined}
                        style={{
                          textAlign: 'center', padding: '14px 8px', borderBottom: '1px solid var(--line-2)',
                          cursor: edit ? 'pointer' : 'default',
                          background: changed ? 'var(--amber-soft)' : (edit ? 'rgba(232,89,12,0.025)' : 'transparent'),
                          outline: changed ? '1px solid #FBC257' : 'none', outlineOffset: -1,
                          transition: 'background .12s ease',
                        }}>
                        {cell(v)}
                      </td>
                    );
                  })}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <div className="card">
        <SecHead title="წვდომის წესები" sub="§3.1"/>
        <div className="card-b">
          <RuleToggle title="Curator-ის ავტომატური განსაზღვრა" desc="Owner-ის მინიჭებისას სისტემა იღებს უშუალო ხელმძღვანელს IdP-ის ორგ. ხიდან." on/>
          <RuleToggle title="Owner = Curator ბლოკი" desc="სისტემა ბლოკავს კონფიგურაციას სადაც Owner და Curator ერთი პირია." on locked/>
          <RuleToggle title="Action Logging (Audit Log)" desc="ნებისმიერი CRUD ფიქსირდება: user ID, ISO 8601 timestamp, ოპერაცია. ≥ 5 წელი." on locked/>
          <RuleToggle title="Soft Delete" desc="ფიზიკური წაშლა მხოლოდ Administrator-ს; დანარჩენი — is_deleted=true." on/>
        </div>
      </div>
    </>
  );
};
const RuleToggle = ({ title, desc, on: def, locked }) => {
  const [on, setOn] = useStateS(!!def);
  return <SetRow title={title} desc={desc} locked={locked}><Toggle on={on} onChange={setOn} disabled={locked}/></SetRow>;
};

// ---------- Notifications ----------
const NotifPanel = () => {
  const matrix = [
    ['ამოცანა გააქტიურდა', ['In-app','Email'], 'მაღალი', 'amber'],
    ['Change Request შეიქმნა', ['In-app','Email'], 'მაღალი', 'amber'],
    ['CR — Approved / Rejected', ['In-app','Email','Push'], 'მაღალი', 'amber'],
    ['Pending Review-ზე გადასვლა', ['In-app','Email'], 'მაღალი', 'amber'],
    ['ვადამდე 3 დღე', ['In-app','Email'], 'საშუალო', 'sky'],
    ['ვადამდე 1 დღე', ['In-app','Email','Push'], 'მაღალი', 'amber'],
    ['ვადა გავიდა (არ Approved)', ['In-app','Email','Push'], 'კრიტიკული', 'rose'],
    ['ბიუჯეტის 90% ათვისება', ['In-app','Email'], 'საშუალო', 'sky'],
  ];
  return (
    <>
      <div className="card">
        <SecHead title="არხები" sub="§12.1"/>
        <div className="card-b">
          <ChanRow title="In-app (Notification Bell)" desc="ყველა event-ისთვის — ყოველთვის ჩართული." on locked/>
          <ChanRow title="ელ-ფოსტა" desc="კრიტიკული event-ები: CR, Pending Review, ვადა." on/>
          <ChanRow title="PWA Push" desc="სტატუსის ცვლილება, CR გადაწყვეტილება." on/>
          <SetRow title="Digest რეჟიმი" desc="ერთი შეჯამებული ელ-ფოსტა ყოველ სამუშაო დღეს 09:00 (UTC+4).">
            <USelect className="sel" style={sel} defaultValue="daily">
              <option value="immediate">Immediate</option>
              <option value="daily">Daily Digest (09:00)</option>
              <option value="off">გამორთული</option>
            </USelect>
          </SetRow>
        </div>
      </div>
      <div className="card">
        <SecHead title="Event-Notification მატრიცა" sub="§12.2"/>
        <div className="card-b" style={{ display: 'flex', flexDirection: 'column' }}>
          {matrix.map(([ev, ch, pr, c]) => (
            <div key={ev} style={{ display: 'flex', alignItems: 'center', gap: 14, padding: '12px 0', borderBottom: '1px solid var(--line-2)' }}>
              <span style={{ flex: 1, fontSize: 13, fontWeight: 500 }}>{ev}</span>
              <div style={{ display: 'flex', gap: 5 }}>
                {ch.map(x => <span key={x} className="tag" style={{ fontSize: 12 }}>{x}</span>)}
              </div>
              <span className={'pill ' + c} style={{ fontSize: 12, minWidth: 78, justifyContent: 'center' }}><span className="pdot"/>{pr}</span>
            </div>
          ))}
        </div>
      </div>
    </>
  );
};
const ChanRow = ({ title, desc, on: def, locked }) => {
  const [on, setOn] = useStateS(!!def);
  return <SetRow title={title} desc={desc} locked={locked}><Toggle on={on} onChange={setOn} disabled={locked}/></SetRow>;
};

// ---------- Security ----------
const SecurityPanel = () => {
  const [idle, setIdle] = useStateS(60);
  const [maxSess, setMaxSess] = useStateS(8);
  const [concurrent, setConcurrent] = useStateS(3);
  return (
    <>
      <div className="card">
        <SecHead title="სესია" sub="§10.4"/>
        <div className="card-b">
          <SetRow title="Idle Timeout" desc="უმოქმედობის ლიმიტი ავტომატურ გასვლამდე.">
            <input className="num" style={numInput} type="number" value={idle} onChange={e => setIdle(+e.target.value)}/>
            <span className="mono" style={{ fontSize: 12, color: 'var(--muted)' }}>წთ</span>
          </SetRow>
          <SetRow title="Max Session" desc="სესიის მაქსიმალური ხანგრძლივობა.">
            <input className="num" style={numInput} type="number" value={maxSess} onChange={e => setMaxSess(+e.target.value)}/>
            <span className="mono" style={{ fontSize: 12, color: 'var(--muted)' }}>სთ</span>
          </SetRow>
          <SetRow title="კონკურენტული სესიები" desc="ლიმიტის გადაცილებისას ყველაზე ძველი სესია წყდება.">
            <input className="num" style={numInput} type="number" value={concurrent} onChange={e => setConcurrent(+e.target.value)}/>
            <span className="mono" style={{ fontSize: 12, color: 'var(--muted)' }}>მაქს.</span>
          </SetRow>
        </div>
      </div>
      <div className="card">
        <SecHead title="ტრანსპორტი & წვდომა"/>
        <div className="card-b">
          <RuleToggle title="TLS გადამისამართება" desc="ყველა HTTP → HTTPS; მინ. TLS 1.2 (რეკ. 1.3)." on locked/>
          <RuleToggle title="RBAC server-side ვალიდაცია" desc="ყველა API endpoint role-ს ამოწმებს სერვერზე." on locked/>
          <SetRow title="iFrame CSP — frame-ancestors" desc="უნივერსიტეტის პორტალის დომენი iFrame ჩასართავად.">
            <input className="sel mono" style={{ minWidth: 220 }} aria-label="frame-ancestors დომენი" defaultValue="portal.university.ge"/>
          </SetRow>
        </div>
      </div>
      <div className="card">
        <SecHead title="სარეზერვო ასლი & Snapshot" sub="§8 P-08 · §11.4"/>
        <div className="card-b">
          <SetRow title="RPO (Recovery Point Objective)" desc="მაქს. დასაშვები მონაცემის დაკარგვა.">
            <USelect className="sel" style={sel} defaultValue="24"><option value="12">≤ 12 სთ</option><option value="24">≤ 24 სთ</option></USelect>
          </SetRow>
          <SetRow title="Backup სიხშირე" desc="დღიური incremental + კვირეული full backup.">
            <USelect className="sel" style={sel} defaultValue="inc"><option value="inc">Incremental + Weekly Full</option><option value="full">მხოლოდ Full (დღიური)</option></USelect>
          </SetRow>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', paddingTop: 16 }}>
            <span style={{ fontSize: 12, color: 'var(--muted)' }}>სემესტრის დახურვა ქმნის უცვლელ Snapshot-ს (≤ 5 წთ) + AI შეჯამება + Benchmarking.</span>
            <button className="tb-btn outline"><Icon n="download" size={13}/> Close Semester</button>
          </div>
        </div>
      </div>
    </>
  );
};

// ---------- IdP ----------
const IdPPanel = () => (
  <>
    <div className="card">
      <SecHead title="Identity Provider (IdP)" sub="§10.2"/>
      <div className="card-b">
        <SetRow title="SSO პროტოკოლი" desc="ერთიანი ავტენტიფიკაცია უნივერსიტეტის დირექტორიასთან.">
          <USelect className="sel" style={sel} defaultValue="saml"><option value="saml">SAML 2.0</option><option value="oidc">OIDC</option></USelect>
        </SetRow>
        <SetRow title="User & Org Sync" desc="მომხმარებლები და ორგ. სტრუქტურა — Curator-ის ავტო-განსაზღვრისთვის.">
          <USelect className="sel" style={sel} defaultValue="scim"><option value="scim">SCIM 2.0</option><option value="ldap">LDAP Sync</option></USelect>
        </SetRow>
        <RuleToggle title="SSO Token Passthrough (iFrame)" desc="UTMS პორტალში iFrame-ად — ხელახალი login-ის გარეშე." on/>
      </div>
    </div>
    <div className="card">
      <SecHead title="API & Deployment"/>
      <div className="card-b">
        <RuleToggle title="On-premise Deployment" desc="ლოკალური სერვერები — ინფორმაციული სუვერენიტეტი." on locked/>
        <RuleToggle title="RESTful API (API-first)" desc="თავსებადობა SIS-თან; FinSys — v2.0." on/>
        <RuleToggle title="PWA (Progressive Web App)" desc="მობილური წვდომა + push შეტყობინებები." on/>
      </div>
    </div>
  </>
);

Object.assign(window, { SettingsView, NewSpaceDrawer,
  UTMS_ORG_STAFF: ORG_STAFF.map(u => ({ ...u, initials: geInitials(u.name) })), UTMS_USER_META: USER_META });
