import { useCallback, useEffect, useRef, useState } from 'react';
import Head from 'next/head';
import { ME, STOPS } from '../line/content';
import { useLang } from '../line/i18n';
import { createTrack } from '../line/track';
import Header from '../components/line/Header';
import Stop from '../components/line/Stop';
import Detail from '../components/line/Detail';
import ListView from '../components/line/ListView';
import Chat from '../components/line/Chat';
import Pins from '../components/line/Pins';
import DriveHud from '../components/line/DriveHud';
import useMissions from '../components/line/useMissions';
import Summary from '../components/line/Summary';

const title = `${ME.name}, AI Lead`;
const description = 'AI Lead at PT Kaldu Sari Nabati Indonesia. 8+ years in data and AI: agentic AI platforms, document AI, fraud analytics and a 1st-place hackathon win.';
const og = `${ME.siteUrl}/og.jpg`;

export default function Home() {
  const { t, STOPS: TEXT } = useLang();
  const canvas = useRef(null), marker = useRef(null), listOpen = useRef(false), panelOpen = useRef(false);
  const world = useRef(null), pinRefs = useRef([]);
  const [driving, setDriving] = useState(false);
  const [ready, setReady] = useState(false);
  const [dash, setDash] = useState(null);
  // Open a station's details by itself when the train stops there. The choice is remembered.
  const [autoOpen, setAutoOpen] = useState(true);
  const moved = useRef(false), shownAt = useRef(null);
  useEffect(() => { if (localStorage.getItem('line.autoOpen') === 'off') setAutoOpen(false); }, []);
  const changeAutoOpen = on => { setAutoOpen(on); localStorage.setItem('line.autoOpen', on ? 'on' : 'off'); };
  const [active, setActive] = useState(0);
  const [list, setList] = useState(false);
  const [detail, setDetail] = useState(null);
  const [chat, setChat] = useState(false);
  const [question, setQuestion] = useState(null);
  const [summary, setSummary] = useState(false);
  // Night is a choice the visitor makes; it is remembered.
  const [night, setNight] = useState(false);
  useEffect(() => { if (localStorage.getItem('line.night') === 'on') setNight(true); }, []);
  const changeNight = on => { setNight(on); localStorage.setItem('line.night', on ? 'on' : 'off'); };
  useEffect(() => { document.documentElement.classList.toggle('night', night); world.current?.setNight(night); }, [night, ready]);
  // Loading: the engine download, then building the city, then the first frame.
  const [load, setLoad] = useState({ pct: 8, step: 'loading' });
  listOpen.current = list || summary;
  panelOpen.current = Boolean(detail);

  useEffect(() => {
    const root = document.documentElement;
    const track = createTrack([...document.querySelectorAll('.stop')]);
    const onMove = u => {
      if (marker.current) {
        marker.current.style.left = `${(u / (STOPS.length - 1)) * 100}%`;
        // The little train faces the way the visitor is travelling.
        if (Math.abs(u - lastU) > 0.002) marker.current.classList.toggle('back', u < lastU);
        lastU = u;
      }
      setActive(Math.round(u)); // React skips the render when the value is unchanged
    };
    let stop = () => {}, gone = false, lastU = 0;
    const world3d = world;
    onMove(track.read().u);

    setLoad({ pct: 22, step: 'loading' });
    import('../line/engine').then(async ({ startWorld }) => {
      if (gone) return;
      // Let the page paint the new step before the city is built, which holds the thread for a moment.
      setLoad({ pct: 64, step: 'building' });
      await new Promise(done => requestAnimationFrame(() => setTimeout(done, 30)));
      if (gone) return;
      world3d.current = startWorld({
        canvas: canvas.current, track, onMove, onReady: () => { root.classList.add('ready'); setReady(true); setLoad({ pct: 100, step: 'almost' }); }, onDrive: setDash,
        pins: () => pinRefs.current, isPaused: () => listOpen.current, hasPanel: () => panelOpen.current,
      });
      stop = () => { world3d.current.stop(); world3d.current = null; };
    }).catch(error => {
      if (gone) return;
      console.warn('3D view unavailable, showing text only.', error);
      root.classList.add('no-3d'); setLoad(null);
      const update = () => onMove(track.nearest());
      addEventListener('scroll', update, { passive: true });
      addEventListener('resize', update);
      stop = () => { removeEventListener('scroll', update); removeEventListener('resize', update); };
      update();
    });
    return () => { gone = true; stop(); };
  }, []);

  // Jump the page to a station and let the camera fly there.
  const goTo = useCallback(i => {
    const el = document.getElementById(STOPS[i].id);
    if (!el) return;
    window.scrollTo({ top: el.offsetTop, behavior: 'instant' });
    world.current?.flyTo();
  }, []);
  // Opening a station from a panel also moves the train there.
  const openDetail = useCallback(id => {
    setDetail(id);
    if (!document.documentElement.classList.contains('driving')) goTo(STOPS.findIndex(s => s.id === id));
  }, [goTo]);

  // Driving: the page stops scrolling and the train is yours.
  const startDrive = useCallback(() => {
    if (!world.current) return;
    setDetail(null); setList(false);
    tourRun.current++; setTour(null);
    document.documentElement.classList.add('driving');
    world.current.setDrive(true);
    moved.current = false; shownAt.current = null;
    setDriving(true);
  }, []);
  const stopDrive = useCallback(() => {
    const at = world.current?.setDrive(false);
    document.documentElement.classList.remove('driving');
    setDriving(false); setDash(null);
    const el = at && document.getElementById(STOPS[at].id);
    if (el) window.scrollTo({ top: el.offsetTop, behavior: 'instant' });
  }, []);
  useEffect(() => {
    if (!driving) return;
    const onKey = e => { if (e.key === 'Escape' && !document.querySelector('dialog[open]')) stopDrive(); };
    addEventListener('keydown', onKey);
    return () => removeEventListener('keydown', onKey);
  }, [driving, stopDrive]);
  const pick = i => (driving ? world.current?.driveTo(i) : goTo(i));

  // Arriving: only after the train has actually travelled, and once per stop.
  const at = dash?.at ?? null;
  const missions = useMissions(at, driving);
  // The quest shows in the world: delivered passengers sort the cargo, and all eight turn the train gold.
  const complete = missions.step >= missions.total;
  useEffect(() => { world.current?.setProgress(missions.step / missions.total); }, [missions.step, missions.total, driving, ready]);
  // Once earned, the golden train stays, on the ride as well as in drive mode.
  useEffect(() => { world.current?.setGolden(complete); }, [complete, ready]);
  if (dash && Math.abs(dash.speed) > 2) moved.current = true;
  useEffect(() => {
    if (!driving || at === null) { if (at === null) shownAt.current = null; return; }
    if (!autoOpen || !moved.current || shownAt.current === at) return;
    shownAt.current = at; moved.current = false;
    // A passenger getting on or off speaks first; the details stay one click away.
    if (!missions.here) setDetail(STOPS[at].id);
  }, [at, driving, autoOpen]); // eslint-disable-line react-hooks/exhaustive-deps

  /* ---------- The one-minute tour: the page scrolls itself, station by station ---------- */
  const [tour, setTour] = useState(null);
  const tourRun = useRef(0);
  const stopTour = useCallback(() => { tourRun.current++; setTour(null); }, []);
  const startTour = useCallback(async () => {
    if (driving) stopDrive();
    setDetail(null); setList(false);
    const run = ++tourRun.current, alive = () => tourRun.current === run;
    const sections = [...document.querySelectorAll('.stop')];
    const wait = ms => new Promise(done => setTimeout(done, ms));
    const glide = (from, to, ms) => new Promise(done => {
      const start = performance.now();
      const step = now => {
        if (!alive()) return done();
        const k = Math.min(1, (now - start) / ms), e = k * k * (3 - 2 * k);
        window.scrollTo({ top: from + (to - from) * e, behavior: 'instant' });
        if (k < 1) requestAnimationFrame(step); else done();
      };
      requestAnimationFrame(step);
    });
    let i = 0;
    sections.forEach((s, j) => { if (s.offsetTop <= scrollY + 2) i = j; });
    if (i >= sections.length - 1) { window.scrollTo({ top: 0, behavior: 'instant' }); world.current?.flyTo(); i = 0; await wait(1600); }
    for (; i < sections.length - 1 && alive(); i++) {
      const from = sections[i], to = sections[i + 1];
      setTour({ at: i + 1, total: sections.length - 1, name: STOPS[i + 1].name });
      // Skip the part where the card just holds still, then glide through the journey.
      await glide(from.offsetTop + Math.max(0, from.offsetHeight - innerHeight), to.offsetTop, 2600);
      if (!alive()) return;
      await wait(i + 1 === sections.length - 1 ? 2500 : 4200);
    }
    if (alive()) setTour(null);
  }, [driving, stopDrive]);
  // Any scroll, swipe or key of the visitor's own ends the tour.
  const touring = tour !== null;
  useEffect(() => {
    if (!touring) return;
    const cancel = e => { if (!e.target.closest?.('.tour')) stopTour(); };
    const types = ['wheel', 'touchstart', 'keydown'];
    types.forEach(t => addEventListener(t, cancel, { passive: true }));
    return () => types.forEach(t => removeEventListener(t, cancel));
  }, [touring, stopTour]);

  // The scroll hint goes once the visitor has moved.
  useEffect(() => {
    const root = document.documentElement, onScroll = () => root.classList.toggle('scrolled', scrollY > 40);
    onScroll(); addEventListener('scroll', onScroll, { passive: true });
    return () => removeEventListener('scroll', onScroll);
  }, []);
  const ask = text => { setDetail(null); setChat(true); setQuestion({ text }); };

  /* ---------- Links that open a place: #paper scrolls to a station, #work/paper opens its story, #summary the summary ---------- */
  useEffect(() => {
    const open = () => {
      const hash = decodeURIComponent(location.hash.slice(1));
      if (hash === 'summary') { setSummary(true); return; }
      const work = hash.match(/^work\/([\w-]+)$/);
      const i = work ? STOPS.findIndex(x => x.id === work[1]) : -1;
      if (i > 0) { goTo(i); setDetail(STOPS[i].id); }
    };
    open();
    addEventListener('hashchange', open);
    return () => removeEventListener('hashchange', open);
  }, [goTo]);
  // The address bar always holds a link to what is on screen, ready to copy and forward.
  useEffect(() => {
    if (driving) return;
    const hash = summary ? '#summary' : detail ? `#work/${detail}` : active > 0 ? `#${STOPS[active].id}` : '';
    if (location.hash !== hash) history.replaceState(null, '', hash || location.pathname + location.search);
  }, [active, detail, summary, driving]);

  return (
    <>
      <Head>
        <title>{title}</title>
        <meta name="description" content={description} />
        <meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover" />
        <meta name="theme-color" content={night ? '#121b2b' : '#dbe4ea'} />
        <meta property="og:type" content="website" />
        <meta property="og:title" content={title} />
        <meta property="og:description" content={description} />
        <meta property="og:image" content={og} />
        <meta property="og:image:width" content="1200" />
        <meta property="og:image:height" content="630" />
        <meta property="og:image:alt" content="The Data Line: a 3D city where a train visits one station per job" />
        {ME.siteUrl && <meta property="og:url" content={ME.siteUrl} />}
        {ME.siteUrl && <link rel="canonical" href={ME.siteUrl} />}
        <meta name="twitter:card" content="summary_large_image" />
        <meta name="twitter:title" content={title} />
        <meta name="twitter:description" content={description} />
        <meta name="twitter:image" content={og} />
        <link rel="icon" href="/line/icon.svg" type="image/svg+xml" />
      </Head>
      <a className="skip" href="#central">{t('skip')}</a>
      <canvas id="world" ref={canvas} aria-hidden="true" />
      <Header active={active} markerRef={marker} onList={() => setList(true)} onDrive={driving ? stopDrive : startDrive} driving={driving} onSummary={() => setSummary(true)} night={night} onNight={changeNight} />
      <Pins pinRefs={pinRefs} onPick={pick} driving={driving} waitingAt={driving ? missions.waitingAt : null} />
      {driving && <DriveHud state={dash} api={() => world.current} onDetail={setDetail} onExit={stopDrive} autoOpen={autoOpen} onAutoOpen={changeAutoOpen} missions={missions} />}
      {tour && (
        <div className="tour" role="status">
          <span className="label">{t('tourOf', { at: tour.at, total: tour.total })}</span>
          <strong>{TEXT[tour.at].name}</strong>
          <button className="btn small ghost" type="button" onClick={stopTour}>{t('stopTour')}</button>
        </div>
      )}
      <div className="scroll-hint needs-3d" aria-hidden="true">
        <span className="mouse"><i /></span>
        <span className="for-mouse">{t('scrollMouse')}</span>
        <span className="for-touch">{t('scrollTouch')}</span>
      </div>
      {load && (
        <div className={`loader${load.pct >= 100 ? ' done' : ''}`} role="status" aria-live="polite" onTransitionEnd={e => { if (e.target === e.currentTarget && load.pct >= 100) setLoad(null); }}>
          <span>{t(load.step)}<b>{load.pct}%</b></span>
          <i aria-hidden="true"><em style={{ width: `${load.pct}%` }} /></i>
        </div>
      )}

      <main>
        <section className="stop hero" id="central">
          <div className="stick">
            <div className="hero-copy">
              <h1>{t('heroTitle')}</h1>
              <p>{t('heroText', { name: ME.name })}</p>
              <div className="row">
                <button className="btn" type="button" onClick={() => setSummary(true)}>{t('summaryBtn')}</button>
                <button className="btn ghost needs-3d" type="button" onClick={startTour}>{t('tourBtn')}</button>
                <button className="btn ghost needs-3d" type="button" onClick={startDrive}>{t('driveBtn')}</button>
                <a className="btn ghost" href={ME.cv.href} download={ME.cv.file}>{t('cv')}</a>
              </div>
              <p className="alt">{t('preferReading')} <button className="linky" type="button" onClick={() => setList(true)}>{t('openList')}</button></p>
            </div>
          </div>
        </section>
        {TEXT.slice(1).map(s => <Stop key={s.id} stop={s} onDetail={setDetail} />)}
      </main>

      <Chat open={chat} setOpen={setChat} active={active} question={question} onDetail={openDetail} />
      <Detail id={detail} onChange={openDetail} onClose={() => setDetail(null)} onAsk={ask} />
      <ListView open={list} onClose={() => setList(false)} />
      <Summary open={summary} onClose={() => setSummary(false)} onOpen={openDetail} />
    </>
  );
}
