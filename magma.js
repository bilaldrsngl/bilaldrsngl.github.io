'use strict';

/* The secret in the magma. Two eyes come out of the lava below the contact form and ask to be left
   alone. Poke them: two warnings, and at the third poke Kor, the keeper of the magma, comes up. Snowballs beat him, his chest holds a crown
   that the character on the opening screen wears from then on.
   Uses $, lang, beep, remember, recall, reducedMotion, game and form from script.js. */
(() => {
  const section = $('#contact');
  const lava = $('.lava');
  const eyes = $('#lava-eyes');
  const stage = $('#magma');
  const rear = $('#magma-rear'), front = $('#magma-front');
  const back = rear.getContext('2d'), ctx = front.getContext('2d');
  const panel = $('#magma-panel');
  const say = (en, tr) => (lang === 'tr' ? tr : en);
  const between = (a, b) => a + Math.random() * (b - a);
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const clock = (ticks) => `${Math.floor(ticks / 3600)}:${String(Math.floor(ticks / 60) % 60).padStart(2, '0')}`;

  const SCALE = 4, HEALTH = 85, LIVES = 3, CROWN = 'magma-crown', BEST = 'magma-best';
  const ROCK = '#5b5468', LIGHT = '#7d7590', PALE = '#a39bb5', DARK = '#3d3749', INK = '#17202e';
  const FIRE = ['#ff7a18', '#ffb52e', '#ffe58a'], SNOW = ['#ffffff', '#d5effb', '#8fd0f5'], GOLD = ['#ffd257', '#ffb03a', '#fff3c4'];

  /* ---------- Pictures, all drawn in code ---------- */

  function sheet(w, h, draw) {
    const image = document.createElement('canvas');
    image.width = w;
    image.height = h;
    draw(image.getContext('2d'));
    return image;
  }
  function rows(list, colors) {
    return sheet(list[0].length, list.length, (c) => list.forEach((row, y) => [...row].forEach((ch, x) => {
      if (colors[ch]) { c.fillStyle = colors[ch]; c.fillRect(x, y, 1, 1); }
    })));
  }
  function disc(c, x, y, rx, ry, color) {
    c.fillStyle = color;
    for (let j = -Math.floor(ry); j <= ry; j++) {
      const w = Math.round(rx * Math.sqrt(Math.max(0, 1 - (j / (ry + 0.3)) ** 2)));
      c.fillRect(Math.round(x) - w, Math.round(y) + j, 2 * w + 1, 1);
    }
  }
  const dots = (c, color, list) => { c.fillStyle = color; for (const [x, y, w = 1, h = 1] of list) c.fillRect(x, y, w, h); };

  const FACE_W = 65, FACE_H = 62, MID = 32, DEEP = 72; // DEEP: how far down he is out of sight
  // mouth: 0 closed, 1 opening, 2 open. snow: how much has piled up on his head, 0 to 3.
  const drawFace = (mouth, snow, look) => sheet(FACE_W, FACE_H, (c) => {
    for (const side of [-1, 1]) {
      // Horns: a stack of blocks that bends outwards and then up.
      [[17, 16, 6], [21, 13, 5], [24, 9, 4], [25, 5, 3], [24, 2, 2]].forEach(([x, y, r], i) => {
        disc(c, MID + side * x, y, r, r, INK);
        disc(c, MID + side * x, y, r - 1, r - 1, i < 2 ? '#8a5a3c' : i < 4 ? '#d9a066' : '#ffe0b0');
      });
    }
    disc(c, MID, 38, 28, 27, INK);
    disc(c, MID, 38, 27, 26, DARK);
    disc(c, MID, 35, 25, 22, ROCK);
    disc(c, MID - 5, 27, 17, 12, LIGHT);
    disc(c, MID - 8, 22, 8, 5, PALE);
    // Chipped edges and rock seams
    dots(c, DARK, [[8, 30, 5, 2], [10, 32, 3, 1], [51, 27, 5, 2], [50, 29, 3, 1], [36, 14, 6, 1], [40, 15, 4, 2], [19, 17, 3, 2]]);
    // Glowing cracks
    dots(c, FIRE[0], [[33, 13, 2, 3], [34, 16, 2, 2], [32, 18, 2, 3], [33, 21, 2, 2], [12, 40, 4, 1], [10, 41, 3, 1], [9, 42, 1, 4], [50, 41, 4, 1], [53, 42, 2, 1], [54, 43, 1, 4], [47, 19, 2, 2], [49, 21, 2, 2], [14, 24, 2, 3]]);
    dots(c, FIRE[1], [[33, 14, 1, 2], [32, 19, 1, 2], [12, 40, 2, 1], [51, 41, 2, 1], [49, 21, 1, 1]]);
    // Eyes under a heavy brow
    for (const side of [-1, 1]) {
      const at = (x, y, w, h, color) => { c.fillStyle = color; c.fillRect(side > 0 ? MID + x : MID - x - w + 1, y, w, h); };
      if (look === 'hurt') {
        at(6, 30, 11, 2, INK); at(8, 28, 3, 6, INK); at(12, 28, 3, 6, INK);
      } else {
        at(5, 26, 13, 9, INK);
        at(6, 28, 11, 6, FIRE[0]); at(6, 28, 10, 5, FIRE[1]); at(7, 29, 7, 4, FIRE[2]);
        at(8, 29, 3, 4, INK);
        at(4, 24, 6, 5, DARK); at(8, 23, 7, 4, DARK); at(13, 21, 6, 4, DARK);
        at(4, 28, 5, 1, INK); at(9, 27, 5, 1, INK); at(14, 25, 5, 1, INK);
      }
    }
    dots(c, INK, [[29, 37, 2, 2], [34, 37, 2, 2]]);
    // Mouth
    const h = [3, 9, 15][mouth], top = 42, w = [15, 14, 13][mouth];
    c.fillStyle = INK;
    c.fillRect(MID - w - 1, top - 1, 2 * w + 3, h + 2);
    c.fillRect(MID - w - 2, top, 2 * w + 5, h);
    dots(c, FIRE[0], [[MID - w, top, 2 * w + 1, h]]);
    if (mouth) {
      dots(c, FIRE[1], [[MID - w + 3, top + 3, 2 * w - 5, h - 4]]);
      dots(c, FIRE[2], [[MID - w + 6, top + 5, 2 * w - 11, Math.max(1, h - 8)]]);
    }
    for (let i = -2; i <= 2; i++) dots(c, '#fff3e0', [[MID + i * 6 - 1, top, 3, 2], [MID + i * 6, top + 2, 1, mouth ? 2 : 1]]);
    if (mouth) for (let i = -1; i <= 1; i++) dots(c, '#fff3e0', [[MID + i * 8, top + h - 3, 1, 1], [MID + i * 8 - 1, top + h - 2, 3, 2]]);
    // Snow settles on whatever is the highest in each column.
    if (snow) {
      const data = c.getImageData(0, 0, FACE_W, FACE_H).data;
      for (let x = 0; x < FACE_W; x++) {
        let y = 0;
        while (y < FACE_H && !data[(y * FACE_W + x) * 4 + 3]) y++;
        if (y > 26) continue;
        const depth = snow * 2 + ((x * 7) % 5 > 2 ? 1 : 0) + ((x * 3) % 7 > 4 ? 1 : 0);
        c.fillStyle = SNOW[2];
        c.fillRect(x, y, 1, depth + 1);
        c.fillStyle = SNOW[0];
        c.fillRect(x, y, 1, depth);
      }
    }
  });
  const drawFist = () => sheet(23, 24, (c) => {
    disc(c, 11, 13, 11, 10, INK); disc(c, 11, 13, 10, 9, DARK); disc(c, 11, 12, 9, 7, ROCK); disc(c, 9, 9, 6, 3, LIGHT);
    dots(c, INK, [[6, 5, 1, 8], [11, 4, 1, 9], [16, 5, 1, 8]]);
    dots(c, FIRE[0], [[4, 16, 5, 1], [9, 17, 4, 1], [13, 16, 4, 1]]);
  });
  const tint = (image, color) => sheet(image.width, image.height, (c) => {
    c.drawImage(image, 0, 0);
    c.globalCompositeOperation = 'source-atop';
    c.fillStyle = color;
    c.fillRect(0, 0, image.width, image.height);
  });
  const cache = {};
  const picture = (key, make) => (cache[key] ??= make());
  const face = (mouth, snow, look, color) => picture(`${mouth}${snow}${look}${color}`, () => (color ? tint(drawFace(mouth, snow, look), color) : drawFace(mouth, snow, look)));
  const fist = (color) => picture(`fist${color}`, () => (color ? tint(drawFist(), color) : drawFist()));
  const chest = (open) => picture(`chest${open}`, () => sheet(38, 34, (c) => {
    const lid = open ? 0 : 7;
    dots(c, INK, [[1, 17, 36, 17], [2, lid, 34, 11], [1, lid + 2, 36, 9]]);
    dots(c, '#8a4b26', [[2, 18, 34, 15], [3, lid + 1, 32, 10]]);
    dots(c, '#b5693a', [[2, 19, 34, 3], [3, lid + 2, 32, 3]]);
    dots(c, '#6b3418', [[2, 27, 34, 1], [3, lid + 7, 32, 1]]);
    for (const x of [5, 29]) dots(c, GOLD[0], [[x, lid + 1, 4, 10], [x, 18, 4, 15]]);
    for (const x of [8, 32]) dots(c, '#c98a1c', [[x, lid + 1, 1, 10], [x, 18, 1, 15]]);
    if (open) dots(c, INK, [[3, 11, 32, 7]]);
    if (open) dots(c, GOLD[0], [[5, 14, 28, 4], [8, 12, 8, 2], [19, 12, 10, 2]]);
    if (open) dots(c, GOLD[2], [[9, 13, 3, 1], [21, 13, 3, 1], [15, 15, 3, 1], [27, 15, 2, 1]]);
    dots(c, INK, [[2, 17, 34, 1]]);
    if (!open) { dots(c, INK, [[15, 15, 8, 9]]); dots(c, GOLD[0], [[16, 16, 6, 7]]); dots(c, INK, [[18, 18, 2, 3]]); }
  }));
  const crown = () => picture('crown', () => rows([
    '.K...K...K.', 'KYK.KYK.KYK', 'KYYKYYYKYYK', 'KYYYYWYYYYK', 'KYYYYYYYYYK', 'KOROYBYOROK', 'KYYYYYYYYYK', '.KKKKKKKKK.'
  ], { K: INK, Y: GOLD[0], O: GOLD[1], W: GOLD[2], R: '#d8452e', B: '#4d9ed6' }));
  const flake = () => picture('flake', () => rows([
    '.....W.....', '.W..WWW..W.', '..W..W..W..', '...W.W.W...', '.W..WWW..W.', 'WWWWWWWWWWW', '.W..WWW..W.', '...W.W.W...', '..W..W..W..', '.W..WWW..W.', '.....W.....'
  ], { W: '#ffffff' }));

  /* ---------- The fight ---------- */

  let W = 0, H = 0, surface = 0;
  let state = 'off', tick = 0, time = 0, shake = 0, flash = 0, cooldown = 0, fightOver = false;
  let boss, lives, balls, fires, gift, sparks, words, wait;

  const lively = () => !reducedMotion.matches;
  function burst(x, y, colors, count, speed = 2, fall = 0.07) {
    if (!lively()) count = Math.min(count, 5);
    for (let i = 0; i < count && sparks.length < 500; i++) {
      const angle = Math.random() * 6.283, v = between(0.3, speed);
      sparks.push({ x, y, vx: Math.cos(angle) * v, vy: Math.sin(angle) * v - speed * 0.3, life: between(16, 44), color: colors[i % colors.length], fall });
    }
  }
  function word(x, y, text, kind = '') {
    const el = document.createElement('span');
    el.className = kind;
    el.textContent = text;
    words.append(el);
    const half = el.offsetWidth / 2 + 8;
    el.style.left = `${clamp(x * SCALE, half, stage.clientWidth - half)}px`;
    el.style.top = `${Math.max(76, y * SCALE)}px`;
    el.addEventListener('animationend', () => el.remove());
  }

  function hud() {
    $('#magma-health').style.width = `${Math.max(0, boss.health / HEALTH) * 100}%`;
    $('#magma-lives').querySelectorAll('svg').forEach((heart, i) => heart.classList.toggle('lost', i >= lives));
    $('#magma-lives').setAttribute('aria-label', say(`Lives: ${lives}`, `Can: ${lives}`));
  }

  function resize() {
    W = Math.ceil(stage.clientWidth / SCALE);
    H = Math.ceil(stage.clientHeight / SCALE);
    surface = H - 25;
    for (const canvas of [rear, front]) { canvas.width = W; canvas.height = H; canvas.style.width = `${W * SCALE}px`; }
    if (boss) boss.x = clamp(boss.x, edge(), W - edge());
  }
  // How near to the sides Kor may come; on wide screens he stays around the middle.
  const edge = () => Math.max(Math.min(W / 2, 40), W / 2 - 110);

  function setup() {
    tick = time = shake = flash = cooldown = 0;
    lives = LIVES;
    balls = []; fires = []; sparks = []; gift = null; fightOver = false;
    words.replaceChildren();
    boss = { x: W / 2, y: DEEP, goal: W / 2, health: HEALTH, phase: 1, mood: 'rise', count: 0, mouth: 0, hit: 0, pain: 0, shots: 0 };
    hud();
  }

  const phaseOf = (health) => (health > HEALTH * 0.66 ? 1 : health > HEALTH * 0.33 ? 2 : 3);
  const mood = (name) => { boss.mood = name; boss.count = 0; };

  function moveBoss() {
    const b = boss;
    b.count++;
    if (b.hit) b.hit--;
    if (b.pain) b.pain--;
    const speed = [0.3, 0.55, 0.8][b.phase - 1];
    if (b.mood === 'rise') {
      b.y += (0 - b.y) * 0.07;
      b.mouth = b.count > 34 && b.count < 80 ? 2 : 0;
      if (b.count === 34) { shake = 26; beep([110, 82, 65], 0.16, 'sawtooth'); burst(b.x, surface, FIRE, 30, 3); }
      if (b.count > 90) mood('move');
    } else if (b.mood === 'move') {
      b.y += (0 - b.y) * 0.1;
      b.mouth = 0;
      if (Math.abs(b.goal - b.x) < 2) b.goal = between(edge(), W - edge());
      b.x += Math.sign(b.goal - b.x) * speed;
      if (b.count > [85, 65, 48][b.phase - 1]) mood('breathe');
    } else if (b.mood === 'breathe') {
      // The open mouth is the warning, and the best moment to hit him.
      b.mouth = b.count < 10 ? 1 : 2;
      if (b.count === 1) beep([130, 165], 0.1, 'sawtooth');
      if (b.count > 38) { b.shots = b.phase + (b.phase === 3 ? Math.round(Math.random()) : 0); mood('spit'); }
    } else if (b.mood === 'spit') {
      if (b.count % 20 === 1 && b.shots > 0) { b.shots--; spit(); }
      if (!b.shots && b.count % 20 === 19) mood('move');
    } else if (b.mood === 'dive') {
      b.y += 2.4;
      b.mouth = 0;
      if (b.y > DEEP) {
        b.y = DEEP;
        b.x = b.x > W / 2 ? edge() : W - edge();
        b.goal = W / 2;
        if (!gift) gift = { x: clamp(W / 2 + between(-30, 30), 16, W - 16), y: 27 };
        mood('rise');
      }
    }
  }

  function spit() {
    const target = { x: clamp(boss.x + between(-55, 55), 14, W - 14), y: between(H * 0.4, H * 0.68) };
    fires.push({ from: { x: boss.x, y: mouthY() }, target, x: boss.x, y: mouthY(), age: 0, life: [125, 112, 98][boss.phase - 1], size: 2 });
    beep([180, 120], 0.06, 'sawtooth');
  }
  const topOf = () => surface - 57 + boss.y;
  const mouthY = () => topOf() + 48;

  function hurtBoss(amount, x, y) {
    if (boss.mood === 'dive' || state !== 'fight') return;
    boss.health -= amount;
    boss.hit = 9;
    if (amount > 1) boss.pain = 16;
    burst(x, y, SNOW, amount > 1 ? 22 : 10);
    beep(amount > 1 ? [330, 220] : [240], 0.05);
    if (amount > 1) word(x, y - 6, say('Critical!', 'Kritik!'), 'gold');
    const phase = phaseOf(boss.health);
    hud();
    if (boss.health <= 0) freeze();
    else if (phase > boss.phase) {
      boss.phase = phase;
      shake = 20;
      word(boss.x, topOf() + 4, phase === 2 ? say('Brrr!', 'Üşüdüm!') : say('ENOUGH!', 'YETER!'));
      mood('dive');
    }
  }

  function hurtPlayer(fire) {
    lives--;
    shake = 24;
    flash = 16;
    burst(fire.x, fire.y, FIRE, 40, 3.4);
    beep([160, 110, 70], 0.09, 'sawtooth');
    hud();
    if (lives <= 0) lose();
  }

  // Snow from Erzurum puts out every fireball at once.
  function blizzard() {
    word(gift.x, gift.y + 14, say('Erzurum blizzard!', 'Erzurum tipisi!'), 'ice');
    burst(gift.x, gift.y, SNOW, 30, 3);
    gift = null;
    for (const fire of fires) burst(fire.x, fire.y, SNOW, 16);
    fires = [];
    for (let i = 0; i < (lively() ? 130 : 0); i++) sparks.push({ x: between(-30, W), y: between(-50, H * 0.5), vx: between(0.8, 1.9), vy: between(0.8, 1.8), life: between(40, 90), color: SNOW[i % 2], fall: 0 });
    beep([1047, 988, 880, 784, 659], 0.06, 'triangle');
    hurtBoss(6, boss.x, topOf() + 20);
  }

  const near = (a, b, distance) => Math.hypot(a.x - b.x, a.y - b.y) < distance;
  function throwAt(x, y) {
    if (state === 'chest') { if (Math.abs(x - W / 2) < 32 && y > surface - 48) openChest(); return; }
    if (state !== 'fight' || cooldown || boss.mood === 'rise' && !fires.length && !gift) return;
    cooldown = 8;
    // A snowball follows what was under the finger, so a moving target is not missed.
    let target = null;
    let best = Infinity;
    for (const fire of fires) {
      const distance = Math.hypot(fire.x - x, fire.y - y);
      if (distance < fire.size + 8 && distance < best) { best = distance; target = fire; }
    }
    if (!target && gift && near(gift, { x, y }, 13)) target = gift;
    balls.push({ x: clamp(x, 8, W - 8) * 0.5 + W / 4, y: H + 4, toX: x, toY: y, target, age: 0 });
    beep([520], 0.04, 'triangle');
  }

  function land(ball) {
    const { target } = ball, x = ball.toX, y = ball.toY;
    if (target === gift && gift) { blizzard(); return; }
    const fire = target && fires.includes(target) ? target : fires.find((f) => near(f, { x, y }, f.size + 5));
    if (fire) {
      fires = fires.filter((f) => f !== fire);
      burst(fire.x, fire.y, [...SNOW, '#b8c4d4'], 18);
      beep([700, 500], 0.04, 'triangle');
      word(fire.x, fire.y, say('Psst!', 'Cos!'), 'ice');
      return;
    }
    const top = topOf();
    if (Math.abs(x - boss.x) < 30 && y > top && y < surface + 4) {
      const critical = boss.mouth === 2 && Math.abs(x - boss.x) < 18 && y > top + 36;
      hurtBoss(critical ? 3 : 1, x, y);
      return;
    }
    burst(x, y, y > surface ? ['#ffffff', '#ffb52e'] : SNOW, 7);
  }

  function update() {
    tick++;
    if (cooldown) cooldown--;
    if (shake) shake--;
    if (flash) flash--;
    if (state === 'fight') {
      time++;
      moveBoss();
      for (const ball of balls) {
        ball.age++;
        if (ball.target && (fires.includes(ball.target) || ball.target === gift)) { ball.toX = ball.target.x; ball.toY = ball.target.y; }
        if (ball.age >= 11) land(ball);
        if (state !== 'fight') break;
      }
      balls = balls.filter((ball) => ball.age < 11);
      for (const fire of fires) {
        const p = ++fire.age / fire.life;
        fire.x = fire.from.x + (fire.target.x - fire.from.x) * p;
        fire.y = fire.from.y + (fire.target.y - fire.from.y) * p - Math.sin(p * Math.PI) * 26;
        fire.size = 2 + 9 * p * p;
        if (lively() && fire.age % 3 === 0) sparks.push({ x: fire.x + between(-2, 2), y: fire.y, vx: 0, vy: -0.3, life: 14, color: FIRE[fire.age % 2], fall: 0 });
      }
      for (const fire of fires.filter((f) => f.age >= f.life)) if (state === 'fight') hurtPlayer(fire);
      fires = fires.filter((f) => f.age < f.life);
      if (gift) { gift.y += 0.22; if (gift.y > surface) { burst(gift.x, surface, SNOW, 12); gift = null; } }
    } else if (state === 'frozen') {
      boss.count++;
      if (boss.count > 40 && boss.count % 12 === 0) { shake = 8; beep([1400 + boss.count * 6], 0.03); }
      if (boss.count === 96) shatter();
    } else if (state === 'laugh') {
      boss.y += (0 - boss.y) * 0.1;
      boss.mouth = tick >> 3 & 1 ? 2 : 1;
    } else if (state === 'chest' || state === 'open') boss.count++;
    if (state === 'open' && lively() && boss.count < 90 && boss.count % 3 === 0) {
      sparks.push({ x: W / 2 + between(-10, 10), y: surface - 26, vx: between(-1.7, 1.7), vy: between(-3.4, -1.8), life: 80, color: GOLD[boss.count % 3], fall: 0.08 });
    }
    sparks = sparks.filter((s) => { s.x += s.vx; s.y += s.vy; s.vy += s.fall; return --s.life > 0; });
    if (wait && --wait.ticks <= 0) { const { then } = wait; wait = null; then(); }
  }
  const later = (ticks, then) => { wait = { ticks, then }; };

  function freeze() {
    state = 'frozen';
    fightOver = true;
    fires = []; balls = []; gift = null;
    boss.count = 0;
    boss.mouth = 1;
    boss.y = 0;
    burst(boss.x, topOf() + 25, SNOW, 60, 3.5);
    beep([1568, 1319, 1047, 784], 0.09, 'triangle');
  }
  function shatter() {
    const image = face(1, 3, 'hurt', ''), data = image.getContext('2d').getImageData(0, 0, FACE_W, FACE_H).data;
    const step = lively() ? 3 : 9;
    for (let y = 0; y < FACE_H; y += step) for (let x = 0; x < FACE_W; x += step) {
      if (data[(y * FACE_W + x) * 4 + 3]) sparks.push({ x: boss.x - MID + x, y: topOf() + y, vx: (x - MID) * 0.06 + between(-0.5, 0.5), vy: between(-2.6, -0.2), life: between(40, 80), color: [...SNOW, PALE][(x + y) % 4], fall: 0.09 });
    }
    shake = 22;
    beep([200, 150, 100, 70], 0.07, 'sawtooth');
    state = 'chest';
    boss.count = 0;
    front.setAttribute('aria-label', say('A treasure chest. Press space to open it.', 'Bir hazine sandığı. Açmak için boşluğa bas.'));
    $('#magma-tip').textContent = say('He left a chest. Open it!', 'Geride bir sandık bıraktı. Aç bakalım!');
  }
  function openChest() {
    if (state !== 'chest' || boss.count < 40) return;
    state = 'open';
    boss.count = 0;
    $('#magma-tip').textContent = '';
    beep([523, 659, 784, 1047, 784, 1047, 1319], 0.1);
    const best = Number(recall(BEST)) || Infinity;
    if (time < best) remember(BEST, time);
    remember(CROWN, '1');
    game.crown();
    later(130, () => showPanel(true, time < best && best < Infinity));
  }
  function lose() {
    state = 'laugh';
    fightOver = true;
    fires = []; balls = []; gift = null;
    beep([196, 185, 175, 131], 0.16, 'sawtooth');
    word(boss.x, topOf(), say('HA HA HA!', 'HA HA HA!'));
    later(80, () => showPanel(false));
  }

  function showPanel(won, record) {
    const best = Number(recall(BEST));
    $('#magma-title').textContent = won ? say('You beat Kor!', 'Kor’u yendin!') : say('Kor won this one', 'Bu sefer Kor kazandı');
    $('#magma-text').textContent = won
      ? say('His crown is yours: the little Bilal on the opening screen wears it now. Few people get this far.', 'Tacı artık senin: açılış ekranındaki küçük Bilal onu takıyor. Buraya kadar gelen az.')
      : say('Hit the fireballs before they reach you, and aim at his mouth when it opens.', 'Ateş toplarını sana ulaşmadan vur, ağzını açınca da oraya nişan al.');
    $('#magma-time').textContent = won ? say(`Time ${clock(time)}`, `Süre ${clock(time)}`) + (record ? say(', a new best!', ', yeni rekor!') : `, ${say('best', 'en iyi')} ${clock(best)}`) : '';
    $('#magma-time').hidden = !won;
    $('#magma-see').hidden = $('#magma-write').hidden = !won;
    $('#magma-see').textContent = say('See the crown', 'Tacı gör');
    $('#magma-write').textContent = say('Tell Bilal', 'Bilal’e söyle');
    $('#magma-again').textContent = say('Fight again', 'Tekrar savaş');
    $('#magma-again').classList.toggle('gold', !won);
    $('#magma-leave').textContent = say('Leave', 'Ayrıl');
    $('#magma-tip').textContent = '';
    stage.classList.add('done');
    panel.hidden = false;
    $('#magma-title').focus({ preventScroll: true });
  }

  /* ---------- Drawing ---------- */

  const NONE = '';
  const put = (c, image, x, y) => c.drawImage(image, Math.round(x - image.width / 2), Math.round(y));

  function draw() {
    const rock = lively() && shake ? Math.round(between(-1, 1) * Math.min(3, shake / 6)) : 0;
    back.setTransform(1, 0, 0, 1, rock, 0);
    back.clearRect(-5, 0, W + 10, H);
    ctx.setTransform(1, 0, 0, 1, rock, 0);
    ctx.clearRect(-5, 0, W + 10, H);
    const sway = lively() ? Math.sin(tick / 22) * 1.5 : 0;

    if (state === 'fight' || state === 'laugh' || state === 'frozen') {
      const frozen = state === 'frozen';
      const color = frozen ? 'rgb(150 215 245 / .72)' : boss.hit > 5 ? 'rgb(255 255 255 / .75)' : NONE;
      const snow = frozen ? 3 : boss.phase === 1 && boss.health > HEALTH * 0.85 ? 0 : boss.phase;
      const x = boss.x + (frozen && boss.count > 40 && lively() ? between(-1, 1) : 0), y = topOf() + (frozen ? 0 : sway);
      const raise = boss.mouth === 2 && !frozen ? 10 : 0;
      boss.fists = (boss.fists ?? 0) + (raise - (boss.fists ?? 0)) * 0.15;
      for (const side of [-1, 1]) put(back, fist(color), x + side * 37, y + 42 - boss.fists + (frozen ? 0 : Math.sin(tick / 18 + side) * 1.5) + boss.y * 0.3);
      put(back, face(boss.mouth, snow, boss.pain || frozen ? 'hurt' : 'angry', color), x, y);
    }
    if (state === 'chest' || state === 'open') {
      const up = Math.min(1, boss.count / 40), y = state === 'open' ? surface - 31 : surface - 31 * up + 4 * (1 - up);
      if (lively()) for (let i = 0; i < 10; i++) {
        // Turning rays behind the chest
        const angle = i / 10 * 6.283 + tick / 90;
        back.fillStyle = i % 2 ? 'rgb(255 210 87 / .35)' : 'rgb(255 243 196 / .3)';
        for (let r = 14; r < 46 * up; r += 2) { const s = 1 + (r >> 3); back.fillRect(Math.round(W / 2 + Math.cos(angle) * r - s / 2), Math.round(y + 14 + Math.sin(angle) * r - s / 2), s, s); }
      }
      put(back, chest(state === 'open'), W / 2, y + sway * 0.6);
      if (state === 'open') put(ctx, crown(), W / 2, y - 2 - Math.min(24, boss.count * 0.5) + sway);
    }

    if (gift && state === 'fight') {
      disc(ctx, gift.x, gift.y, 9, 9, INK); disc(ctx, gift.x, gift.y, 8, 8, tick >> 4 & 1 ? '#4d9ed6' : '#66b3e6');
      put(ctx, flake(), gift.x + 0.5, gift.y - 5);
    }
    for (const fire of fires) {
      const r = fire.size, late = fire.age / fire.life > 0.7 && tick >> 2 & 1;
      disc(ctx, fire.x, fire.y, r + 1, r + 1, late ? '#ffffff' : INK);
      disc(ctx, fire.x, fire.y, r, r, '#e0430c');
      disc(ctx, fire.x, fire.y, r * 0.75, r * 0.75, FIRE[0]);
      disc(ctx, fire.x - r * 0.15, fire.y - r * 0.15, r * 0.45, r * 0.45, FIRE[1]);
      if (r > 4) disc(ctx, fire.x - r * 0.25, fire.y - r * 0.25, r * 0.2, r * 0.2, FIRE[2]);
    }
    for (const ball of balls) {
      const p = ball.age / 11, x = ball.x + (ball.toX - ball.x) * p, y = ball.y + (ball.toY - ball.y) * p - Math.sin(p * Math.PI) * 10, r = 5 - 3 * p;
      disc(ctx, x, y, r + 1, r + 1, INK); disc(ctx, x, y, r, r, SNOW[2]); disc(ctx, x, y - 1, r - 1, r - 1, SNOW[0]);
    }
    for (const s of sparks) { ctx.fillStyle = s.color; const size = s.life > 12 ? 2 : 1; ctx.fillRect(Math.round(s.x), Math.round(s.y), size, size); }
    if (flash) { ctx.fillStyle = `rgb(255 80 20 / ${flash / 40})`; ctx.fillRect(-5, 0, W + 10, H); }
  }

  /* ---------- Running, opening and closing ---------- */

  let frame = 0, last = 0, rest = 0, visible = true, follow = 0;
  function loop(now) {
    rest = Math.min(rest + now - last, 100);
    last = now;
    while (rest >= 1000 / 60) { update(); rest -= 1000 / 60; }
    if (now < follow) window.scrollTo({ top: document.documentElement.scrollHeight, behavior: 'instant' });
    draw();
    frame = requestAnimationFrame(loop);
  }
  function run() {
    const wanted = state !== 'off' && visible && !document.hidden;
    if (wanted && !frame) { last = performance.now(); frame = requestAnimationFrame(loop); }
    if (!wanted && frame) { cancelAnimationFrame(frame); frame = 0; }
  }

  function open() {
    hideEyes();
    section.classList.add('fight');
    stage.hidden = false;
    stage.classList.remove('done');
    panel.hidden = true;
    words = $('#magma-words');
    $('#magma-name').textContent = say('Kor, magma keeper', 'Kor, magmanın bekçisi');
    $('#magma-close').setAttribute('aria-label', say('Leave', 'Ayrıl'));
    const touch = matchMedia('(pointer: coarse)').matches;
    $('#magma-tip').textContent = touch
      ? say('Tap to throw snow. Hit the fireballs too!', 'Kar topu atmak için dokun. Ateş toplarını da vur!')
      : say('Click to throw snow. Hit the fireballs too!', 'Kar topu atmak için tıkla. Ateş toplarını da vur!');
    front.setAttribute('aria-label', say('Boss fight. Click or press space to throw snowballs, Escape leaves.', 'Boss savaşı. Kar topu atmak için tıkla ya da boşluğa bas, Escape ile ayrıl.'));
    wait = null;
    resize();
    setup();
    state = 'fight';
    visible = true;
    // The page grows while the magma rises; stay at the bottom until it is done.
    follow = performance.now() + 900;
    front.focus({ preventScroll: true });
    run();
  }
  function close() {
    state = 'off';
    wait = null;
    run();
    stage.hidden = true;
    section.classList.remove('fight');
    scheduleEyes(5000);
  }

  front.addEventListener('pointerdown', (event) => {
    const box = front.getBoundingClientRect();
    throwAt((event.clientX - box.left) / SCALE, (event.clientY - box.top) / SCALE);
  });
  stage.addEventListener('keydown', (event) => {
    if (event.code === 'Escape') { event.preventDefault(); close(); eyes.focus({ preventScroll: true }); return; }
    if (event.target !== front || !['Space', 'Enter'].includes(event.code) || event.ctrlKey || event.metaKey || event.altKey) return;
    event.preventDefault();
    // The keyboard has no pointer: it takes the most urgent target.
    const urgent = fires.filter((f) => !balls.some((ball) => ball.target === f)).sort((a, b) => b.age / b.life - a.age / a.life)[0];
    if (state === 'chest') openChest();
    else if (urgent && urgent.age / urgent.life > 0.4) throwAt(urgent.x, urgent.y);
    else if (gift && gift.y > 34) throwAt(gift.x, gift.y);
    else throwAt(boss.x, topOf() + 30);
  });
  $('#magma-close').addEventListener('click', close);
  $('#magma-leave').addEventListener('click', close);
  $('#magma-again').addEventListener('click', open);
  $('#magma-see').addEventListener('click', () => {
    close();
    $('#top').scrollIntoView({ behavior: reducedMotion.matches ? 'auto' : 'smooth' });
  });
  $('#magma-write').addEventListener('click', () => {
    const field = form.elements.message;
    if (!field.value.trim()) field.value = say(`I beat Kor in ${clock(time)}! `, `Kor’u ${clock(time)} sürede yendim! `);
    close();
    field.focus({ preventScroll: true });
    field.setSelectionRange(field.value.length, field.value.length);
    field.scrollIntoView({ block: 'center', behavior: reducedMotion.matches ? 'auto' : 'smooth' });
  });
  document.addEventListener('visibilitychange', run);
  new ResizeObserver(() => { if (state !== 'off') { resize(); draw(); } }).observe(stage);

  /* ---------- The eyes ---------- */

  let pokes = 0, visits = 0, timer = 0, seen = false;
  const pupils = eyes.querySelectorAll('.pupil');
  const bubble = $('#lava-say');
  function speak(text) {
    bubble.textContent = text;
    bubble.classList.add('show');
    // The eyes move while they come up, but only up and down, so their place across is known.
    const half = bubble.offsetWidth / 2 + 8;
    bubble.style.left = `${clamp(eyes.offsetLeft + eyes.offsetWidth / 2, half, lava.clientWidth - half)}px`;
  }
  function greeting() {
    if (pokes) return say('Still here? I warned you.', 'Hâlâ burada mısın? Seni uyardım.');
    if (visits++) return say('You again? Do not disturb me.', 'Yine mi sen? Beni rahatsız etme.');
    return recall(CROWN) === '1'
      ? say('Who are you? Wait, you took my crown! Do not disturb me.', 'Sen kimsin? Dur, tacımı alan sensin! Beni rahatsız etme.')
      : say('Who are you? Do not disturb me.', 'Sen kimsin? Beni rahatsız etme.');
  }
  function hideEyes() { clearTimeout(timer); eyes.classList.remove('up'); bubble.classList.remove('show'); }
  function showEyes() {
    if (state !== 'off' || !seen) return;
    eyes.style.left = `${between(12, 88)}%`;
    eyes.classList.add('up');
    speak(greeting());
    stay();
  }
  // He goes under again after a while, unless motion is unwanted or the keyboard is on him.
  function stay() {
    clearTimeout(timer);
    if (!reducedMotion.matches) timer = setTimeout(() => { if (!eyes.matches(':focus-visible')) { hideEyes(); scheduleEyes(between(4000, 7000)); } }, 9000);
  }
  function scheduleEyes(delay) { clearTimeout(timer); timer = setTimeout(showEyes, delay); }

  eyes.addEventListener('click', () => {
    if (state !== 'off') return;
    pokes++;
    beep([[196, 165], [147, 110], [98]][pokes - 1], 0.12, 'sawtooth');
    if (pokes >= 3) { pokes = 0; open(); return; }
    eyes.classList.add('up');
    speak(pokes === 1
      ? say('Hey! Disturb me two more times and you will be sorry.', 'Hey! İki kere daha rahatsız edersen fena olur.')
      : say('Last warning! Once more and I am coming up.', 'Son uyarı! Bir daha dokunursan yukarı çıkarım.'));
    eyes.classList.remove('angry');
    void eyes.offsetWidth; // restart the animation
    eyes.classList.add('angry');
    stay();
  });
  eyes.addEventListener('focus', () => { if (state === 'off' && !eyes.classList.contains('up')) showEyes(); });
  // The pupils follow the mouse.
  addEventListener('pointermove', (event) => {
    if (!eyes.classList.contains('up')) return;
    const box = eyes.getBoundingClientRect();
    const dx = Math.sign(Math.round((event.clientX - box.left - box.width / 2) / 60)), dy = event.clientY < box.top - 60 ? -1 : 0;
    pupils.forEach((pupil) => pupil.setAttribute('transform', `translate(${dx} ${dy})`));
  }, { passive: true });

  new IntersectionObserver(([entry]) => {
    visible = seen = entry.isIntersecting;
    if (state !== 'off') { run(); return; }
    if (seen) scheduleEyes(350); else { hideEyes(); pokes = 0; }
  }, { threshold: 0.5 }).observe(lava);

  // For scripted test players.
  window.magmaTest = () => ({ state, boss, lives, fires, gift, W, H, SCALE, topOf: boss ? topOf() : 0, time, fightOver });
})();
