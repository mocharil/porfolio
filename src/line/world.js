// Builds the city. Everything is generated from primitives: no models, no photos.
// The look is an architectural model: physically based materials, soft light, no outlines.
import * as THREE from 'three';
import { Sky } from 'three/examples/jsm/objects/Sky.js';
import { curve, LENGTH, SAMPLES, CLIMB, TUNNEL, LAKE, MOUNTAIN, NABATI, TELKOM, INDICATOR, STOPS } from './route.js';

// Natural materials first; colour is kept for brands and for the data the train carries.
export const C = {
  ink: '#2b2f36', mango: '#e0a33b', red: '#c8412f', redDeep: '#9f2f21',
  ground: '#7d9561', lawn: '#88a26a', lawn2: '#6f8a55', leaf: '#3f6236', leaf2: '#5c8344',
  white: '#ebe9e3', stone: '#cfcac0', pink: '#c7a08f', rose: '#a86a5c', cobalt: '#3f5f86',
  sky: '#8fa9bd', plum: '#4d525a', road: '#54565b', gold: '#e3a83c',
  gravel: '#8d877d', steel: '#7c828a', concrete: '#b5b0a6', water: '#3f6f8c',
  soil: '#b48c5f', soil2: '#9a744d', haze: '#b9c8d3', haze2: '#a5b7c5', horizon: '#dbe4ea',
};

// Seeded random, so the city looks the same on every visit.
export const rng = (seed => () => {
  seed = (seed + 0x6d2b79f5) | 0;
  let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
  t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
})(20);

/* ---------- Surfaces ----------
   One shared material keeps draw calls low. Each vertex carries its finish (roughness, metalness),
   a tileable noise adds the fine grain real surfaces have, and walls darken where they meet the ground. */
function noiseTexture(size = 256, cells = 16, octaves = 5) {
  const data = new Uint8Array(size * size * 4);
  const layers = Array.from({ length: octaves }, (_, o) => {
    const n = cells << o, grid = Float32Array.from({ length: n * n }, rng);
    return { n, grid, amp: 0.55 ** o };
  });
  const smooth = t => t * t * (3 - 2 * t);
  for (let y = 0; y < size; y++) for (let x = 0; x < size; x++) {
    let v = 0, total = 0;
    for (const { n, grid, amp } of layers) {
      const fx = (x / size) * n, fy = (y / size) * n, x0 = Math.floor(fx), y0 = Math.floor(fy), tx = smooth(fx - x0), ty = smooth(fy - y0);
      const at = (i, j) => grid[((j % n) * n) + (i % n)];
      const a = at(x0, y0) + (at(x0 + 1, y0) - at(x0, y0)) * tx, b = at(x0, y0 + 1) + (at(x0 + 1, y0 + 1) - at(x0, y0 + 1)) * tx;
      v += (a + (b - a) * ty) * amp; total += amp;
    }
    const i = (y * size + x) * 4; data[i] = data[i + 1] = data[i + 2] = Math.round((v / total) * 255); data[i + 3] = 255;
  }
  const t = new THREE.DataTexture(data, size, size);
  t.wrapS = t.wrapT = THREE.RepeatWrapping; t.magFilter = THREE.LinearFilter; t.minFilter = THREE.LinearMipmapLinearFilter; t.generateMipmaps = true; t.needsUpdate = true;
  return t;
}
const detail = noiseTexture();

// Finish by colour: [roughness, metalness, texture]. Anything not listed is matte and untextured.
// Textures (CC0 scans from Poly Haven): 1 grass, 2 asphalt, 3 pavers, 4 concrete, 5 gravel.
const FINISH = {
  [C.sky]: [0.06, 0.55], '#1d2731': [0.04, 0.65], [C.cobalt]: [0.35, 0.1], [C.steel]: [0.32, 0.85], [C.ink]: [0.45, 0.12],
  [C.gold]: [0.28, 0.95], '#eef0f1': [0.22, 0.35], [C.red]: [0.45, 0.1], [C.white]: [0.62, 0], [C.plum]: [0.55, 0.1],
  [C.gravel]: [1, 0, 5], [C.concrete]: [0.9, 0, 4], [C.stone]: [0.85, 0, 3], [C.road]: [0.88, 0, 2],
  [C.ground]: [1, 0, 1], [C.lawn]: [1, 0, 1], [C.lawn2]: [1, 0, 1],
};
const finishOf = color => {
  const f = FINISH[color] || FINISH[`#${new THREE.Color(color).getHexString()}`] || [0, 0, 0];
  return [f[0], f[1], f[2] || 0];
};

/* ---------- Photo textures, loaded after the first frame ----------
   All five live in one texture array; each surface picks its layer by colour.
   Until they arrive, surfaces use the generated grain instead. */
