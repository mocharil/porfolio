import { useEffect, useState } from 'react';
import { ME, MISSIONS, STOPS } from '../../line/content';
import MiniMap from './MiniMap';

// One world unit is about three metres. Speed is scaled so the top speed reads 80 km/h.
const kmh = speed => Math.round(Math.abs(speed) * 5);
const metres = units => (units * 3 >= 1000 ? `${(units * 3 / 1000).toFixed(1)} km` : `${Math.round((units * 3) / 10) * 10} m`);

// The driver's controls and dashboard. Keys: W or up to go, S or down to brake, H for the horn.
// The ticket: one stamp per passenger delivered, shown as the logo of the station they asked for.
function Stamps({ step }) {
  return (
    <ol className="stamps" aria-label={`${step} of ${MISSIONS.length} stamps collected`}>
      {MISSIONS.map((m, i) => {
        const stop = STOPS[m.to];
        return <li key={i} className={i < step ? 'got' : ''} title={i < step ? stop.name : 'Not collected yet'}>{stop.logo ? <img src={stop.logo.src} alt="" /> : '★'}</li>;
      })}
    </ol>
  );
}

const RULES = 'Each passenger describes a station without naming it. Stop at the right one to collect a stamp and turn more of the raw-data cargo into gold. Deliver all eight for the golden ticket.';

// Confetti for the golden ticket. Fixed positions, so it looks the same on every render.
const CONFETTI = Array.from({ length: 48 }, (_, i) => ({ left: (i * 37) % 100, delay: ((i * 13) % 20) / 10, color: ['#e3a83c', '#c8412f', '#2f5bea', '#2f9e64', '#ffffff'][i % 5], spin: (i * 47) % 360 }));

function GoldenTicket({ onClose, onReset }) {
  return (
    <div className="ticket-wrap" role="dialog" aria-modal="false" aria-labelledby="ticket-title">
      <div className="confetti" aria-hidden="true">{CONFETTI.map((c, i) => <i key={i} style={{ left: `${c.left}%`, animationDelay: `${c.delay}s`, background: c.color, rotate: `${c.spin}deg` }} />)}</div>
      <div className="ticket">
        <span className="label">The Data Line · Golden ticket</span>
        <h2 id="ticket-title">Every passenger delivered.</h2>
        <p>You matched eight problems to the work that solved them, from reading receipts to running AI agents. The cargo is all gold now, and so is your train.</p>
        <Stamps step={MISSIONS.length} />
        <p className="ticket-note">If this is the kind of work you need, Aril would like to hear from you.</p>
        <div className="row">
          <a className="btn" href={ME.cv.href} download={ME.cv.file}>Download CV</a>
          <a className="btn ghost" href={`mailto:${ME.email}?subject=${encodeURIComponent('Golden ticket from The Data Line')}`}>Email Aril</a>
          <button className="btn ghost" type="button" onClick={onClose}>Keep driving</button>
          <button className="linky" type="button" onClick={onReset}>Play again</button>
        </div>
      </div>
    </div>
  );
}

// The passenger card: an offer, a riddle on board, a delivery, a wrong stop, or the end of the game.
function Passenger({ missions: m, at, onDetail }) {
  const { mission, notice, carrying, step, total } = m;
  const name = i => STOPS[i].short || STOPS[i].name;
  if (notice?.type === 'delivered' && !mission) return <GoldenTicket onClose={m.dismiss} onReset={m.reset} />;
  let body;
  if (notice?.type === 'delivered') {
    const to = STOPS[notice.mission.to], next = mission && mission.from === notice.mission.to;
    body = (
      <>
        <span className="label">Stamp collected · {step} of {total}</span>
        <p>{notice.mission.thanks}</p>
        <p className="gain">{step} of {total} wagons’ worth of cargo is now gold.</p>
        <div className="row">
          <button className="btn small" type="button" onClick={() => onDetail(to.id)}>See the work</button>
          {next && <button className="btn small ghost" type="button" onClick={m.accept}>Take the next passenger</button>}
        </div>
      </>
    );
  } else if (!mission) {
    body = (
      <>
        <span className="label">Golden ticket earned</span>
        <p>All eight passengers delivered. Thanks for riding the whole line.</p>
        <div className="row">
          <a className="btn small" href={ME.cv.href} download={ME.cv.file}>Download CV</a>
          <button className="btn small ghost" type="button" onClick={m.reset}>Play again</button>
        </div>
      </>
    );
  } else if (notice?.type === 'wrong') {
    body = <><span className="label">Not this station</span><p>Hint: {notice.mission.hint}</p></>;
  } else if (carrying) {
    body = <><span className="label">Passenger on board · find their station</span><p>“{mission.ask}”</p><details><summary>Need a hint?</summary><p>{mission.hint}</p></details></>;
  } else if (at === mission.from) {
    body = (
      <>
        <span className="label">A passenger wants a ride</span>
        <p>“{mission.ask}”</p>
        {step === 0 && <p className="rules">{RULES}</p>}
        <div className="row"><button className="btn small" type="button" onClick={m.accept}>Take passenger</button></div>
      </>
    );
  } else {
    body = (
      <>
        <span className="label">Passenger quest · {step} of {total}</span>
        <p>Someone is waiting at <strong>{name(mission.from)}</strong>, marked with ! on the map. Stop there to pick them up.</p>
        {step === 0 && <p className="rules">{RULES}</p>}
      </>
    );
  }
  return <div className={`mission${notice ? ` ${notice.type}` : ''}`} role="status">{body}<Stamps step={step} /></div>;
}

