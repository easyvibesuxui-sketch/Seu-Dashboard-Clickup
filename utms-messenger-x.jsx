// UTMS — Messenger extras: in-chat search, Bond chat history, media/files/links, ⋯ menus, message actions
Object.assign(MI_PATHS, {
  reply: <><path d="M20 18v-2a4 4 0 0 0-4-4H4"/><path d="m9 17-5-5 5-5"/></>,
  image: <><rect width="18" height="18" x="3" y="3" rx="2" ry="2"/><circle cx="9" cy="9" r="2"/><path d="m21 15-3.086-3.086a2 2 0 0 0-2.828 0L6 21"/></>,
  file: <><path d="M6 22a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h8a2.4 2.4 0 0 1 1.704.706l3.588 3.588A2.4 2.4 0 0 1 20 8v12a2 2 0 0 1-2 2z"/><path d="M14 2v5a1 1 0 0 0 1 1h5"/></>,
  clip: <><path d="m16 6-8.414 8.586a2 2 0 0 0 2.829 2.829l8.414-8.586a4 4 0 1 0-5.657-5.657l-8.379 8.551a6 6 0 1 0 8.485 8.485l8.379-8.551"/></>,
  archive: <><rect width="20" height="5" x="2" y="3" rx="1"/><path d="M4 8v11a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8"/><path d="M10 12h4"/></>,
  mute: <><path d="M11 4.702a.7.7 0 0 0-1.203-.498L6.413 7.587A1.4 1.4 0 0 1 5.416 8H3a1 1 0 0 0-1 1v6a1 1 0 0 0 1 1h2.416a1.4 1.4 0 0 1 .997.413l3.383 3.384A.7.7 0 0 0 11 19.298z"/><path d="m16.5 14.5 5-5"/><path d="m16.5 9.5 5 5"/></>,
  smile: <><path d="M15 10V9"/><path d="M16.472 15a6 6 0 0 1-8.943 0"/><path d="M9 10V9"/><circle cx="12" cy="12" r="10"/></>,
  history: <><path d="M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8"/><path d="M3 3v5h5"/><path d="M12 7v5l4 2"/></>,
  compose: <><path d="M12 3H5a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"/><path d="M18.375 2.625a1 1 0 0 1 3 3l-9.013 9.014a2 2 0 0 1-.853.505l-2.873.84a.5.5 0 0 1-.62-.62l.84-2.873a2 2 0 0 1 .506-.852z"/></>,
  dotu: <><circle cx="12" cy="12" r="4.5"/></>,
});

const MX_RX = ['👍', '❤️', '😂', '😮', '✅', '🙏'];
const MX_URL = /(https?:\/\/[^\s]+)/g;
const MX_NOX = { hl: '', cur: null, flash: null, act() {}, jump() {}, img() {}, note() {} };
const mxFind = (tid, mid) => ((MS.threads[tid] || {}).msgs || []).find(m => m.id === mid);
const mxSet = (tid, mid, patch) => { const m = mxFind(tid, mid); if (m) { Object.assign(m, patch); msEmit(); } };
const mxTh = (tid, patch) => { Object.assign(MS.threads[tid], patch); msEmit(); };
function mxReact(tid, mid, e) {
  const m = mxFind(tid, mid); if (!m) return;
  m.rx = Object.assign({}, m.rx); const a = m.rx[e] || [];
  m.rx[e] = a.includes(MS_ME) ? a.filter(x => x !== MS_ME) : [...a, MS_ME];
  if (!m.rx[e].length) delete m.rx[e];
  msEmit();
}
const mxPlain = (m) => m.deleted ? '' : [m.text, m.voice && m.voice.transcript, m.file && m.file.name, m.img && (m.img.name + ' ' + (m.img.label || ''))].filter(Boolean).join(' ').replace(/\*\*/g, '');
const mxLinks = (m) => m.deleted ? [] : (String(m.text || '').match(MX_URL) || []);
function mxSnip(m, full) {
  if (!m) return '';
  if (m.deleted) return 'შეტყობინება წაიშალა';
  const t = String(m.text || '').replace(/\*\*/g, '');
  const s = t || (m.img ? 'ფოტო · ' + m.img.name : m.file ? 'ფაილი · ' + m.file.name : m.voice ? 'ხმოვანი · ' + msDur(m.voice.dur) : m.task ? 'თიქეთი ' + m.task : '');
  return full || s.length <= 90 ? s : s.slice(0, 88) + '…';
}
function mxCtx(m, ql) {
  const t = mxPlain(m).trim(), i = t.toLowerCase().indexOf(ql);
  if (i < 0) return mxSnip(m);
  const st = Math.max(0, i - 22);
  return (st ? '…' : '') + t.slice(st, i + ql.length + 48) + (i + ql.length + 48 < t.length ? '…' : '');
}
const mxCounts = (th) => {
  const ms = th.msgs.filter(m => !m.deleted);
  return { media: ms.filter(m => m.img).length, files: ms.filter(m => m.file).length, links: ms.reduce((a, m) => a + mxLinks(m).length, 0), voice: ms.filter(m => m.voice || (m.call && m.call.recorded)).length };
};
function mxExport(tid) {
  const th = MS.threads[tid];
  const lines = th.msgs.map(m => '[' + m.at + '] ' + (m.sys ? '—' : aiWho(m.from)) + ': ' + (m.deleted ? '(წაშლილი)' : m.call ? 'ზარი ' + msDur(m.call.dur) : m.voice ? 'ხმოვანი: ' + (m.voice.transcript || '') : m.img ? 'ფოტო: ' + m.img.name : m.file ? 'ფაილი: ' + m.file.name : String(m.text || '').replace(/\*\*/g, '')));
  const a = document.createElement('a');
  a.href = URL.createObjectURL(new Blob([thName(th) + '\n\n' + lines.join('\n')], { type: 'text/plain;charset=utf-8' }));
  a.download = thName(th) + '.txt'; document.body.appendChild(a); a.click(); a.remove();
}
const mxSheet = (tid, k, tab) => window.dispatchEvent(new CustomEvent('ms:sheet', { detail: { tid, k, tab } }));