const LAYERS = ['grass', 'asphalt', 'pavers', 'concrete', 'gravel'];
const blank = () => { const t = new THREE.DataArrayTexture(new Uint8Array([255, 255, 255, 255]), 1, 1, 1); t.needsUpdate = true; return t; };
export const PHOTO = {
  tAlbedo: { value: blank() }, tNormal: { value: blank() }, hasTex: { value: 0 },
  texAvg: { value: LAYERS.map(() => new THREE.Vector3(1, 1, 1)) },
  // World units per tile, and how much of the photo shows through the base colour.
  texScale: { value: [16, 7, 4.5, 7, 3] }, texMix: { value: [0.5, 1, 0.85, 0.6, 1] },
  // 0 by day, 1 by night: windows light up, some rooms on and some off.
  night: { value: 0 },
};
export async function loadPhotos(base = '/line/tex') {
  const size = 512, layer = size * size * 4;
  const read = async src => {
    const img = new Image(); img.src = src; await img.decode();
    const c = document.createElement('canvas'); c.width = c.height = size;
    const g = c.getContext('2d', { willReadFrequently: true }); g.drawImage(img, 0, 0, size, size);
    return g.getImageData(0, 0, size, size).data;
  };
  const albedo = new Uint8Array(layer * LAYERS.length), normal = new Uint8Array(layer * LAYERS.length);
  await Promise.all(LAYERS.map(async (name, i) => {
    const [a, n] = await Promise.all([read(`${base}/${name}-diff.jpg`), read(`${base}/${name}-nor.jpg`)]);
    albedo.set(a, i * layer); normal.set(n, i * layer);
    // Average colour in linear light, so a texture brightens and darkens its surface without tinting it.
    const sum = [0, 0, 0], lin = v => ((v / 255) <= 0.04045 ? v / 255 / 12.92 : (((v / 255) + 0.055) / 1.055) ** 2.4);
    for (let p = 0; p < a.length; p += 64) { sum[0] += lin(a[p]); sum[1] += lin(a[p + 1]); sum[2] += lin(a[p + 2]); }
    const count = a.length / 64; PHOTO.texAvg.value[i].set(sum[0] / count, sum[1] / count, sum[2] / count);
  }));
  const make = (data, srgb) => {
    const t = new THREE.DataArrayTexture(data, size, size, LAYERS.length);
    t.wrapS = t.wrapT = THREE.RepeatWrapping; t.magFilter = THREE.LinearFilter; t.minFilter = THREE.LinearMipmapLinearFilter;
    t.generateMipmaps = true; t.anisotropy = 4; if (srgb) t.colorSpace = THREE.SRGBColorSpace; t.needsUpdate = true;
    return t;
  };
  PHOTO.tAlbedo.value = make(albedo, true); PHOTO.tNormal.value = make(normal, false); PHOTO.hasTex.value = 1;
}


export function grained(material, { scale = 0.13, strength = 0.32 } = {}) {
  material.onBeforeCompile = shader => {
    shader.uniforms.detailMap = { value: detail };
    Object.assign(shader.uniforms, PHOTO);
    shader.vertexShader = shader.vertexShader
      .replace('#include <common>', '#include <common>\nattribute vec3 finish;\nvarying vec3 vFinish;\nvarying vec3 vWorld;\nvarying vec3 vWorldNormal;')
      .replace('#include <project_vertex>', `#include <project_vertex>
        vec4 worldAt = vec4(transformed, 1.0);
        #ifdef USE_INSTANCING
          worldAt = instanceMatrix * worldAt;
        #endif
        vWorld = (modelMatrix * worldAt).xyz;
        vWorldNormal = normalize(mat3(modelMatrix) * objectNormal);
        vFinish = finish;`);
    shader.fragmentShader = shader.fragmentShader
      .replace('#include <common>', `#include <common>
        uniform sampler2D detailMap; uniform sampler2DArray tAlbedo; uniform sampler2DArray tNormal; uniform float hasTex;
        uniform vec3 texAvg[5]; uniform float texScale[5]; uniform float texMix[5]; uniform float night;
        varying vec3 vFinish; varying vec3 vWorld; varying vec3 vWorldNormal;`)
      .replace('#include <color_fragment>', `#include <color_fragment>
        vec3 axis = abs(normalize(vWorldNormal)) + 1e-4; axis /= axis.x + axis.y + axis.z;
        int layer = int(vFinish.z + 0.5) - 1;
        float broad = texture2D(detailMap, vWorld.xz * 0.011).r;
        if (hasTex > 0.5 && layer >= 0) {
          float tile = 1.0 / texScale[layer], depth = float(layer);
          vec3 photo = texture(tAlbedo, vec3(vWorld.xz * tile, depth)).rgb * axis.y + texture(tAlbedo, vec3(vWorld.xy * tile, depth)).rgb * axis.z + texture(tAlbedo, vec3(vWorld.zy * tile, depth)).rgb * axis.x;
          diffuseColor.rgb *= mix(vec3(1.0), photo / texAvg[layer], texMix[layer]) * (1.0 + (broad - 0.5) * 0.3 * axis.y);
        } else {
          float grain = texture2D(detailMap, vWorld.xz * ${scale.toFixed(3)}).r * axis.y + texture2D(detailMap, vWorld.xy * ${scale.toFixed(3)}).r * axis.z + texture2D(detailMap, vWorld.zy * ${scale.toFixed(3)}).r * axis.x;
          diffuseColor.rgb *= 1.0 + (grain - 0.5) * ${strength.toFixed(3)} + (broad - 0.5) * 0.22 * axis.y;
        }
        diffuseColor.rgb *= mix(1.0, mix(0.7, 1.0, smoothstep(0.0, 1.8, vWorld.y)), clamp(1.0 - axis.y * 3.0, 0.0, 1.0));`)
      // Glass glows at night. Glass is recognised by its finish: clear windows and the dark tinted kind.
      .replace('#include <emissivemap_fragment>', `#include <emissivemap_fragment>
        if (night > 0.0) {
          float clear = (1.0 - step(0.01, abs(vFinish.x - 0.06))) * (1.0 - step(0.01, abs(vFinish.y - 0.55)));
          float tinted = (1.0 - step(0.01, abs(vFinish.x - 0.04))) * (1.0 - step(0.01, abs(vFinish.y - 0.65)));
          vec3 room = floor(vWorld * vec3(0.7, 0.9, 0.7));
          float lit = step(0.38, fract(sin(dot(room, vec3(12.9898, 78.233, 37.719))) * 43758.5453));
          totalEmissiveRadiance += night * (clear * mix(0.08, 1.0, lit) + tinted * 0.55) * vec3(1.0, 0.74, 0.42) * 1.5;
        }`)
      .replace('#include <roughnessmap_fragment>', 'float roughnessFactor = vFinish.x > 0.0 ? vFinish.x : roughness;')
      .replace('#include <metalnessmap_fragment>', 'float metalnessFactor = vFinish.x > 0.0 ? vFinish.y : metalness;')
      // Bumps from the photo's normal map, on surfaces that face up.
      .replace('#include <normal_fragment_maps>', `#include <normal_fragment_maps>
        if (hasTex > 0.5 && layer >= 0 && axis.y > 0.5) {
          vec3 bump = texture(tNormal, vec3(vWorld.xz / texScale[layer], float(layer))).xyz * 2.0 - 1.0;
          vec3 up = normalize(vec3(bump.x * 0.9, bump.z, bump.y * 0.9));
          normal = normalize(mix(normal, normalize((viewMatrix * vec4(up, 0.0)).xyz), smoothstep(0.5, 0.9, axis.y)));
        }`);
  };
  material.customProgramCacheKey = () => `grained-photo-${scale}-${strength}`;
  return material;
}
export const surface = grained(new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.8, metalness: 0.02, side: THREE.DoubleSide }));
// Cables and wires.
const wire = new THREE.LineBasicMaterial({ color: '#3b3f46', transparent: true, opacity: 0.75 });

