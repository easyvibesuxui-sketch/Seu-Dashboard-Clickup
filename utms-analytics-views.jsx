// UTMS — Analytics: role-based defaults + saved / shared views + share receipt + view manager

const AN_VIEWS_KEY = 'utms.analytics.views.v1';
const AN_ROLE_KEY  = 'utms.analytics.roledefaults.v1';
const AN_SEEN_KEY  = 'utms.analytics.seenshares.v1';
const AN_ME = 'u1';

// Roles in the system → default analytics preset
const AN_ROLES = [
  { id:'Administrator', label:'ადმინისტრატორი', preset:'full' },
  { id:'Rector',        label:'რექტორატი',      preset:'rector' },
  { id:'Dean',          label:'დეკანი',         preset:'dean' },
  { id:'Finance',       label:'ფინანსური სამსახური', preset:'finance' },
  { id:'Curator',       label:'კურატორი',       preset:'dean' },
  { id:'Stakeholder',   label:'დაინტერესებული მხარე', preset:'lean' },
];
const anRole = id => AN_ROLES.find(r=>r.id===id) || AN_ROLES[0];
const anKey = e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); e.currentTarget.click(); } };

const loadRoleDefaults = () => {
  const base = {}; AN_ROLES.forEach(r => base[r.id] = { kind:'preset', ref:r.preset });
  try { const r = JSON.parse(localStorage.getItem(AN_ROLE_KEY)); if (r) return { ...base, ...r }; } catch(e){}
  return base;
};
const saveRoleDefaults = d => { try { localStorage.setItem(AN_ROLE_KEY, JSON.stringify(d)); } catch(e){} };

// Seeded shared views (as if colleagues published them)
const AN_SEED_VIEWS = [
  { id:'v-dean-std', name:'დეკანატის სტანდარტი', owner:'u2', scope:'org', roles:['Dean','Curator'],
    sharedWith:[], updated:'12 იან. 2026',
    layout:{ preset:'custom', metrics:['tasks','progress','ontime','overdue'],
      widgets:[{id:'status',size:'half'},{id:'risk',size:'half'},{id:'team',size:'half'},{id:'funnel',size:'half'},{id:'kpitable',size:'full'}],
      spaces:['FAC.CS','FAC.BIZ','ADM','RES'] } },
  { id:'v-fin-ctrl', name:'ფინანსური კონტროლი', owner:'u3', scope:'space', roles:['Finance'],
    sharedWith:['u1','u4'], updated:'8 იან. 2026',
    layout:{ preset:'custom', metrics:['budget','approval','overdue'],
      widgets:[{id:'budget',size:'half'},{id:'heatmap',size:'full'},{id:'snapshots',size:'full'}],
      spaces:['ADM','RES'] } },
];
const loadViews = () => {
  try { const r = JSON.parse(localStorage.getItem(AN_VIEWS_KEY)); if (Array.isArray(r)) return r; } catch(e){}
  return AN_SEED_VIEWS;
};
const saveViews = v => { try { localStorage.setItem(AN_VIEWS_KEY, JSON.stringify(v)); } catch(e){} };
const loadSeen = () => { try { const r = JSON.parse(localStorage.getItem(AN_SEEN_KEY)); if (Array.isArray(r)) return r; } catch(e){} return []; };
const saveSeen = s => { try { localStorage.setItem(AN_SEEN_KEY, JSON.stringify(s)); } catch(e){} };

const AN_SCOPES = [
  { id:'private', label:'მხოლოდ მე', desc:'ხედი შენს პროფილზე რჩება', icon:'user' },
  { id:'space',   label:'სამუშაო სივრცე', desc:'ხედავენ მონიშნული სივრცის წევრები', icon:'folder' },
  { id:'org',     label:'მთელი უნივერსიტეტი', desc:'ხელმისაწვდომია ყველა თანამშრომლისთვის', icon:'dash' },
];
const anScopePill = scope => scope==='org'
  ? <span className="pill indigo"><span className="pdot"/>ყველა თანამშრომელი</span>
  : scope==='space'
    ? <span className="pill sky"><span className="pdot"/>გაზიარებული</span>
    : <span className="pill gray"><span className="pdot"/>მხოლოდ მე</span>;

