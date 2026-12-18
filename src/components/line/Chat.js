import { useEffect, useRef, useState } from 'react';
import dynamic from 'next/dynamic';
import { ME, STOPS } from '../../line/content';

const Markdown = dynamic(() => import('react-markdown'));
const common = new Set('what which when where does did how the and for with his her their aril about work worked working was were are has have who why from this that you can'.split(' '));

// When the assistant is offline, point to the station that matches the question best.
function closestStop(question) {
  const words = question.toLowerCase().match(/[a-z0-9]{3,}/g)?.filter(w => !common.has(w)) || [];
  let best = null, top = 0;
  for (const s of STOPS.filter(x => x.detail)) {
    const title = `${s.name} ${s.company || ''} ${s.role || ''}`.toLowerCase(), body = JSON.stringify(s.detail).toLowerCase();
    const score = words.reduce((n, w) => n + (title.includes(w) ? 5 : 0) + (body.includes(w) ? 1 : 0), 0);
    if (score > top) { top = score; best = s; }
  }
  return best;
}

export default function Chat({ open, setOpen, active, question, onDetail }) {
  const [log, setLog] = useState([]);
  const [text, setText] = useState('');
  const [busy, setBusy] = useState(false);
  const input = useRef(null), end = useRef(null), handled = useRef(null);
  const suggestions = [STOPS[active].ask, 'What is Aril best at?', 'How can I contact Aril?'].filter(Boolean).slice(0, 3);

  async function send(q) {
    const value = q.trim();
    if (!value || busy) return;
    setText(''); setBusy(true);
    setLog(l => [...l, { me: true, text: value }]);
    try {
      const res = await fetch('/api/chat', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ question: value }) });
      const data = await res.json();
      if (!res.ok || !data.answer) throw new Error(data.error || 'No answer');
      setLog(l => [...l, { text: String(data.answer) }]);
    } catch {
      const stop = closestStop(value);
      setLog(l => [...l, stop
        ? { text: `The assistant is offline right now, but this page has an answer. ${stop.detail.intro}`, stop }
        : { text: `The assistant is offline right now. You can email Aril at ${ME.email}.` }]);
    } finally {
      setBusy(false);
    }
  }

  useEffect(() => { if (open) input.current?.focus(); }, [open]);
  useEffect(() => { end.current?.scrollIntoView({ block: 'end' }); }, [log, busy]);
  // A question sent from a detail panel arrives as { text } and is asked once.
  useEffect(() => {
    if (question && handled.current !== question) { handled.current = question; send(question.text); }
  });

  if (!open) return <button className="chat-open btn" type="button" onClick={() => setOpen(true)}>Ask my AI assistant</button>;
  return (
    <aside className="chat" aria-label="Ask about Aril" onKeyDown={e => e.key === 'Escape' && setOpen(false)}>
      <div className="chat-head"><h2>Ask my AI assistant</h2><button className="btn small ghost" type="button" onClick={() => setOpen(false)}>Close</button></div>
      <div className="chat-log" aria-live="polite">
        <p className="bot">Hi, I am the AI that drives this train. Ask me about Aril’s work. I can be wrong, so check anything important.</p>
        {log.map((m, i) => (
          <div key={i} className={m.me ? 'me' : 'bot'}>
            {m.me ? m.text : <Markdown>{m.text}</Markdown>}
            {m.stop && <button className="linky" type="button" onClick={() => onDetail(m.stop.id)}>Open {m.stop.name}</button>}
          </div>
        ))}
        {busy && <p className="bot typing">Checking the line…</p>}
        {log.length === 0 && <div className="chips">{suggestions.map(s => <button key={s} type="button" onClick={() => send(s)}>{s}</button>)}</div>}
        <span ref={end} />
      </div>
      <form onSubmit={e => { e.preventDefault(); send(text); }}>
        <label className="sr" htmlFor="q">Your question</label>
        <input id="q" ref={input} value={text} maxLength={500} autoComplete="off" placeholder="Your question" onChange={e => setText(e.target.value)} />
        <button className="btn small" type="submit" disabled={busy || !text.trim()}>Send</button>
      </form>
    </aside>
  );
}