// Collects primitives into one mesh plus one set of wires, to keep draw calls low.
export class Kit {
  constructor() { this.p = []; this.n = []; this.c = []; this.f = []; this.e = []; }
  // finish: [roughness, metalness]; by default it follows the colour.
  add(geo, color, { x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0, finish } = {}) {
    const m = new THREE.Matrix4().makeRotationFromEuler(new THREE.Euler(rx, ry, rz)).setPosition(x, y, z);
    const g = (geo.index ? geo.toNonIndexed() : geo.clone()).applyMatrix4(m);
    const col = new THREE.Color(color), [r, mt, tex] = finish ? [...finish, 0] : finishOf(color);
    const { position, normal } = g.attributes;
    for (let i = 0; i < position.count; i++) {
      this.p.push(position.getX(i), position.getY(i), position.getZ(i));
      this.n.push(normal.getX(i), normal.getY(i), normal.getZ(i));
      this.c.push(col.r, col.g, col.b);
      this.f.push(r, mt, tex);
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
    return this.add(new THREE.SphereGeometry(r, o.seg ?? 14, o.seg ?? 10), color, { x, y, z, ...o });
  }
  // One quad facing the given direction, whatever the corner order.
  quad(a, b, c, d, normal, color) {
    const u = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], w = [c[0] - a[0], c[1] - a[1], c[2] - a[2]];
    const facing = (u[1] * w[2] - u[2] * w[1]) * normal[0] + (u[2] * w[0] - u[0] * w[2]) * normal[1] + (u[0] * w[1] - u[1] * w[0]) * normal[2];
    const len = Math.hypot(...normal), col = new THREE.Color(color), [r, mt, tex] = finishOf(color);
    for (const q of facing >= 0 ? [a, b, c, a, c, d] : [a, c, b, a, d, c]) {
      this.p.push(...q); this.n.push(normal[0] / len, normal[1] / len, normal[2] / len); this.c.push(col.r, col.g, col.b); this.f.push(r, mt, tex);
    }
    return this;
  }
  seg(a, b) { this.e.push(...a, ...b); return this; }
  geometry() {
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(this.p, 3));
    g.setAttribute('normal', new THREE.Float32BufferAttribute(this.n, 3));
    g.setAttribute('color', new THREE.Float32BufferAttribute(this.c, 3));
    g.setAttribute('finish', new THREE.Float32BufferAttribute(this.f, 3));
    return g;
  }
  build({ shadow = true } = {}) {
    const group = new THREE.Group();
    const mesh = new THREE.Mesh(this.geometry(), surface);
    mesh.castShadow = shadow;
    mesh.receiveShadow = true;
    group.add(mesh);
    if (this.e.length) {
      const g = new THREE.BufferGeometry();
      g.setAttribute('position', new THREE.Float32BufferAttribute(this.e, 3));
      group.add(new THREE.LineSegments(g, wire));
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
  return new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ map: t, toneMapped: false }));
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
  return new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ map: t, toneMapped: false }));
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
  ribbon(k, 0, 4.6, 0.16, C.concrete);
  ribbon(k, 0, 3.8, 0.2, C.gravel);
  ribbon(k, -0.9, 0.18, 0.36, C.steel);
  ribbon(k, 0.9, 0.18, 0.36, C.steel);
  const climbing = q => q.s > CLIMB[0] - 8 && q.s < CLIMB[1] + 2;
  // Bridge deck edges
  each((a, b) => {
    if (a.p.y < 0.04 || climbing(a)) return;
    const la = -Math.min(0.7, a.p.y), lb = -Math.min(0.7, b.p.y);
    for (const side of [-2.3, 2.3]) {
      k.quad(beside(a, side, 0.16), beside(b, side, 0.16), beside(b, side, lb), beside(a, side, la), [-a.d.z * side, 0, a.d.x * side], C.white);
    }
  });
  // Piers, skipped where one would land on the track below
  let last = -99;
  for (const q of SAMPLES) {
    if (q.p.y < 1.5 || climbing(q) || q.s - last < 8) continue;
    if (SAMPLES.some(o => Math.abs(o.s - q.s) > 15 && o.p.y < q.p.y - 2 && Math.hypot(o.p.x - q.p.x, o.p.z - q.p.z) < 4.2)) continue;
    last = q.s;
    k.box(q.p.x, 0, q.p.z, 2.6, q.p.y - 0.7, 0.9, C.concrete, { ry: Math.atan2(q.d.x, q.d.z) });
  }
  // Cable-stayed bridge over the lake
  for (const px of [21, -5]) {
    const i = SAMPLES.reduce((m, q, j) => (q.p.z < -100 && Math.abs(q.p.x - px) < Math.abs(SAMPLES[m].p.x - px) ? j : m), SAMPLES.findIndex(q => q.p.z < -112 && q.p.x < 30));
    const q = SAMPLES[i], ry = Math.atan2(q.d.x, q.d.z), top = 25;
    for (const side of [-3, 3]) {
      const [x, , z] = beside(q, side);
      k.box(x, 0, z, 0.9, top, 1.3, C.white, { ry });
      for (const step of [-40, -31, -22, -13, 13, 22, 31, 40]) k.seg([x, top - 1 - (40 - Math.abs(step)) * 0.12, z], beside(SAMPLES[i + step], side * 0.77, 0.2));
    }
    for (const y of [11, 19]) k.box(q.p.x, y, q.p.z, 5.4, 0.9, 1, C.white, { ry });
  }
  scene.add(k.build());

  const n = Math.round(LENGTH / 1.45), ties = new THREE.InstancedMesh(new Kit().box(0, 0.2, 0, 3, 0.1, 0.5, C.concrete).geometry(), surface, n), m = new THREE.Object3D();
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
  k.add(new THREE.SphereGeometry(1, 18, 7, 0, 6.3, 0, Math.PI / 2).scale(r, h, r), C.lawn, { x, z });
  k.add(new THREE.SphereGeometry(1, 14, 6, 0, 6.3, 0, Math.PI / 2).scale(r * 0.7, h * 0.75, r * 0.7), C.leaf2, { x: x + 8, z: z - 8 });
  const inside = q => Math.hypot(q.p.x - x, q.p.z - z) < r - 0.4;
  each((a, b) => {
    if (inside(a) === inside(b)) return;
    const ry = Math.atan2(a.d.x, a.d.z);
    k.box(a.p.x, 0, a.p.z, 7, 6.6, 2.6, C.stone, { ry }).box(a.p.x, 6.6, a.p.z, 7.8, 0.6, 3.2, C.concrete, { ry }).box(a.p.x, 0.15, a.p.z, 4.6, 5.3, 2.8, C.ink, { ry });
  });
  scene.add(k.build());
}

