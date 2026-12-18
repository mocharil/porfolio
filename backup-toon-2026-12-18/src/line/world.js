// Builds the city. Everything is generated from primitives: no models, no photos.
import * as THREE from 'three';
import { curve, LENGTH, SAMPLES, CLIMB, TUNNEL, LAKE, MOUNTAIN, NABATI, TELKOM, INDICATOR, STOPS } from './route.js';

export const C = {
  ink: '#2b0f3a', mango: '#ffc93c', sun: '#ffe59a', red: '#f0442c', redDeep: '#b92c17',
  ground: '#1b8a66', lawn: '#2fa67a', lawn2: '#157556', leaf: '#0f6a4c', leaf2: '#57b865',
  white: '#fffaf2', stone: '#f1dfd0', pink: '#ff9fb5', rose: '#e8607f', cobalt: '#2c4bd8',
  sky: '#86b7ff', plum: '#5a2a6e', road: '#4b2459', gold: '#ffb700', hill: '#f5a623', hill2: '#ee8a34',
};

// Seeded random, so the city looks the same on every visit.
export const rng = (seed => () => {
  seed = (seed + 0x6d2b79f5) | 0;
  let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
  t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
})(20);

const ramp = new THREE.DataTexture(new Uint8Array([120, 190, 255]), 3, 1, THREE.RedFormat);
ramp.minFilter = ramp.magFilter = THREE.NearestFilter;
ramp.needsUpdate = true;
export const toon = new THREE.MeshToonMaterial({ vertexColors: true, gradientMap: ramp, side: THREE.DoubleSide });
const inkLine = new THREE.LineBasicMaterial({ color: C.ink });

// Collects primitives into one mesh plus one outline, to keep draw calls low.
export class Kit {
  constructor() { this.p = []; this.n = []; this.c = []; this.e = []; }
  add(geo, color, { x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0, line = true } = {}) {
    const m = new THREE.Matrix4().makeRotationFromEuler(new THREE.Euler(rx, ry, rz)).setPosition(x, y, z);
    const g = (geo.index ? geo.toNonIndexed() : geo.clone()).applyMatrix4(m);
    const col = new THREE.Color(color);
    const { position, normal } = g.attributes;
    for (let i = 0; i < position.count; i++) {
      this.p.push(position.getX(i), position.getY(i), position.getZ(i));
      this.n.push(normal.getX(i), normal.getY(i), normal.getZ(i));
      this.c.push(col.r, col.g, col.b);
    }
    if (line) {
      const a = new THREE.EdgesGeometry(geo, 32).applyMatrix4(m).attributes.position;
      for (let i = 0; i < a.count; i++) this.e.push(a.getX(i), a.getY(i), a.getZ(i));
    }
    return this;
  }
  // y is the base of the shape, which makes stacking easy.
  box(x, y, z, w, h, d, color, o = {}) {
    return this.add(new THREE.BoxGeometry(w, h, d), color, { x, y: y + h / 2, z, ...o });
  }
  cyl(x, y, z, r, h, color, o = {}) {
    return this.add(new THREE.CylinderGeometry(o.top ?? r, r, h, o.seg ?? 16), color, { x, y: y + h / 2, z, ...o });
  }
  ball(x, y, z, r, color, o = {}) {
    return this.add(new THREE.SphereGeometry(r, o.seg ?? 14, o.seg ?? 10), color, { x, y, z, line: false, ...o });
  }
  // One quad facing the given direction, whatever the corner order.
  quad(a, b, c, d, normal, color) {
    const u = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], w = [c[0] - a[0], c[1] - a[1], c[2] - a[2]];
    const facing = (u[1] * w[2] - u[2] * w[1]) * normal[0] + (u[2] * w[0] - u[0] * w[2]) * normal[1] + (u[0] * w[1] - u[1] * w[0]) * normal[2];
    const len = Math.hypot(...normal), col = new THREE.Color(color);
    for (const q of facing >= 0 ? [a, b, c, a, c, d] : [a, c, b, a, d, c]) {
      this.p.push(...q); this.n.push(normal[0] / len, normal[1] / len, normal[2] / len); this.c.push(col.r, col.g, col.b);
    }
    return this;
  }
  seg(a, b) { this.e.push(...a, ...b); return this; }
  geometry() {
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(this.p, 3));
    g.setAttribute('normal', new THREE.Float32BufferAttribute(this.n, 3));
    g.setAttribute('color', new THREE.Float32BufferAttribute(this.c, 3));
    return g;
  }
  build({ shadow = true } = {}) {
    const group = new THREE.Group();
    const mesh = new THREE.Mesh(this.geometry(), toon);
    mesh.castShadow = shadow;
    mesh.receiveShadow = true;
    group.add(mesh);
    if (this.e.length) {
      const g = new THREE.BufferGeometry();
      g.setAttribute('position', new THREE.Float32BufferAttribute(this.e, 3));
      group.add(new THREE.LineSegments(g, inkLine));
    }
    return group;
  }
}

export function sign(text, w, h, bg = C.ink, fg = '#fff') {
  const c = document.createElement('canvas');
  c.width = 512; c.height = Math.round((512 * h) / w);
  const g = c.getContext('2d');
  g.fillStyle = bg; g.fillRect(0, 0, c.width, c.height);
  g.fillStyle = fg; g.textAlign = 'center'; g.textBaseline = 'middle';
  let size = c.height * 0.72;
  const font = s => `700 ${s}px Bahnschrift, "DIN Alternate", "Roboto Condensed", "Arial Narrow", sans-serif`;
  g.font = font(size);
  size = Math.min(size, (size * 460) / g.measureText(text).width);
  g.font = font(size);
  g.fillText(text, 256, c.height / 2 + size * 0.05);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4;
  return new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ map: t }));
}

