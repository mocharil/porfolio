// Runs the 3D world. The page works without it, so it loads after the text.
import * as THREE from 'three';
import { EffectComposer } from 'three/examples/jsm/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/examples/jsm/postprocessing/RenderPass.js';
import { GTAOPass } from 'three/examples/jsm/postprocessing/GTAOPass.js';
import { OutputPass } from 'three/examples/jsm/postprocessing/OutputPass.js';
import { ShaderPass } from 'three/examples/jsm/postprocessing/ShaderPass.js';
import { HDRLoader } from 'three/examples/jsm/loaders/HDRLoader.js';
import * as W from './world';
import * as S from './stations';
import * as R from './route';
import { buildPeople, buildLamps } from './npc';

const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const ease = t => t * t * (3 - 2 * t);
const v = (x, y, z) => new THREE.Vector3(x, y, z);

// A camera lens: tilt-shift blur away from the focus band, plus a soft vignette.
const Lens = {
  uniforms: { tDiffuse: { value: null }, texel: { value: new THREE.Vector2() }, focus: { value: 0.47 }, spread: { value: 0.55 }, amount: { value: 3 } },
  vertexShader: 'varying vec2 vUv; void main() { vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
  fragmentShader: `uniform sampler2D tDiffuse; uniform vec2 texel; uniform float focus; uniform float spread; uniform float amount; varying vec2 vUv;
    void main() {
      vec4 color = texture2D(tDiffuse, vUv);
      float blur = amount * smoothstep(spread * 0.3, spread, abs(vUv.y - focus));
      if (blur > 0.05) {
        vec4 sum = color;
        for (int i = 0; i < 12; i++) {
          float a = float(i) * 2.39996, r = sqrt((float(i) + 0.5) / 12.0);
          sum += texture2D(tDiffuse, vUv + vec2(cos(a), sin(a)) * r * blur * texel);
        }
        color = sum / 13.0;
      }
      vec2 q = vUv - 0.5;
      color.rgb *= 1.0 - dot(q, q) * 0.42;
      gl_FragColor = color;
    }`,
};

/* track     scroll position, see track.js
   onMove    called each frame with the position along the line, in stops
   onDrive   called a few times a second while driving: { speed, at, next, toNext, auto, visited }
   pins      returns the station pin elements, indexed like the stops
   isPaused  true while the scene is covered
   hasPanel  true while a detail panel covers the left half
   Returns controls: stop, flyTo, setDrive, setThrottle, driveTo, horn. */
