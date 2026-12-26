/* The islands: ground, scenery, obstacles and sky of each SNAKEE world. */
import * as THREE from '../vendor/three.js';

export const RADIUS = 12; // of the playable ground

export const THEMES = [
  { id: 'meadow', sky: ['#58b4ee', '#d4f0ff'], tiles: ['#8fd468', '#82c95c'], edge: '#63aa49', soil: '#a5693f', rock: '#7d4d35', rim: ['#4f9d4a', '#5fb052', '#438c46'], sun: ['#fff1d6', 3.2], fill: ['#cdeaff', '#7c9a5c', 1.5], obstacle: ['tree', 'rock'], tuft: '#5da844', dots: ['#ffffff', '#ffd257', '#ff8fb1'], drift: { color: '#ffffff', fall: -0.15, size: 0.13 }, cloud: '#ffffff' },
  { id: 'desert', sky: ['#f08a5d', '#ffe3b0'], tiles: ['#f3cd84', '#ebc075'], edge: '#d29d56', soil: '#c47a4a', rock: '#94533c', rim: ['#d98e5f', '#c97b52', '#e2a06d'], sun: ['#ffe6c4', 3], fill: ['#ffeadb', '#c39a72', 1.3], obstacle: ['cactus', 'rock'], tuft: '#b9a04e', dots: ['#fff0cf', '#c98a52'], drift: { color: '#fff0c8', fall: 0.1, size: 0.09 }, cloud: '#ffd9bd' },
  { id: 'snow', sky: ['#7fa8dc', '#eef6ff'], tiles: ['#f4f9ff', '#dfebf8'], edge: '#b9d2ea', soil: '#7f93b5', rock: '#5a6b90', rim: ['#ffffff', '#d6e6f7', '#c3d8ef'], sun: ['#fff4ea', 2.7], fill: ['#d5e6ff', '#9db3d6', 1.4], obstacle: ['pine', 'rock'], tuft: '#b5cfe8', dots: ['#ffffff', '#a9c8ea'], drift: { color: '#ffffff', fall: 1.5, size: 0.16 }, cloud: '#ffffff' },
  { id: 'night', sky: ['#0c1030', '#4b3a86'], tiles: ['#2f6b66', '#29605d'], edge: '#1d4a4e', soil: '#43366b', rock: '#2f2752', rim: ['#275c5c', '#33706a', '#1f4d50'], sun: ['#c9d4ff', 2.9], fill: ['#9aa2f2', '#3a3a72', 2.1], obstacle: ['mushroom', 'rock'], tuft: '#3f8f80', dots: ['#7dffe0', '#ff8df0', '#ffe37a'], glow: true, drift: { color: '#ffe98a', fall: -0.2, size: 0.22 }, cloud: '#5a4f9c' }
];

const random = (from, to) => from + Math.random() * (to - from);
const pick = (list) => list[Math.floor(Math.random() * list.length)];
const matte = (color, more) => new THREE.MeshStandardMaterial({ color, roughness: 0.85, ...more });

function mesh(geometry, material, x = 0, y = 0, z = 0) {
  const object = new THREE.Mesh(geometry, material);
  object.position.set(x, y, z);
  object.castShadow = object.receiveShadow = true;
  return object;
}

// Moves the corners of a shape a little, so that no two rocks look alike.
function rough(geometry, amount) {
  const position = geometry.attributes.position;
  const moved = new Map();
  for (let i = 0; i < position.count; i++) {
    const p = [position.getX(i), position.getY(i), position.getZ(i)];
    const key = p.map((n) => n.toFixed(3)).join();
    if (!moved.has(key)) moved.set(key, p.map((n) => n + random(-amount, amount)));
    position.setXYZ(i, ...moved.get(key));
  }
  geometry.computeVertexNormals();
  return geometry;
}

export function canvasTexture(width, height, draw) {
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  draw(canvas.getContext('2d'), width, height);
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  return texture;
}

export const glowTexture = () => canvasTexture(64, 64, (c) => {
  const gradient = c.createRadialGradient(32, 32, 0, 32, 32, 32);
  gradient.addColorStop(0, 'rgba(255,255,255,1)');
  gradient.addColorStop(0.35, 'rgba(255,255,255,.55)');
  gradient.addColorStop(1, 'rgba(255,255,255,0)');
  c.fillStyle = gradient;
  c.fillRect(0, 0, 64, 64);
});