function buildLake(scene) {
  const shape = grow => new THREE.Shape(Array.from({ length: 40 }, (_, i) => {
    const a = (i / 40) * Math.PI * 2, w = 1 + Math.sin(a * 3) * 0.06 + Math.sin(a * 5 + 1) * 0.04;
    return new THREE.Vector2(Math.cos(a) * (LAKE.rx * w + grow), Math.sin(a) * (LAKE.rz * w + grow));
  }));
  const flat = { x: LAKE.x, z: LAKE.z, rx: -Math.PI / 2 };
  scene.add(new Kit().add(new THREE.ShapeGeometry(shape(1.8)), C.concrete, { ...flat, y: 0.12 }).build({ shadow: false }));
  const water = new THREE.Mesh(new THREE.ShapeGeometry(shape(0), 24), new THREE.MeshStandardMaterial({ color: C.water, roughness: 0.12, metalness: 0.35 }));
  water.rotation.x = -Math.PI / 2; water.position.set(LAKE.x, 0.15, LAKE.z); water.receiveShadow = true;
  scene.add(water);
}

function tower(k, x, z, w, h, d, color, band, style) {
  k.box(x, 0, z, w, h, d, color);
  if (style === 0) {
    for (let y = 1.6; y < h - 1; y += 1.7) k.box(x, y, z, w + 0.12, 0.75, d + 0.12, band);
  } else if (style === 1) {
    const cols = Math.max(2, Math.round(w / 1.3));
    for (let i = 0; i < cols; i++) k.box(x - w / 2 + (w * (i + 0.5)) / cols, 1.4, z, (w / cols) * 0.5, h - 2.4, d + 0.14, band);
  } else {
    for (let y = 1.4; y < h - 1; y += 1.8) for (let i = -1; i <= 1; i++) {
      k.box(x + (i * w) / 3.3, y, z, w / 5, 0.95, d + 0.14, band);
      k.box(x, y, z + (i * d) / 3.3, w + 0.14, 0.95, d / 5, band);
    }
  }
  k.box(x, h, z, w * 0.55, 0.8, d * 0.55, band);
}