export function startWorld({ canvas, track, onMove, onReady, onDrive = () => {}, pins = () => [], isPaused, hasPanel }) {
  const off = [];
  const listen = (target, type, fn, options) => { target.addEventListener(type, fn, options); off.push(() => target.removeEventListener(type, fn)); };
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const small = Math.min(innerWidth, innerHeight) < 600;
  const lite = small || (navigator.hardwareConcurrency || 8) <= 4;

  const renderer = new THREE.WebGLRenderer({ canvas, antialias: false, powerPreference: 'high-performance' });
  const maxRatio = Math.min(devicePixelRatio || 1, lite ? 1.4 : 1.6);
  let ratio = maxRatio;
  renderer.setPixelRatio(ratio);
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFShadowMap;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 0.86;

  const scene = new THREE.Scene();
  scene.fog = new THREE.Fog('#cdd9e3', 85, 225);
  // The sky lights the city: its scattering becomes the ambient light and every reflection.
  const sky = W.buildSky(); scene.add(sky);
  const pmrem = new THREE.PMREMGenerator(renderer), skyRoom = new THREE.Scene();
  const skyLight = W.buildSky(); skyLight.material.uniforms.cloudCoverage.value = 0.2; skyLight.material.uniforms.showSunDisc.value = 0; skyRoom.add(skyLight);
  scene.environment = pmrem.fromScene(skyRoom, 0.02).texture;
  let envDay = 0.32;
  scene.environmentIntensity = envDay;
  pmrem.dispose(); skyLight.geometry.dispose(); skyLight.material.dispose();
  const hemi = new THREE.HemisphereLight('#dfe9f4', '#5f6b4c', 0.28);
  scene.add(hemi);
  const nightSky = W.buildNightSky(); scene.add(nightSky);
  const sun = new THREE.DirectionalLight('#fff1dc', 3.4);
  sun.position.copy(W.SUN).multiplyScalar(160).add(v(0, 0, -62)); sun.target.position.set(0, 0, -62);
  sun.castShadow = true;
  sun.shadow.mapSize.setScalar(lite ? 1536 : 2048);
  Object.assign(sun.shadow.camera, { left: -150, right: 150, top: 125, bottom: -125, near: 1, far: 360 });
  sun.shadow.bias = -0.0005; sun.shadow.normalBias = 0.25; sun.shadow.radius = 3;
  scene.add(sun, sun.target);

  W.buildCity(scene, { lite });
  W.buildCentral(scene);
  const indosat = W.buildIndosat(scene);
  const awards = W.buildAwards(scene);
  S.board(scene, '/line/nabati.png', 12, 5.2, 9, 7.4, 4.8, 0.1);
  // Each station only animates while the camera is near it.
  const scenes = [[1, S.buildNabati(scene)], [2, indosat], [3, S.buildMoskal(scene)], [4, S.buildPaper(scene)], [5, S.buildBukalapak(scene)], [6, S.buildGali(scene)], [8, S.buildTelkom(scene)], [9, S.buildIndicator(scene)]];
  const AWARDS = 7;
  const train = W.buildTrain(scene);
  const life = W.buildLife(scene);
  const people = buildPeople(scene);
  const lamps = buildLamps(scene);

  /* ---------- Day and night: one number from 0 to 1 moves every light ---------- */
  const night = { t: 0, goal: 0 };
  const DAY = { sun: new THREE.Color('#fff1dc'), sky: new THREE.Color('#dfe9f4'), ground: new THREE.Color('#5f6b4c'), fog: new THREE.Color('#cdd9e3') };
  const DARK = { sun: new THREE.Color('#9fb4e0'), sky: new THREE.Color('#40507a'), ground: new THREE.Color('#1c2230'), fog: new THREE.Color('#121b2b') };
  const mix = (a, b, t) => a + (b - a) * t;
  function applyNight() {
    const t = night.t, e = t * t * (3 - 2 * t);
    sun.intensity = mix(3.4, 0.5, e); sun.color.lerpColors(DAY.sun, DARK.sun, e);
    hemi.intensity = mix(0.28, 0.2, e); hemi.color.lerpColors(DAY.sky, DARK.sky, e); hemi.groundColor.lerpColors(DAY.ground, DARK.ground, e);
    scene.environmentIntensity = mix(envDay, 0.035, e);
    scene.fog.color.lerpColors(DAY.fog, DARK.fog, e);
    renderer.toneMappingExposure = mix(0.86, 1.05, e);
    W.PHOTO.night.value = e;
    nightSky.material.uniforms.opacity.value = e; nightSky.visible = e > 0.002;
    lamps(e);
  }
  // Buildings never move, so their shadows are drawn once.
  sun.shadow.autoUpdate = false;
  sun.shadow.needsUpdate = true;

  const camera = new THREE.PerspectiveCamera(36, 1, 0.5, 1500);
  const shots = R.STOPS, end = shots.length - 1;
  const pos = v(0, 0, 0), look = v(0, 0, 0), seen = v(0, 0, 0), seenLook = v(0, 0, 0);
  let width = 1, height = 1, portrait = false;

  // Post-processing: multisampled render, ambient occlusion, then the lens.
  const target = new THREE.WebGLRenderTarget(1, 1, { type: THREE.HalfFloatType, samples: lite ? 0 : 4 });
  const composer = new EffectComposer(renderer, target);
  composer.addPass(new RenderPass(scene, camera));
  const ao = lite ? null : new GTAOPass(scene, camera, 1, 1);
  if (ao) {
    ao.updateGtaoMaterial({ radius: 2.2, distanceExponent: 1.4, thickness: 1.5, scale: 1, samples: 12 });
    ao.updatePdMaterial({ lumaPhi: 10, depthPhi: 2, normalPhi: 3, radius: 5, rings: 2, samples: 12 });
    ao.blendIntensity = 0.85;
    composer.addPass(ao);
  }
  composer.addPass(new OutputPass());
  const lens = new ShaderPass(Lens);
  composer.addPass(lens);

  function resize() {
    track.measure();
    width = innerWidth; height = innerHeight; portrait = width < 701;
    renderer.setSize(width, height, false);
    composer.setPixelRatio(ratio); composer.setSize(width, height);
    lens.uniforms.texel.value.set(1 / (width * ratio), 1 / (height * ratio));
    camera.aspect = width / height;
    camera.fov = portrait ? 52 : width / height < 1.5 ? 44 : 36;
    camera.updateProjectionMatrix();
  }
  listen(window, 'resize', resize);
  resize();

  let pointerX = 0, pointerY = 0, px = 0, py = 0;
  if (matchMedia('(hover: hover)').matches) listen(window, 'pointermove', e => { pointerX = e.clientX / width - 0.5; pointerY = e.clientY / height - 0.5; }, { passive: true });

  /* ---------- Flights: a smooth camera move to wherever the next view is ---------- */
  let flight = null;
  const fly = (seconds = 1.6) => { flight = { pos: seen.clone(), look: seenLook.clone(), t: 0, seconds }; };

  /* ---------- Driving ---------- */
  const MAX = 16, ACCEL = 4.5, BRAKE = 9, DRAG = 0.8, PLATFORM = 13;
  const drive = { on: false, dist: 0, speed: 0, throttle: 0, auto: null, yaw: 0, pitch: 0.42, zoom: 24, visited: new Set(), at: null, sent: 0, progress: 0 };
  const stops = shots.slice(1, end).map((s, i) => ({ index: i + 1, dist: s.dist }));
  const ahead = (from, to) => ((to - from) % R.LENGTH + R.LENGTH) % R.LENGTH;
  const gap = (from, to) => Math.min(ahead(from, to), R.LENGTH - ahead(from, to));
  const p = v(0, 0, 0), d = v(0, 0, 0), want = v(0, 0, 0), wantLook = v(0, 0, 0);

  const keys = {};
  listen(window, 'keydown', e => {
    if (!drive.on || e.target.closest?.('input, textarea, select, dialog')) return;
    const key = e.key.toLowerCase();
    if (['arrowup', 'w', 'arrowdown', 's', ' '].includes(key)) { e.preventDefault(); keys[key] = true; drive.auto = null; }
    if (key === 'h') horn();
  });
  listen(window, 'keyup', e => { keys[e.key.toLowerCase()] = false; });
  // Drag to look around the train, wheel or pinch to zoom.
  const touches = new Map();
  let pinch = 0;
  listen(canvas, 'pointerdown', e => { if (drive.on) { touches.set(e.pointerId, [e.clientX, e.clientY]); canvas.setPointerCapture(e.pointerId); } });
  listen(canvas, 'pointermove', e => {
    if (!drive.on || !touches.has(e.pointerId)) return;
    const [x, y] = touches.get(e.pointerId);
    touches.set(e.pointerId, [e.clientX, e.clientY]);
    if (touches.size === 2) {
      const [a, b] = [...touches.values()], span = Math.hypot(a[0] - b[0], a[1] - b[1]);
      if (pinch) drive.zoom = clamp((drive.zoom * pinch) / span, 9, 70);
      pinch = span;
      return;
    }
    drive.yaw -= (e.clientX - x) * 0.006; drive.pitch = clamp(drive.pitch + (e.clientY - y) * 0.004, 0.08, 1.35);
  });
  const lift = e => { touches.delete(e.pointerId); if (touches.size < 2) pinch = 0; };
  listen(canvas, 'pointerup', lift); listen(canvas, 'pointercancel', lift);
  listen(canvas, 'wheel', e => { if (!drive.on) return; e.preventDefault(); drive.zoom = clamp(drive.zoom * (1 + Math.sign(e.deltaY) * 0.1), 9, 70); }, { passive: false });

  let audio = null;
  function horn() {
    audio ||= new AudioContext();
    const t = audio.currentTime, gain = audio.createGain(), filter = audio.createBiquadFilter();
    filter.type = 'lowpass'; filter.frequency.value = 1400;
    gain.gain.setValueAtTime(0, t); gain.gain.linearRampToValueAtTime(0.12, t + 0.05); gain.gain.setValueAtTime(0.12, t + 0.55); gain.gain.linearRampToValueAtTime(0, t + 0.9);
    filter.connect(gain).connect(audio.destination);
    for (const f of [311, 370, 466]) { const o = audio.createOscillator(); o.type = 'sawtooth'; o.frequency.value = f; o.connect(filter); o.start(t); o.stop(t + 0.95); }
  }

  function steer(dt) {
    const throttle = drive.throttle || (keys.arrowup || keys.w ? 1 : keys.arrowdown || keys.s || keys[' '] ? -1 : 0);
    if (drive.auto !== null) {
      // Autopilot: full speed, then brake to stop on the platform.
      const left = ahead(drive.dist, shots[drive.auto].dist), goal = Math.min(MAX, Math.sqrt(2 * BRAKE * 0.8 * Math.max(0, left - 0.2)));
      drive.speed += clamp(goal - drive.speed, -BRAKE * dt, ACCEL * dt);
      if (left < 0.35 || left > R.LENGTH - 1) { drive.speed = 0; drive.dist = shots[drive.auto].dist; drive.auto = null; }
    } else if (throttle > 0) drive.speed = Math.min(MAX, drive.speed + ACCEL * dt);
    else if (throttle < 0) drive.speed = drive.speed > 0.05 ? Math.max(0, drive.speed - BRAKE * dt) : Math.max(-4, drive.speed - ACCEL * 0.5 * dt);
    else drive.speed -= Math.sign(drive.speed) * Math.min(Math.abs(drive.speed), DRAG * dt);
    drive.dist = ((drive.dist + drive.speed * dt) % R.LENGTH + R.LENGTH) % R.LENGTH;

    // Where are we: at a platform, and what comes next?
    let at = null, next = stops[0], toNext = Infinity;
    for (const s of stops) {
      // Anywhere along the platform counts, not just its middle.
      if (gap(drive.dist, s.dist) < PLATFORM && Math.abs(drive.speed) < 1.5) at = s.index;
      const fwd = ahead(drive.dist, s.dist);
      if (fwd > 2 && fwd < toNext) { toNext = fwd; next = s; }
    }
    if (at !== null) drive.visited.add(at);
    const now = performance.now();
    if (at !== drive.at || now - drive.sent > 150) {
      drive.at = at; drive.sent = now;
      R.curve.getPointAt(drive.dist / R.LENGTH, p); R.curve.getTangentAt(drive.dist / R.LENGTH, d);
      onDrive({ speed: drive.speed, at, next: next.index, toNext, auto: drive.auto, visited: [...drive.visited], x: p.x, z: p.z, dist: drive.dist, heading: Math.atan2(d.x, d.z) });
    }
  }

  /* ---------- Station pins ---------- */
  const anchor = shots.map(s => s.look.clone().add(v(0, 7, 0))), projected = v(0, 0, 0);
  function placePins(show) {
    pins().forEach((el, i) => {
      if (!el) return;
      projected.copy(anchor[i]).project(camera);
      const visible = show > 0.02 && projected.z < 1 && Math.abs(projected.x) < 1.1 && Math.abs(projected.y) < 1.1;
      el.classList.toggle('on', visible);
      if (!visible) return;
      const scale = drive.on ? clamp(1.4 - camera.position.distanceTo(anchor[i]) / 160, 0.6, 1) : 1;
      el.style.transform = `translate(${((projected.x + 1) / 2) * width}px, ${((1 - projected.y) / 2) * height}px) scale(${scale.toFixed(3)})`;
      el.style.opacity = show.toFixed(3);
    });
  }

  let u = track.read().u, dwell = 0, room = 0, id = 0, time = 0, last = 0, slow = 0, fast = 0, lastDrawn = '';
  function frame(now) {
    id = requestAnimationFrame(frame);
    if (isPaused() || document.hidden) { last = now; return; }
    const raw = now - last, dt = Math.min(raw, 60) / 1000; last = now;
    const still = reduced.matches, k = still ? 1 : 1 - Math.exp(-dt * 5.5);
    room += ((hasPanel() ? 1 : 0) - room) * k;
    if (!still) time += dt;
    let dist, order, near, away = 0, show = 0, blur = 3;

    if (drive.on) {
      steer(dt);
      // The cargo is sorted by the passengers delivered: raw data becomes gold.
      dist = drive.dist; order = drive.progress;
      // Chase camera behind the train, turned and zoomed by the player.
      R.curve.getPointAt(dist / R.LENGTH, p); R.curve.getTangentAt(dist / R.LENGTH, d);
      const yaw = Math.atan2(d.x, d.z) + Math.PI + drive.yaw, r = drive.zoom;
      wantLook.copy(p).add(v(0, 2.2, 0));
      want.set(Math.sin(yaw) * Math.cos(drive.pitch) * r, Math.sin(drive.pitch) * r, Math.cos(yaw) * Math.cos(drive.pitch) * r).add(wantLook);
      want.y = Math.max(want.y, p.y + 1.5);
      const follow = still ? 1 : 1 - Math.exp(-dt * 4);
      pos.lerp(want, follow); look.lerp(wantLook, follow);
      near = stops.reduce((best, s) => (gap(dist, s.dist) < gap(dist, best.dist) ? s : best)).index;
      onMove(near);
      scene.fog.near = 120; scene.fog.far = 380;
      show = 1; blur = 1.8;
      camera.setViewOffset(width, height, -width * 0.1 * room, 0, width, height);
    } else {
      const goal = track.read();
      // During a flight the train jumps straight to the new stop; the camera does the travelling.
      if (flight) { u = goal.u; dwell = goal.dwell; } else { u += (goal.u - u) * k; dwell += (goal.dwell - dwell) * k; }
      px += (pointerX - px) * k * 0.6; py += (pointerY - py) * k * 0.6;
      onMove(u);
      const i = Math.min(Math.floor(u), shots.length - 2), f = clamp(u - i), s = still ? Math.round(f) : ease(f);
      const a = shots[i], b = shots[i + 1];
      const nextDist = b.dist < a.dist ? b.dist + R.LENGTH : b.dist;
      dist = a.dist + (nextDist - a.dist) * s; order = clamp(u / (end - 1)); near = u;
      // Camera travels an arc through the via point and keeps an eye on the train.
      const c = 2 * s * (1 - s), watch = Math.sin(s * Math.PI) ** 2 * (i === end - 1 ? 0 : 0.85);
      for (const ax of ['x', 'y', 'z']) {
        const ctrl = 2 * a.via[ax] - (a.pos[ax] + b.pos[ax]) / 2;
        pos[ax] = (1 - s) ** 2 * a.pos[ax] + c * ctrl + s * s * b.pos[ax];
      }
      look.lerpVectors(a.look, b.look, s).lerp(R.curve.getPointAt((dist / R.LENGTH) % 1), watch);
      if (portrait && i === 0) { pos.x -= 7 * (1 - s); look.x -= 7 * (1 - s); }
      away = i === end - 1 ? s : 0;
      const open = clamp(u); // hazier at the start, so nothing distracts from the headline
      scene.fog.near = 80 + open * 55 + away * 260; scene.fog.far = 190 + open * 170 + away * 420;
      const drift = still ? 0 : Math.sin(time * 0.22) * 0.6 + (dwell - 0.5) * 3 * (1 - s);
      const dx = look.x - pos.x, dz = look.z - pos.z, len = Math.hypot(dx, dz) || 1;
      const shift = drift + (still ? 0 : px * 3);
      pos.x += (-dz / len) * shift; pos.z += (dx / len) * shift; pos.y -= still ? 0 : py * 2;
      if (portrait) pos.addScaledVector(v(dx, 0, dz).normalize(), -(a.back + (b.back - a.back) * s));
      const side = a.side + (b.side - a.side) * s;
      if (portrait) camera.setViewOffset(width, height, 0, height * (side * 0.27 - (1 - side) * 0.2), width, height);
      else camera.setViewOffset(width, height, -width * (0.15 * side + 0.1 * room), -height * 0.13 * (1 - side), width, height);
      show = clamp((u - (end - 0.45)) / 0.4);
      blur = 1.5 + away * 3;
    }

    // Blend from where the camera was when a flight began, with a hop over the city.
    if (flight) {
      flight.t = still ? 1 : flight.t + dt / flight.seconds;
      const s = ease(clamp(flight.t)), hop = Math.sin(s * Math.PI) * Math.min(60, flight.pos.distanceTo(pos) * 0.35);
      seen.lerpVectors(flight.pos, pos, s); seen.y += hop; seenLook.lerpVectors(flight.look, look, s);
      if (flight.t >= 1) flight = null;
    } else { seen.copy(pos); seenLook.copy(look); }
    camera.position.copy(seen); camera.lookAt(seenLook); camera.updateMatrixWorld();

    if (night.t !== night.goal) {
      night.t = still ? night.goal : night.goal > night.t ? Math.min(night.goal, night.t + dt / 1.6) : Math.max(night.goal, night.t - dt / 1.6);
      applyNight(); lastDrawn = '';
    }
    nightSky.position.copy(seen);
    const key = `${night.t.toFixed(3)}|${dist.toFixed(3)}|${seen.x.toFixed(3)},${seen.y.toFixed(3)},${seen.z.toFixed(3)}|${width}x${height}|${room.toFixed(3)}`;
    if (still && key === lastDrawn) return;
    lastDrawn = key;

    train(dist, order, time);
    life(time);
    const stopped = drive.on ? (Math.abs(drive.speed) < 0.3 ? drive.at : null) : (Math.abs(u - Math.round(u)) < 0.03 && Math.round(u) < end ? Math.round(u) : null);
    people(time, stopped, near, still ? 1 : dt);
    sky.material.uniforms.time.value = time;
    for (const [at, animate] of scenes) if (Math.abs(near - at) < 1.2 || away) animate(time);
    awards(time, clamp(1 - Math.abs(near - AWARDS) * 2.2) * (still ? 0 : 1));
    lens.uniforms.amount.value = still ? 0 : blur * ratio;
    placePins(show);
    composer.render();

    // Trade quality for smoothness when the device struggles: ambient occlusion goes first.
    if (raw < 200) {
      slow = raw > 23 ? slow + 1 : Math.max(0, slow - 0.5);
      fast = raw < 17.5 ? fast + 1 : 0;
      if (slow > 24 && ao?.enabled) { ao.enabled = false; slow = 0; }
      else if (slow > 24 && ratio > 0.7) { ratio = Math.max(0.7, ratio * 0.84); renderer.setPixelRatio(ratio); resize(); slow = 0; }
      else if (fast > 600 && ratio < maxRatio) { ratio = Math.min(maxRatio, ratio * 1.1); renderer.setPixelRatio(ratio); resize(); fast = 0; }
    }
  }
  id = requestAnimationFrame(now => { last = now; frame(now); onReady(); setTimeout(upgrade, 300); });

  /* ---------- Photo detail, loaded once the city is on screen ----------
     Ground textures and a real sky photo (both CC0, Poly Haven). Without them the city still looks complete. */
  let gone = false;
  function upgrade() {
    W.loadPhotos().then(() => { lastDrawn = ''; }).catch(error => console.warn('Textures unavailable.', error));
    new HDRLoader().setDataType(THREE.FloatType).load('/line/tex/sky.hdr', photo => {
      if (gone) { photo.dispose(); return; }
      // Turn the photo so its sun stands where the shadows say the sun is.
      const { data, width, height } = photo.image;
      let best = 0, at = 0;
      for (let i = 0; i < width * height; i++) { const l = data[i * 4] + data[i * 4 + 1] + data[i * 4 + 2]; if (l > best) { best = l; at = i; } }
      const photoAngle = ((at % width + 0.5) / width - 0.5) * Math.PI * 2, ourAngle = Math.atan2(W.SUN.z, W.SUN.x);
      photo.mapping = THREE.EquirectangularReflectionMapping;
      const gen = new THREE.PMREMGenerator(renderer), env = gen.fromEquirectangular(photo).texture;
      gen.dispose(); photo.dispose();
      scene.environment?.dispose();
      scene.environment = env; envDay = 0.42; applyNight(); scene.environmentRotation.set(0, ourAngle - photoAngle, 0);
      lastDrawn = '';
    }, undefined, error => console.warn('Sky photo unavailable.', error));
  }

  return {
    // Fly the camera to the stop the page has just jumped to.
    flyTo() { fly(1.8); },
    // Start or stop driving. Stopping returns the station to show in the page.
    setDrive(on) {
      if (on === drive.on) return null;
      fly(on ? 1.4 : 1.8);
      if (on) {
        const i = clamp(Math.round(track.read().u), 1, end - 1);
        Object.assign(drive, { on: true, dist: shots[i].dist, speed: 0, throttle: 0, auto: null, yaw: 0.5, pitch: 0.42, zoom: 24, at: null });
        return null;
      }
      drive.on = false;
      return stops.reduce((best, s) => (gap(drive.dist, s.dist) < gap(drive.dist, best.dist) ? s : best)).index;
    },
    setThrottle(value) { drive.throttle = value; if (value) drive.auto = null; },
    driveTo(index) { if (drive.on && index > 0 && index < end) drive.auto = index; },
    // Share of passengers delivered, 0 to 1, and the golden train once they all are.
    setProgress(value) { drive.progress = clamp(value); },
    setGolden(on) { train.golden(on); lastDrawn = ''; },
    // Fade to night (true) or back to day.
    setNight(on) { night.goal = on ? 1 : 0; lastDrawn = ''; },
    // The line seen from above, for the map: track points [x, z, distance, height], stations and landmarks.
    map() {
      return {
        length: R.LENGTH,
        path: R.SAMPLES.filter((_, i) => i % 4 === 0).map(q => [q.p.x, q.p.z, q.s, q.p.y]),
        stops: shots.slice(1, end).map((s, i) => ({ index: i + 1, x: s.look.x, z: s.look.z, dist: s.dist })),
        lake: R.LAKE, mountain: R.MOUNTAIN, tunnel: R.TUNNEL, plaza: { x: 3, z: -18, r: 22 }, central: { x: -20, z: 4 },
      };
    },
    horn,
    stop() {
      gone = true;
      cancelAnimationFrame(id);
      off.forEach(fn => fn());
      audio?.close();
      scene.traverse(node => { node.geometry?.dispose(); node.material?.map?.dispose(); node.material?.dispose?.(); });
      scene.environment?.dispose();
      composer.dispose?.(); target.dispose();
      renderer.dispose();
    },
  };
}