// ---------- Bond sessions (new chat + history)
const mxJbTitle = (msgs) => { const u = msgs.find(m => m.from === MS_ME && m.text); return u ? String(u.text).replace(/\*\*/g, '').slice(0, 52) : 'საუბარი ბონდთან'; };
function mxJbStash() {
  const th = MS.threads.jb;
  if (th.msgs.some(m => m.from === MS_ME)) MS.jbHist.unshift({ id: 'h' + (++MS.seq), title: mxJbTitle(th.msgs), at: 'დღეს ' + msNow(), msgs: th.msgs, pinMsg: th.pinMsg });
}
function mxJbNew() {
  mxJbStash();
  const th = MS.threads.jb;
  th.msgs = [{ id: 'm' + (++MS.seq), from: 'jb', at: msNow(), text: 'ახალი საუბარი. რით დაგეხმარო? ვოისი, ჩატი ან ზარი → თიქეთი; ან მკითხე სტატისტიკა და სტატუსები.', chips: ['ჩემი გუნდის სტატისტიკა', 'მოუსმინე გიორგის ვოისს და შეადგინე თასქი', 'ნინოსთან რაც ვილაპარაკეთ, შეადგინე თასქი'] }];
  th.pinMsg = null; msEmit();
}
function mxJbOpen(hid) {
  const i = MS.jbHist.findIndex(h => h.id === hid); if (i < 0) return;
  const h = MS.jbHist.splice(i, 1)[0];
  mxJbStash();
  Object.assign(MS.threads.jb, { msgs: h.msgs, pinMsg: h.pinMsg || null }); msEmit();
}
const mxJbDel = (hid) => { MS.jbHist = MS.jbHist.filter(h => h.id !== hid); msEmit(); };