// A white board that shows a logo once the file has loaded.
export function logoSign(url, w, h) {
  const c = document.createElement('canvas');
  c.width = 768; c.height = Math.round((768 * h) / w);
  const g = c.getContext('2d');
  g.fillStyle = '#fff'; g.fillRect(0, 0, c.width, c.height);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4;
  const img = new Image();
  img.onload = () => {
    const k = Math.min((c.width * 0.86) / img.width, (c.height * 0.78) / img.height);
    g.drawImage(img, (c.width - img.width * k) / 2, (c.height - img.height * k) / 2, img.width * k, img.height * k);
    t.needsUpdate = true;
  };
  img.src = url;
  return new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ map: t }));
}

/* ---------- The line ---------- */
// Runs along the samples and hands each pair to a callback.
const each = fn => SAMPLES.forEach((q, i) => fn(q, SAMPLES[(i + 1) % SAMPLES.length], i));
const beside = (q, off, y = 0) => [q.p.x - q.d.z * off, q.p.y + y, q.p.z + q.d.x * off];

function ribbon(kit, offset, width, y, color) {
  const l = offset - width / 2, r = offset + width / 2;
  each((a, b) => kit.quad(beside(a, l, y), beside(a, r, y), beside(b, r, y), beside(b, l, y), [0, 1, 0], color));
}

function buildTrack(scene) {
  const k = new Kit();
  ribbon(k, 0, 4.6, 0.16, C.plum);
  ribbon(k, 0, 3.8, 0.2, C.stone);
  ribbon(k, -0.9, 0.22, 0.36, C.ink);
  ribbon(k, 0.9, 0.22, 0.36, C.ink);
  const climbing = q => q.s > CLIMB[0] - 8 && q.s < CLIMB[1] + 2;
  // Bridge deck edges
  each((a, b) => {
    if (a.p.y < 0.04 || climbing(a)) return;
    const la = -Math.min(0.7, a.p.y), lb = -Math.min(0.7, b.p.y);
    for (const side of [-2.3, 2.3]) {
      k.quad(beside(a, side, 0.16), beside(b, side, 0.16), beside(b, side, lb), beside(a, side, la), [-a.d.z * side, 0, a.d.x * side], C.white);
      k.seg(beside(a, side, 0.17), beside(b, side, 0.17)).seg(beside(a, side, la), beside(b, side, lb));
    }
  });
  // Piers, skipped where one would land on the track below
  let last = -99;
  for (const q of SAMPLES) {
    if (q.p.y < 1.5 || climbing(q) || q.s - last < 8) continue;
    if (SAMPLES.some(o => Math.abs(o.s - q.s) > 15 && o.p.y < q.p.y - 2 && Math.hypot(o.p.x - q.p.x, o.p.z - q.p.z) < 4.2)) continue;
    last = q.s;
    k.box(q.p.x, 0, q.p.z, 2.6, q.p.y - 0.7, 0.9, C.stone, { ry: Math.atan2(q.d.x, q.d.z) });
  }
  // Cable-stayed bridge over the lake
  for (const px of [21, -5]) {
    const i = SAMPLES.reduce((m, q, j) => (q.p.z < -100 && Math.abs(q.p.x - px) < Math.abs(SAMPLES[m].p.x - px) ? j : m), SAMPLES.findIndex(q => q.p.z < -112 && q.p.x < 30));
    const q = SAMPLES[i], ry = Math.atan2(q.d.x, q.d.z), top = 25;
    for (const side of [-3, 3]) {
      const [x, , z] = beside(q, side);
      k.box(x, 0, z, 0.9, top, 1.3, C.red, { ry });
      for (const step of [-40, -31, -22, -13, 13, 22, 31, 40]) k.seg([x, top - 1 - (40 - Math.abs(step)) * 0.12, z], beside(SAMPLES[i + step], side * 0.77, 0.2));
    }
    for (const y of [11, 19]) k.box(q.p.x, y, q.p.z, 5.4, 0.9, 1, C.red, { ry });
  }
  scene.add(k.build());

  const n = Math.round(LENGTH / 1.45), ties = new THREE.InstancedMesh(new Kit().box(0, 0.2, 0, 3, 0.1, 0.5, C.plum, { line: false }).geometry(), toon, n), m = new THREE.Object3D();
  m.rotation.order = 'YXZ';
  for (let i = 0; i < n; i++) {
    const p = curve.getPointAt(i / n), d = curve.getTangentAt(i / n);
    m.position.copy(p); m.rotation.set(-Math.asin(d.y), Math.atan2(d.x, d.z), 0); m.updateMatrix(); ties.setMatrixAt(i, m.matrix);
  }
  ties.frustumCulled = false; ties.receiveShadow = true; scene.add(ties);
}

// A green hill the train disappears into
function buildTunnel(scene) {
  const { x, z, r, h } = TUNNEL, k = new Kit();
  k.add(new THREE.SphereGeometry(1, 18, 7, 0, 6.3, 0, Math.PI / 2).scale(r, h, r), C.lawn, { x, z, line: false });
  k.add(new THREE.SphereGeometry(1, 14, 6, 0, 6.3, 0, Math.PI / 2).scale(r * 0.7, h * 0.75, r * 0.7), C.leaf2, { x: x + 8, z: z - 8, line: false });
  const inside = q => Math.hypot(q.p.x - x, q.p.z - z) < r - 0.4;
  each((a, b) => {
    if (inside(a) === inside(b)) return;
    const ry = Math.atan2(a.d.x, a.d.z);
    k.box(a.p.x, 0, a.p.z, 7, 6.6, 2.6, C.stone, { ry }).box(a.p.x, 6.6, a.p.z, 7.8, 0.6, 3.2, C.red, { ry }).box(a.p.x, 0.15, a.p.z, 4.6, 5.3, 2.8, C.ink, { ry });
  });
  scene.add(k.build());
}

