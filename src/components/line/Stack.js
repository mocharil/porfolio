import { iconFor, initials } from '../../line/stack';

function Mark({ name }) {
  const src = iconFor(name);
  return src
    ? <img src={src} alt="" width={64} height={64} loading="lazy" />
    : <i aria-hidden="true">{initials(name)}</i>;
}

// The tools used at one company. "compact" shows icons only, for the card.
export default function Stack({ items, compact, max = 8 }) {
  if (!items?.length) return null;
  if (compact) {
    const shown = items.slice(0, max), more = items.length - shown.length;
    return (
      <>
        <p className="sr">Built with {items.join(', ')}</p>
        <ul className="stack mini" aria-hidden="true">
          {shown.map(n => <li key={n} title={n}><Mark name={n} /></li>)}
          {more > 0 && <li className="more">+{more}</li>}
        </ul>
      </>
    );
  }
  return <ul className="stack">{items.map(n => <li key={n}><Mark name={n} />{n}</li>)}</ul>;
}