export function buildCity(scene, { lite }) {
  const g = new Kit();
  g.add(new THREE.CircleGeometry(340, 64), C.ground, { z: -60, rx: -Math.PI / 2 });
  for (let i = 0; i < 46; i++) {
    const a = rng() * 6.28, r = 15 + rng() * 135;
    g.add(new THREE.CircleGeometry(6 + rng() * 12, 7), rng() > 0.5 ? C.lawn : C.lawn2, { x: Math.cos(a) * r, y: 0.02 + i * 0.0015, z: -60 + Math.sin(a) * r, rx: -Math.PI / 2, rz: rng() * 6 });
  }
  // City plaza and streets
  g.add(new THREE.CircleGeometry(18, 40), C.stone, { x: 3, y: 0.1, z: -18, rx: -Math.PI / 2 });
  g.add(new THREE.RingGeometry(18, 22, 48), C.road, { x: 3, y: 0.11, z: -18, rx: -Math.PI / 2 });
  for (const [x, z, ry] of [[0, 5, 0], [33, -15, Math.PI / 2], [0, -35, 0], [-34, -15, Math.PI / 2]]) g.box(x, 0, z, 4, 0.1, 24, C.road, { ry });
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
  k.add(new THREE.SphereGeometry(0.75, 10, 8).scale(1, 1.5, 1), C.gold, { x: 2, y: 15.4, z: -9.5 });
  // Elevated commuter line
  for (let i = 0; i < 24; i++) {
    const a = (i / 24) * Math.PI * 2;
    k.box(3 + Math.cos(a) * 20, 0, -18 + Math.sin(a) * 20, 0.7, 4.2, 0.7, C.stone, { ry: -a });
  }
  k.add(new THREE.CylinderGeometry(20.9, 20.9, 0.6, 64, 1, true), C.white, { x: 3, y: 4.5, z: -18 });
  k.add(new THREE.CylinderGeometry(19.1, 19.1, 0.6, 64, 1, true), C.white, { x: 3, y: 4.5, z: -18 });
  k.add(new THREE.RingGeometry(19.1, 20.9, 64), C.stone, { x: 3, y: 4.8, z: -18, rx: -Math.PI / 2 });
  scene.add(k.build());

  // Distant green hills: lit like the rest, and lost in the haze from low angles
  const hills = [new THREE.MeshStandardMaterial({ color: '#7f9867', roughness: 1 }), new THREE.MeshStandardMaterial({ color: '#728c5c', roughness: 1 })];
  for (let i = 0; i < 26; i++) {
    const a = (i / 26) * Math.PI * 2 + rng() * 0.2, r = i % 2 ? 255 : 228;
    const hill = new THREE.Mesh(new THREE.SphereGeometry(1, 20, 10), hills[i % 2]);
    hill.position.set(Math.cos(a) * r, -2, -60 + Math.sin(a) * r);
    hill.scale.set(38 + rng() * 30, 10 + rng() * 14, 32 + rng() * 18);
    scene.add(hill);
  }

  trees(scene, lite ? 190 : 400);
}

