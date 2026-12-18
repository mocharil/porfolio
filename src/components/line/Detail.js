import { useEffect, useRef, useState } from 'react';
import { useLang } from '../../line/i18n';
import useDialog from './useDialog';
import { Logo } from './Stop';
import Stack from './Stack';

// Challenge, role, action, result: the shape a recruiter reads fastest.
function Star({ star }) {
  const { t } = useLang();
  return (
    <section className="star" aria-labelledby="star-title">
      <h3 id="star-title">{t('caseStudy')}</h3>
      <dl>
        {['challenge', 'task', 'action', 'result'].map(k => (
          <div key={k} className={k}><dt>{t(k)}</dt><dd>{star[k]}</dd></div>
        ))}
      </dl>
    </section>
  );
}

// Real quotes only; the list in content.js starts empty and the section stays hidden until it has some.
export function Quotes({ items }) {
  const { t } = useLang();
  if (!items?.length) return null;
  return (
    <section className="quotes">
      <h3>{t('saying')}</h3>
      {items.map(q => (
        <figure key={q.name + q.quote.slice(0, 12)}>
          <blockquote>“{q.quote}”</blockquote>
          <figcaption><strong>{q.name}</strong>{q.role && <span>{q.role}</span>}</figcaption>
        </figure>
      ))}
    </section>
  );
}

// Flow, projects and tools.
function Work({ d }) {
  const { t } = useLang();
  return (
    <>
      {d.flow && (
        <>
          <h3>{d.flowTitle}</h3>
          <ol className="flow">{d.flow.map(f => <li key={f}>{f}</li>)}</ol>
        </>
      )}
      {d.projects && (
        <>
          <h3>{d.projectsTitle || t('workedOn')}</h3>
          <ul className="projects">
            {d.projects.map(p => (
              <li key={p.name}>
                <h4>{p.name}</h4>
                {p.metric && <strong>{p.metric}</strong>}
                <p>{p.text}</p>
              </li>
            ))}
          </ul>
        </>
      )}
      {d.extra && <div className="extra"><h3>{d.extra.title}</h3><p>{d.extra.text}</p></div>}
      {d.stack && <><h3>{t('builtWith')}</h3><Stack items={d.stack} /></>}
    </>
  );
}

// The full story of one station. The scene stays visible beside it.
export default function Detail({ id, onChange, onClose, onAsk }) {
  const { t, STOPS, TESTIMONIALS } = useLang();
  const ref = useDialog(Boolean(id));
  const scroller = useRef(null);
  const [copied, setCopied] = useState(false);
  const i = STOPS.findIndex(s => s.id === id);
  const stop = STOPS[i];
  const d = stop?.detail;
  useEffect(() => { scroller.current?.scrollTo(0, 0); setCopied(false); }, [id]);
  // A link that opens this panel directly, for forwarding to a hiring manager.
  const copy = async () => {
    const url = `${location.origin}${location.pathname}#work/${id}`;
    try { await navigator.clipboard.writeText(url); } catch { window.prompt(t('copyLink'), url); }
    setCopied(true);
  };

  return (
    <dialog ref={ref} className="detail" aria-labelledby="detail-title" onClose={onClose} onClick={e => e.target === ref.current && onClose()}>
      {d && (
        <div className="sheet">
          <div className="sheet-head">
            <span className="code">{stop.code}</span><span>{stop.when}</span>
            <button className="btn small ghost copy" type="button" onClick={copy} aria-live="polite">{copied ? t('copied') : t('copyLink')}</button>
            <button className="btn small ghost" type="button" onClick={onClose}>{t('close')}</button>
          </div>
          <div className="sheet-body" ref={scroller} tabIndex={-1}>
            <div className="title"><h2 id="detail-title">{stop.title || stop.name}</h2>{stop.logo && <Logo {...stop.logo} />}</div>
            {stop.role && <p className="role">{stop.role}</p>}
            <p className="intro">{d.intro}</p>

            {d.star && <Star star={d.star} />}
            <Work d={d} />
            <Quotes items={TESTIMONIALS.filter(q => q.stop === stop.id)} />
            {d.note && <p className="note">{d.note}</p>}

            <div className="row">
              {stop.link && <a className="btn" href={stop.link.href} target="_blank" rel="noopener">{stop.link.label}</a>}
              <button className="btn ghost" type="button" onClick={() => onAsk(stop.ask)}>{t('askThis')}</button>
            </div>
          </div>
          <div className="sheet-foot">
            {i > 1 ? <button type="button" onClick={() => onChange(STOPS[i - 1].id)}>{t('back', { name: STOPS[i - 1].name })}</button> : <span />}
            {i < STOPS.length - 1 && <button type="button" onClick={() => onChange(STOPS[i + 1].id)}>{t('next', { name: STOPS[i + 1].name })}</button>}
          </div>
        </div>
      )}
    </dialog>
  );
}
