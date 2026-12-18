const $ = s => document.querySelector(s);
const root = document.documentElement;
const reduced = matchMedia('(prefers-reduced-motion: reduce)');
const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const ease = t => t * t * (3 - 2 * t);

/* ---------- List view: works without WebGL ---------- */
const list = $('#list');
document.querySelectorAll('[data-open-list]').forEach(b => b.addEventListener('click', () => list.showModal()));
$('[data-close-list]').addEventListener('click', () => list.close());
list.addEventListener('click', e => { if (e.target === list) list.close(); });

/* ---------- Scroll position, measured in stations ---------- */
const stops = [...document.querySelectorAll('.stop')];
const links = [...document.querySelectorAll('.dots a')];
const marker = $('#marker');
let tops = [], heights = [], vh = 1, active = -1;
function measure() {
  vh = innerHeight;
  tops = stops.map(s => s.offsetTop);
  heights = stops.map(s => s.offsetHeight);
}
function station() {
  const y = scrollY;
  for (let i = stops.length - 1; i >= 0; i--) {
    if (y < tops[i] - 1) continue;
    if (i === stops.length - 1) return { u: i, dwell: 0 };
    const hold = heights[i] - vh;
    return { u: i + clamp((y - tops[i] - hold) / vh), dwell: clamp((y - tops[i]) / hold) };
  }
  return { u: 0, dwell: 0 };
}
function paintLine(u) {
  marker.style.left = `${(u / (stops.length - 1)) * 100}%`;
  const i = Math.round(u);
  if (i === active) return;
  active = i;
  $('#here').textContent = links[i].title;
  links.forEach((a, j) => (j === i ? a.setAttribute('aria-current', 'step') : a.removeAttribute('aria-current')));
}
measure();
paintLine(station().u);

/* ---------- 3D, loaded after the text is on screen ---------- */
start().catch(err => {
  console.warn('3D view unavailable, showing text only.', err);
  root.classList.add('no-3d');
  const update = () => { measure(); paintLine(Math.max(0, tops.filter(t => t <= scrollY + vh / 2).length - 1)); };
  addEventListener('scroll', update, { passive: true });
  addEventListener('resize', update);
  update();
});

