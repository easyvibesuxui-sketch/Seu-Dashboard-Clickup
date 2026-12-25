// UTMS — Messenger UI: floating panel + expanded page (AI ასისტენტი)
const { useState: useStM, useEffect: useEfM, useRef: useRfM } = React;

const MI_PATHS = {
  mic: <><path d="M12 19v3"/><path d="M19 10v2a7 7 0 0 1-14 0v-2"/><rect x="9" y="2" width="6" height="13" rx="3"/></>,
  phone: <><path d="M13.832 16.568a1 1 0 0 0 1.213-.303l.355-.465A2 2 0 0 1 17 15h3a2 2 0 0 1 2 2v3a2 2 0 0 1-2 2A18 18 0 0 1 2 4a2 2 0 0 1 2-2h3a2 2 0 0 1 2 2v3a2 2 0 0 1-.8 1.6l-.468.351a1 1 0 0 0-.292 1.233 14 14 0 0 0 6.392 6.384"/></>,
  pause: <><rect x="14" y="3" width="5" height="18" rx="1"/><rect x="5" y="3" width="5" height="18" rx="1"/></>,
  play: <><path d="M5 5a2 2 0 0 1 3.008-1.728l11.997 6.998a2 2 0 0 1 .003 3.458l-12 7A2 2 0 0 1 5 19z"/></>,
  expand: <><path d="M15 3h6v6"/><path d="m21 3-7 7"/><path d="m3 21 7-7"/><path d="M9 21H3v-6"/></>,
  back: <><path d="m15 18-6-6 6-6"/></>,
  pin: <><path d="M12 17v5"/><path d="M9 10.76a2 2 0 0 1-1.11 1.79l-1.78.9A2 2 0 0 0 5 15.24V16a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1v-.76a2 2 0 0 0-1.11-1.79l-1.78-.9A2 2 0 0 1 15 10.76V7a1 1 0 0 1 1-1 2 2 0 0 0 0-4H8a2 2 0 0 0 0 4 1 1 0 0 1 1 1z"/></>,
  stop: <><rect width="18" height="18" x="3" y="3" rx="2"/></>,
  micoff: <><path d="M12 19v3"/><path d="M15 9.34V5a3 3 0 0 0-5.68-1.33"/><path d="M16.95 16.95A7 7 0 0 1 5 12v-2"/><path d="M18.89 13.23A7 7 0 0 0 19 12v-2"/><path d="m2 2 20 20"/><path d="M9 9v3a3 3 0 0 0 5.12 2.12"/></>,
};
const MI = ({ n, size = 16 }) => MI_PATHS[n]
  ? <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">{MI_PATHS[n]}</svg>
  : <Icon n={n} size={size}/>;

const msHl = (s, hl, k) => { s = String(s == null ? '' : s); if (!hl) return s; const re = new RegExp('(' + hl.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + ')', 'ig'); return s.split(re).map((p, i) => i % 2 ? <mark key={k + 'm' + i} className="ms-hl">{p}</mark> : p); };
const msLeaf = (q, hl, k) => String(q).split(/(https?:\/\/[^\s]+)/g).map((p, i) => i % 2 ? <a key={k + 'u' + i} className="ms-ln" href={p} target="_blank" rel="noopener noreferrer">{msHl(p.replace(/^https?:\/\/(www\.)?/, ''), hl, k + 'u' + i)}</a> : <React.Fragment key={k + 't' + i}>{msHl(p, hl, k + 't' + i)}</React.Fragment>);
const msMd = (s, hl) => String(s || '').split(/(\*\*[^*]+\*\*)/g).map((p, i) => p.startsWith('**') ? <b key={i}>{msHl(p.slice(2, -2), hl, 'b' + i)}</b> : <React.Fragment key={i}>{p.split(/(@\S+)/g).map((q, j) => q[0] === '@' ? <span key={j} className="ms-at">{msHl(q, hl, 'a' + i + j)}</span> : msLeaf(q, hl, i + '-' + j))}</React.Fragment>);
const msDur = (s) => Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0');

const MAv = ({ user, size = 28 }) => { const u = typeof user === 'string' ? userById(user) : user; if (!u) return null; return <span className="ms-pav" style={{ width: size, height: size, background: u.color, fontSize: Math.round(size * .38) }} title={u.name}>{u.initials}</span>; };
const JBAvatar = ({ size = 36 }) => (
  <span className="ms-jb" style={{ width: size, height: size }} aria-hidden="true"><Icon n="sparkle" size={Math.round(size * .48)}/></span>
);
const ThAvatar = ({ th, size = 40 }) => th.kind === 'agent' ? <JBAvatar size={size}/> : th.kind === 'group' ? (
  <span className="ms-gav" style={{ width: size, height: size }}><MAv user={th.members[0]} size={Math.round(size * .66)}/><MAv user={th.members[1]} size={Math.round(size * .66)}/></span>
) : (
  <span className="ms-av" style={{ width: size, height: size }}><MAv user={th.user} size={size}/>{th.online ? <i className="on"/> : null}</span>
);
const thName = (th) => th.kind === 'agent' ? MS_JB.name : th.kind === 'group' ? th.title : (userById(th.user) || {}).name;
function thPreview(th) {
  const m = th.msgs[th.msgs.length - 1]; if (!m) return '';
  if (m.sys) return m.text;
  const pre0 = m.from === MS_ME ? 'შენ: ' : m.from === 'jb' && th.kind !== 'agent' ? 'ბონდი: ' : th.kind === 'group' ? msFirst(m.from) + ': ' : '';
  const pre = pre0;
  if (m.deleted) return pre + 'შეტყობინება წაიშალა';
  if (m.img) return pre + 'ფოტო';
  if (m.file) return pre + 'ფაილი · ' + m.file.name;
  if (m.voice) return pre + 'ხმოვანი · ' + msDur(m.voice.dur);
  if (m.call) return 'ზარი · ' + msDur(m.call.dur) + (m.call.recorded ? ' · ჩაწერილი' : '');
  if (m.task && !m.text) return pre + 'თიქეთი ' + m.task;
  return pre + String(m.text || '').replace(/\*\*/g, '');
}

const AiLabel = () => <span className="ms-ailbl"><Icon n="sparkle" size={11}/>{MS_LABEL}</span>;

function TaskCard({ uid, onNav }) {
  const t = UTMS_TASKS.find(x => x.uid === uid);
  if (!t) return null;
  const sp = spaceById(t.space) || {};
  return (
    <div className="ms-task">
      <div className="hd"><AiLabel/><StatusPill status={t.status}/></div>
      <a className="ti" href={'#task/' + t.uid} onClick={e => { e.preventDefault(); onNav({ view: 'task', taskId: t.uid }); }}>{t.title}</a>
      <div className="mt">
        <span className="mono uid"><span className="sp" style={{ background: sp.color }}/>{t.uid}</span>
        <span><Icon n="clock" size={12}/>{msFmtD(t.end)}</span>
        <span className="ow"><MAv user={t.owner} size={18}/>{msFirst(t.owner)}</span>
        {t.priority === 'high' ? <span className="hi">მაღალი</span> : null}
      </div>
      <button className="op" onClick={() => onNav({ view: 'task', taskId: t.uid })}>თიქეთის გახსნა <Icon n="arrow" size={12}/></button>
    </div>
  );
}

const WAVE = [6, 10, 16, 9, 20, 14, 8, 18, 22, 12, 7, 15, 19, 11, 6, 13, 21, 16, 9, 12, 18, 8, 14, 10, 6, 11, 15, 7];
function VoiceBubble({ m, tid, mine, onNav }) {
  const [play, setPlay] = useStM(false);
  const [p, setP] = useStM(0);
  const [tr, setTr] = useStM(false);
  useEfM(() => {
    if (!play) return;
    const iv = setInterval(() => setP(x => { if (x >= 1) { setPlay(false); return 0; } return x + 1 / (m.voice.dur * 4); }), 250 / 8);
    return () => clearInterval(iv);
  }, [play]);
  const done = MS.created.find(c => c.voiceOf === m.id);
  const deny = msAiDeny(tid, 'voice');
  return (
    <div className="ms-voice-w">
      <div className={'ms-voice' + (mine ? ' me' : '')}>
        <button className="pl" onClick={() => setPlay(!play)} aria-label={play ? 'პაუზა' : 'მოსმენა'}><MI n={play ? 'pause' : 'play'} size={15}/></button>
        <span className="wv">{WAVE.map((h, i) => <i key={i} style={{ height: h, opacity: i / WAVE.length <= p ? 1 : .42 }}/>)}</span>
        <span className="du mono">{msDur(m.voice.dur)}</span>
      </div>
      <div className="ms-voice-ac">
        <button onClick={() => setTr(!tr)}>{tr ? 'ტრანსკრიპტის დამალვა' : 'ტრანსკრიპტი'}</button>
        {!mine && !done && deny ? <span className="ms-deny" title={deny}><Icon n="ban" size={12}/>AI თიქეთი — უფლება არ გაქვს</span>
          : !mine ? (done ? <span className="ok"><Icon n="check" size={12}/>{done.mode === 'ticket' ? 'თიქეთი შექმნილია' : 'დრაფტი შექმნილია'}</span>
          : <span className="ms-mk2" role="group" aria-label="ბონდი: ვოისიდან შექმნა">
              <span className="lb"><Icon n="sparkle" size={12}/>ბონდი:</span>
              <button className="ai d" title="დრაფტი — „დრაფტებში“, გათიქეთებამდე" onClick={() => { msVoiceToTask(tid, m, 'draft'); Object.assign(MS.created[0], { voiceOf: m.id, mode: 'draft' }); }}>დრაფტის შექმნა</button>
              <button className="ai t" title="თიქეთი — პირდაპირ ნაკადში, „შესრულების მოლოდინში“" onClick={() => { msVoiceToTask(tid, m, 'ticket'); Object.assign(MS.created[0], { voiceOf: m.id, mode: 'ticket' }); }}>თიქეთის შექმნა</button>
            </span>) : null}
      </div>
      {tr ? <p className="ms-tr">{m.voice.transcript || m.text}</p> : null}
    </div>
  );
}

