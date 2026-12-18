// UTMS — შეტყობინებების გვერდი: ყველა მოვლენა, ფილტრი, დღეების მიხედვით დაჯგუფება
const { useState: useStateNt } = React;
const NT_DAYS = ['დღეს', 'გუშინ', 'ამ კვირაში', 'ადრე'];

const NotificationsView = ({ onNav, onToast }) => {
  const [readIds, markRead, unmarkRead] = useNotifRead();
  const [tab, setTab] = useStateNt('all');
  const [kind, setKind] = useStateNt('all');
  const [q, setQ] = useStateNt('');
  const NOTIFS = window.utmsNotifs ? utmsNotifs() : window.NOTIFS; // + shared-access events of the current user
  const isNew = (n) => readIds.indexOf(n.id) < 0;
  const unread = NOTIFS.filter(isNew);
  const ql = q.trim().toLowerCase();
  const rows = NOTIFS.filter(n => (tab === 'all' || isNew(n)) && (kind === 'all' || n.kind === kind)
    && (!ql || (n.b + ' ' + n.tx).toLowerCase().includes(ql)));
  const kinds = Object.keys(NOTIF_KINDS).filter(k => NOTIFS.some(n => n.kind === k));
  const markAll = () => { markRead(NOTIFS.map(n => n.id)); onToast && onToast('ყველა შეტყობინება წაკითხულად მოინიშნა'); };
  return (
    <div>
      <div className="page-head">
        <div>
          <h1>შეტყობინებები</h1>
          <div className="sub">{NOTIFS.length} შეტყობინება · {unread.length ? unread.length + ' წაუკითხავი' : 'ყველა წაკითხულია'}</div>
        </div>
        <div className="actions">
          <div className="tabs" role="group" aria-label="შეტყობინებების ხედი">
            <button className="tab" aria-pressed={tab === 'all'} onClick={() => setTab('all')}>ყველა {NOTIFS.length}</button>
            <button className="tab" aria-pressed={tab === 'unread'} onClick={() => setTab('unread')}>წაუკითხავი {unread.length}</button>
          </div>
          <button className="tb-btn outline" disabled={!unread.length} onClick={markAll}><Icon n="check" size={13}/> ყველას წაკითხულად</button>
        </div>
      </div>

      <div className="filter-bar">
        <div className="ar-search">
          <Icon n="search" size={14}/>
          <label className="sr-only" htmlFor="nt-q">ძებნა შეტყობინებებში</label>
          <input id="nt-q" value={q} onChange={e => setQ(e.target.value)} placeholder="ძებნა — ავტორი, ID, ტექსტი"/>
        </div>
        <button className={'f-btn' + (kind === 'all' ? ' has-value' : '')} onClick={() => setKind('all')}>ყველა ტიპი</button>
        {kinds.map(k => (
          <button key={k} className={'f-btn' + (kind === k ? ' has-value' : '')} onClick={() => setKind(k)}>
            <Icon n={NOTIF_KINDS[k].i} size={13}/> {NOTIF_KINDS[k].l}
          </button>
        ))}
      </div>

      {rows.length === 0 ? (
        <div className="dr-empty">
          <Icon n="bell" size={22}/>
          <b>{!NOTIFS.length ? 'შეტყობინებები ჯერ არ არის' : tab === 'unread' && !ql && kind === 'all' ? 'წაუკითხავი შეტყობინება არ არის' : 'ვერაფერი მოიძებნა'}</b>
          <span>{!NOTIFS.length ? 'როცა ამოცანაზე დაგნიშნავენ, გახსენებენ ან ვადა მოახლოვდება — მოვლენა აქ და ზარში გამოჩნდება.' : tab === 'unread' && !ql && kind === 'all' ? 'ყველაფერი ნანახია — ახალი მოვლენები აქ და ზარში გამოჩნდება.' : 'შეცვალე ფილტრი ან საძიებო სიტყვა.'}</span>
        </div>
      ) : NT_DAYS.map(d => {
        const list = rows.filter(n => n.day === d);
        if (!list.length) return null;
        return (
          <section key={d} className="nt-day">
            <h2 className="nt-day-h">{d}<span>{list.length}</span></h2>
            <div className="nt-list">
              {list.map(n => {
                const k = NOTIF_KINDS[n.kind] || NOTIF_KINDS.update;
                const nw = isNew(n);
                return (
                  <div key={n.id} className={'nt-row' + (nw ? ' unread' : '')}>
                    <button className="nt-main" onClick={() => { markRead([n.id]); onNav(n.go || { view: 'task', taskId: n.taskId }); }}>
                      <span className="av" style={{ background: n.color }} aria-hidden="true">{n.av}</span>
                      <span className="tx"><span className="ln"><b>{n.b}</b> {n.tx}</span>
                        <span className="meta"><span className="kd"><Icon n={k.i} size={11}/> {k.l}</span><span>{n.t}</span></span>
                      </span>
                    </button>
                    {n.act && window.ShNotifActs && <ShNotifActs n={n} onToast={onToast}/>}
                    <button className="nt-tog" onClick={() => nw ? markRead([n.id]) : unmarkRead([n.id])}
                      aria-label={nw ? 'წაკითხულად მონიშვნა' : 'წაუკითხავად მონიშვნა'} data-tip={nw ? 'წაკითხულად' : 'წაუკითხავად'}>
                      <span className={'d' + (nw ? ' on' : '')}/>
                    </button>
                  </div>
                );
              })}
            </div>
          </section>
        );
      })}
    </div>
  );
};

Object.assign(window, { NotificationsView });
