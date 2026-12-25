// UTMS — ჩანაწერის მოქმედებები: დუბლირება · დაარქივება · წაშლა (soft delete)
// ერთი მენიუ ორ ადგილას: ბარათის ზედა ზოლში და სიის მწკრივის სამ წერტილში.
const { useState: useStateAc, useEffect: useEffectAc, useRef: useRefAc } = React;

const acKids = (t) => UTMS_TASKS.filter(x => x.parent === t.uid);
const acRoot = (t) => t.parent ? (UTMS_TASKS.find(x => x.uid === t.parent) || t) : t;
const acIso = (d) => d.toISOString().slice(0, 10);
const acNow = () => acIso(GANTT_TODAY);
const acLog = (t, who, text) => { if (t && t.log) logAdd(t, who, text); };

function acNextUid(space) {
  const pre = String(space).split('.')[0], yr = GANTT_TODAY.getFullYear();
  let n = UTMS_TASKS.length + 1, uid;
  do { uid = `${pre}-${yr}-${String(n).padStart(4, '0')}`; n++; } while (UTMS_TASKS.some(t => t.uid === uid));
  return uid;
}

// --- დუბლირება: გეგმა კოპირდება, ფაქტი — არა ---------------------------------
function duplicateTask(src, title) {
  const uid = acNextUid(src.space);
  const copyOne = (t, newUid, parent) => Object.assign({}, t, {
    uid: newUid, parent, status: 'draft', progress: 0, spent: 0,
    kpi: Object.assign({}, t.kpi, { current: t.kpi ? (t.kpi.base || 0) : 0 }), kpis: undefined,
    tags: [...(t.tags || [])], stakeholders: [...(t.stakeholders || [])],
    approvedAt: null, autoApproved: false, restored: null, rollupOff: false,
    archivedManual: null, deleted: null, copyOf: t.uid,
    comments: undefined, files: undefined, log: undefined, __seeded: false,
    draft: { updated: acNow(), author: UTMS_ME, missing: [] },
  });
  const copy = copyOne(src, uid, null);
  copy.title = (title && title.trim()) || (src.title + ' — ასლი');
  UTMS_TASKS.push(copy);
  const kids = acKids(src);
  kids.forEach((k, i) => UTMS_TASKS.push(copyOne(k, `${uid}.${i + 1}`, uid)));
  copy.hasChildren = kids.length > 0;
  return copy;
}

// --- ხელით დაარქივება: მთელი კვანძი ერთად ------------------------------------
function archiveNode(t, reason, who) {
  const root = acRoot(t);
  root.archivedManual = { at: acNow(), by: who || UTMS_ME, reason: reason };
  const items = [root, ...acKids(root)];
  items.forEach(x => acLog(x, 'sys', `დაარქივდა ხელით — საფუძველი: ${reason}`));
  return items.length;
}
function unarchiveNode(t) {
  const root = acRoot(t);
  root.archivedManual = null;
  const items = [root, ...acKids(root)];
  items.forEach(x => acLog(x, 'sys', 'დაბრუნდა არქივიდან — ჩანაწერი კვლავ აქტიურია'));
  return items.length;
}

// --- soft delete: ჩანაწერი რჩება ბაზაში, ქრება სამუშაო ხედებიდან --------------
function softDeleteTask(t, reason, who) {
  const stamp = { at: acNow(), by: who || UTMS_ME, reason: reason || '' };
  const items = [t, ...acKids(t)];
  items.forEach(x => { x.deleted = stamp; acLog(x, 'sys', `წაშლილია${reason ? ' — საფუძველი: ' + reason : ''}`); });
  return items.length;
}
function undeleteTask(t) {
  const items = [t, ...acKids(t)];
  items.forEach(x => { x.deleted = null; acLog(x, 'sys', 'აღდგა წაშლილთა სიიდან'); });
  return items.length;
}

// --- უფლებები ----------------------------------------------------------------
function taskRights(role, t) {
  const p = permsOf(role);
  const st = archiveStateOf(t);
  const root = st.root, archived = st.state === 'archived';
  const isAdmin = p.key === 'Administrator';
  const mineDraft = t.status === 'draft' && (t.owner === UTMS_ME || (t.draft && t.draft.author === UTMS_ME));
  const shDel = window.shDelRight ? shDelRight(t) : null; // shared access: assistant / pending delete request
  return {
    p, st, root, archived, isAdmin,
    bundle: [root, ...acKids(root)].length,
    dup: !p.scope
      ? { ok: false, why: 'მხოლოდ ნახვის რეჟიმი — ასლის შექმნა მიუწვდომელია.' }
      : { ok: true },
    arch: !isAdmin
      ? { ok: false, why: 'დაარქივება და არქივიდან დაბრუნება — მხოლოდ ადმინისტრატორის უფლებით.' }
      : (archived && !st.manual)
        ? { ok: false, why: 'ავტომატურად დაარქივებული კვანძი აღდგება არქივის გვერდიდან — საფუძვლის მითითებით.' }
        : { ok: true },
    del: archived
      ? { ok: false, why: 'არქივირებული ჩანაწერი არ იშლება — ჯერ საჭიროა არქივიდან აღდგენა.' }
      : shDel ? shDel
      : isAdmin
        ? { ok: true }
        : (mineDraft && p.remove)
          ? { ok: true }
          : { ok: false, why: 'წაშლა დაშვებულია მხოლოდ „პროექტის“ სტატუსში, მისი ავტორისთვის — ან ადმინისტრატორის უფლებით.' },
  };
}