function MsgRow({ m, th, prev, onNav, onChip, x }) {
  x = x || MX_NOX;
  if (m.call) return (
    <div className="ms-sys" data-mid={m.id}><MI n="phone" size={13}/>ზარი · {msDur(m.call.dur)}{m.call.recorded ? <span className="rec">● ჩაწერილი · ტრანსკრიპტი შენახულია</span> : null}<span className="at">{m.at}</span></div>
  );
  if (m.sys) return <div className="ms-sys" data-mid={m.id}><Icon n="users" size={13}/>{m.text}<span className="at">{m.at}</span></div>;
  const mine = m.from === MS_ME, jb = m.from === 'jb';
  const head = !prev || prev.from !== m.from || prev.call || prev.sys;
  if (jb) return (
    <div data-mid={m.id} className={'ms-row jb' + (head ? ' head' : '')}>
      <span className="ms-ga">{head ? <JBAvatar size={28}/> : null}</span>
      <div className="ms-col">
        {head ? <span className="ms-who">{MS_JB.name} <em>AI აგენტი</em><span className="at">{m.at}</span></span> : null}
        <MxMsg m={m} th={th} mine={false} x={x}><MxBody m={m} agent x={x}/></MxMsg>
        {!m.deleted && m.stats ? <div className="ms-stats">{[['სულ', m.stats.total], ['ვადაგადაც.', m.stats.over], [MS_LABEL, m.stats.aiN]].map(([l, v]) => <span key={l}><b>{v}</b>{l}</span>)}</div> : null}
        {!m.deleted && m.task ? <TaskCard uid={m.task} onNav={onNav}/> : null}
        {!m.deleted && m.chips ? <div className="ms-chips">{m.chips.map(c => <button key={c} onClick={() => onChip(c)}>{c}</button>)}</div> : null}
      </div>
    </div>
  );
  return (
    <div data-mid={m.id} className={'ms-row' + (mine ? ' me' : '') + (head ? ' head' : '')}>
      {!mine ? <span className="ms-ga">{head && th.kind !== 'agent' ? <MAv user={m.from} size={28}/> : null}</span> : null}
      <div className="ms-col">
        {head && !mine && th.kind === 'group' ? <span className="ms-who">{msFirst(m.from)}</span> : null}
        <MxMsg m={m} th={th} mine={mine} x={x}>{m.voice && !m.deleted ? <VoiceBubble m={m} tid={th.id} mine={mine} onNav={onNav}/> : <MxBody m={m} mine={mine} x={x}/>}</MxMsg>
      </div>
    </div>
  );
}

function CallOverlay({ th, onEnd, onNav }) {
  const [phase, setPhase] = useStM('ring');
  const [t, setT] = useStM(0);
  const [mute, setMute] = useStM(false);
  const [rec, setRec] = useStM(false);
  const [lines, setLines] = useStM([]);
  const [made, setMade] = useStM(null);
  const script = th.callScript || MS_GENERIC_SCRIPT(th.user);
  const box = useRfM(null);
  useEfM(() => { const a = setTimeout(() => setPhase('live'), 1400); return () => clearTimeout(a); }, []);
  useEfM(() => { if (phase !== 'live') return; const iv = setInterval(() => setT(x => x + 1), 1000); return () => clearInterval(iv); }, [phase]);
  useEfM(() => {
    if (!rec) return;
    const iv = setInterval(() => setLines(l => l.length < script.length ? [...l, script[l.length]] : l), 1900);
    return () => clearInterval(iv);
  }, [rec]);
  useEfM(() => { const el = box.current; if (el) el.scrollTop = el.scrollHeight; }, [lines]);
  const u = userById(th.user);
  const deny = msAiDeny(th.id, 'call');
  const create = (mode) => { const tk = msCallToTask(th.id, lines, mode); if (!tk) return; setMade({ uid: tk.uid, mode }); setRec(false); };
  const end = () => { msPush(th.id, { from: MS_ME, call: { dur: t, recorded: lines.length > 0 } }); onEnd(); };
  return (
    <div className="ms-call" role="dialog" aria-label={'ზარი — ' + u.name}>
      <div className="ms-call-top">
        <span className="big"><MAv user={th.user} size={76}/>{phase === 'ring' ? <i className="ring"/> : null}</span>
        <b>{u.name}</b>
        <span className="st">{phase === 'ring' ? 'ირეკება…' : msDur(t)}{rec ? <span className="recd">● ჩაწერა</span> : null}</span>
      </div>
      {phase === 'live' ? (
        <div className="ms-call-mid">
          {lines.length || rec ? (
            <div className="ms-live" ref={box}>
              <span className="lh"><Icon n="sparkle" size={12}/>ბონდი უსმენს · ცოცხალი ტრანსკრიპტი</span>
              {lines.map((l, i) => <p key={i}><b>{l.who === MS_ME ? 'თამარ' : msFirst(l.who)}:</b> {l.t}</p>)}
              {rec && lines.length < script.length ? <p className="dots"><i/><i/><i/></p> : null}
            </div>
          ) : <p className="ms-call-hint">დააჭირე „ჩაწერის დაწყება“ — ბონდი მოისმენს საუბარს და ნალაპარაკევიდან შექმნის დრაფტს ან პირდაპირ თიქეთს, შევსებული დეტალებით.</p>}
          {made ? <div className="ms-made"><Icon n="checkc" size={15}/>{made.mode === 'ticket' ? 'თიქეთი შეიქმნა' : 'დრაფტი შეიქმნა'} · <a href="#" onClick={e => { e.preventDefault(); onNav({ view: 'task', taskId: made.uid }); }}>{made.uid}</a></div> : null}
          {!made && deny ? <div className="ms-deny-box" role="note"><Icon n="ban" size={14}/><span>{deny}</span></div>
          : !made ? (lines.length >= 2 ? (
            <div className="ms-mk-row" role="group" aria-label="ნალაპარაკევით შექმნა">
              <button className="ms-mk" onClick={() => create('draft')} title="დრაფტი — „დრაფტებში“, გათიქეთებამდე"><Icon n="draft" size={14}/>დრაფტის შექმნა</button>
              <button className="ms-mk go" onClick={() => create('ticket')} title="თიქეთი — პირდაპირ ნაკადში, „შესრულების მოლოდინში“"><Icon n="sparkle" size={14}/>თიქეთის შექმნა</button>
            </div>
          ) : <button className="ms-mk" disabled><Icon n="sparkle" size={14}/>დრაფტი / თიქეთი — საჭიროა ჩანაწერი</button>) : null}
        </div>
      ) : <div className="ms-call-mid"/>}
      <div className="ms-call-bar">
        <button className={'cb' + (mute ? ' on' : '')} onClick={() => setMute(!mute)} aria-label="მიკროფონი"><MI n={mute ? 'micoff' : 'mic'} size={20}/></button>
        <button className={'cb rec' + (rec ? ' on' : '')} disabled={phase !== 'live' || !!made} onClick={() => setRec(!rec)}>{rec ? <MI n="stop" size={18}/> : <span className="rd"/>}<span>{rec ? 'გაჩერება' : 'ჩაწერის დაწყება'}</span></button>
        <button className="cb end" onClick={end} aria-label="ზარის დასრულება"><MI n="phone" size={20}/></button>
      </div>
    </div>
  );
}

