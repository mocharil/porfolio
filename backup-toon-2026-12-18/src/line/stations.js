// Nabati, Moskal.id, Paper.id, Bukalapak, Gali, Telkom and Indonesia Indicator. Each building acts out the work done there.
import * as THREE from 'three';
import { C, Kit, sign, logoSign, toon, rng } from './world.js';
import { MOUNTAIN, SAMPLES, CLIMB, NABATI, TELKOM, INDICATOR } from './route.js';

const o = new THREE.Object3D();
const color = new THREE.Color();

function place(scene, x, z, ry = 0) {
  const g = new THREE.Group();
  g.position.set(x, 0, z); g.rotation.y = ry; scene.add(g);
  return g;
}
// A framed logo board. With posts it stands on the ground.
export function board(root, url, x, y, z, w, h, posts = 0) {
  const k = new Kit().box(x, y - h / 2 - 0.15, z, w + 0.35, h + 0.3, 0.2, C.ink);
  if (posts) for (const s of [-1, 1]) k.box(x + s * (w / 2 - 0.5), posts, z - 0.05, 0.28, y - h / 2 - posts, 0.28, C.ink, { line: false });
  root.add(k.build());
  const s = logoSign(url, w, h); s.position.set(x, y, z + 0.12); root.add(s);
}
function instanced(kit, count) {
  const m = new THREE.InstancedMesh(kit.geometry(), toon, count);
  m.frustumCulled = false;
  return m;
}

/* ---------- Nabati: a wafer line guided by one AI core ---------- */
export function buildNabati(scene) {
  const root = place(scene, NABATI.x, NABATI.z, NABATI.ry), k = new Kit();
  const wafer = '#e9a95b', cream = '#fff0b8';
  k.box(0, 0, 10, 24, 0.7, 4, C.stone);
  // Factory hall
  k.box(1, 0, -6, 21, 6.6, 8, C.white).box(1, 0, -1.95, 21.1, 1, 0.16, C.red, { line: false }).box(1, 6.6, -6, 21.8, 0.6, 8.8, C.red);
  for (let i = 0; i < 6; i++) k.box(-7.4 + i * 3.4, 2.6, -1.95, 2, 2.4, 0.16, i % 2 ? C.sky : C.plum);
  for (const x of [-7, -3.8]) k.cyl(x, 7.2, -7, 0.9, 3.4, C.stone, { top: 0.75, seg: 10 }).cyl(x, 10.6, -7, 1.05, 0.4, C.red, { seg: 10 });
  // Production line
  k.box(0, 1.4, 4, 23, 0.4, 2.8, C.ink).box(0, 1.15, 5.45, 23, 0.65, 0.2, C.red).box(0, 1.15, 2.55, 23, 0.65, 0.2, C.red);
  for (let x = -10; x <= 10; x += 4) k.box(x, 0, 4, 0.35, 1.3, 2.4, C.plum, { line: false });
  // Boxes ready to leave
  for (const [x, y, z] of [[-10.4, 0.7, 9.2], [-8.6, 0.7, 9.4], [-9.6, 2.1, 9.3]]) k.box(x, y, z, 1.6, 1.4, 1.5, wafer).box(x, y + 0.5, z + 0.02, 1.62, 0.36, 1.5, C.red, { line: false });
  // AI core tower
  k.cyl(8.6, 0, 0.6, 1.7, 1, C.plum, { seg: 8 }).cyl(8.6, 1, 0.6, 1.1, 7.6, C.white, { seg: 8 }).cyl(8.6, 8.6, 0.6, 1.7, 0.4, C.plum, { seg: 8 });
  for (const y of [2.6, 4.4, 6.2]) k.cyl(8.6, y, 0.6, 1.2, 0.5, C.red, { seg: 8, line: false });
  root.add(k.build());
  board(root, '/line/nabati.png', 0.6, 10, -2.4, 8.4, 5.2, 7.2);

  const core = new THREE.Group(); core.position.set(8.6, 10.6, 0.6); root.add(core);
  core.add(new Kit().add(new THREE.IcosahedronGeometry(1.15, 0), C.mango).add(new THREE.TorusGeometry(2, 0.12, 6, 36), C.red, { rx: 1.25, line: false }).build());

  // Robot arms work the line, each taking its cue from the core
  const arms = [-5.5, -0.5, 4.5].map((x, i) => {
    const base = new THREE.Group(); base.position.set(x, 0, 1.1); root.add(base);
    base.add(new Kit().cyl(0, 0, 0, 0.95, 1.9, C.ink, { seg: 10 }).cyl(0, 1.9, 0, 0.65, 0.5, C.mango, { seg: 10 }).build());
    const low = new THREE.Group(); low.position.y = 2.3; base.add(low);
    low.add(new Kit().box(0, 0, 0, 0.6, 2.5, 0.6, [C.cobalt, C.red, C.cobalt][i]).build());
    const high = new THREE.Group(); high.position.y = 2.4; low.add(high);
    high.add(new Kit().box(0, 0, 1.2, 0.5, 0.5, 2.8, C.white).box(0, -0.8, 2.5, 0.28, 0.9, 0.28, C.ink, { line: false }).box(0, -0.95, 2.5, 0.9, 0.2, 0.7, C.ink, { line: false }).build());
    return { base, low, high, x };
  });
  const n = 11, bars = instanced(new Kit().box(0, 0, 0, 1.3, 0.2, 0.75, wafer).box(0, 0.2, 0, 1.3, 0.13, 0.75, cream, { line: false }).box(0, 0.33, 0, 1.3, 0.2, 0.75, wafer).box(0, 0.53, 0, 1.3, 0.13, 0.75, cream, { line: false }).box(0, 0.66, 0, 1.3, 0.2, 0.75, wafer), n);
  const cues = new THREE.InstancedMesh(new THREE.BoxGeometry(0.36, 0.36, 0.36), new THREE.MeshBasicMaterial({ color: C.mango }), 9); cues.frustumCulled = false;
  root.add(bars, cues);
  return time => {
    core.rotation.y = time * 0.8; core.position.y = 10.6 + Math.sin(time * 1.7) * 0.15;
    arms.forEach(({ base, low, high }, i) => {
      const t = time * 1.5 + i * 1.4;
      base.rotation.y = Math.sin(t * 0.5) * 0.35; low.rotation.x = 0.12 + Math.sin(t) * 0.12; high.rotation.x = 0.16 + Math.max(0, Math.sin(t)) * 0.3;
    });
    for (let i = 0; i < n; i++) {
      const t = (time * 0.055 + i / n) % 1;
      o.position.set(11 - t * 22, 1.82, 4); o.rotation.set(0, Math.sin(i * 4) * 0.35 * Math.max(0, 1 - t * 2), 0); o.scale.setScalar(Math.min(1, t * 14, (1 - t) * 14)); o.updateMatrix(); bars.setMatrixAt(i, o.matrix);
    }
    for (let i = 0; i < 9; i++) {
      const t = (time * 0.4 + i / 3) % 1, a = arms[i % 3];
      o.position.set(8.6 + (a.x - 8.6) * t, 10.4 + (4.8 - 10.4) * t + Math.sin(t * Math.PI) * 1.6, 0.6 + 0.5 * t); o.rotation.set(time * 2, time * 3 + i, 0); o.scale.setScalar(Math.min(1, Math.sin(t * Math.PI) * 3)); o.updateMatrix(); cues.setMatrixAt(i, o.matrix);
    }
    bars.instanceMatrix.needsUpdate = cues.instanceMatrix.needsUpdate = true;
  };
}

