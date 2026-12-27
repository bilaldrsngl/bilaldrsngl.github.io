/* SNAKEE rules, camera and effects. The page around it lives in ui.js. */
import * as THREE from '../vendor/three.js';
import { RADIUS, THEMES, createWorld, glowTexture } from './world.js';
import { Snake, SKINS, COLORS, createItem, createBug, discard } from './models.js?v=7';

const TURN = 6.2, START_LENGTH = 3.2, GROW = 0.6, COMBO_TIME = 4.5;
const EDGE = RADIUS - 1;
const TIMES = { magnet: 9, star: 10 };
const wrap = (a) => Math.atan2(Math.sin(a), Math.cos(a));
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
  // Touch steers gradually towards x, z, also after the finger is lifted; `held` tells whether it is still down.
  const input = { x: 0, z: 0, held: false, dash: false };
  function steer(x, z) {
    Object.assign(input, { x, z, held: true });
    state.stun = 0; // a new touch always counts, also right after a bounce
    turns = [];
    state.steps = false;
  }

  // Keys work as in the classic game: every press is one sharp turn to that side.
  // Turning back on itself needs a little distance after the last turn, so the body has room.
  const ROOM = 0.8;
  let turns = [], sinceTurn = ROOM, before = Math.PI / 2;
  function turnTo(x, z) {
    if (state.mode !== 'play') return;
    input.x = input.z = 0;
    state.stun = 0;
    state.steps = true;
    const last = turns.length ? turns[turns.length - 1] : { x: Math.sin(state.angle), z: Math.cos(state.angle) };
    const along = last.x * x + last.z * z;
    if (along > 0.99 || turns.length > 2) return;
    // Straight back goes round in two turns, on the side with more room.
    if (along < -0.8) turns.push(roomier(z, x) >= roomier(-z, -x) ? { x: z, z: x } : { x: -z, z: -x });
    turns.push({ x, z });
  }
  function roomier(dx, dz) {
    const x = path[0].x + dx * 1.4, z = path[0].z + dz * 1.4;
    const gaps = [EDGE - Math.hypot(x, z), ...world.obstacles.map((o) => Math.hypot(o.x - x, o.z - z) - o.r), ...bodyPoints(2.4).map((p) => Math.hypot(p.x - x, p.z - z))];
    return Math.min(...gaps);
  }

  function enterWorld(level) {
    if (world) { scene.remove(world.group); world.dispose(); }
    theme = THEMES[level % THEMES.length];
    world = createWorld(theme, level, glow);
    scene.add(world.group);
    canvas.style.background = `linear-gradient(${theme.sky})`;
    sun.color.set(theme.sun[0]);
    sun.intensity = theme.sun[1];
    fill.color.set(theme.fill[0]);
    fill.groundColor.set(theme.fill[1]);
    fill.intensity = theme.fill[2];
  }

  function placeSnake() {
    state.angle = state.look = before = Math.PI / 2;
    turns = [];
    sinceTurn = ROOM;
    if (!input.held) input.x = input.z = 0;
    state.length = Math.min(state.length, 9);
    state.shown = state.length;
    path = Array.from({ length: 400 }, (_, i) => ({ x: -i * 0.1, z: 0 }));
    travelled = 0;
    bulges = [];
    items.forEach((item) => discard(item.group));
    bugs.forEach((bug) => discard(bug.group));
    items = [];
    bugs = [];
    for (let i = 0; i < 3; i++) addItem('apple');
    const count = Math.min(state.level, 5);
    for (let i = 0; i < count; i++) addBug();
  }

  function reset(mode) {
    Object.assign(state, {
      mode, level: 0, score: 0, hearts: 3, eaten: 0, total: 0, goal: 8, combo: 1, comboLeft: 0, energy: 1, dashing: false,
      safe: 0, stun: 0, steps: false, magnet: 0, star: 0, shield: false, length: START_LENGTH, shown: START_LENGTH, changing: 0, squashed: 0, best: 1
    });
    items ??= [];
    bugs ??= [];
    enterWorld(0);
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
    let x = 0, z = 0;
    for (let i = 0; i < 80; i++) {
      const a = Math.random() * 7, r = Math.sqrt(Math.random()) * (EDGE - 0.8);
      x = Math.sin(a) * r;
      z = Math.cos(a) * r;
      const clear = (list, gap) => list.every((o) => Math.hypot(o.x - x, o.z - z) > gap + (o.r || 0));
      if (Math.hypot(path[0].x - x, path[0].z - z) > fromHead && clear(world.obstacles, room) && clear(items, 1.6) && clear(body, 1)) break;
    }
    return { x, z };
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
    const bug = createBug();
    Object.assign(bug, freeSpot(1.2, 5), { angle: Math.random() * 7, turn: 0, age: 0 });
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
      state.length = Math.min(state.length + GROW, 44);
      state.energy = Math.min(1, state.energy + 0.25);
      state.total++;
      points(type === 'gold' ? 50 : 10, x, z, type);
      emit('eat', { combo: state.combo, gold: type === 'gold' });
      if (type === 'apple') {
        state.eaten++;
        if (state.eaten >= state.goal) { finishLevel(); return; }
        addItem('apple');
        if (state.total % 6 === 3) addItem('gold');
        if (state.total % 5 === 0) {
          const choices = ['magnet', 'star', ...(state.shield ? [] : ['shield']), ...(state.hearts < 3 ? ['heart', 'heart'] : [])];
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
    state.hearts--;
    burst(x, 0.6, z, ['#ffffff', '#ffd257', '#ff5b5b'], 22, 5);
    emit('hurt', { kind });
    if (state.hearts > 0) return true;
    state.mode = 'over';
    state.ended = 0;
    emit('over', { ...state });
    return true;
  }

  function bounce(nx, nz, kind) {
    const dx = Math.sin(state.angle), dz = Math.cos(state.angle);
    const into = dx * nx + dz * nz;
    if (into > -0.35) return; // only brushing past: slide along
    if (state.steps) {
      // Keep to the four directions: the one that leads away best, but not straight back.
      const [x, z] = [[1, 0], [-1, 0], [0, 1], [0, -1]].filter(([a, b]) => a * dx + b * dz > -0.8)
        .sort((a, b) => b[0] * nx + b[1] * nz - a[0] * nx - a[1] * nz)[0];
      state.angle = Math.atan2(x, z);
      turns = [];
      before = Math.atan2(dx, dz);
      sinceTurn = 0;
      hurt(kind);
      return;
    }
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

  const speed = () => (4.3 + Math.min(state.level * 0.35, 2.4)) * (state.dashing ? 1.75 : 1);

  function moveSnake(dt) {
    const steering = Math.hypot(input.x, input.z) > 0.2;
    const auto = state.mode === 'idle' || state.auto;
    state.dashing = !auto && input.dash && state.energy > 0 && !state.tired;
    state.energy = clamp(state.energy + (state.dashing ? -0.42 : 0.09) * dt, 0, 1);
    // After running dry the bar has to fill a little before the next dash.
    if (state.energy === 0) state.tired = true;
    if (state.energy > 0.2 || !input.dash) state.tired = false;
    if (turns.length) {
      const next = Math.atan2(turns[0].x, turns[0].z);
      if (sinceTurn >= (Math.cos(next - before) < -0.5 ? ROOM : 0.25)) {
        turns.shift();
        before = state.angle;
        state.angle = next;
        sinceTurn = 0;
      }
    }
    if (state.stun > 0) state.stun -= dt;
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
      bounce(nx, nz, 'wall');
    }
    for (const o of world.obstacles) {
      const dx = head.x - o.x, dz = head.z - o.z, d = Math.hypot(dx, dz) || 1, gap = o.r + 0.5;
      if (d >= gap) continue;
      head.x = o.x + dx / d * gap;
      head.z = o.z + dz / d * gap;
      o.bump = 1;
      bounce(dx / d, dz / d, 'rock');
    }
    travelled += step;
    sinceTurn += step;
    state.look += wrap(state.angle - state.look) * Math.min(1, dt * 22);
    path.unshift(head);
    let total = 0;
    for (let i = 1; i < path.length; i++) {
      total += Math.hypot(path[i].x - path[i - 1].x, path[i].z - path[i - 1].z);
      if (total > 48) { path.length = i + 1; break; }
    }
    state.shown += clamp(state.length - state.shown, -dt * 20, dt * 1.6);
    bulges = bulges.map((s) => s + dt * 9).filter((s) => s < state.shown);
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

  function updateBugs(dt) {
    const { x, z } = path[0];
    for (const bug of [...bugs]) {
      bug.age += dt;
      bug.turn += (Math.random() - 0.5) * 9 * dt;
      bug.turn *= 1 - dt;
      bug.angle += bug.turn * dt;
      const pace = 1.1 + Math.min(state.level, 6) * 0.12;
      const nx = bug.x + Math.sin(bug.angle) * pace * dt, nz = bug.z + Math.cos(bug.angle) * pace * dt;
      const blocked = Math.hypot(nx, nz) > EDGE - 0.4 || world.obstacles.some((o) => Math.hypot(o.x - nx, o.z - nz) < o.r + 0.7);
      if (blocked) bug.angle += 3.2 * dt;
      else { bug.x = nx; bug.z = nz; }
      bug.group.position.set(bug.x, Math.abs(Math.sin(bug.age * 11)) * 0.05, bug.z);
      bug.group.rotation.y = bug.angle;
      bug.group.scale.setScalar(Math.min(1, bug.age * 2.5) * 0.95);
      bug.legs.forEach((leg, i) => { leg.rotation.y = Math.sin(bug.age * 16 + i * 2.1) * 0.45; });
      if (state.changing > 0 || state.mode !== 'play' || Math.hypot(bug.x - x, bug.z - z) > 0.98) continue;
      if (state.dashing) {
        burst(bug.x, 0.4, bug.z, [COLORS.bug, '#20202c', '#ffffff'], 30, 6);
        points(30, bug.x, bug.z, 'bug');
        state.squashed++;
        state.energy = Math.min(1, state.energy + 0.3);
        shake = Math.max(shake, 0.4);
        remove(bugs, bug);
        emit('squash', {});
      } else if (state.safe <= 0) {
        hurt('bug');
        bug.angle = Math.atan2(bug.x - x, bug.z - z);
      }
    }
    // Squashed beetles come back after a while.
    if (bugs.length < Math.min(state.level, 5)) {
      state.nextBug = (state.nextBug ?? 7) - dt;
      if (state.nextBug <= 0) { state.nextBug = 7; addBug(); }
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
      if (state.mode === 'play' && state.changing <= 0) biteCheck();
      if (state.mode === 'idle') { state.hearts = 3; state.safe = 1; }
      if (state.dashing) burst(...(({ x, z }) => [x, 0.2, z])(bodyPoint(1)), ['#ffffff'], 1, 1.4);
    } else if (state.mode === 'over') {
      // The snake falls apart from the tail.
      state.ended += dt;
      if (state.shown > 0.8) {
        const end = bodyPoint(state.shown);
        const skin = SKINS.find((s) => s.id === state.skin);
        burst(end.x, 0.4, end.z, [skin.base, skin.belly], 2, 3);
        state.shown = Math.max(0.8, state.shown - dt * Math.max(8, state.length / 1.2));
      }
    }
    snake.shape({ path, length: state.shown, travelled, angle: state.look, bulges, time: clock, near, shield: state.shield }, dt);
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
    emit('frame', state);
  }

  return {
    state, input, steer, turnTo, update, draw,
    dress(id) { state.skin = id; snake.dress(SKINS.find((s) => s.id === id)); },
    demo() { reset('idle'); },
    play() { reset('play'); emit('level', { level: 0, theme: theme.id }); },
    pause() { if (state.mode === 'play') { state.mode = 'pause'; emit('pause', {}); } },
    resume() { if (state.mode === 'pause') state.mode = 'play'; },
    run() { if (!frame) { last = performance.now(); frame = requestAnimationFrame(loop); } },
    stop() { cancelAnimationFrame(frame); frame = 0; }
  };
}