const MS_DM_CMDS = ['შეადგინე თასქი ამ ჩატიდან', 'ვადა გადაწიე 3 დღით', 'პრიორიტეტი მაღალი', 'სტატუსი', 'სტატისტიკა'];
function Conversation({ tid, onNav, compact, onBack, onExpand, onClose, onInfo, initQ, initVoice }) {
  useMS();
  const th = MS.threads[tid];
  const [voice, setVoice] = useStM(!!initVoice && th.kind === 'agent');
  const [val, setVal] = useStM('');
  const [rec, setRec] = useStM(null);
  const [call, setCall] = useStM(false);
  const [menu, setMenu] = useStM(false);
  const [attach, setAttach] = useStM(false);
  const [aiMk, setAiMk] = useStM(false);
  const [srch, setSrch] = useStM(!!initQ);
  const [sq, setSq] = useStM(initQ || '');
  const [hi, setHi] = useStM(-1);
  const [reply, setReply] = useStM(null);
  const [edit, setEdit] = useStM(null);
  const [sheet, setSheet] = useStM(null);
  const [flash, setFlash] = useStM(null);
  const [note, setNote] = useStM(null);
  const sc = useRfM(null), inp = useRfM(null), fileRef = useRfM(null);
  useEfM(() => { MS.active = tid; msRead(tid); return () => { if (MS.active === tid) MS.active = null; }; }, [tid]);
  const firstSc = useRfM(true);
  useEfM(() => { firstSc.current = true; }, [tid]);
  useEfM(() => { const el = sc.current; if (!el) return; if (firstSc.current) { el.scrollTop = el.scrollHeight; firstSc.current = false; } else if (!srch) requestAnimationFrame(() => el.scrollTo({ top: el.scrollHeight, behavior: 'smooth' })); }, [th.msgs.length, th.typing, tid]);
  useEfM(() => { if (!rec) return; const iv = setInterval(() => setRec(r => r && { t: r.t + 1 }), 1000); return () => clearInterval(iv); }, [!!rec]);
  useEfM(() => { if (!note) return; const a = setTimeout(() => setNote(null), 3600); return () => clearTimeout(a); }, [note]);
  useEfM(() => { const h = (e) => { if (e.detail && e.detail.tid === tid) setSheet({ k: e.detail.k, tab: e.detail.tab }); }; window.addEventListener('ms:sheet', h); return () => window.removeEventListener('ms:sheet', h); }, [tid]);
  const agent = th.kind === 'agent';
  const say = (t, undo) => setNote({ t, undo, k: Date.now() });
  const aiDeny = !agent && msAiDeny(tid, 'chat');
  const mkTicket = (mode) => {
    if (!msChatDraft(tid)) { say('ჩატში ჯერ სათქმელი არაფერია — ჯერ ისაუბრეთ და მერე შევადგენ თიქეთს.'); return; }
    const t = msChatToTask(tid, mode);
    if (t) say((mode === 'ticket' ? 'თიქეთი შეიქმნა — შესრულების მოლოდინში · ' : 'დრაფტი შეიქმნა — „დრაფტებში“ · ') + t.uid);
  };
  const focus = () => setTimeout(() => inp.current && inp.current.focus(), 0);
  const jump = (mid, quiet) => {
    const box = sc.current, el = box && box.querySelector('[data-mid="' + mid + '"]'); if (!el) return;
    box.scrollTo({ top: Math.max(0, el.offsetTop - box.clientHeight / 3), behavior: 'smooth' });
    if (!quiet) { setFlash(mid); setTimeout(() => setFlash(f => f === mid ? null : f), 1500); }
  };
  const ql = srch ? sq.trim().toLowerCase() : '';
  const hits = ql ? th.msgs.filter(m => mxPlain(m).toLowerCase().includes(ql)).map(m => m.id) : [];
  const cur = hits.length ? (hi < 0 || hi >= hits.length ? hits.length - 1 : hi) : -1;
  const curId = cur >= 0 ? hits[cur] : null;
  useEfM(() => { if (curId) requestAnimationFrame(() => jump(curId, true)); }, [curId, ql]);
  const step = (d) => { if (hits.length) setHi((cur + d + hits.length) % hits.length); };
  const openSearch = () => { setSheet(null); setSrch(true); };
  const closeSearch = () => { setSrch(false); setSq(''); setHi(-1); };
  const mq = val.match(/(^|\s)@(\S*)$/);
  const send = (txt) => {
    const s = (txt == null ? val : txt).trim(); if (!s) return;
    if (edit && txt == null) { mxSet(tid, edit, { text: s, edited: true }); setEdit(null); setVal(''); return; }
    msSend(tid, s, reply && txt == null ? { reply } : undefined); if (txt == null) setReply(null); setVal('');
  };
  const sendVoice = () => {
    const dur = Math.max(2, rec.t); setRec(null);
    const tr = agent ? 'მოუსმინე გიორგის ვოისს და შეადგინე თასქი' : 'ხვალ 11-ზე შევხვდეთ და ეს საკითხი დავხუროთ.';
    msSend(tid, tr, { voice: { dur, transcript: tr } });
  };
  const pickMention = (cmd) => { setVal(v => v.replace(/@(\S*)$/, '@ბონდი ' + (cmd || ''))); focus(); };
  const pick = (accept) => { const f = fileRef.current; if (!f) return; f.accept = accept; f.click(); };
  const onFiles = (e) => {
    const fs = [...(e.target.files || [])]; e.target.value = ''; if (!fs.length) return;
    fs.forEach(f => {
      const url = URL.createObjectURL(f);
      const size = f.size > 1048576 ? (f.size / 1048576).toFixed(1) + ' MB' : Math.max(1, Math.round(f.size / 1024)) + ' KB';
      msPush(tid, Object.assign({ from: MS_ME }, f.type.startsWith('image/') ? { img: { name: f.name, url } } : { file: { name: f.name, size, url } }, reply ? { reply } : {}));
    });
    setReply(null);
    if (agent) setTimeout(() => msPush('jb', { from: 'jb', text: 'მივიღე **' + fs[0].name + '**' + (fs.length > 1 ? ' და კიდევ ' + (fs.length - 1) + ' ფაილი' : '') + '. შემიძლია ამოვიღო დავალებები და შევქმნა თიქეთი.', chips: ['შეადგინე თასქი ამ ფაილიდან'] }), 700);
  };
  const act = (k, m) => {
    if (k === 'reply') { setEdit(null); setReply({ id: m.id, from: m.from, text: mxSnip(m) }); focus(); }
    if (k === 'copy') { try { navigator.clipboard.writeText(mxSnip(m, true)); } catch (e) {} say('დაკოპირდა'); }
    if (k === 'pin') { const on = th.pinMsg === m.id; mxTh(tid, { pinMsg: on ? null : m.id }); say(on ? 'მიმაგრება მოიხსნა' : 'შეტყობინება მიმაგრდა'); }
    if (k === 'edit') { setReply(null); setEdit(m.id); setVal(String(m.text || '')); focus(); }
    if (k === 'del') { mxSet(tid, m.id, { deleted: true }); if (th.pinMsg === m.id) mxTh(tid, { pinMsg: null }); say('შეტყობინება წაიშალა', () => mxSet(tid, m.id, { deleted: false })); }
    if (k === 'task') msSend(tid, '@ბონდი შეადგინე თასქი ამ შეტყობინებიდან: „' + mxSnip(m) + '“');
  };
  const newJb = () => { const had = th.msgs.some(m => m.from === MS_ME); mxJbNew(); closeSearch(); setSheet(null); setReply(null); setEdit(null); say(had ? 'ახალი ჩატი · წინა შენახულია ისტორიაში' : 'ახალი ჩატი დაიწყო'); };
  const items = [
    { k: 'srch', i: 'search', l: 'ძებნა ჩატში', run: openSearch },
    agent ? { k: 'voice', i: 'waves', l: 'ხმოვანი საუბარი', run: () => setVoice(true) } : null,
    agent ? { k: 'new', i: 'compose', l: 'ახალი ჩატი', run: newJb } : null,
    agent ? { k: 'hist', i: 'history', l: 'ჩატების ისტორია', hint: MS.jbHist.length, run: () => setSheet({ k: 'hist' }) } : null,
    agent ? { k: 'aset', i: 'cog', l: 'აგენტის პარამეტრები', run: () => setSheet({ k: 'aset' }) } : null,
    { k: 'media', i: 'image', l: 'მედია, ფაილები, ლინკები', run: () => setSheet({ k: 'media' }) },
    '-',
    !agent ? { k: 'pin', i: 'pin', l: th.pinned ? 'სიიდან მოხსნა' : 'სიაში მიმაგრება', run: () => { mxTh(tid, { pinned: !th.pinned }); say(th.pinned ? 'ჩატი მიმაგრდა' : 'მიმაგრება მოიხსნა'); } } : null,
    { k: 'mute', i: th.muted ? 'bell' : 'mute', l: th.muted ? 'ხმის ჩართვა' : 'დადუმება', run: () => { mxTh(tid, { muted: !th.muted }); say(th.muted ? 'ჩატი დადუმდა' : 'შეტყობინებები ჩაირთო'); } },
    !agent ? { k: 'unr', i: 'dotu', l: 'წაუკითხავად მონიშვნა', run: () => { mxTh(tid, { unread: Math.max(1, th.unread || 0) }); say('მოინიშნა წაუკითხავად'); } } : null,
    !agent ? { k: 'task', i: 'sparkle', l: 'ჩატი → თასქი (ბონდი)', run: () => send('@ბონდი შეადგინე თასქი ამ ჩატიდან') } : null,
    { k: 'exp', i: 'download', l: 'ჩატის ექსპორტი (.txt)', run: () => { mxExport(tid); say('ექსპორტი ჩამოიტვირთა'); } },
    '-',
    !agent ? { k: 'arc', i: 'archive', l: th.archived ? 'არქივიდან ამოღება' : 'დაარქივება', run: () => { mxTh(tid, { archived: !th.archived }); say(th.archived ? 'ჩატი დაარქივდა' : 'ჩატი არქივიდან ამოვიდა'); } } : null,
    { k: 'clr', i: 'trash', l: 'ჩატის გასუფთავება', confirm: 'დააჭირე კიდევ — დადასტურება', danger: true, run: () => { const old = th.msgs, pm = th.pinMsg; mxTh(tid, { msgs: [], pinMsg: null }); say('ჩატი გასუფთავდა', () => mxTh(tid, { msgs: old, pinMsg: pm })); } },
    th.kind === 'dm' ? { k: 'blk', i: 'ban', l: th.blocked ? 'განბლოკვა' : 'დაბლოკვა', danger: !th.blocked, confirm: th.blocked ? null : 'დაბლოკვის დადასტურება', run: () => mxTh(tid, { blocked: !th.blocked }) } : null,
    th.kind === 'group' && !th.left ? { k: 'lv', i: 'logout', l: 'ჯგუფის დატოვება', danger: true, confirm: 'დატოვების დადასტურება', run: () => { msPush(tid, { sys: true, from: MS_ME, text: 'თამარმა დატოვა ჯგუფი' }); mxTh(tid, { left: true }); } } : null,
  ];
  const pinM = th.pinMsg ? th.msgs.find(m => m.id === th.pinMsg && !m.deleted) : null;
  const x = { hl: ql, cur: curId, flash, act, jump, img: (m) => setSheet({ k: 'img', m }), note: say };
  const name = thName(th);
  const editM = edit ? mxFind(tid, edit) : null;
  return (
    <div className={'ms-conv' + (compact ? ' compact' : '')}>
      <header className="ms-ch">
        {onBack ? <button className="ms-ib" onClick={onBack} aria-label="უკან"><MI n="back" size={18}/></button> : null}
        <button className="ms-chw" onClick={onInfo} disabled={!onInfo}>
          <ThAvatar th={th} size={compact ? 34 : 40}/>
          <span className="tx"><b>{name}</b><span>{th.muted ? <span className="mx-mut"><MI n="mute" size={12}/></span> : null}{agent ? MS_JB.sub : th.kind === 'group' ? (th.members.length + 1) + ' წევრი · ' + th.members.map(msFirst).join(', ') : th.blocked ? 'დაბლოკილია' : th.online ? 'ონლაინ' : 'ბოლოს აქტიური 1 სთ წინ'}</span></span>
        </button>
        <div className="ms-cha">
          {th.kind === 'dm' && !th.blocked ? <button className="ms-ib" onClick={() => setCall(true)} aria-label="ზარი" title="ზარი — ჩაწერით და თიქეთის შექმნით"><MI n="phone" size={18}/></button> : null}
          {!agent && !compact ? <button className="ms-ib ai" onClick={() => send('@ბონდი შეადგინე თასქი ამ ჩატიდან')} title="ბონდი: ჩატიდან თასქი"><Icon n="sparkle" size={17}/></button> : null}
          {agent ? <button className="ms-ib vc-trig" onClick={() => setVoice(true)} aria-label="ხმოვანი საუბარი" title="ხმოვანი საუბარი AI ასისტენტთან — Claude, Gemini ან ჰიბრიდი"><MI n="waves" size={17}/></button> : null}
          {agent ? <button className="ms-ib" onClick={newJb} aria-label="ახალი ჩატი" title="ახალი ჩატი ბონდთან"><MI n="compose" size={17}/></button> : null}
          {agent ? <button className={'ms-ib' + (sheet && sheet.k === 'hist' ? ' on' : '')} onClick={() => setSheet(sheet && sheet.k === 'hist' ? null : { k: 'hist' })} aria-label="ჩატების ისტორია" title="ჩატების ისტორია"><MI n="history" size={17}/></button> : null}
          {!compact ? <button className={'ms-ib' + (srch ? ' on' : '')} onClick={() => srch ? closeSearch() : openSearch()} aria-label="ძებნა ჩატში" title="ძებნა ჩატში"><Icon n="search" size={17}/></button> : null}
          <button className={'ms-ib mx-mtrig' + (menu ? ' on' : '')} onClick={() => setMenu(!menu)} aria-label="მეტი მოქმედება" aria-expanded={menu} title="მეტი"><Icon n="dots" size={18}/></button>
          {onExpand ? <button className="ms-ib" onClick={onExpand} aria-label="სრულ ეკრანზე" title="AI ასისტენტის გვერდზე გახსნა"><MI n="expand" size={16}/></button> : null}
          {onClose ? <button className="ms-ib" onClick={onClose} aria-label="დახურვა"><Icon n="x" size={17}/></button> : null}
        </div>
        {menu ? <MxMenu items={items} onClose={() => setMenu(false)}/> : null}
      </header>
      {srch ? (
        <div className="mx-search">
          <Icon n="search" size={15}/>
          <input autoFocus value={sq} onChange={e => { setSq(e.target.value); setHi(-1); }} onKeyDown={e => { if (e.key === 'Enter') step(e.shiftKey ? 1 : -1); if (e.key === 'Escape') closeSearch(); }} placeholder="ძებნა ამ ჩატში" aria-label="ძებნა ამ ჩატში"/>
          <span className="mono ct">{ql ? (hits.length ? (cur + 1) + ' / ' + hits.length : 'ვერ მოიძებნა') : ''}</span>
          <button className="ms-ib" onClick={() => step(-1)} disabled={!hits.length} aria-label="წინა" title="წინა (Enter)"><Icon n="chevUp" size={16}/></button>
          <button className="ms-ib" onClick={() => step(1)} disabled={!hits.length} aria-label="შემდეგი" title="შემდეგი (Shift+Enter)"><Icon n="chevDown" size={16}/></button>
          <button className="ms-ib" onClick={closeSearch} aria-label="ძებნის დახურვა"><Icon n="x" size={15}/></button>
        </div>
      ) : null}
      {pinM ? (
        <div className="mx-pin">
          <button className="tx" onClick={() => jump(pinM.id)}><MI n="pin" size={14}/><span><b>მიმაგრებული</b><span>{mxSnip(pinM)}</span></span></button>
          <button className="ms-ib" onClick={() => mxTh(tid, { pinMsg: null })} aria-label="მიმაგრების მოხსნა"><Icon n="x" size={14}/></button>
        </div>
      ) : null}
      <div className="ms-msgs" ref={sc}>
        {agent ? <div className="ms-intro"><JBAvatar size={56}/><b>{MS_JB.name}</b><span>ვოისი, ჩატი ან ზარი → თიქეთი. მომნიშნე <span className="ms-at">@ბონდი</span> ნებისმიერ ჩატში.</span>
          <button className="vc-cta" onClick={() => setVoice(true)}><MI n="waves" size={16}/><span><b>ხმოვანი საუბარი</b><small>ვისაუბროთ იდეაზე — შეთანხმება გახდება დრაფტი</small></span><Icon n="chev" size={14}/></button></div> : null}
        {!th.msgs.length && !agent ? <p className="mx-emp">შეტყობინებები არ არის — დაწერე პირველი.</p> : null}
        {th.msgs.map((m, i) => <MsgRow key={m.id} m={m} th={th} prev={th.msgs[i - 1]} onNav={onNav} x={x} onChip={(c) => c.startsWith('@') ? setVal(c + ' ') : send(c)}/>)}
        {th.typing ? <div className="ms-row head"><span className="ms-ga">{th.typing === 'jb' ? <JBAvatar size={28}/> : <MAv user={th.typing} size={28}/>}</span><div className={'ms-b typing' + (th.typing === 'jb' ? ' agent' : '')}><i/><i/><i/></div></div> : null}
      </div>
      {th.blocked || th.left ? (
        <div className="ms-comp mx-blocked">{th.blocked ? <><span>მომხმარებელი დაბლოკილია — შეტყობინებებს ვერ გაუგზავნი.</span><button className="tb-btn outline sm" onClick={() => mxTh(tid, { blocked: false })}>განბლოკვა</button></> : <span>შენ დატოვე ეს ჯგუფი.</span>}</div>
      ) : (
      <div className="ms-comp">
        {mq && !agent ? (
          <div className="ms-mention" role="listbox">
            <button className="who" onClick={() => pickMention('')}><JBAvatar size={26}/><span><b>{MS_JB.name}</b><em>AI აგენტი · თასქი, რედაქტირება, სტატისტიკა</em></span></button>
            {MS_DM_CMDS.map(c => <button key={c} onClick={() => pickMention(c)}><Icon n="sparkle" size={12}/>{c}</button>)}
          </div>
        ) : null}
        {reply || editM ? (
          <div className="mx-ctx">
            <MI n={editM ? 'pencil' : 'reply'} size={15}/>
            <span className="tx"><b>{editM ? 'რედაქტირება' : 'პასუხი · ' + aiWho(reply.from)}</b><span>{editM ? mxSnip(editM) : reply.text}</span></span>
            <button className="ms-ib" onClick={() => { setReply(null); if (edit) { setEdit(null); setVal(''); } }} aria-label="გაუქმება"><Icon n="x" size={14}/></button>
          </div>
        ) : null}
        {attach ? <MxMenu cls="up" onClose={() => setAttach(false)} items={[
          { k: 'img', i: 'image', l: 'ფოტო ან ვიდეო', run: () => pick('image/*,video/*') },
          { k: 'f', i: 'file', l: 'ფაილი / დოკუმენტი', run: () => pick('') },
          { k: 'ln', i: 'link', l: 'ლინკი', run: () => { setVal(v => v + (v && !v.endsWith(' ') ? ' ' : '') + 'https://'); focus(); } },
        ]}/> : null}
        {aiMk ? <MxMenu cls="up ai" onClose={() => setAiMk(false)} items={[
          { k: 'd', i: 'draft', l: 'დრაფტი ამ ჩატიდან', hint: 'დრაფტებში', run: () => mkTicket('draft') },
          { k: 't', i: 'sparkle', l: 'თიქეთი ამ ჩატიდან', hint: 'ნაკადში', run: () => mkTicket('ticket') },
        ]}/> : null}
        <input ref={fileRef} type="file" multiple hidden onChange={onFiles}/>
        {rec ? (
          <div className="ms-recbar">
            <button className="ms-ib" onClick={() => setRec(null)} aria-label="გაუქმება"><Icon n="trash" size={16}/></button>
            <span className="rd"/><span className="mono">{msDur(rec.t)}</span><span className="wv">{WAVE.slice(0, 18).map((h, i) => <i key={i} style={{ height: h }}/>)}</span>
            <button className="ms-send" onClick={sendVoice} aria-label="გაგზავნა"><Icon n="send" size={16}/></button>
          </div>
        ) : (
          <div className="ms-inrow">
            <button className={'ms-ib mx-mtrig' + (attach ? ' on' : '')} onClick={() => { setAiMk(false); setAttach(!attach); }} aria-label="მიმაგრება" title="ფოტო, ფაილი, ლინკი"><MI n="clip" size={18}/></button>
            {!edit ? <button className="ms-ib" onClick={() => setRec({ t: 0 })} aria-label="ხმოვანი შეტყობინება"><MI n="mic" size={18}/></button> : null}
            <input ref={inp} value={val} onChange={e => setVal(e.target.value)} onKeyDown={e => { if (e.key === 'Enter') send(); if (e.key === 'Escape' && (reply || edit)) { setReply(null); if (edit) { setEdit(null); setVal(''); } } }}
              placeholder={edit ? 'შეასწორე შეტყობინება…' : agent ? 'დაავალე ბონდს…' : 'შეტყობინება · @ბონდი — AI აგენტი'} aria-label="შეტყობინება"/>
            {!agent && !val ? <button className="ms-ib at" onClick={() => { setVal('@'); focus(); }} aria-label="აგენტის მონიშვნა">@</button> : null}
            {!agent && !edit ? <button className={'ms-ib ai mx-mtrig' + (aiMk ? ' on' : '') + (aiDeny ? ' off' : '')} aria-haspopup="menu" aria-expanded={aiMk}
              onClick={() => { if (aiDeny) { say(aiDeny); return; } setAttach(false); setAiMk(!aiMk); }}
              aria-label="AI თიქეთის შექმნა ამ ჩატიდან" title={aiDeny || 'AI თიქეთი — ბონდი წაიკითხავს ჩატს და შეადგენს დრაფტს ან თიქეთს'}><Icon n="sparkle" size={18}/></button> : null}
            <button className="ms-send" onClick={() => send()} disabled={!val.trim()} aria-label={edit ? 'შენახვა' : 'გაგზავნა'}><Icon n={edit ? 'check' : 'send'} size={16}/></button>
          </div>
        )}
      </div>
      )}
      {note ? <div className="mx-note" key={note.k} role="status">{note.t}{note.undo ? <button onClick={() => { note.undo(); setNote(null); }}>დაბრუნება</button> : null}</div> : null}
      {sheet && sheet.k === 'media' ? <MxMedia tid={tid} tab0={sheet.tab} onClose={() => setSheet(null)} onJump={(mid) => { setSheet(null); setTimeout(() => jump(mid), 60); }} onImg={(m) => setSheet({ k: 'img', m, back: 'media' })}/> : null}
      {sheet && sheet.k === 'hist' ? <MxHistory onClose={() => setSheet(null)} onNew={newJb}/> : null}
      {sheet && sheet.k === 'aset' ? <MxAgentSet onClose={() => setSheet(null)}/> : null}
      {sheet && sheet.k === 'img' ? <MxLightbox m={sheet.m} onClose={() => setSheet(sheet.back ? { k: sheet.back } : null)} onJump={(mid) => { setSheet(null); setTimeout(() => jump(mid), 60); }}/> : null}
      {call ? <CallOverlay th={th} onEnd={() => setCall(false)} onNav={onNav}/> : null}
      {voice && agent ? <VoiceConv onClose={() => setVoice(false)} onNav={onNav}/> : null}
    </div>
  );
}