/* ---------- Moskal.id: a tower that listens to what people are posting ---------- */
export function buildMoskal(scene) {
  const root = place(scene, 106, -82, -Math.PI / 2), k = new Kit();
  k.box(0, 0, 9.8, 23, 0.7, 4, C.stone);
  k.cyl(0, 0, -1, 10.6, 0.8, C.white, { seg: 12 }).cyl(0, 0.8, -1, 9.7, 0.15, C.sky, { seg: 12 });
  k.cyl(-1, 0.95, -2, 3.6, 6.4, C.white, { seg: 14 });
  for (const y of [2, 3.9, 5.8]) k.cyl(-1, y, -2, 3.7, 0.8, C.cobalt, { seg: 14, line: false });
  k.cyl(-1, 7.35, -2, 4.3, 0.5, C.red, { seg: 14 }).cyl(-1, 7.85, -2, 1, 1.5, C.ink, { seg: 8 });
  // Trend screen
  k.box(6.9, 0.95, 2.2, 8, 6, 0.6, C.ink).box(6.9, 1.35, 2.55, 7.2, 5.2, 0.06, '#1d2f8f', { line: false });
  [1, 1.7, 1.4, 2.5, 3.2, 4.4].forEach((h, i) => k.box(4.05 + i * 1.14, 1.55, 2.66, 0.75, h, 0.1, i === 5 ? C.mango : C.sky, { line: false }));
  // Side masts
  for (const [x, z, h] of [[-9, -5, 9], [7.5, -7, 12]]) {
    k.cyl(x, 0.9, z, 0.5, h, C.white, { top: 0.22, seg: 6 }).cyl(x, h * 0.6, z, 1, 0.25, C.red, { seg: 8 }).ball(x, h + 1.1, z, 0.35, C.red, { seg: 8 });
  }
  root.add(k.build());
  board(root, '/line/moskal.png', -8, 5.2, 11, 5.2, 4.2, 0.7);

  const dish = new THREE.Group(); dish.position.set(-1, 9.3, -2); root.add(dish);
  const bowl = [[0, 0], [1.6, 0.2], [3.1, 0.85], [4.4, 2.1]].map(p => new THREE.Vector2(...p));
  dish.add(new Kit().add(new THREE.LatheGeometry(bowl, 24), C.white, { rx: 0.95 }).cyl(0, 0, 0, 0.12, 0.1, C.ink, { line: false })
    .add(new THREE.CylinderGeometry(0.1, 0.1, 3, 6), C.ink, { y: 0.85, z: 1.2, rx: 0.95, line: false }).ball(0, 1.75, 2.45, 0.45, C.red, { seg: 10 }).build());

  // Posts drift in as speech bubbles
  const n = 16, bubbles = instanced(new Kit().box(0, 0, 0, 1.9, 1.25, 0.35, '#ffffff').add(new THREE.ConeGeometry(0.32, 0.7, 4), '#ffffff', { x: -0.45, y: -0.25, rx: Math.PI, line: false })
    .box(0, 0.75, 0.2, 1.3, 0.16, 0.04, C.ink, { line: false }).box(-0.2, 0.42, 0.2, 0.9, 0.16, 0.04, C.ink, { line: false }), n);
  const from = Array.from({ length: n }, (_, i) => {
    bubbles.setColorAt(i, color.set([C.white, C.pink, C.mango, C.sky][i % 4]));
    const a = -0.5 + (i / n) * 4.2; return [Math.cos(a) * (11 + rng() * 5), 3.5 + rng() * 9, Math.sin(a) * (9 + rng() * 4)];
  });
  root.add(bubbles);
  return time => {
    dish.rotation.y = Math.sin(time * 0.45) * 0.45 - 0.1;
    from.forEach(([x, y, z], i) => {
      const t = (time * 0.09 + i / n) % 1, e = t * t;
      o.position.set(x + (-1 - x) * e, y + (10.5 - y) * e + Math.sin(time * 1.5 + i) * 0.3 * (1 - t), z + (-1 - z) * e);
      o.rotation.set(0, Math.sin(time + i) * 0.3, Math.sin(time * 1.2 + i) * 0.1);
      o.scale.setScalar(Math.min(1, t * 8) * (1 - e * 0.85)); o.updateMatrix();
      bubbles.setMatrixAt(i, o.matrix);
    });
    bubbles.instanceMatrix.needsUpdate = true;
  };
}

