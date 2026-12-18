import { ME, STOPS } from '../../line/content';
import useDialog from './useDialog';

// The whole portfolio as plain text: quick to scan, works without 3D, readable by search engines.
export default function ListView({ open, onClose }) {
  const ref = useDialog(open);
  const work = STOPS.filter(s => s.detail);
  return (
    <dialog ref={ref} className="list" aria-labelledby="list-title" onClose={onClose} onClick={e => e.target === ref.current && onClose()}>
      <div className="list-in">
        <div className="list-head">
          <h2 id="list-title">{ME.name}</h2>
          <button className="btn small" type="button" onClick={onClose}>Close</button>
        </div>
        <p className="lead">AI Lead. Physics background, working in data and AI since 2018.</p>
        <p><a href={`mailto:${ME.email}`}>{ME.email}</a>, <a href={ME.linkedin} target="_blank" rel="noopener">LinkedIn</a>, <a href={ME.github} target="_blank" rel="noopener">GitHub</a></p>
        <p><a className="btn small" href={ME.cv.href} download={ME.cv.file}>Download CV (PDF)</a></p>
        {work.map(s => (
          <section key={s.id}>
            <h3>{s.logo && <img src={s.logo.src} alt="" loading="lazy" />}{s.last ? s.detail.projectsTitle : s.company || s.title || s.name}<span>{s.last ? '' : s.when}</span></h3>
            {s.role && <p className="role">{s.role}</p>}
            <ul>{s.detail.projects.map(p => <li key={p.name}><b>{p.name}{p.metric && `, ${p.metric}`}.</b> {p.text}</li>)}</ul>
            {s.detail.stack && <p className="tools"><b>Built with:</b> {s.detail.stack.join(', ')}</p>}
          </section>
        ))}
      </div>
    </dialog>
  );
}