function NewChat({ onDone, onCancel }) {
  const [sel, setSel] = useStM([]);
  const [q, setQ] = useStM('');
  const [title, setTitle] = useStM('');
  const people = [...UTMS_USERS, ...(window.UTMS_ORG_STAFF || [])].filter((u, i, a) => u.id !== MS_ME && u.initials && a.findIndex(x => x.id === u.id) === i)
    .filter(u => !q.trim() || u.name.toLowerCase().includes(q.trim().toLowerCase()));
  const tog = (id) => setSel(s => s.includes(id) ? s.filter(x => x !== id) : [...s, id]);
  const group = sel.length > 1;
  const go = () => { if (sel.length) onDone(msNewThread(sel, title.trim())); };
  return (
    <div className="ms-new">
      <header className="ms-hh">
        <button className="ms-ib" onClick={onCancel} aria-label="უკან"><MI n="back" size={18}/></button>
        <h3>{group ? 'ახალი ჯგუფი' : 'ახალი ჩატი'}</h3>
        <span style={{ width: 36 }}/>
      </header>
      {group ? <div className="ms-gname-blk">
        <label htmlFor="ms-gname-in">ჯგუფის სახელი</label>
        <div className="ms-gname-row"><span className="ms-gname-ic" aria-hidden="true"><Icon n="users" size={16}/></span>
          <input id="ms-gname-in" autoFocus maxLength={60} value={title} onChange={e => setTitle(e.target.value)} onKeyDown={e => { if (e.key === 'Enter') go(); }}
            placeholder={sel.map(msFirst).join(', ')}/>
          <span className="ms-gname-n">{title.length}/60</span></div>
        <span className="ms-gname-h">{title.trim() ? 'ჯგუფი შეიქმნება სახელით „' + title.trim() + '“' : 'თუ ცარიელს დატოვებ, სახელად წევრების სახელები გამოჩნდება'}</span>
      </div> : null}
      {sel.length ? <div className="ms-sel">{sel.map(id => <button key={id} onClick={() => tog(id)}><MAv user={id} size={22}/>{msFirst(id)}<Icon n="x" size={12}/></button>)}</div> : null}
      <label className="ms-search"><Icon n="search" size={15}/><input autoFocus={!group} value={q} onChange={e => setQ(e.target.value)} placeholder="მოძებნე თანამშრომელი" aria-label="ძებნა"/></label>
      <span className="ms-lh">აირჩიე ერთი — პირადი ჩატი, რამდენიმე — ჯგუფი</span>
      <div className="ms-list">
        {people.map(u => (
          <button key={u.id} className={'ms-tr-row' + (sel.includes(u.id) ? ' on' : '')} onClick={() => tog(u.id)} aria-pressed={sel.includes(u.id)}>
            <MAv user={u} size={40}/>
            <span className="tx"><b>{u.name}</b><span className="pv">{u.role ? roleKa(u.role) : ''}</span></span>
            <span className={'ms-ck' + (sel.includes(u.id) ? ' on' : '')}>{sel.includes(u.id) ? <Icon n="check" size={13}/> : null}</span>
          </button>
        ))}
      </div>
      <div className="ms-newbar"><button className="tb-btn primary" disabled={!sel.length} onClick={go}>{group ? (title.trim() ? '„' + title.trim() + '“ — შექმნა · ' : 'ჯგუფის შექმნა · ') + (sel.length + 1) + ' წევრი' : 'ჩატის დაწყება'}</button></div>
    </div>
  );
}