/* ---------- Paper.id: crooked documents in, checked data out ---------- */
export function buildPaper(scene) {
  const root = place(scene, 60, -134), k = new Kit();
  k.box(0, 0, 10.2, 25, 0.7, 4, C.stone);
  k.box(0, 0, -5.5, 22, 6.4, 8, C.white).box(0, 0, -1.45, 22.1, 1.1, 0.16, C.cobalt, { line: false });
  const tooth = new THREE.Shape([[0, 0], [5.5, 0], [0, 3.2]].map(p => new THREE.Vector2(...p)));
  for (let i = 0; i < 4; i++) k.add(new THREE.ExtrudeGeometry(tooth, { depth: 8, bevelEnabled: false }), i % 2 ? C.sky : C.cobalt, { x: -11 + i * 5.5, y: 6.4, z: -9.5 });
  for (const x of [-9, -6.4, 6.4, 9]) k.box(x, 2.6, -1.45, 1.7, 2.2, 0.16, C.sky);
  k.cyl(13, 0, -6, 1.2, 13, C.rose, { top: 0.85, seg: 10 }).cyl(13, 10.6, -6, 1.02, 1.2, C.white, { top: 0.97, seg: 10, line: false });
  // Conveyor, scanner and tidy stacks
  k.box(0, 1.5, 3.2, 23, 0.4, 3, C.ink).box(0, 1.25, 4.75, 23, 0.65, 0.2, C.mango).box(0, 1.25, 1.65, 23, 0.65, 0.2, C.mango);
  for (let x = -10; x <= 10; x += 4) k.box(x, 0, 3.2, 0.35, 1.4, 2.6, C.plum, { line: false });
  for (const z of [1, 5.4]) k.box(0, 0, z, 2.6, 5, 0.6, C.red);
  k.box(0, 5, 3.2, 3.4, 1.5, 5.6, C.red).box(0, 5.35, 6.05, 2, 0.7, 0.1, C.ink, { line: false }).box(0.5, 5.55, 6.12, 0.35, 0.3, 0.06, C.leaf2, { line: false });
  for (const [x, z, n] of [[10.8, 7.2, 7], [8.6, 7.4, 4]]) for (let i = 0; i < n; i++) k.box(x, 0.7 + i * 0.3, z, 1.6, 0.24, 1.9, i % 2 ? C.sky : C.white, { ry: (i % 3) * 0.05 });
  root.add(k.build());
  board(root, '/line/paper.png', 0, 8.9, -1.1, 5, 5);
  const beam = new THREE.Mesh(new THREE.BoxGeometry(0.5, 3, 3.6), new THREE.MeshBasicMaterial({ color: '#fff2a8', transparent: true, opacity: 0.6, depthWrite: false }));
  beam.position.set(0, 3.4, 3.2); root.add(beam);

  const n = 9, page = new Kit().box(0, 0, 0, 1.6, 0.08, 2.1, '#ffffff');
  for (let i = 0; i < 4; i++) page.box(i === 3 ? -0.3 : 0, 0.08, -0.7 + i * 0.42, i === 3 ? 0.6 : 1.15, 0.03, 0.14, C.plum, { line: false });
  const docs = instanced(page, n), ticks = instanced(new Kit().cyl(0, 0, 0, 0.5, 0.14, C.leaf2, { seg: 12, line: false }).box(0.08, 0.14, 0, 0.14, 0.05, 0.6, '#fff', { ry: -0.6, line: false }).box(-0.2, 0.14, 0.12, 0.14, 0.05, 0.3, '#fff', { ry: 0.7, line: false }), n);
  for (let i = 0; i < n; i++) ticks.setColorAt(i, color.set('#fff'));
  root.add(docs, ticks);
  return time => {
    for (let i = 0; i < n; i++) {
      const t = (time * 0.07 + i / n) % 1, x = -11 + t * 22, done = THREE.MathUtils.smoothstep(x, -0.6, 0.8), mess = 1 - done;
      const edge = Math.min(1, t * 14, (1 - t) * 14);
      o.position.set(x, 2 + mess * (0.2 + Math.sin(i * 7) * 0.12), 3.2 + mess * Math.sin(i * 5) * 0.4);
      o.rotation.set(mess * Math.sin(i * 3) * 0.25, mess * (Math.sin(i * 9) * 0.9), mess * Math.cos(i * 4) * 0.22); o.scale.setScalar(edge); o.updateMatrix();
      docs.setMatrixAt(i, o.matrix); docs.setColorAt(i, color.set(C.pink).lerp(new THREE.Color('#fff'), done));
      o.position.set(x + 0.35, 2.12, 3.75); o.rotation.set(0, 0, 0); o.scale.setScalar(done * edge); o.updateMatrix(); ticks.setMatrixAt(i, o.matrix);
    }
    beam.material.opacity = 0.45 + Math.sin(time * 6) * 0.15;
    docs.instanceMatrix.needsUpdate = docs.instanceColor.needsUpdate = ticks.instanceMatrix.needsUpdate = true;
  };
}

