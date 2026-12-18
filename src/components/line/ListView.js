import { useLang } from '../../line/i18n';
import useDialog from './useDialog';
import { Quotes } from './Detail';

// The whole portfolio as plain text: quick to scan, works without 3D, readable by search engines.
export default function ListView({ open, onClose }) {
  const { t, ME, STOPS, TESTIMONIALS, EDUCATION, CERTIFICATIONS } = useLang();
  const ref = useDialog(open);
  const work = STOPS.filter(s => s.detail);
  return (
    <dialog ref={ref} className="list" aria-labelledby="list-title" onClose={onClose} onClick={e => e.target === ref.current && onClose()}>
      <div className="list-in">
        <div className="list-head">
          <h2 id="list-title">{ME.name}</h2>
          <button className="btn small" type="button" onClick={onClose}>{t('close')}</button>
        </div>
        <p className="lead">{t('listLead')}</p>
        <p><a href={`mailto:${ME.email}`}>{ME.email}</a>, <a href={ME.linkedin} target="_blank" rel="noopener">LinkedIn</a>, <a href={ME.github} target="_blank" rel="noopener">GitHub</a></p>
        <p><a className="btn small" href={ME.cv.href} download={ME.cv.file}>{t('cvPdf')}</a></p>
        {work.map(s => (
          <section key={s.id}>
            <h3>{s.logo && <img src={s.logo.src} alt="" loading="lazy" />}{s.last ? s.detail.projectsTitle : s.company || s.title || s.name}<span>{s.last ? '' : s.when}</span></h3>
            {s.role && <p className="role">{s.role}</p>}
            {s.detail.star && <p className="result"><b>{t('result')}:</b> {s.detail.star.result}</p>}
            <ul>{s.detail.projects.map(p => <li key={p.name}><b>{p.name}{p.metric && `, ${p.metric}`}.</b> {p.text}</li>)}</ul>
            {s.detail.stack && <p className="tools"><b>{t('builtWithColon')}</b> {s.detail.stack.join(', ')}</p>}
          </section>
        ))}
        {EDUCATION.length > 0 && (
          <section><h3>{t('education')}</h3><ul>{EDUCATION.map(e => <li key={e.school}><b>{e.school}.</b> {e.degree}{e.years && `, ${e.years}`}</li>)}</ul></section>
        )}
        {CERTIFICATIONS.length > 0 && (
          <section><h3>{t('certifications')}</h3><ul>{CERTIFICATIONS.map(c => <li key={c.name}><b>{c.href ? <a href={c.href} target="_blank" rel="noopener">{c.name}</a> : c.name}.</b> {c.issuer}{c.year && `, ${c.year}`}</li>)}</ul></section>
        )}
        <Quotes items={TESTIMONIALS} />
      </div>
    </dialog>
  );
}
