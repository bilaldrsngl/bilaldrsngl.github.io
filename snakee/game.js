/* SNAKEE rules, camera and effects. The page around it lives in ui.js. */
import * as THREE from '../vendor/three.js';
import { RADIUS, THEMES, createWorld, glowTexture } from './world.js';
import { Snake, SKINS, COLORS, createItem, createBug, discard } from './models.js?v=9';

const TURN = 6.2, KEY_TURN = 3.5, START_LENGTH = 3.2, GROW = 0.6, GROW_ENDLESS = 2, COMBO_TIME = 4.5, BUG_RISE = 0.9;
// Endless mode: how close the head gets to its own body, and from which percentage on being boxed in ends the run.
const BODY_GAP = 0.76, FULL = 30;
const EDGE = RADIUS - 1;
const TIMES = { magnet: 9, star: 10 };
const wrap = (a) => Math.atan2(Math.sin(a), Math.cos(a));
const random = (from, to) => from + Math.random() * (to - from);
const clamp = (n, low, high) => Math.max(low, Math.min(high, n));

export function createGame(canvas, { emit, calm = false }) {
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: 'high-performance' });
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFShadowMap;
  renderer.toneMapping = THREE.NeutralToneMapping;
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(40, 1, 0.5, 120);
  const sun = new THREE.DirectionalLight();
  sun.position.set(-9, 17, 7);
  sun.castShadow = true;
  sun.shadow.mapSize.set(2048, 2048);
  Object.assign(sun.shadow.camera, { left: -15, right: 15, top: 15, bottom: -15, near: 1, far: 45 });
  sun.shadow.normalBias = 0.04;
  sun.shadow.radius = 3;
  const fill = new THREE.HemisphereLight();
  scene.add(sun, fill);
  const glow = glowTexture();

  const snake = new Snake();
  scene.add(snake.group);

  // Little pieces that fly when something is eaten or hit.
  const PIECES = 240;
  const confetti = new THREE.InstancedMesh(new THREE.IcosahedronGeometry(0.13, 0), new THREE.MeshStandardMaterial({ roughness: 0.5 }), PIECES);
  confetti.frustumCulled = false;
  const pieces = Array.from({ length: PIECES }, () => ({ life: 0 }));
  const dummy = new THREE.Object3D(), tint = new THREE.Color();
  for (let i = 0; i < PIECES; i++) confetti.setColorAt(i, tint);
  scene.add(confetti);
  let nextPiece = 0;
  function burst(x, y, z, colors, count, power = 4) {
    for (let i = 0; i < count; i++) {
      const a = Math.random() * 7, speed = power * (0.35 + Math.random() * 0.65);
      pieces[nextPiece] = { x, y, z, vx: Math.sin(a) * speed, vy: speed * (0.5 + Math.random()), vz: Math.cos(a) * speed, life: 0.6 + Math.random() * 0.6 };
      confetti.setColorAt(nextPiece, tint.set(colors[i % colors.length]));
      nextPiece = (nextPiece + 1) % PIECES;
    }
    confetti.instanceColor.needsUpdate = true;
  }

  let world = null, theme = null;
  const state = { mode: 'idle' };
  let path, travelled, bulges, items, bugs, clock = 0, shake = 0, zoom = 1;
  const focus = new THREE.Vector3();
  // Touch: the snake turns towards x, z, also after the finger is lifted (`held` tells whether it is still down).
  // Keys: `turn` is 1 for left and -1 for right while a key is down; the snake turns for as long as it is held.
  const input = { x: 0, z: 0, held: false, turn: 0, brake: false, dash: false };
  function steer(x, z) {
    Object.assign(input, { x, z, held: true });
    state.stun = 0; // a new touch always counts, also right after a bounce
  }
  function turnKey(turn) {
    input.turn = turn;
    if (turn) input.x = input.z = 0;
  }

  function enterWorld(level) {
    if (world) { scene.remove(world.group); world.dispose(); }
    theme = THEMES[level % THEMES.length];
    world = createWorld(theme, state.endless ? 2 : level, glow);
    scene.add(world.group);
    canvas.style.background = `linear-gradient(${theme.sky})`;
    sun.color.set(theme.sun[0]);
    sun.intensity = theme.sun[1];
    fill.color.set(theme.fill[0]);
    fill.groundColor.set(theme.fill[1]);
    fill.intensity = theme.fill[2];
  }

  function placeSnake() {
    state.angle = Math.PI / 2;
    if (!input.held) input.x = input.z = 0;
    state.length = Math.min(state.length, 9);
    state.shown = state.length;
    path = Array.from({ length: 400 }, (_, i) => ({ x: -i * 0.1, z: 0 }));
    travelled = 0;
    trail = [];
    bulges = [];
    items.forEach((item) => discard(item.group));
    bugs.forEach((bug) => discard(bug.group));
    items = [];
    bugs = [];
    for (let i = 0; i < 3; i++) addItem('apple');
    state.nextBug = 1.2;
  }

  /* Endless mode: one island and no hearts. The body is solid, walls only turn the snake aside, and the run
     ends when it has grown so long that it boxes itself in and cannot move on. Beetles make it longer,
     squashing them makes it shorter. */

  // How hard it is: by island, or by every ten apples in the endless mode.
  const tier = () => state.endless ? Math.floor(state.total / 10) : state.level;
  const bugCount = () => state.endless ? Math.min(1 + Math.floor(tier() / 3), 3) : Math.min(1 + state.level, 5);

  function reset(mode, endless = false) {
    Object.assign(state, {
      mode, endless, level: endless ? Math.floor(Math.random() * THEMES.length) : 0, score: 0, hearts: 3, eaten: 0, total: 0, goal: 8, combo: 1, comboLeft: 0, energy: 1, dashing: false,
      safe: 0, stun: 0, magnet: 0, star: 0, shield: false, length: START_LENGTH, shown: START_LENGTH, changing: 0, squashed: 0, best: 1, slip: 0
    });
    items ??= [];
    bugs ??= [];
    enterWorld(state.level);
    placeSnake();
  }

  /* ---------- Things on the island ---------- */

  function bodyPoint(s) {
    for (let i = 0; i < path.length - 1; i++) {
      const size = Math.hypot(path[i].x - path[i + 1].x, path[i].z - path[i + 1].z);
      if (s <= size) {
        const f = size ? s / size : 0;
        return { x: path[i].x + (path[i + 1].x - path[i].x) * f, z: path[i].z + (path[i + 1].z - path[i].z) * f };
      }
      s -= size;
    }
    return path[path.length - 1];
  }
  function bodyPoints(from, step = 0.4) {
    const points = [];
    let next = from, start = 0;
    for (let i = 0; i < path.length - 1 && next < state.shown; i++) {
      const size = Math.hypot(path[i].x - path[i + 1].x, path[i].z - path[i + 1].z);
      while (next <= start + size && next < state.shown) {
        const f = size ? (next - start) / size : 0;
        points.push({ s: next, x: path[i].x + (path[i + 1].x - path[i].x) * f, z: path[i].z + (path[i + 1].z - path[i].z) * f });
        next += step;
      }
      start += size;
    }
    return points;
  }
  function freeSpot(room, fromHead) {
    const body = bodyPoints(0, 0.8);
    let x = 0, z = 0, ok = false;
    for (let i = 0; i < 80 && !ok; i++) {
      const a = Math.random() * 7, r = Math.sqrt(Math.random()) * (EDGE - 0.8);
      x = Math.sin(a) * r;
      z = Math.cos(a) * r;
      const clear = (list, gap) => list.every((o) => Math.hypot(o.x - x, o.z - z) > gap + (o.r || 0));
      if (Math.hypot(path[0].x - x, path[0].z - z) > fromHead && clear(world.obstacles, room) && clear(items, 1.6) && clear(body, 1)) ok = true;
    }
    return { x, z, ok };
  }
  function addItem(type) {
    const item = createItem(type);
    Object.assign(item, freeSpot(0.9, 2.5), { age: 0, life: type === 'apple' ? Infinity : type === 'gold' ? 8 : 12 });
    item.group.position.set(item.x, 0, item.z);
    item.group.scale.setScalar(0.01);
    scene.add(item.group);
    items.push(item);
  }
  function addBug() {
    const spot = freeSpot(1.2, 4.5);
    if (!spot.ok) return;
    const bug = createBug();
    Object.assign(bug, spot, { angle: Math.random() * 7, age: 0, life: random(8, 18), step: 0 });
    decide(bug);
    bug.group.position.y = -5;
    scene.add(bug.group);
    bugs.push(bug);
  }
  function remove(list, thing) {
    list.splice(list.indexOf(thing), 1);
    discard(thing.group);
  }

  /* ---------- Rules ---------- */

  const place = new THREE.Vector3();
  function say(text, x, z, kind) {
    place.set(x, 1.3, z).project(camera);
    emit('pop', { text, kind, x: (place.x + 1) / 2, y: (1 - place.y) / 2 });
  }
  function points(amount, x, z, kind) {
    const won = amount * state.combo * (state.star > 0 ? 2 : 1);
    state.score += won;
    say(`+${won}`, x, z, kind);
  }

  function eat(item) {
    const { type, x, z } = item;
    remove(items, item);
    bulges.push(0.3);
    burst(x, 0.5, z, [COLORS[type], '#ffffff', type === 'apple' ? '#7ed957' : COLORS[type]], type === 'apple' ? 14 : 26);
    if (type === 'apple' || type === 'gold') {
      state.combo = state.comboLeft > 0 ? Math.min(state.combo + 1, 8) : 1;
      state.best = Math.max(state.best, state.combo);
      state.comboLeft = COMBO_TIME;
      state.length = state.endless ? state.length + GROW_ENDLESS : Math.min(state.length + GROW, 44);
      state.energy = Math.min(1, state.energy + 0.25);
      state.total++;
      points(type === 'gold' ? 50 : 10, x, z, type);
      emit('eat', { combo: state.combo, gold: type === 'gold' });
      if (type === 'apple') {
        state.eaten++;
        if (!state.endless && state.eaten >= state.goal) { finishLevel(); return; }
        addItem('apple');
        if (state.total % 6 === 3) addItem('gold');
        if (state.total % 5 === 0) {
          const choices = ['magnet', 'star', ...(state.shield ? [] : ['shield']), ...(state.hearts < 3 && !state.endless ? ['heart', 'heart'] : [])];
          addItem(choices[Math.floor(Math.random() * choices.length)]);
        }
      }
      return;
    }
    if (type === 'heart') state.hearts = Math.min(3, state.hearts + 1);
    else if (type === 'shield') state.shield = true;
    else state[type] = TIMES[type];
    emit('power', { type });
    say(emit('name', { type }), x, z, type);
  }

  function finishLevel() {
    state.changing = 1.5;
    state.score += 100 * (state.level + 1);
    burst(path[0].x, 0.8, path[0].z, ['#ffd257', '#ff5b8a', '#5fd6ff', '#7ed957', '#ffffff'], 90, 7);
    emit('clear', { level: state.level, bonus: 100 * (state.level + 1) });
  }

  // Returns true when the hit cost a heart.
  function hurt(kind) {
    if (state.safe > 0 || state.changing > 0) return false;
    shake = 1;
    state.safe = 2;
    state.combo = 1;
    state.comboLeft = 0;
    const { x, z } = path[0];
    if (state.shield) {
      state.shield = false;
      burst(x, 0.6, z, ['#8fe8ff', '#ffffff'], 24, 5);
      emit('shieldLost', {});
      return false;
    }
    if (state.endless) {
      state.length += 2.5;
      burst(x, 0.6, z, ['#ffffff', '#ffd257'], 18, 5);
      say(emit('name', { type: 'longer' }), x, z, 'bug');
      emit('hurt', { kind });
      return false;
    }
    state.hearts--;
    burst(x, 0.6, z, ['#ffffff', '#ffd257', '#ff5b5b'], 22, 5);
    emit('hurt', { kind });
    if (state.hearts > 0) return true;
    finish('hearts');
    return true;
  }
  function finish(reason) {
    state.mode = 'over';
    state.ended = 0;
    shake = 1;
    emit('over', { ...state, reason, filled: filled() });
  }
  // Share of the island that the snake covers, in percent.
  const filled = () => Math.min(100, Math.round(state.shown / (Math.PI * EDGE * EDGE) * 100));

  // Endless mode: turns the head along whatever it touches.
  function glide(nx, nz, dt) {
    const dx = Math.sin(state.angle), dz = Math.cos(state.angle);
    if (dx * nx + dz * nz >= 0) return;
    const side = dx * nz - dz * nx >= 0 ? 1 : -1;
    const along = Math.atan2(nz * side, -nx * side);
    state.angle += clamp(wrap(along - state.angle), -9 * dt, 9 * dt);
  }

  function bounce(nx, nz, kind) {
    const dx = Math.sin(state.angle), dz = Math.cos(state.angle);
    const into = dx * nx + dz * nz;
    if (into > -0.35) return; // only brushing past: slide along
    state.angle = Math.atan2(dx - 2 * into * nx, dz - 2 * into * nz);
    state.stun = 0.3;
    if (!input.held) input.x = input.z = 0;
    hurt(kind);
  }

  /* ---------- Steering ---------- */

  // Plays by itself behind the menu: looks a little ahead in eleven directions and takes the best.
  function pilot() {
    const { x, z } = path[0];
    const body = bodyPoints(1.8, 0.5);
    const target = [...items].sort((a, b) => Math.hypot(a.x - x, a.z - z) - Math.hypot(b.x - x, b.z - z))[0];
    const wish = target ? Math.atan2(target.x - x, target.z - z) : state.angle;
    let best = -Infinity, choice = state.angle;
    for (let i = -5; i <= 5; i++) {
      const a = state.angle + i * 0.42;
      let value = Math.cos(a - wish) * 2 - Math.abs(i) * 0.03;
      for (const d of [0.8, 1.5, 2.3]) {
        const px = x + Math.sin(a) * d, pz = z + Math.cos(a) * d, cost = 5 / d;
        if (Math.hypot(px, pz) > EDGE - 0.3) value -= cost;
        if (world.obstacles.some((o) => Math.hypot(o.x - px, o.z - pz) < o.r + 0.75)) value -= cost;
        if (bugs.some((b) => Math.hypot(b.x - px, b.z - pz) < 1.3)) value -= cost;
        if (body.some((b) => Math.hypot(b.x - px, b.z - pz) < 0.85)) value -= cost;
      }
      if (value > best) { best = value; choice = a; }
    }
    return choice;
  }

  const speed = () => (4.3 + Math.min(tier() * (state.endless ? 0.1 : 0.35), state.endless ? 1 : 2.4)) * (state.dashing ? 1.75 : input.brake && state.mode === 'play' ? 0.6 : 1);

  function moveSnake(dt) {
    const steering = Math.hypot(input.x, input.z) > 0.2;
    const auto = state.mode === 'idle' || state.auto;
    state.dashing = !auto && input.dash && state.energy > 0 && !state.tired;
    state.energy = clamp(state.energy + (state.dashing ? -0.42 : 0.09) * dt, 0, 1);
    // After running dry the bar has to fill a little before the next dash.
    if (state.energy === 0) state.tired = true;
    if (state.energy > 0.2 || !input.dash) state.tired = false;
    if (!auto && input.turn) {
      state.angle += input.turn * KEY_TURN * (speed() / 4.3) ** 0.6 * dt;
      state.stun = 0;
    } else if (state.stun > 0) state.stun -= dt;
    else if (auto || steering) {
      const wish = auto ? pilot() : Math.atan2(input.x, input.z);
      const turn = TURN * (state.dashing ? 1.15 : 1) * dt;
      state.angle += clamp(wrap(wish - state.angle), -turn, turn);
    }
    const step = speed() * dt;
    const head = { x: path[0].x + Math.sin(state.angle) * step, z: path[0].z + Math.cos(state.angle) * step };

    const far = Math.hypot(head.x, head.z);
    if (far > EDGE) {
      const nx = -head.x / far, nz = -head.z / far;
      head.x = -nx * EDGE;
      head.z = -nz * EDGE;
      if (state.endless) glide(nx, nz, dt);
      else bounce(nx, nz, 'wall');
    }
    for (const o of world.obstacles) {
      const dx = head.x - o.x, dz = head.z - o.z, d = Math.hypot(dx, dz) || 1, gap = o.r + 0.5;
      if (d >= gap) continue;
      head.x = o.x + dx / d * gap;
      head.z = o.z + dz / d * gap;
      if (state.endless) { glide(dx / d, dz / d, dt); continue; }
      o.bump = 1;
      bounce(dx / d, dz / d, 'rock');
    }
    const moved = state.endless ? keepClear(head, step, dt) : step;
    if (state.endless) {
      if (moved < step * 0.3) state.angle += clamp(wrap(wayOut() - state.angle), -9 * dt, 9 * dt);
      if (trapped(dt) && !auto) {
        if (filled() >= FULL) { finish('full'); return; }
        // Early on there is still plenty of island: let it slip over its own body once.
        state.slip = 1;
        trail = [];
      }
      if (moved < 0.002) return;
    }
    travelled += moved;
    path.unshift(head);
    let total = 0;
    for (let i = 1; i < path.length; i++) {
      total += Math.hypot(path[i].x - path[i - 1].x, path[i].z - path[i - 1].z);
      if (total > state.length + 4) { path.length = i + 1; break; }
    }
    state.shown += clamp(state.length - state.shown, -dt * 20, dt * (state.endless ? 3 : 1.6));
    bulges = bulges.map((s) => s + dt * 9).filter((s) => s < state.shown);
  }

  // Keeps the head out of its own body and says how far it really came.
  function keepClear(head, step, dt) {
    const near = bodyPoints(2.3, 0.2).filter((p) => Math.hypot(p.x - head.x, p.z - head.z) < BODY_GAP + 0.3);
    const before = path[0];
    const gap = (at) => near.reduce((least, p) => Math.min(least, Math.hypot(p.x - at.x, p.z - at.z)), Infinity);
    if (state.slip > 0) {
      state.slip -= dt;
      state.safe = Math.max(state.safe, 0.2);
      if (state.slip <= 0 && gap(head) < BODY_GAP) state.slip = 0.1;
      return Math.hypot(head.x - before.x, head.z - before.z);
    }
    for (let pass = 0; pass < 3; pass++) {
      const p = near.reduce((a, b) => (a && Math.hypot(a.x - head.x, a.z - head.z) < Math.hypot(b.x - head.x, b.z - head.z) ? a : b), null);
      if (!p) break;
      const dx = head.x - p.x, dz = head.z - p.z, d = Math.hypot(dx, dz) || 1;
      if (d >= BODY_GAP) break;
      head.x = p.x + dx / d * BODY_GAP;
      head.z = p.z + dz / d * BODY_GAP;
      if (pass === 0) glide(dx / d, dz / d, dt);
    }
    // Squeezed between two sides: stay where it was.
    const squeezed = gap(head) < Math.min(BODY_GAP - 0.03, gap(before)) || Math.hypot(head.x, head.z) > EDGE + 0.05
      || world.obstacles.some((o) => Math.hypot(o.x - head.x, o.z - head.z) < o.r + 0.45);
    if (squeezed) Object.assign(head, { x: before.x, z: before.z });
    const moved = Math.hypot(head.x - before.x, head.z - before.z);
    if (moved > step) {
      head.x = before.x + (head.x - before.x) * step / moved;
      head.z = before.z + (head.z - before.z) * step / moved;
      return step;
    }
    return moved;
  }

  // True when the head has hardly left its place for two seconds.
  let trail = [], trailTime = 0;
  function trapped(dt) {
    trailTime += dt;
    if (trailTime < 0.1) return false;
    trailTime = 0;
    trail.push({ ...path[0] });
    if (trail.length > 20) trail.shift();
    const span = (axis) => Math.max(...trail.map((p) => p[axis])) - Math.min(...trail.map((p) => p[axis]));
    return trail.length === 20 && span('x') < 0.9 && span('z') < 0.9;
  }

  // The nearest direction in which the head still fits.
  function wayOut() {
    const { x, z } = path[0];
    const near = bodyPoints(2.3, 0.2).filter((p) => Math.hypot(p.x - x, p.z - z) < 1.6);
    const gap = (px, pz) => near.reduce((least, p) => Math.min(least, Math.hypot(p.x - px, p.z - pz)), Infinity);
    const now = gap(x, z);
    for (let i = 0; i <= 24; i++) {
      const a = state.angle + (i % 2 ? 1 : -1) * Math.ceil(i / 2) * Math.PI / 12;
      const px = x + Math.sin(a) * 0.3, pz = z + Math.cos(a) * 0.3;
      if (gap(px, pz) >= Math.min(BODY_GAP, now + 0.05) && Math.hypot(px, pz) <= EDGE
        && world.obstacles.every((o) => Math.hypot(o.x - px, o.z - pz) >= o.r + 0.5)) return a;
    }
    return state.angle;
  }

  function biteCheck() {
    if (state.safe > 0) return;
    const { x, z } = path[0];
    const hit = bodyPoints(2.4, 0.3).find((p) => Math.hypot(p.x - x, p.z - z) < 0.55);
    if (!hit || hit.s > state.shown - 0.5) return;
    if (!hurt('tail')) return;
    // The bitten part of the tail is lost.
    const skin = SKINS.find((s) => s.id === state.skin);
    bodyPoints(hit.s, 0.5).forEach((p) => burst(p.x, 0.4, p.z, [skin.base, skin.belly], 4, 3));
    state.length = state.shown = Math.max(START_LENGTH, hit.s);
  }

  // A beetle picks something new to do every moment: stroll, dart off, or stop and look around.
  function decide(bug) {
    const dice = Math.random();
    bug.pace = dice < 0.2 ? 0 : dice < 0.75 ? random(0.8, 1.6) : random(2.2, 3.2);
    bug.wait = bug.pace > 2 ? random(0.3, 0.8) : random(0.4, 1.7);
    bug.wish = bug.angle + random(-2.6, 2.6);
  }

  function updateBugs(dt) {
    const { x, z } = path[0];
    const body = bugs.length ? bodyPoints(1.2, 0.6) : [];
    const blocked = (bx, bz) => Math.hypot(bx, bz) > EDGE - 0.4 || world.obstacles.some((o) => Math.hypot(o.x - bx, o.z - bz) < o.r + 0.7) || body.some((p) => Math.hypot(p.x - bx, p.z - bz) < 0.85);
    for (const bug of [...bugs]) {
      bug.age += dt;
      const awake = bug.age > BUG_RISE && bug.age < bug.life;
      if (awake) {
        bug.wait -= dt;
        if (bug.wait <= 0) decide(bug);
        bug.angle += clamp(wrap(bug.wish - bug.angle), -7 * dt, 7 * dt);
        const nx = bug.x + Math.sin(bug.angle) * bug.pace * dt, nz = bug.z + Math.cos(bug.angle) * bug.pace * dt;
        // Something it is already touching must not hold it: it may always walk away.
        if (!blocked(nx, nz) || blocked(bug.x, bug.z)) {
          const far = Math.max(1, Math.hypot(nx, nz) / (EDGE - 0.3));
          bug.x = nx / far;
          bug.z = nz / far;
        } else if (Math.abs(wrap(bug.wish - bug.angle)) < 0.2) bug.wish = bug.angle + random(1.6, 4.6);
      }
      // It digs itself out of the ground, and back in when its time is up.
      const up = clamp(Math.min(bug.age / BUG_RISE, (bug.life + 0.6 - bug.age) / 0.6), 0, 1);
      if (up < 1 && Math.random() < dt * 25) burst(bug.x, 0.1, bug.z, theme.tiles.concat(theme.soil), 1, 2);
      if (up <= 0 && bug.age > bug.life) { remove(bugs, bug); continue; }
      const walk = awake ? bug.pace : 0;
      bug.step += walk * dt;
      bug.group.position.set(bug.x, (up - 1) * 0.9 + Math.abs(Math.sin(bug.step * 9)) * 0.06, bug.z);
      bug.group.rotation.y = bug.angle + (up < 1 ? Math.sin(bug.age * 30) * 0.15 : 0);
      bug.legs.forEach((leg, i) => { leg.rotation.y = Math.sin(bug.step * 13 + i * 2.1) * 0.45; });
      if (up < 1 || state.changing > 0 || state.mode !== 'play' || Math.hypot(bug.x - x, bug.z - z) > 0.98) continue;
      if (state.dashing) {
        burst(bug.x, 0.4, bug.z, [COLORS.bug, '#20202c', '#ffffff'], 30, 6);
        points(30, bug.x, bug.z, 'bug');
        state.squashed++;
        if (state.endless) state.length = Math.max(START_LENGTH, state.length - 4);
        state.energy = Math.min(1, state.energy + 0.3);
        shake = Math.max(shake, 0.4);
        remove(bugs, bug);
        emit('squash', {});
      } else if (state.safe <= 0) {
        hurt('bug');
        bug.wish = bug.angle = Math.atan2(bug.x - x, bug.z - z);
        bug.pace = 3;
        bug.wait = 0.6;
      }
    }
    // A new one comes up somewhere else a random moment later.
    if (bugs.length < bugCount() && (state.nextBug -= dt) <= 0) {
      state.nextBug = random(0.8, 3.5);
      addBug();
    }
  }

  function updateItems(dt) {
    const { x, z } = path[0];
    let near = false;
    for (const item of [...items]) {
      item.age += dt;
      if (item.age > item.life) { remove(items, item); continue; }
      const d = Math.hypot(item.x - x, item.z - z);
      if (state.magnet > 0 && d < 5 && d > 0.1) {
        item.x += (x - item.x) / d * 7 * dt;
        item.z += (z - item.z) / d * 7 * dt;
      }
      const left = item.life - item.age;
      const size = Math.min(1, item.age * 4) * (left < 3 && Math.sin(left * 14) > 0.3 ? 0.75 : 1);
      item.group.position.set(item.x, 0, item.z);
      item.group.scale.setScalar(size * 1.15);
      item.model.position.y = 0.55 + Math.sin(clock * 3 + item.z) * 0.09;
      item.model.rotation.y = clock * 1.6 + item.x;
      item.ring.scale.setScalar(1 + (clock * 0.9 + item.x) % 1 * 0.5);
      item.ring.material.opacity = 0.6 * (1 - (clock * 0.9 + item.x) % 1);
      if (d < 1.9) near = true;
      if (d < 0.95 && state.changing <= 0) { eat(item); if (state.changing > 0) break; }
    }
    return near;
  }

  function update(dt) {
    clock += dt;
    world.animate(clock, dt);
    let near = false;
    if (state.mode === 'play' || state.mode === 'idle') {
      if (state.changing > 0) {
        const before = state.changing;
        state.changing -= dt;
        if (before > 0.75 && state.changing <= 0.75) {
          state.level++;
          state.eaten = 0;
          state.goal = Math.min(8 + state.level * 2, 16);
          state.safe = 1.5;
          state.magnet = 0;
          enterWorld(state.level);
          placeSnake();
          if (state.mode === 'play') emit('level', { level: state.level, theme: theme.id });
        }
      }
      for (const timer of ['safe', 'magnet', 'star']) state[timer] = Math.max(0, state[timer] - dt);
      if (state.comboLeft > 0) {
        state.comboLeft -= dt;
        if (state.comboLeft <= 0) state.combo = 1;
      }
      moveSnake(dt);
      near = updateItems(dt);
      updateBugs(dt);
      if (state.mode === 'play' && state.changing <= 0 && !state.endless) biteCheck();
      if (state.mode === 'idle') { state.hearts = 3; state.safe = 1; }
      if (state.dashing) burst(...(({ x, z }) => [x, 0.2, z])(bodyPoint(1)), ['#ffffff'], 1, 1.4);
    } else if (state.mode === 'over') {
      // The snake falls apart from the tail.
      state.ended += dt;
      if (state.shown > 0.8) {
        const end = bodyPoint(state.shown);
        const skin = SKINS.find((s) => s.id === state.skin);
        burst(end.x, 0.4, end.z, [skin.base, skin.belly], 2, 3);
        state.shown = Math.max(0.8, state.shown - dt * Math.max(8, state.length));
      }
    }
    snake.shape({ path, length: state.shown, travelled, angle: state.angle, bulges, time: clock, near, shield: state.shield }, dt);
    snake.group.visible = state.mode !== 'play' || state.safe <= 0 || state.changing > 0 || Math.sin(state.safe * 26) > -0.4;

    for (let i = 0; i < PIECES; i++) {
      const p = pieces[i];
      if (p.life > 0) {
        p.life -= dt;
        p.vy -= 13 * dt;
        p.x += p.vx * dt; p.y += p.vy * dt; p.z += p.vz * dt;
        if (p.y < 0.08 && Math.hypot(p.x, p.z) < RADIUS) { p.y = 0.08; p.vy *= -0.4; p.vx *= 0.7; p.vz *= 0.7; }
        dummy.position.set(p.x, p.y, p.z);
        dummy.rotation.set(p.life * 9, p.life * 7, 0);
        dummy.scale.setScalar(clamp(p.life * 2.2, 0, 1));
      } else dummy.scale.setScalar(0);
      dummy.updateMatrix();
      confetti.setMatrixAt(i, dummy.matrix);
    }
    confetti.instanceMatrix.needsUpdate = true;
    aim(dt);
  }

  function aim(dt) {
    const { x, z } = path[0];
    const wide = clamp(camera.aspect, 0.5, 1.7);
    const playing = state.mode === 'play' || state.mode === 'pause';
    // A narrow screen follows the snake closely, a wide one shows nearly the whole island.
    const hold = playing ? (wide < 1 ? 0.92 : 0.6) : 0.12;
    const ease = Math.min(1, dt * 3.2);
    focus.x += (x * hold - focus.x) * ease;
    focus.z += (z * hold - focus.z) * ease;
    zoom += ((playing ? (state.dashing ? 1.07 : 1) : 1.32) - zoom) * Math.min(1, dt * 2.2);
    const distance = (wide < 1 ? 17 + (1 - wide) * 11 : 21) * zoom;
    shake = Math.max(0, shake - dt * 2.6);
    const jolt = calm ? 0 : shake * shake * 0.35;
    const turn = playing || calm ? 0 : Math.sin(clock * 0.16) * 0.4;
    const y = distance * 0.79, back = distance * 0.62;
    camera.position.set(focus.x + Math.sin(turn) * back + (Math.random() - 0.5) * jolt, y + (Math.random() - 0.5) * jolt, focus.z + Math.cos(turn) * back);
    camera.lookAt(focus.x, 0, focus.z + (playing ? 0.3 : 0));
  }

  /* ---------- Drawing ---------- */

  let quality = Math.min(devicePixelRatio || 1, 2), width = 0, height = 0;
  function draw() {
    if (canvas.clientWidth !== width || canvas.clientHeight !== height) {
      width = canvas.clientWidth;
      height = canvas.clientHeight;
      if (!width || !height) return;
      renderer.setPixelRatio(quality);
      renderer.setSize(width, height, false);
      camera.aspect = width / height;
      camera.updateProjectionMatrix();
    }
    renderer.render(scene, camera);
  }

  // Where to draw the arrow towards the nearest apple while none is in view.
  function guide() {
    if (state.mode !== 'play' || state.changing > 0) return null;
    const { x, z } = path[0];
    let nearest = null, best = Infinity;
    for (const item of items) {
      if (item.type !== 'apple') continue;
      place.set(item.x, 0.5, item.z).project(camera);
      if (Math.abs(place.x) < 0.96 && Math.abs(place.y) < 0.96) return null;
      const d = Math.hypot(item.x - x, item.z - z);
      if (d < best) { best = d; nearest = { x: place.x, y: place.y }; }
    }
    if (!nearest) return null;
    const size = Math.max(Math.abs(nearest.x) / 0.86, Math.abs(nearest.y) / 0.7);
    return { x: (nearest.x / size + 1) / 2, y: (1 - nearest.y / size) / 2, angle: Math.atan2(-nearest.y * height, nearest.x * width) };
  }

  let frame = 0, last = 0, slow = 0;
  function loop(now) {
    frame = requestAnimationFrame(loop);
    const real = (now - last) / 1000;
    last = now;
    // Slow devices draw fewer pixels instead of dropping frames.
    // Very long gaps mean the browser is holding the page back, not that drawing is slow.
    if (real < 0.25) slow = clamp(slow + (real > 0.026 ? 1 : -0.5), 0, 60);
    if (slow === 60 && quality > 0.75) { quality = Math.max(0.75, quality - 0.35); slow = 0; width = 0; }
    let dt = clamp(real, 0, 0.1);
    if (state.mode !== 'pause') for (; dt > 0; dt -= 1 / 60) update(Math.min(dt, 1 / 60));
    draw();
    state.guide = guide();
    state.filled = filled();
    emit('frame', state);
  }

  return {
    state, input, bugs: () => bugs, head: () => path[0], steer, turnKey, update, draw,
    dress(id) { state.skin = id; snake.dress(SKINS.find((s) => s.id === id)); },
    demo() { reset('idle'); },
    play(endless = false) { reset('play', endless); emit('level', { level: state.level, theme: theme.id }); },
    pause() { if (state.mode === 'play') { state.mode = 'pause'; emit('pause', {}); } },
    resume() { if (state.mode === 'pause') state.mode = 'play'; },
    run() { if (!frame) { last = performance.now(); frame = requestAnimationFrame(loop); } },
    stop() { cancelAnimationFrame(frame); frame = 0; }
  };
}
