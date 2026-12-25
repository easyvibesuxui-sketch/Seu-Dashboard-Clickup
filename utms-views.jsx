// UTMS — Views: Tasks (List/Kanban/Gantt), TaskDetail, Calendar, AI Copilot, Create modal

const { useState: useStateV, useEffect: useEffectV, useRef: useRefV } = React;

// ============ CROSS-SPACE (spec §9 / BR-06) ============
const CROSS_TIP = 'ეს დავალება სრულდება სხვა სტრუქტურული ერთეულის ფარგლებში. საბოლოო დამტკიცება ხდება მთავარი ამოცანის კურატორის მიერ.';
const CrossSpaceChip = ({ tip = true }) => (
  <span className="cs-chip" tabIndex={tip ? 0 : undefined} title={tip ? undefined : CROSS_TIP}>
    <Icon n="link" size={11}/>Cross-Space
    {tip && <span className="tip" role="tooltip">{CROSS_TIP}</span>}
  </span>
);

// კურატორის გადაწყვეტილება — მხოლოდ CR / დამტკიცების მოლოდინში
const CuratorDecision = ({ t, onChange, onToast }) => {
  if (t.status !== 'pending_cr' && t.status !== 'pending_review') return null;
  const isCR = t.status === 'pending_cr';
  const subject = isCR ? 'ცვლილების მოთხოვნა' : 'შესრულების დამტკიცება';
  const decide = (ok) => {
    const prev = UTMS_STATUS[t.status].label;
    t.status = ok ? (isCR ? 'in_progress' : 'approved') : 'in_progress';
    if (t.status === 'approved') { t.progress = 100; t.approvedAt = arToday(); t.rollupOff = false; }
    logAdd(t, t.curator, `${ok ? 'დაეთანხმა' : 'არ დაეთანხმა'} — ${subject} · ${prev} → ${UTMS_STATUS[t.status].label}`);
    rollupApprovals();
    onChange && onChange();
    onToast && onToast((ok ? '✓ დამტკიცდა — ' : '✕ უარყოფილია — ') + subject);
  };
  return (
    <span className="cur-acts" role="group" aria-label={subject + ' — კურატორის გადაწყვეტილება'}>
      <span className="act-ico">
        <button className="tb-btn sm ok" onClick={() => decide(true)} aria-label={subject + ' — თანხმობა'}>
          <Icon n="check" size={14}/>
        </button>
        <span className="tip">ვეთანხმები — {subject}</span>
      </span>
      <span className="act-ico">
        <button className="tb-btn sm no" onClick={() => decide(false)} aria-label={subject + ' — უარი'}>
          <Icon n="ban" size={14}/>
        </button>
        <span className="tip">არ ვეთანხმები — {subject}</span>
      </span>
    </span>
  );
};

// „პროექტი" (draft) — შემსრულებლის აქტივაცია: draft → შესრულების მოლოდინში
const DraftActivate = ({ t, onChange, onToast }) => {
  if (t.status !== 'draft') return null;
  const activate = () => {
    const prev = UTMS_STATUS[t.status].label;
    t.status = 'pending';
    logAdd(t, UTMS_ME, `აქტივაცია — ${prev} → ${UTMS_STATUS.pending.label} · შემსრულებელი: ${userById(t.owner).name}`);
    onChange && onChange();
    onToast && onToast('ამოცანა აქტივირდა — ' + UTMS_STATUS.pending.label);
  };
  return (
    <span className="cur-acts">
      <button className="tb-btn sm ok" onClick={activate} title="დრაფტის აქტივაცია — გადადის შესრულების მოლოდინში">
        <Icon n="checkc" size={13}/> აქტივაცია
      </button>
    </span>
  );
};

// „შესრულების მოლოდინში" (pending) — შემსრულებელი იწყებს განხორციელებას: pending → მიმდინარე
const StartImplementation = ({ t, onChange, onToast }) => {
  if (t.status !== 'pending') return null;
  const start = () => {
    const prev = UTMS_STATUS[t.status].label;
    const now = new Date();
    const iso = now.toISOString().slice(0,10);
    const hm = String(now.getHours()).padStart(2,'0') + ':' + String(now.getMinutes()).padStart(2,'0');
    const oldStart = t.start;
    t.start = iso;
    t.status = 'in_progress';
    logAdd(t, UTMS_ME, `განხორციელება დაიწყო — ${prev} → ${UTMS_STATUS.in_progress.label} · დაწყების თარიღი: ${oldStart} → ${iso} ${hm}`);
    onChange && onChange();
    onToast && onToast('განხორციელება დაიწყო — დაწყების თარიღი: ' + iso);
  };
  return (
    <span className="cur-acts">
      <button className="tb-btn sm ok" onClick={start} title="განხორციელების დაწყება — დაწყების თარიღად აღირიცხება მიმდინარე დრო">
        <Icon n="play" size={13}/> განხორციელების დაწყება
      </button>
    </span>
  );
};

// „მიმდინარე" (in_progress) — შემსრულებელი ასრულებს ან აუქმებს ამოცანას
const InProgressActions = ({ t, onChange, onToast }) => {
  if (t.status !== 'in_progress') return null;
  const prevLabel = UTMS_STATUS[t.status].label;
  const today = new Date().toISOString().slice(0, 10);
  const finish = () => {
    const oldEnd = t.end;
    t.end = today;
    t.status = 'pending_review';
    t.reviewStage = 1;
    logAdd(t, UTMS_ME, `დასრულების დეკლარაცია — ${prevLabel} → ${UTMS_STATUS.pending_review.label} · დასრულების თარიღი: ${oldEnd} → ${today}`);
    onChange && onChange();
    onToast && onToast('ამოცანა დასრულებულად გამოცხადდა — ' + UTMS_STATUS.pending_review.label);
  };
  const cancel = () => {
    t.status = 'suspended';
    logAdd(t, UTMS_ME, `ამოცანა გაუქმდა — ${prevLabel} → ${UTMS_STATUS.suspended.label}`);
    onChange && onChange();
    onToast && onToast('ამოცანა გაუქმდა — ' + UTMS_STATUS.suspended.label);
  };
  return (
    <span className="cur-acts end" role="group" aria-label="მიმდინარე ამოცანის მოქმედებები">
      <span className="act-ico">
        <button className="tb-btn sm ok" onClick={finish} aria-label="დასრულება">
          <Icon n="checkc" size={14}/>
        </button>
        <span className="tip">დასრულება — გადადის დამტკიცების მოლოდინში</span>
      </span>
      <span className="act-ico">
        <button className="tb-btn sm no" onClick={cancel} aria-label="გაუქმება">
          <Icon n="ban" size={14}/>
        </button>
        <span className="tip">გაუქმება — ამოცანა ჩერდება</span>
      </span>
    </span>
  );
};

const CrossSpaceApproval = ({ t }) => {
  const parent = parentOf(t);
  const reviewer = parent ? parent.owner : t.owner;
  const approver = t.curator;
  const mgr = t.lineManager;
  const declared = ['pending_review', 'approved'].includes(t.status);
  const stage = t.status === 'approved' ? 3 : (declared ? (t.reviewStage || 1) : 0);
  const stepCls = (n) => stage > n ? 'done' : stage === n ? 'active' : 'wait';
  const stLabel = (n) => stage > n ? 'დასრულდა' : stage === n ? 'მიმდინარე' : 'მოლოდინში';
  return (
    <section className="cs-approval" aria-label="ორეტაპიანი დამტკიცება">
      <div className="ah">
        <span className="lk"><Icon n="link" size={17}/></span>
        <div className="tt"><b>ორეტაპიანი დამტკიცება · Cross-Space</b><span>Matrix accountability</span></div>
      </div>
      <ol className="cs-steps" style={{ listStyle: 'none', margin: 0 }}>
        <li className={'cs-step ' + (stage >= 1 ? 'done' : 'wait')}>
          <span className="sn">{stage >= 1 ? <Icon n="check" size={14}/> : '0'}</span>
          <div className="sb">
            <div className="r1"><b>დასრულების დეკლარაცია</b><span className="en">Pending review</span><span className="st">{stage >= 1 ? 'დასრულდა' : 'მოლოდინში'}</span></div>
            <span className="who"><Avatar user={t.owner}/> {userById(t.owner).name} · ქვე-ამოცანის Owner</span>
          </div>
        </li>
        <li className={'cs-step ' + stepCls(1)}>
          <span className="sn">1</span>
          <div className="sb">
            <div className="r1"><b>ეტაპი 1 — რევიზია</b><span className="en">Review</span><span className="st">{stLabel(1)}</span></div>
            <span className="who"><Avatar user={reviewer}/> {userById(reviewer).name} · მთავარი ამოცანის Owner</span>
          </div>
        </li>
        <li className={'cs-step ' + stepCls(2)}>
          <span className="sn">2</span>
          <div className="sb">
            <div className="r1"><b>ეტაპი 2 — დამტკიცება</b><span className="en">Approval</span><span className="st">{stLabel(2)}</span></div>
            <span className="who"><Avatar user={approver}/> {userById(approver).name} · მთავარი ამოცანის Curator</span>
          </div>
        </li>
      </ol>
      {mgr && (
        <div className="cs-mgrline">
          <Avatar user={mgr}/>
          <div className="mx"><b>{userById(mgr).name}</b><span>განმახორციელებლის ხაზობრივი ხელმძღვანელი</span></div>
          <div className="roles">
            <span className="pill rose"><span className="pdot"/>Read-only</span>
            <span className="pill sky"><span className="pdot"/>Informed</span>
          </div>
        </div>
      )}
      <p className="cs-note"><Icon n="ban" size={15}/><span><b>შეზღუდვა:</b> განმახორციელებლის უშუალო ხელმძღვანელს არ აქვს ვეტოს, დაბლოკვის ან სტატუსის შეცვლის უფლება (Consulted / Informed).</span></p>
    </section>
  );
};

// ============ WEEK WINDOW ============
const GE_MON = ['იან.','თებ.','მარ.','აპრ.','მაი.','ივნ.','ივლ.','აგვ.','სექ.','ოქტ.','ნოე.','დეკ.'];
const GE_MON_FULL = ['იანვარი','თებერვალი','მარტი','აპრილი','მაისი','ივნისი','ივლისი','აგვისტო','სექტემბერი','ოქტომბერი','ნოემბერი','დეკემბერი'];
const wkRange = () => {
  const d0 = new Date(GANTT_TODAY); d0.setHours(0,0,0,0);
  const ws = new Date(d0); ws.setDate(d0.getDate() - ((d0.getDay()+6)%7));
  const we = new Date(ws); we.setDate(ws.getDate()+6); we.setHours(23,59,59,999);
  const n7 = new Date(d0); n7.setDate(d0.getDate()+7); n7.setHours(23,59,59,999);
  const lbl = (a,b) => a.getMonth()===b.getMonth()
    ? `${a.getDate()}–${b.getDate()} ${GE_MON[b.getMonth()]}`
    : `${a.getDate()} ${GE_MON[a.getMonth()]} – ${b.getDate()} ${GE_MON[b.getMonth()]}`;
  return { today:d0, ws, we, n7, wkLabel: lbl(ws,we), n7Label: lbl(d0,n7) };
};
const WK = wkRange();
const WK_TEST = {
  pending: t => !!t.end && (t.status==='pending' || (t.progress===0 && !['approved','draft'].includes(t.status)))
    && new Date(t.start) <= WK.n7 && new Date(t.end) >= WK.today,
  current: t => !!t.end && t.status==='in_progress' && new Date(t.start) <= WK.we && new Date(t.end) >= WK.ws,
  overdue: t => !!t.end && t.progress < 100 && t.status!=='approved' && new Date(t.end) < WK.today,
};