// --- დიალოგი -----------------------------------------------------------------
const TA_DLG = {
  dup:   { icon: 'copy',  title: 'ჩანაწერის დუბლირება', cta: 'ასლის შექმნა',           danger: false },
  arch:  { icon: 'box',   title: 'არქივში გადატანა',     cta: 'დაარქივების დადასტურება', danger: false },
  unarch:{ icon: 'revert',title: 'არქივიდან დაბრუნება',  cta: 'დაბრუნების დადასტურება',  danger: false },
  del:   { icon: 'trash', title: 'ჩანაწერის წაშლა',      cta: 'წაშლის დადასტურება',      danger: true },
};

const TaskActionDialog = ({ kind, t, rights, onClose, onDone, onToast }) => {
  const meta = TA_DLG[kind];
  const kids = acKids(t);
  const [title, setTitle] = useStateAc(t.title + ' — ასლი');
  const [reason, setReason] = useStateAc('');
  const [shown, setShown] = useStateAc(false);
  useEffectAc(() => {
    const id = requestAnimationFrame(() => setShown(true));
    const esc = (e) => { if (e.key === 'Escape') onClose(); };
    document.addEventListener('keydown', esc);
    return () => { cancelAnimationFrame(id); document.removeEventListener('keydown', esc); };
  }, []);
  // someone else's account: the delete becomes a request that the account owner approves
  const pend = kind === 'del' && !!window.shNeedsApproval && shNeedsApproval(t);
  const accName = pend ? ((userById(shAccountOf(t)) || {}).name || '') : '';
  const needReason = kind === 'arch' || (kind === 'del' && t.status !== 'draft');
  const ready = kind === 'dup' ? !!title.trim() : (!needReason || !!reason.trim());

  const run = () => {
    if (!ready) return;
    if (kind === 'dup') {
      const c = duplicateTask(t, title);
      onToast(`${c.uid} შეიქმნა ასლად — სტატუსი „პროექტი“`);
      onDone({ kind, task: c });
    } else if (kind === 'arch') {
      const n = archiveNode(t, reason.trim());
      onToast(`${rights.root.uid} გადავიდა არქივში — ${n} ჩანაწერი`);
      onDone({ kind });
    } else if (kind === 'unarch') {
      const n = unarchiveNode(t);
      onToast(`${rights.root.uid} დაბრუნდა არქივიდან — ${n} ჩანაწერი აქტიურია`);
      onDone({ kind });
    } else if (window.shDelete) {
      const res = shDelete(t, reason.trim());
      if (res.pending) { onToast(`${t.uid} — წაშლის მოთხოვნა გაიგზავნა · დასტური: ${accName}. ჩანაწერი რჩება, სანამ არ დაადასტურებს`); onDone({ kind: 'delreq' }); }
      else { onToast(`${t.uid} წაშლილია — ${res.n} ჩანაწერი · აღდგენა არქივის „წაშლილი“ ჩანართიდან`); onDone({ kind }); }
    } else {
      const n = softDeleteTask(t, reason.trim());
      onToast(`${t.uid} წაშლილია — ${n} ჩანაწერი · აღდგენა არქივის „წაშლილი“ ჩანართიდან`);
      onDone({ kind });
    }
  };

  return (
    <div className={'modal-overlay' + (shown ? ' show' : '')} onClick={e => { if (e.target.classList.contains('modal-overlay')) onClose(); }}>
      <div className="modal" role="dialog" aria-modal="true" aria-label={meta.title}>
        <div className="modal-h">
          <div className="ti">
            <span className={'ta-dlg-ic' + (meta.danger ? ' danger' : '')}><Icon n={meta.icon} size={16}/></span>
            <div><h2>{meta.title}</h2><span className="sub">{t.uid} · {t.title}</span></div>
          </div>
          <button className="x" onClick={onClose} aria-label="დახურვა"><Icon n="x" size={17}/></button>
        </div>
        <div className="modal-b nt-body">
          {kind === 'dup' && (<>
            <DSec icon="list" title="ახალი ჩანაწერი">
            <div className="field-group">
              <label htmlFor="ta-dup-t">ასლის დასახელება</label>
              <input id="ta-dup-t" autoFocus value={title} onChange={e => setTitle(e.target.value)}/>
            </div>
            </DSec>
            <DSec icon="info" title="რა გადმოდის">
            <div className="ta-sum">
              <div className="r"><span>სტატუსი</span><b>პროექტი</b></div>
              <div className="r"><span>ქვე-ამოცანა</span><b>{kids.length ? `${kids.length} — კოპირდება სტრუქტურასთან ერთად` : 'არ არის'}</b></div>
              <div className="r"><span>გეგმის ველები</span><b>ვადები, ბიუჯეტი, KPI-ის სამიზნე, გუნდი, თეგები</b></div>
            </div>
            <div className="note-box"><Icon n="info" size={14}/><span>ფაქტობრივი მონაცემები არ გადმოდის: პროგრესი, ათვისებული თანხა, ფაილები, კომენტარები და აქტივობის ჟურნალი იწყება ნულიდან.</span></div>
            </DSec>
          </>)}

          {kind === 'arch' && (<>
            <DSec icon="info" title="შეჯამება">
            <div className="ta-sum">
              <div className="r"><span>კვანძი</span><b className="mono">{rights.root.uid}</b></div>
              <div className="r"><span>გადადის ერთად</span><b>{rights.bundle} ჩანაწერი — სტრუქტურა და კავშირები ნარჩუნდება</b></div>
              <div className="r"><span>რეჟიმი</span><b>მხოლოდ წასაკითხად — რედაქტირება იბლოკება</b></div>
            </div>
            {t.parent && <div className="note-box"><Icon n="info" size={14}/><span>ქვე-ამოცანა დამოუკიდებლად არ არქივდება — არქივის ერთეული არის პროექტი მთელი კვანძით.</span></div>}
            </DSec>
            <DSec icon="msg" title="საფუძველი">
            <div className="field-group">
              <label htmlFor="ta-arch-r">დაარქივების საფუძველი — აუცილებელი</label>
              <textarea id="ta-arch-r" rows={3} autoFocus value={reason} onChange={e => setReason(e.target.value)}
                placeholder="მაგ. სამუშაო დასრულდა ვადამდე; შემდგომი აქტივობა არ იგეგმება — ჩაიწერება აქტივობის ჟურნალში"/>
            </div>
            </DSec>
          </>)}

          {kind === 'unarch' && (
            <DSec icon="info" title="შეჯამება">
            <div className="ta-sum">
              <div className="r"><span>კვანძი</span><b className="mono">{rights.root.uid}</b></div>
              <div className="r"><span>ბრუნდება</span><b>{rights.bundle} ჩანაწერი — სამუშაო ხედებში</b></div>
              <div className="r"><span>დაარქივდა</span><b>{rights.st.manual ? `${arFmt(rights.st.manual.at)} · ${(userById(rights.st.manual.by) || {}).name || '—'}` : '—'}</b></div>
            </div>
            </DSec>
          )}

          {kind === 'del' && (<>
            {pend ? (
              <div className="ta-warn sh-warn">
                <span className="ic"><Icon n="users" size={15}/></span>
                <div><b>ეს ჩანაწერი სხვის ანგარიშშია — {accName}</b>
                  <span>ჩანაწერი არ წაიშლება: გამოჩნდება „წაშლის მოლოდინში“ და {accName} მიიღებს შეტყობინებას. დადასტურების შემდეგ გადავა წაშლილებში, უარყოფის შემდეგ დაბრუნდება.</span></div>
              </div>
            ) : (
            <div className="ta-warn">
              <span className="ic"><Icon n="ban" size={15}/></span>
              <div><b>ჩანაწერი ქრება ყველა სამუშაო ხედიდან</b>
                <span>სია, Kanban, Gantt, კალენდარი, დეშბორდი და ძებნა მას აღარ აჩვენებს.</span></div>
            </div>)}
            <DSec icon="info" title="შეჯამება">
            <div className="ta-sum">
              <div className="r"><span>ტიპი</span><b>Soft delete — ჩანაწერი რჩება ბაზაში (is_deleted)</b></div>
              <div className="r"><span>თან წაიშლება</span><b>{kids.length ? `${kids.length} ქვე-ამოცანა` : 'ქვე-ამოცანა არ არის'}</b></div>
              <div className="r"><span>აღდგენა</span><b>არქივი → ჩანართი „წაშლილი“</b></div>
            </div>
            </DSec>
            <DSec icon="msg" title="საფუძველი">
            <div className="field-group">
              <label htmlFor="ta-del-r">წაშლის საფუძველი{t.status === 'draft' ? ' — სურვილისამებრ' : ' — აუცილებელი'}</label>
              <textarea id="ta-del-r" rows={3} autoFocus value={reason} onChange={e => setReason(e.target.value)}
                placeholder="მაგ. დუბლიკატი ჩანაწერი; აქტივობა გაუქმდა — ჩაიწერება აქტივობის ჟურნალში"/>
            </div>
            </DSec>
          </>)}
        </div>
        <div className="modal-f">
          <button className="tb-btn outline" onClick={onClose}>გაუქმება</button>
          <button className={'tb-btn ' + (meta.danger ? 'danger' : 'primary')} style={{ marginLeft:'auto' }} disabled={!ready} onClick={run}>{pend ? 'წაშლის მოთხოვნის გაგზავნა' : meta.cta}</button>
        </div>
      </div>
    </div>
  );
};

