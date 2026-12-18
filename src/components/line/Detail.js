import { useEffect, useRef } from 'react';
import { STOPS } from '../../line/content';
import useDialog from './useDialog';
import { Logo } from './Stop';
import Stack from './Stack';

// Flow, projects and tools.
function Work({ d }) {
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
          <h3>{d.projectsTitle || 'What I worked on'}</h3>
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
      {d.stack && <><h3>Built with</h3><Stack items={d.stack} /></>}
    </>
  );
}

// The full story of one station. The scene stays visible beside it.
export default function Detail({ id, onChange, onClose, onAsk }) {
  const ref = useDialog(Boolean(id));
  const scroller = useRef(null);
  const i = STOPS.findIndex(s => s.id === id);
  const stop = STOPS[i];
  const d = stop?.detail;
  useEffect(() => { scroller.current?.scrollTo(0, 0); }, [id]);

  return (
    <dialog ref={ref} className="detail" aria-labelledby="detail-title" onClose={onClose} onClick={e => e.target === ref.current && onClose()}>
      {d && (
        <div className="sheet">
          <div className="sheet-head">
            <span className="code">{stop.code}</span><span>{stop.when}</span>
            <button className="btn small ghost" type="button" onClick={onClose}>Close</button>
          </div>
          <div className="sheet-body" ref={scroller} tabIndex={-1}>
            <div className="title"><h2 id="detail-title">{stop.title || stop.name}</h2>{stop.logo && <Logo {...stop.logo} />}</div>
            {stop.role && <p className="role">{stop.role}</p>}
            <p className="intro">{d.intro}</p>

            <Work d={d} />
            {d.note && <p className="note">{d.note}</p>}

            <div className="row">
              {stop.link && <a className="btn" href={stop.link.href} target="_blank" rel="noopener">{stop.link.label}</a>}
              <button className="btn ghost" type="button" onClick={() => onAsk(stop.ask)}>Ask about this</button>
            </div>
          </div>
          <div className="sheet-foot">
            {i > 1 ? <button type="button" onClick={() => onChange(STOPS[i - 1].id)}>Back: {STOPS[i - 1].name}</button> : <span />}
            {i < STOPS.length - 1 && <button type="button" onClick={() => onChange(STOPS[i + 1].id)}>Next: {STOPS[i + 1].name}</button>}
          </div>
        </div>
      )}
    </dialog>
  );
}