// ============ SMALL SHARED CONTROLS ============
const Dropdown = ({ label, icon, active, children, width }) => {
  const [open, setOpen] = useStateV(false);
  return (
    <div style={{ position: 'relative' }}>
      <button className={'f-btn' + (active ? ' has-value' : '')} aria-expanded={open} aria-haspopup="listbox"
        onClick={() => setOpen(!open)}>
        <Icon n={icon} size={13}/>{label}<Icon n={open ? 'chevUp' : 'chevDown'} size={13}/>
      </button>
      {open && (
        <>
          <div className="scrim-inv" onClick={() => setOpen(false)}/>
          <div className="drop" role="listbox" style={width ? { minWidth: width } : null}>
            {children(() => setOpen(false))}
          </div>
        </>
      )}
    </div>
  );
};
const DropRow = ({ selected, onClick, children }) => (
  <button className="nav-item" role="option" aria-selected={!!selected} aria-current={selected ? 'true' : undefined} onClick={onClick}>
    {children}
    {selected && <span style={{ marginLeft: 'auto', display: 'flex', color: 'var(--primary)' }}><Icon n="check" size={14}/></span>}
  </button>
);

// ============ TASKS VIEW ============
const CURRENT_USER = 'u1';
// ყველა სტატუსი „პროექტის“ (draft) გარდა
const KAN_DEFAULT = Object.keys(UTMS_STATUS).filter(k => k !== 'draft');
const GROUP_OPTS = [
  { k:'status',   label:'სტატუსი' },
  { k:'space',    label:'სივრცე' },
  { k:'owner',    label:'შემსრულებელი' },
  { k:'priority', label:'პრიორიტეტი' },
  { k:'goal',     label:'სტრატეგიული მიზანი' },
];

// ამოცანის წყარო — AI თიქეთი (ჯეიმს ბონდი, მესენჯერიდან) თუ ხელით შექმნილი
const SRC_OPTS = [
  { k: 'all', label: 'ყველა' },
  { k: 'ai', label: 'AI თიქეთები' },
  { k: 'manual', label: 'ხელით შექმნილი' },
];
const srcMatch = (src, t) => src === 'all' || (src === 'ai' ? !!t.aiSource : !t.aiSource);

const TasksView = ({ route, onNav, role = 'Administrator', onToast }) => {
  const isAi = !!route.ai;
  const [tab, setTab] = useStateV('list');
  const [src, setSrc] = useStateV('all');
  const [stf, setStf] = useStateV(route.goal || ''); // strategy filter: '' | 'g:<goal>' | 'a:<action>' | 'none'
  const [scope, setScope] = useStateV(route.scope || 'all');
  const [filterStatuses, setFilterStatuses] = useStateV([]);
  const [groupBy, setGroupBy] = useStateV('status');
  const [kanCols, setKanCols] = useStateV(isAi ? Object.keys(UTMS_STATUS) : KAN_DEFAULT);
  const [, setVer] = useStateV(0);
  const [editSp, setEditSp] = useStateV(false);

  // AI თიქეთების გვერდზე დრაფტებიც ჩანს — თიქეთი დრაფტად იქმნება
  let tasks = activeTasks().filter(t => !t.parent && (isAi ? !!t.aiSource : t.status !== 'draft'));
  if (window.shScope) tasks = shScope(tasks); // "ვისი სამუშაო": a shared person's account
  if (route.space) tasks = tasks.filter(t => t.space === route.space);
  if (route.statuses) tasks = tasks.filter(t => route.statuses.includes(t.status));
  if (route.owner) tasks = tasks.filter(t => involves(t, route.owner));
  if (route.tag) tasks = tasks.filter(t => (t.tags || []).includes(route.tag));
  if (scope === 'mine') {
    tasks = tasks.filter(t => involves(t, CURRENT_USER));
  }
  const srcBase = tasks;
  if (!isAi && src !== 'all') tasks = tasks.filter(t => srcMatch(src, t));
  const stBase = tasks;
  if (stf) tasks = tasks.filter(t => okFilterMatch(stf, t));
  const base = tasks;
  const statusFilterOn = filterStatuses.length > 0;
  if (statusFilterOn) tasks = tasks.filter(t => filterStatuses.includes(t.status));

  const statusCounts = {};
  base.forEach(t => { statusCounts[t.status] = (statusCounts[t.status]||0)+1; });
  const statusKeys = Object.keys(UTMS_STATUS).filter(k => isAi || k !== 'draft');
  const overdueN = base.filter(WK_TEST.overdue).length;

  const title = isAi ? 'AI თიქეთები'
    : route.space ? spaceById(route.space).name
    : route.owner ? ((userById(route.owner) || {}).name || 'ამოცანები')
    : route.tag ? '#' + route.tag
    : 'ამოცანები';
  const subParts = [tasks.length + (isAi ? ' თიქეთი' : ' ამოცანა')];
  if (isAi) subParts.push('ჯეიმს ბონდმა შექმნა მესენჯერის საუბრებიდან, ვოის მესიჯებიდან და ზარებიდან');
  else if (!route.space && !route.owner && !route.tag) subParts.push(scope === 'mine' ? 'სადაც მე ვარ owner, curator ან stakeholder' : 'ყველა სამუშაო სივრცე');
  if (!isAi && src !== 'all') subParts.push(SRC_OPTS.find(o => o.k === src).label);
  if (stf) subParts.push('სტრატეგია: ' + okFilterLabel(stf));
  if (statusFilterOn) subParts.push(filterStatuses.length <= 2
    ? filterStatuses.map(k => UTMS_STATUS[k].label).join(', ')
    : filterStatuses.length + ' სტატუსი');

  const clearAll = () => { setFilterStatuses([]); setSrc('all'); setStf(''); };
  // list filter (dropdown): multi-select — toggle one status in/out, keep the bar's order
  const toggleStatus = (k) => setFilterStatuses(cur => cur.includes(k)
    ? cur.filter(x => x !== k)
    : statusKeys.filter(x => x === k || cur.includes(x)));
  // summary panels: one status per click, as before; clicking the only active one clears
  const pickStatus = (k) => setFilterStatuses(cur => (cur.length === 1 && cur[0] === k) ? [] : [k]);
  const statusLabel = !filterStatuses.length ? 'ყველა'
    : filterStatuses.length === 1 ? UTMS_STATUS[filterStatuses[0]].label
    : filterStatuses.length + ' არჩეული';

  return (
    <div>
      {route.space && <NewSpaceDrawer open={editSp} edit={editSp ? spaceById(route.space) : null} onClose={() => setEditSp(false)}
        taken={UTMS_SPACES.map(s => s.id)} onSave={(s) => { setVer(x => x + 1); onToast && onToast('სივრცე განახლდა — ' + s.id); }}/>}
      <div className="page-head">
        <div>
          <h1>{title}</h1>
          <p className="sub">{subParts.join(' · ')}</p>
        </div>
        <div className="actions">
          {window.ShWhose && <ShWhose/>}
          {route.space && role === 'Administrator' && (
            <button className="tb-btn outline" onClick={() => setEditSp(true)}><Icon n="pencil" size={13}/> სივრცის რედაქტირება</button>
          )}
          {!route.space && !route.owner && !route.tag && (
            <div className="tabs" role="group" aria-label="ხედის მოცულობა">
              <button className="tab" aria-pressed={scope === 'mine'} onClick={() => setScope('mine')}><Icon n="user" size={14}/> ჩემი</button>
              <button className="tab" aria-pressed={scope === 'all'} onClick={() => setScope('all')}><Icon n="users" size={14}/> გუნდი</button>
            </div>
          )}
          <div className="tabs" role="tablist" aria-label="ხედის ტიპი">
            <button role="tab" className="tab" aria-selected={tab === 'list'} onClick={() => setTab('list')}><Icon n="list" size={14}/> სია</button>
            <button role="tab" className="tab" aria-selected={tab === 'kanban'} onClick={() => setTab('kanban')}><Icon n="kanban" size={14}/> Kanban</button>
            <button role="tab" className="tab" aria-selected={tab === 'gantt'} onClick={() => setTab('gantt')}><Icon n="gantt" size={14}/> Gantt</button>
          </div>
        </div>
      </div>

      {window.ShWhoseBanner && <ShWhoseBanner count={base.length}/>}
      <div className="st-panels" role="group" aria-label="სტატუსის ფილტრი">
        <button className={'st-panel all' + (filterStatuses.length ? '' : ' act')} aria-pressed={!filterStatuses.length}
          title="სრული სია — ფილტრის გარეშე" onClick={clearAll}>
          <span className="lbl">ყველა</span>
          <span className="n">{base.length}</span>
        </button>
        {statusKeys.map(k => {
          const on = filterStatuses.includes(k);
          return (
            <button key={k} className={'st-panel' + (on ? ' act' : '')} aria-pressed={on} style={{ '--sc': UTMS_STATUS[k].dot }}
              title={on ? 'ფილტრი აქტიურია — კიდევ ერთხელ დაჭერით გაუქმდება' : UTMS_STATUS[k].label}
              onClick={() => pickStatus(k)}>
              <i className="st-dot"/>
              <span className="lbl">{UTMS_STATUS[k].label}</span>
              <span className="n">{statusCounts[k] || 0}</span>
            </button>
          );
        })}
      </div>
      <div className="filter-bar">
        {!isAi && (
          <Dropdown icon="sparkle" active={src !== 'all'} width={240}
            label={<span>წყარო: <b>{SRC_OPTS.find(o => o.k === src).label}</b></span>}>
            {(close) => (<>
              <div className="drop-h">ვინ შექმნა ამოცანა</div>
              {SRC_OPTS.map(o => (
                <DropRow key={o.k} selected={src === o.k} onClick={() => { setSrc(o.k); close(); }}>
                  {o.k === 'ai' && <span className="ai-mark"><Icon n="sparkle" size={11}/><b>AI</b></span>}
                  <span>{o.label}</span>
                  <span className="mono" style={{ marginLeft: 'auto', fontSize: 12, color: 'var(--muted-2)' }}>{srcBase.filter(t => srcMatch(o.k, t)).length}</span>
                </DropRow>
              ))}
            </>)}
          </Dropdown>
        )}
        <Dropdown icon="target" active={!!stf} width={380}
          label={<span>სტრატეგია: <b>{okFilterLabel(stf)}</b></span>}>
          {(close) => (<div style={{ maxHeight: 'min(60vh, 520px)', overflowY: 'auto' }}>
            <div className="drop-h">სტრატეგიული მიზანი / ღონისძიება</div>
            <DropRow selected={!stf} onClick={() => { setStf(''); close(); }}><span>ყველა</span><span className="mono" style={{ marginLeft: 'auto', flex: 'none', fontSize: 12, color: 'var(--muted-2)' }}>{stBase.length}</span></DropRow>
            {((UTMS_OKN().strat || {}).goals || []).map(g => (
              <React.Fragment key={g.code}>
                <DropRow selected={stf === 'g:' + g.code} onClick={() => { setStf('g:' + g.code); close(); }}>
                  <span style={{ display: 'flex', flexDirection: 'column', minWidth: 0, flex: 1 }}><b>მიზანი {g.code}</b><small style={{ color: 'var(--muted)', whiteSpace: 'normal', lineHeight: 1.35 }}>{g.name}</small></span>
                  <span className="mono" style={{ marginLeft: 'auto', flex: 'none', fontSize: 12, color: 'var(--muted-2)' }}>{stBase.filter(t => okFilterMatch('g:' + g.code, t)).length}</span>
                </DropRow>
                {g.objectives.flatMap(o => o.actions).filter(a => stBase.some(t => okFilterMatch('a:' + a.code, t))).map(a => (
                  <DropRow key={a.code} selected={stf === 'a:' + a.code} onClick={() => { setStf('a:' + a.code); close(); }}>
                    <span style={{ paddingLeft: 14, display: 'flex', gap: 6, minWidth: 0, flex: 1 }}><span className="mono" style={{ fontSize: 12, color: 'var(--muted)' }}>{a.code}</span><span style={{ whiteSpace: 'normal', lineHeight: 1.35, fontSize: 12.5 }}>{a.name}</span></span>
                    <span className="mono" style={{ marginLeft: 'auto', flex: 'none', fontSize: 12, color: 'var(--muted-2)' }}>{stBase.filter(t => okFilterMatch('a:' + a.code, t)).length}</span>
                  </DropRow>
                ))}
              </React.Fragment>
            ))}
            <DropRow selected={stf === 'none'} onClick={() => { setStf('none'); close(); }}><span>კავშირის გარეშე</span><span className="mono" style={{ marginLeft: 'auto', flex: 'none', fontSize: 12, color: 'var(--muted-2)' }}>{stBase.filter(t => okFilterMatch('none', t)).length}</span></DropRow>
          </div>)}
        </Dropdown>
        {tab === 'kanban' && !statusFilterOn && (
          <Dropdown icon="cog" active width={280}
            label={<span>სვეტები: <b>{kanCols.length}</b> / {statusKeys.length}</span>}>
            {() => (<>
              <div className="drop-h">ხილული სტატუსები</div>
              {statusKeys.map(k => {
                const on = kanCols.includes(k);
                return (
                  <DropRow key={k} selected={on}
                    onClick={() => setKanCols(on ? kanCols.filter(x => x !== k) : statusKeys.filter(x => kanCols.includes(x) || x === k))}>
                    <span className="st-dot" style={{ '--sc': UTMS_STATUS[k].dot, opacity: on ? 1 : .35 }}/>
                    <span style={{ color: on ? undefined : 'var(--muted)' }}>{UTMS_STATUS[k].label}</span>
                    <span className="mono" style={{ marginLeft: 'auto', fontSize: 12, color: 'var(--muted-2)' }}>{statusCounts[k] || 0}</span>
                  </DropRow>
                );
              })}
              <div style={{ height: 1, background: 'var(--line-2)', margin: '6px 4px' }}/>
              <div style={{ display: 'flex', gap: 8, padding: '2px 4px 4px' }}>
                <button className="f-btn" style={{ flex: 1, justifyContent: 'center' }} onClick={() => setKanCols(statusKeys)}>ყველა</button>
                <button className="f-btn" style={{ flex: 1, justifyContent: 'center' }} onClick={() => setKanCols(KAN_DEFAULT)}>ნაგულისხმევი</button>
              </div>
            </>)}
          </Dropdown>
        )}
        {(tab !== 'kanban' || statusFilterOn) && (
          <Dropdown icon="filter" active={filterStatuses.length > 0} width={280}
            label={<span>სტატუსი: <b>{statusLabel}</b></span>}>
            {() => (<>
              <div className="drop-h">აირჩიე ერთი ან რამდენიმე</div>
              {statusKeys.map(k => {
                const on = filterStatuses.includes(k);
                return (
                  <DropRow key={k} selected={on} onClick={() => toggleStatus(k)}>
                    <span className="st-dot" style={{ '--sc': UTMS_STATUS[k].dot }}/>
                    <span>{UTMS_STATUS[k].label}</span>
                    <span className="mono" style={{ marginLeft: 'auto', fontSize: 12, color: 'var(--muted-2)' }}>{statusCounts[k] || 0}</span>
                  </DropRow>
                );
              })}
              <div style={{ height: 1, background: 'var(--line-2)', margin: '6px 4px' }}/>
              <div style={{ display: 'flex', gap: 8, padding: '2px 4px 4px' }}>
                <button className="f-btn" style={{ flex: 1, justifyContent: 'center' }} onClick={clearAll} disabled={!filterStatuses.length}>ფილტრის გასუფთავება</button>
              </div>
            </>)}
          </Dropdown>
        )}
        {tab === 'list' && (
          <Dropdown icon="kanban" active label={<span>დაჯგუფება: <b>{GROUP_OPTS.find(o => o.k === groupBy).label}</b></span>}>
            {(close) => (<>
              <div className="drop-h">დაჯგუფება</div>
              {GROUP_OPTS.map(o => (
                <DropRow key={o.k} selected={groupBy === o.k} onClick={() => { setGroupBy(o.k); close(); }}><span>{o.label}</span></DropRow>
              ))}
            </>)}
          </Dropdown>
        )}
        <span className="wk-cap inline">მიმდინარე კვირა {WK.wkLabel} · ვადაგადაცილებული: {overdueN}</span>
        <button className="tb-btn primary fb-add" onClick={() => window.dispatchEvent(new CustomEvent('utms:newtask'))}><Icon n="plus" size={13}/> ახალი ამოცანა</button>
      </div>

      {base.length === 0
        ? (UTMS_TASKS.length === 0
            ? <UtFirstRun onNew={() => window.dispatchEvent(new CustomEvent('utms:newtask'))}/>
            : isAi ? <UtStateBox icon="st-inbox" title={scope === 'mine' ? 'შენთან დაკავშირებული AI თიქეთი ჯერ არ არის' : 'AI თიქეთი ჯერ არ არის'}
                text="ჯეიმს ბონდი თიქეთს ქმნის მესენჯერის ვოის მესიჯიდან, ჩატის საუბრიდან ან ზარის ჩანაწერიდან — შექმნილი აქ გამოჩნდება.">
                <button className="tb-btn outline" onClick={() => onNav({ view: 'ai' })}><Icon n="sparkle" size={13}/> AI ასისტენტი</button>
              </UtStateBox>
            : stf && stBase.length > 0 ? <UtStateBox icon="st-inbox" title="ამ სტრატეგიულ პუნქტზე ამოცანა არ არის"
                text="აირჩიე სხვა მიზანი ან ღონისძიება, ან დააბრუნე ყველა ამოცანა.">
                <button className="tb-btn outline" onClick={() => setStf('')}>ყველა ამოცანა</button>
              </UtStateBox>
            : src !== 'all' && srcBase.length > 0 ? <UtStateBox icon="st-inbox" title="ამ წყაროთი ამოცანა არ არის"
                text="შეცვალე „წყარო“ ფილტრში ან დააბრუნე ყველა ამოცანა.">
                <button className="tb-btn outline" onClick={() => setSrc('all')}>ყველა ამოცანა</button>
              </UtStateBox>
            : <UtStateBox icon="st-inbox" title={scope === 'mine' ? 'შენ ჯერ არცერთ ამოცანაში არ ხარ ჩართული' : route.space ? 'ამ სივრცეში აქტიური ამოცანა არ არის' : 'აქტიური ამოცანა არ არის'}
                text={scope === 'mine' ? 'აქ გამოჩნდება ამოცანები, სადაც შემსრულებელი, კურატორი ან ჩართული მხარე ხარ.' : 'დრაფტები ჩანს „პროექტებში“, დასრულებული — „არქივში“.'}>
                {scope === 'mine' && !route.space && !route.owner && !route.tag && <button className="tb-btn outline" onClick={() => setScope('all')}><Icon n="users" size={13}/> გუნდის ამოცანები</button>}
                <button className="tb-btn outline" onClick={() => onNav({ view: 'drafts' })}>პროექტები</button>
              </UtStateBox>)
        : tasks.length === 0
        ? <div className="an-empty">
            <b>ამ ფილტრით ამოცანა არ არის</b>
            <span>დაჭირე აქტიურ პანელს ან სტატუსის ჩიპს ხელახლა, რომ შედეგები დაბრუნდეს.</span>
            <button className="tb-btn primary" onClick={clearAll}><Icon n="x" size={13}/> ფილტრის გაუქმება</button>
          </div>
        : <>
            {tab === 'list' && <ListView tasks={tasks} onNav={onNav} groupBy={groupBy} role={role} onToast={onToast} onCreated={() => setVer(v => v + 1)}/>}
            {tab === 'kanban' && <KanbanView tasks={tasks} onNav={onNav} cols={statusFilterOn ? statusKeys.filter(k => filterStatuses.includes(k)) : kanCols}/>}
            {tab === 'gantt' && <GanttView tasks={tasks} onNav={onNav}/>}
          </>}
    </div>
  );
};