function trees(scene, count) {
  // A lumpy crown: an icosphere pushed in and out by a hash of each corner, so faces stay joined.
  const lump = (r, amount) => {
    const g = new THREE.IcosahedronGeometry(r, 2), p = g.attributes.position, v = new THREE.Vector3();
    for (let i = 0; i < p.count; i++) {
      v.fromBufferAttribute(p, i);
      const h = Math.sin(v.x * 12.9898 + v.y * 78.233 + v.z * 37.719) * 43758.5453;
      v.multiplyScalar(1 + (h - Math.floor(h) - 0.5) * amount); p.setXYZ(i, v.x, v.y, v.z);
    }
    g.computeVertexNormals();
    return g;
  };
  const bark = '#5d4a3a', crown = ['#46663a', '#3b5a31', '#557a43', '#4d7040'];
  const round = new Kit().cyl(0, 0, 0, 0.2, 2.2, bark, { top: 0.13, seg: 7 })
    .add(lump(1.3, 0.42).scale(1.1, 0.85, 1.1), crown[0], { y: 2.6 }).add(lump(0.95, 0.45), crown[1], { x: 0.75, y: 3.1, z: 0.25 })
    .add(lump(0.9, 0.45), crown[2], { x: -0.6, y: 3.25, z: -0.4 }).add(lump(0.75, 0.5), crown[3], { x: 0.1, y: 3.8, z: 0.1 });
  const palm = new Kit().cyl(0, 0, 0, 0.2, 4.6, '#8a7a66', { top: 0.12, seg: 7 });
  for (let i = 0; i < 9; i++) {
    const a = (i / 9) * Math.PI * 2 + i * 0.3, droop = -1.75 - (i % 3) * 0.18;
    palm.add(new THREE.ConeGeometry(0.32, 2.7, 4).scale(1, 1, 0.22), i % 2 ? '#4f7a3c' : '#3e6531', { x: Math.cos(a) * 1.05, y: 4.45, z: Math.sin(a) * 1.05, ry: -a, rz: droop });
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
    const inst = new THREE.InstancedMesh(kit.geometry(), surface, spots[i].length);
    const tint = new THREE.Color();
    spots[i].forEach(([x, z], j) => {
      const s = 0.8 + rng() * 0.75;
      m.position.set(x, 0, z); m.rotation.y = rng() * 6; m.scale.set(s * (0.9 + rng() * 0.2), s * (0.85 + rng() * 0.35), s * (0.9 + rng() * 0.2)); m.updateMatrix();
      inst.setMatrixAt(j, m.matrix);
      inst.setColorAt(j, tint.setHSL(0.08 + rng() * 0.06, 0.25, 0.48 + rng() * 0.12).lerp(new THREE.Color('#ffffff'), 0.6));
    });
    inst.castShadow = true; inst.receiveShadow = true;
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
    k.add(new THREE.CylinderGeometry(0.95, 0.95, 0.16, 14, 1, false, 0, Math.PI), i === 0 ? C.cobalt : C.plum, { x: x + i * 3, y: 3.6, z: z + 3.5, rx: Math.PI / 2, ry: Math.PI / 2 });
  }
  // Platform canopy
  k.box(x, 4.1, z + 5.6, 25, 0.3, 4, C.mango);
  for (const o of [-11, -5.5, 5.5, 11]) k.box(x + o, 0.7, z + 6.8, 0.3, 3.4, 0.3, C.ink);
  // Clock tower
  k.box(x + 13.5, 0, z, 4, 11, 4, C.white).box(x + 13.5, 11, z, 4.6, 0.6, 4.6, C.red).cyl(x + 13.5, 11.6, z, 3.1, 3, C.red, { top: 0.05, seg: 4, ry: 0.78 });
  k.cyl(x + 13.5, 8.8, z + 2.05, 1.35, 0.14, C.ink, { rx: Math.PI / 2, seg: 24 }).cyl(x + 13.5, 8.8, z + 2.14, 1.1, 0.14, C.white, { rx: Math.PI / 2, seg: 24 });
  k.box(x + 13.5, 8.8, z + 2.28, 0.16, 0.85, 0.06, C.ink).box(x + 13.8, 8.75, z + 2.28, 0.7, 0.16, 0.06, C.ink);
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
  for (const y of [2.9, 4.2, 5.5]) k.cyl(0, y, 0, 1.82, 0.5, C.cobalt, { seg: 8 });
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
  for (const y of [4, 8, 12]) k.cyl(-10.5, y, -7, 1.35 - y * 0.055, 1.5, C.white, { top: 1.27 - y * 0.055, seg: 4 });
  k.cyl(-10.5, 10.2, -7, 1.7, 0.3, C.ink, { seg: 10 }).cyl(-10.5, 14, -7, 1.3, 0.3, C.ink, { seg: 10 });
  k.add(new THREE.SphereGeometry(1.5, 14, 6, 0, 6.3, 0, 1.1), C.white, { x: -9.6, y: 11.6, z: -5.8, rx: 1.7 });
  // Server hall behind
  k.box(4, 0, -11.5, 15, 5, 5, C.cobalt);
  for (let i = 0; i < 6; i++) k.box(-1.8 + i * 2.3, 0.8, -8.95, 1.5, 3.4, 0.16, C.ink).box(-1.8 + i * 2.3, 3.1, -8.84, 1, 0.22, 0.1, C.mango).box(-1.8 + i * 2.3, 2.3, -8.84, 1, 0.22, 0.1, C.sky);
  root.add(k.build());

  const core = new THREE.Group(); core.position.y = 9.4; root.add(core);
  core.add(new Kit().add(new THREE.IcosahedronGeometry(1.4, 0), C.mango).build());
  const ring = new Kit().add(new THREE.TorusGeometry(2.5, 0.14, 6, 40), C.red, { rx: 1.2 }).build(); core.add(ring);

  const bot = color => new Kit().box(0, 0, 0, 1.15, 1.1, 0.95, color).box(0, 1.25, 0, 1.35, 1, 1.05, C.white).box(0, 1.45, 0.54, 1, 0.5, 0.08, C.ink)
    .box(-0.24, 1.6, 0.6, 0.18, 0.2, 0.06, C.mango).box(0.24, 1.6, 0.6, 0.18, 0.2, 0.06, C.mango)
    .cyl(0, 2.25, 0, 0.05, 0.5, C.ink, { seg: 5 }).ball(0, 2.85, 0, 0.18, C.red, { seg: 8 }).build();
  agents.forEach((g, i) => { g.mesh = bot([C.mango, C.pink, C.sky][i % 3]); g.mesh.position.set(g.x, 1.45, g.z); g.mesh.rotation.y = -g.x * 0.09 - 0.2; root.add(g.mesh); });

  // Tasks travelling between orchestrator and agents
  const packets = new THREE.InstancedMesh(new THREE.BoxGeometry(0.46, 0.46, 0.46), new THREE.MeshBasicMaterial({ color: '#ffffff' }), n * 3);
  for (let i = 0; i < n * 3; i++) packets.setColorAt(i, new THREE.Color([C.mango, C.red, C.white][i % 3]));
  packets.frustumCulled = false; root.add(packets);
  const s = logoSign('/line/indosat.svg', 8, 3.1); s.position.set(-6.5, 7.2, 11.1); root.add(s);
  root.add(new Kit().box(-6.5, 5.5, 11, 8.4, 3.4, 0.16, C.ink).box(-9.8, 0.7, 11, 0.25, 5.1, 0.25, C.ink).box(-3.2, 0.7, 11, 0.25, 5.1, 0.25, C.ink).build());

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
    k.box(x, 0.7, 9, 2.2, h, 2.2, c).cyl(x, 0.7 + h, 9, 0.5, 0.3, C.ink, { seg: 10 }).cyl(x, 1 + h, 9, 0.16, 0.7, C.gold, { seg: 8 }).cyl(x, 1.6 + h, 9, 0.28, 1, C.gold, { top: 0.72, seg: 12 });
  });
  root.add(k.build());
  const s = sign('AWARDS HALL', 9, 1.15); s.position.set(0, 10.65, 4.84); root.add(s);

  // First-place trophy
  const cup = new THREE.Group(); cup.position.set(0, 2.6, 8.4); root.add(cup);
  root.add(new Kit().box(0, 0.7, 8.4, 4, 1.9, 3.4, C.ink).build());
  const one = sign('1', 1.5, 1.5, C.ink, C.mango); one.position.set(0, 1.65, 10.13); root.add(one);
  const profile = [[0, 0], [1.2, 0], [1.2, 0.35], [0.35, 0.8], [0.3, 1.6], [0.9, 2], [1.55, 2.9], [1.75, 4.3], [1.5, 4.3], [0, 3.6]].map(p => new THREE.Vector2(...p));
  cup.add(new Kit().add(new THREE.LatheGeometry(profile, 20), C.gold).add(new THREE.TorusGeometry(0.85, 0.16, 8, 18), C.gold, { x: 1.75, y: 3.2 }).add(new THREE.TorusGeometry(0.85, 0.16, 8, 18), C.gold, { x: -1.75, y: 3.2 }).build());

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
  const shade = new THREE.MeshBasicMaterial({ color: '#1c2418', transparent: true, opacity: 0.32, depthWrite: false });
  const glass = '#1d2731', body = '#eef0f1';
  const wheels = (k, len) => { for (const z of [-len / 2 + 0.9, len / 2 - 0.9]) for (const x of [-0.95, 0.95]) k.cyl(x, 0.46, z, 0.46, 0.22, C.ink, { rz: Math.PI / 2, seg: 14 }); };
  const cars = [];
  const addCar = (k, len) => {
    const g = k.build({ shadow: false });
    const s = new THREE.Mesh(new THREE.PlaneGeometry(3.2, len + 0.6), shade); s.rotation.x = -Math.PI / 2; s.position.set(-0.4, 0.42, -0.2); g.add(s);
    scene.add(g); cars.push({ g, len }); return g;
  };
  // Commuter train cab, facing +z: white body, red stripe, dark glass
  const side = new THREE.Shape(); side.moveTo(-3.3, 0); side.lineTo(2.6, 0); side.quadraticCurveTo(3.55, 0.15, 3.5, 1.1); side.lineTo(2.55, 2.55); side.lineTo(-3.3, 2.55); side.closePath();
  const shell = new THREE.ExtrudeGeometry(side, { depth: 2.6, bevelEnabled: true, bevelSize: 0.08, bevelThickness: 0.08, bevelSegments: 2, curveSegments: 8 }).translate(0, 0, -1.3).rotateY(-Math.PI / 2);
  const l = new Kit().add(shell, body, { y: 0.75 });
  l.box(0, 0.5, -0.2, 2.4, 0.4, 6.4, C.ink);
  l.box(0, 1.05, -0.35, 2.78, 0.26, 5.7, C.red);
  l.box(0, 1.75, -0.6, 2.8, 0.75, 4.6, glass);
  l.add(new THREE.BoxGeometry(2.3, 1.15, 0.08), glass, { y: 2.55, z: 3.05, rx: -0.78 });
  for (const x of [-0.75, 0.75]) l.ball(x, 1.25, 3.55, 0.14, '#fff6d8', { seg: 8 });
  l.box(0, 3.3, -1.2, 1.4, 0.16, 1.6, C.steel).box(0, 3.46, -1.2, 0.12, 0.7, 0.12, C.ink).box(0, 4.1, -1.2, 1.6, 0.06, 0.1, C.ink);
  wheels(l, 6.4); addCar(l, 6.9);
  // Wagons that carry the data
  for (let i = 0; i < 3; i++) {
    const w = new Kit().box(0, 0.75, 0, 2.5, 0.3, 4.6, C.ink);
    w.box(-1.2, 1.05, 0, 0.12, 0.7, 4.6, C.steel).box(1.2, 1.05, 0, 0.12, 0.7, 4.6, C.steel).box(0, 1.05, 2.25, 2.4, 0.7, 0.12, C.steel).box(0, 1.05, -2.25, 2.4, 0.7, 0.12, C.steel).box(0, 0.8, 2.6, 0.25, 0.2, 0.9, C.ink);
    for (const x of [-1.27, 1.27]) w.box(x, 1.05, 0, 0.04, 0.14, 4.4, C.red);
    wheels(w, 4.6); addCar(w, 4.9);
  }
  // 18 data cubes per wagon
  const per = 18, cubes = new THREE.InstancedMesh(new THREE.BoxGeometry(0.62, 0.62, 0.62), new THREE.MeshStandardMaterial({ roughness: 0.45, metalness: 0.15 }), per * 3);
  cubes.frustumCulled = false; scene.add(cubes);
  // Raw data in mixed greys; ordered data in gold.
  const noisy = ['#6b7079', '#9aa1aa', '#8798ad', '#b1a596', '#4c5159', '#c2c5c9'].map(c => new THREE.Color(c)), clean = new THREE.Color(C.gold);
  const data = Array.from({ length: per * 3 }, (_, i) => {
    const j = i % per, layer = Math.floor(j / 9), r = Math.floor((j % 9) / 3), c = j % 3;
    return { grid: new THREE.Vector3((c - 1) * 0.7, 1.4 + layer * 0.68, (r - 1) * 1.2), raw: new THREE.Vector3((rng() - 0.5) * 1.7, 1.4 + rng() * 2, (rng() - 0.5) * 3.6), rot: [rng() * 6, rng() * 6, rng() * 6], col: noisy[i % noisy.length] };
  });
  const o = new THREE.Object3D(), p = new THREE.Vector3(), d = new THREE.Vector3(), col = new THREE.Color();
  const wrap = v => ((v % LENGTH) + LENGTH) % LENGTH / LENGTH;
  // The golden train: the reward for delivering every passenger. Body and wagon sides turn to polished gold.
  const paint = [new THREE.Color(body), new THREE.Color(C.steel)], gold = new THREE.Color('#f0c454');
  const originals = cars.map(({ g }) => {
    const mesh = g.children[0], { color, finish } = mesh.geometry.attributes;
    return { color, finish, c: color.array.slice(), f: finish.array.slice() };
  });
  const run = (dist, order, time) => {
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
  run.golden = on => originals.forEach(({ color, finish, c, f }) => {
    for (let i = 0; i < color.count; i++) {
      const painted = paint.some(p => Math.abs(c[i * 3] - p.r) + Math.abs(c[i * 3 + 1] - p.g) + Math.abs(c[i * 3 + 2] - p.b) < 0.003);
      if (on && painted) { color.setXYZ(i, gold.r, gold.g, gold.b); finish.setXYZ(i, 0.3, 0.5, 0); }
      else { color.setXYZ(i, c[i * 3], c[i * 3 + 1], c[i * 3 + 2]); finish.setXYZ(i, f[i * 3], f[i * 3 + 1], f[i * 3 + 2]); }
    }
    color.needsUpdate = finish.needsUpdate = true;
  });
  return run;
}

