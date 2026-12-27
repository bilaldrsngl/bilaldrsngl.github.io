/* The snake, the things it can eat and the beetles. */
import * as THREE from '../vendor/three.js';
import { canvasTexture } from './world.js';

export const SKINS = [
  { id: 'sky', from: 0, base: '#4d9ed6', mark: '#2c6fb0', belly: '#d9f1ff', head: '#56a9e2' },
  { id: 'coral', from: 400, base: '#ff7d5c', mark: '#d43f4c', belly: '#ffe6c9', head: '#ff8867' },
  { id: 'tiger', from: 1200, base: '#ffb938', mark: '#3a2a24', belly: '#fff5d8', head: '#ffc04a' },
  { id: 'galaxy', from: 3000, base: '#6b4be0', mark: '#ff7ddb', belly: '#c9f7ff', head: '#7657ea' }
];

const shiny = (color, more) => new THREE.MeshStandardMaterial({ color, roughness: 0.38, ...more });
function part(geometry, material, x = 0, y = 0, z = 0) {
  const object = new THREE.Mesh(geometry, material);
  object.position.set(x, y, z);
  object.castShadow = true;
  return object;
}

const SIDES = 16, RINGS = 260, SPACING = 0.18, THICK = 0.43, WAVE = 0.13;

export class Snake {
  constructor() {
    this.group = new THREE.Group();
    const count = RINGS * (SIDES + 1);
    this.position = new THREE.BufferAttribute(new Float32Array(count * 3), 3).setUsage(THREE.DynamicDrawUsage);
    this.normal = new THREE.BufferAttribute(new Float32Array(count * 3), 3).setUsage(THREE.DynamicDrawUsage);
    const uv = new Float32Array(count * 2);
    const index = [];
    for (let i = 0; i < RINGS; i++) {
      for (let j = 0; j <= SIDES; j++) {
        const k = i * (SIDES + 1) + j;
        uv.set([i * SPACING / 1.3, j / SIDES], k * 2);
        if (i < RINGS - 1 && j < SIDES) index.push(k, k + SIDES + 1, k + 1, k + 1, k + SIDES + 1, k + SIDES + 2);
      }
    }
    this.geometry = new THREE.BufferGeometry();
    this.geometry.setAttribute('position', this.position);
    this.geometry.setAttribute('normal', this.normal);
    this.geometry.setAttribute('uv', new THREE.BufferAttribute(uv, 2));
    this.geometry.setIndex(index);
    this.material = shiny('#ffffff');
    this.body = new THREE.Mesh(this.geometry, this.material);
    this.body.frustumCulled = false;
    this.body.castShadow = this.body.receiveShadow = true;

    this.skin = shiny('#ffffff');
    this.chin = shiny('#ffffff');
    const black = shiny('#1a2030', { roughness: 0.15 }), white = shiny('#ffffff', { roughness: 0.2 });
    const ball = new THREE.SphereGeometry(1, 28, 20);
    this.head = new THREE.Group();
    const skull = part(ball, this.skin, 0, 0.1, 0.1);
    skull.scale.set(0.6, 0.44, 0.7);
    this.jaw = new THREE.Group();
    const chin = part(ball, this.chin, 0, -0.03, 0.35);
    chin.scale.set(0.5, 0.2, 0.52);
    const mouth = part(ball, shiny('#8f2440'), 0, 0.03, 0.36);
    mouth.scale.set(0.43, 0.17, 0.46);
    this.jaw.add(chin, mouth);
    this.jaw.position.set(0, -0.08, -0.05);
    this.eyes = [-1, 1].map((side) => {
      const eye = new THREE.Group();
      const pupil = part(ball, black, side * 0.03, 0.02, 0.13);
      pupil.scale.set(0.105, 0.13, 0.08);
      const spark = part(ball, white, side * 0.03 + 0.04, 0.08, 0.2);
      spark.scale.setScalar(0.034);
      const globe = part(ball, white);
      globe.scale.setScalar(0.2);
      eye.add(globe, pupil, spark);
      eye.position.set(side * 0.33, 0.4, 0.28);
      eye.rotation.y = side * 0.25;
      return eye;
    });
    const nostrils = [-1, 1].map((side) => {
      const dot = part(ball, black, side * 0.13, 0.2, 0.74);
      dot.scale.setScalar(0.035);
      return dot;
    });
    this.tongue = new THREE.Group();
    const red = shiny('#ff3d5e');
    this.tongue.add(part(new THREE.BoxGeometry(0.07, 0.025, 0.5), red, 0, 0, 0.25));
    for (const side of [-1, 1]) {
      const tip = part(new THREE.BoxGeometry(0.05, 0.025, 0.2), red, side * 0.055, 0, 0.57);
      tip.rotation.y = side * 0.5;
      this.tongue.add(tip);
    }
    this.tongue.position.set(0, -0.02, 0.6);
    this.head.add(skull, this.jaw, ...this.eyes, ...nostrils, this.tongue);

    this.bubble = new THREE.Mesh(ball, new THREE.MeshStandardMaterial({ color: '#8fe8ff', transparent: true, opacity: 0.3, roughness: 0.05, emissive: '#4fc8ff', emissiveIntensity: 0.4, depthWrite: false }));
    this.bubble.scale.setScalar(1.05);
    this.bubble.position.y = 0.15;
    this.head.add(this.bubble);
    this.group.add(this.body, this.head);
    this.open = 0;
  }