// ============ LIST VIEW ============
const PRIORITY_META = {
  high: { label: 'მაღალი',  color: 'var(--rose)' },
  med:  { label: 'საშუალო', color: 'var(--amber)' },
  low:  { label: 'დაბალი',  color: 'var(--green)' },
};
function buildGroups(tasks, groupBy){
  if (groupBy === 'space') {
    return UTMS_SPACES.map(s => ({ key:s.id, label:s.name, sub:s.id, color:s.color, tasks: tasks.filter(t=>t.space===s.id) })).filter(g=>g.tasks.length);
  }
  if (groupBy === 'owner') {
    const ids = [...new Set(tasks.map(t=>t.owner))];
    return ids.map(id => { const u = userById(id); return { key:id, label:u.name, sub:roleKa(u.role), color:u.color, tasks: tasks.filter(t=>t.owner===id) }; }).filter(g=>g.tasks.length);
  }
  if (groupBy === 'goal') {
    const gs = ((UTMS_OKN().strat || {}).goals || []);
    const out = gs.map(g => ({ key: 'g' + g.code, label: 'მიზანი ' + g.code + ' · ' + g.name, sub: 'სტრატეგია', color: 'var(--accent)', tasks: tasks.filter(t => (okGoalOf(t) || {}).code === g.code) }));
    out.push({ key: 'g-none', label: 'სტრატეგიასთან კავშირის გარეშე', sub: '', color: 'var(--muted-2)', tasks: tasks.filter(t => !okGoalOf(t)) });
    return out.filter(g => g.tasks.length);
  }
  if (groupBy === 'priority') {
    return ['high','med','low'].map(p => ({ key:p, label:PRIORITY_META[p].label, sub:'პრიორიტეტი', color:PRIORITY_META[p].color, tasks: tasks.filter(t=>t.priority===p) })).filter(g=>g.tasks.length);
  }
  // drafts never reach here from the main list; the AI tickets page passes them on purpose
  return Object.keys(UTMS_STATUS).map(k => ({ key:k, label:UTMS_STATUS[k].label, sub:UTMS_STATUS[k].en, color:UTMS_STATUS[k].dot, tasks: tasks.filter(t=>t.status===k) })).filter(g=>g.tasks.length);
}
function isoAdd(days){ const d = new Date(GANTT_TODAY); d.setDate(d.getDate()+days); return d.toISOString().slice(0,10); }
function makeTask(group, groupBy, title){
  const space    = groupBy==='space'    ? group.key : 'FAC.CS';
  const status   = groupBy==='status'   ? group.key : 'pending';
  const owner    = groupBy==='owner'    ? group.key : 'u2';
  const priority = groupBy==='priority' ? group.key : 'med';
  let n = UTMS_TASKS.length + 1, uid;
  do { uid = `${space.split('.')[0]}-2026-${String(n).padStart(4,'0')}`; n++; } while (UTMS_TASKS.some(t=>t.uid===uid));
  return { uid, title: title.trim(), space, status, priority, owner, curator:'u4', stakeholders:[],
    start: isoAdd(0), end: isoAdd(30), budget: 0, spent: 0,
    kpi: { label:'ერთეული', base:0, target:1, current:0 },
    tags: [], progress: 0, parent: null, hasChildren: false, desc:'', isNew: true };
}