function buildLake(scene) {
  const shape = grow => new THREE.Shape(Array.from({ length: 40 }, (_, i) => {
    const a = (i / 40) * Math.PI * 2, w = 1 + Math.sin(a * 3) * 0.06 + Math.sin(a * 5 + 1) * 0.04;
    return new THREE.Vector2(Math.cos(a) * (LAKE.rx * w + grow), Math.sin(a) * (LAKE.rz * w + grow));
  }));
  const k = new Kit(), flat = { x: LAKE.x, z: LAKE.z, rx: -Math.PI / 2, line: false };
  k.add(new THREE.ShapeGeometry(shape(1.8)), C.stone, { ...flat, y: 0.12 }).add(new THREE.ShapeGeometry(shape(0)), C.sky, { ...flat, y: 0.14 }).add(new THREE.ShapeGeometry(shape(-5)), '#5f97f5', { ...flat, y: 0.15 });
  for (let i = 0; i < 26; i++) {
    const a = rng() * 6.3, r = Math.sqrt(rng()) * 0.8;
    k.box(LAKE.x + Math.cos(a) * LAKE.rx * r, 0.15, LAKE.z + Math.sin(a) * LAKE.rz * r, 1.5 + rng() * 2.5, 0.02, 0.18, C.white, { line: false });
  }
  scene.add(k.build({ shadow: false }));
}

function tower(k, x, z, w, h, d, color, band, style) {
  k.box(x, 0, z, w, h, d, color);
  if (style === 0) {
    for (let y = 1.6; y < h - 1; y += 1.7) k.box(x, y, z, w + 0.12, 0.75, d + 0.12, band, { line: false });
  } else if (style === 1) {
    const cols = Math.max(2, Math.round(w / 1.3));
    for (let i = 0; i < cols; i++) k.box(x - w / 2 + (w * (i + 0.5)) / cols, 1.4, z, (w / cols) * 0.5, h - 2.4, d + 0.14, band, { line: false });
  } else {
    for (let y = 1.4; y < h - 1; y += 1.8) for (let i = -1; i <= 1; i++) {
      k.box(x + (i * w) / 3.3, y, z, w / 5, 0.95, d + 0.14, band, { line: false });
      k.box(x, y, z + (i * d) / 3.3, w + 0.14, 0.95, d / 5, band, { line: false });
    }
  }
  k.box(x, h, z, w * 0.55, 0.8, d * 0.55, band);
}

export function buildCity(scene, { lite }) {
  const g = new Kit();
  g.add(new THREE.CircleGeometry(340, 64), C.ground, { z: -60, rx: -Math.PI / 2, line: false });
  for (let i = 0; i < 46; i++) {
    const a = rng() * 6.28, r = 15 + rng() * 135;
    g.add(new THREE.CircleGeometry(6 + rng() * 12, 7), rng() > 0.5 ? C.lawn : C.lawn2, { x: Math.cos(a) * r, y: 0.02 + i * 0.0015, z: -60 + Math.sin(a) * r, rx: -Math.PI / 2, rz: rng() * 6, line: false });
  }
  // City plaza and streets
  g.add(new THREE.CircleGeometry(18, 40), C.stone, { x: 3, y: 0.1, z: -18, rx: -Math.PI / 2, line: false });
  g.add(new THREE.RingGeometry(18, 22, 48), C.road, { x: 3, y: 0.11, z: -18, rx: -Math.PI / 2, line: false });
  for (const [x, z, ry] of [[0, 5, 0], [33, -15, Math.PI / 2], [0, -35, 0], [-34, -15, Math.PI / 2]]) g.box(x, 0, z, 4, 0.1, 24, C.road, { ry, line: false });
  scene.add(g.build({ shadow: false }));
  buildLake(scene);
  buildTrack(scene);
  buildTunnel(scene);

  // Skyline
  const k = new Kit();
  const palette = [[C.white, C.sky], [C.pink, C.plum], [C.cobalt, C.sky], [C.stone, C.cobalt], [C.rose, C.white], [C.white, C.rose], [C.sky, C.white]];
  const blocks = [[-13, -20, 5, 14, 5], [-7, -25, 5, 19, 5], [0, -27, 6, 13, 5], [7, -22.4, 4.6, 22, 4.6], [13, -20, 5, 16, 5], [-11.5, -12, 4.5, 10, 5], [-8, -17, 4, 12, 4], [14.5, -12, 4.4, 11, 4.5], [8.5, -17.5, 4, 15, 4], [0, -21, 4.5, 17, 4.5], [-8.5, -7.5, 4, 6, 4], [11, -5, 5, 7, 4], [-4, -5, 4, 4.5, 3.5]];
  blocks.forEach(([x, z, w, h, d], i) => tower(k, x, z, w, h, d, ...palette[i % palette.length], i % 3));
  // National monument
  k.cyl(2, 0, -9.5, 3.6, 0.6, C.white, { seg: 8 }).cyl(2, 0.6, -9.5, 1.2, 1.6, C.white, { top: 2.9, seg: 4, ry: 0.78 });
  k.cyl(2, 2.2, -9.5, 0.85, 12, C.white, { top: 0.4, seg: 4, ry: 0.78 }).cyl(2, 14.2, -9.5, 0.9, 0.35, C.stone, { seg: 8 });
  k.add(new THREE.SphereGeometry(0.75, 10, 8).scale(1, 1.5, 1), C.gold, { x: 2, y: 15.4, z: -9.5, line: false });
  // Elevated commuter line
  for (let i = 0; i < 24; i++) {
    const a = (i / 24) * Math.PI * 2;
    k.box(3 + Math.cos(a) * 20, 0, -18 + Math.sin(a) * 20, 0.7, 4.2, 0.7, C.stone, { ry: -a });
  }
  k.add(new THREE.CylinderGeometry(20.9, 20.9, 0.6, 64, 1, true), C.white, { x: 3, y: 4.5, z: -18 });
  k.add(new THREE.CylinderGeometry(19.1, 19.1, 0.6, 64, 1, true), C.white, { x: 3, y: 4.5, z: -18 });
  k.add(new THREE.RingGeometry(19.1, 20.9, 64), C.stone, { x: 3, y: 4.8, z: -18, rx: -Math.PI / 2, line: false });
  scene.add(k.build());

  // Layered paper hills and the sun
  const flat = c => new THREE.MeshBasicMaterial({ color: c, fog: false });
  const sun = new THREE.Mesh(new THREE.CircleGeometry(44, 48), flat(C.sun));
  sun.position.set(84, 34, -300); scene.add(sun);
  for (let i = 0; i < 26; i++) {
    const a = (i / 26) * Math.PI * 2 + rng() * 0.2, r = i % 2 ? 255 : 228;
    const hill = new THREE.Mesh(new THREE.SphereGeometry(1, 20, 10), flat(i % 2 ? C.hill : C.hill2));
    hill.position.set(Math.cos(a) * r, -2, -60 + Math.sin(a) * r);
    hill.scale.set(32 + rng() * 26, 12 + rng() * 16, 32 + rng() * 18);
    scene.add(hill);
  }

  trees(scene, lite ? 190 : 400);
}

