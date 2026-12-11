// ============ ONBOARDING TOUR (M22/M23) ============
// Welcome ეკრანი + spotlight ტური. მობაილზე ბარათი ფურცლად ეწყობა.
const { useState: useStateO, useEffect: useEffectO, useCallback: useCallbackO } = React;

const OB_KEY = 'utms.onboarded.v1';
const obDone = () => { try { return localStorage.getItem(OB_KEY) === '1'; } catch (e) { return true; } };
const obSetDone = () => { try { localStorage.setItem(OB_KEY, '1'); } catch (e) {} };

const OB_WELCOME = {
  hero: true,
  eyebrow: 'სასწავლო უნივერსიტეტი · UTMS',
  title: 'მოგესალმებით, თამარ',
  lead: 'ეს უნივერსიტეტის ამოცანების სამუშაო სივრცეა. დავალებები, ვადები და დამტკიცებები ერთ ადგილას იყრის თავს — ელფოსტის ძაფებისა და ცალკეული ფაილების გარეშე.',
  feats: [
    { i: 'folder', t: 'ერთი ნაკადი', d: 'დრაფტი → რევიზია → დამტკიცება. სტატუსი ყოველთვის ხილულია და ვერსია არ იკარგება.' },
    { i: 'clock', t: 'ვადები ერთ მონაცემზე', d: 'კალენდარი და Gantt ერთსა და იმავე ჩანაწერს კითხულობს — შეცვლი ერთგან, განახლდება ყველგან.' },
    { i: 'sparkle', t: 'AI ასისტენტი', d: '„მაჩვენე ვადაგადაცილებული ამოცანები ადმინისტრაციაში“ — და ის შესრულდება.' },
  ],
  meta: '6 ნაბიჯი · დაახლოებით 40 წამი',
};

const OB_STEPS = [
  {
    sel: ['.app-side .rail-item', '.tb-burger'],
    title: 'ნავიგაცია',
    body: 'მარცხენა პანელი აერთიანებს ყველა სამუშაო სივრცეს — ამოცანები, პროექტები, კალენდარი, არქივი. ვიწრო ეკრანზე მენიუს ღილაკით იხსნება.',
    place: 'right',
  },
  {
    sel: ['.tb-search', '.tb-search-wrap'],
    title: 'გლობალური ძიება',
    body: 'ერთი ველიდან მოძებნე ამოცანა, პროექტი ან ადამიანი. კლავიატურით — ⌘K ან Ctrl+K.',
    place: 'below',
  },
  {
    sel: ['.tb-notif'],
    title: 'შეტყობინებები',
    body: 'ციფრი ზარზე წაუკითხავების რაოდენობაა. ჩანაწერზე დაჭერა გადაგიყვანს ამოცანაზე და წაკითხულად მონიშნავს.',
    place: 'below',
  },
  {
    sel: ['.topbar .tb-btn.icon.primary'],
    title: 'ახალი ამოცანა',
    body: 'შექმნა იწყება დრაფტით — ის „პროექტებში“ ჩნდება და დამტკიცებამდე იქ რჩება.',
    place: 'below',
  },
  {
    sel: ['.ai-trigger'],
    title: 'AI ასისტენტი',
    body: 'სისტემის ყველა მოქმედება საუბრითაც შესრულებადია — ფილტრი, ანგარიში, ამოცანის შექმნა.',
    place: 'above',
  },
  {
    sel: ['.tb-role', '.side-foot'],
    title: 'როლი და წვდომა',
    body: 'აქ იცვლება როლი. თითოეული როლი სხვა უფლებებს ხსნის — სცადე და ნახავ, როგორ იცვლება ეკრანები.',
    place: 'below',
  },
];