// ვადის გარეშე (AI დრაფტი) → null; new Date(null) 1970 წელია და ვადაგადაცილებად ჩანდა
const dueDays  = (iso) => iso ? Math.round((new Date(iso) - new Date(GANTT_TODAY)) / 864e5) : null;
const dueRel   = (iso) => { const d = dueDays(iso); return d === null ? 'ვადა არ არის' : d < 0 ? Math.abs(d) + ' დღე ვადის შემდეგ' : d === 0 ? 'დღეს' : d + ' დღეში'; };
const dueClass = (iso) => { const d = dueDays(iso); return d === null ? ' none' : d < 0 ? ' late' : d <= 7 ? ' soon' : ''; };

const LIST_PAGE = 20;
const ListView = ({ tasks, onNav, groupBy = 'status', onCreated, role = 'Administrator', onToast }) => {
  const [collapsed, setCollapsed] = useStateV({});
  const [adding, setAdding] = useStateV(null);
  const [draft, setDraft] = useStateV('');
  const [more, setMore] = useStateV({});
  const groups = buildGroups(tasks, groupBy);
  const toggle = (k) => setCollapsed(c => ({ ...c, [k]: !c[k] }));
  const openAdd = (k) => { setCollapsed(c => ({ ...c, [k]: false })); setDraft(''); setAdding(k); };
  const commit = (g) => {
    if (!draft.trim()) { setAdding(null); return; }
    UTMS_TASKS.push(makeTask(g, groupBy, draft));
    setDraft('');
    onCreated && onCreated();
  };
  return (
    <div className="cu-list">
      <div className="cu-head" aria-hidden="true">
        <span/><span>ამოცანა</span><span>გუნდი</span><span>ვადა</span><span>KPI</span><span>ბიუჯეტი</span><span>პროგრესი</span>
        <span/>
      </div>
      {groups.map(g => {
        const isOpen = !collapsed[g.key];
        return (
          <section className="cu-group" key={g.key} style={{ '--gc': g.color }}>
            <h3 style={{ margin: 0 }}>
              <button className="cu-group-h" onClick={() => toggle(g.key)} aria-expanded={isOpen}>
                <span className={'cu-chev' + (isOpen ? ' open' : '')}><Icon n="chev" size={13}/></span>
                {groupBy === 'status' ? <span className="st-dot" style={{ '--sc': g.color }}/> : <span className="cu-gdot" style={{ background: g.color }}/>}
                <span className="cu-glabel">{g.label}</span>
                <span className="cu-gcount">{g.tasks.length}</span>
                {g.sub && groupBy !== 'status' && groupBy !== 'priority' && <span className="cu-gsub">{g.sub}</span>}
                <span className="cu-gadd" role="presentation" onClick={(e) => { e.stopPropagation(); openAdd(g.key); }}
                  title="ამოცანის დამატება"><Icon n="plus" size={13}/></span>
              </button>
            </h3>
            {isOpen && (
              <div className="cu-rows">
                {g.tasks.slice(0, more[g.key] || LIST_PAGE).map(t => {
                  const kp = kpiProgress(t.kpi);
                  return (
                    <div className={'cu-row' + (WK_TEST.overdue(t) ? ' rlate' : '')} key={t.uid} role="button" tabIndex={0}
                      style={{ '--dept': (spaceById(t.space) || {}).color || 'var(--line)' }}
                      onClick={() => onNav({ view:'task', taskId:t.uid })}
                      onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); onNav({ view:'task', taskId:t.uid }); } }}>
                      <span className="cu-date" aria-hidden="true">
                        {t.end ? <>
                          <span>{GE_MON[new Date(t.end).getMonth()].replace('.','')}</span>
                          <b>{String(new Date(t.end).getDate()).padStart(2,'0')}</b>
                        </> : <b>—</b>}
                      </span>
                      <span className="cu-name">
                        {groupBy !== 'status' && <span className="st-dot" style={{ '--sc': UTMS_STATUS[t.status].dot }} title={UTMS_STATUS[t.status].label}/>}
                        <span className="ti">
                          <span className="nm"><AiMark t={t}/><span>{t.title}</span>{isCrossSpace(t) && <CrossSpaceChip tip={false}/>}{window.ShareMark && <ShareMark t={t}/>}</span>
                          <span className="id">
                            <span>{t.uid}</span>
                            {groupBy !== 'space' && <span className="cu-dep"><i/>{t.space}</span>}
                          </span>
                        </span>
                        {t.hasChildren && <span className="cu-sub-badge">{UTMS_TASKS.filter(x => x.parent === t.uid).length} ქვე</span>}
                      </span>
                      <span className="cu-c"><AvatarStack ids={[t.owner, t.curator, ...t.stakeholders]} max={3} label="გუნდი"/></span>
                      <span className={'cu-c cu-due' + dueClass(t.end)}>
                        <em>{t.end && dueDays(t.end) < 0
                          ? <><Icon n="clock" size={10}/>{Math.abs(dueDays(t.end))} დღე</>
                          : dueRel(t.end)}</em>
                      </span>
                      <span className="cu-c mono cu-dim">{t.kpi.current}<span style={{ color:'var(--muted-2)' }}>/{t.kpi.target}</span></span>
                      <span className="cu-c mono cu-dim">{t.budget ? fmtMoney(t.budget) : '—'}</span>
                      <span className="cu-c cu-prog">
                        <span className={'bar' + (kp === 0 ? ' zero' : '')} style={{ flex:1 }}
                          role="progressbar" aria-valuenow={kp} aria-valuemin={0} aria-valuemax={100}
                          aria-label={'პროგრესი ' + kp + '%'}><i style={{ width: kp+'%', background: kpiLight(kp) }}/></span>
                        {kp === 0
                          ? <span className="cu-pz" title="არ დაწყებულა">არ დაწყ.</span>
                          : <span className="mono" style={{ color: kpiLight(kp), minWidth:36, textAlign:'right' }}>{kp}%</span>}
                      </span>
                      <span className="cu-acts">
                        <TaskActions t={t} role={role} onNav={onNav} onToast={onToast} onChange={() => onCreated && onCreated()}/>
                      </span>
                    </div>
                  );
                })}
                {g.tasks.length > (more[g.key] || LIST_PAGE) && (
                  <button className="cu-more" onClick={() => setMore(m => ({ ...m, [g.key]: (m[g.key] || LIST_PAGE) + LIST_PAGE * 2 }))}>
                    <Icon n="chevDown" size={13}/> კიდევ {Math.min(LIST_PAGE * 2, g.tasks.length - (more[g.key] || LIST_PAGE))}-ის ჩვენება<span>ნაჩვენებია {more[g.key] || LIST_PAGE} / {g.tasks.length}</span>
                  </button>
                )}
                {adding === g.key ? (
                  <div className="cu-newrow">
                    <label className="sr-only" htmlFor={'new-' + g.key}>ახალი ამოცანის დასახელება</label>
                    <input id={'new-' + g.key} autoFocus value={draft} placeholder="ამოცანის დასახელება — Enter შესანახად"
                      onChange={e => setDraft(e.target.value)}
                      onKeyDown={e => { if (e.key === 'Enter') commit(g); if (e.key === 'Escape') { setDraft(''); setAdding(null); } }}/>
                    <button className="tb-btn primary sm" disabled={!draft.trim()} onClick={() => commit(g)}>შენახვა</button>
                    <button className="tb-btn outline sm" onClick={() => { setDraft(''); setAdding(null); }}>გაუქმება</button>
                  </div>
                ) : (
                  <button className="cu-add" onClick={() => openAdd(g.key)}><Icon n="plus" size={13}/> დაამატე ამოცანა</button>
                )}
              </div>
            )}
          </section>
        );
      })}
    </div>
  );
};

// ============ KANBAN ============
const KAN_MOVES = {
  pending:        { in_progress:'o' },
  in_progress:    { pending_cr:'o', pending_review:'o', suspended:'o' },
  suspended:      { in_progress:'o' },
  pending_review: { approved:'c', in_progress:'c' },
};
const kanRule = (t, to) => {
  if (t.status === to) return { ok:false, why:'' };
  const r = (KAN_MOVES[t.status] || {})[to];
  if (!r) return { ok:false, why: t.status === 'approved' ? 'დამტკიცებული — მხოლოდ წასაკითხი' : t.status === 'pending_cr' ? 'CR-ს კურატორი წყვეტს ღილაკით' : 'ეს გადასვლა არ არსებობს' };
  if (r === 'c' && t.curator !== UTMS_ME) return { ok:false, why:'მხოლოდ კურატორი — ' + userById(t.curator).name };
  return { ok:true, who: r === 'c' ? 'კურატორი' : 'შემსრულებელი' };
};
const kanApply = (t, to) => {
  const snap = { status:t.status, end:t.end, start:t.start, progress:t.progress, reviewStage:t.reviewStage, approvedAt:t.approvedAt };
  const prev = UTMS_STATUS[t.status].label, today = new Date().toISOString().slice(0,10);
  if (t.status === 'pending' && to === 'in_progress') t.start = today;
  if (to === 'pending_review') { t.end = today; t.reviewStage = 1; }
  if (to === 'approved') { t.progress = 100; t.approvedAt = today; }
  t.status = to;
  const note = to === 'pending_cr' ? 'ცვლილების მოთხოვნა გაიგზავნა' : to === 'pending_review' ? 'დასრულების დეკლარაცია' : to === 'approved' ? 'დაეთანხმა — შესრულების დამტკიცება' : snap.status === 'pending_review' ? 'არ დაეთანხმა — დაბრუნდა' : to === 'suspended' ? 'ამოცანა შეჩერდა' : 'სტატუსის ცვლილება';
  logAdd(t, UTMS_ME, `${note} — ${prev} → ${UTMS_STATUS[to].label} · ბორდიდან`);
  if (typeof rollupApprovals === 'function') rollupApprovals();
  return snap;
};
const KanbanView = ({ tasks, onNav, cols = KAN_DEFAULT }) => {
  const [, bump] = React.useState(0);
  const [drag, setDrag] = React.useState(null);
  const [over, setOver] = React.useState(null);
  const dt = drag && tasks.find(x => x.uid === drag);
  const drop = (k) => {
    const t = dt; setDrag(null); setOver(null);
    if (!t) return;
    const r = kanRule(t, k);
    if (!r.ok) { r.why && window.utmsToast && window.utmsToast('ვერ გადავიდა — ' + r.why); return; }
    const snap = kanApply(t, k); bump(n => n + 1);
    window.utmsToast && window.utmsToast(`${t.uid} → ${UTMS_STATUS[k].label}`, { undo: () => { Object.assign(t, snap); logAdd(t, UTMS_ME, 'ცვლილება გაუქმდა — ' + UTMS_STATUS[snap.status].label); bump(n => n + 1); } });
  };
  if (!cols.length) return <div className="an-empty"><b>ყველა სვეტი დამალულია</b><span>„სვეტები“-ს მენიუდან აირჩიე სტატუსი, რომელიც ბორდზე უნდა გამოჩნდეს.</span></div>;
  return (
    <div className="kanban-board" style={{ '--kan-n': cols.length }}>
      {cols.map(k => {
        const m = UTMS_STATUS[k];
        const colTasks = tasks.filter(t => t.status === k);
        const rule = dt ? kanRule(dt, k) : null;
        const st = !dt ? '' : dt.status === k ? ' drop-src' : rule.ok ? ' drop-ok' : ' drop-no';
        return (
          <section className={'kan-col' + st + (over === k && rule && rule.ok ? ' over' : '')} key={k} style={{ '--kc': m.dot }} aria-label={m.label}
            onDragOver={e => { if (rule && rule.ok) { e.preventDefault(); e.dataTransfer.dropEffect = 'move'; if (over !== k) setOver(k); } }}
            onDragLeave={e => { if (!e.currentTarget.contains(e.relatedTarget)) setOver(o => o === k ? null : o); }}
            onDrop={e => { e.preventDefault(); drop(k); }}>
            <div className="kh">
              <div className="ti"><span className="st-dot" style={{ '--sc': m.dot }}/><span>{m.label}</span></div>
              <span className="ct">{colTasks.length}</span>
            </div>
            {dt && rule && st !== ' drop-src' && <p className={'kan-why' + (rule.ok ? ' ok' : '')}>{rule.ok ? <><Icon n="check" size={12}/> ჩააგდე აქ · {rule.who}</> : <><Icon n="ban" size={12}/> {rule.why}</>}</p>}
            {colTasks.map(t => (
              <button className={'kan-card' + (drag === t.uid ? ' dragging' : '') + (KAN_MOVES[t.status] ? '' : ' locked')} key={t.uid} onClick={() => onNav({ view:'task', taskId: t.uid })}
                draggable={!!KAN_MOVES[t.status]}
                onDragStart={e => { e.dataTransfer.effectAllowed = 'move'; try { e.dataTransfer.setData('text/plain', t.uid); } catch (x) {} setTimeout(() => setDrag(t.uid), 0); }}
                onDragEnd={() => { setDrag(null); setOver(null); }}
                title={KAN_MOVES[t.status] ? 'გადაათრიე სტატუსის შესაცვლელად' : undefined}>
                <span className="kid">{t.uid}</span>
                <span className="knm"><AiMark t={t}/>{t.title}</span>
                {window.ShareMark && (t.pendingDel || (t.createdBy && t.createdBy !== shAccountOf(t))) && <span className="ktags sh-ktags"><ShareMark t={t}/></span>}
                <span className="ktags">
                  <SpacePill id={t.space}/>
                  {t.priority === 'high' && <span className="pill rose"><span className="pdot"/>მაღალი</span>}
                  {isCrossSpace(t) && <CrossSpaceChip tip={false}/>}
                </span>
                <span className="bar"><i style={{ width: t.progress+'%' }}/></span>
                <span className="kmeta">
                  <span className="l"><span className="mono" style={{ fontSize:12 }}>{t.kpi.current}/{t.kpi.target}</span></span>
                  <AvatarStack ids={[t.owner, t.curator]} max={2} label="გუნდი"/>
                </span>
              </button>
            ))}
            {colTasks.length === 0 && <p className="kan-empty">ცარიელია</p>}
          </section>
        );
      })}
    </div>
  );
};