function trees(scene, count) {
  const round = new Kit().cyl(0, 0, 0, 0.22, 1.6, C.plum, { seg: 6, line: false })
    .add(new THREE.IcosahedronGeometry(1.35, 1).scale(1.15, 0.8, 1.15), C.leaf, { y: 2.2 }).add(new THREE.IcosahedronGeometry(0.9, 1).scale(1.15, 0.75, 1.15), C.leaf2, { x: 0.35, y: 2.95, z: 0.2 });
  const palm = new Kit().cyl(0, 0, 0, 0.22, 4.2, C.stone, { top: 0.13, seg: 6, line: false });
  for (let i = 0; i < 7; i++) {
    const a = (i / 7) * Math.PI * 2;
    palm.add(new THREE.ConeGeometry(0.36, 2.3, 4).scale(1, 1, 0.3), i % 2 ? C.leaf2 : C.leaf, { x: Math.cos(a) * 0.95, y: 4.05, z: Math.sin(a) * 0.95, ry: -a, rz: -1.95 });
  }
  // Keep trees off the track, the stations and the camera's sight lines.
  const keepOut = [[NABATI.x, NABATI.z, 17], [3, -18, 24], [-20, 3, 14], [12, 9, 6], [60, -16, 15], [106, -82, 16], [60, -134, 17], [-44, -128, 17], [-62, -12, 18], [MOUNTAIN.x, MOUNTAIN.z, 29], [MOUNTAIN.x, MOUNTAIN.z + 31, 9], [TUNNEL.x + 3, TUNNEL.z - 3, 15], [TELKOM.x, TELKOM.z, 17], [INDICATOR.x, INDICATOR.z, 17]];
  const sight = STOPS.slice(0, -1).map(({ pos, look }) => [pos, look]);
  const blocks = ([a, b], x, z) => {
    const dx = b.x - a.x, dz = b.z - a.z, t = Math.min(0.85, Math.max(-0.1, ((x - a.x) * dx + (z - a.z) * dz) / (dx * dx + dz * dz)));
    return Math.hypot(x - a.x - dx * t, z - a.z - dz * t) < 5 + t * 5;
  };
  const spots = [[], []];
  let guard = 0;
  while (spots[0].length + spots[1].length < count && guard++ < 9000) {
    const a = rng() * 6.28, r = Math.sqrt(rng()) * 160, x = Math.cos(a) * r, z = -60 + Math.sin(a) * r;
    if (keepOut.some(([kx, kz, kr]) => Math.hypot(x - kx, z - kz) < kr)) continue;
    if (Math.hypot((x - LAKE.x) / (LAKE.rx + 4), (z - LAKE.z) / (LAKE.rz + 4)) < 1) continue;
    if (sight.some(line => blocks(line, x, z))) continue;
    if (SAMPLES.some((q, i) => i % 5 === 0 && Math.hypot(x - q.p.x, z - q.p.z) < 4.8)) continue;
    spots[rng() > 0.62 ? 1 : 0].push([x, z]);
  }
  const m = new THREE.Object3D();
  [round, palm].forEach((kit, i) => {
    const inst = new THREE.InstancedMesh(kit.geometry(), toon, spots[i].length);
    spots[i].forEach(([x, z], j) => {
      m.position.set(x, 0, z); m.rotation.y = rng() * 6; m.scale.setScalar(0.8 + rng() * 0.75); m.updateMatrix();
      inst.setMatrixAt(j, m.matrix);
    });
    inst.castShadow = true;
    scene.add(inst);
  });
}