  dress(skin) {
    this.material.map?.dispose();
    // Across the picture runs along the body; down the picture goes round it (the back is at 3/4).
    this.material.map = canvasTexture(128, 128, (c) => {
      c.fillStyle = skin.base;
      c.fillRect(0, 0, 128, 128);
      c.fillStyle = skin.mark;
      c.beginPath();
      if (skin.id === 'tiger') {
        for (const x of [20, 84]) { c.moveTo(x, 58); c.lineTo(x + 14, 96); c.lineTo(x, 128); c.lineTo(x + 26, 96); }
      } else {
        c.moveTo(64, 72); c.lineTo(112, 96); c.lineTo(64, 120); c.lineTo(16, 96);
      }
      c.fill();
      if (skin.id !== 'tiger') {
        c.fillStyle = skin.base;
        c.beginPath();
        c.moveTo(64, 86); c.lineTo(84, 96); c.lineTo(64, 106); c.lineTo(44, 96);
        c.fill();
      }
      c.fillStyle = skin.belly;
      c.fillRect(0, 10, 128, 44);
    });
    this.material.map.wrapS = this.material.map.wrapT = THREE.RepeatWrapping;
    this.material.needsUpdate = true;
    this.skin.color.set(skin.head);
    this.chin.color.set(skin.belly);
  }