/* ---------- Bukalapak: the audit detective's evidence board ---------- */
export function buildBukalapak(scene) {
  const root = place(scene, -44, -128), k = new Kit();
  k.box(0, 0, 10.6, 25, 0.7, 4, C.stone);
  k.box(7, 0, -4, 11, 7.6, 8, C.rose).box(7, 7.6, -4, 11.8, 0.6, 8.8, C.white);
  for (const x of [3.5, 10.5]) for (const y of [1.6, 4.8]) k.box(x, y, 0.05, 1.8, 1.9, 0.16, C.white).box(x, y + 0.15, 0.12, 1.4, 1.6, 0.1, C.plum, { line: false });
  k.box(7, 0, 0.05, 2.2, 3.6, 0.2, C.ink).box(7, 3.6, 1, 3.4, 0.3, 2.2, C.mango);
  // The hat
  k.cyl(7, 8.2, -4, 4.7, 0.4, C.plum, { seg: 24 }).cyl(7, 8.6, -4, 2.9, 0.8, C.mango, { seg: 20 }).cyl(7, 9.4, -4, 2.9, 2.2, C.plum, { top: 2.3, seg: 20 });
  // Evidence board
  k.box(-5.2, 1.5, 1.2, 13.4, 8.4, 0.5, C.ink).box(-5.2, 1.95, 1.5, 12.5, 7.5, 0.06, C.leaf, { line: false });
  for (const x of [-10.6, 0.2]) k.box(x, 0, 1.2, 0.5, 1.6, 2, C.ink);
  const nodes = [[-10, 7.8], [-7.6, 8.6], [-8.8, 5.8], [-10.2, 3.6], [-6.4, 6.6], [-4, 8.2], [-3.6, 5.4], [-6.6, 3.6], [-1.2, 7.4], [-0.6, 4.6], [-3.2, 3]];
  const ring = new Set([4, 6, 7, 10]);
  const links = [[0, 1], [0, 2], [1, 4], [2, 3], [2, 4], [4, 6], [4, 7], [6, 7], [6, 10], [7, 10], [5, 6], [5, 8], [8, 9], [3, 7], [9, 10], [1, 5]];
  for (const [a, b] of links) {
    const [x1, y1] = nodes[a], [x2, y2] = nodes[b], hot = ring.has(a) && ring.has(b);
    k.add(new THREE.BoxGeometry(Math.hypot(x2 - x1, y2 - y1), hot ? 0.2 : 0.11, 0.06), hot ? C.red : C.stone, { x: (x1 + x2) / 2, y: (y1 + y2) / 2, z: 1.6, rz: Math.atan2(y2 - y1, x2 - x1), line: false });
  }
  nodes.forEach(([x, y], i) => k.add(new THREE.CylinderGeometry(0.55, 0.55, 0.3, 14), ring.has(i) ? C.red : [C.white, C.sky, C.mango][i % 3], { x, y, z: 1.7, rx: Math.PI / 2 }));
  root.add(k.build());
  board(root, '/line/bukalapak.png', 12.9, 5, 11.2, 4.2, 4.2, 0.7);

  const lens = new THREE.Group(); root.add(lens);
  lens.add(new Kit().add(new THREE.TorusGeometry(1.75, 0.24, 8, 28), C.mango, { line: false }).add(new THREE.CylinderGeometry(0.26, 0.32, 3, 8), C.red, { x: 2.25, y: -2.25, rz: Math.PI / 4 }).build());
  lens.add(new THREE.Mesh(new THREE.CircleGeometry(1.7, 24), new THREE.MeshBasicMaterial({ color: '#dff1ff', transparent: true, opacity: 0.35, depthWrite: false })));
  const tour = [0, 2, 4, 6, 10, 7, 4, 5, 8, 9, 6, 7, 3, 2];
  return time => {
    const t = time * 0.42, i = Math.floor(t), f = THREE.MathUtils.smoothstep(t - i, 0.25, 1);
    const a = nodes[tour[i % tour.length]], b = nodes[tour[(i + 1) % tour.length]];
    lens.position.set(a[0] + (b[0] - a[0]) * f, a[1] + (b[1] - a[1]) * f, 3); lens.rotation.z = Math.sin(time * 0.8) * 0.12;
  };
}

