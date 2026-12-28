'use strict';
/* Space battle: sectors of waves with a different boss each, perks during a run and a hangar that keeps its upgrades. */
App.games.space = (() => {
  const HULL = ['.......W', '.......W', '......WW', '......WB', '.....WWC', '.....WGC', '..R..WGB', '..W..WGb', '..W.WWGG', '..WWWGRG', '.WWWGGRG', 'WWWGGRRG', 'WGGgGGRG', 'Wg.dggGG', 'R...dOdg'];
  const DART = ['......Y', '......Y', '.....YY', '.....YC', '.....YC', '....YYB', '....YOB', '...YYOb', '...YOOO', '..YYOOo', '.YYOOoO', 'YYO.ooO', 'YO...oo', 'o....do'];
  const TANK = ['......TT', '.....TTT', '.....TWC', 'K...TTWC', 'K..TTTtB', 'T.TTTttb', 'TTTTTttT', 'TTtTTtKT', 'TtttTtKT', 'TttDTttT', 'TtDDttDD', '.DD.tDDd', '.K..dOdd'];
  const SHIPS = [
    { id: 'falcon', img: sprite(HULL), name: L('Falcon', 'Şahin'), text: L('Balanced', 'Dengeli'), hp: 4, rate: 8, speed: 1, from: 0 },
    { id: 'dart', img: sprite(DART), name: L('Dart', 'Ok'), text: L('Fast shots, 3 hearts', 'Seri ateş, 3 can'), hp: 3, rate: 6, speed: 1.3, from: 2 },
    { id: 'turtle', img: sprite(TANK), name: L('Turtle', 'Tosbağa'), text: L('6 hearts, 3 bombs', '6 can, 3 bomba'), hp: 6, rate: 9, speed: .82, from: 3, bombs: 1 }
  ];
  const UPGRADES = {
    hp: [L('Armour', 'Zırh'), L('One more heart', 'Bir kalp daha')], gun: [L('Weapon', 'Silah'), L('Start with a stronger gun', 'Daha güçlü silahla başla')],
    drone: [L('Drone', 'Dron'), L('A small helper that shoots', 'Yanında uçup ateş eden yardımcı')], magnet: [L('Magnet', 'Mıknatıs'), L('Pulls coins from further away', 'Altını daha uzaktan çeker')],
    bomb: [L('Bomb bay', 'Bomba yuvası'), L('One more bomb each sector', 'Her sektörde bir bomba daha')]
  };
  const PRICE = [80, 180, 350];
  const PERKS = {
    pierce: ['P', L('Piercing shots', 'Delici mermi'), L('Shots pass through one beetle', 'Mermi bir böceği delip geçer')], rocket: ['F', L('Rocket pods', 'Füze yuvası'), L('Homing rockets all the time', 'Güdümlü füzeler hiç bitmez')],
    crit: ['X', L('Sharp eye', 'Keskin göz'), L('One in four hits counts triple', 'Dört vuruştan biri üç kat')], shield: ['K', L('Force field', 'Güç alanı'), L('The shield returns by itself', 'Kalkan kendiliğinden yenilenir')],
    coins: ['A', L('Treasure', 'Bereket'), L('Coins are worth double', 'Altınlar iki kat')], heal: ['C', L('Repair', 'Onarım'), L('All hearts back, plus one', 'Tüm kalpler ve bir fazlası')],
    drone: ['D', L('Wingman', 'Kanat arkadaşı'), L('One more drone', 'Bir dron daha')], calm: ['S', L('Slow field', 'Yavaş alan'), L('Enemy bullets fly slower', 'Düşman mermileri yavaşlar')], wide: ['G', L('Wide guns', 'Geniş ateş'), L('Two more shots at the sides', 'Yanlara iki mermi daha')]
  };
  const SECTORS = [
    { name: L('Nebula pass', 'Bulutsu geçidi'), sky: ['#10142e', '#1a1f47', '#2a2a63'], planet: ['#c4553f', '#e07a52', '#8a3440'], ring: '#ffd257', boss: 'boss', bossName: L('Giant beetle', 'Dev böcek') },
    { name: L('Ice belt', 'Buz kuşağı'), sky: ['#0a1b33', '#0f2b4d', '#1b4468'], planet: ['#5aa9d6', '#a5def2', '#2f6a9e'], ring: '#ffffff', boss: 'queen', bossName: L('Hornet queen', 'Kraliçe arı') },
    { name: L('Red nest', 'Kızıl yuva'), sky: ['#200d22', '#3a1430', '#5a1d38'], planet: ['#7a4bb5', '#a97be0', '#4b2a80'], ring: '#ff9d8a', boss: 'worm', bossName: L('Space centipede', 'Uzay kırkayağı') }
  ];
  const DROPS = { P: ['#ffd257', L('Better gun', 'Güçlü silah')], K: ['#8fe3ff', L('Shield', 'Kalkan')], C: ['#ff7a8f', L('Heart', 'Can')], F: ['#b8f28a', L('Rockets', 'Füze')], B: ['#ffb03a', L('Bomb', 'Bomba')] };
  const GLYPH = { P: ['..#..', '.###.', '#.#.#', '..#..', '..#..'], K: ['#####', '#...#', '#...#', '.#.#.', '..#..'], C: ['.#.#.', '#####', '#####', '.###.', '..#..'], F: ['..#..', '.###.', '.###.', '.###.', '#.#.#'], B: ['...##', '.###.', '#####', '#####', '.###.'], X: ['#...#', '.#.#.', '..#..', '.#.#.', '#...#'], A: ['.###.', '##.##', '##.##', '##.##', '.###.'], D: ['#...#', '#####', '.###.', '#####', '#...#'], S: ['#####', '.###.', '..#..', '.###.', '#####'], G: ['#.#.#', '#.#.#', '.###.', '..#..', '..#..'] };
  const badge = (k, color) => sheet(13, 13, (c) => {
    c.fillStyle = PAL.K; c.fillRect(1, 0, 11, 13); c.fillRect(0, 1, 13, 11);
    c.fillStyle = color; c.fillRect(1, 1, 11, 11); c.fillStyle = '#fff'; c.fillRect(1, 1, 11, 1); c.fillRect(1, 1, 1, 11);
    c.fillStyle = PAL.K; GLYPH[k].forEach((r, y) => [...r].forEach((ch, x) => { if (ch === '#') c.fillRect(x + 4, y + 4, 1, 1); }));
  });
  const chip = {}; for (const k in DROPS) chip[k] = badge(k, DROPS[k][0]);

  /* ---------- More enemies ---------- */
  ART.elite = sprite(swap(ROWS.scout, 'Rr', 'YO'));
  ART.spit = sprite(['K.....', '.K.PPP', '..PPPP', '.PWWPP', '.PWKPR', 'PPPPPR', '.RPPRR', '..RRRK', '...KKK', '...K.K']);
  const stone = (r) => sheet(r * 2 + 3, r * 2 + 3, (c) => { const m = r + 1; blob(c, m, m, r, r, '#3d4a63'); blob(c, m - 1, m - 1, r - 1, r - 1, '#7f8fae'); blob(c, m - r * .3, m - r * .4, r * .45, r * .3, '#aab8d2'); blob(c, m + r * .3, m + r * .3, r * .25, r * .2, '#55637f'); blob(c, m - r * .4, m + r * .35, r * .18, r * .15, '#55637f'); });
  ART.rock = stone(11); ART.pebble = stone(5);
  ART.queen = sheet(61, 47, (c) => {
    const x = 30;
    for (const m of [-1, 1]) { blob(c, x + m * 19, 13, 11, 7, PAL.b); blob(c, x + m * 19, 13, 10, 6, PAL.C); blob(c, x + m * 21, 11, 6, 3, '#fff'); blob(c, x + m * 17, 24, 8, 5, PAL.b); blob(c, x + m * 17, 24, 7, 4, PAL.C); line(c, x + m * 5, 5, x + m * 10, 0, PAL.K, 2); line(c, x + m * 8, 28, x + m * 14, 38, PAL.K, 2); }
    blob(c, x, 28, 12, 17, PAL.K); blob(c, x, 28, 11, 16, PAL.Y);
    c.save(); c.globalCompositeOperation = 'source-atop'; for (const y of [21, 28, 35]) { c.fillStyle = PAL.K; c.fillRect(x - 11, y, 23, 3); } c.fillStyle = PAL.O; for (let y = 14; y < 45; y++) if (![21, 22, 23, 28, 29, 30, 35, 36, 37].includes(y)) c.fillRect(x + 5, y, 6, 1); c.restore();
    blob(c, x, 11, 10, 8, PAL.K); blob(c, x, 11, 9, 7, PAL.Y); for (const m of [-1, 1]) { blob(c, x + m * 5, 12, 3, 4, '#fff'); blob(c, x + m * 4, 13, 1, 2, PAL.K); }
    c.fillStyle = PAL.O; c.fillRect(x - 5, 1, 11, 3); for (const i of [-5, 0, 5]) c.fillRect(x + i - (i > 0 ? 1 : 0), -1, 2, 4); c.fillStyle = PAL.R; c.fillRect(x, 2, 1, 1); line(c, x, 44, x, 46, PAL.K, 2);
  });
  ART.worm = sheet(31, 27, (c) => {
    for (const m of [-1, 1]) { line(c, 15 + m * 6, 21, 15 + m * 3, 26, PAL.G, 2); line(c, 15 + m * 7, 5, 15 + m * 13, 0, PAL.L, 2); }
    blob(c, 15, 13, 13, 11, PAL.K); blob(c, 15, 13, 12, 10, PAL.v); blob(c, 15, 11, 10, 7, PAL.V); blob(c, 11, 7, 4, 2, PAL.L);
    for (const m of [-1, 1]) { blob(c, 15 + m * 6, 14, 3, 4, PAL.Y); blob(c, 15 + m * 5, 15, 1, 2, PAL.K); }
  });
  ART.seg = sheet(29, 19, (c) => { for (const m of [-1, 1]) line(c, 14 + m * 8, 9, 14 + m * 13, 13, PAL.L, 2); blob(c, 14, 9, 10, 8, PAL.K); blob(c, 14, 9, 9, 7, PAL.v); blob(c, 14, 8, 7, 5, PAL.V); blob(c, 14, 7, 3, 2, PAL.O); });
  const KIND = {
    scout: { hp: 2, pts: 50, coins: 1, c: [PAL.R, PAL.O] }, elite: { hp: 7, pts: 200, coins: 5, c: [PAL.Y, PAL.O] }, fighter: { hp: 6, pts: 120, coins: 2, c: [PAL.V, PAL.L] },
    wasp: { hp: 3, pts: 90, coins: 1, c: [PAL.Y, PAL.K] }, spit: { hp: 8, pts: 160, coins: 2, c: [PAL.P, PAL.R] }, tank: { hp: 26, pts: 400, coins: 6, c: [PAL.T, PAL.D] },
    rock: { hp: 14, pts: 80, coins: 2, c: ['#7f8fae', '#aab8d2'] }, pebble: { hp: 3, pts: 30, coins: 0, c: ['#7f8fae'] },
    boss: { hp: 380, pts: 5000, coins: 40, c: [PAL.R, PAL.Y, '#fff'] }, queen: { hp: 430, pts: 7000, coins: 55, c: [PAL.Y, PAL.K, PAL.C] }, worm: { hp: 520, pts: 9000, coins: 70, c: [PAL.V, PAL.L, PAL.O] }, seg: { hp: 1, pts: 0, coins: 0, c: [PAL.V] }
  };
  const FLASH = {}; for (const k in KIND) FLASH[k] = tinted(ART[k], '#fff');

  /* ---------- A run ---------- */
  const saved = App.load('space', { coins: 0, up: {}, ship: 'falcon', reach: 1, best: 0 });
  const store = () => App.save('space', saved);
  const lvl = (k) => saved.up[k] || 0;
  let ship = SHIPS.find((s) => s.id === saved.ship && s.from <= saved.reach) || SHIPS[0];
  let me, foes, shots, bullets, missiles, drops, coins, beams, stars_, sky, planet, fx, t, wave, waveT, queue, plan, score, combo, kills, earned, sector, auto, pilot, rings, bombs, doneT, drag, perks, offer, record, hud = {};

  const hard = () => 1 + sector * .32;
  const boss = () => foes.find((f) => f.boss);
  const add = (kind, o) => { const f = { kind, img: ART[kind], hp: KIND[kind].hp * hard(), t: 0, hit: 0, x: 0, y: -20, ...o }; f.max = f.hp; foes.push(f); return f; };
  const at = (delay, fn) => queue.push({ delay, fn });
  // On wide screens the beetles keep to a lane in the middle, or the ship could never reach them all.
  const lane = () => Math.min(App.W, 270), lx = (f) => App.W / 2 + (f - .5) * lane();
  const low = () => (App.H > App.W ? 34 : 0); // Tall screens: stay below the score line.
  const times = (n, gap, fn, start = 0) => { for (let i = 0; i < n; i++) at(start + i * gap, () => fn(i)); };
  const row = (n, kind, y, o = {}) => times(n, 9, (i) => add(kind, { move: 'hold', tx: App.W / 2 + (i - (n - 1) / 2) * Math.min(32, lane() / n), ty: low() + y, x: i % 2 ? -10 : App.W + 10, ...o }));
  const wide = (size) => Math.floor(lane() / size);
  const W = {
    snake: () => times(9, 22, (i) => add(i === 8 ? 'elite' : 'scout', { move: 'sine', cx: lx(i % 2 ? .32 : .68), ph: i })),
    swoop: () => times(14, 16, (i) => add('scout', { move: 'swoop', dir: i > 6 ? -1 : 1, shoots: i % 3 === 1 })),
    block: () => { row(Math.min(6, wide(34)), 'fighter', 38, { shoots: true }); row(Math.min(6, wide(34)), 'scout', 62); },
    dive: () => times(11, 34, (i) => add('wasp', { move: 'dive', x: lx(rnd(.08, .92)) })),
    tanks: () => { times(3, 70, (i) => add('tank', { move: 'march', x: lx(.25 + i * .25), shoots: true })); times(8, 20, (i) => add('scout', { move: 'swoop', dir: i % 2 ? 1 : -1 }), 160); },
    mix: () => { row(Math.min(5, wide(38)), 'fighter', 44, { shoots: true }); times(9, 38, () => add('wasp', { move: 'dive', x: lx(rnd(.08, .92)) }), 120); },
    rocks: () => { times(12, 42, (i) => add('rock', { move: 'fall', x: lx(rnd(.05, .95)), vx: rnd(-.4, .4), vy: rnd(.7, 1.2) })); times(6, 60, (i) => add('scout', { move: 'swoop', dir: i % 2 ? 1 : -1, shoots: true }), 60); },
    spit: () => { row(Math.min(5, wide(40)), 'spit', 40, { shoots: true }); times(6, 40, (i) => add('elite', { move: 'sine', cx: lx(.5), ph: i }), 150); },
    storm: () => { times(18, 17, () => add('wasp', { move: 'dive', x: lx(rnd(.05, .95)) })); times(2, 90, (i) => add('tank', { move: 'march', x: lx(.3 + i * .4), shoots: true }), 60); },
    boss: () => { const s = SECTORS[sector % 3]; App.banner(L('WARNING!', 'DİKKAT!'), s.bossName); App.beep([220, 165, 220, 165], .16, 'sawtooth'); at(130, () => { const b = add(s.boss, { move: s.boss, x: App.W / 2, y: -40, boss: true, trail: [] }); if (s.boss === 'worm') for (let i = 1; i <= 8; i++) add('seg', { move: 'seg', head: b, n: i, y: -60 }); }); }
  };
  const PLANS = [['snake', 'swoop', 'block', 'dive', 'tanks', 'mix', 'boss'], ['swoop', 'rocks', 'spit', 'dive', 'block', 'tanks', 'boss'], ['storm', 'spit', 'rocks', 'mix', 'snake', 'storm', 'boss']];

  function backdrop() {
    const s = SECTORS[sector % 3], w0 = App.W, h0 = App.H;
    sky = sheet(w0, h0, (c) => {
      s.sky.forEach((col, i) => {
        const top = Math.round(h0 * [0, .42, .78][i]);
        c.fillStyle = col; c.fillRect(0, top, w0, h0);
        // Dithered edge between two colours.
        if (i) for (let y = 0; y < 14; y++) for (let x = 0; x < w0; x++) if ((x * 7 + y * 13 + (x ^ y)) % 14 > y) { c.fillStyle = s.sky[i - 1]; c.fillRect(x, top + y, 1, 1); }
      });
    });
    const r = Math.round(Math.min(w0, h0) * .19);
    planet = sheet(r * 4, r * 2 + 8, (c, w, h) => {
      const x = w >> 1, y = h >> 1;
      blob(c, x, y, r, r, s.planet[2]);
      c.save(); c.globalCompositeOperation = 'source-atop';
      blob(c, x - r * .22, y - r * .2, r, r, s.planet[0]);
      for (const [a, b, k] of [[-.4, -.5, .3], [.2, -.1, .2], [-.5, .25, .17], [.05, .5, .22]]) blob(c, x + a * r, y + b * r, r * k * 1.7, r * k * .6, s.planet[1]);
      c.restore();
      for (let i = 0; i < 900; i++) { const a = i / 900 * 6.283, yy = Math.sin(a), px = x + Math.cos(a) * r * 1.65; if (yy < 0 && Math.abs(px - x) < r * .98) continue; c.fillStyle = s.ring; c.fillRect(Math.round(px), Math.round(y + yy * r * .3 + Math.cos(a) * r * .2), 2, 1); }
    });
    stars_ = Array.from({ length: Math.round(w0 * h0 / 420) }, () => { const z = Math.random(); return { x: rnd(0, w0), y: rnd(0, h0), v: .12 + z * z * 1.3, c: z > .85 ? '#fff' : z > .5 ? '#a9bfe0' : '#5a6a9a' }; });
  }

  const maxHp = () => ship.hp + lvl('hp') + (perks.heal || 0), bombMax = () => 2 + lvl('bomb') + (ship.bombs || 0);
  const drones = () => (lvl('drone') ? 1 : 0) + (perks.drone || 0);
  function reset(demo) {
    auto = demo; sector = 0; score = 0; combo = 0; kills = 0; earned = 0; t = 0; perks = {}; record = false;
    me = { x: App.W / 2, y: App.H * .8, hp: 0, gun: demo ? 3 : 1 + lvl('gun'), shield: 0, safe: 60, rockets: demo ? 600 : 0, vx: 0, regen: 0 };
    me.hp = maxHp(); bombs = bombMax();
    startSector(); if (demo) { wave = 2; W.block(); }
    if (!demo) buildHud();
  }
  function startSector() {
    foes = []; shots = []; bullets = []; missiles = []; drops = []; coins = []; beams = []; rings = []; queue = []; fx = Sparks(); wave = -1; waveT = 60; doneT = 0; drag = null; plan = PLANS[sector % 3];
    backdrop();
    App.banner(`${L('Sector', 'Sektör')} ${sector + 1}`, SECTORS[sector % 3].name);
  }
  function buildHud() {
    $('#hud').innerHTML = `<div class="col"><span class="big" id="u-score"></span><span class="chip" id="u-combo"></span></div><div class="boss" id="u-boss" hidden><span></span><i></i></div><div class="col r"><span class="hearts" id="u-hp"></span><span class="chip" id="u-coin">${COIN}<span></span></span><span class="chip" id="u-pow"></span></div>`;
    $('#bar').innerHTML = `<button class="bomb" id="u-bomb"><b></b><span>${L('Bomb', 'Bomba')}</span></button>`;
    $('#u-bomb').onpointerdown = (e) => { e.preventDefault(); bomb(); };
    $('#u-bomb').onclick = (e) => { if (!e.detail) bomb(); };
    hud = {}; showHud();
  }
  const mult = () => Math.min(5, 1 + Math.floor(combo / 10));
  function showHud() {
    const put = (id, v, f) => { if (hud[id] !== v) { hud[id] = v; f($('#' + id), v); } };
    put('u-score', String(score), (e, v) => { e.textContent = v; });
    put('u-combo', `x${mult()} · ${L('Wave', 'Dalga')} ${clamp(wave + 1, 1, plan.length)}/${plan.length}`, (e, v) => { e.textContent = v; });
    put('u-hp', me.hp * 100 + maxHp(), (e) => { e.innerHTML = Array.from({ length: maxHp() }, (_, i) => `<i class="${i < me.hp ? 'on' : ''}">${HEART}</i>`).join(''); });
    put('u-coin', earned, (e, v) => { e.lastChild.textContent = v; });
    put('u-pow', `${L('Gun', 'Silah')} ${me.gun}${me.shield ? ' · ' + DROPS.K[1] : ''}${me.rockets && !perks.rocket ? ` · ${DROPS.F[1]} ${Math.ceil(me.rockets / 60)}` : ''}`, (e, v) => { e.textContent = v; });
    put('u-bomb', bombs, (e, v) => { e.firstChild.textContent = v; e.disabled = !v; });
    const b = boss();
    put('u-boss', b ? Math.ceil(b.hp / b.max * 100) : -1, (e, v) => { e.hidden = v < 0; e.firstChild.textContent = SECTORS[sector % 3].bossName; e.lastChild.style.setProperty('--f', v + '%'); });
  }

  function shoot(x, y, a, v, big) { v *= perks.calm ? .72 : 1; if (bullets.length < 260) bullets.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, r: big ? 3 : 2 }); }
  const aim = (f) => Math.atan2(me.y - f.y, me.x - f.x);
  function bomb() {
    if (App.state !== 'play' || !bombs || doneT) return;
    bombs--; rings.push({ x: me.x, y: me.y, r: 4 }); App.shake = 24; me.safe = Math.max(me.safe, 50);
    App.beep([160, 110, 80, 50], .1, 'sawtooth', .06);
  }
  // Coins go to the hangar at once, so nothing is lost when the page closes.
  function bank() { if (score > saved.best) { saved.best = score; record = true; } saved.reach = Math.max(saved.reach, sector + 1); store(); }
  function hurt() {
    if (me.safe || doneT) return;
    if (auto) { me.safe = 60; fx.burst(me.x, me.y, ['#8fe3ff', '#fff'], 12); return; }
    if (me.shield) { me.shield = 0; me.regen = 0; me.safe = 50; App.beep([500, 300]); fx.burst(me.x, me.y, ['#8fe3ff', '#fff'], 20); return; }
    me.hp--; me.gun = Math.max(1, me.gun - 1); me.safe = 110; combo = 0; App.shake = 18;
    fx.burst(me.x, me.y, ['#ff4d3a', '#ffd257', '#fff'], 26, 2.4); App.beep([240, 160, 90], .09, 'sawtooth', .05);
    if (me.hp > 0) return;
    fx.burst(me.x, me.y, ['#fff', '#8fe3ff', '#ffb03a'], 60, 3.4, 3); bank();
    App.end(`<h1>${L('Ship down', 'Gemi düştü')}</h1><p class="score">${score}</p><p class="lead">${record ? L('New record!', 'Yeni rekor!') : L('Best', 'Rekor') + ' ' + saved.best}</p><p>${L(`You shot ${kills} beetles and earned ${earned} coins. Spend them in the hangar for a stronger start.`, `${kills} böcek vurdun, ${earned} altın kazandın. Hangarda harcarsan sonraki uçuşa daha güçlü başlarsın.`)}</p><div class="row"><button class="btn gold" data-do="hangar">${L('Hangar', 'Hangar')}</button><button class="btn" data-do="play">${L('Play again', 'Tekrar oyna')}</button>${MENU}</div>`, '', 'space');
  }
  function damage(f, n) {
    if (f.head) { f.hit = 5; damage(f.head, n * .6); return; }
    if (f.hp <= 0 || (f.boss && f.t < 90)) return;
    const crit = perks.crit && Math.random() < .25;
    f.hp -= crit ? n * 3 : n; if (!f.hit) f.hit = f.boss ? 9 : 5; if (crit) fx.burst(f.x, f.y, ['#ffd257'], 4, 1.5);
    if (f.hp > 0) return;
    const k = KIND[f.kind], pts = k.pts * mult(), big = f.kind === 'tank' || f.kind === 'rock';
    kills++; combo++; score += pts;
    fx.burst(f.x, f.y, [...k.c, '#fff'], f.boss ? 140 : big ? 34 : 14, f.boss ? 4 : 2.2, f.boss ? 3 : 2);
    if (f.kind !== 'scout') rings.push({ x: f.x, y: f.y, r: 2, max: f.boss ? 90 : big ? 24 : 13, soft: true });
    if (f.kind !== 'pebble' && (f.kind !== 'scout' || kills % 4 === 0)) App.pop(f.x, f.y, '+' + pts, big || f.kind === 'elite' ? 'gold' : '');
    App.beep([f.kind === 'scout' ? 300 : 180], .12, 'sawtooth');
    if (!auto) for (let i = 0; i < k.coins; i++) coins.push({ x: f.x, y: f.y, vx: rnd(-1.4, 1.4), vy: rnd(-2, .2), t: 0 });
    if (f.kind === 'rock') for (const m of [-1, 0, 1]) add('pebble', { move: 'fall', x: f.x + m * 6, y: f.y, vx: m * .8 + rnd(-.2, .2), vy: rnd(.5, 1.3) });
    if (f.boss) {
      bullets = []; beams = []; doneT = 1; App.shake = 50; foes.forEach((o) => { if (o !== f) { o.gone = true; fx.burst(o.x, o.y, KIND[o.kind].c, 12); } }); App.pop(f.x, f.y, '+' + pts, 'bigp');
      App.beep([200, 150, 110, 80, 60, 523, 659, 784, 1047], .12, 'square', .06);
    } else if (f.kind === 'tank' || f.kind === 'elite' || kills % 12 === 0) drop(f);
  }
  function drop(f) {
    const pool = me.gun < 4 ? ['P', 'P', 'K', 'F'] : ['K', 'F', 'F', 'B'];
    if (me.hp < maxHp()) pool.push('C', 'C');
    drops.push({ x: f.x, y: f.y, k: pool[Math.floor(Math.random() * pool.length)], t: 0 });
  }
  function take(d) {
    if (d.k === 'P') me.gun = Math.min(4, me.gun + 1); else if (d.k === 'K') me.shield = 1; else if (d.k === 'C') me.hp = Math.min(maxHp(), me.hp + 1); else if (d.k === 'B') bombs = Math.min(bombMax() + 1, bombs + 1); else me.rockets = 720;
    score += 100; App.pop(d.x, d.y, DROPS[d.k][1], 'gold'); App.beep([523, 784, 1047], .06); fx.burst(d.x, d.y, [DROPS[d.k][0], '#fff'], 14);
  }

  function steer() {
    if (auto || pilot) {
      // The menu's demo pilot: go under the nearest beetle, keep away from bullets.
      const f = foes.filter((o) => o.y > 0 && o.y < me.y - 20).sort((a, b) => b.y - a.y)[0];
      let want = f ? f.x : App.W / 2 + Math.sin(t / 60) * App.W * .3;
      for (const b of [...bullets, ...foes]) if (Math.abs(b.x - me.x) < 14 && me.y - b.y < 50 && me.y > b.y) want = me.x + (b.x > me.x ? -30 : 30);
      for (const b of beams) if (Math.abs(b.x - me.x) < 16) want = me.x + (b.x > me.x ? -30 : 30);
      me.vx += (clamp((want - me.x) / 12, -2, 2) - me.vx) * .2; me.x += me.vx;
    } else {
      const k = App.keys, x = (k.ArrowRight || k.KeyD ? 1 : 0) - (k.ArrowLeft || k.KeyA ? 1 : 0), y = (k.ArrowDown || k.KeyS ? 1 : 0) - (k.ArrowUp || k.KeyW ? 1 : 0), n = (x && y ? .72 : 1) * ship.speed;
      if (drag && drag.go) { const dx = drag.x - me.x, dy = drag.y - me.y, d = Math.hypot(dx, dy), v = Math.min(d, (drag.mouse ? 3.2 : 7) * ship.speed); if (d > .5) { me.x += dx / d * v; me.y += dy / d * v; } me.vx = clamp(dx, -2, 2); }
      if (x || y) { me.x += x * 2.5 * n; me.y += y * 2.2 * n; if (drag) drag.go = false; me.vx = x * 2; } else if (!drag?.go) me.vx *= .8;
    }
    me.x = clamp(me.x, 9, App.W - 9); me.y = clamp(me.y, App.H * .3, App.H - 16);
  }
  const wing = (i) => ({ x: me.x + (i % 2 ? 1 : -1) * (17 + (i >> 1) * 11), y: me.y + 5 + (i >> 1) * 5 + Math.sin(t * .08 + i * 2) * 2 });
  function fire() {
    const g = me.gun, s = (x, y, a = 0, dmg = 1) => shots.push({ x, y, vx: Math.sin(a) * 5, vy: -Math.cos(a) * 5, dmg, pass: perks.pierce || 0 });
    if (t % ship.rate === 0) {
      const y = me.y - 8;
      if (g === 1) s(me.x, y); else if (g === 2) { s(me.x - 4, y); s(me.x + 4, y); } else { s(me.x, y); s(me.x - 5, y, -.12); s(me.x + 5, y, .12); if (g > 3) { s(me.x - 7, y, -.28); s(me.x + 7, y, .28); } }
      if (perks.wide) { s(me.x - 8, y + 6, -.5); s(me.x + 8, y + 6, .5); }
      App.beep([900], .04, 'square', .012);
    }
    for (let i = 0; i < drones(); i++) if ((t + i * 7) % (26 - lvl('drone') * 4) === 0) { const d = wing(i); s(d.x, d.y - 5); }
    if (perks.rocket || (me.rockets && me.rockets--)) if (t % 32 === 0 && foes.length) for (const m of [-1, 1]) missiles.push({ x: me.x + m * 7, y: me.y, a: -Math.PI / 2 + m * .7, t: 0 });
    if (perks.shield && !me.shield && ++me.regen > 900) { me.shield = 1; me.regen = 0; App.beep([600, 900], .06, 'sine'); }
  }
  function moveFoe(f) {
    f.t++;
    const w = App.W, h = App.H, l = lane();
    if (f.move === 'sine') { f.y = -14 + f.t * .75; f.x = clamp(f.cx + Math.sin(f.t * .045 + f.ph) * l * .17, 8, w - 8); }
    else if (f.move === 'swoop') { const p = f.t / 210; f.x = w / 2 - f.dir * Math.cos(p * Math.PI) * (l / 2 + 16); f.y = 24 + Math.sin(p * Math.PI) * h * .42; if (p > 1) f.gone = true; }
    else if (f.move === 'hold') {
      f.x += (f.tx + Math.sin(f.t * .025) * 12 - f.x) * .05; f.y += (f.ty + Math.sin(f.t * .05 + f.tx) * 3 - f.y) * .05;
      if (f.t > 620) f.ty += 1.4;
    } else if (f.move === 'dive') {
      if (f.t < 45) f.y += (34 - f.y) * .09; else if (f.t === 45) { const a = aim(f); f.vx = Math.cos(a) * 2.5; f.vy = Math.max(1.4, Math.sin(a) * 2.5); } else { f.x += f.vx; f.y += f.vy; }
    } else if (f.move === 'march') { f.y += f.y < h * .3 ? .4 : .14; f.x += Math.sin(f.t * .02) * .4; }
    else if (f.move === 'fall') { f.x += f.vx; f.y += f.vy; if (f.x < 6 || f.x > w - 6) f.vx *= -1; }
    else if (f.move === 'seg') { const p = f.head.trail[f.n * 9]; if (p) [f.x, f.y] = p; if (f.head.hp <= 0) f.gone = true; if (f.head.t > 150 && (f.head.t + f.n * 37) % 260 === 0) shoot(f.x, f.y, aim(f), 1.1); return; }
    else if (f.boss) { bossMove(f); return; }
    if (f.y > h + 16) f.gone = true;
    if (f.shoots && f.y > 10 && f.y < h * .6 && (f.t + Math.round(f.ph || f.tx || 0)) % (f.kind === 'tank' ? 85 : f.kind === 'spit' ? 130 : 110) === 60) {
      if (f.kind === 'tank') for (let i = -1; i <= 1; i++) shoot(f.x, f.y + 6, Math.PI / 2 + i * .4, 1.1);
      else if (f.kind === 'spit') for (let i = 0; i < 8; i++) shoot(f.x, f.y, i * .785 + f.t, .9);
      else shoot(f.x, f.y + 5, aim(f), 1.25);
    }
  }
  function bossMove(f) {
    const w = App.W, l = lane(), y0 = 48 + low(), rage = f.hp < f.max * .45, s = f.t - 90, p = Math.floor(s / 230) % 3, k = s % 230;
    if (f.kind === 'worm') { // Winds across the screen with its body behind it.
      const a = f.t * (rage ? .021 : .016), g = Math.min(1, f.t / 160);
      f.x = w / 2 + Math.sin(a) * (l / 2 - 20); f.y = -30 * (1 - g) + g * (y0 + 18 + Math.sin(a * 2.3) * App.H * .15);
      f.trail.unshift([f.x, f.y]); if (f.trail.length > 90) f.trail.pop();
      if (s > 60 && s % (rage ? 70 : 100) === 0) { for (let i = 0; i < 10; i++) shoot(f.x, f.y, i * .628 + s, 1.05, true); App.beep([140], .12); }
      if (s > 0 && s % 480 === 300) times(4, 20, () => add('wasp', { move: 'dive', x: lx(rnd(.1, .9)) }));
      if (s > 0 && s % 420 === 0) drop(f);
      return;
    }
    if (s < 0) { f.y += (y0 - f.y) * .05; return; }
    f.x = w / 2 + Math.sin(s * (rage ? .02 : .013)) * (l / 2 - 34); f.y = y0 + Math.sin(f.t * .03) * 6;
    if (f.kind === 'queen') {
      if (p === 0 && k % (rage ? 60 : 85) === 10) { const n = rage ? 4 : 3, gap = l / n, off = rnd(0, gap); for (let i = 0; i < n; i++) beams.push({ x: lx(0) + off + i * gap, t: 0 }); App.beep([1200, 900], .1, 'sine'); }
      if (p === 1 && k % 26 === 0) for (let i = 0; i < 12; i++) shoot(f.x, f.y + 8, i * .5236 + k * .02, i % 2 ? .85 : 1.2);
      if (p === 2 && k % 40 === 0) times(rage ? 3 : 2, 6, (i) => add('wasp', { move: 'dive', x: f.x + (i - 1) * 20, y: f.y }));
    } else {
      if (p === 0 && k % (rage ? 34 : 46) === 0) { const a = aim(f); for (let i = -2; i <= 2; i++) shoot(f.x, f.y + 16, a + i * .24, 1.35, true); App.beep([160], .1); }
      if (p === 1 && k % 7 === 0 && k < 190) for (let i = 0; i < (rage ? 3 : 2); i++) shoot(f.x, f.y + 10, k * .055 + i * 6.283 / (rage ? 3 : 2), 1.05);
      if (p === 2 && k % 50 === 0) { add('wasp', { move: 'dive', x: f.x - 22, y: f.y }); add('wasp', { move: 'dive', x: f.x + 22, y: f.y }); }
    }
    if (k === 0 && s > 10 && Math.random() < .7) drop(f);
  }

  function update() {
    t++;
    for (const s of stars_) { s.y += s.v * (doneT > 90 ? 5 : 1); if (s.y > App.H) { s.y = 0; s.x = rnd(0, App.W); } }
    fx.update();
    rings = rings.filter((r) => {
      r.r += r.soft ? 1.6 : 4.5;
      if (!r.soft) { bullets = bullets.filter((b) => Math.hypot(b.x - r.x, b.y - r.y) > r.r); for (const f of [...foes]) if (!f.head && !f.bombed?.has(r) && Math.hypot(f.x - r.x, f.y - r.y) < r.r) { (f.bombed ||= new Set()).add(r); damage(f, 25); } }
      return r.r < (r.max || Math.hypot(App.W, App.H));
    });
    if (App.state === 'over') { for (const b of bullets) { b.x += b.vx; b.y += b.vy; } return; }
    if (me.safe) me.safe--;
    const reach = doneT ? 999 : 30 + lvl('magnet') * 22;
    for (const o of coins) {
      o.t++; o.vy = Math.min(.9, o.vy + .06); o.vx *= .96; const d = Math.hypot(o.x - me.x, o.y - me.y);
      if (d < reach && o.t > 14) { o.x += (me.x - o.x) * .16; o.y += (me.y - o.y) * .16; } else { o.x = clamp(o.x + o.vx, 4, App.W - 4); o.y += o.vy; }
      if (d < 10) { o.dead = true; const n = perks.coins ? 2 : 1; earned += n; saved.coins += n; App.beep([1300], .05, 'square', .015); }
    }
    coins = coins.filter((o) => !o.dead && o.y < App.H + 8);
    if (doneT) {
      doneT++; foes = [];
      if (doneT > 90) me.y -= 3; if (doneT % 9 === 0 && doneT < 80) fx.burst(rnd(30, App.W - 30), rnd(20, 90), ['#ffd257', '#ff4d3a', '#fff'], 24, 2.8, 3);
      if (doneT === 190) cleared();
      return;
    }
    steer(); fire();
    if (waveT > 0 && --waveT === 0) W[plan[++wave]]();
    for (const q of [...queue]) if (q.delay-- <= 0) { q.fn(); q.done = true; }
    queue = queue.filter((q) => !q.done);
    if (!queue.length && !foes.length && !waveT) { if (auto && wave > 4) wave = -1; waveT = 70; if (!auto && wave >= 0 && wave < plan.length - 1) drop({ x: lx(.5), y: 20 + low() }); }
    for (const f of foes) { moveFoe(f); if (f.hit) f.hit--; if (!f.gone && f.hp > 0 && Math.abs(f.x - me.x) < f.img.width * .38 + 4 && Math.abs(f.y - me.y) < f.img.height * .38 + 5) { hurt(); if (!f.boss && !f.head) damage(f, 8); } }
    for (const s of shots) {
      s.x += s.vx; s.y += s.vy;
      for (const f of foes) if (f.hp > 0 && s.last !== f && Math.abs(f.x - s.x) < f.img.width / 2 + 1 && Math.abs(f.y - s.y) < f.img.height / 2 + 1) { s.last = f; if (s.pass-- <= 0) s.dead = true; damage(f, s.dmg); fx.burst(s.x, s.y, ['#fff', '#8fe3ff'], 2, 1, 1); break; }
    }
    for (const m of missiles) {
      m.t++;
      const f = foes.filter((o) => o.hp > 0 && o.y > -10).sort((a, b) => Math.hypot(a.x - m.x, a.y - m.y) - Math.hypot(b.x - m.x, b.y - m.y))[0];
      if (f && m.t > 8) { let d = Math.atan2(f.y - m.y, f.x - m.x) - m.a; d = Math.atan2(Math.sin(d), Math.cos(d)); m.a += clamp(d, -.14, .14); }
      m.x += Math.cos(m.a) * 2.9; m.y += Math.sin(m.a) * 2.9;
      if (t % 2) fx.burst(m.x, m.y, ['#ffb03a', '#8398b3'], 1, .3, 1);
      if (f && Math.abs(f.x - m.x) < f.img.width / 2 && Math.abs(f.y - m.y) < f.img.height / 2) { m.dead = true; damage(f, 4); fx.burst(m.x, m.y, ['#ffb03a', '#fff'], 8); }
      if (m.t > 200) m.dead = true;
    }
    for (const b of bullets) { b.x += b.vx; b.y += b.vy; if (!b.dead && Math.abs(b.x - me.x) < b.r + 1.5 && Math.abs(b.y - me.y) < b.r + 3) { b.dead = true; hurt(); } }
    beams = beams.filter((b) => { b.t++; if (b.t === 55) { App.shake = 10; App.beep([90], .3, 'sawtooth', .05); } if (b.t > 55 && Math.abs(b.x - me.x) < 9) hurt(); return b.t < 95; });
    for (const d of drops) { d.t++; d.y += .55; d.x = clamp(d.x + Math.sin(d.t * .05) * .5, 8, App.W - 8); const r = Math.hypot(d.x - me.x, d.y - me.y); if (r < 34 + lvl('magnet') * 12) { d.x += (me.x - d.x) * .12; d.y += (me.y - d.y) * .12; } if (r < 13) { d.dead = true; if (auto) me.gun = 3; else take(d); } }
    const inside = (o) => !o.dead && o.x > -12 && o.x < App.W + 12 && o.y > -12 && o.y < App.H + 12;
    foes = foes.filter((f) => f.hp > 0 && !f.gone); shots = shots.filter(inside); bullets = bullets.filter(inside); missiles = missiles.filter((m) => !m.dead); drops = drops.filter(inside);
  }

  /* ---------- Panels ---------- */
  const paint = (name, img, zoom = 3) => { const c = $(`#panel [data-pic="${name}"]`); if (!c) return; c.width = img.width; c.height = img.height; c.style.width = img.width * zoom + 'px'; c.getContext('2d').drawImage(img, 0, 0); };
  const purse = () => `<span class="purse">${COIN}${saved.coins}</span>`;
  function cleared() {
    if (auto) { startSector(); me.y = App.H * .8; return; }
    sector++; bank();
    const left = Object.keys(PERKS).filter((k) => !perks[k] || k === 'drone' || k === 'heal');
    offer = []; while (offer.length < 3) offer.push(left.splice(Math.floor(Math.random() * left.length), 1)[0]);
    App.end(`<h1>${L('Sector clear!', 'Sektör temiz!')}</h1><p class="lead">${L('Score', 'Skor')} ${score}. ${L('Pick a power for this flight.', 'Bu uçuş için bir güç seç.')}</p><div class="picks">${offer.map((k) => `<button class="pick" data-do="perk" data-k="${k}"><canvas data-pic="${k}"></canvas><b>${PERKS[k][1]}</b>${PERKS[k][2]}</button>`).join('')}</div>`, 'wide');
    for (const k of offer) paint(k, badge(PERKS[k][0], '#ffd257'), 4);
  }
  function hangar(from) {
    const flying = from === 'run';
    App.panel(`<h1>${L('Hangar', 'Hangar')}</h1>${purse()}<div class="list">${Object.entries(UPGRADES).map(([k, [name, text]]) => { const n = lvl(k), p = PRICE[n]; return `<div><span><b>${name}</b>${text}</span><span class="dots">${[0, 1, 2].map((i) => `<i class="${i < n ? 'on' : ''}"></i>`).join('')}</span><button class="btn gold" data-do="buy" data-k="${k}" data-from="${from}" ${p === undefined || saved.coins < p ? 'disabled' : ''}>${p === undefined ? L('Full', 'Tam') : p}</button></div>`; }).join('')}</div><div class="row">${flying ? `<button class="btn gold" data-do="next">${L('Next sector', 'Sonraki sektör')}</button>` : `<button class="btn gold" data-do="play">${L('Play', 'Oyna')}</button>${MENU}`}</div>`, 'wide');
  }
  function menu() {
    App.panel(`<h1>${App.cur.title}</h1><p class="lead">${L('Clear the waves, beat the boss, grow stronger.', 'Dalgaları geç, devi yen, gemini güçlendir.')}</p>
      <div class="picks">${SHIPS.map((s) => { const open = s.from <= saved.reach; return `<button class="pick" data-do="ship" data-k="${s.id}" aria-pressed="${s === ship}" ${open ? '' : 'disabled'}><canvas data-pic="${s.id}"></canvas><b>${s.name}</b>${open ? s.text : L(`Reach sector ${s.from}`, `${s.from}. sektöre ulaş`)}</button>`; }).join('')}</div>
      <div class="row"><button class="btn gold" data-do="play">${L('Play', 'Oyna')}</button><button class="btn" data-do="hangar">${L('Hangar', 'Hangar')}</button>${SCORES}</div>${saved.best ? `<p class="lead">${L('Best', 'Rekor')} ${saved.best}</p>` : ''}
      <p>${touch ? L('Drag your finger: the ship follows and shoots by itself. Tap Bomb when it gets tight.', 'Parmağını sürükle, gemi seni izler ve kendi ateş eder. Sıkışınca Bomba düğmesine bas.') : L('Fly with the mouse or the arrow keys, the ship shoots by itself. Space drops a bomb.', 'Fareyle ya da ok tuşlarıyla uç, gemi kendi ateş eder. Boşluk tuşu bomba atar.')}</p>`, 'side');
    for (const s of SHIPS) paint(s.id, s.img);
  }

  function draw(c) {
    const put = (img, x, y) => c.drawImage(img, Math.round(x - img.width / 2), Math.round(y - img.height / 2));
    c.drawImage(sky, 0, 0);
    for (const s of stars_) if (s.v < .5) { c.fillStyle = s.c; c.fillRect(s.x | 0, s.y | 0, 1, 1); }
    put(planet, App.W * .8, App.H * .3 + (t * .02) % (App.H * .5));
    for (const s of stars_) if (s.v >= .5) { c.fillStyle = s.c; c.fillRect(s.x | 0, s.y | 0, 1, doneT > 90 ? 9 : s.v > 1 ? 3 : 2); }
    for (const b of beams) {
      const x = Math.round(b.x);
      if (b.t < 55) { c.fillStyle = b.t >> 2 & 1 ? '#ff4d6a' : '#ffd9df'; for (let y = 0; y < App.H; y += 6) c.fillRect(x, y, 1, 3); } else { c.fillStyle = '#ff7a3d'; c.fillRect(x - 6, 0, 13, App.H); c.fillStyle = '#ffd257'; c.fillRect(x - 4, 0, 9, App.H); c.fillStyle = '#fff'; c.fillRect(x - 1 - (b.t & 1), 0, 3 + 2 * (b.t & 1), App.H); }
    }
    for (const r of rings) { ring(c, r.x, r.y, r.r, '#fff'); ring(c, r.x, r.y, r.r - 2, r.soft ? '#ffb03a' : '#8fe3ff'); if (!r.soft) ring(c, r.x, r.y, r.r - 4, '#4aa3df'); }
    for (const o of coins) { const w = [5, 3, 1, 3][o.t >> 3 & 3], x = Math.round(o.x), y = Math.round(o.y); c.fillStyle = '#c46a1a'; c.fillRect(x - (w >> 1), y - 2, w, 6); c.fillStyle = '#ffd257'; c.fillRect(x - (w >> 1), y - 2, w, 5); }
    for (const d of drops) put(chip[d.k], d.x, d.y + (d.t >> 4 & 1));
    for (const s of shots) { c.fillStyle = '#4aa3df'; c.fillRect(Math.round(s.x) - 1, Math.round(s.y) - 2, 3, 6); c.fillStyle = '#fff'; c.fillRect(Math.round(s.x), Math.round(s.y) - 3, 1, 6); }
    for (const m of missiles) { line(c, m.x, m.y, m.x - Math.cos(m.a) * 5, m.y - Math.sin(m.a) * 5, '#fff', 2); c.fillStyle = '#e8503a'; c.fillRect(Math.round(m.x), Math.round(m.y), 2, 2); }
    for (const f of [...foes].reverse()) {
      put(f.hit > (f.boss ? 7 : 2) ? FLASH[f.kind] : f.img, f.x, f.y + (f.boss || f.head ? 0 : (t + f.x | 0) >> 3 & 1));
      if (f.kind === 'tank' && f.hp < f.max) { const x = f.x | 0, y = f.y | 0; c.fillStyle = PAL.K; c.fillRect(x - 9, y - 13, 18, 3); c.fillStyle = PAL.T; c.fillRect(x - 8, y - 12, 16 * clamp(f.hp / f.max, 0, 1), 1); }
    }
    for (const b of bullets) { blob(c, b.x, b.y, b.r, b.r, '#ff4d6a'); blob(c, b.x, b.y, b.r - 1, b.r - 1, '#ffd9df'); }
    fx.draw(c);
    if (me.hp > 0 && !(me.safe && me.safe >> 2 & 1)) {
      const x = Math.round(me.x), y = Math.round(me.y), fl = 3 + (t >> 1) % 4;
      c.fillStyle = '#ff7a3d'; c.fillRect(x - 2, y + 7, 5, fl); c.fillStyle = '#ffd257'; c.fillRect(x - 1, y + 7, 3, fl + 1); c.fillStyle = '#fff'; c.fillRect(x, y + 7, 1, fl - 1);
      if (Math.abs(me.vx) > .6) c.drawImage(ship.img, x - 6, y - 7, 13, ship.img.height); else put(ship.img, me.x, me.y); // Banking: a little narrower.
      for (let i = 0; i < drones(); i++) { const d = wing(i), a = Math.round(d.x), b = Math.round(d.y); c.fillStyle = PAL.K; c.fillRect(a - 3, b - 3, 7, 6); c.fillStyle = PAL.C; c.fillRect(a - 2, b - 2, 5, 4); c.fillStyle = '#fff'; c.fillRect(a - 1, b - 2, 2, 2); c.fillStyle = '#ff7a3d'; c.fillRect(a - 1, b + 3, 3, 1 + (t >> 2 & 1)); }
      if (me.shield) ring(c, x, y, 12, t & 4 ? '#8fe3ff' : '#fff', 3);
    }
    if (App.state !== 'idle') showHud();
  }
  return {
    title: L('Space battle', 'Uzay savaşı'), reset, update, draw, menu,
    boards: () => [{ id: 'space', show: String, best: saved.best }],
    act(d, data) {
      if (d === 'ship') { ship = SHIPS.find((s) => s.id === data.k); saved.ship = ship.id; store(); menu(); }
      else if (d === 'hangar') hangar('menu');
      else if (d === 'buy') { const p = PRICE[lvl(data.k)]; if (saved.coins < p) return; saved.coins -= p; saved.up[data.k] = lvl(data.k) + 1; if (data.k === 'hp') me.hp = Math.min(maxHp(), me.hp + 1); if (data.k === 'gun') me.gun = Math.min(4, me.gun + 1); store(); App.beep([523, 784, 1047], .06); hangar(data.from); }
      else if (d === 'perk') { perks[data.k] = (perks[data.k] || 0) + 1; if (data.k === 'heal') me.hp = maxHp(); hangar('run'); }
      else if (d === 'next') { me.hp = Math.min(maxHp(), me.hp + 1); me.x = App.W / 2; me.y = App.H * .8; me.safe = 90; bombs = Math.max(bombs, bombMax()); startSector(); App.go(); }
    },
    fit: (w, h) => clamp(Math.sqrt(w * h / 58000), 1.8, 7),
    resized() { if (me) { me.x = clamp(me.x, 9, App.W - 9); me.y = clamp(me.y, 20, App.H - 16); backdrop(); } },
    key(code) { if (code === 'Space' || code === 'KeyB') bomb(); },
    pointer(type, p) {
      if (type === 'down' || (type === 'move' && !p.touch)) {
        drag = p.touch ? { ox: me.x - p.x, oy: me.y - p.y, x: me.x, y: me.y, go: true, id: p.id } : { x: p.x, y: p.y, go: true, mouse: true };
      } else if (type === 'move' && drag && drag.id === p.id) {
        // The ship keeps its distance to the finger, so the hand never covers it.
        drag.x = clamp(p.x + drag.ox, 9, App.W - 9); drag.y = clamp(p.y + drag.oy, App.H * .3, App.H - 16); drag.ox = drag.x - p.x; drag.oy = drag.y - p.y;
      } else if ((type === 'up' || type === 'cancel') && p.touch && drag?.id === p.id) drag = null;
    },
    test: (o = {}) => { if ('pilot' in o) pilot = o.pilot; if ('sector' in o) { sector = o.sector; startSector(); } if ('wave' in o) { foes = []; queue = []; wave = o.wave - 1; waveT = 1; } if (o.perks) Object.assign(perks, o.perks); return { me, foes, wave, score, sector, bullets, beams, coins, earned, doneT, saved, bombs, perks, SHIPS }; }
  };
})();