const OBSTACLES = {
  tree(theme, size) {
    const group = new THREE.Group();
    const leaves = pick(['#4fae4c', '#3f9c52', '#76bd45']);
    group.add(mesh(new THREE.CylinderGeometry(0.2, 0.32, 1.5, 8), matte('#8a5a3a'), 0, 0.75, 0));
    for (const [y, r, x] of [[1.9, 1.05, 0], [2.7, 0.8, 0.18], [3.3, 0.5, -0.05]]) {
      group.add(mesh(rough(new THREE.IcosahedronGeometry(r, 1), 0.07), matte(leaves, { flatShading: true }), x, y, 0));
    }
    group.scale.setScalar(size);
    return [group, 0.45 * size];
  },
  pine(theme, size) {
    const group = new THREE.Group();
    group.add(mesh(new THREE.CylinderGeometry(0.18, 0.26, 0.9, 8), matte('#6d4a3a'), 0, 0.45, 0));
    [[1.35, 1.05], [2.1, 0.82], [2.75, 0.56]].forEach(([y, r]) => {
      group.add(mesh(new THREE.ConeGeometry(r, 1.15, 9), matte('#3b7f74', { flatShading: true }), 0, y, 0));
      group.add(mesh(new THREE.ConeGeometry(r * 0.66, 0.74, 9), matte('#f7fbff', { flatShading: true }), 0, y + 0.24, 0));
    });
    group.scale.setScalar(size);
    return [group, 0.5 * size];
  },
  cactus(theme, size) {
    const group = new THREE.Group();
    const green = matte('#4b9b5e');
    group.add(mesh(new THREE.CapsuleGeometry(0.36, 1.5, 6, 12), green, 0, 1, 0));
    for (const [side, y] of [[1, 1], [-1, 1.35]]) {
      const arm = mesh(new THREE.CapsuleGeometry(0.17, 0.4, 5, 10), green, side * 0.5, y, 0);
      arm.rotation.z = Math.PI / 2;
      group.add(arm, mesh(new THREE.CapsuleGeometry(0.18, 0.5, 5, 10), green, side * 0.78, y + 0.32, 0));
    }
    group.add(mesh(new THREE.IcosahedronGeometry(0.2, 1), matte('#ff6f91', { flatShading: true }), 0.05, 2.14, 0));
    group.scale.setScalar(size);
    return [group, 0.5 * size];
  },
  mushroom(theme, size) {
    const group = new THREE.Group();
    const color = pick(['#ff5fb7', '#5fd8ff', '#b07bff']);
    group.add(mesh(new THREE.CylinderGeometry(0.2, 0.32, 1.2, 10), matte('#efe6ff', { emissive: color, emissiveIntensity: 0.12 }), 0, 0.6, 0));
    const cap = mesh(new THREE.SphereGeometry(0.95, 20, 10, 0, Math.PI * 2, 0, Math.PI / 2), matte(color, { emissive: color, emissiveIntensity: 0.55, side: THREE.DoubleSide }), 0, 1.1, 0);
    cap.scale.y = 0.8;
    group.add(cap);
    for (let i = 0; i < 6; i++) {
      const a = i * 1.05, tilt = i % 2 ? 0.62 : 1.05;
      group.add(mesh(new THREE.SphereGeometry(0.11, 8, 6), matte('#ffffff', { emissive: '#ffffff', emissiveIntensity: 0.5 }), Math.sin(a) * Math.sin(tilt) * 0.95, 1.1 + Math.cos(tilt) * 0.76, Math.cos(a) * Math.sin(tilt) * 0.95));
    }
    group.scale.setScalar(size);
    return [group, 0.42 * size];
  },
  rock(theme, size) {
    const group = new THREE.Group();
    const color = { meadow: '#a3acb8', desert: '#c98f66', snow: '#93a7c4', night: '#59548c' }[theme.id];
    const stone = mesh(rough(new THREE.IcosahedronGeometry(0.85, 1), 0.12), matte(color, { flatShading: true }), 0, 0.35, 0);
    stone.scale.y = 0.75;
    group.add(stone, mesh(rough(new THREE.IcosahedronGeometry(0.4, 1), 0.06), matte(color, { flatShading: true }), 0.75, 0.15, 0.4));
    group.scale.setScalar(size);
    return [group, 0.85 * size];
  }
};