const MX_FLT = [['all', 'ყველა'], ['unr', 'წაუკითხავი'], ['grp', 'ჯგუფები'], ['arc', 'არქივი']];
function ThreadList({ active, onPick, q }) {
  useMS();
  const [f, setF] = useStM('all');
  const ql = (q || '').trim().toLowerCase();
  const all = MS.order.map(id => MS.threads[id]).filter(Boolean);
  const match = (th) => !ql || thName(th).toLowerCase().includes(ql);
  const flt = (th) => f === 'arc' ? th.archived : !th.archived && (f === 'all' || (f === 'unr' && th.unread) || (f === 'grp' && th.kind === 'group'));
  const byTs = (a, b) => (b.ts || 0) - (a.ts || 0);
  const pinned = all.filter(th => (th.kind === 'agent' || th.pinned) && flt(th) && match(th)).sort((a, b) => (a.kind === 'agent' ? -1 : b.kind === 'agent' ? 1 : byTs(a, b)));
  const rest = all.filter(th => th.kind !== 'agent' && !th.pinned && flt(th) && match(th)).sort(byTs);
  const mhits = ql.length > 1 ? all.flatMap(th => th.msgs.filter(m => mxPlain(m).toLowerCase().includes(ql)).map(m => ({ th, m }))).slice(-14).reverse() : [];
  const hhits = ql.length > 1 ? MS.jbHist.filter(h => (h.title + ' ' + h.msgs.map(mxPlain).join(' ')).toLowerCase().includes(ql)) : [];
  const unr = all.filter(th => th.unread && !th.archived).length;
  const Row = ({ th }) => {
    const last = th.msgs[th.msgs.length - 1] || {};
    return (
      <button className={'ms-tr-row' + (active === th.id ? ' on' : '') + (th.unread ? ' un' : '') + (th.kind === 'agent' ? ' agent' : '') + (th.muted ? ' muted' : '')} onClick={() => onPick(th.id)}>
        <ThAvatar th={th} size={44}/>
        <span className="tx"><b>{thName(th)}{th.kind === 'agent' || th.pinned ? <span className="pin"><MI n="pin" size={11}/></span> : null}{th.muted ? <span className="mx-mut"><MI n="mute" size={12}/></span> : null}</b><span className="pv">{th.typing ? 'წერს…' : thPreview(th)}</span></span>
        <span className="rt"><span className="at">{last.at}</span>{th.unread ? <span className="bd">{th.unread}</span> : null}</span>
      </button>
    );
  };
  return (
    <div className="ms-list">
      <div className="mx-chips" role="tablist">{MX_FLT.map(([k, l]) => <button key={k} role="tab" aria-selected={f === k} className={f === k ? 'on' : ''} onClick={() => setF(k)}>{l}{k === 'unr' && unr ? <b>{unr}</b> : null}</button>)}</div>
      {pinned.length ? <><span className="ms-lh">მიმაგრებული</span>{pinned.map(th => <Row key={th.id} th={th}/>)}</> : null}
      {rest.length ? <><span className="ms-lh">{f === 'arc' ? 'არქივი' : f === 'grp' ? 'ჯგუფები' : 'თანამშრომლები'}</span>{rest.map(th => <Row key={th.id} th={th}/>)}</> : null}
      {mhits.length ? <><span className="ms-lh">შეტყობინებები · {mhits.length}</span>{mhits.map(({ th, m }) => (
        <button key={th.id + m.id} className="ms-tr-row mx-hit" onClick={() => onPick(th.id, ql)}>
          <ThAvatar th={th} size={36}/>
          <span className="tx"><b>{thName(th)}</b><span className="pv">{msHl(mxCtx(m, ql), ql, m.id)}</span></span>
          <span className="rt"><span className="at">{m.at}</span></span>
        </button>))}</> : null}
      {hhits.length ? <><span className="ms-lh">ბონდის ისტორია</span>{hhits.map(h => (
        <button key={h.id} className="ms-tr-row mx-hit" onClick={() => { mxJbOpen(h.id); onPick('jb', ql); }}>
          <span className="mx-hic"><MI n="history" size={16}/></span>
          <span className="tx"><b>{msHl(h.title, ql, h.id)}</b><span className="pv">{h.at} · {h.msgs.length} შეტყობინება</span></span>
        </button>))}</> : null}
      {!pinned.length && !rest.length && !mhits.length && !hhits.length ? <p className="ms-empty">{f === 'arc' && !ql ? 'არქივი ცარიელია' : f === 'unr' && !ql ? 'ყველაფერი წაკითხულია' : 'ვერ მოიძებნა'}</p> : null}
    </div>
  );
}

