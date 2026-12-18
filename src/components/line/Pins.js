import { useLang } from '../../line/i18n';

// One pin per station, placed over the 3D scene by the engine. Shown on the map view and while driving.
export default function Pins({ pinRefs, onPick, driving, waitingAt = null }) {
  const { t, STOPS } = useLang();
  return (
    <div className="pins" aria-label={t('stations')}>
      {STOPS.slice(0, -1).map((s, i) => (
        <button
          key={s.id}
          ref={el => { pinRefs.current[i] = el; }}
          className={`pin${waitingAt === i ? ' waiting' : ''}`}
          type="button"
          onClick={() => onPick(i)}
          aria-label={driving ? t('driveTo', { name: s.name }) : t('goTo', { name: s.name })}
        >
          {s.logo ? <img className="pin-logo" src={s.logo.src} alt="" width={22} height={22} /> : s.code && <span className="pin-code">{s.code}</span>}
          <span className="pin-name">{s.short || s.name}</span>
          {waitingAt === i && <span className="pin-flag" aria-label={t('waiting')}>!</span>}
        </button>
      ))}
    </div>
  );
}