function ground(theme) {
  const texture = canvasTexture(1024, 1024, (c, size) => {
    const unit = size / (RADIUS * 2), tile = unit * 2;
    for (let x = 0; x * tile < size; x++) {
      for (let y = 0; y * tile < size; y++) {
        c.fillStyle = theme.tiles[(x + y) % 2];
        c.fillRect(x * tile, y * tile, tile + 1, tile + 1);
      }
    }
    for (let i = 0; i < 900; i++) {
      c.fillStyle = i % 2 ? 'rgba(255,255,255,.10)' : 'rgba(0,0,0,.05)';
      c.beginPath();
      c.ellipse(Math.random() * size, Math.random() * size, random(2, 9), random(2, 5), 0, 0, 7);
      c.fill();
    }
    c.strokeStyle = theme.edge;
    c.lineWidth = unit * 1.6;
    c.beginPath();
    c.arc(size / 2, size / 2, size / 2, 0, 7);
    c.stroke();
  });
  texture.anisotropy = 4;
  const top = mesh(new THREE.CylinderGeometry(RADIUS, RADIUS, 0.8, 72), [matte(theme.edge), new THREE.MeshStandardMaterial({ map: texture, roughness: 0.9 }), matte(theme.edge)], 0, -0.4, 0);
  const soil = mesh(rough(new THREE.CylinderGeometry(RADIUS * 0.985, RADIUS * 0.7, 2.6, 30, 2), 0.3), matte(theme.soil, { flatShading: true }), 0, -1.95, 0);
  const rock = mesh(rough(new THREE.CylinderGeometry(RADIUS * 0.72, RADIUS * 0.12, 6, 22, 3), 0.55), matte(theme.rock, { flatShading: true }), 0, -6, 0);
  soil.castShadow = rock.castShadow = false;
  return [top, soil, rock];
}

// Many copies of one shape, drawn in a single call.
function scatter(geometry, colors, count, arrange, more) {
  const copies = new THREE.InstancedMesh(geometry, matte('#ffffff', { flatShading: true, ...more }), count);
  const dummy = new THREE.Object3D();
  for (let i = 0; i < count; i++) {
    dummy.rotation.set(0, Math.random() * 7, 0);
    dummy.scale.setScalar(1);
    arrange(dummy, i);
    dummy.updateMatrix();
    copies.setMatrixAt(i, dummy.matrix);
    copies.setColorAt(i, new THREE.Color(pick(colors)));
  }
  copies.receiveShadow = true;
  return copies;
}

