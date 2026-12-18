import { useState } from 'react';
import { useLang } from '../../line/i18n';
import useDialog from './useDialog';
import Stack from './Stack';
import { Quotes } from './Detail';

// The recruiter's view: who, what impact, which roles, how to reach me. Every number opens its proof.
export default function Summary({ open, onClose, onOpen }) {
  const { t, ME, STOPS, SUMMARY, TESTIMONIALS, EDUCATION, CERTIFICATIONS } = useLang();
  const ref = useDialog(open);
  const [copied, setCopied] = useState(false);
  const now = STOPS[1];
  const jobs = STOPS.filter(s => s.company && s.id !== 'gali');
  const years = new Date().getFullYear() - SUMMARY.since;
  const go = id => { onClose(); onOpen(id); };
  const copy = async () => {
    const url = `${location.origin}${location.pathname}#summary`;
    try { await navigator.clipboard.writeText(url); } catch { window.prompt(t('copyLink'), url); }
    setCopied(true);
  };

  return (
    <dialog ref={ref} className="summary" aria-labelledby="summary-title" onClose={() => { setCopied(false); onClose(); }} onClick={e => e.target === ref.current && onClose()}>
      <div className="sum-in">
        <div className="sum-head">
          <span className="label">{t('sumLabel')}</span>
          <button className="btn small ghost" type="button" onClick={copy} aria-live="polite">{copied ? t('copied') : t('copyLink')}</button>
          <button className="btn small ghost" type="button" onClick={onClose}>{t('close')}</button>
        </div>

        <div className="sum-who">
          <div>
            <h2 id="summary-title">{ME.name}</h2>
            <p className="sum-role">{now.role} · {now.company}</p>
            <p className="sum-meta"><span>{ME.location}</span><span>{t('yearsIn', { n: years })}</span></p>
          </div>
          {now.logo && <img src={now.logo.src} alt={now.logo.alt} width={now.logo.w} height={now.logo.h} />}
        </div>
        <p className="sum-headline">{SUMMARY.headline}</p>
        <div className="row">
          <a className="btn" href={ME.cv.href} download={ME.cv.file}>{t('cv')}</a>
          <a className="btn ghost" href={`mailto:${ME.email}`}>{t('emailMe')}</a>
          <a className="btn ghost" href={ME.linkedin} target="_blank" rel="noopener">LinkedIn</a>
        </div>

        <h3>{t('impact')}</h3>
        <ul className="sum-impact">
          {SUMMARY.impact.map(m => {
            const stop = STOPS.find(s => s.id === m.stop);
            return (
              <li key={m.label}>
                <button type="button" onClick={() => go(m.stop)} title={t('openStation', { name: stop.name })}>
                  <strong>{m.value}</strong><span>{m.label}</span>
                </button>
              </li>
            );
          })}
        </ul>

        <div className="sum-cols">
          <section>
            <h3>{t('career')}</h3>
            <ol className="sum-career">
              {jobs.map(s => (
                <li key={s.id}>
                  <button type="button" onClick={() => go(s.id)}>
                    {s.logo ? <img src={s.logo.src} alt="" width={28} height={28} /> : <i />}
                    <span><strong>{s.company}</strong><em>{s.role}</em></span>
                    <time>{s.when}</time>
                  </button>
                </li>
              ))}
            </ol>
          </section>
          <section>
            <h3>{t('strengths')}</h3>
            <ul className="sum-strengths">{SUMMARY.strengths.map(x => <li key={x}>{x}</li>)}</ul>
            <h3>{t('tools')}</h3>
            <Stack items={SUMMARY.tools} />
            <h3>{t('education')}</h3>
            <p className="sum-edu">{SUMMARY.background}</p>
            {EDUCATION.length > 0 && <ul className="sum-strengths">{EDUCATION.map(e => <li key={e.school}><b>{e.school}</b>, {e.degree}{e.years && ` (${e.years})`}</li>)}</ul>}
            {CERTIFICATIONS.length > 0 && (
              <>
                <h3>{t('certifications')}</h3>
                <ul className="sum-strengths">{CERTIFICATIONS.map(c => <li key={c.name}><b>{c.name}</b>, {c.issuer}{c.year && ` (${c.year})`}</li>)}</ul>
              </>
            )}
          </section>
        </div>

        <Quotes items={TESTIMONIALS.slice(0, 3)} />
        <p className="sum-foot"><button className="linky" type="button" onClick={onClose}>{t('fullStory')}</button></p>
      </div>
    </dialog>
  );
}
