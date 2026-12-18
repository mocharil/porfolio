import { STOPS } from '../../line/content';

export default function Header({ active, markerRef, onList, onDrive, driving }) {
  return (
    <header className="top">
      <a className="brand" href="#central">Aril Indra</a>
      <nav className="line" aria-label="Stations">
        <span className="dots">
          <span className="line-track" aria-hidden="true"><i ref={markerRef} /></span>
          {STOPS.map((s, i) => (
            <a key={s.id} href={`#${s.id}`} title={s.name} aria-current={i === active ? 'step' : undefined}>
              <b /><span className="sr">{s.name}</span>
            </a>
          ))}
        </span>
        <span className="here" aria-hidden="true">{STOPS[active].short || STOPS[active].name}</span>
      </nav>
      <button className={`btn small${driving ? '' : ' ghost'} drive-toggle`} type="button" onClick={onDrive} aria-pressed={driving}>{driving ? 'Exit drive' : 'Drive'}</button>
      <button className="btn small" type="button" onClick={onList}>List<span className="wide-only">&nbsp;view</span></button>
    </header>
  );
}