/* ---------- Gali: a mine you climb, with the numbers on top ---------- */
export function buildGali(scene) {
  const { x, z } = MOUNTAIN, k = new Kit();
  // Terrace walls follow the spiral track; dark layers are the coal seams.
  const levels = [[0, 1.4, C.hill2], [1.4, 2.3, C.ink], [2.3, 4.6, C.hill], [4.6, 5.7, C.ink], [5.7, 8.4, C.hill2], [8.4, 9.3, C.ink], [9.3, 14, C.hill]];
  const climb = SAMPLES.filter(q => q.s >= CLIMB[0] - 8 && q.s <= CLIMB[1] + 3);
  for (let i = 0; i < climb.length - 1; i++) {
    const a = climb[i], b = climb[i + 1];
    for (const side of [-1, 1]) {
      const at = (q, y) => [q.p.x - q.d.z * 2.75 * side, y, q.p.z + q.d.x * 2.75 * side];
      const n = [-a.d.z * side, 0, a.d.x * side];
      for (const [lo, hi, c] of levels) {
        const ya = Math.min(hi, a.p.y + 0.14), yb = Math.min(hi, b.p.y + 0.14);
        if (ya <= lo && yb <= lo) continue;
        k.quad(at(a, lo), at(b, lo), at(b, Math.max(lo, yb)), at(a, Math.max(lo, ya)), n, c);
      }
      k.seg(at(a, a.p.y + 0.15), at(b, b.p.y + 0.15));
    }
    const l = q => [q.p.x - q.d.z * 2.75, q.p.y + 0.14, q.p.z + q.d.x * 2.75], r = q => [q.p.x + q.d.z * 2.75, q.p.y + 0.14, q.p.z - q.d.x * 2.75];
    k.quad(l(a), r(a), r(b), l(b), [0, 1, 0], C.mango);
  }
  k.cyl(x, 0, z, 16, 7.5, C.hill2, { seg: 28 }).cyl(x, 7.5, z, 13, 5, C.hill, { top: 12.2, seg: 28 }).cyl(x, 8.6, z, 12.85, 1, C.ink, { top: 12.7, seg: 28, line: false });
  const top = 12.5;
  // Scores rise out of the ground
  [2.4, 3.6, 3, 5, 6.4, 9].forEach((h, i) => k.box(x - 7 + i * 2.9, top, z - 1.5 - Math.sin(i) * 1.2, 2, h, 2, i === 5 ? C.red : i % 2 ? C.cobalt : C.white));
  // Drill rig
  k.box(x - 9, top, z + 5, 2.6, 0.5, 2.6, C.ink);
  for (const s of [-1, 1]) k.add(new THREE.BoxGeometry(0.25, 8.4, 0.25), C.red, { x: x - 9 + s * 0.7, y: top + 4.3, z: z + 5, rz: s * 0.13 });
  for (const y of [2, 4, 6]) k.box(x - 9, top + y, z + 5, 1.7 - y * 0.16, 0.18, 0.25, C.red, { line: false });
  // Coal heaps at the foot
  for (const [dx, dz, s] of [[14, 29, 2.6], [18, 28, 1.9], [-6, 31, 2.2]]) k.add(new THREE.ConeGeometry(s * 1.25, s, 7), C.ink, { x: x + dx, y: s / 2, z: z + dz, line: false });
  scene.add(k.build());
  const s = sign('GALI', 9, 2.9, C.ink, C.mango); s.position.set(x - 1, top + 3.6, z + 8.2); scene.add(s);
  scene.add(new Kit().box(x - 1, top + 2, z + 8, 9.4, 3.2, 0.2, C.ink).box(x - 4.6, top, z + 8, 0.3, 2, 0.3, C.ink, { line: false }).box(x + 2.6, top, z + 8, 0.3, 2, 0.3, C.ink, { line: false }).build());

  // Excavator
  const cab = new THREE.Group(); cab.position.set(x + 1, 0.2, z + 31); cab.rotation.y = 0.5; scene.add(cab);
  cab.add(new Kit().box(0, 0, -1.2, 4.2, 0.9, 0.9, C.ink).box(0, 0, 1.2, 4.2, 0.9, 0.9, C.ink).build());
  const arm = new THREE.Group(); arm.position.y = 0.9; cab.add(arm);
  arm.add(new Kit().box(-0.4, 0, 0, 3.4, 1.5, 2.6, C.mango).box(0.6, 1.5, 0.4, 1.5, 1.5, 1.5, C.mango).box(0.7, 1.8, 0.45, 1.5, 0.9, 1.3, C.ink, { line: false })
    .add(new THREE.BoxGeometry(4.4, 0.55, 0.55), C.mango, { x: 3, y: 2.6, z: -0.5, rz: 0.55 }).add(new THREE.BoxGeometry(3.2, 0.45, 0.45), C.mango, { x: 5.6, y: 2.5, z: -0.5, rz: -1.1 }).box(6.2, 0.3, -0.5, 1.3, 1, 1.4, C.ink).build());
  return time => { arm.rotation.y = Math.sin(time * 0.5) * 0.7; };
}

