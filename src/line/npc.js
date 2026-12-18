// People and traffic: passengers on every platform, a crowd on the plaza, cars on the ring road and birds overhead.
// One world unit is about three metres, so a person is about 0.6 units tall.
import * as THREE from 'three';
import { Kit, surface, rng } from './world.js';
import { NABATI, TELKOM, INDICATOR } from './route.js';

const o = new THREE.Object3D();
const tint = new THREE.Color();
const smooth = t => t * t * (3 - 2 * t);
const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));

// Platforms by stop index: where the station sits, how it is turned, and the platform's offset towards the track.
const PLATFORMS = [
  { stop: 0, x: -20, z: 4, ry: 0, edge: 5.2, len: 24 },
  { stop: 1, x: NABATI.x, z: NABATI.z, ry: NABATI.ry, edge: 10, len: 22 },
  { stop: 2, x: 60, z: -16, ry: -Math.PI / 2, edge: 9.6, len: 20 },
  { stop: 3, x: 106, z: -82, ry: -Math.PI / 2, edge: 9.8, len: 21 },
  { stop: 4, x: 60, z: -134, ry: 0, edge: 10.2, len: 23 },
  { stop: 5, x: -44, z: -128, ry: 0, edge: 10.6, len: 23 },
  { stop: 7, x: -62, z: -12, ry: Math.PI / 2, edge: 10.5, len: 24 },
  { stop: 8, x: TELKOM.x, z: TELKOM.z, ry: 0, edge: 10, len: 23 },
  { stop: 9, x: INDICATOR.x, z: INDICATOR.z, ry: Math.PI, edge: 10, len: 23 },
];
const SHIRTS = ['#2f4f7f', '#e8e4da', '#a33b32', '#3d6b4f', '#d9a43c', '#5b5f66', '#8a5a9e', '#f2f2f2', '#28323f', '#c9774a'];
const SKIN = ['#e0b896', '#c99a74', '#a8765a', '#7d543d', '#f0cfb0'];

function person() {
  const torso = new Kit().cyl(0, 0.27, 0, 0.085, 0.24, '#ffffff', { top: 0.07, seg: 8 });
  const rest = new Kit().cyl(-0.035, 0, 0, 0.032, 0.28, '#ffffff', { seg: 6 }).cyl(0.035, 0, 0, 0.032, 0.28, '#ffffff', { seg: 6 })
    .ball(0, 0.58, 0, 0.065, '#ffffff', { seg: 8 });
  return [torso.geometry(), rest.geometry()];
}

// A crowd: two instanced meshes (clothes, and skin with legs), coloured per person.
function crowd(scene, count) {
  const [top, rest] = person();
  const shirts = new THREE.InstancedMesh(top, surface, count), bodies = new THREE.InstancedMesh(rest, surface, count);
  for (let i = 0; i < count; i++) {
    shirts.setColorAt(i, tint.set(SHIRTS[Math.floor(rng() * SHIRTS.length)]));
    bodies.setColorAt(i, tint.set(SKIN[Math.floor(rng() * SKIN.length)]));
  }
  for (const m of [shirts, bodies]) { m.castShadow = true; m.frustumCulled = false; scene.add(m); }
  return {
    set(i, x, y, z, heading, scale) {
      o.position.set(x, y, z); o.rotation.set(0, heading, 0); o.scale.setScalar(scale); o.updateMatrix();
      shirts.setMatrixAt(i, o.matrix); bodies.setMatrixAt(i, o.matrix);
    },
    done() { shirts.instanceMatrix.needsUpdate = bodies.instanceMatrix.needsUpdate = true; },
  };
}

