import { useLang } from '../../line/i18n';
import Stack from './Stack';

export const Logo = ({ src, alt, w, h }) => <img src={src} alt={alt} width={w} height={h} />;

function Awards({ stop }) {
  const { t } = useLang();
  return (
    <>
      <p className="stat"><strong>{t('first')}</strong><span>{t('galiWin')}</span><Logo src="/line/sectors.svg" alt="Sectors" w={44} h={50} /></p>
      <table>
        <caption className="sr">{t('otherResults')}</caption>
        <tbody>
          {stop.awards.map(a => (
            <tr key={a.name}><td>{a.rank}</td><th scope="row">{a.name} {a.logo && <Logo {...a.logo} />}</th><td>{a.year}</td></tr>
          ))}
        </tbody>
      </table>
    </>
  );
}

export default function Stop({ stop, onDetail }) {
  const { t, ME, STOPS } = useLang();
  const next = STOPS[STOPS.findIndex(s => s.id === stop.id) + 1];
  const { card = {} } = stop;
  return (
    <section className={`stop${stop.last ? ' last' : ''}`} id={stop.id} aria-labelledby={`${stop.id}-title`}>
      <div className="stick">
        <article className={`card${stop.board ? ' board' : ''}${stop.last ? ' wide' : ''}`}>
          <header><span className="code">{stop.code}</span><span>{stop.when}</span></header>
          <div className="body">
            <div className="title"><h2 id={`${stop.id}-title`}>{stop.title || stop.name}</h2>{stop.logo && <Logo {...stop.logo} />}</div>
            {stop.role && <p className="role">{stop.role}</p>}
            {card.stat && <p className="stat"><strong>{card.stat[0]}</strong><span>{card.stat[1]}</span></p>}
            {card.text && <p>{card.text}</p>}
            {card.points && <ul>{card.points.map(p => <li key={p}>{p}</li>)}</ul>}
            {stop.board && <Awards stop={stop} />}
            <Stack items={stop.detail?.stack} compact />
            <div className="row">
              <button className="btn" type="button" onClick={() => onDetail(stop.id)}>{t('seeWork')}</button>
              {stop.last
                ? <><a className="btn ghost" href={ME.cv.href} download={ME.cv.file}>{t('cv')}</a><a className="btn ghost" href={`mailto:${ME.email}`}>{t('emailMe')}</a><a className="btn ghost" href={ME.linkedin} target="_blank" rel="noopener">LinkedIn</a></>
                : <a className="next" href={`#${next.id}`}>{t('next', { name: next.name })}</a>}
            </div>
          </div>
        </article>
      </div>
    </section>
  );
}
