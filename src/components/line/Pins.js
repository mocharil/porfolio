import { STOPS } from '../../line/content';

// One pin per station, placed over the 3D scene by the engine. Shown on the map view and while driving.
export default function Pins({ pinRefs, onPick, driving, waitingAt = null }) {
  return (
    <div className="pins" aria-label="Stations on the map">
      {STOPS.slice(0, -1).map((s, i) => (
        <button
          key={s.id}
          ref={el => { pinRefs.current[i] = el; }}
          className={`pin${waitingAt === i ? ' waiting' : ''}`}
          type="button"
          onClick={() => onPick(i)}
          aria-label={driving ? `Drive to ${s.name}` : `Go to ${s.name}`}
        >
          {s.logo ? <img className="pin-logo" src={s.logo.src} alt="" width={22} height={22} /> : s.code && <span className="pin-code">{s.code}</span>}
          <span className="pin-name">{s.short || s.name}</span>
          {waitingAt === i && <span className="pin-flag" aria-label="Passenger waiting">!</span>}
        </button>
      ))}
    </div>
  );
}