/* ---------- Sky: physical scattering with drifting clouds; it also lights the scene ---------- */
// Direction toward the sun, matching the shadow-casting light.
export const SUN = new THREE.Vector3(82, 126, 70).normalize();
export function buildSky() {
  const sky = new Sky();
  sky.scale.setScalar(1150);
  const u = sky.material.uniforms;
  u.turbidity.value = 3.2; u.rayleigh.value = 1.25; u.mieCoefficient.value = 0.004; u.mieDirectionalG.value = 0.82;
  u.sunPosition.value.copy(SUN);
  u.cloudCoverage.value = 0.36; u.cloudDensity.value = 0.55; u.cloudScale.value = 0.00022; u.cloudSpeed.value = 0.00003;
  return sky;
}

/* ---------- The night sky: a dome over the day sky, faded in by its opacity ---------- */
export function buildNightSky() {
  const material = new THREE.ShaderMaterial({
    uniforms: { opacity: { value: 0 } },
    transparent: true, depthWrite: false, fog: false, side: THREE.BackSide,
    vertexShader: `varying vec3 vDir; void main() { vDir = normalize(position); gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }`,
    fragmentShader: `uniform float opacity; varying vec3 vDir;
      float hash(vec3 p) { return fract(sin(dot(p, vec3(127.1, 311.7, 74.7))) * 43758.5453); }
      void main() {
        float up = clamp(vDir.y, 0.0, 1.0);
        vec3 sky = mix(vec3(0.075, 0.105, 0.17), vec3(0.012, 0.022, 0.05), pow(up, 0.55));
        vec3 p = vDir * 520.0, cell = floor(p); float h = hash(cell);
        float dot_ = smoothstep(0.32, 0.05, length(fract(p) - 0.5));
        float star = step(0.9965, h) * dot_ * smoothstep(0.03, 0.3, up) * (0.45 + 0.55 * hash(cell + 3.1));
        gl_FragColor = vec4(sky + star * vec3(0.95, 0.97, 1.0), opacity);
      }`,
  });
  const dome = new THREE.Mesh(new THREE.SphereGeometry(540, 48, 24), material);
  dome.renderOrder = -1; dome.visible = false;
  return dome;
}