  // `path` holds the points the head has passed, newest first; `travelled` is the distance so far.
  shape({ path, length, travelled, angle, bulges, time, near, shield }, dt) {
    const rings = Math.max(4, Math.min(RINGS, Math.floor(length / SPACING) + 1));
    const points = [];
    let segment = 0, start = 0, size = Math.hypot(path[0].x - path[1].x, path[0].z - path[1].z);
    for (let i = 0; i <= rings; i++) {
      const s = i * SPACING;
      while (start + size < s && segment < path.length - 2) {
        start += size;
        segment++;
        size = Math.hypot(path[segment].x - path[segment + 1].x, path[segment].z - path[segment + 1].z);
      }
      const a = path[segment], b = path[segment + 1];
      const f = size ? Math.min(1, (s - start) / size) : 0;
      const dx = size ? (a.x - b.x) / size : Math.sin(angle), dz = size ? (a.z - b.z) / size : Math.cos(angle);
      const sway = Math.sin((travelled - s) * 2.1) * WAVE * Math.min(1, s / 2);
      points.push([a.x + (b.x - a.x) * f + dz * sway, a.z + (b.z - a.z) * f - dx * sway]);
    }
    // Round off sharp corners.
    for (let pass = 0; pass < 3; pass++) {
      let [px, pz] = points[0];
      for (let i = 1; i < points.length - 1; i++) {
        const [x, z] = points[i], next = points[i + 1];
        points[i] = [(px + x * 2 + next[0]) / 4, (pz + z * 2 + next[1]) / 4];
        px = x;
        pz = z;
      }
    }
    const p = this.position.array, n = this.normal.array;
    for (let i = 0; i < rings; i++) {
      const s = i * SPACING;
      const before = points[Math.max(0, i - 1)], after = points[i + 1];
      const tx = before[0] - after[0], tz = before[1] - after[1], t = Math.hypot(tx, tz) || 1;
      const rx = tz / t, rz = -tx / t;
      let r = THICK * Math.min(1, Math.max(0.02, (length - s) / 2.6)) ** 0.7 * (s < 0.9 ? 0.84 + s * 0.18 : 1);
      for (const b of bulges) r += 0.2 * Math.exp(-(((s - b) / 0.38) ** 2));
      if (i === rings - 1) r = 0.01;
      for (let j = 0; j <= SIDES; j++) {
        const around = j / SIDES * Math.PI * 2, c = Math.cos(around), h = Math.sin(around);
        const k = (i * (SIDES + 1) + j) * 3;
        p[k] = points[i][0] + rx * c * r * 1.06;
        p[k + 1] = Math.max(0.02, r * 0.86 + h * r * 0.9);
        p[k + 2] = points[i][1] + rz * c * r * 1.06;
        n[k] = rx * c; n[k + 1] = h; n[k + 2] = rz * c;
      }
    }
    this.geometry.setDrawRange(0, (rings - 1) * SIDES * 6);
    this.position.needsUpdate = this.normal.needsUpdate = true;

    this.head.position.set(path[0].x, 0.42 + Math.sin(time * 9) * 0.02, path[0].z);
    this.head.rotation.y = angle;
    this.open += ((near ? 1 : 0) - this.open) * Math.min(1, dt * 14);
    this.jaw.rotation.x = this.open * 0.55;
    const blink = time % 3.4 < 0.13 ? 0.12 : 1;
    for (const eye of this.eyes) eye.scale.y = blink;
    const flick = Math.sin(time * 1.9) > 0.72 && !near;
    this.tongue.scale.z = flick ? 0.65 + Math.sin(time * 34) * 0.35 : 0.01;
    this.bubble.visible = shield;
  }
}

/* ---------- Food and power-ups ---------- */

const appleShape = new THREE.LatheGeometry([[0, -0.36], [0.16, -0.4], [0.34, -0.26], [0.43, 0], [0.38, 0.24], [0.22, 0.34], [0.06, 0.27], [0, 0.22]].map(([x, y]) => new THREE.Vector2(x, y)), 24);
const stemShape = new THREE.CylinderGeometry(0.03, 0.04, 0.24, 6);
const leafShape = new THREE.SphereGeometry(0.16, 10, 6);
const ringShape = new THREE.RingGeometry(0.42, 0.56, 32);
const starShape = (() => {
  const shape = new THREE.Shape();
  for (let i = 0; i < 10; i++) {
    const a = i * Math.PI / 5, r = i % 2 ? 0.21 : 0.46;
    shape[i ? 'lineTo' : 'moveTo'](Math.sin(a) * r, Math.cos(a) * r);
  }
  return new THREE.ExtrudeGeometry(shape, { depth: 0.14, bevelSize: 0.05, bevelThickness: 0.05, bevelSegments: 2 });
})();
const heartShape = (() => {
  const shape = new THREE.Shape();
  shape.moveTo(0, -0.4);
  shape.bezierCurveTo(-0.75, 0.1, -0.35, 0.6, 0, 0.22);
  shape.bezierCurveTo(0.35, 0.6, 0.75, 0.1, 0, -0.4);
  return new THREE.ExtrudeGeometry(shape, { depth: 0.16, bevelSize: 0.05, bevelThickness: 0.05, bevelSegments: 2 });
})();

export const COLORS = { apple: '#ff2f3f', gold: '#ffc928', magnet: '#ff4d6d', shield: '#5fd6ff', star: '#ffd84a', heart: '#ff5b8a', bug: '#e0372f' };