(function mxSeed() {
  let n = 0; const X = (o) => Object.assign({ id: 'xs' + (++n) }, o);
  const ins = (tid, at, arr) => { const th = MS.threads[tid]; if (th) th.msgs.splice(at, 0, ...arr.map(X)); };
  ins('u2', 1, [
    { from: 'u2', at: '10:12', img: { name: 'სუფრა-მენიუ.jpg', label: 'მენიუს ფოტო' } },
    { from: 'u2', at: '10:13', file: { name: 'ქეითერინგი-3-შემოთავაზება.pdf', size: '1.4 MB' } },
    { from: 'u2', at: '10:13', text: 'ფასების ცხრილი აქაა: https://supra.ge/catering/corporate' },
  ]);
  ins('u3', 1, [
    { from: 'u3', at: '09:41', file: { name: 'გამოკითხვა-412-პასუხი.xlsx', size: '312 KB' } },
    { from: 'u3', at: '09:41', img: { name: 'შედეგები-დიაგრამა.png', label: 'შედეგების დიაგრამა' } },
  ]);
  ins('u5', 0, [
    { from: 'u5', at: 'პარ', file: { name: 'ხელშეკრულებები-შაბლონები-v3.zip', size: '2.8 MB' } },
    { from: 'u5', at: 'პარ', text: 'საერთო ფოლდერი: https://drive.utms.edu.ge/legal/contracts' },
  ]);
  ins('u6', 1, [{ from: 'u6', at: 'ორშ', text: 'რეცენზიები: https://research.utms.edu.ge/nsf/2025/reviews' }]);
  ins('gconf', 2, [
    { from: 'u4', at: '08:58', img: { name: 'დარბაზის-გეგმა.png', label: 'დარბაზის გეგმა' } },
    { from: 'u4', at: '08:58', img: { name: 'სცენის-განლაგება.jpg', label: 'სცენის განლაგება' } },
    { from: 'u2', at: '09:02', text: 'რეგისტრაციის ფორმა: https://forms.utms.edu.ge/ai-conf-2025', rx: { '👍': ['u4', 'u5'] } },
  ]);
  ins('gconf', 6, [{ from: 'u5', at: '09:11', file: { name: 'ქეითერინგის-ხელშეკრულება-შაბლონი.docx', size: '86 KB' } }]);
  MS.threads.gconf.msgs.push(MS.threads.gconf.msgs.splice(MS.threads.gconf.msgs.findIndex(m => m.id === 'gc2'), 1)[0]);
  MS.threads.gconf.pinMsg = 'xs9';
  const H = (id, title, at, pairs) => ({ id, title, at, msgs: pairs.map(([f, t], i) => ({ id: id + 'm' + i, from: f, at: at.split(' ').pop(), text: t })) });
  MS.jbHist = [
    H('h1', 'ჩემი გუნდის სტატისტიკა', 'გუშინ 17:40', [[MS_ME, 'ჩემი გუნდის სტატისტიკა'], ['jb', 'გუნდზე **24** აქტიური თასქია: 9 მიმდინარე, 6 შემოწმებაზე, **3 ვადაგადაცილებული**. ყველაზე დატვირთულია გიორგი — 7 თასქი.'], [MS_ME, 'ვადაგადაცილებულებზე შეხსენება გაუგზავნე'], ['jb', 'გავუგზავნე შეხსენება 3 პასუხისმგებელს. ხვალ 10:00-ზე გადავამოწმებ სტატუსებს.']]),
    H('h2', 'ლევანის ზარი → თიქეთი', 'გუშინ 12:05', [[MS_ME, 'ლევანთან ზარიდან შეადგინე თასქი'], ['jb', 'ზარის ჩანაწერიდან შევადგინე თიქეთი **FAC-2025-0203** — ბიუჯეტის გადახედვა, ვადა 7 დღე, მფლობელი ლევანი.'], [MS_ME, 'პრიორიტეტი მაღალი'], ['jb', 'პრიორიტეტი შევცვალე: **მაღალი**.']]),
    H('h3', 'ვადების გადაწევა — ფაკულტეტები', 'ორშ 15:20', [[MS_ME, 'CS ფაკულტეტის სილაბუსების თასქებს ვადა გადაწიე 3 დღით'], ['jb', 'გადავწიე 4 თასქის ვადა 3 დღით. მფლობელებს შეტყობინება მიუვიდათ.']]),
    H('h4', 'NSF განაცხადის შეხსენებები', '09.10 11:02', [[MS_ME, 'NSF-ის განაცხადზე დამიყენე შეხსენებები'], ['jb', 'დავაყენე 3 შეხსენება: რეცენზიები (14.10), ბიუჯეტი (18.10), საბოლოო ვერსია (22.10).']]),
  ];
})();