async function start() {
  const THREE = await import('three');
  const [W, S, R] = await Promise.all([import('./world.js'), import('./stations.js'), import('./route.js')]);
  const small = Math.min(innerWidth, innerHeight) < 600;
  const lite = small || (navigator.hardwareConcurrency || 8) <= 4;

  const renderer = new THREE.WebGLRenderer({ canvas: $('#world'), antialias: !lite, powerPreference: 'high-performance' });
  const maxRatio = Math.min(devicePixelRatio || 1, lite ? 1.5 : 1.75);
  let ratio = maxRatio;
  renderer.setPixelRatio(ratio);
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFShadowMap;

  const scene = new THREE.Scene();
  scene.background = new THREE.Color(W.C.mango);
  scene.fog = new THREE.Fog(W.C.mango, 85, 225);
  scene.add(new THREE.HemisphereLight('#fff3d6', '#b59ad6', 1.5));
  const sun = new THREE.DirectionalLight('#fff1cf', 2.3);
  sun.position.set(82, 126, 8); sun.target.position.set(0, 0, -62);
  sun.castShadow = true;
  sun.shadow.mapSize.setScalar(lite ? 1536 : 2048);
  Object.assign(sun.shadow.camera, { left: -135, right: 135, top: 115, bottom: -115, near: 1, far: 340 });
  sun.shadow.bias = -0.0006; sun.shadow.normalBias = 0.2;
  scene.add(sun, sun.target);

  W.buildCity(scene, { lite });
  W.buildCentral(scene);
  const indosat = W.buildIndosat(scene);
  const awards = W.buildAwards(scene);
  S.board(scene, 'logos/nabati.png', 12, 5.2, 9, 7.4, 4.8, 0.1);
  // Each station only animates while the camera is near it.
  const scenes = [[1, indosat], [2, S.buildMoskal(scene)], [3, S.buildPaper(scene)], [4, S.buildBukalapak(scene)], [5, S.buildGali(scene)]];
  const train = W.buildTrain(scene);
  const life = W.buildLife(scene);
  // Buildings never move, so their shadows are drawn once.
  sun.shadow.autoUpdate = false;
  sun.shadow.needsUpdate = true;

  const camera = new THREE.PerspectiveCamera(36, 1, 1, 700);
  const v = (x, y, z) => new THREE.Vector3(x, y, z);
  const shots = R.STOPS, end = shots.length - 1;
  const pos = v(0, 0, 0), look = v(0, 0, 0);
  let width = 1, height = 1, portrait = false;

  function resize() {
    measure();
    width = innerWidth; height = innerHeight; portrait = width < 701;
    renderer.setSize(width, height, false);
    camera.aspect = width / height;
    camera.fov = portrait ? 52 : width / height < 1.5 ? 44 : 36;
    camera.updateProjectionMatrix();
  }
  addEventListener('resize', resize);
  resize();

  let pointerX = 0, pointerY = 0, px = 0, py = 0;
  if (matchMedia('(hover: hover)').matches) addEventListener('pointermove', e => { pointerX = e.clientX / width - 0.5; pointerY = e.clientY / height - 0.5; }, { passive: true });

  let u = station().u, dwell = 0, time = 0, last = 0, slow = 0, fast = 0, lastDrawn = '';
  function frame(now) {
    requestAnimationFrame(frame);
    if (list.open || document.hidden) { last = now; return; }
    const raw = now - last, dt = Math.min(raw, 60) / 1000; last = now;

    const goal = station(), still = reduced.matches;
    const k = still ? 1 : 1 - Math.exp(-dt * 5.5);
    u += (goal.u - u) * k; dwell += (goal.dwell - dwell) * k;
    px += (pointerX - px) * k * 0.6; py += (pointerY - py) * k * 0.6;
    if (!still) time += dt;
    paintLine(u);
    // With reduced motion the scene only redraws when something changed.
    const key = `${u.toFixed(4)}|${dwell.toFixed(4)}|${width}x${height}`;
    if (still && key === lastDrawn) return;
    lastDrawn = key;

    const i = Math.min(Math.floor(u), shots.length - 2), f = clamp(u - i), s = still ? Math.round(f) : ease(f);
    const a = shots[i], b = shots[i + 1];
    const next = b.dist < a.dist ? b.dist + R.LENGTH : b.dist, dist = a.dist + (next - a.dist) * s;
    // Camera travels an arc through the via point and keeps an eye on the train.
    const c = 2 * s * (1 - s), watch = Math.sin(s * Math.PI) ** 2 * (i === end - 1 ? 0 : 0.85);
    for (const ax of ['x', 'y', 'z']) {
      const ctrl = 2 * a.via[ax] - (a.pos[ax] + b.pos[ax]) / 2;
      pos[ax] = (1 - s) ** 2 * a.pos[ax] + c * ctrl + s * s * b.pos[ax];
    }
    look.lerpVectors(a.look, b.look, s).lerp(R.curve.getPointAt((dist / R.LENGTH) % 1), watch);
    if (portrait && i === 0) { pos.x -= 7 * (1 - s); look.x -= 7 * (1 - s); }
    const away = i === end - 1 ? s : 0;
    const open = clamp(u); // hazier at the start, so nothing distracts from the headline
    scene.fog.near = 72 + open * 23 + away * 260; scene.fog.far = 165 + open * 95 + away * 420;
    const drift = still ? 0 : Math.sin(time * 0.22) * 0.6 + (dwell - 0.5) * 3 * (1 - s);
    const dx = look.x - pos.x, dz = look.z - pos.z, len = Math.hypot(dx, dz) || 1;
    const shift = drift + (still ? 0 : px * 3);
    pos.x += (-dz / len) * shift; pos.z += (dx / len) * shift; pos.y -= still ? 0 : py * 2;
    if (portrait) pos.addScaledVector(v(dx, 0, dz).normalize(), -(a.back + (b.back - a.back) * s));
    camera.position.copy(pos); camera.lookAt(look);
    const side = a.side + (b.side - a.side) * s;
    if (portrait) camera.setViewOffset(width, height, 0, height * (side * 0.27 - (1 - side) * 0.2), width, height);
    else camera.setViewOffset(width, height, -width * 0.15 * side, -height * 0.13 * (1 - side), width, height);

    train(dist, clamp(u / (end - 1)), time);
    life(time);
    for (const [at, animate] of scenes) if (Math.abs(u - at) < 1.2 || away) animate(time);
    awards(time, clamp(1 - Math.abs(u - (end - 1)) * 2.2) * (still ? 0 : 1));
    renderer.render(scene, camera);

    // Trade sharpness for smoothness when the device struggles.
    if (raw < 200) {
      slow = raw > 23 ? slow + 1 : Math.max(0, slow - 0.5);
      fast = raw < 17.5 ? fast + 1 : 0;
      if (slow > 24 && ratio > 0.7) { ratio = Math.max(0.7, ratio * 0.84); renderer.setPixelRatio(ratio); slow = 0; }
      else if (fast > 600 && ratio < maxRatio) { ratio = Math.min(maxRatio, ratio * 1.1); renderer.setPixelRatio(ratio); fast = 0; }
    }
  }
  requestAnimationFrame(now => { last = now; frame(now); root.classList.add('ready'); });
}