// ============ GANTT ============
const GanttView = ({ tasks, onNav }) => {
  const allRows = [];
  tasks.forEach(t => {
    allRows.push(t);
    if (t.hasChildren) UTMS_TASKS.filter(c => c.parent === t.uid).forEach(c => allRows.push(c));
  });
  const todayPct = dateToPct(GANTT_TODAY.toISOString().slice(0,10));
  return (
    <div className="gantt-wrap">
      <div className="gantt-row head">
        <div className="lbl">დასახელება</div>
        <div className="tl"><span>ოქტ.</span><span>ნოე.</span><span>დეკ.</span><span>იან.</span><span>თებ.</span><span>მარ.</span></div>
      </div>
      {allRows.map(t => {
        const left = dateToPct(t.start);
        const width = Math.max(3, dateToPct(t.end) - left);
        const m = UTMS_STATUS[t.status];
        const isChild = !!t.parent;
        return (
          <div className="gantt-row" key={t.uid}>
            <div className={'lbl' + (isChild ? ' sub' : '')}>
              <span className="id">{t.uid}</span>
              <span className="nm">{isChild ? '↳ ' : ''}<AiMark t={t}/>{t.title}{window.ShareMark && <ShareMark t={t}/>}</span>
            </div>
            <div className="track" style={{ minHeight: 52 }}>
              <span className="cell"/><span className="cell"/><span className="cell"/>
              <span className="cell"/><span className="cell"/><span className="cell"/>
              {t.start && t.end ? <button className="gbar" onClick={() => onNav({ view:'task', taskId: t.uid })}
                aria-label={`${t.title} — ${t.start}-დან ${t.end}-მდე, პროგრესი ${t.progress}%`}
                style={{ left: left+'%', width: width+'%', background: m.dot, height: isChild ? 20 : 26 }}>
                <span className="pp" style={{ width: t.progress+'%' }}/>
                <span className="lbltext">{t.progress}%</span>
              </button> : <span className="gbar-none">ვადა არ არის</span>}
              <span className="gantt-today" style={{ left: todayPct+'%' }} aria-hidden="true"/>
            </div>
          </div>
        );
      })}
    </div>
  );
};

// ============ CALENDAR ============
const CalendarView = ({ onNav }) => {
  const base = new Date(GANTT_TODAY);
  const [ym, setYm] = useStateV({ y: base.getFullYear(), m: base.getMonth() });
  const todayKey = base.toISOString().slice(0,10);
  const first = new Date(ym.y, ym.m, 1);
  const startOffset = (first.getDay() + 6) % 7;
  const gridStart = new Date(ym.y, ym.m, 1 - startOffset);
  const days = Array.from({ length: 42 }, (_, i) => new Date(gridStart.getFullYear(), gridStart.getMonth(), gridStart.getDate() + i));
  const key = (d) => `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`;
  const events = {};
  activeTasks().filter(t => t.status !== 'draft').forEach(t => {
    if (!t.start || !t.end) return;
    (events[t.start] = events[t.start] || []).push({ t, kind: 'start' });
    (events[t.end] = events[t.end] || []).push({ t, kind: 'end' });
  });
  const shift = (n) => setYm(({ y, m }) => { const d = new Date(y, m + n, 1); return { y: d.getFullYear(), m: d.getMonth() }; });
  const monthCount = days.filter(d => d.getMonth() === ym.m).reduce((a, d) => a + ((events[key(d)] || []).length), 0);

  return (
    <div>
      <div className="page-head">
        <div>
          <h1>კალენდარი</h1>
          <p className="sub">{monthCount} მოვლენა ამ თვეში · დაწყებისა და დასრულების ვადები სტატუსის ფერით</p>
        </div>
      </div>
      <div className="cal-wrap">
        <div className="cal-top">
          <button className="tb-btn outline sm" onClick={() => shift(-1)} aria-label="წინა თვე"><Icon n="back" size={14}/></button>
          <b>{GE_MON_FULL[ym.m]} {ym.y}</b>
          <button className="tb-btn outline sm" onClick={() => shift(1)} aria-label="შემდეგი თვე"><Icon n="arrow" size={14}/></button>
          <button className="tb-btn outline sm" onClick={() => setYm({ y: base.getFullYear(), m: base.getMonth() })}>დღეს</button>
        </div>
        <div className="cal-dow" aria-hidden="true">
          {['ორშ','სამ','ოთხ','ხუთ','პარ','შაბ','კვი'].map(d => <span key={d}>{d}</span>)}
        </div>
        <div className="cal-grid">
          {days.map(d => {
            const k = key(d);
            const evs = events[k] || [];
            const out = d.getMonth() !== ym.m;
            return (
              <div className={'cal-cell' + (out ? ' out' : '') + (k === todayKey ? ' today' : '')} key={k}>
                <span className="cal-d">{d.getDate()}</span>
                {evs.slice(0, 3).map(({ t, kind }) => (
                  <button className="cal-ev" key={t.uid + kind} style={{ '--ec': UTMS_STATUS[t.status].dot }}
                    onClick={() => onNav({ view: 'task', taskId: t.uid })}
                    title={`${t.title} — ${kind === 'start' ? 'დაწყება' : 'ვადა'}`}>
                    <Icon n={kind === 'start' ? 'arrow' : 'flag'} size={11}/>
                    <span>{t.title}</span>
                  </button>
                ))}
                {evs.length > 3 && <span className="cal-more">+{evs.length - 3} სხვა</span>}
              </div>
            );
          })}
        </div>
        <div className="cal-legend">
          <span><Icon n="arrow" size={12}/> დაწყება</span>
          <span><Icon n="flag" size={12}/> ვადა</span>
          {Object.keys(UTMS_STATUS).filter(k => k !== 'draft').map(k => (
            <span key={k}><i style={{ background: UTMS_STATUS[k].dot }}/>{UTMS_STATUS[k].label}</span>
          ))}
        </div>
      </div>
    </div>
  );
};

// ============ SUB-TASK QUICK ADD (edit mode) ============
const SubTaskAdd = ({ parent, onDone, onCancel }) => {
  const uid = React.useId();
  const fid = (k) => 'sa-' + k + uid;
  const [title, setTitle] = useStateV('');
  const [space, setSpace] = useStateV(parent.space);
  const [owner, setOwner] = useStateV(parent.owner);
  const [start, setStart] = useStateV(parent.start);
  const [end, setEnd] = useStateV(parent.end);
  const [kLabel, setKLabel] = useStateV('ერთეული');
  const [kTarget, setKTarget] = useStateV(10);
  const save = () => {
    if (!title.trim()) return;
    let n = UTMS_TASKS.filter(x => x.parent === parent.uid).length + 1, id;
    do { id = parent.uid + '.' + n; n++; } while (UTMS_TASKS.some(x => x.uid === id));
    const sub = {
      uid: id, title: title.trim(), space, status: 'pending', priority: 'med',
      owner, curator: parent.curator, stakeholders: [], start, end, budget: 0, spent: 0,
      kpi: { label: kLabel.trim() || 'ერთეული', base: 0, target: +kTarget || 0, current: 0 },
      tags: [], progress: 0, parent: parent.uid, hasChildren: false, desc: '',
    };
    sub.kpis = [Object.assign({ id: 'k-' + id }, sub.kpi)];
    sub.kpi = sub.kpis[0];
    UTMS_TASKS.push(sub);
    parent.hasChildren = true;
    logAdd(parent, UTMS_ME, 'დაამატა ქვეამოცანა — ' + id);
    onDone(sub);
  };
  return (
    <div className="sub-add">
      <div className="sa-grid">
        <div className="field-group sa-span">
          <label htmlFor={fid('t')}>ქვეამოცანის დასახელება *</label>
          <input id={fid('t')} autoFocus value={title} onChange={e => setTitle(e.target.value)}
            placeholder="მაგ. რეგისტრაციის პლატფორმის გაშვება"
            onKeyDown={e => { if (e.key === 'Enter') save(); if (e.key === 'Escape') onCancel(); }}/>
        </div>
        <div className="field-group">
          <label htmlFor={fid('s')}>სამუშაო სივრცე</label>
          <USelect id={fid('s')} value={space} onChange={e => setSpace(e.target.value)}>
            {UTMS_SPACES.map(s => <option key={s.id} value={s.id}>{s.id} — {s.name}</option>)}
          </USelect>
        </div>
        <div className="field-group">
          <label htmlFor={fid('o')}>შემსრულებელი</label>
          <USelect id={fid('o')} value={owner} onChange={e => setOwner(e.target.value)}>
            {UTMS_USERS.map(u => <option key={u.id} value={u.id}>{u.name}</option>)}
          </USelect>
        </div>
        <div className="field-group">
          <label htmlFor={fid('d1')}>დაწყება</label>
          <input id={fid('d1')} type="date" value={start} onChange={e => setStart(e.target.value)}/>
        </div>
        <div className="field-group">
          <label htmlFor={fid('d2')}>დასრულება</label>
          <input id={fid('d2')} type="date" value={end} onChange={e => setEnd(e.target.value)}/>
        </div>
        <div className="field-group">
          <label htmlFor={fid('kl')}>KPI დასახელება</label>
          <input id={fid('kl')} value={kLabel} onChange={e => setKLabel(e.target.value)}/>
        </div>
        <div className="field-group">
          <label htmlFor={fid('kt')}>KPI სამიზნე</label>
          <input id={fid('kt')} type="number" min="0" value={kTarget} onChange={e => setKTarget(e.target.value)}/>
        </div>
      </div>
      <div className="sa-acts">
        <span className="mono hint">სტატუსი: შესრულების მოლოდინში · კურატორი მემკვიდრეობით</span>
        <div style={{ display: 'flex', gap: 8 }}>
          <button className="tb-btn outline sm" onClick={onCancel}>გაუქმება</button>
          <button className="tb-btn primary sm" disabled={!title.trim()} onClick={save}><Icon n="check" size={13}/> დამატება</button>
        </div>
      </div>
    </div>
  );
};