// ---------- generic popover menu (two-step confirm for destructive items)
function MxMenu({ items, onClose, cls }) {
  const [cf, setCf] = React.useState(null);
  const ref = React.useRef(null);
  React.useEffect(() => {
    const h = (e) => { if (ref.current && !ref.current.contains(e.target) && !e.target.closest('.mx-mtrig')) onClose(); };
    const k = (e) => { if (e.key === 'Escape') onClose(); };
    document.addEventListener('pointerdown', h); document.addEventListener('keydown', k);
    return () => { document.removeEventListener('pointerdown', h); document.removeEventListener('keydown', k); };
  }, []);
  const list = items.filter(Boolean).filter((it, i, a) => it !== '-' || (i > 0 && a[i - 1] !== '-' && i < a.length - 1));
  return (
    <div ref={ref} className={'mx-menu' + (cls ? ' ' + cls : '')} role="menu">
      {list.map((it, i) => it === '-' ? <hr key={'s' + i}/> : (
        <button key={it.k} role="menuitem" className={(it.danger ? 'dg' : '') + (cf === it.k ? ' cf' : '')} onClick={() => { if (it.confirm && cf !== it.k) { setCf(it.k); return; } it.run(); onClose(); }}>
          <MI n={it.i} size={16}/><span>{cf === it.k ? it.confirm : it.l}</span>{it.hint != null ? <em className="mono">{it.hint}</em> : null}
        </button>
      ))}
    </div>
  );
}

// ---------- message pieces
const MxPh = ({ img }) => img.url ? <img src={img.url} alt={img.name}/> : <span className="mx-ph"><span className="mono">{img.label || img.name}</span></span>;
function MxFile({ f, hl, onNote }) {
  const ext = (f.name.split('.').pop() || '').toUpperCase().slice(0, 4);
  return (
    <div className="mx-file">
      <span className={'ext e-' + ext.toLowerCase()}>{ext}</span>
      <span className="tx"><b>{msHl(f.name, hl, 'f')}</b><span className="mono">{f.size}</span></span>
      {f.url ? <a className="ms-ib" href={f.url} download={f.name} aria-label="ჩამოტვირთვა"><Icon n="download" size={16}/></a>
        : <button className="ms-ib" onClick={() => onNote('ჩამოტვირთვა დაიწყო · ' + f.name)} aria-label="ჩამოტვირთვა"><Icon n="download" size={16}/></button>}
    </div>
  );
}
function MxBody({ m, mine, agent, x }) {
  if (m.deleted) return <div className="ms-b del">შეტყობინება წაიშალა</div>;
  const q = m.reply;
  return <>
    {m.img ? <button className="mx-img" onClick={() => x.img(m)} aria-label={'ფოტო · ' + m.img.name}><MxPh img={m.img}/></button> : null}
    {m.file ? <MxFile f={m.file} hl={x.hl} onNote={x.note}/> : null}
    {m.text || q ? (
      <div className={'ms-b' + (mine ? ' me' : '') + (agent ? ' agent' : '')} title={m.at}>
        {q ? <button className="mx-q" onClick={() => x.jump(q.id)}><b>{aiWho(q.from)}</b><span>{q.text}</span></button> : null}
        {m.text ? msMd(m.text, x.hl) : null}
        {m.edited ? <span className="mx-ed">რედაქტირებული</span> : null}
      </div>
    ) : null}
  </>;
}
function MxMsg({ m, th, mine, x, children }) {
  const [rx, setRx] = React.useState(false);
  const canTask = !mine && m.from !== 'jb' && th.kind !== 'agent' && (m.text || m.file || m.voice);
  const rxs = m.rx ? Object.entries(m.rx) : [];
  return (
    <div className={'mx-bw' + (mine ? ' me' : '') + (x.flash === m.id ? ' flash' : '') + (x.cur === m.id ? ' cur' : '')} onMouseLeave={() => setRx(false)}>
      {children}
      {!m.deleted ? (
        <div className={'mx-acts' + (rx ? ' rx' : '')} role="toolbar" aria-label="შეტყობინების მოქმედებები">
          {rx ? MX_RX.map(e => <button key={e} className="em" onClick={() => { mxReact(th.id, m.id, e); setRx(false); }}>{e}</button>) : <>
            <button onClick={() => setRx(true)} title="რეაქცია" aria-label="რეაქცია"><MI n="smile" size={15}/></button>
            <button onClick={() => x.act('reply', m)} title="პასუხი" aria-label="პასუხი"><MI n="reply" size={15}/></button>
            <button onClick={() => x.act('copy', m)} title="კოპირება" aria-label="კოპირება"><Icon n="copy" size={14}/></button>
            <button className={th.pinMsg === m.id ? 'on' : ''} onClick={() => x.act('pin', m)} title={th.pinMsg === m.id ? 'მიმაგრების მოხსნა' : 'მიმაგრება'} aria-label="მიმაგრება"><MI n="pin" size={15}/></button>
            {canTask ? <button className="ai" onClick={() => x.act('task', m)} title="ბონდი: თასქად აქციე" aria-label="თასქად აქცევა"><Icon n="sparkle" size={14}/></button> : null}
            {mine && m.text && !m.voice ? <button onClick={() => x.act('edit', m)} title="რედაქტირება" aria-label="რედაქტირება"><Icon n="pencil" size={14}/></button> : null}
            {mine ? <button className="dg" onClick={() => x.act('del', m)} title="წაშლა" aria-label="წაშლა"><Icon n="trash" size={14}/></button> : null}
          </>}
        </div>
      ) : null}
      {rxs.length ? <div className="mx-rxs">{rxs.map(([e, a]) => <button key={e} className={a.includes(MS_ME) ? 'on' : ''} onClick={() => mxReact(th.id, m.id, e)} title={a.map(aiWho).join(', ')}>{e}<b>{a.length}</b></button>)}</div> : null}
    </div>
  );
}