export default function DriveHud({ state, api, onDetail, onExit, autoOpen, onAutoOpen, missions }) {
  const { speed = 0, at = null, next, toNext = 0, auto = null, visited = [] } = state || {};
  const here = at !== null ? STOPS[at] : null, ahead = next ? STOPS[next] : null, total = STOPS.length - 2;
  const [bigMap, setBigMap] = useState(false);
  useEffect(() => {
    const onKey = e => { if (e.key.toLowerCase() === 'm' && !e.target.closest?.('input, textarea, select, dialog')) setBigMap(v => !v); };
    addEventListener('keydown', onKey);
    return () => removeEventListener('keydown', onKey);
  }, []);
  const stamped = MISSIONS.slice(0, missions.step).map(m => m.to);
  const hold = value => ({
    onPointerDown: e => { e.currentTarget.setPointerCapture(e.pointerId); api()?.setThrottle(value); },
    onPointerUp: () => api()?.setThrottle(0),
    onPointerCancel: () => api()?.setThrottle(0),
    onKeyDown: e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); api()?.setThrottle(value); } },
    onKeyUp: () => api()?.setThrottle(0),
  });

  return (
    <div className="hud" role="region" aria-label="Driving controls">
      <div className="dash">
        <div className="gauge" aria-live="off"><strong>{kmh(speed)}</strong><span>km/h{speed < -0.05 ? ', reverse' : ''}</span></div>
        <div className="route">
          <span className="label">{auto !== null ? 'Autopilot to' : 'Next station'}</span>
          <strong className="with-logo">{ahead?.logo && <img src={ahead.logo.src} alt="" width={20} height={20} />}{ahead ? (ahead.short || ahead.name) : 'Aril Central'}</strong>
          <span>{metres(toNext)}</span>
        </div>
        <div className="sorted">
          <span className="label">Passengers delivered</span>
          <strong>{missions.step} / {missions.total}</strong>
          <span className="meter" aria-hidden="true"><i style={{ width: `${(missions.step / missions.total) * 100}%` }} /></span>
          <span>{visited.length} of {total} stations visited</span>
        </div>
      </div>

      <Passenger missions={missions} at={at} onDetail={onDetail} />
      <MiniMap api={api} dash={state || {}} waitingAt={missions.waitingAt} stamped={stamped} big={bigMap} onBig={setBigMap} onPick={i => { api()?.driveTo(i); setBigMap(false); }} />

      {here && (
        <div className="arrival" role="status">
          {here.logo ? <img className="arrival-logo" src={here.logo.src} alt={here.logo.alt} /> : <span className="code">{here.code}</span>}
          <div><strong>{here.name}</strong><span>{here.role || here.when}</span></div>
          <button className="btn small" type="button" onClick={() => onDetail(here.id)}>See the work</button>
        </div>
      )}

      <div className="controls">
        <label className="sr" htmlFor="drive-to">Drive to a station</label>
        <select id="drive-to" className="pick" value="" onChange={e => { api()?.driveTo(Number(e.target.value)); e.target.blur(); }}>
          <option value="" disabled>Drive to…</option>
          {STOPS.slice(1, -1).map((s, i) => <option key={s.id} value={i + 1}>{s.code} {s.name}</option>)}
        </select>
        <button className="btn ghost pad" type="button" {...hold(-1)}>Brake</button>
        <button className="btn pad go" type="button" {...hold(1)}>Go</button>
        <button className="btn ghost small" type="button" onClick={() => api()?.horn()}>Horn</button>
        <button className="btn ghost small map-toggle" type="button" onClick={() => setBigMap(v => !v)} aria-expanded={bigMap}>Map</button>
        <button className="btn ghost small auto" type="button" aria-pressed={autoOpen} onClick={() => onAutoOpen(!autoOpen)} title="Open a station's details when the train stops there">Auto details: {autoOpen ? 'on' : 'off'}</button>
        <button className="btn ghost small" type="button" onClick={onExit}>Exit</button>
      </div>
      <p className="hint">Hold <kbd>W</kbd> to go and <kbd>S</kbd> to brake, <kbd>H</kbd> for the horn. <kbd>M</kbd> for the map. Drag to look around, scroll to zoom, or pick a station to drive there.</p>
    </div>
  );
}