// ============ TASK DETAIL ============
const TaskDetailView = ({ taskId, onNav, onToast, role = 'Administrator', editOn = false, editDirty = false, onDirty, onEditStart, onEditSave, onEditDiscard }) => {
  const [, setTver] = useStateV(0);
  const [addSub, setAddSub] = useStateV(false);
  // view-mode changes (status pill, inline controls) are versions too; edit mode records on „შენახვა“
  const touch = () => { if (!editOn && window.shViewEdit) shViewEdit(t); setTver(n => n + 1); onDirty && onDirty(); };
  const t = UTMS_TASKS.find(x => x.uid === taskId);
  if (!t) return (
    <div className="an-empty"><b>ამოცანა ვერ მოიძებნა</b>
      <span>შესაძლოა წაშლილია ან არ გაქვს წვდომა.</span>
      <button className="tb-btn primary" onClick={() => onNav({ view:'tasks' })}>ყველა ამოცანა</button>
    </div>
  );
  seedTask(t);
  window.shSeen && shSeen(t);
  const subs = UTMS_TASKS.filter(x => x.parent === t.uid);
  const sp = spaceById(t.space);
  const perm = permsOf(role);
  const mayEdit = canEditTask(role, UTMS_ME, t);
  const isDraft = t.status === 'draft';
  const ed = editOn && mayEdit;
  const userOpts = UTMS_USERS.map(u => ({ v: u.id, t: u.name }));

  const addKpi = () => {
    t.kpis.push({ id: tuid('k'), label: 'ახალი მაჩვენებელი', base: 0, target: 10, current: 0 });
    logAdd(t, UTMS_ME, 'დაამატა KPI მაჩვენებელი');
    touch(); onToast && onToast('KPI მაჩვენებელი დაემატა — შეავსე პარამეტრები');
  };
  const saveKpi = (k, i, field, val) => {
    const old = k[field];
    k[field] = Math.max(0, +val || 0);
    if (i === 0) { t.kpi = t.kpis[0]; t.progress = kpiProgress(t.kpi); }
    logAdd(t, UTMS_ME, `KPI «${k.label}» · ${field === 'current' ? 'მიმდინარე' : field === 'target' ? 'სამიზნე' : 'საწყისი'}: ${old} → ${k[field]}`);
    touch();
  };

  return (
    <div>
      <div className="td-bar">
        <button className="tb-btn" onClick={() => onNav({ view: 'tasks', space: t.space })} style={{ paddingLeft: 0 }}>
          <Icon n="back" size={14}/> {sp.name}
        </button>
        <span className="td-bar-r">
          <EditActions on={editOn} dirty={editDirty} onStart={onEditStart} onSave={onEditSave} onDiscard={onEditDiscard} role={role}/>
          <TaskActions t={t} role={role} variant="bar" onNav={onNav} onToast={onToast} onChange={touch}/>
        </span>
      </div>

      {editOn && (
        mayEdit ? (
          <div className="ed-banner">
            <span className="ic"><Icon n="pencil" size={15}/></span>
            <div className="tx"><b>{isDraft ? 'პროექტი — რედაქტირება ჩართულია' : 'რედაქტირების რეჟიმი აქტიურია'}</b>
              <span>ცვლილებები დაფიქსირდება „შენახვაზე“; „გაუქმება“ ველებს საწყის მდგომარეობას დაუბრუნებს.</span></div>
            <span className="rl mono">{perm.label}</span>
          </div>
        ) : (
          <div className="ed-banner locked">
            <span className="ic"><Icon n="ban" size={15}/></span>
            <div className="tx"><b>რედაქტირება მიუწვდომელია</b>
              <span>{editDenyReason(role, UTMS_ME, t)}</span></div>
            <span className="rl mono">{perm.label}</span>
          </div>
        )
      )}

      <ArchiveBanner t={t} onNav={onNav} onToast={onToast} onChange={touch}/>
      {!editOn && <DraftTicketBanner t={t} onChange={touch} onToast={onToast}/>}
      {window.SharePendingBanner && <SharePendingBanner t={t} onChange={touch} onToast={onToast}/>}

      {t.deleted && (
        <div className="ed-banner locked">
          <span className="ic"><Icon n="trash" size={15}/></span>
          <div className="tx"><b>{'\u10EC\u10D0\u10E8\u10DA\u10D8\u10DA\u10D8 \u10E9\u10D0\u10DC\u10D0\u10EC\u10D4\u10E0\u10D8 \u2014 \u10D0\u10E0 \u10E9\u10D0\u10DC\u10E1 \u10E1\u10D0\u10DB\u10E3\u10E8\u10D0\u10DD \u10EE\u10D4\u10D3\u10D4\u10D1\u10E8\u10D8'}</b>
            <span>{(userById(t.deleted.by) || {}).name || '\u2014'} · {arFmt(t.deleted.at)}{t.deleted.reason ? ' \u2014 ' + t.deleted.reason : ''}</span></div>
          <button className="tb-btn outline sm" onClick={() => { undeleteTask(t); touch(); onToast && onToast(t.uid + ' \u2014 \u10E9\u10D0\u10DC\u10D0\u10EC\u10D4\u10E0\u10D8 \u10D0\u10E6\u10D3\u10D2\u10D0'); }}>
            <Icon n="revert" size={13}/> {'\u10D0\u10E6\u10D3\u10D2\u10D4\u10DC\u10D0'}
          </button>
        </div>
      )}

      <div className="task-detail">
        <div className="td-main">
          <div className="td-head" style={{ '--dept': sp.color }}>
            <div className="meta">
              <span className="id">{t.uid}</span>
              <span className="dept-chip" title={'დეპარტამენტი — ' + sp.name}><span className="pdot"/>{sp.name}</span>
            </div>
            <TitleEdit t={t} onChange={touch} onToast={onToast} edit={ed}/>
            <div className="badges">
              <StatusEditor t={t} onChange={touch} onToast={onToast} edit={ed} canChange={mayEdit && !t.deleted}/>
              {t.priority === 'high' && <span className="pill rose"><span className="pdot"/>მაღალი პრიორიტეტი</span>}
              {isCrossSpace(t) && <CrossSpaceChip/>}
              {window.ShareMark && <ShareMark t={t}/>}
              <span><AvatarStack ids={[t.owner, t.curator, ...t.stakeholders]} max={5} label="მონაწილეები"/></span>
              {t.tags.map(tg => <Tag key={tg}>{tg}</Tag>)}
            </div>
          </div>

          <AiSourceSection t={t} role={role}/>
          {isDraft && <OkSuggestBlock t={t} role={role} onChange={touch} onToast={onToast}/>}

          <div className={'td-fields' + (ed ? ' editing' : '')}>
            <div className="td-field">
              <span className="k">შემსრულებელი</span>
              <span className="v">
                {ed ? <AutoField value={t.owner} options={userOpts} wide label="შემსრულებელი" onSave={(nv) => {
                  const old = userById(t.owner).name; t.owner = nv;
                  logAdd(t, UTMS_ME, `შემსრულებელი: ${old} → ${userById(nv).name}`); touch();
                }}/> : <><Avatar user={t.owner}/> {userById(t.owner).name}</>}
                {ed && <span className="own-note"><Icon n="ban" size={12}/>მხოლოდ პირი — ჯგუფი დაუშვებელია</span>}
                <DraftActivate t={t} onChange={touch} onToast={onToast}/>
                <StartImplementation t={t} onChange={touch} onToast={onToast}/>
                <InProgressActions t={t} onChange={touch} onToast={onToast}/>
              </span>
            </div>
            <OkWhyField t={t}/>
            <div className="td-field">
              <span className="k">კურატორი</span>
              <span className="v">
                {ed ? <AutoField value={t.curator} options={userOpts} wide label="კურატორი" onSave={(nv) => {
                  const old = userById(t.curator).name; t.curator = nv;
                  logAdd(t, UTMS_ME, `კურატორი: ${old} → ${userById(nv).name}`); touch();
                }}/> : <><Avatar user={t.curator}/> {userById(t.curator).name}</>}
                <CuratorDecision t={t} onChange={touch} onToast={onToast}/>
              </span>
            </div>
            <div className="td-field">
              <span className="k">დაწყება</span>
              <span className="v">
                {ed ? <AutoField value={t.start} type="date" label="დაწყების თარიღი" onSave={(nv) => {
                  const old = t.start; t.start = nv; logAdd(t, UTMS_ME, `დაწყება: ${old} → ${nv}`); touch();
                }}/> : <span className="mono">{t.start}</span>}
              </span>
            </div>
            <div className="td-field">
              <span className="k">დასრულება</span>
              <span className="v">
                {ed ? <AutoField value={t.end} type="date" label="დასრულების ვადა" onSave={(nv) => {
                  const old = t.end; t.end = nv;
                  logAdd(t, UTMS_ME, `ვადა: ${old} → ${nv}`);
                  touch(); onToast && onToast('ვადა შეიცვალა — საჭიროა Change Request');
                }}/> : <span className="mono">{t.end}</span>}
                {t.status === 'pending_cr' && <span className="pill amber"><span className="pdot"/>CR მოლოდინში</span>}
              </span>
            </div>
            <div className="td-field">
              <span className="k">ბიუჯეტი</span>
              <span className="v" style={{ flexDirection:'column', alignItems:'flex-start', gap:6, width:'100%' }}>
                <span style={{ display:'flex', alignItems:'center', gap:8, flexWrap:'wrap' }}>
                  {ed ? <AutoField value={t.budget} type="number" min="0" label="ბიუჯეტი" onSave={(nv) => {
                    t.budget = Math.max(0, nv); logAdd(t, UTMS_ME, 'განაახლა ბიუჯეტი — ' + fmtMoney(t.budget)); touch();
                  }}/> : <b>{fmtMoney(t.budget)}</b>}
                  <span style={{ color:'var(--muted)', fontWeight:400 }}>ათვისებული:</span>
                  {ed ? <AutoField value={t.spent} type="number" min="0" label="ათვისებული ბიუჯეტი" onSave={(nv) => {
                    t.spent = Math.max(0, nv); logAdd(t, UTMS_ME, 'განაახლა ათვისებული ბიუჯეტი — ' + fmtMoney(t.spent)); touch();
                  }}/> : <span className="mono">{fmtMoney(t.spent)}</span>}
                  <span style={{ color:'var(--muted)', fontWeight:400 }}>({pct(t.spent, t.budget)}%)</span>
                </span>
                <span className="bar" style={{ width:'100%' }}><i style={{ width: pct(t.spent, t.budget)+'%' }}/></span>
              </span>
            </div>
            <div className="td-field">
              <span className="k">ჩართული მხარეები</span>
              <span className="v">{ed ? <StakeholderPicker value={t.stakeholders} owner={t.owner} exclude={[t.owner, t.curator]} onChange={(nv) => {
                t.stakeholders = nv;
                logAdd(t, UTMS_ME, 'ჩართული მხარეები: ' + (nv.map(id => ((isGroupId(id) ? groupById(id) : userById(id)) || {}).name).filter(Boolean).join(', ') || '—')); touch();
              }}/> : <StakeholderChips ids={t.stakeholders}/>}</span>
            </div>
            <OkStrategyField t={t} role={role} onChange={touch} onToast={onToast}/>
          </div>

          {isCrossSpace(t) && <CrossSpaceApproval t={t}/>}

          <section className="td-sub">
            <div className="sh">
              <h4>ქვეამოცანები{subs.length > 0 && <span> · {subs.length}</span>}</h4>
              {ed && perm.addSub && !addSub && (
                <button className="tb-btn outline sm" onClick={() => setAddSub(true)}>
                  <Icon n="plus" size={13}/> ქვეამოცანის დამატება
                </button>
              )}
              {ed && !perm.addSub && <span className="sh-lock mono"><Icon n="ban" size={12}/> დამატება — ადმინი/ავტორი</span>}
            </div>
            {subs.length === 0 && !addSub ? (
              <div className="sub-empty">ქვეამოცანის განხორციელება არ არის დაგეგმილი</div>
            ) : (
              <div className="sub-list">
                {subs.map(s => {
                  const ss = spaceById(s.space);
                  return (
                    <button className={'sub-row' + (s.status === 'approved' ? ' done' : '')} key={s.uid} onClick={() => onNav({ view:'task', taskId: s.uid })}>
                      <span className={'cb' + (s.status === 'approved' ? ' done' : s.progress > 0 ? ' part' : '')} style={{ '--p': s.progress+'%' }}/>
                      <span>
                        <span className="nm">{s.title}{isCrossSpace(s) && <CrossSpaceChip tip={false}/>}</span>
                        <span className="sub-meta">
                          <span className="uid">{s.uid}</span>
                          <span className="dept-mini" style={{ '--dc': ss.color }}><span className="dot"/>{ss.name}</span>
                          <span className="lead-mini"><Avatar user={s.owner}/> {userById(s.owner).name}</span>
                        </span>
                      </span>
                      <StatusPill status={s.status}/>
                      <span className="p">{s.kpi.current}/{s.kpi.target}</span>
                      <span className="p">{s.progress}%</span>
                    </button>
                  );
                })}
              </div>
            )}
            {addSub && (
              <SubTaskAdd parent={t} onCancel={() => setAddSub(false)}
                onDone={(sub) => { setAddSub(false); touch(); onToast && onToast('ქვეამოცანა დაემატა — ' + sub.uid); }}/>
            )}
          </section>

          <DescEditor t={t} onChange={touch} onToast={onToast} edit={ed}/>

          <section className="td-kpi">
            <h4>
              <span>KPI მაჩვენებლები{t.kpis.length > 1 && <span className="cnt"> · {t.kpis.length}</span>}</span>
              {ed && perm.addKpi && (
                <button className="tb-btn outline sm" onClick={addKpi}><Icon n="plus" size={13}/> KPI-ს დამატება</button>
              )}
              {ed && !perm.addKpi && <span className="sh-lock mono"><Icon n="ban" size={12}/> დამატება მიუწვდომელია</span>}
            </h4>
            {t.kpis.map((k, i) => {
              const p = kpiProgress(k);
              return (
                <div className={'kpi-blk' + (i === 0 ? ' primary' : '')} key={k.id}>
                  <div className="kpi-blk-h">
                    {ed ? (
                      <AutoField value={k.label} wide label="KPI დასახელება" onSave={(nv) => {
                        const val = String(nv).trim(); if (!val) return;
                        const old = k.label; k.label = val;
                        if (i === 0) t.kpi = t.kpis[0];
                        logAdd(t, UTMS_ME, `KPI დასახელება: ${old} → ${val}`); touch();
                      }}/>
                    ) : <b>{k.label}</b>}
                    {i === 0
                      ? <span className="pill gray"><span className="pdot"/>ძირითადი</span>
                      : ed && perm.remove && (
                        <button className="kpi-del" aria-label="KPI-ს წაშლა" title="წაშლა" onClick={() => {
                          t.kpis = t.kpis.filter(x => x.id !== k.id);
                          t.kpi = t.kpis[0];
                          logAdd(t, UTMS_ME, 'წაშალა KPI — ' + k.label);
                          touch(); onToast && onToast('KPI წაშლილია');
                        }}><Icon n="trash" size={13}/></button>
                      )}
                  </div>
                  <div className="kpi-grid">
                    <div className="kpi-box"><div className="k">საწყისი</div>
                      <div className="v">{ed ? <AutoField value={k.base} type="number" min="0" label="საწყისი KPI" size="big" onSave={(nv) => saveKpi(k, i, 'base', nv)}/> : k.base}</div>
                    </div>
                    <div className="kpi-box"><div className="k">სამიზნე</div>
                      <div className="v">{ed ? <AutoField value={k.target} type="number" min="0" label="სამიზნე KPI" size="big" onSave={(nv) => saveKpi(k, i, 'target', nv)}/> : k.target}</div>
                    </div>
                    <div className="kpi-box cur"><div className="k">მიმდინარე</div>
                      <div className="v">{ed ? <AutoField value={k.current} type="number" min="0" label="მიმდინარე KPI" size="big" onSave={(nv) => saveKpi(k, i, 'current', nv)}/> : k.current}</div>
                    </div>
                  </div>
                  <div className="bar"><i style={{ width: p+'%', background: kpiLight(p) }}/></div>
                  <div className="kpi-foot">
                    <span style={{ display:'flex', alignItems:'center', gap:6 }}><span style={{ width:8, height:8, borderRadius:'50%', background: kpiLight(p) }}/>პროგრესი · {p}%</span>
                    <span className="mono">(მიმდ. − საწყისი) / (სამიზნე − საწყისი)</span>
                  </div>
                </div>
              );
            })}
          </section>


        </div>

        <div className="td-side">
          <AttachmentsCard t={t} onChange={touch} onToast={onToast} edit={ed}/>
          {isDraft && ed && (
            <div className="draft-acts">
              <button className="tb-btn outline" onClick={() => { onToast && onToast('ცვლილებები გაუქმდა'); onNav({ view:'drafts' }); }}>გაუქმება</button>
              <button className="tb-btn primary" onClick={() => {
                logAdd(t, UTMS_ME, 'შეინახა პროექტად (დრაფტი)');
                touch(); onToast && onToast('შენახულია პროექტად');
              }}>შენახვა პროექტად</button>
            </div>
          )}
          <StreamCard t={t} onChange={touch} onToast={onToast}/>
        </div>
      </div>
    </div>
  );
};