/* ---------- Telkom: laws from 60+ websites, read and compared ---------- */
export function buildTelkom(scene) {
  const root = place(scene, TELKOM.x, TELKOM.z), k = new Kit(), red = '#e42313';
  k.box(0, 0, 10, 25, 0.7, 4, C.stone);
  // The archive: a hall of law with columns and a gable
  k.box(-2, 0, -6.5, 17, 1, 9, C.stone).box(-2, 1, -7, 15, 6.2, 7, C.white).box(-2, 1, -3.45, 2.4, 3.6, 0.16, C.ink);
  for (let i = 0; i < 6; i++) k.cyl(-8.5 + i * 2.6, 1, -2.4, 0.5, 6, C.white, { top: 0.44, seg: 10 });
  k.box(-2, 7, -6, 16.6, 0.8, 8.4, C.stone);
  const gable = new THREE.Shape([[-8.3, 0], [8.3, 0], [0, 3]].map(p => new THREE.Vector2(...p)));
  k.add(new THREE.ExtrudeGeometry(gable, { depth: 8.4, bevelEnabled: false }), red, { x: -2, y: 7.8, z: -10.2 });
  // Compare screen: two laws side by side, matching paragraphs in red
  k.box(-9, 0.7, 3.2, 0.5, 1.7, 0.5, C.ink).box(-9, 2.3, 3.2, 7.4, 5, 0.5, C.ink);
  for (const x of [-10.75, -7.25]) {
    k.box(x, 2.6, 3.47, 3.2, 4.4, 0.06, '#ffffff', { line: false });
    for (let r = 0; r < 7; r++) k.box(x - (r % 3) * 0.2, 6.3 - r * 0.55, 3.52, 2.5 - (r % 3) * 0.4, 0.2, 0.04, r === 2 || r === 3 ? red : C.plum, { line: false });
  }
  // OCR gate
  k.box(-0.6, 0.7, 4, 0.6, 4.4, 2.6, red).box(2.6, 0.7, 4, 0.6, 4.4, 2.6, red).box(1, 5.1, 4, 4, 0.9, 2.8, red).box(1, 5.3, 5.45, 2.2, 0.5, 0.08, C.ink, { line: false });
  // Search index: a cabinet that files every paragraph
  k.box(8.6, 0.7, 1.2, 4.4, 6, 3.2, C.cobalt);
  for (let r = 0; r < 4; r++) if (r !== 2) k.box(8.6, 1.1 + r * 1.42, 2.84, 3.6, 1.1, 0.1, C.white).box(8.6, 1.55 + r * 1.42, 2.92, 0.9, 0.18, 0.1, C.ink, { line: false });
  root.add(k.build());
  board(root, '/line/telkom.png', 9.4, 10.6, -3.2, 5.6, 3.8, 0.7);

  const beam = new THREE.Mesh(new THREE.BoxGeometry(2.6, 4.2, 0.4), new THREE.MeshBasicMaterial({ color: '#fff2a8', transparent: true, opacity: 0.55, depthWrite: false }));
  beam.position.set(1, 2.9, 4); root.add(beam);
  const scan = new THREE.Mesh(new THREE.PlaneGeometry(7, 0.35), new THREE.MeshBasicMaterial({ color: C.mango, transparent: true, opacity: 0.55, depthWrite: false }));
  scan.position.set(-9, 4.8, 3.56); root.add(scan);
  // The drawer that opens slides in and out as pages arrive
  const drawer = new Kit().box(0, 0, 0, 3.6, 1.1, 2.6, C.white).box(0, 0.45, 1.36, 0.9, 0.18, 0.1, C.ink, { line: false }).build();
  drawer.position.set(8.6, 3.94, 1.6); root.add(drawer);

  const n = 12, page = new Kit().box(0, 0, 0, 1.5, 2, 0.08, '#ffffff');
  for (let i = 0; i < 4; i++) page.box(i === 3 ? -0.3 : 0, 0.45 + i * 0.36, 0.06, i === 3 ? 0.6 : 1.1, 0.13, 0.03, C.plum, { line: false });
  const pages = instanced(page, n), from = Array.from({ length: n }, (_, i) => [-12 + (i / n) * 24 + rng() * 2, 15 + rng() * 5, -4 + rng() * 9]);
  root.add(pages);
  const gate = [1, 3.4, 4], slot = [8.6, 4.5, 3];
  return time => {
    for (let i = 0; i < n; i++) {
      const t = (time * 0.075 + i / n) % 1, [x, y, z] = from[i];
      if (t < 0.6) {
        const e = THREE.MathUtils.smootherstep(t / 0.6, 0, 1);
        o.position.set(x + (gate[0] - x) * e, y + (gate[1] - y) * e, z + (gate[2] - z) * e);
        o.rotation.set(Math.sin(time + i) * (1 - e), (1 - e) * (time + i), Math.cos(time * 1.3 + i) * 0.6 * (1 - e));
        o.scale.setScalar(Math.min(1, t * 12));
      } else {
        const e = (t - 0.6) / 0.4;
        o.position.set(gate[0] + (slot[0] - gate[0]) * e, gate[1] + (slot[1] - gate[1]) * e + Math.sin(e * Math.PI) * 1.2, gate[2] + (slot[2] - gate[2]) * e);
        o.rotation.set(-Math.PI / 2 * e, 0, 0); o.scale.setScalar(1 - e * 0.7);
      }
      o.updateMatrix(); pages.setMatrixAt(i, o.matrix); pages.setColorAt(i, color.set(t < 0.56 ? C.pink : '#ffffff'));
    }
    pages.instanceMatrix.needsUpdate = pages.instanceColor.needsUpdate = true;
    beam.material.opacity = 0.4 + Math.sin(time * 6) * 0.15;
    scan.position.y = 4.9 - ((time * 0.35) % 1) * 4.2;
    drawer.position.z = 1.6 + Math.max(0, Math.sin(time * 1.4)) * 0.9;
  };
}