/* ---------- Central: the home depot ---------- */
export function buildCentral(scene) {
  const k = new Kit(), x = -20, z = 4;
  k.box(x, 0, z + 5.2, 26, 0.7, 4, C.stone);
  k.box(x, 0, z, 22, 4.4, 7, C.white);
  k.add(new THREE.CylinderGeometry(3.9, 3.9, 23, 20, 1, false, 0, Math.PI), C.red, { x, y: 4.2, z, rz: Math.PI / 2, rx: 0 });
  for (let i = -3; i <= 3; i++) {
    k.box(x + i * 3, 0.7, z + 3.5, 1.9, 2.9, 0.16, i === 0 ? C.cobalt : C.plum);
    k.add(new THREE.CylinderGeometry(0.95, 0.95, 0.16, 14, 1, false, 0, Math.PI), i === 0 ? C.cobalt : C.plum, { x: x + i * 3, y: 3.6, z: z + 3.5, rx: Math.PI / 2, ry: Math.PI / 2, line: false });
  }
  // Platform canopy
  k.box(x, 4.1, z + 5.6, 25, 0.3, 4, C.mango);
  for (const o of [-11, -5.5, 5.5, 11]) k.box(x + o, 0.7, z + 6.8, 0.3, 3.4, 0.3, C.ink, { line: false });
  // Clock tower
  k.box(x + 13.5, 0, z, 4, 11, 4, C.white).box(x + 13.5, 11, z, 4.6, 0.6, 4.6, C.red).cyl(x + 13.5, 11.6, z, 3.1, 3, C.red, { top: 0.05, seg: 4, ry: 0.78 });
  k.cyl(x + 13.5, 8.8, z + 2.05, 1.35, 0.14, C.ink, { rx: Math.PI / 2, seg: 24 }).cyl(x + 13.5, 8.8, z + 2.14, 1.1, 0.14, C.white, { rx: Math.PI / 2, seg: 24, line: false });
  k.box(x + 13.5, 8.8, z + 2.28, 0.16, 0.85, 0.06, C.ink, { line: false }).box(x + 13.8, 8.75, z + 2.28, 0.7, 0.16, 0.06, C.ink, { line: false });
  scene.add(k.build());
  const s = sign('ARIL CENTRAL', 10, 1.5); s.position.set(x, 5.35, z + 7.62); scene.add(s);
  const back = new Kit().box(x, 4.5, z + 7.5, 10.4, 1.8, 0.16, C.ink).build(); scene.add(back);
}

/* ---------- Indosat: agents around an orchestrator ---------- */
export function buildIndosat(scene) {
  const root = new THREE.Group(); root.position.set(60, 0, -16); root.rotation.y = -Math.PI / 2; scene.add(root);
  const k = new Kit();
  k.box(0, 0, 9.6, 22, 0.7, 4, C.stone);
  k.cyl(0, 0, 0, 10.5, 0.8, C.white, { seg: 10 }).cyl(0, 0.8, 0, 9.6, 0.15, C.pink, { seg: 10 });
  // Orchestrator core
  k.cyl(0, 0.9, 0, 2.6, 1.2, C.plum, { seg: 8 }).cyl(0, 2.1, 0, 1.7, 5, C.white, { seg: 8 });
  for (const y of [2.9, 4.2, 5.5]) k.cyl(0, y, 0, 1.82, 0.5, C.cobalt, { seg: 8, line: false });
  k.cyl(0, 7.1, 0, 2.5, 0.5, C.plum, { seg: 8 });
  // Desks
  const agents = [];
  const n = 6;
  for (let i = 0; i < n; i++) {
    const a = (i / n) * Math.PI * 2 + 0.52, x = Math.cos(a) * 7, z = Math.sin(a) * 7;
    k.cyl(x, 0.95, z, 1.5, 0.5, i % 2 ? C.red : C.cobalt, { seg: 12 });
    agents.push({ x, z, a });
  }
  // Signal mast
  k.cyl(-10.5, 0, -7, 1.3, 17, C.red, { top: 0.35, seg: 4 });
  for (const y of [4, 8, 12]) k.cyl(-10.5, y, -7, 1.35 - y * 0.055, 1.5, C.white, { top: 1.27 - y * 0.055, seg: 4, line: false });
  k.cyl(-10.5, 10.2, -7, 1.7, 0.3, C.ink, { seg: 10 }).cyl(-10.5, 14, -7, 1.3, 0.3, C.ink, { seg: 10 });
  k.add(new THREE.SphereGeometry(1.5, 14, 6, 0, 6.3, 0, 1.1), C.white, { x: -9.6, y: 11.6, z: -5.8, rx: 1.7 });
  // Server hall behind
  k.box(4, 0, -11.5, 15, 5, 5, C.cobalt);
  for (let i = 0; i < 6; i++) k.box(-1.8 + i * 2.3, 0.8, -8.95, 1.5, 3.4, 0.16, C.ink).box(-1.8 + i * 2.3, 3.1, -8.84, 1, 0.22, 0.1, C.mango, { line: false }).box(-1.8 + i * 2.3, 2.3, -8.84, 1, 0.22, 0.1, C.sky, { line: false });
  root.add(k.build());

  const core = new THREE.Group(); core.position.y = 9.4; root.add(core);
  core.add(new Kit().add(new THREE.IcosahedronGeometry(1.4, 0), C.mango).build());
  const ring = new Kit().add(new THREE.TorusGeometry(2.5, 0.14, 6, 40), C.red, { rx: 1.2, line: false }).build(); core.add(ring);

  const bot = color => new Kit().box(0, 0, 0, 1.15, 1.1, 0.95, color).box(0, 1.25, 0, 1.35, 1, 1.05, C.white).box(0, 1.45, 0.54, 1, 0.5, 0.08, C.ink, { line: false })
    .box(-0.24, 1.6, 0.6, 0.18, 0.2, 0.06, C.mango, { line: false }).box(0.24, 1.6, 0.6, 0.18, 0.2, 0.06, C.mango, { line: false })
    .cyl(0, 2.25, 0, 0.05, 0.5, C.ink, { seg: 5, line: false }).ball(0, 2.85, 0, 0.18, C.red, { seg: 8 }).build();
  agents.forEach((g, i) => { g.mesh = bot([C.mango, C.pink, C.sky][i % 3]); g.mesh.position.set(g.x, 1.45, g.z); g.mesh.rotation.y = -g.x * 0.09 - 0.2; root.add(g.mesh); });

  // Tasks travelling between orchestrator and agents
  const packets = new THREE.InstancedMesh(new THREE.BoxGeometry(0.46, 0.46, 0.46), new THREE.MeshBasicMaterial({ color: '#ffffff' }), n * 3);
  for (let i = 0; i < n * 3; i++) packets.setColorAt(i, new THREE.Color([C.mango, C.red, C.white][i % 3]));
  packets.frustumCulled = false; root.add(packets);
  const s = logoSign('/line/indosat.svg', 8, 3.1); s.position.set(-6.5, 7.2, 11.1); root.add(s);
  root.add(new Kit().box(-6.5, 5.5, 11, 8.4, 3.4, 0.16, C.ink).box(-9.8, 0.7, 11, 0.25, 5.1, 0.25, C.ink, { line: false }).box(-3.2, 0.7, 11, 0.25, 5.1, 0.25, C.ink, { line: false }).build());

  const o = new THREE.Object3D();
  return time => {
    core.rotation.y = time * 0.7; core.position.y = 9.4 + Math.sin(time * 1.6) * 0.18; ring.rotation.z = Math.sin(time) * 0.35;
    agents.forEach((g, i) => { g.mesh.position.y = 1.45 + Math.abs(Math.sin(time * 2.4 + i * 1.3)) * 0.28; g.mesh.rotation.z = Math.sin(time * 2.4 + i) * 0.05; });
    for (let i = 0; i < n * 3; i++) {
      const g = agents[i % n], t = (time * 0.32 + i * 0.213) % 1, out = i % 2 ? t : 1 - t;
      o.position.set(g.x * out, 7.4 * (1 - out) + 4 * out + Math.sin(out * Math.PI) * 2.6, g.z * out);
      o.rotation.set(time * 2 + i, time + i, 0); o.scale.setScalar(Math.min(1, Math.sin(t * Math.PI) * 3)); o.updateMatrix();
      packets.setMatrixAt(i, o.matrix);
    }
    packets.instanceMatrix.needsUpdate = true;
  };
}