/* Lamps on every platform and around the plaza. The posts stand by day; the glow shows by night. */
export function buildLamps(scene) {
  const posts = new Kit(), spots = [];
  const lamp = (x, y, z) => { posts.cyl(x, y, z, 0.05, 2.2, '#3b3f46', { seg: 6 }).box(x, y + 2.2, z, 0.32, 0.1, 0.32, '#3b3f46'); spots.push(x, y + 2.1, z); };
  PLATFORMS.forEach(p => {
    const c = Math.cos(p.ry), s = Math.sin(p.ry);
    for (let k = -1.5; k <= 1.5; k++) { const lx = k * (p.len / 4.6), lz = p.edge - 2.1; lamp(p.x + lx * c + lz * s, 0.7, p.z - lx * s + lz * c); }
  });
  for (let i = 0; i < 12; i++) { const a = (i / 12) * Math.PI * 2; lamp(3 + Math.cos(a) * 19.4, 0.1, -18 + Math.sin(a) * 19.4); }
  scene.add(posts.build({ shadow: false }));

  const c = document.createElement('canvas'); c.width = c.height = 64;
  const ctx = c.getContext('2d'), g = ctx.createRadialGradient(32, 32, 0, 32, 32, 32);
  g.addColorStop(0, 'rgba(255,240,210,1)'); g.addColorStop(0.18, 'rgba(255,205,135,.85)'); g.addColorStop(1, 'rgba(255,170,80,0)');
  ctx.fillStyle = g; ctx.fillRect(0, 0, 64, 64);
  const geometry = new THREE.BufferGeometry(); geometry.setAttribute('position', new THREE.Float32BufferAttribute(spots, 3));
  const material = new THREE.PointsMaterial({ size: 4.2, map: new THREE.CanvasTexture(c), transparent: true, opacity: 0, depthWrite: false, blending: THREE.AdditiveBlending, color: '#ffd9a0' });
  const glow = new THREE.Points(geometry, material); glow.visible = false; scene.add(glow);
  return t => { material.opacity = t; glow.visible = t > 0.01; };
}

