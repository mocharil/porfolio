import { useCallback, useEffect, useRef, useState } from 'react';
import Head from 'next/head';
import { ME, STOPS } from '../line/content';
import { createTrack } from '../line/track';
import Header from '../components/line/Header';
import Stop from '../components/line/Stop';
import Detail from '../components/line/Detail';
import ListView from '../components/line/ListView';
import Chat from '../components/line/Chat';

const title = `${ME.name}, AI Lead`;
const description = 'AI Lead at PT Kaldu Sari Nabati Indonesia. Ride the line through agentic AI platforms, data products and hackathon wins.';

export default function Home() {
  const canvas = useRef(null), marker = useRef(null), listOpen = useRef(false), panelOpen = useRef(false);
  const [active, setActive] = useState(0);
  const [list, setList] = useState(false);
  const [detail, setDetail] = useState(null);
  const [chat, setChat] = useState(false);
  const [question, setQuestion] = useState(null);
  listOpen.current = list;
  panelOpen.current = Boolean(detail);

  useEffect(() => {
    const root = document.documentElement;
    const track = createTrack([...document.querySelectorAll('.stop')]);
    const onMove = u => {
      if (marker.current) marker.current.style.left = `${(u / (STOPS.length - 1)) * 100}%`;
      setActive(Math.round(u)); // React skips the render when the value is unchanged
    };
    let stop = () => {}, gone = false;
    onMove(track.read().u);

    import('../line/engine').then(({ startWorld }) => {
      if (gone) return;
      stop = startWorld({ canvas: canvas.current, track, onMove, onReady: () => root.classList.add('ready'), isPaused: () => listOpen.current, hasPanel: () => panelOpen.current });
    }).catch(error => {
      if (gone) return;
      console.warn('3D view unavailable, showing text only.', error);
      root.classList.add('no-3d');
      const update = () => onMove(track.nearest());
      addEventListener('scroll', update, { passive: true });
      addEventListener('resize', update);
      stop = () => { removeEventListener('scroll', update); removeEventListener('resize', update); };
      update();
    });
    return () => { gone = true; stop(); };
  }, []);

  // Opening a station from a panel also drives the train there.
  const openDetail = useCallback(id => {
    setDetail(id);
    document.getElementById(id)?.scrollIntoView({ block: 'start' });
  }, []);
  const ask = text => { setDetail(null); setChat(true); setQuestion({ text }); };

  return (
    <>
      <Head>
        <title>{title}</title>
        <meta name="description" content={description} />
        <meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover" />
        <meta name="theme-color" content="#ffc93c" />
        <meta property="og:title" content={title} />
        <meta property="og:description" content={description} />
        <link rel="icon" href="/line/icon.svg" type="image/svg+xml" />
      </Head>
      <a className="skip" href="#central">Skip to content</a>
      <canvas id="world" ref={canvas} aria-hidden="true" />
      <Header active={active} markerRef={marker} onList={() => setList(true)} />

      <main>
        <section className="stop hero" id="central">
          <div className="stick">
            <div className="hero-copy">
              <h1>From raw data to working AI.</h1>
              <p>I’m {ME.name}, AI Lead at PT Kaldu Sari Nabati Indonesia. Ride the line through the work that got me here.</p>
              <div className="row">
                <a className="btn" href="#nabati">Start the ride</a>
                <button className="btn ghost" type="button" onClick={() => setList(true)}>Read it as a list</button>
              </div>
            </div>
          </div>
        </section>
        {STOPS.slice(1).map(s => <Stop key={s.id} stop={s} onDetail={setDetail} />)}
      </main>

      <Chat open={chat} setOpen={setChat} active={active} question={question} onDetail={openDetail} />
      <Detail id={detail} onChange={openDetail} onClose={() => setDetail(null)} onAsk={ask} />
      <ListView open={list} onClose={() => setList(false)} />
    </>
  );
}