// ============ SAVE / SHARE DRAWER ============
const AnShareModal = ({ open, onClose, view, layout, onCommit, roleDefaults, onRoleDefault, onManage, linkBase }) => {
  const editing = !!view;
  const [name, setName] = React.useState('');
  const [people, setPeople] = React.useState([]);
  const [everyone, setEveryone] = React.useState(false);
  const [roles, setRoles] = React.useState([]);
  const [more, setMore] = React.useState(false);
  const [copied, setCopied] = React.useState(false);
  const [done, setDone] = React.useState(null);
  React.useEffect(() => {
    if (!open) return;
    setName(view ? view.name : 'ჩემი ანალიტიკა');
    setPeople(view ? (view.sharedWith||[]) : []);
    setEveryone(view ? view.scope==='org' : false);
    setRoles(view ? (view.roles||[]) : []);
    setMore(view ? !!(view.roles||[]).length : false);
    setCopied(false); setDone(null);
  }, [open, view && view.id]);

  const tgl = (arr,set,v) => set(arr.includes(v) ? arr.filter(x=>x!==v) : [...arr,v]);
  const scope = everyone ? 'org' : (people.length ? 'space' : 'private');
  const commit = () => {
    const id = view ? view.id : 'v-'+Date.now().toString(36);
    const saved = { id, name: name.trim()||'ხედი', owner: view?view.owner:AN_ME, scope,
      sharedWith: people, roles, updated:'დღეს',
      layout: view ? view.layout : JSON.parse(JSON.stringify(layout)) };
    onCommit(saved);
    AN_ROLES.forEach(r => {
      if (roles.includes(r.id)) onRoleDefault(r.id, { kind:'view', ref: id });
      else { const cur = roleDefaults[r.id]; if (cur && cur.kind==='view' && cur.ref===id) onRoleDefault(r.id, { kind:'preset', ref: r.preset }); }
    });
    setDone(saved);
  };
  const link = (linkBase || 'utms.seu.edu.ge/analytics/v/') + ((done && done.id) || (view ? view.id : 'new'));

  // ---- receipt: what happens after you press share ----
  if (open && done) {
    const shared = done.scope !== 'private';
    const recips = done.scope==='org' ? UTMS_USERS.filter(u=>u.id!==AN_ME).map(u=>u.id) : done.sharedWith;
    return (
      <div className="modal-overlay show" onClick={onClose}>
        <div className="modal" role="dialog" aria-modal="true" aria-label="გაზიარების დასტური" onClick={e=>e.stopPropagation()}>
          <div className="modal-h">
            <div className="ti"><div>
              <h2>{shared ? 'გაზიარებულია' : 'შენახულია'}</h2>
              <div className="sub">{done.name}</div>
            </div></div>
            <button className="x" onClick={onClose} aria-label="დახურვა"><Icon n="x" size={17}/></button>
          </div>
          <div className="modal-b nt-body">
            <div className="an-done" style={{ background:'var(--panel)', borderColor:'var(--line)' }}>
              <span className="ic"><Icon n="check" size={20}/></span>
              <div className="tx">
                <b>{shared ? `ხედი გაეგზავნა ${recips.length} ადამიანს` : 'ხედი შენს პროფილზე შეინახა'}</b>
                <span>{shared ? anScopePill(done.scope) : anScopePill('private')}</span>
              </div>
              {shared && <AvatarStack ids={recips} max={6}/>}
            </div>

            <DSec icon="list" title="რა მოხდა შემდეგ">
            <div className="an-steps">
              <div className="st"><span className="n">1</span><span className="tx"><b>შენთან</b> — ხედი გამოჩნდა ზედა ამომრჩევში, სექციაში „ჩემი ხედები“; ნებისმიერ დროს გადაერთვები.</span></div>
              {shared && <div className="st"><span className="n">2</span><span className="tx"><b>მიმღებთან</b> — მიდის in-app შეტყობინება <Icon n="bell" size={12}/> და ბმული; ხედი უჩნდება სექციაში „კოლეგებმა გამიზიარეს“.</span></div>}
              {shared && <div className="st"><span className="n">3</span><span className="tx"><b>ორიგინალი დაცულია</b> — მიმღები ხედავს read-only ვერსიას. თუ მოირგებს, სისტემა ავტომატურად უკეთებს ასლს მის სივრცეში.</span></div>}
              {!shared && <div className="st"><span className="n">2</span><span className="tx"><b>ვერავინ ხედავს</b> — გაზიარება ნებისმიერ დროს დაემატება „ხედების მართვიდან“.</span></div>}
              {!!done.roles.length && <div className="st"><span className="n">{shared?4:3}</span><span className="tx"><b>ნაგულისხმევი როლისთვის</b> — {done.roles.map(r=>anRole(r).label).join(', ')}: ამ როლის მომხმარებლები ამ ხედს პირველ შესვლაზე დაინახავენ.</span></div>}
            </div>
            </DSec>

            <DSec icon="send" title="ბმული">
            <div className="an-link">
              <span className="mono">{link}</span>
              <button className="tb-btn outline" onClick={()=>setCopied(true)}>{copied ? <><Icon n="check" size={12}/> დაკოპირდა</> : 'კოპირება'}</button>
            </div>
            </DSec>
          </div>
          <div className="modal-f">
            <button className="tb-btn outline" onClick={()=>{onClose();onManage&&onManage('mine');}}><Icon n="list" size={13}/> ხედების მართვა</button>
            <button className="tb-btn primary" style={{ marginLeft:'auto' }} onClick={onClose}>დასრულება</button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className={'modal-overlay'+(open?' show':'')} {...(open?{}:{inert:'','aria-hidden':'true'})} onClick={onClose}>
      <div className="modal" role="dialog" aria-modal="true" aria-label="ხედის შენახვა და გაზიარება" onClick={e=>e.stopPropagation()}>
        <div className="modal-h">
          <div className="ti"><div>
            <h2>{editing ? 'წვდომის მართვა' : 'ხედის შენახვა და გაზიარება'}</h2>
            <div className="sub">{editing ? view.name : 'ამჟამინდელი განლაგება შეინახება სახელით'}</div>
          </div></div>
          <button className="x" onClick={onClose} aria-label="დახურვა"><Icon n="x" size={17}/></button>
        </div>
        <div className="modal-b nt-body">
          <DSec icon="list" title="ხედი">
          <div className="field-group">
            <label htmlFor="an-view-name">სახელი</label>
            <input id="an-view-name" value={name} onChange={e=>setName(e.target.value)} placeholder="მაგ. დეკანატის კვირეული"/>
          </div>
          </DSec>

          <DSec icon="users" title="ვის გაეზიარება" sub="ადამიანები ან მთელი ორგანიზაცია">
          <div>
            <div className="an-people">
              <button className={'an-person role'+(everyone?' act':'')} onClick={()=>setEveryone(!everyone)}>
                <span>ყველა თანამშრომელი</span>{everyone && <Icon n="check" size={12}/>}
              </button>
              {UTMS_USERS.filter(u=>u.id!==AN_ME).map(u => (
                <button key={u.id} className={'an-person'+(people.includes(u.id)?' act':'')} onClick={()=>tgl(people,setPeople,u.id)}>
                  <Avatar user={u}/><span>{u.name}</span>{people.includes(u.id) && <Icon n="check" size={12}/>}
                </button>
              ))}
            </div>
            <div className="an-hint">{scope==='private'
              ? 'ვერავინ დაინახავს — ხედი მხოლოდ შენთვისაა. გაზიარებას მოგვიანებითაც დაამატებ.'
              : 'მიმღები მიიღებს შეტყობინებას; ხედი გამოუჩნდება „კოლეგებმა გამიზიარეს“-ში. შენი ორიგინალი არ იცვლება.'}</div>
          </div>
          </DSec>

          <DSec>
          <button className="an-more" onClick={()=>setMore(!more)} aria-expanded={more}><Icon n={more?'chevUp':'chevDown'} size={13}/> დამატებითი: ნაგულისხმევი ხედი როლისთვის</button>
          {more && (
            <div>
              <div className="an-people">
                {AN_ROLES.map(r => (
                  <button key={r.id} className={'an-person role'+(roles.includes(r.id)?' act':'')} onClick={()=>tgl(roles,setRoles,r.id)}>
                    <span>{r.label}</span>{roles.includes(r.id) && <Icon n="check" size={12}/>}
                  </button>
                ))}
              </div>
              <div className="an-hint">მონიშნული როლის ახალი მომხმარებლები ამ ხედს დაინახავენ პირველ შესვლაზე.</div>
            </div>
          )}
          </DSec>
        </div>
        <div className="modal-f">
          <button className="tb-btn outline" onClick={onClose}>გაუქმება</button>
          <button className="tb-btn primary" style={{ marginLeft:'auto' }} onClick={commit}>{scope==='private' ? 'შენახვა' : 'შენახვა და გაზიარება'}</button>
        </div>
      </div>
    </div>
  );
};

// ============ VIEW MANAGER — where shared views live ============
const AnViewsManager = ({ open, onClose, tab, setTab, views, roleDefaults, onApply, onCopy, onDelete, onEditShare, onRevoke, onUnshareAll }) => {
  const mine = views.filter(v=>v.owner===AN_ME);
  const inbox = views.filter(v=>v.owner!==AN_ME && (v.scope!=='private' || (v.sharedWith||[]).includes(AN_ME)));
  const rolesFor = v => AN_ROLES.filter(r => { const d = roleDefaults[r.id]; return d && d.kind==='view' && d.ref===v.id; });
  const cnt = v => `${(v.layout.widgets||[]).length} ბლოკი · ${(v.layout.metrics||[]).length} მეტრიკა`;

  return (
    <div className={'modal-overlay'+(open?' show':'')} {...(open?{}:{inert:'','aria-hidden':'true'})} onClick={onClose}>
      <div className="modal wide" role="dialog" aria-modal="true" aria-label="ხედების მართვა" onClick={e=>e.stopPropagation()}>
        <div className="modal-h">
          <div className="ti"><div>
            <h2>ხედების მართვა</h2>
            <div className="sub">ყველა გაზიარება ერთ ადგილას — ვის რა ხედავს და რა გაგიზიარეს</div>
          </div></div>
          <button className="x" onClick={onClose} aria-label="დახურვა"><Icon n="x" size={17}/></button>
        </div>
        <div className="modal-b nt-body">
          <div className="tabs" style={{ marginBottom:0 }}>
            <button className={'tab'+(tab==='mine'?' active':'')} onClick={()=>setTab('mine')}>ჩემი ხედები · {mine.length}</button>
            <button className={'tab'+(tab==='inbox'?' active':'')} onClick={()=>setTab('inbox')}>გამიზიარეს · {inbox.length}</button>
          </div>

          <DSec>
          {tab==='mine' && (mine.length ? mine.map(v => {
            const recips = v.scope==='org' ? UTMS_USERS.filter(u=>u.id!==AN_ME).map(u=>u.id) : (v.sharedWith||[]);
            const rls = rolesFor(v);
            return (
              <div key={v.id} className="an-vrow">
                <div className="hd">
                  <span className="nm">{v.name}</span>
                  {anScopePill(v.scope)}
                  {!!rls.length && <span className="pill gray"><span className="pdot"/>ნაგულისხმევი: {rls.map(r=>r.label).join(', ')}</span>}
                  <span className="meta">{cnt(v)} · განახლდა {v.updated}</span>
                  <span className="act">
                    <button className="tb-btn outline sm" onClick={()=>onApply(v)}>ნახვა</button>
                    <button className="tb-btn outline sm" onClick={()=>onEditShare(v)}><Icon n="send" size={12}/> წვდომა</button>
                    <button className="rw-x" title="ხედის წაშლა" onClick={()=>onDelete(v.id)}><Icon n="x" size={12}/></button>
                  </span>
                </div>
                {v.scope==='private'
                  ? <div className="acc none">არავისთან გაზიარებული არ არის — მხოლოდ შენ ხედავ.</div>
                  : <div className="acc">
                      <span className="lb">წვდომა აქვს:</span>
                      {v.scope==='org'
                        ? <span className="an-acc-chip">ყველა თანამშრომელი ({recips.length})<button onClick={()=>onUnshareAll(v.id)} title="გაზიარების გაუქმება"><Icon n="x" size={10}/></button></span>
                        : recips.map(uid => (
                            <span key={uid} className="an-acc-chip"><Avatar user={uid}/>{(userById(uid)||{}).name}
                              <button onClick={()=>onRevoke(v.id, uid)} title="წვდომის მოხსნა"><Icon n="x" size={10}/></button></span>
                          ))}
                    </div>}
              </div>
            );
          }) : <div className="an-none">ჯერ არ გაქვს შენახული ხედი — მოირგე დეშბორდი და დააჭირე „გაზიარებას“.</div>)}

          {tab==='inbox' && (inbox.length ? inbox.map(v => (
            <div key={v.id} className="an-vrow">
              <div className="hd">
                <Avatar user={v.owner}/>
                <span className="nm">{v.name}</span>
                {anScopePill(v.scope)}
                <span className="meta">{(userById(v.owner)||{}).name} · {cnt(v)} · {v.updated}</span>
                <span className="act">
                  <button className="tb-btn outline sm" onClick={()=>onApply(v)}>ნახვა</button>
                  <button className="tb-btn primary sm" onClick={()=>onCopy(v)}><Icon n="plus" size={12}/> ჩემს ხედებში</button>
                </span>
              </div>
              <div className="acc none">{v.scope==='org' ? 'გამოქვეყნებულია მთელ უნივერსიტეტზე.' : 'პირდაპირ შენ გაგიზიარეს.'} რედაქტირებისას ავტომატურად შეიქმნება შენი ასლი.</div>
            </div>
          )) : <div className="an-none">გაზიარებული ხედი ჯერ არ მიგიღია.</div>)}
          </DSec>
        </div>
        <div className="modal-f">
          <button className="tb-btn primary" style={{ marginLeft:'auto' }} onClick={onClose}>დახურვა</button>
        </div>
      </div>
    </div>
  );
};

Object.assign(window, {
  AN_ROLES, anRole, anKey, AN_SCOPES, AN_ME, anScopePill,
  loadViews, saveViews, loadRoleDefaults, saveRoleDefaults, loadSeen, saveSeen,
  AnShareModal, AnViewsManager,
});