function Onboarding({ onDone, onToast }) {
  const [i, setI] = useStateO(-1); // -1 = welcome
  const [rect, setRect] = useStateO(null);
  const hero = i < 0;
  const step = hero ? null : OB_STEPS[i];
  const last = i === OB_STEPS.length - 1;

  const measure = useCallbackO(() => {
    if (!step) { setRect(null); return; }
    let el = null;
    for (const s of step.sel) {
      const c = document.querySelector(s);
      if (!c) continue;
      const r = c.getBoundingClientRect();
      // სამიზნე მხოლოდ მაშინ ითვლება, თუ ნამდვილად ჩანს — მობაილზე sidebar
      // off-canvas-ია (left ≈ −283) და ring ეკრანს გარეთ გადიოდა
      if (r.width > 4 && r.height > 4 && r.right > 4 && r.bottom > 4 && r.left < window.innerWidth - 4 && r.top < window.innerHeight - 4) { el = c; break; }
    }
    if (!el) { setRect(null); return; }
    const r = el.getBoundingClientRect();
    setRect({ t: r.top, l: r.left, w: r.width, h: r.height });
  }, [i]);

  useEffectO(() => {
    measure();
    const id = setTimeout(measure, 120);
    window.addEventListener('resize', measure);
    window.addEventListener('scroll', measure, true);
    return () => { clearTimeout(id); window.removeEventListener('resize', measure); window.removeEventListener('scroll', measure, true); };
  }, [measure]);

  const finish = (skipped) => {
    obSetDone();
    onDone();
    if (!skipped) onToast && onToast('ტური დასრულდა — ხელახლა გახსნა: პარამეტრები → ჩემი პროფილი');
  };

  useEffectO(() => {
    const h = (e) => {
      if (e.key === 'Escape') { e.preventDefault(); finish(true); }
      else if (e.key === 'ArrowRight' || e.key === 'Enter') { e.preventDefault(); last ? finish(false) : setI(i + 1); }
      else if (e.key === 'ArrowLeft' && i > -1) { e.preventDefault(); setI(i - 1); }
    };
    window.addEventListener('keydown', h);
    return () => window.removeEventListener('keydown', h);
  }, [i, last]);

  const narrow = window.matchMedia('(max-width:820px)').matches;
  // მობაილზე ბარათი ქვედა ფურცელია — მაგრამ თუ სამიზნე ეკრანის ქვედა ნახევარშია
  // (FAB, AI ღილაკი), ფურცელი თავად დაფარავდა მას; ასეთ შემთხვევაში ზემოთ ადის
  const flip = narrow && !!rect && rect.t > window.innerHeight * 0.42;
  let cardStyle = {};
  if (!hero && !narrow && rect) {
    const CW = 332, GAP = 16;
    let top, left;
    if (step.place === 'right') { top = rect.t; left = rect.l + rect.w + GAP; }
    else if (step.place === 'above') { top = rect.t - 200 - GAP; left = rect.l + rect.w / 2 - CW / 2; }
    else { top = rect.t + rect.h + GAP; left = rect.l + rect.w / 2 - CW / 2; }
    left = Math.max(16, Math.min(left, window.innerWidth - CW - 16));
    top = Math.max(16, Math.min(top, window.innerHeight - 232));
    cardStyle = { top: Math.round(top), left: Math.round(left), width: CW };
  }

  const w = OB_WELCOME;

  return (
    <div className="ob-root" role="dialog" aria-modal="true" aria-label={hero ? 'მოგესალმებით — UTMS' : 'ონბორდინგი — ' + step.title}>
      <div className={'ob-scrim' + (hero ? ' deep' : '')} onClick={() => finish(true)}/>
      {!hero && rect && (
        <div className="ob-ring" style={{ transform: `translate(${Math.round(rect.l) - 6}px, ${Math.round(rect.t) - 6}px)`, width: Math.round(rect.w) + 12, height: Math.round(rect.h) + 12 }} aria-hidden="true"/>
      )}

      {hero ? (
        <div className="ob-hero">
          <span className="ob-mark" aria-hidden="true">
            <svg viewBox="0 0 100 100" width="34" height="34"><rect width="100" height="100" rx="26" fill="#F2AE1F"/><g fill="none" stroke="#fff" strokeWidth="8" strokeLinecap="round" strokeLinejoin="round"><path d="M32 52l18-14 18 14"/><path d="M32 70l18-14 18 14"/></g></svg>
          </span>
          <span className="ob-eyebrow">{w.eyebrow}</span>
          <h2>{w.title}</h2>
          <p className="ob-lead">{w.lead}</p>
          <ul className="ob-feats">
            {w.feats.map(f => (
              <li key={f.t}>
                <span className="ob-fi" aria-hidden="true"><Icon n={f.i} size={16}/></span>
                <span className="ob-ft"><b>{f.t}</b><span>{f.d}</span></span>
              </li>
            ))}
          </ul>
          <div className="ob-hfoot">
            <span className="ob-meta">{w.meta}</span>
            <div className="ob-btns">
              <button className="ob-b back" onClick={() => finish(true)}>მოგვიანებით</button>
              <button className="ob-b go" onClick={() => setI(0)}>ტურის დაწყება <Icon n="arrow" size={14}/></button>
            </div>
          </div>
          <span className="ob-keys">← → ნაბიჯებისთვის · Esc გამოსვლისთვის</span>
        </div>
      ) : (
        <div className={'ob-card' + (narrow ? (flip ? ' sheet top' : ' sheet') : '')} style={cardStyle}>
          <div className="ob-top">
            <span className="ob-step">ნაბიჯი {i + 1} / {OB_STEPS.length}</span>
            <button className="ob-skip" onClick={() => finish(true)}>გამოტოვება</button>
          </div>
          <h3>{step.title}</h3>
          <p>{step.body}</p>
          <div className="ob-foot">
            <div className="ob-dots" aria-hidden="true">
              {OB_STEPS.map((s, k) => <span key={k} className={k === i ? 'on' : (k < i ? 'past' : '')}/>)}
            </div>
            <div className="ob-btns">
              <button className="ob-b back" onClick={() => setI(i - 1)}>უკან</button>
              <button className="ob-b go" onClick={() => last ? finish(false) : setI(i + 1)}>{last ? 'დასრულება' : 'შემდეგი'}</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

Object.assign(window, { Onboarding, obDone, OB_KEY });