function MessengerPanel({ open, onClose, onExpand, onNav }) {
  const [tid, setTid] = useStM(null);
  const [iq, setIq] = useStM('');
  const [q, setQ] = useStM('');
  const [nw, setNw] = useStM(false);
  const [mounted, setMounted] = useStM(open);
  const [leaving, setLeaving] = useStM(false);
  useEfM(() => {
    if (open) { setMounted(true); setLeaving(false); return; }
    if (!mounted) return;
    setLeaving(true);
    const t = setTimeout(() => { setMounted(false); setLeaving(false); }, 360);
    return () => clearTimeout(t);
  }, [open]);
  if (!mounted) return null;
  const expand = () => { MS.pageTid = tid || 'jb'; onExpand(); };
  return (
    <div className={'ms-panel' + (leaving ? ' leaving' : '')} role="dialog" aria-label="მესენჯერი">
      {nw ? <NewChat onCancel={() => setNw(false)} onDone={(id) => { setNw(false); setTid(id); }}/> : tid ? <Conversation key={tid + ':' + iq} tid={tid} initQ={iq} compact onNav={onNav} onBack={() => { setTid(null); setIq(''); }} onExpand={expand} onClose={onClose}/> : (
        <div className="ms-home">
          <header className="ms-hh">
            <h3>ჩატები</h3>
            <div className="ms-cha">
              <button className="ms-ib" onClick={() => setNw(true)} aria-label="ახალი ჩატი" title="ახალი ჩატი / ჯგუფი"><Icon n="plus" size={18}/></button>
              <button className="ms-ib" onClick={expand} aria-label="სრულ ეკრანზე" title="AI ასისტენტის გვერდზე გახსნა"><MI n="expand" size={16}/></button>
              <button className="ms-ib" onClick={onClose} aria-label="დახურვა"><Icon n="x" size={17}/></button>
            </div>
          </header>
          <label className="ms-search"><Icon n="search" size={15}/><input value={q} onChange={e => setQ(e.target.value)} placeholder="ძებნა მესენჯერში" aria-label="ძებნა"/></label>
          <ThreadList active={null} onPick={(id, q2) => { setIq(q2 || ''); setTid(id); }} q={q}/>
        </div>
      )}
    </div>
  );
}

function MessengerTrigger({ onClick }) {
  useMS();
  const n = msUnread();
  return (
    <button className="ai-trigger ms-trigger" onClick={onClick} aria-label={'მესენჯერი' + (n ? ', ' + n + ' წაუკითხავი' : '')} title="მესენჯერი · ჯეიმს ბონდი">
      <Icon n="msg" size={22}/><span className="sk"><Icon n="sparkle" size={11}/></span>
      {n ? <span className="bd">{n}</span> : null}
    </button>
  );
}

function MsInfo({ tid, onNav, onClassic, onCall, onHide }) {
  useMS();
  const th = MS.threads[tid];
  const list = MS.created.filter(c => th.kind === 'agent' || c.thread === tid);
  const legacy = th.kind === 'agent' ? [] : th.msgs.filter(m => m.task && !list.find(c => c.uid === m.task)).map(m => ({ uid: m.task }));
  const all = [...list, ...legacy];
  const u = th.kind === 'dm' ? userById(th.user) : null;
  const gm = th.kind === 'group' ? [MS_ME, ...th.members] : null;
  return (
    <aside className="ms-info">
      {onHide ? <button className="ms-ib ms-info-x" onClick={onHide} aria-label="დახურვა" title="პანელის დახურვა"><Icon n="x" size={16}/></button> : null}
      <div className="ms-ih"><ThAvatar th={th} size={64}/><b>{thName(th)}</b><span>{u ? roleKa(u.role) : gm ? gm.length + ' წევრი' : MS_JB.sub}</span></div>
      {gm ? <section><h4>წევრები</h4><div className="ms-mem">{gm.map(id => <span key={id}><MAv user={id} size={28}/>{(userById(id) || {}).name}{id === MS_ME ? ' (შენ)' : ''}</span>)}</div></section> : null}
      <section><h4>მედია, ფაილები, ლინკები</h4>
        <div className="mx-icnt">{[['media', 'image', 'მედია'], ['files', 'file', 'ფაილები'], ['links', 'link', 'ლინკები'], ['voice', 'mic', 'ხმოვანი']].map(([k, i, l]) => <button key={k} onClick={() => mxSheet(tid, 'media', k)}><MI n={i} size={15}/><span>{l}</span><b className="mono">{mxCounts(th)[k]}</b></button>)}</div>
        {th.kind === 'agent' ? <div className="ms-iact"><button className="tb-btn outline sm" onClick={() => mxSheet(tid, 'hist')}><MI n="history" size={13}/> ჩატების ისტორია · {MS.jbHist.length}</button></div> : null}
      </section>
      {th.kind === 'agent' ? (
        <section><h4>აგენტის პარამეტრები</h4><VcAgentModel id="ms-info-model"/></section>
      ) : null}
      {th.kind === 'agent' ? (
        <section><h4>შესაძლებლობები</h4>
          <ul className="ms-caps">
            <li><MI n="mic" size={14}/>ვოისის მოსმენა → თიქეთი</li>
            <li><Icon n="msg" size={14}/>ჩატის საუბარი → თიქეთი</li>
            <li><MI n="phone" size={14}/>ზარის ჩაწერა → თიქეთი</li>
            <li><MI n="waves" size={14}/>ხმოვანი საუბარი → შეთანხმება → დრაფტი</li>
            <li><Icon n="pencil" size={14}/>@ბონდი — რედაქტირება ჩატიდან</li>
            <li><Icon n="chart" size={14}/>სტატისტიკა და სტატუსები</li>
          </ul>
          <button className="tb-btn outline sm" onClick={onClassic}><Icon n="sparkle" size={13}/> სრული ინსტრუმენტები</button>
        </section>
      ) : (
        <section><h4>მოქმედებები</h4>
          <div className="ms-iact">
            {th.kind === 'dm' ? <button className="tb-btn outline sm" onClick={onCall}><MI n="phone" size={13}/> ზარი ჩაწერით</button> : null}
            <button className="tb-btn outline sm" onClick={() => msSend(tid, '@ბონდი შეადგინე თასქი ამ ჩატიდან')}><Icon n="sparkle" size={13}/> ჩატი → თასქი</button>
          </div>
        </section>
      )}
      <section><h4>მესენჯერით შექმნილი <span className="mono">{all.length}</span></h4>
        {all.length ? all.map(c => { const t = UTMS_TASKS.find(x => x.uid === c.uid); if (!t) return null; return (
          <button key={c.uid} className="ms-it" onClick={() => onNav({ view: 'task', taskId: t.uid })}>
            <span className="sp" style={{ background: (spaceById(t.space) || {}).color }}/>
            <span className="tx"><b>{t.title}</b><span className="mono">{t.uid}{c.kind ? ' · ' + MS_SRC[c.kind].replace('დან', '') : ''}</span></span>
          </button>); }) : <p className="ms-empty">ჯერ არცერთი — სცადე ვოისი, ჩატი ან ზარი.</p>}
      </section>
    </aside>
  );
}

