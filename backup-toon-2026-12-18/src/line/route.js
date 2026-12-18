// The line itself: where it runs, where it stops, and where the camera stands.
import * as THREE from 'three';

const v = (x, y, z) => new THREE.Vector3(x, y, z);

/* ---------- The Gali mountain: one and a half turns uphill ---------- */
export const MOUNTAIN = { x: -92, z: -86 };
const spiral = [];
for (let a = 90; a <= 630; a += 45) {
  const turn = (a - 90) / 360, r = 24 - 5.8 * turn, rad = (a * Math.PI) / 180;
  spiral.push(v(MOUNTAIN.x + Math.cos(rad) * r, 0.3 + turn * 7.5, MOUNTAIN.z - Math.sin(rad) * r));
}

export const TUNNEL = { x: 64, z: -49, r: 12, h: 9 };
export const LAKE = { x: 8, z: -113, rx: 31, rz: 23 };

export const curve = new THREE.CatmullRomCurve3([
  v(-20, 0, 14), v(0, 0, 16), v(22, 0, 14), v(39, 0, 3), v(46, 0, -14), v(50, 0, -32),
  v(64, 0, -49), v(82, 0, -61), v(90, 0, -80), v(84, 0, -102), v(66, 0, -116),
  v(48, 2, -119.5), v(30, 6, -119), v(8, 7.5, -115), v(-14, 6, -112), v(-30, 2, -111.5), v(-46, 0, -111), v(-66, 0, -110),
  ...spiral,
  v(-74, 9.8, -64.5), v(-57, 6, -51), v(-47.5, 2, -33), v(-46, 0, -16), v(-47, 0, -2),
  // The western loop: Telkom on the way out, Indonesia Indicator on the way back.
  v(-56, 0, 9), v(-73, 0, 12.5), v(-93, 0, 12.5), v(-109, 0, 20), v(-115, 0, 36), v(-105, 0, 52), v(-85, 0, 58), v(-64, 0, 56), v(-45, 0, 45), v(-33, 0, 28),
], true, 'centripetal');
curve.arcLengthDivisions = 2400;
export const LENGTH = curve.getLength();

// Evenly spaced samples, reused by the track, the supports and the stops.
export const SAMPLES = Array.from({ length: 1400 }, (_, i) => {
  const t = i / 1400;
  return { p: curve.getPointAt(t), d: curve.getTangentAt(t), s: t * LENGTH };
});
export function distanceAt(x, y, z) {
  let best = SAMPLES[0], min = Infinity;
  for (const q of SAMPLES) {
    const d = (q.p.x - x) ** 2 + (q.p.y - y) ** 2 * 4 + (q.p.z - z) ** 2;
    if (d < min) { min = d; best = q; }
  }
  return best.s;
}
export const CLIMB = [distanceAt(...spiral[0]), distanceAt(...spiral.at(-1))];

// The Nabati station sits outside the curve between Central and Indosat.
export const NABATI = { x: 39.6, z: 23.4, ry: -2.57 };
// The first two jobs face each other across the western loop.
export const TELKOM = { x: -85, z: -2.7 };
export const INDICATOR = { x: -79, z: 73 };

/* ---------- Stops, in page order ----------
   pos/look: camera at the station. via: where the camera passes on its way to the next one.
   back: extra distance on narrow screens. side: 0 centres the view, 1 leaves room for the card. */
export const STOPS = [
  { pos: v(-3, 10, 56), look: v(-3, 9.5, 0), via: v(40, 23, 30), side: 0, back: 7, dist: distanceAt(-13, 0, 15) },
  { pos: v(33, 13, -12), look: v(38.5, 4.6, 23), via: v(29, 18, -6), side: 1, back: 6, dist: distanceAt(34.5, 0, 7.5) },
  { pos: v(27, 13, 4), look: v(58, 5, -16), via: v(26, 27, -28), side: 1, back: 7, dist: distanceAt(45.8, 0, -19) },
  { pos: v(66, 13, -63), look: v(104, 5.5, -83), via: v(54, 25, -78), side: 1, back: 8, dist: distanceAt(89.5, 0, -86) },
  { pos: v(71, 13, -87), look: v(59, 5, -132), via: v(12, 15, -70), side: 1, back: 8, dist: distanceAt(55, 1, -118.5) },
  { pos: v(-33, 12, -80), look: v(-45, 5, -126), via: v(-58, 27, -48), side: 1, back: 8, dist: distanceAt(-51, 0, -111) },
  { pos: v(-80, 22, -27), look: v(-91, 9, -80), via: v(-44, 25, -50), side: 1, back: 20, dist: distanceAt(-80, 10.8, -67.5) },
  { pos: v(-31, 12, -23), look: v(-62, 6.4, -12), via: v(-38, 30, 22), side: 1, back: 3, dist: distanceAt(-46, 0, -6.5) },
  { pos: v(-74, 13, 44), look: v(-86, 5, -0.7), via: v(-128, 34, 36), side: 1, back: 8, dist: distanceAt(TELKOM.x - 5, 0, 12.3) },
  { pos: v(-90, 13, 26), look: v(-78, 5, 70.7), via: v(-60, 90, 70), side: 1, back: 8, dist: distanceAt(INDICATOR.x + 5, 0, 58) },
  { pos: v(-6, 240, 186), look: v(-28, 0, -13), side: 1, back: 130, dist: distanceAt(-30, 0, 24) },
];
