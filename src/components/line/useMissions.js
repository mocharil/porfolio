import { useCallback, useEffect, useRef, useState } from 'react';
import { MISSIONS } from '../../line/content';

/* Passengers in drive mode. A passenger waits at one station and names another only by a riddle.
   Stopping at the right one delivers them; the next passenger then waits on that platform.
   Progress is kept in the browser, so a returning visitor carries on where they left off. */
export default function useMissions(at, driving) {
  const [state, setState] = useState({ step: 0, carrying: false });
  const [notice, setNotice] = useState(null);
  const loaded = useRef(false), last = useRef(null);

  useEffect(() => {
    try { const saved = JSON.parse(localStorage.getItem('line.missions')); if (saved && Number.isInteger(saved.step)) setState(saved); } catch { /* start fresh */ }
    loaded.current = true;
  }, []);
  useEffect(() => { if (loaded.current) localStorage.setItem('line.missions', JSON.stringify(state)); }, [state]);

  const mission = MISSIONS[state.step] || null;
  // True on the render where the train has just stopped somewhere that matters to the current passenger.
  const here = Boolean(driving && at !== null && mission && (state.carrying ? at === mission.to : at === mission.from));

  // The platform you start driving from does not count as a stop.
  useEffect(() => { if (driving) last.current = 'start'; }, [driving]);
  useEffect(() => {
    if (!driving || at === last.current) return;
    // Driving always begins on a platform: wait for that first report and skip it.
    if (last.current === 'start') { if (at !== null) last.current = at; return; }
    last.current = at;
    if (at === null || !mission || !state.carrying) return;
    if (at === mission.to) { setNotice({ type: 'delivered', mission }); setState(s => ({ step: s.step + 1, carrying: false })); }
    else setNotice({ type: 'wrong', mission });
  }, [at, driving]); // eslint-disable-line react-hooks/exhaustive-deps

  // A wrong stop is only a nudge: it fades by itself.
  useEffect(() => {
    if (notice?.type !== 'wrong') return;
    const id = setTimeout(() => setNotice(null), 6000);
    return () => clearTimeout(id);
  }, [notice]);

  const accept = useCallback(() => { setState(s => ({ ...s, carrying: true })); setNotice(null); }, []);
  const reset = useCallback(() => { setState({ step: 0, carrying: false }); setNotice(null); }, []);

  return {
    mission, step: state.step, total: MISSIONS.length, carrying: state.carrying, notice, here,
    waitingAt: !state.carrying && mission ? mission.from : null,
    accept, reset, dismiss: () => setNotice(null),
  };
}