const SHAPES = {
  apple: (group, gold) => {
    const skin = gold ? shiny(COLORS.gold, { metalness: 0.55, roughness: 0.22, emissive: '#b86e00', emissiveIntensity: 0.35 }) : shiny(COLORS.apple, { roughness: 0.25 });
    const stem = part(stemShape, shiny('#6b432a'), 0.02, 0.36, 0);
    stem.rotation.z = -0.25;
    const leaf = part(leafShape, shiny('#58b947'), 0.17, 0.44, 0);
    leaf.scale.set(1, 0.3, 0.55);
    leaf.rotation.z = 0.4;
    group.add(part(appleShape, skin), stem, leaf);
  },
  gold: (group) => SHAPES.apple(group, true),
  magnet: (group) => {
    const red = shiny(COLORS.magnet), grey = shiny('#eef2f7', { metalness: 0.4 });
    const arch = part(new THREE.TorusGeometry(0.27, 0.11, 12, 20, Math.PI), red, 0, 0.05, 0);
    group.add(arch);
    for (const side of [-0.27, 0.27]) {
      group.add(part(new THREE.CylinderGeometry(0.11, 0.11, 0.24, 12), red, side, -0.07, 0), part(new THREE.CylinderGeometry(0.112, 0.112, 0.14, 12), grey, side, -0.25, 0));
    }
  },
  shield: (group) => {
    group.add(part(new THREE.SphereGeometry(0.42, 24, 16), shiny(COLORS.shield, { transparent: true, opacity: 0.55, roughness: 0.05, emissive: '#2fb8ff', emissiveIntensity: 0.4 })), part(new THREE.IcosahedronGeometry(0.2, 0), shiny('#ffffff', { flatShading: true })));
  },
  star: (group) => group.add(part(starShape, shiny(COLORS.star, { emissive: '#ff9d00', emissiveIntensity: 0.4 }), 0, 0, -0.07)),
  heart: (group) => group.add(part(heartShape, shiny(COLORS.heart, { emissive: '#ff2f6d', emissiveIntensity: 0.3 }), 0, 0, -0.08))
};

export function createItem(type) {
  const group = new THREE.Group();
  const model = new THREE.Group();
  SHAPES[type](model);
  const ring = new THREE.Mesh(ringShape, new THREE.MeshBasicMaterial({ color: type === 'apple' ? '#ffffff' : COLORS[type], transparent: true, opacity: 0.6, depthWrite: false }));
  ring.rotation.x = -Math.PI / 2;
  ring.position.y = 0.03;
  group.add(model, ring);
  return { type, group, model, ring };
}

export function createBug() {
  const group = new THREE.Group();
  const dark = shiny('#20202c'), white = shiny('#ffffff');
  const shell = part(new THREE.SphereGeometry(0.5, 20, 14), shiny(COLORS.bug, { roughness: 0.25 }), 0, 0.32, -0.05);
  shell.scale.set(0.9, 0.68, 1.1);
  const seam = part(new THREE.BoxGeometry(0.035, 0.7, 1.08), dark, 0, 0.33, -0.05);
  const head = part(new THREE.SphereGeometry(0.27, 16, 12), dark, 0, 0.3, 0.5);
  group.add(shell, seam, head);
  for (const side of [-1, 1]) {
    group.add(part(new THREE.SphereGeometry(0.08, 10, 8), white, side * 0.13, 0.42, 0.68));
    for (const [y, z] of [[0.58, 0.18], [0.56, -0.25]]) {
      const spot = part(new THREE.SphereGeometry(0.1, 10, 8), dark, side * 0.24, y, z);
      spot.scale.y = 0.5;
      group.add(spot);
    }
  }
  const legs = [];
  for (let i = 0; i < 6; i++) {
    const side = i % 2 ? 1 : -1;
    const leg = part(new THREE.BoxGeometry(0.4, 0.06, 0.07), dark, side * 0.48, 0.12, (Math.floor(i / 2) - 1) * 0.32);
    leg.rotation.z = side * -0.4;
    legs.push(leg);
    group.add(leg);
  }
  return { group, legs };
}

// Frees what an item or beetle holds; shapes shared by all items stay.
export function discard(group) {
  group.removeFromParent();
  group.traverse((object) => object.material?.dispose());
}