/* ---------- Awards Hall ---------- */
export function buildAwards(scene) {
  const root = new THREE.Group(); root.position.set(-62, 0, -12); root.rotation.y = Math.PI / 2; scene.add(root);
  const k = new Kit();
  k.box(0, 0, 10.5, 26, 0.7, 4.6, C.stone);
  for (let i = 0; i < 4; i++) k.box(0, i * 0.5, -1 + 0 * i, 27 - i * 1.6, 0.5, 15 - i * 1.6, i % 2 ? C.stone : C.white);
  k.box(0, 2, -3, 18, 8, 6, C.pink).box(0, 2, 0.02, 3.6, 5.6, 0.2, C.ink);
  for (let i = 0; i < 6; i++) {
    const x = -9 + i * 3.6;
    k.cyl(x, 2, 3, 0.75, 7.4, C.white, { top: 0.62, seg: 12 }).box(x, 2, 3, 1.9, 0.4, 1.9, C.stone).box(x, 9.4, 3, 1.9, 0.5, 1.9, C.stone);
  }
  k.box(0, 9.9, 0, 22, 1.5, 9.6, C.white).box(0, 11.4, 0, 22.8, 0.5, 10.2, C.red);
  const gable = new THREE.Shape([new THREE.Vector2(-11.4, 0), new THREE.Vector2(11.4, 0), new THREE.Vector2(0, 4.2)]);
  k.add(new THREE.ExtrudeGeometry(gable, { depth: 10, bevelEnabled: false }), C.red, { y: 11.9, z: -5 });
  k.add(new THREE.ShapeGeometry(new THREE.Shape([new THREE.Vector2(-8.6, 0.55), new THREE.Vector2(8.6, 0.55), new THREE.Vector2(0, 3.65)])), C.mango, { y: 11.9, z: 5.06 });
  // Podiums for the runner-up results
  [[-12.2, 3.2, C.cobalt], [-8.9, 2.4, C.rose], [8.9, 2.4, C.cobalt], [12.2, 1.7, C.rose]].forEach(([x, h, c]) => {
    k.box(x, 0.7, 9, 2.2, h, 2.2, c).cyl(x, 0.7 + h, 9, 0.5, 0.3, C.ink, { seg: 10, line: false }).cyl(x, 1 + h, 9, 0.16, 0.7, C.gold, { seg: 8, line: false }).cyl(x, 1.6 + h, 9, 0.28, 1, C.gold, { top: 0.72, seg: 12 });
  });
  root.add(k.build());
  const s = sign('AWARDS HALL', 9, 1.15); s.position.set(0, 10.65, 4.84); root.add(s);

  // First-place trophy
  const cup = new THREE.Group(); cup.position.set(0, 2.6, 8.4); root.add(cup);
  root.add(new Kit().box(0, 0.7, 8.4, 4, 1.9, 3.4, C.ink).build());
  const one = sign('1', 1.5, 1.5, C.ink, C.mango); one.position.set(0, 1.65, 10.13); root.add(one);
  const profile = [[0, 0], [1.2, 0], [1.2, 0.35], [0.35, 0.8], [0.3, 1.6], [0.9, 2], [1.55, 2.9], [1.75, 4.3], [1.5, 4.3], [0, 3.6]].map(p => new THREE.Vector2(...p));
  cup.add(new Kit().add(new THREE.LatheGeometry(profile, 20), C.gold).add(new THREE.TorusGeometry(0.85, 0.16, 8, 18), C.gold, { x: 1.75, y: 3.2, line: false }).add(new THREE.TorusGeometry(0.85, 0.16, 8, 18), C.gold, { x: -1.75, y: 3.2, line: false }).build());

  const count = 130, conf = new THREE.InstancedMesh(new THREE.PlaneGeometry(0.42, 0.26), new THREE.MeshBasicMaterial({ side: THREE.DoubleSide }), count);
  const seeds = Array.from({ length: count }, (_, i) => { conf.setColorAt(i, new THREE.Color([C.red, C.white, C.cobalt, C.pink, C.mango][i % 5])); return [(rng() - 0.5) * 30, rng(), rng() * 11 + 2, 0.7 + rng()]; });
  conf.frustumCulled = false; conf.visible = false; root.add(conf);
  const o = new THREE.Object3D();
  return (time, near) => {
    cup.rotation.y = time * 0.6;
    conf.visible = near > 0.02;
    if (!conf.visible) return;
    seeds.forEach(([x, p, z, v], i) => {
      const t = (p + time * 0.07 * v) % 1;
      o.position.set(x + Math.sin(time * v + i) * 0.8, 21 * (1 - t) + 0.5, z); o.rotation.set(time * 2 * v + i, time * v, i); o.scale.setScalar(near); o.updateMatrix();
      conf.setMatrixAt(i, o.matrix);
    });
    conf.instanceMatrix.needsUpdate = true;
  };
}