// --- მენიუ -------------------------------------------------------------------
const TaskActions = ({ t, role = 'Administrator', onNav, onToast, onChange, variant = 'row' }) => {
  const [open, setOpen] = useStateAc(false);
  const [pos, setPos] = useStateAc(null);
  const [dlg, setDlg] = useStateAc(null);
  const btn = useRefAc(null);
  const r = taskRights(role, t);

  const toggle = (e) => {
    e.stopPropagation();
    if (open) { setOpen(false); return; }
    const b = btn.current.getBoundingClientRect();
    setPos({ top: Math.min(b.bottom + 6, window.innerHeight - 220), right: Math.max(10, window.innerWidth - b.right) });
    setOpen(true);
  };
  const pick = (kind) => { setOpen(false); setDlg(kind); };
  const done = (res) => {
    setDlg(null);
    onChange && onChange();
    if (res.kind === 'dup' && onNav) onNav({ view: 'task', taskId: res.task.uid });
    if (res.kind === 'del' && variant === 'bar' && onNav) onNav({ view: 'tasks' });
  };

  const item = (key, icon, label, right, danger) => (
    <button className={'nav-item' + (danger ? ' danger' : '')} role="menuitem" disabled={!right.ok}
      title={right.ok ? undefined : right.why} onClick={(e) => { e.stopPropagation(); pick(key); }}>
      <span className="ico"><Icon n={icon} size={14}/></span><span>{label}</span>
    </button>
  );

  const menu = open && pos && ReactDOM.createPortal(
    <>
      <div className="scrim-inv" onClick={(e) => { e.stopPropagation(); setOpen(false); }}/>
      <div className="drop ta-menu" role="menu" aria-label={'მოქმედებები — ' + t.uid}
        style={{ position: 'fixed', top: pos.top, right: pos.right, left: 'auto' }} onClick={e => e.stopPropagation()}>
        {variant === 'row' && (
          <button className="nav-item" role="menuitem" onClick={(e) => { e.stopPropagation(); setOpen(false); onNav && onNav({ view: 'task', taskId: t.uid }); }}>
            <span className="ico"><Icon n="arrow" size={14}/></span><span>ბარათის გახსნა</span>
          </button>
        )}
        {item('dup', 'copy', 'დუბლირება', r.dup)}
        {r.archived && r.st.manual
          ? item('unarch', 'revert', 'არქივიდან დაბრუნება', r.arch)
          : item('arch', 'box', 'არქივში გადატანა', r.arch)}
        <div className="ta-sep"/>
        {item('del', 'trash', 'წაშლა', r.del, true)}
        {(!r.del.ok || !r.arch.ok) && <p className="ta-why">{!r.del.ok ? r.del.why : r.arch.why}</p>}
      </div>
    </>, document.body);

  return (
    <span className={'ta-wrap' + (variant === 'bar' ? ' in-bar' : '')} onClick={e => e.stopPropagation()}>
      <button ref={btn} className={variant === 'bar' ? 'tb-btn outline ed-btn ta-btn' : 'ta-dots'} onClick={toggle}
        aria-haspopup="menu" aria-expanded={open} aria-label={'მოქმედებები — ' + t.uid} title="დუბლირება · არქივი · წაშლა">
        <Icon n="dots" size={variant === 'bar' ? 16 : 15}/>
      </button>
      {menu}
      {dlg && <TaskActionDialog kind={dlg} t={t} rights={r} onClose={() => setDlg(null)} onDone={done} onToast={onToast || (() => {})}/>}
    </span>
  );
};

Object.assign(window, {
  TaskActions, TaskActionDialog, taskRights,
  duplicateTask, archiveNode, unarchiveNode, softDeleteTask, undeleteTask,
});