// AI თიქეთების სია მესენჯერის გვერდით პანელში — იგივე, რაც ნავიგაციის „AI თიქეთები“
const MX_TK_FLT = [['all', 'ყველა'], ['draft', 'დრაფტები'], ['open', 'ნაკადში']];
function TicketList({ q, onNav, onPickThread }) {
  useMS();
  const [f, setF] = useStM('all');
  const ql = (q || '').trim().toLowerCase();
  const all = activeTasks().filter(t => !t.parent && t.aiSource);
  const byF = (t) => f === 'all' || (f === 'draft' ? t.status === 'draft' : t.status !== 'draft');
  const list = all.filter(t => byF(t) && (!ql || (t.title + ' ' + t.uid).toLowerCase().includes(ql)));
  const nDraft = all.filter(t => t.status === 'draft').length;
  return (
    <div className="ms-list">
      <div className="mx-chips" role="tablist" aria-label="თიქეთების ფილტრი">{MX_TK_FLT.map(([k, l]) => (
        <button key={k} role="tab" aria-selected={f === k} className={f === k ? 'on' : ''} onClick={() => setF(k)}>{l}{k === 'draft' && nDraft ? <b>{nDraft}</b> : null}</button>))}</div>
      {list.length ? <span className="ms-lh">AI თიქეთები · {list.length}</span> : null}
      {list.map(t => {
        const m = statusOf(t); const o = userById(t.owner);
        return (
          <div key={t.uid} className="mx-tk">
            <button className="ms-tr-row" onClick={() => onNav({ view: 'task', taskId: t.uid })}>
              <span className="mx-tk-ic" style={{ '--sc': m.dot }}><i className="st-dot"/></span>
              <span className="tx"><b><span className="mx-tk-t">{t.title}</span></b>
                <span className="pv">{t.uid} · {m.label}{o ? ' · ' + o.name.split(' ')[0] : ''}</span></span>
            </button>
            {t.aiSource.thread && MS.threads[t.aiSource.thread] ? (
              <button className="mx-tk-src" onClick={() => onPickThread(t.aiSource.thread)} aria-label={'წყარო ჩატის გახსნა — ' + thName(MS.threads[t.aiSource.thread])} data-tip="წყარო ჩატი"><Icon n="msg" size={15}/></button>
            ) : null}
          </div>
        );
      })}
      {!list.length ? <p className="ms-empty">{ql ? 'ვერაფერი მოიძებნა' : f === 'draft' ? 'დრაფტები არ არის' : 'AI თიქეთები ჯერ არ არის'}</p> : null}
      <button className="mx-tk-all" onClick={() => onNav({ view: f === 'draft' ? 'draftbox' : 'aitickets' })}>{f === 'draft' ? 'ყველა დრაფტი' : 'სრული სია — AI თიქეთები'}<Icon n="arrow" size={13}/></button>
    </div>
  );
}

function MessengerPage({ onNav, onToast, role, onRole, voice }) {
  const [tid, setTid] = useStM(voice ? 'jb' : (MS.pageTid || 'jb'));
  const [classic, setClassic] = useStM(false);
  const [q, setQ] = useStM('');
  const [pane, setPaneRaw] = useStM(() => localStorage.getItem('utms.ms.pane') === 'tk' ? 'tk' : 'ch');
  const setPane = (v) => { setPaneRaw(v); localStorage.setItem('utms.ms.pane', v); };
  const [mob, setMob] = useStM(false);
  const [callKey, setCallKey] = useStM(0);
  const [nw, setNw] = useStM(false);
  const [iq, setIq] = useStM('');
  const [info, setInfoRaw] = useStM(() => localStorage.getItem('utms.ms.info') === '1');
  const setInfo = (v) => { setInfoRaw(v); localStorage.setItem('utms.ms.info', v ? '1' : '0'); };
  if (classic) return (
    <div className="ms-classic">
      <button className="tb-btn outline sm" onClick={() => setClassic(false)}><MI n="back" size={13}/> მესენჯერში დაბრუნება</button>
      <AIChatView onNav={onNav} onToast={onToast} role={role} onRole={onRole}/>
    </div>
  );
  return (
    <div className={'msp' + (mob ? ' conv' : '') + (info ? ' info' : '')}>
      <div className="msp-side">
        {nw ? <NewChat onCancel={() => setNw(false)} onDone={(id) => { setNw(false); setIq(''); setTid(id); setMob(true); }}/> : <>
          <header className="ms-hh"><h3>AI ასისტენტი</h3><button className="ms-ib" onClick={() => setNw(true)} aria-label="ახალი ჩატი" title="ახალი ჩატი / ჯგუფი"><Icon n="plus" size={18}/></button></header>
          <div className="mx-seg" role="tablist" aria-label="გვერდითი პანელი">
            <button role="tab" aria-selected={pane === 'ch'} className={pane === 'ch' ? 'on' : ''} onClick={() => setPane('ch')}><Icon n="msg" size={14}/>ჩატები{msUnread() ? <b>{msUnread()}</b> : null}</button>
            <button role="tab" aria-selected={pane === 'tk'} className={pane === 'tk' ? 'on' : ''} onClick={() => setPane('tk')}><Icon n="bot" size={14}/>თიქეთები</button>
          </div>
          <label className="ms-search"><Icon n="search" size={15}/><input value={q} onChange={e => setQ(e.target.value)} placeholder={pane === 'tk' ? 'ძებნა თიქეთებში' : 'ძებნა მესენჯერში'} aria-label="ძებნა"/></label>
          {pane === 'tk'
            ? <TicketList q={q} onNav={onNav} onPickThread={(id) => { setPane('ch'); setIq(''); setTid(id); setMob(true); }}/>
            : <ThreadList active={tid} onPick={(id, q2) => { setIq(q2 || ''); setTid(id); setMob(true); }} q={q}/>}
        </>}
      </div>
      <Conversation key={tid + ':' + callKey + ':' + iq} tid={tid} initQ={iq} initVoice={voice && tid === 'jb'} onNav={onNav} onBack={mob && window.matchMedia('(max-width:760px)').matches ? () => setMob(false) : null} onInfo={() => setInfo(!info)}/>
      {info ? <MsInfo tid={tid} onNav={onNav} onHide={() => setInfo(false)} onClassic={() => setClassic(true)} onCall={() => { const b = document.querySelector('.msp .ms-ch [aria-label="ზარი"]'); b && b.click(); }}/> : null}
    </div>
  );
}

const AI_SRC_KA = { voice: 'ვოის მესიჯიდან', chat: 'ჩატის საუბრიდან', call: 'ზარის ჩანაწერიდან', conv: 'ხმოვანი საუბრიდან' };
function AiMark({ t }) {
  if (!t || !t.aiSource) return null;
  const fresh = !t.aiSource.edited;
  const how = AI_SRC_KA[t.aiSource.kind] || 'მესენჯერიდან';
  return (
    <span className={'ai-mark' + (fresh ? ' fresh' : '')}
      title={'AI თიქეთი · ჯეიმს ბონდი, ' + how + (fresh ? ' — ჯერ არ შემოწმებულა' : '')}
      aria-label={'AI თიქეთი' + (fresh ? ', არარედაქტირებული' : '')}>
      <Icon n="sparkle" size={11}/><b>AI</b>
    </span>
  );
}
const AI_REC_TI = { voice: 'ვოის მესიჯი', chat: 'ჩატის მიმოწერა', call: 'ზარის ჩანაწერი', conv: 'ხმოვანი საუბარი' };
const AI_PRI_KA = { high: 'მაღალი', med: 'საშუალო', low: 'დაბალი' };
const aiDur = (s) => Math.floor((s || 0) / 60) + ':' + String((s || 0) % 60).padStart(2, '0');
const aiWho = (id) => id === MS_ME ? 'თქვენ' : id === 'jb' ? MS_JB.name : ((userById(id) || {}).name || '—');
function AiSourceDrawer({ t, open, onClose }) {
  React.useEffect(() => {
    if (!open) return;
    const esc = (e) => { if (e.key === 'Escape') onClose(); };
    window.addEventListener('keydown', esc); return () => window.removeEventListener('keydown', esc);
  }, [open]);
  const s = t.aiSource, th = MS.threads[s.thread];
  const where = th ? (th.kind === 'group' ? th.title : aiWho(th.user)) : '—';
  const goMs = () => { onClose(); MS.pageTid = s.thread; window.UTMS_NAV && window.UTMS_NAV({ view: 'ai', k: Date.now() }); };
  return ReactDOM.createPortal(
    <div className={'modal-overlay' + (open ? ' show' : '')} {...(open ? {} : { inert: '', 'aria-hidden': 'true' })}
      onClick={e => { if (e.target.classList.contains('modal-overlay')) onClose(); }}>
      <div className="modal" role="dialog" aria-modal="true" aria-label="ამოცანის წყარო">
        <div className="modal-h">
          <div className="ti">
            <span className="aisd-ic"><Icon n="sparkle" size={16}/></span>
            <div><h2>ამოცანის წყარო</h2><div className="sub">{t.uid} · შექმნა {MS_JB.name}{s.at ? ' · ' + s.at : ''}</div></div>
          </div>
          <button className="x" onClick={onClose} aria-label="დახურვა"><Icon n="x" size={18}/></button>
        </div>
        <div className="modal-b nt-body">
          <AiSourceContent t={t}/>
        </div>
        <div className="modal-f">
          <button className="tb-btn outline" onClick={onClose}>დახურვა</button>
          {th ? <button className="tb-btn" onClick={goMs}><Icon n="msg" size={13}/> საუბრის გახსნა მესენჯერში</button> : null}
        </div>
      </div>
    </div>, document.body);
}
// the source record of an AI ticket: where it came from, the original recording / chat, what AI extracted
function AiSourceContent({ t }) {
  const s = t.aiSource, th = MS.threads[s.thread];
  const where = th ? (th.kind === 'group' ? th.title : th.kind === 'agent' ? MS_JB.name : aiWho(th.user)) : '—';
  const rec = s.record, x = s.extracted;
  const Line = ({ from, at, text }) => (
    <div className={'aisd-ln' + (from === MS_ME ? ' me' : '')}>
      <Avatar user={from === MS_ME ? MS_ME : from} size={26}/>
      <div className="aisd-bb"><div className="aisd-who">{aiWho(from)}{at ? <span>{at}</span> : null}</div><div className="aisd-tx">{text}</div></div>
    </div>
  );
  return (<>
      <section className="nt-sec">
        <div className="aisd-meta">
          <div><dt>წყაროს ტიპი</dt><dd>{AI_REC_TI[s.kind] || 'მესენჯერი'}</dd></div>
          <div><dt>{th && th.kind === 'group' ? 'ჯგუფი' : 'საუბარი'}</dt><dd>{where}</dd></div>
          <div><dt>არხი</dt><dd>{MS_LABEL}</dd></div>
          <div><dt>სტატუსი</dt><dd>{s.edited ? <span className="aisd-ok"><Icon n="check" size={12}/>შემოწმებული</span> : 'ელოდება რედაქტირებას'}</dd></div>
        </div>
      </section>
      <section className="nt-sec">
        <div className="aisd-sh">{AI_REC_TI[s.kind] || 'ჩანაწერი'}{rec && rec.dur ? <span>{aiDur(rec.dur)} წთ</span> : null}</div>
        <div className="aisd-rec">
          {!rec ? <p className="aisd-empty">ორიგინალი ჩანაწერი აღარ არის ხელმისაწვდომი.</p>
            : s.kind === 'voice' ? <>
              <div className="aisd-play"><span className="pb"><Icon n="play" size={18}/></span><span className="wv" aria-hidden="true">{Array.from({ length: 36 }, (_, i) => <i key={i} style={{ height: 4 + ((i * 7) % 13) + 'px' }}></i>)}</span><span className="d">{aiDur(rec.dur)}</span></div>
              <div className="aisd-lbl">ტრანსკრიპტი · {aiWho(rec.from)} · {rec.at}</div>
              <blockquote className="aisd-q">{rec.transcript}</blockquote>
            </>
            : s.kind === 'conv' ? <>
              <div className="aisd-lbl">ხმოვანი საუბარი ბონდთან · {((window.VC_MODE_LABEL || {})[rec.mode]) || rec.mode || ''} · {rec.at} · ტრანსკრიპტი</div>
              {(rec.lines || []).map((l, i) => <Line key={i} from={l.from} text={l.text}/>)}
            </>
            : s.kind === 'call' ? <>
              <div className="aisd-lbl">ზარი · {rec.at} · ჩაწერილი · ტრანსკრიპტი</div>
              {rec.lines.map((l, i) => <Line key={i} from={l.from} text={l.text}/>)}
            </>
            : rec.msgs.map((l, i) => <Line key={i} {...l}/>)}
        </div>
      </section>
      {x ? <section className="nt-sec">
        <div className="aisd-sh">რა ამოიღო AI-მ ჩანაწერიდან</div>
        <div className="aisd-meta">
          <div className="full"><dt>სათაური</dt><dd>{x.title}</dd></div>
          <div><dt>შემსრულებელი</dt><dd>{aiWho(x.owner)}</dd></div>
          <div><dt>ვადა</dt><dd>{msFmtD(x.end)}</dd></div>
          <div><dt>პრიორიტეტი</dt><dd>{AI_PRI_KA[x.priority] || x.priority}</dd></div>
          <div><dt>ბიუჯეტი</dt><dd>{x.budget ? x.budget.toLocaleString('ka-GE') + ' ₾' : '—'}</dd></div>
          {x.desc ? <div className="full"><dt>აღწერა</dt><dd>{x.desc}</dd></div> : null}
        </div>
      </section> : null}
  </>);
}