/* ---------- Ambient life ---------- */
export function buildLife(scene) {
  const commuter = new THREE.Group(); commuter.position.set(3, 0, -18); scene.add(commuter);
  for (let i = 0; i < 4; i++) {
    const a = i * 0.245, car = new Kit().box(0, 0, 0, 1.5, 1.5, 4.5, C.white).box(0, 0.65, 0, 1.6, 0.55, 3.9, C.cobalt).build({ shadow: false });
    car.position.set(Math.cos(a) * 20, 4.85, Math.sin(a) * 20); car.rotation.y = -a; commuter.add(car);
  }
  const boats = [[0, -101, 1], [18, -126, -1], [-12, -122, 1]].map(([x, z, dir], i) => {
    const g = new THREE.Group(); g.position.set(x, 0.15, z);
    g.add(new Kit().box(0, 0, 0, 3.2, 0.7, 1.2, [C.white, C.cobalt, C.white][i]).cyl(0, 0.7, 0, 0.07, 3.4, C.ink, { seg: 5 })
      .add(new THREE.ShapeGeometry(new THREE.Shape([[0.15, 0], [1.6, 0], [0.15, 2.9]].map(p => new THREE.Vector2(...p)))), C.white, { y: 1 }).build({ shadow: false }));
    scene.add(g); return { g, x, dir };
  });
  return time => {
    boats.forEach(({ g, x, dir }, i) => { const a = time * 0.12 + i * 2; g.position.x = x + Math.sin(a) * 6; g.rotation.y = Math.cos(a) * dir > 0 ? 0.1 : Math.PI + 0.1; g.rotation.z = Math.sin(time * 1.4 + i) * 0.05; });
    commuter.rotation.y = time * 0.11;
  };
}