export function createWorld(theme, level, glow) {
  const group = new THREE.Group();
  const obstacles = [];
  group.add(...ground(theme));

  const rim = scatter(rough(new THREE.IcosahedronGeometry(0.72, 1), 0.08), theme.rim, 64, (dummy, i) => {
    const a = i / 64 * Math.PI * 2;
    dummy.position.set(Math.sin(a) * (RADIUS + 0.1), 0.12, Math.cos(a) * (RADIUS + 0.1));
    dummy.scale.setScalar(random(0.75, 1.15));
  });
  rim.castShadow = true;
  group.add(rim);

  const anywhere = (dummy) => {
    const a = Math.random() * 7, r = Math.sqrt(Math.random()) * (RADIUS - 1);
    dummy.position.set(Math.sin(a) * r, 0, Math.cos(a) * r);
  };
  const tuft = new THREE.ConeGeometry(0.07, 0.34, 4);
  tuft.translate(0, 0.15, 0);
  group.add(scatter(tuft, [theme.tuft], 230, (dummy, i) => {
    if (i % 3 === 0) { anywhere(dummy); scatter.last = dummy.position.clone(); }
    else dummy.position.copy(scatter.last).add(new THREE.Vector3(random(-0.18, 0.18), 0, random(-0.18, 0.18)));
    dummy.rotation.set(random(-0.3, 0.3), 0, random(-0.3, 0.3));
    dummy.scale.setScalar(random(0.7, 1.3));
  }));
  group.add(scatter(new THREE.IcosahedronGeometry(0.1, 1), theme.dots, 70, (dummy) => {
    anywhere(dummy);
    dummy.position.y = 0.12;
    dummy.scale.set(random(0.8, 1.4), random(0.6, 1), random(0.8, 1.4));
  }, theme.glow ? { emissive: '#ffffff', emissiveIntensity: 0.25 } : {}));

  // The middle stays free, because the snake starts there.
  const wanted = Math.min(4 + level, 9);
  for (let tries = 0; obstacles.length < wanted && tries < 300; tries++) {
    const a = Math.random() * Math.PI * 2, r = random(4.4, RADIUS - 2.6);
    const x = Math.sin(a) * r, z = Math.cos(a) * r;
    if (obstacles.some((o) => Math.hypot(o.x - x, o.z - z) < 4)) continue;
    const [object, radius] = OBSTACLES[pick(theme.obstacle)](theme, random(0.85, 1.15));
    object.position.set(x, 0, z);
    object.rotation.y = Math.random() * 7;
    group.add(object);
    obstacles.push({ x, z, r: radius, object });
  }

  const floating = [];
  const white = matte(theme.cloud, { emissive: theme.cloud, emissiveIntensity: 0.18 });
  for (let i = 0; i < 9; i++) {
    const cloud = new THREE.Group();
    for (let j = 0; j < 4; j++) {
      const puff = mesh(new THREE.SphereGeometry(random(0.9, 1.7), 14, 10), white, j * 1.3 - 2, random(-0.2, 0.4), random(-0.5, 0.5));
      puff.castShadow = puff.receiveShadow = false;
      cloud.add(puff);
    }
    cloud.scale.y = 0.65;
    const a = i / 9 * Math.PI * 2;
    cloud.position.set(Math.sin(a) * random(17, 24), random(-9, -4), Math.cos(a) * random(17, 24));
    floating.push({ object: cloud, y: cloud.position.y, turn: 0.012, phase: i });
    group.add(cloud);
  }
  for (const [x, y, z, size] of [[-19, -3, -11, 1], [18, -5, -13, 1.3], [21, -4, 5, 0.8], [-20, -6, 7, 1.1]]) {
    const islet = new THREE.Group();
    const cap = mesh(new THREE.CylinderGeometry(2, 1.9, 0.5, 14), matte(theme.tiles[0], { flatShading: true }));
    const base = mesh(rough(new THREE.ConeGeometry(1.9, 3, 12, 2), 0.2), matte(theme.soil, { flatShading: true }), 0, -1.7, 0);
    base.rotation.x = Math.PI;
    const [thing] = OBSTACLES[theme.obstacle[0]](theme, 0.8);
    thing.position.y = 0.25;
    islet.add(cap, base, thing);
    islet.traverse((part) => { part.castShadow = part.receiveShadow = false; });
    islet.scale.setScalar(size);
    islet.position.set(x, y, z);
    floating.push({ object: islet, y, turn: 0, phase: x });
    group.add(islet);
  }

  const count = 90;
  const places = new Float32Array(count * 3);
  for (let i = 0; i < count; i++) places.set([random(-14, 14), random(0, 9), random(-14, 14)], i * 3);
  const dust = new THREE.BufferGeometry();
  dust.setAttribute('position', new THREE.BufferAttribute(places, 3));
  group.add(new THREE.Points(dust, new THREE.PointsMaterial({ color: theme.drift.color, size: theme.drift.size, map: glow, transparent: true, opacity: 0.85, depthWrite: false })));

  return {
    group, obstacles,
    animate(time, dt) {
      for (const item of floating) {
        item.object.position.y = item.y + Math.sin(time * 0.6 + item.phase) * 0.35;
        if (item.turn) item.object.position.applyAxisAngle(new THREE.Vector3(0, 1, 0), item.turn * dt);
      }
      for (let i = 0; i < count; i++) {
        places[i * 3] += Math.sin(time + i) * dt * 0.25;
        let y = places[i * 3 + 1] - theme.drift.fall * dt;
        if (y < 0) y = 9;
        if (y > 9) y = 0;
        places[i * 3 + 1] = y;
      }
      dust.attributes.position.needsUpdate = true;
      for (const o of obstacles) {
        o.bump = Math.max(0, (o.bump || 0) - dt * 2.5);
        o.object.rotation.z = Math.sin(o.bump * 18) * o.bump * 0.16;
      }
    },
    dispose() {
      group.traverse((part) => {
        part.geometry?.dispose();
        part.dispose?.();
        for (const material of [part.material].flat()) {
          if (!material) continue;
          if (material.map && material.map !== glow) material.map.dispose();
          material.dispose();
        }
      });
    }
  };
}