/* ---------- Train: the cargo goes from noise to signal ---------- */
export function buildTrain(scene) {
  const shade = new THREE.MeshBasicMaterial({ color: '#0c4a37', transparent: true, opacity: 0.45, depthWrite: false });
  const wheels = (k, len) => { for (const z of [-len / 2 + 0.9, len / 2 - 0.9]) for (const x of [-0.95, 0.95]) k.cyl(x, 0.46, z, 0.48, 0.24, C.ink, { rz: Math.PI / 2, seg: 12, line: false }); };
  const cars = [];
  const addCar = (k, len) => {
    const g = k.build({ shadow: false });
    const s = new THREE.Mesh(new THREE.PlaneGeometry(3.4, len + 0.8), shade); s.rotation.x = -Math.PI / 2; s.position.set(-0.5, 0.42, -0.3); g.add(s);
    scene.add(g); cars.push({ g, len }); return g;
  };
  // Locomotive, facing +z
  const side = new THREE.Shape(); side.moveTo(-3.2, 0); side.lineTo(3.4, 0); side.quadraticCurveTo(3.9, 0.9, 2.7, 1.5); side.lineTo(1.5, 1.75); side.lineTo(-3.2, 1.75); side.closePath();
  const body = new THREE.ExtrudeGeometry(side, { depth: 2.5, bevelEnabled: false, curveSegments: 6 }).translate(0, 0, -1.25).rotateY(-Math.PI / 2);
  const l = new Kit().add(body, C.red, { y: 0.8 }).box(0, 1.35, -0.2, 2.6, 0.4, 5.8, C.white, { line: false });
  l.box(0, 2.55, -1.6, 2.5, 0.2, 3.1, C.ink).box(0, 4.35, -1.6, 2.8, 0.26, 3.5, C.red);
  for (const x of [-1.1, 1.1]) for (const z of [-3, -0.2]) l.box(x, 2.6, z, 0.18, 1.8, 0.18, C.ink, { line: false });
  l.ball(0, 1.45, 3.5, 0.3, C.mango).box(0, 0.6, 3.3, 2.2, 0.5, 0.6, C.ink);
  // The driver
  l.cyl(0, 2.7, -1.3, 0.5, 0.75, C.cobalt, { top: 0.38, seg: 10 }).ball(0, 3.7, -1.3, 0.4, '#c98a5e').cyl(0, 3.86, -1.3, 0.43, 0.26, C.ink, { seg: 12, line: false }).box(0, 3.86, -0.88, 0.6, 0.08, 0.4, C.ink, { line: false });
  wheels(l, 6.4); addCar(l, 6.8);
  for (let i = 0; i < 3; i++) {
    const w = new Kit().box(0, 0.75, 0, 2.5, 0.3, 4.6, C.ink);
    const c = [C.cobalt, C.white, C.mango][i];
    w.box(-1.2, 1.05, 0, 0.16, 0.85, 4.6, c).box(1.2, 1.05, 0, 0.16, 0.85, 4.6, c).box(0, 1.05, 2.25, 2.4, 0.85, 0.16, c).box(0, 1.05, -2.25, 2.4, 0.85, 0.16, c).box(0, 0.8, 2.6, 0.25, 0.2, 0.9, C.ink, { line: false });
    wheels(w, 4.6); addCar(w, 4.9);
  }
  // 18 data cubes per wagon
  const per = 18, cubes = new THREE.InstancedMesh(new THREE.BoxGeometry(0.62, 0.62, 0.62), new THREE.MeshToonMaterial({ gradientMap: ramp }), per * 3);
  cubes.frustumCulled = false; scene.add(cubes);
  const noisy = [C.plum, C.sky, C.rose, C.white, C.leaf2, C.ink].map(c => new THREE.Color(c)), clean = new THREE.Color(C.gold);
  const data = Array.from({ length: per * 3 }, (_, i) => {
    const j = i % per, layer = Math.floor(j / 9), r = Math.floor((j % 9) / 3), c = j % 3;
    return { grid: new THREE.Vector3((c - 1) * 0.7, 1.4 + layer * 0.68, (r - 1) * 1.2), raw: new THREE.Vector3((rng() - 0.5) * 1.7, 1.4 + rng() * 2, (rng() - 0.5) * 3.6), rot: [rng() * 6, rng() * 6, rng() * 6], col: noisy[i % noisy.length] };
  });
  const o = new THREE.Object3D(), p = new THREE.Vector3(), d = new THREE.Vector3(), col = new THREE.Color();
  const wrap = v => ((v % LENGTH) + LENGTH) % LENGTH / LENGTH;
  return (dist, order, time) => {
    let at = dist;
    cars.forEach(({ g, len }, i) => {
      if (i) at -= (cars[i - 1].len + len) / 2;
      const t = wrap(at); curve.getPointAt(t, p); curve.getTangentAt(t, d);
      g.position.copy(p); g.rotation.set(-Math.asin(d.y), Math.atan2(d.x, d.z), 0, 'YXZ'); g.updateMatrixWorld();
    });
    data.forEach((q, i) => {
      // Order spreads from the first wagon to the last.
      const w = Math.floor(i / per), k = THREE.MathUtils.smoothstep(order * 1.6 - w * 0.3, 0, 1), n = 1 - k;
      o.position.lerpVectors(q.raw, q.grid, k); o.position.y += n * Math.sin(time * 5 + i * 2.1) * 0.12;
      o.rotation.set(q.rot[0] * n, q.rot[1] * n, q.rot[2] * n); o.scale.set(1, 1, 1 + k * 0.6); o.updateMatrix();
      o.matrix.premultiply(cars[w + 1].g.matrixWorld);
      cubes.setMatrixAt(i, o.matrix); cubes.setColorAt(i, col.lerpColors(q.col, clean, k));
    });
    cubes.instanceMatrix.needsUpdate = true; cubes.instanceColor.needsUpdate = true;
  };
}