// task card: the source as its own collapsible section (chevron), instead of a link above the title
// თიქეთის დეტალურიდან ახალი AI თიქეთი — თუ ადმინს მენეჯერისთვის „თიქეთის დეტალური“ აქვს მიწერილი.
function AiFromDetail({ t, by }) {
  const [form, setForm] = useStM(false);
  const [who, setWho] = useStM(null);
  const [title, setTitle] = useStM('');
  const [made, setMade] = useStM(null);
  const deny = aiDenyFor(by, 'detail', []);
  const me = userById(by) || {};
  if (deny) return <div className="ai-fd-deny" role="note"><Icon n="ban" size={13}/><span><b>{me.name}:</b> {deny}</span></div>;
  const reach = [by, ...aiReach(by)].map(userById).filter(Boolean);
  const open = () => { setForm(true); setMade(null); setWho(null); setTitle(t.title + ' — შემდეგი ნაბიჯი'); };
  const go = (mode) => {
    const nt = msDetailToTask(t, { title: title.trim() || t.title, owner: who }, by, mode);
    if (nt) { setMade({ uid: nt.uid, mode }); setForm(false); }
  };
  return (
    <div className="ai-fd">
      {made ? <div className="ai-fd-ok" role="status"><Icon n="checkc" size={14}/>{made.mode === 'ticket' ? 'თიქეთი შეიქმნა' : 'დრაფტი შეიქმნა'} · <a href="#" onClick={e => { e.preventDefault(); window.UTMS_NAV({ view: 'task', taskId: made.uid }); }}>{made.uid}</a></div> : null}
      {!form ? (
        <button className="tb-btn outline sm" onClick={open}><Icon n="sparkle" size={13}/> ახალი AI თიქეთი ამ წყაროდან</button>
      ) : (
        <div className="ai-fd-form">
          <div className="ai-fd-l">ვისთვის <small>— ადმინის მიწერილი ადამიანები · {me.name}</small></div>
          <div className="grp-chips" role="radiogroup" aria-label="ადრესატი">
            {reach.map(u => (
              <button key={u.id} type="button" role="radio" aria-checked={who === u.id} className={'grp-chip person ai-fd-p' + (who === u.id ? ' on' : '')} onClick={() => setWho(u.id)}>
                <Avatar user={u}/>{u.id === by ? 'მე' : u.name}
              </button>
            ))}
          </div>
          <label className="ai-fd-l" htmlFor={'aifd-' + t.uid}>სათაური</label>
          <input id={'aifd-' + t.uid} className="ai-fd-in" value={title} onChange={e => setTitle(e.target.value)}/>
          <div className="ai-fd-acts">
            <button className="tb-btn outline sm" disabled={!who} onClick={() => go('draft')} title="დრაფტი — „დრაფტებში“, გათიქეთებამდე"><Icon n="draft" size={13}/> დრაფტის შექმნა</button>
            <button className="tb-btn primary sm" disabled={!who} onClick={() => go('ticket')} title="თიქეთი — პირდაპირ ნაკადში, „შესრულების მოლოდინში“"><Icon n="sparkle" size={13}/> თიქეთის შექმნა</button>
            <button className="tb-btn sm" onClick={() => setForm(false)}>გაუქმება</button>
          </div>
        </div>
      )}
    </div>
  );
}
function AiSourceSection({ t, role }) {
  const [open, setOpen] = useStM(false);
  const by = (roleDefaultsOf(role || 'Administrator') || {}).persona || MS_ME;
  if (!t || !t.aiSource) return null;
  const s = t.aiSource, th = MS.threads[s.thread];
  const where = th ? (th.kind === 'group' ? th.title : (userById(th.user) || {}).name) : '';
  const goMs = () => { MS.pageTid = s.thread; window.UTMS_NAV && window.UTMS_NAV({ view: 'ai', k: Date.now() }); };
  return (
    <section className={'td-sub ai-src' + (open ? ' open' : '')}>
      <button type="button" className="sh ai-src-h" aria-expanded={open} onClick={() => setOpen(!open)}
        title={open ? 'წყაროს ჩაკეცვა' : 'წყაროს გაშლა'}>
        <h4>წყარო</h4>
        <span className="ms-ailbl"><Icon n="sparkle" size={12}/>AI-ით შექმნილი · {MS_LABEL}</span>
        <span className="src">ჯეიმს ბონდი · {AI_SRC_KA[s.kind] || 'მესენჯერიდან'}{where ? ' · ' + where : ''}{s.from ? ' · დეტალურიდან ' + s.from : ''}</span>
        {s.edited ? <span className="ed"><Icon n="check" size={11}/>შემოწმებული / რედაქტირებული</span> : <span className="nw">ელოდება პირველ რედაქტირებას</span>}
        <span className="chev" aria-hidden="true"><Icon n="chevDown" size={16}/></span>
      </button>
      {open && (
        <div className="ai-src-b">
          <AiSourceContent t={t}/>
          <div className="ai-src-f">
            <AiFromDetail t={t} by={by}/>
            {th ? <button className="tb-btn outline sm" onClick={goMs}><Icon n="msg" size={13}/> საუბრის გახსნა მესენჯერში</button> : null}
          </div>
        </div>
      )}
    </section>
  );
}
function AiBadge({ t }) {
  const [open, setOpen] = useStM(false);
  if (!t || !t.aiSource) return null;
  const th = MS.threads[t.aiSource.thread];
  const where = th ? (th.kind === 'group' ? th.title : (userById(th.user) || {}).name) : '';
  return (
    <>
      <button type="button" className="ai-badge" onClick={() => setOpen(true)} title="წყაროს ჩანაწერის ნახვა" aria-haspopup="dialog">
        <span className="ms-ailbl"><Icon n="sparkle" size={12}/>AI-ით შექმნილი · {MS_LABEL}</span>
        <span className="src">ჯეიმს ბონდი · {AI_SRC_KA[t.aiSource.kind] || 'მესენჯერიდან'}{where ? ' · ' + where : ''}</span>
        {t.aiSource.edited ? <span className="ed"><Icon n="check" size={11}/>შემოწმებული / რედაქტირებული</span> : <span className="nw">ელოდება პირველ რედაქტირებას</span>}
        <span className="go">წყაროს ნახვა <Icon n="chev" size={11}/></span>
      </button>
      <AiSourceDrawer t={t} open={open} onClose={() => setOpen(false)}/>
    </>
  );
}

Object.assign(window, { AiMark, AiBadge, AiSourceSection, MessengerPanel, MessengerPage, MessengerTrigger });
