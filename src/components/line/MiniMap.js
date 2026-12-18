import { useEffect, useMemo, useState } from 'react';
import { useLang } from '../../line/i18n';

// One world unit is about three metres.
const metres = units => (units * 3 >= 1000 ? `${((units * 3) / 1000).toFixed(1)} km` : `${Math.round((units * 3) / 10) * 10} m`);

/* The line from above while driving: landmarks, stations with their logos, the train and where it is heading.
   Hover or focus a station for its details and the route there; click it to drive there.
   "big" opens the map over the scene; M toggles it. */
export default function MiniMap({ api, dash = {}, waitingAt, stamped = [], onPick, big, onBig }) {
  const { t, STOPS } = useLang();
  const [map, setMap] = useState(null);
  const [hover, setHover] = useState(null);
  useEffect(() => { setMap(api()?.map() || null); }, []); // eslint-disable-line react-hooks/exhaustive-deps

  const view = useMemo(() => {
    if (!map) return null;
    const xs = map.path.map(p => p[0]), zs = map.path.map(p => p[1]), pad = 26;
    const minX = Math.min(...xs) - pad, minZ = Math.min(...zs) - pad;
    const w = Math.max(...xs) - minX + pad, h = Math.max(...zs) - minZ + pad;
    // Raised track (bridges and the mountain climb) is drawn on top, lighter.
    const raised = [];
    let run = [];
    map.path.forEach(p => { if (p[3] > 1.2) run.push(p); else if (run.length) { raised.push(run); run = []; } });
    if (run.length) raised.push(run);
    return { minX, minZ, w, h, raised };
  }, [map]);
  if (!map || !view) return null;

  const { minX, minZ, w, h, raised } = view;
  const line = pts => pts.map(p => `${p[0].toFixed(1)},${p[1].toFixed(1)}`).join(' ');
  const ahead = to => (dash.dist === undefined ? null : ((to - dash.dist) % map.length + map.length) % map.length);
  // The route from the train to the hovered station, or to the autopilot's target.
  const target = hover ?? dash.auto ?? null;
  const goal = target ? map.stops.find(s => s.index === target) : null;
  let route = [];
  if (goal && dash.dist !== undefined) {
    const left = ahead(goal.dist);
    route = map.path.filter(p => { const d = ((p[2] - dash.dist) % map.length + map.length) % map.length; return d <= left; })
      .sort((a, b) => (((a[2] - dash.dist) % map.length + map.length) % map.length) - (((b[2] - dash.dist) % map.length + map.length) % map.length));
  }
  const tip = hover ? map.stops.find(s => s.index === hover) : null;
  const at = (x, z) => ({ left: `${((x - minX) / w) * 100}%`, top: `${((z - minZ) / h) * 100}%` });
  const scale = 1;
  // Labels that would collide with a neighbour go above their station.
  const above = new Set([7]);
  const visited = new Set(dash.visited || []);

  return (
    <nav className={`minimap${big ? ' big' : ''}`} aria-label={t('mapTitle')}>
      <div className="map-head">
        <strong>{t('mapTitle')}</strong>
        <button className="btn small ghost" type="button" onClick={() => onBig(!big)} aria-expanded={big}>{big ? t('closeMap') : t('expand')} <kbd>M</kbd></button>
      </div>
      <div className="map-body">
        <svg viewBox={`${minX} ${minZ} ${w} ${h}`} role="img" aria-label={t('mapAria')}>
          <rect x={minX} y={minZ} width={w} height={h} rx="14" className="land" />
          <circle cx={map.plaza.x} cy={map.plaza.z} r={map.plaza.r} className="plaza" />
          <ellipse cx={map.lake.x} cy={map.lake.z} rx={map.lake.rx} ry={map.lake.rz} className="lake" />
          <circle cx={map.mountain.x} cy={map.mountain.z} r="17" className="hill" />
          <circle cx={map.mountain.x} cy={map.mountain.z} r="11" className="hill top" />
          <circle cx={map.tunnel.x} cy={map.tunnel.z} r={map.tunnel.r} className="hill" />
          {big && <>
            <text x={map.lake.x} y={map.lake.z + 4} className="place">{t('lake')}</text>
            <text x={map.plaza.x} y={map.plaza.z + 4} className="place">{t('city')}</text>
            <text x={map.mountain.x} y={map.mountain.z - 22} className="place">{t('mountain')}</text>
            <text x={map.tunnel.x} y={map.tunnel.z + 22} className="place">{t('tunnel')}</text>
          </>}
          <polyline points={line(map.path)} className="rail" />
          {raised.map((r, i) => <polyline key={i} points={line(r)} className="rail raised" />)}
          {route.length > 1 && <polyline points={line(route)} className="route" />}
          <g className="home" transform={`translate(${map.central.x} ${map.central.z})`}>
            <rect x="-7" y="-7" width="14" height="14" rx="3" />
            {big && <text y="-12">Aril Central</text>}
          </g>
          {map.stops.map(s => {
            const stop = STOPS[s.index], states = [visited.has(s.index) && 'visited', waitingAt === s.index && 'waiting', stamped.includes(s.index) && 'stamped', hover === s.index && 'hot'].filter(Boolean).join(' ');
            return (
              <g key={s.index} className={`spot ${states}`} transform={`translate(${s.x} ${s.z}) scale(${scale})`} tabIndex={0} role="button"
                aria-label={`${stop.name}${waitingAt === s.index ? `, ${t('waiting')}` : ''}. ${t('clickDrive')}.`}
                onMouseEnter={() => setHover(s.index)} onMouseLeave={() => setHover(null)} onFocus={() => setHover(s.index)} onBlur={() => setHover(null)}
                onClick={() => onPick(s.index)} onKeyDown={e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); onPick(s.index); } }}>
                <circle r="10" className="disc" />
                {stop.logo ? <image href={stop.logo.src} x="-7" y="-7" width="14" height="14" preserveAspectRatio="xMidYMid meet" /> : <text y="4" className="glyph">★</text>}
                {waitingAt === s.index && <g transform="translate(8 -9)"><circle r="5.5" className="flag" /><text y="3" className="flag-text">!</text></g>}
                {stamped.includes(s.index) && <g transform="translate(-8 -9)"><circle r="5" className="stamp" /><text y="2.6" className="flag-text">✓</text></g>}
                {big && <text y={above.has(s.index) ? -15 : 21} className="name">{stop.short || stop.name}</text>}
              </g>
            );
          })}
          {dash.x !== undefined && (
            <g className="train" transform={`translate(${dash.x} ${dash.z}) rotate(${(-(dash.heading || 0) * 180) / Math.PI}) scale(${scale})`}>
              <circle r="9" className="halo" />
              <path d="M0 8 L5.5 -5 L0 -2 L-5.5 -5 Z" />
            </g>
          )}
        </svg>
        {tip && (
          <div className="map-tip" style={at(tip.x, tip.z)} role="tooltip">
            <div className="tip-head">
              {STOPS[tip.index].logo && <img src={STOPS[tip.index].logo.src} alt="" width={28} height={28} />}
              <div><strong>{STOPS[tip.index].name}</strong><span>{STOPS[tip.index].role || STOPS[tip.index].when}</span></div>
            </div>
            <p>
              {ahead(tip.dist) !== null && <>{t('ahead', { d: metres(ahead(tip.dist)) })} </>}
              {waitingAt === tip.index && `${t('waitingHere')} `}
              {stamped.includes(tip.index) && `${t('stampGot')} `}
              {visited.has(tip.index) && !stamped.includes(tip.index) && `${t('visited')} `}
            </p>
            <span className="tip-action">{t('clickDrive')}</span>
          </div>
        )}
      </div>
    </nav>
  );
}