/* ---------- Ambient life ---------- */
export function buildLife(scene) {
  const commuter = new THREE.Group(); commuter.position.set(3, 0, -18); scene.add(commuter);
  for (let i = 0; i < 4; i++) {
    const a = i * 0.245, car = new Kit().box(0, 0, 0, 1.5, 1.5, 4.5, C.white).box(0, 0.65, 0, 1.6, 0.55, 3.9, C.cobalt, { line: false }).build({ shadow: false });
    car.position.set(Math.cos(a) * 20, 4.85, Math.sin(a) * 20); car.rotation.y = -a; commuter.add(car);
  }
  const clouds = [[16, 40, -70, 1.3], [34, 36, -90, 1.9], [64, 50, -120, 2.3], [74, 28, -40, 1.3], [-120, 44, -150, 2.4], [110, 46, -170, 2.6], [-30, 48, -190, 2.8], [20, 33, 60, 1.6]].map(([x, y, z, s]) => {
    const c = new Kit().ball(0, 0, 0, 3, C.white).ball(3, -0.5, 0.4, 2.2, C.white).ball(-3.2, -0.6, 0.2, 2.1, C.white).ball(0.8, 0.8, -1, 2.3, C.white).build({ shadow: false });
    c.scale.set(s, s * 0.55, s * 0.7); c.position.set(x, y, z); scene.add(c); return c;
  });
  // Kites, as on any windy afternoon in Jakarta
  const kites = [[16, 27, -12, C.red], [-3, 27, -24, C.cobalt], [9, 33, -30, C.rose]].map(([x, y, z, color]) => {
    const g = new THREE.Group(); g.position.set(x, y, z);
    g.add(new Kit().add(new THREE.ShapeGeometry(new THREE.Shape([[0, 1.6], [1.15, 0.3], [0, -1.7], [-1.15, 0.3]].map(v => new THREE.Vector2(...v)))), color).box(0, -3.6, 0, 0.16, 1.9, 0.04, C.white, { line: false }).build({ shadow: false }));
    scene.add(g); return g;
  });
  const boats = [[0, -101, 1], [18, -126, -1], [-12, -122, 1]].map(([x, z, dir], i) => {
    const g = new THREE.Group(); g.position.set(x, 0.15, z);
    g.add(new Kit().box(0, 0, 0, 3.2, 0.7, 1.2, [C.red, C.white, C.plum][i]).cyl(0, 0.7, 0, 0.07, 3.4, C.ink, { seg: 5, line: false })
      .add(new THREE.ShapeGeometry(new THREE.Shape([[0.15, 0], [1.6, 0], [0.15, 2.9]].map(p => new THREE.Vector2(...p)))), C.white, { y: 1 }).build({ shadow: false }));
    scene.add(g); return { g, x, dir };
  });
  return time => {
    boats.forEach(({ g, x, dir }, i) => { const a = time * 0.12 + i * 2; g.position.x = x + Math.sin(a) * 6; g.rotation.y = Math.cos(a) * dir > 0 ? 0.1 : Math.PI + 0.1; g.rotation.z = Math.sin(time * 1.4 + i) * 0.05; });
    commuter.rotation.y = time * 0.11;
    clouds.forEach((c, i) => { c.position.x += Math.sin(time * 0.1 + i) * 0.004; });
    kites.forEach((k, i) => { k.rotation.set(0.25, Math.sin(time * 0.5 + i) * 0.4, Math.sin(time * 0.9 + i * 2) * 0.35); k.position.y += Math.sin(time * 0.8 + i) * 0.006; });
  };
}
