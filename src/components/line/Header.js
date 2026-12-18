import { useLang } from '../../line/i18n';

const Moon = () => <svg viewBox="0 0 24 24" width="16" height="16" aria-hidden="true"><path fill="currentColor" d="M20.4 14.6A8.5 8.5 0 0 1 9.4 3.6a8.5 8.5 0 1 0 11 11Z" /></svg>;
// The marker on the line: a small commuter train, facing the way it is going.
const Train = () => (
  <svg viewBox="0 0 34 17" aria-hidden="true">
    <path d="M2.2 2.5h19.6c2.3 0 4 .9 5.4 2.6l3.6 4.4c1 1.3.2 3-1.4 3H2.2C1.5 12.5 1 12 1 11.3V3.7c0-.7.5-1.2 1.2-1.2Z" fill="#fff" stroke="#0f1b2d" strokeWidth="1.1" />
    <path d="M23.4 4.6h1.7c.7 0 1.3.3 1.7.8l2.3 2.9h-5.7Z" fill="#1d2731" />
    <rect x="4" y="4.6" width="4.6" height="3.4" rx=".7" fill="#1d2731" />
    <rect x="10.6" y="4.6" width="4.6" height="3.4" rx=".7" fill="#1d2731" />
    <rect x="17.2" y="4.6" width="4.2" height="3.4" rx=".7" fill="#1d2731" />
    <path d="M1.6 9.3h28.3l.7.9H1.6Z" fill="#c8412f" />
    <path d="M9 2.5 11 .6h4l2 1.9" fill="none" stroke="#0f1b2d" strokeWidth="1" />
    <circle cx="7" cy="14.2" r="1.9" fill="#0f1b2d" /><circle cx="13" cy="14.2" r="1.9" fill="#0f1b2d" /><circle cx="22.5" cy="14.2" r="1.9" fill="#0f1b2d" />
  </svg>
);
const Sun = () => <svg viewBox="0 0 24 24" width="16" height="16" aria-hidden="true"><circle cx="12" cy="12" r="4.4" fill="currentColor" /><path stroke="currentColor" strokeWidth="2" strokeLinecap="round" d="M12 2.5v2.2M12 19.3v2.2M2.5 12h2.2M19.3 12h2.2M5.3 5.3l1.6 1.6M17.1 17.1l1.6 1.6M5.3 18.7l1.6-1.6M17.1 6.9l1.6-1.6" /></svg>;

export default function Header({ active, markerRef, onList, onDrive, driving, onSummary, night, onNight }) {
  const { t, lang, setLang, STOPS } = useLang();
  return (
    <header className="top">
      <a className="brand" href="#central">Aril Indra</a>
      <nav className="line" aria-label={t('stations')}>
        <span className="dots">
          <span className="line-track" aria-hidden="true"><i ref={markerRef}><Train /></i></span>
          {STOPS.map((s, i) => (
            <a key={s.id} href={`#${s.id}`} title={s.name} aria-current={i === active ? 'step' : undefined}>
              <b /><span className="sr">{s.name}</span>
            </a>
          ))}
        </span>
        <span className="here" aria-hidden="true">{STOPS[active].short || STOPS[active].name}</span>
      </nav>
      <button className="btn small ghost summary-toggle" type="button" onClick={onSummary}>{t('summary')}</button>
      <button className={`btn small${driving ? '' : ' ghost'} drive-toggle`} type="button" onClick={onDrive} aria-pressed={driving}>{driving ? t('exitDrive') : t('drive')}</button>
      <button className="btn small" type="button" onClick={onList}>{t('list')}<span className="wide-only">{t('view')}</span></button>
      <span className="toggles">
        <button className="icon-btn" type="button" onClick={() => setLang(lang === 'en' ? 'id' : 'en')} title={t('lang')} aria-label={t('lang')} lang={lang === 'en' ? 'id' : 'en'}>{t('langShort')}</button>
        <button className="icon-btn needs-3d" type="button" onClick={() => onNight(!night)} title={night ? t('toDay') : t('toNight')} aria-label={night ? t('toDay') : t('toNight')} aria-pressed={night}>{night ? <Sun /> : <Moon />}</button>
      </span>
    </header>
  );
}