// ---------- sheets
const mxHost = (u) => u.replace(/^https?:\/\/(www\.)?/, '');
function MxMedia({ tid, tab0, onClose, onJump, onImg }) {
  useMS();
  const th = MS.threads[tid];
  const [tab, setTab] = React.useState(tab0 || 'media');
  const ms = th.msgs.filter(m => !m.deleted);
  const imgs = ms.filter(m => m.img), files = ms.filter(m => m.file), links = ms.flatMap(m => mxLinks(m).map(u => ({ m, u }))), voices = ms.filter(m => m.voice || (m.call && m.call.recorded));
  const tabs = [['media', 'მედია', imgs.length], ['files', 'ფაილები', files.length], ['links', 'ლინკები', links.length], ['voice', 'ხმოვანი', voices.length]];
  const Empty = ({ t }) => <p className="mx-emp">{t}</p>;
  const meta = (m) => aiWho(m.from) + ' · ' + m.at;
  return (
    <div className="mx-sheet" role="dialog" aria-label="მედია, ფაილები და ლინკები">
      <header className="mx-sh"><button className="ms-ib" onClick={onClose} aria-label="უკან"><MI n="back" size={18}/></button><b>მედია, ფაილები, ლინკები</b><span className="sub">{thName(th)}</span></header>
      <div className="mx-tabs" role="tablist">{tabs.map(([k, l, c]) => <button key={k} role="tab" aria-selected={tab === k} className={tab === k ? 'on' : ''} onClick={() => setTab(k)}>{l}<span className="mono">{c}</span></button>)}</div>
      <div className="mx-sb">
        {tab === 'media' ? (imgs.length ? <div className="mx-grid">{imgs.map(m => <button key={m.id} className="mx-th" onClick={() => onImg(m)} title={m.img.name}><MxPh img={m.img}/></button>)}</div> : <Empty t="ფოტოები ჯერ არ გაზიარებულა"/>) : null}
        {tab === 'files' ? (files.length ? files.map(m => (
          <button key={m.id} className="mx-li" onClick={() => onJump(m.id)}>
            <span className={'ext e-' + m.file.name.split('.').pop().toLowerCase()}>{m.file.name.split('.').pop().toUpperCase().slice(0, 4)}</span>
            <span className="tx"><b>{m.file.name}</b><span>{m.file.size} · {meta(m)}</span></span>
          </button>)) : <Empty t="ფაილები ჯერ არ გაზიარებულა"/>) : null}
        {tab === 'links' ? (links.length ? links.map(({ m, u }, i) => (
          <div key={m.id + i} className="mx-li">
            <span className="ic"><Icon n="link" size={16}/></span>
            <a className="tx" href={u} target="_blank" rel="noopener noreferrer"><b>{mxHost(u).split('/')[0]}</b><span>{mxHost(u)}</span></a>
            <button className="ms-ib" onClick={() => onJump(m.id)} title="ჩატში ნახვა" aria-label="ჩატში ნახვა"><Icon n="msg" size={15}/></button>
          </div>)) : <Empty t="ლინკები ჯერ არ გაზიარებულა"/>) : null}
        {tab === 'voice' ? (voices.length ? voices.map(m => (
          <button key={m.id} className="mx-li" onClick={() => onJump(m.id)}>
            <span className="ic"><MI n={m.call ? 'phone' : 'mic'} size={16}/></span>
            <span className="tx"><b>{m.call ? 'ზარის ჩანაწერი · ' + msDur(m.call.dur) : 'ხმოვანი · ' + msDur(m.voice.dur)}</b><span>{m.voice ? (m.voice.transcript || '').slice(0, 70) + '…' : meta(m)}</span></span>
          </button>)) : <Empty t="ხმოვანი შეტყობინებები არ არის"/>) : null}
      </div>
    </div>
  );
}
function MxHistory({ onClose, onNew }) {
  useMS();
  const [q, setQ] = React.useState('');
  const ql = q.trim().toLowerCase();
  const cur = MS.threads.jb;
  const list = MS.jbHist.filter(h => !ql || (h.title + ' ' + h.msgs.map(mxPlain).join(' ')).toLowerCase().includes(ql));
  const last = (h) => { const m = [...h.msgs].reverse().find(x => x.from === 'jb' && x.text); return m ? mxSnip(m) : ''; };
  return (
    <div className="mx-sheet" role="dialog" aria-label="ჩატების ისტორია">
      <header className="mx-sh"><button className="ms-ib" onClick={onClose} aria-label="უკან"><MI n="back" size={18}/></button><b>ჩატების ისტორია</b><button className="tb-btn primary sm mx-new" onClick={onNew}><MI n="compose" size={14}/>ახალი ჩატი</button></header>
      <label className="ms-search"><Icon n="search" size={15}/><input value={q} onChange={e => setQ(e.target.value)} placeholder="ძებნა ისტორიაში" aria-label="ძებნა ისტორიაში"/></label>
      <div className="mx-sb">
        <span className="ms-lh">მიმდინარე</span>
        <div className="mx-li cur"><JBAvatar size={34}/><span className="tx"><b>{mxJbTitle(cur.msgs)}</b><span>{cur.msgs.length} შეტყობინება · ახლა</span></span></div>
        <span className="ms-lh">წინა საუბრები</span>
        {list.length ? list.map(h => (
          <div key={h.id} className="mx-li hi">
            <button className="tx" onClick={() => { mxJbOpen(h.id); onClose(); }}><b>{msHl(h.title, ql, h.id)}</b><span>{h.at} · {h.msgs.length} შეტყობინება</span><em>{last(h)}</em></button>
            <button className="ms-ib dg" onClick={() => mxJbDel(h.id)} title="წაშლა" aria-label="საუბრის წაშლა"><Icon n="trash" size={15}/></button>
          </div>
        )) : <p className="mx-emp">{ql ? 'ვერ მოიძებნა' : 'ისტორია ცარიელია'}</p>}
      </div>
    </div>
  );
}
// the agent's settings as a sheet: the info panel is hidden on narrow screens and in the floating panel
function MxAgentSet({ onClose }) {
  return (
    <div className="mx-sheet" role="dialog" aria-label="აგენტის პარამეტრები">
      <header className="mx-sh"><button className="ms-ib" onClick={onClose} aria-label="უკან"><MI n="back" size={18}/></button><b>აგენტის პარამეტრები</b></header>
      <div className="mx-sb mx-aset"><VcAgentModel id="mx-aset-model"/></div>
    </div>
  );
}
function MxLightbox({ m, onClose, onJump }) {
  React.useEffect(() => { const k = (e) => { if (e.key === 'Escape') onClose(); }; document.addEventListener('keydown', k); return () => document.removeEventListener('keydown', k); }, []);
  return (
    <div className="mx-lb" role="dialog" aria-label={m.img.name} onClick={e => { if (e.target === e.currentTarget) onClose(); }}>
      <button className="ms-ib x" onClick={onClose} aria-label="დახურვა"><Icon n="x" size={18}/></button>
      <div className="fr"><MxPh img={m.img}/></div>
      <div className="ft">
        <span className="tx"><b>{m.img.name}</b><span>{aiWho(m.from)} · {m.at}</span></span>
        <button className="tb-btn outline sm" onClick={() => { onClose(); onJump(m.id); }}><Icon n="msg" size={13}/>ჩატში ნახვა</button>
        {m.img.url ? <a className="tb-btn outline sm" href={m.img.url} download={m.img.name}><Icon n="download" size={13}/>ჩამოტვირთვა</a> : null}
      </div>
    </div>
  );
}