// ============ AI COPILOT PANEL ============
const AIPanel = ({ open, onClose, onExpand }) => {
  const [messages, setMessages] = useStateV([
    { role:'ai', text:'გამარჯობა! მე AI Copilot ვარ. რომელ ამოცანაზე გეხმაროთ?' },
    { role:'user', text:'გამიგენერირე ქვე-ამოცანები FAC-2025-0184 კონფერენციისთვის.' },
    { role:'ai', header:'შემოთავაზებული ქვე-ამოცანები (4):',
      list: [['01 პროგრამული კომიტეტის ფორმირება','8 დღე'],['02 Call for Papers & რეცენზია','45 დღე'],
             ['03 ლოგისტიკა & რეგისტრაცია','21 დღე'],['04 პოსტ-ივენთ პუბლიკაცია','30 დღე']],
      warn:'რისკი: ფაზა 02 ფარავს ფაზა 03-ის 12 დღეს — FS კონფლიქტი. შემოთავაზება: მთავარი ვადა +14 დღე.' },
  ]);
  const [val, setVal] = useStateV('');
  const bodyRef = useRefV(null);
  useEffectV(() => { if (bodyRef.current) bodyRef.current.scrollTop = bodyRef.current.scrollHeight; }, [messages, open]);
  const send = () => {
    if (!val.trim()) return;
    setMessages(m => [...m, { role:'user', text: val }, { role:'ai', text:'ვამუშავებ მოთხოვნას… (პროტოტიპში პასუხი სტატიკურია)' }]);
    setVal('');
  };
  return (
    <>
      <div className={'ai-overlay' + (open ? ' show' : '')} onClick={onClose} aria-hidden="true"/>
      <aside className={'ai-panel' + (open ? ' open' : '')} aria-label="AI Copilot" role="dialog" aria-modal="true"
        {...(open ? {} : { inert: '', 'aria-hidden': 'true' })}>
        <div className="ah">
          <div className="ti">
            <span className="av" aria-hidden="true">AI</span>
            <div><div>AI Copilot</div><span className="sub">სწრაფი კითხვა · სრული რეჟიმი — „AI ასისტენტი“</span></div>
          </div>
          <span style={{ display:'flex', alignItems:'center', gap:4 }}>
            {onExpand && <button className="modal-h x" onClick={onExpand} aria-label="სრულ რეჟიმში გახსნა" title="სრულ რეჟიმში გახსნა — ყველა ფუნქცია"><Icon n="full" size={17}/></button>}
            <button className="modal-h x" onClick={onClose} aria-label="პანელის დახურვა"><Icon n="x" size={17}/></button>
          </span>
        </div>
        <div className="ai-body" ref={bodyRef}>
          {messages.map((m, i) => (
            <div key={i} className={'ai-msg ' + m.role}>
              <span className="av" aria-hidden="true">{m.role === 'user' ? 'მე' : 'AI'}</span>
              <div className="bub">
                {m.header && <b>{m.header}</b>}
                {m.text && <div>{m.text}</div>}
                {m.list && <div className="sublist">{m.list.map(([k, v], j) => <span key={j}>{k}<em>{v}</em></span>)}</div>}
                {m.warn && <div className="warn"><Icon n="flag" size={14}/><span>{m.warn}</span></div>}
              </div>
            </div>
          ))}
        </div>
        <div className="ai-suggestions">
          {['გამოაანალიზე ბიუჯეტი','სად მაქვს რისკი?','CR დასაბუთება'].map(s => (
            <button key={s} className="ai-sug" onClick={() => setVal(s)}>{s}</button>
          ))}
        </div>
        <div className="ai-input">
          <label className="sr-only" htmlFor="ai-inp">შეტყობინება AI Copilot-ს</label>
          <input id="ai-inp" value={val} onChange={e => setVal(e.target.value)}
            placeholder="დაუსვი კითხვა AI Copilot-ს…" onKeyDown={e => { if (e.key === 'Enter') send(); }}/>
          <button className="sn" onClick={send} aria-label="გაგზავნა"><Icon n="send" size={15}/></button>
        </div>
      </aside>
    </>
  );
};

// ============ CREATE TASK MODAL ============
const ntPeople = () => [
  ...UTMS_USERS.map(u => ({ ...u, ...((window.UTMS_USER_META || {})[u.id] || {}) })),
  ...(window.UTMS_ORG_STAFF || []),
];
const ntOwnerOptions = (me) => {
  const all = ntPeople(), self = all.find(p => p.id === me) || { id: me };
  const dept = self.dept;
  const unit = dept ? all.filter(p => p.dept === dept) : [self];
  const isHead = p => !p.mgr || !unit.some(x => x.id === p.mgr);
  const head = unit.filter(p => p.id !== me && isHead(p));
  const peers = unit.filter(p => p.id !== me && !isHead(p)).sort((a, b) => a.name.localeCompare(b.name, 'ka'));
  const ids = new Set(unit.map(p => p.id));
  const others = all.filter(p => !ids.has(p.id)).sort((a, b) => a.name.localeCompare(b.name, 'ka'));
  return { dept, self, selfHead: isHead(self), head, peers, others };
};