export function buildPeople(scene) {
  /* ---------- Passengers: they pace the platform, board when a train stops, and others step off ---------- */
  const PER = 12, waiting = crowd(scene, PLATFORMS.length * PER);
  const riders = PLATFORMS.map(p => {
    const c = Math.cos(p.ry), s = Math.sin(p.ry);
    const turn = (lx, lz) => [p.x + lx * c + lz * s, p.z - lx * s + lz * c];
    const people = Array.from({ length: PER }, (_, j) => ({
      along: (rng() - 0.5) * (p.len - 3), depth: -1.2 + rng() * 2.2, pace: 0.5 + rng() * 1.6, phase: rng() * 6.28,
      group: j % 3, // 0 boards, 1 steps off, 2 stays
    }));
    return { p, turn, people, board: 0 };
  });

  /* ---------- The plaza: a slow loop of people around the monument ---------- */
  const PLAZA = 28, plaza = crowd(scene, PLAZA);
  const strollers = Array.from({ length: PLAZA }, () => ({ a: rng() * 6.28, r: 15.6 + rng() * 1.8, v: (rng() > 0.5 ? 1 : -1) * (0.025 + rng() * 0.02) }));

  /* ---------- Cars on the ring road, both directions, clear of the commuter pillars ---------- */
  const CARS = 10, car = new Kit().box(0, 0.08, 0, 0.62, 0.26, 1.45, '#ffffff').box(0, 0.34, -0.08, 0.56, 0.2, 0.8, '#1d2731')
    .cyl(-0.3, 0.12, 0.45, 0.1, 0.06, '#1b1d21', { rz: Math.PI / 2, seg: 8 }).cyl(0.3, 0.12, 0.45, 0.1, 0.06, '#1b1d21', { rz: Math.PI / 2, seg: 8 })
    .cyl(-0.3, 0.12, -0.45, 0.1, 0.06, '#1b1d21', { rz: Math.PI / 2, seg: 8 }).cyl(0.3, 0.12, -0.45, 0.1, 0.06, '#1b1d21', { rz: Math.PI / 2, seg: 8 });
  const cars = new THREE.InstancedMesh(car.geometry(), surface, CARS);
  const paint = ['#eef0f1', '#1f2328', '#9aa3ad', '#a8322a', '#2c4a7a', '#eef0f1', '#5d6168', '#c8c2b4', '#1f2328', '#7b8794'];
  const traffic = Array.from({ length: CARS }, (_, i) => {
    cars.setColorAt(i, tint.set(paint[i]));
    const inner = i % 2 === 0;
    return { a: (i / CARS) * 6.28 + rng() * 0.3, r: inner ? 18.85 : 21.15, v: inner ? 0.11 : -0.1 };
  });
  cars.castShadow = true; cars.frustumCulled = false; scene.add(cars);

  /* ---------- Birds: a loose flock wheeling over the city ---------- */
  const BIRDS = 16, wing = new THREE.BufferGeometry();
  wing.setAttribute('position', new THREE.Float32BufferAttribute([0, 0, 0.25, -0.9, 0.1, -0.15, 0, 0, -0.2, 0, 0, 0.25, 0, 0, -0.2, 0.9, 0.1, -0.15], 3));
  wing.computeVertexNormals();
  const birds = new THREE.InstancedMesh(wing, new THREE.MeshStandardMaterial({ color: '#2b2f36', side: THREE.DoubleSide, roughness: 0.9 }), BIRDS);
  birds.frustumCulled = false; scene.add(birds);
  const flock = Array.from({ length: BIRDS }, () => ({ a: rng() * 0.9, r: 52 + rng() * 14, y: 26 + rng() * 8, f: 6 + rng() * 3 }));

  /* time     seconds
     stopped  the stop index where a train stands still, or null
     near     the stop the camera is closest to (a fraction while travelling)
     dt       seconds since the last frame */
  return (time, stopped, near, dt) => {
    riders.forEach(({ p, turn, people }, k) => {
      const station = riders[k];
      station.board += ((stopped === p.stop ? 1 : 0) - station.board) * Math.min(1, dt * 0.45);
      const show = Math.abs(near - p.stop) < 1.4 || (p.stop === 0 && near > PLATFORMS.length);
      people.forEach((q, j) => {
        const i = k * PER + j;
        if (!show) { waiting.set(i, 0, -5, 0, 0, 0.001); return; }
        const b = station.board;
        let along = q.along + Math.sin(time * 0.12 * q.pace + q.phase) * 2.2, depth = q.depth, scale = 1;
        if (q.group === 0) { depth = q.depth + (1.75 - q.depth) * smooth(clamp(b * 1.4)); scale = 1 - smooth(clamp((b - 0.65) / 0.3)); }
        else if (q.group === 1) { const out = smooth(clamp((b - 0.35) / 0.6)); depth = 1.75 + (q.depth - 1.75) * out; scale = out > 0.01 ? 1 : 0.001; }
        const [x, z] = turn(along, p.edge + depth);
        const walk = Math.cos(time * 0.12 * q.pace + q.phase), heading = p.ry + (walk > 0 ? Math.PI / 2 : -Math.PI / 2);
        waiting.set(i, x, 0.7 + Math.abs(Math.sin(time * 4 * q.pace + j)) * 0.02, z, heading, Math.max(0.001, scale));
      });
    });
    waiting.done();

    strollers.forEach((q, i) => {
      const a = q.a + time * q.v;
      plaza.set(i, 3 + Math.cos(a) * q.r, 0.1 + Math.abs(Math.sin(time * 5 + i)) * 0.02, -18 + Math.sin(a) * q.r, -a + (q.v > 0 ? Math.PI : 0), 1);
    });
    plaza.done();

    traffic.forEach((q, i) => {
      const a = q.a + time * q.v;
      o.position.set(3 + Math.cos(a) * q.r, 0.02, -18 + Math.sin(a) * q.r); o.rotation.set(0, -a + (q.v > 0 ? 0 : Math.PI), 0); o.scale.setScalar(1); o.updateMatrix();
      cars.setMatrixAt(i, o.matrix);
    });
    cars.instanceMatrix.needsUpdate = true;

    flock.forEach((q, i) => {
      const a = q.a + time * 0.06;
      o.position.set(Math.cos(a) * q.r, q.y + Math.sin(time * 0.5 + i) * 1.2, -60 + Math.sin(a) * q.r);
      o.rotation.set(0, -a, 0); o.scale.set(1, 1 + Math.sin(time * q.f + i) * 1.6, 1); o.updateMatrix();
      birds.setMatrixAt(i, o.matrix);
    });
    birds.instanceMatrix.needsUpdate = true;
  };
}