/* ---------- Indonesia Indicator: people, their network and a score ---------- */
export function buildIndicator(scene) {
  const root = place(scene, INDICATOR.x, INDICATOR.z, Math.PI), k = new Kit(), red = '#c8102e';
  k.box(0, 0, 10, 25, 0.7, 4, C.stone);
  // Office with the logo's cube on the roof
  k.box(5.5, 0, -5, 11, 8.6, 8, C.white).box(5.5, 8.6, -5, 11.6, 0.5, 8.6, red).box(5.5, 0, -0.95, 2.2, 3.4, 0.16, C.ink);
  for (const x of [1.6, 9.4]) for (const y of [1.4, 4.4]) k.box(x, y, -0.95, 2.6, 2, 0.16, C.sky);
  // Score gauge: red, amber, green
  k.box(5.5, 5.2, -0.9, 6, 3.2, 0.2, C.ink);
  [[red, Math.PI * 2 / 3], [C.mango, Math.PI / 3], [C.leaf2, 0]].forEach(([c, a]) => k.add(new THREE.RingGeometry(1.3, 2.3, 16, 1, a, Math.PI / 3), c, { x: 5.5, y: 5.6, z: -0.76, line: false }));
  // Network sculpture on a plinth
  k.cyl(-6, 0.7, -2, 2.4, 1.2, C.plum, { seg: 10 }).cyl(-6, 1.9, -2, 0.35, 2.4, C.ink, { seg: 8, line: false });
  root.add(k.build());
  board(root, '/line/indonesia-indicator.png', -10.6, 5.2, 11.2, 3.8, 3.8, 0.7);

  const cube = new THREE.Group(); cube.position.set(5.5, 11.6, -5); root.add(cube);
  cube.add(new Kit().box(0, -1.3, 0, 2.6, 2.6, 2.6, red).box(0, -1.32, 0, 2.2, 2.62, 2.2, '#ffffff', { line: false }).build());

  // Accounts on a sphere, each linked to its nearest neighbours; the red one is the influencer.
  const net = new THREE.Group(); net.position.set(-6, 7.4, -2); root.add(net);
  const g = new Kit(), pts = Array.from({ length: 16 }, (_, i) => {
    const y = 1 - (2 * (i + 0.5)) / 16, r = Math.sqrt(1 - y * y), a = i * 2.4;
    return new THREE.Vector3(Math.cos(a) * r * 3.4, y * 3.4, Math.sin(a) * r * 3.4);
  });
  pts.forEach((p, i) => {
    g.ball(p.x, p.y, p.z, i === 5 ? 0.75 : 0.42, i === 5 ? C.red : [C.white, C.sky, C.mango][i % 3], { seg: 10 });
    pts.map((q, j) => [q.distanceTo(p), j]).sort((a, b) => a[0] - b[0]).slice(1, 3).forEach(([, j]) => { if (j > i || i === 5) g.seg(p.toArray(), pts[j].toArray()); });
    if (i !== 5 && i % 3 === 0) g.seg(p.toArray(), pts[5].toArray());
  });
  net.add(g.build());

  // Waiting passengers, each with a score that keeps updating
  const people = new Kit();
  const spots = [-6.5, -3.5, -0.5, 2.5, 5.5, 8.5];
  spots.forEach((x, i) => people.cyl(x, 0.7, 9.4, 0.45, 1.4, [C.cobalt, C.rose, C.plum][i % 3], { top: 0.35, seg: 8 }).ball(x, 2.5, 9.4, 0.42, C.stone, { seg: 10 }));
  root.add(people.build());
  const badges = instanced(new Kit().box(0, 0, 0, 1.1, 0.7, 0.18, '#ffffff'), spots.length);
  root.add(badges);
  const needle = new Kit().box(0, -0.1, 0, 0.16, 2.1, 0.08, C.ink, { line: false }).cyl(0, -0.2, 0, 0.3, 0.12, C.ink, { rx: Math.PI / 2, line: false }).build();
  needle.position.set(5.5, 5.6, -0.66); root.add(needle);
  const tones = [C.leaf2, C.mango, C.red];
  return time => {
    cube.rotation.y = time * 0.7; cube.rotation.x = Math.sin(time * 0.5) * 0.25;
    net.rotation.y = time * 0.25;
    needle.rotation.z = Math.sin(time * 0.9) * 1.1;
    spots.forEach((x, i) => {
      o.position.set(x, 3.6 + Math.sin(time * 2 + i) * 0.12, 9.4); o.rotation.set(0, 0, 0); o.scale.setScalar(1); o.updateMatrix();
      badges.setMatrixAt(i, o.matrix); badges.setColorAt(i, color.set(tones[Math.floor(time * 0.6 + i * 1.7) % 3]));
    });
    badges.instanceMatrix.needsUpdate = badges.instanceColor.needsUpdate = true;
  };
}