function CreateTaskModal({ open, onClose, onCreate, role }) {
  const isCur = role === 'Curator';
  const ME_ID = isCur ? (((window.ROLE_DEFAULTS || {}).Curator || {}).persona || 'u4') : (window.UTMS_ME || 'u1');
  const [title, setTitle] = useStateV('');
  const [desc, setDesc] = useStateV('');
  const [space, setSpace] = useStateV('FAC.CS');
  const [owner, setOwner] = useStateV(ME_ID);
  const oo = ntOwnerOptions(ME_ID);
  const [curator, setCurator] = useStateV('u4');
  useEffectV(() => {
    if (!open) return;
    if (isCur) {
      setCurator(ME_ID);
      const alt = [...oo.peers, ...oo.head, ...oo.others].find(u => u.id !== ME_ID);
      setOwner(alt ? alt.id : ME_ID);
    } else { setOwner(ME_ID); setCurator('u4'); }
  }, [open, role]);
  const [stakeholders, setStakeholders] = useStateV([]);
  const [start, setStart] = useStateV('2026-01-20');
  const [end, setEnd] = useStateV('2026-04-30');
  const [budget, setBudget] = useStateV(15000);
  const [kpiLabel, setKpiLabel] = useStateV('');
  const [kpiBase, setKpiBase] = useStateV(0);
  const [kpiTarget, setKpiTarget] = useStateV(10);
  const [tags, setTags] = useStateV('');
  const [aiSuggested, setAiSuggested] = useStateV(false);
  const sameOwnerCurator = owner === curator;

  const generate = () => {
    setTitle('სტუდენტთა ჰაკათონი — Generative AI გადაწყვეტილებები');
    setDesc('48-საათიანი ჰაკათონი ბაკალავრიატის სტუდენტებისთვის. შედეგი: 6 პროტოტიპი, რეცენზია 3 მენტორისგან, საუკეთესო პროექტი ღია გრანტისთვის.');
    setKpiLabel('მონაწილე გუნდი'); setKpiBase(0); setKpiTarget(12);
    setTags('ჰაკათონი, AI, სტუდენტი'); setBudget(8500); setAiSuggested(true);
  };

  const nextUid = () => {
    let n = UTMS_TASKS.length + 1, uid;
    do { uid = `${space.split('.')[0]}-2026-${String(n).padStart(4,'0')}`; n++; } while (UTMS_TASKS.some(t => t.uid === uid));
    return uid;
  };

  const submit = () => {
    if (!title.trim() || sameOwnerCurator) return;
    const task = {
      uid: nextUid(), title: title.trim(), space, status: 'draft', priority: 'med',
      owner, curator, stakeholders: stakeholders.filter(x => x !== owner && x !== curator), start, end, budget: +budget || 0, spent: 0,
      kpi: { label: kpiLabel || 'ერთეული', base: +kpiBase || 0, target: +kpiTarget || 0, current: 0 },
      tags: tags.split(',').map(s => s.trim()).filter(Boolean), progress: 0, parent: null, hasChildren: false,
      desc, draft: { updated: GANTT_TODAY.toISOString().slice(0,10), author: owner, missing: [] },
    };
    UTMS_TASKS.push(task);
    onCreate(task);
    onClose();
    setTitle(''); setDesc(''); setTags(''); setStakeholders([]); setAiSuggested(false);
  };

  return (
    <div className={'modal-overlay' + (open ? ' show' : '')} {...(open ? {} : { inert: '', 'aria-hidden': 'true' })}
      onClick={e => { if (e.target.classList.contains('modal-overlay')) onClose(); }}>
      <div className="modal nt-drawer" role="dialog" aria-modal="true" aria-label="ახალი ამოცანა">
        <div className="modal-h">
          <div className="ti">
            <span style={{ width:34, height:34, borderRadius:10, background:'var(--primary-soft)', color:'var(--primary-deep)', display:'flex', alignItems:'center', justifyContent:'center', flex:'none' }}>
              <Icon n="plus" size={18}/>
            </span>
            <div>
              <h2>ახალი ამოცანა</h2>
              <span className="sub">ინიცირება და დრაფტირება</span>
            </div>
          </div>
          <button className="x" onClick={onClose} aria-label="დახურვა"><Icon n="x" size={17}/></button>
        </div>

        <div className="modal-b nt-body">
          {aiSuggested && (
            <div className="ai-suggestion">
              <span className="ai-b">AI</span>
              <div><b style={{ display:'block', marginBottom:3 }}>AI Engine-მა შემოგვთავაზა:</b>
                სათაური, აღწერა, KPI და ბიუჯეტი ფორმირებულია მსგავსი წარსული აქტივობების ანალიზზე დაყრდნობით. შეცვალე საჭიროებისამებრ.</div>
            </div>
          )}

          <section className="nt-sec">
            <header className="nt-sec-h">
              <span className="nt-ic"><Icon n="folder" size={15}/></span>
              <div><h3>ძირითადი ინფორმაცია</h3><span>რა უნდა გაკეთდეს და რატომ</span></div>
              <button className="ai-gen-btn" style={{ marginLeft:'auto' }} onClick={generate}><Icon n="sparkle" size={14}/> AI-ით შევსება</button>
            </header>
            <div className="nt-sec-b">
              <div className="field-group">
                <label htmlFor="nt-title">დასახელება *</label>
                <input id="nt-title" value={title} onChange={e => setTitle(e.target.value)} placeholder="მაგ. სასემინარო ციკლი — შემოდგ. სემესტრი"/>
              </div>
              <div className="field-group">
                <label htmlFor="nt-desc">აღწერა</label>
                <textarea id="nt-desc" value={desc} onChange={e => setDesc(e.target.value)} placeholder="ტექნიკური დავალება, მოსალოდნელი შედეგები, მეთოდოლოგია…"/>
              </div>
              <div className="field-row-2">
                <div className="field-group">
                  <label htmlFor="nt-space">სამუშაო სივრცე *</label>
                  <USelect id="nt-space" value={space} onChange={e => setSpace(e.target.value)}>
                    {UTMS_SPACES.map(s => <option key={s.id} value={s.id}>{s.id} — {s.name}</option>)}
                  </USelect>
                </div>
                <div className="field-group">
                  <label htmlFor="nt-tags">თეგები (მძიმით)</label>
                  <input id="nt-tags" value={tags} onChange={e => setTags(e.target.value)} placeholder="კვლევა, AI, კონფერენცია"/>
                </div>
              </div>
            </div>
          </section>

          <section className="nt-sec">
            <header className="nt-sec-h">
              <span className="nt-ic"><Icon n="users" size={15}/></span>
              <div><h3>პასუხისმგებლები</h3><span>ვინ ასრულებს, ვინ ამოწმებს, ვინ არის ჩართული</span></div>
            </header>
            <div className="nt-sec-b">
              <div className="field-row-2">
                <div className="field-group">
                  <label htmlFor="nt-owner">შემსრულებელი *</label>
                  <USelect id="nt-owner" value={owner} onChange={e => setOwner(e.target.value)}>
                    <option value={oo.self.id}>{oo.self.name} (მე){oo.selfHead ? ' · უფროსი' : ''}</option>
                    <optgroup label={'ჩემი სტრუქტურული ერთეული' + (oo.dept ? ' — ' + oo.dept : '')}>
                      {oo.head.map(u => <option key={u.id} value={u.id}>{u.name} · უფროსი</option>)}
                      {oo.peers.map(u => <option key={u.id} value={u.id}>{u.name}{u.title ? ' · ' + u.title : ''}</option>)}
                    </optgroup>
                    <optgroup label="სხვა მომხმარებლები">
                      {oo.others.map(u => <option key={u.id} value={u.id}>{u.name}{u.dept ? ' · ' + u.dept : ''}</option>)}
                    </optgroup>
                  </USelect>
                  <span className="own-note"><Icon n="ban" size={12}/>ნაგულისხმევად — ამოცანის შემქმნელი. მხოლოდ კონკრეტული პირი, ჯგუფი არ ირჩევა</span>
                </div>
                <div className="field-group">
                  <label htmlFor="nt-cur">კურატორი {isCur ? '(თქვენ — შემქმნელი)' : '(ავტომატური)'}</label>
                  <USelect id="nt-cur" value={curator} onChange={e => setCurator(e.target.value)}>
                    {UTMS_USERS.map(u => <option key={u.id} value={u.id}>{u.name} · {roleKa(u.role)}</option>)}
                  </USelect>
                  {sameOwnerCurator && (
                    <span style={{ fontSize:12, color:'var(--rose-ink)', display:'flex', alignItems:'center', gap:6 }}>
                      <Icon n="ban" size={13}/> შემსრულებელი და კურატორი ერთი პირი ვერ იქნება.
                    </span>
                  )}
                </div>
              </div>
              <div className="field-group">
                <label htmlFor="nt-stk">ჩართული მხარეები</label>
                <StakeholderPicker id="nt-stk" value={stakeholders} owner={owner} onChange={setStakeholders} exclude={[owner, curator]}/>
              </div>
            </div>
          </section>

          <section className="nt-sec">
            <header className="nt-sec-h">
              <span className="nt-ic"><Icon n="cal" size={15}/></span>
              <div><h3>ვადები და რესურსი</h3><span>განრიგი და დაგეგმილი ბიუჯეტი</span></div>
            </header>
            <div className="nt-sec-b">
              <div className="field-row-3">
                <div className="field-group">
                  <label htmlFor="nt-start">დაწყება *</label>
                  <input id="nt-start" type="date" value={start} onChange={e => setStart(e.target.value)}/>
                </div>
                <div className="field-group">
                  <label htmlFor="nt-end">დასრულება *</label>
                  <input id="nt-end" type="date" value={end} onChange={e => setEnd(e.target.value)}/>
                </div>
                <div className="field-group">
                  <label htmlFor="nt-budget">ბიუჯეტი (₾)</label>
                  <input id="nt-budget" type="number" min="0" value={budget} onChange={e => setBudget(+e.target.value)}/>
                </div>
              </div>
            </div>
          </section>

          <section className="nt-sec">
            <header className="nt-sec-h">
              <span className="nt-ic"><Icon n="chart" size={15}/></span>
              <div><h3>KPI კონფიგურაცია</h3><span>რით გაიზომება შედეგი</span></div>
            </header>
            <div className="nt-sec-b">
              <div className="nt-kpi">
                <div className="field-group">
                  <label htmlFor="nt-kl">დასახელება</label>
                  <input id="nt-kl" value={kpiLabel} onChange={e => setKpiLabel(e.target.value)} placeholder="მაგ. გამოქვეყნებული სტატია"/>
                </div>
                <div className="field-group">
                  <label htmlFor="nt-kb">საწყისი</label>
                  <input id="nt-kb" type="number" value={kpiBase} onChange={e => setKpiBase(+e.target.value)}/>
                </div>
                <div className="field-group">
                  <label htmlFor="nt-kt">სამიზნე</label>
                  <input id="nt-kt" type="number" value={kpiTarget} onChange={e => setKpiTarget(+e.target.value)}/>
                </div>
              </div>
            </div>
          </section>

          <p className="note-box"><Icon n="info" size={15}/>
            <span>შენახვის შემდეგ ამოცანა გადადის <b>„პროექტებში“</b> — ხილულია მხოლოდ შენთვის და არ აისახება ანგარიშგებაში დამტკიცებამდე.</span>
          </p>
        </div>

        <div className="modal-f">
          <button className="tb-btn outline" onClick={onClose}>გაუქმება</button>
          <button className="tb-btn primary" style={{ marginLeft:'auto' }} onClick={submit} disabled={!title.trim() || sameOwnerCurator}>შენახვა პროექტად</button>
        </div>
      </div>
    </div>
  );
}

Object.assign(window, {
  TasksView, TaskDetailView, CalendarView, AIPanel,
  ListView, KanbanView, GanttView, CreateTaskModal,
  CrossSpaceChip, CrossSpaceApproval, CuratorDecision, Dropdown, DropRow, GE_MON, GE_MON_FULL, SRC_OPTS, srcMatch,
});
