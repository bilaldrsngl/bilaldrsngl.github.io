'use strict';
/* Memory cards: four ways to play, two decks and three kinds of special pairs, with the site's hero cheering. */
App.games.memory = (() => {
  const PROJECTS = [
    ['dunya', L('MemoSphere: globe', 'MemoSphere: dünya')], ['bilet', L('BeBi: tickets', 'BeBi: biletler')], ['film', L('CineGalaxy: films', 'CineGalaxy: filmler')], ['snakee', 'SNAKEE'], ['koltuk', L('CineGalaxy: hall', 'CineGalaxy: salon')], ['avi', L('Skill hunt', 'Yetenek avı')],
    ['kesfet', L('MemoSphere: explore', 'MemoSphere: keşfet')], ['grafik', L('BeBi: charts', 'BeBi: analiz')], ['bufe', L('CineGalaxy: snacks', 'CineGalaxy: büfe')], ['fotograf', L('MemoSphere: photo', 'MemoSphere: fotoğraf')], ['analiz', L('CineGalaxy: charts', 'CineGalaxy: analiz')], ['panel', L('CineGalaxy: panel', 'CineGalaxy: panel')]
  ].map(([id, name]) => ({ id, name, css: `url(img/${id}.webp)` }));
  // Pictures from the other two games, on a coloured ground.
  const pixel = (id, name, img, ground, zoom = 1) => {
    const n = Math.round(Math.max(img.width, img.height) * 1.5 / zoom), k = Math.max(1, Math.floor(160 / n));
    const c = sheet(n * k, n * k, (x) => { x.imageSmoothingEnabled = false; x.fillStyle = ground; x.fillRect(0, 0, n * k, n * k); x.fillStyle = 'rgba(255,255,255,.14)'; for (let i = 0; i < 4; i++) x.fillRect(0, i * n * k / 4, n * k, n * k / 8); x.drawImage(img, Math.round((n - img.width) / 2) * k, Math.round((n - img.height) / 2 - n * .09) * k, img.width * k, img.height * k); });
    return { id, name, css: `url(${c.toDataURL()})` };
  };
  const art = App.games.tower.art;
  const WORLD = () => [
    pixel('hero', L('Hero', 'Kahraman'), ART.stand, '#8fc6ea'), pixel('beetle', L('Giant beetle', 'Dev böcek'), ART.boss, '#1a1f47'), pixel('queen', L('Hornet queen', 'Kraliçe arı'), ART.queen, '#2f6a9e'), pixel('castle', L('Castle', 'Kale'), art.castle, '#5da655'),
    pixel('worm', L('Centipede', 'Kırkayak'), ART.worm, '#5a1d38'), pixel('tesla', L('Tesla tower', 'Şimşek kulesi'), art.IMG.tesla[3], '#e2b877'), pixel('moth', L('Moth', 'Güve'), ART.fighter, '#2b3f66'), pixel('archer', L('Archer', 'Okçu'), art.IMG.archer[3], '#a9bccd'),
    pixel('cactus', L('Cactus', 'Kaktüs'), art.cactus, '#f0c977'), pixel('wasp', L('Wasp', 'Yaban arısı'), ART.wasp, '#3f8f4c'), pixel('shell', L('Shell beetle', 'Zırhlı böcek'), ART.tank, '#e8b48f'), pixel('rock', L('Asteroid', 'Göktaşı'), ART.rock, '#10142e')
  ];
  const icon = (rows) => sprite(rows, { outline: true });
  const SPECIAL = [
    pixel('+eye', L('Eye', 'Göz'), icon(['...bbbb', '.bbWWWW', 'bWWWBBB', 'WWWBBKK', 'bWWWBBB', '.bbWWWW', '...bbbb']), '#dcbcff'),
    pixel('+star', L('Star', 'Yıldız'), icon(['....Y', '....Y', '...YY', 'YYYYY', '.YYYY', '..YYY', '..YYY', '.YYOO', '.OO..']), '#2b3f66'),
    pixel('+swirl', L('Swirl', 'Girdap'), sprite(['..VVVVV..', '.VL...LV.', 'VL.VVV.LV', 'V.VL.LV.V', 'V.V.VLV.V', 'V.VL...V.', 'VL.VVVVV.', '.VL......', '..VVVVV..'], { mirror: false, outline: true }), '#8fe3ff')
  ];
  const MODES = { solo: L('Classic', 'Klasik'), time: L('Time', 'Süreli'), robot: L('Robot', 'Robot'), duo: L('2 players', '2 kişi') };
  const ABOUT = {
    solo: L('Find all pairs in as few moves as you can.', 'Bütün eşleri en az hamleyle bul.'), time: L('Every pair adds seconds. Clear a board and a bigger one comes.', 'Her eş süre kazandırır. Masa bitince daha büyüğü gelir.'),
    robot: L('Take turns with a robot that remembers cards too. A pair gives another turn.', 'Kartları aklında tutan robotla sırayla oyna. Eş bulan bir daha oynar.'), duo: L('Two people on one screen. A pair gives another turn.', 'Aynı ekranda iki kişi. Eş bulan bir daha oynar.')
  };
  const SIZES = { easy: [L('Easy', 'Kolay'), 6, 0], normal: [L('Normal', 'Orta'), 8, 1], hard: [L('Hard', 'Zor'), 12, 3] };
  const MIND = { easy: .35, normal: .6, hard: .85 }; // How often the robot remembers a card it has seen
  const ROUNDS = [[4, 0], [6, 0], [8, 1], [10, 2], [12, 3]];
  const QUESTION = '<svg viewBox="0 0 8 10" aria-hidden="true"><path d="M2 0h4v1h1v1h1v3H7v1H5v1H3V5h1V4h1V2H3v2H0V2h1V1h1zM3 8h2v2H3z"/></svg>';
  const ROBOT = sprite(['....K', '....R', '..KKK', '.KGGG', '.KGWW', '.KGCK', '.KGWW', '.KGGG', '..KKK', '.gKgg', 'g.Kgg', 'g.KgY', 'd.Kgg', '..KKK', '..gg.', '..gg.', '.KKK.']);

  const saved = App.load('memory', { mode: 'solo', size: 'easy', deck: 'projects', best: {} });
  let demo, cards = [], open = [], moves, found, streak, time, peek, busy, after, hints, scene, t = 0, heroes, fx, ground, clouds, turn, points, round, total, mind, think, world;

  const versus = () => saved.mode === 'robot' || saved.mode === 'duo';
  const pairs = () => cards.length / 2;
  const shuffle = (list) => { for (let i = list.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [list[i], list[j]] = [list[j], list[i]]; } return list; };
  function reset(isDemo) {
    demo = isDemo; fx = Sparks(); moves = 0; streak = 0; hints = 2; turn = 0; points = [0, 0]; round = 0; total = 0; think = 0;
    time = saved.mode === 'time' && !demo ? 40 * 60 : 0;
    heroes = [{ img: 'hero', x: App.W * (versus() ? .3 : .15) }, ...(saved.mode === 'robot' ? [{ img: 'robot', x: App.W * .7 }] : saved.mode === 'duo' ? [{ img: 'friend', x: App.W * .7 }] : [])].map((h) => ({ ...h, to: h.x, y: 0, vy: 0, face: 1 }));
    deal();
  }
  function deal() {
    const [n, extra] = demo ? [6, 0] : saved.mode === 'time' ? ROUNDS[Math.min(round, 4)] : SIZES[saved.size].slice(1);
    open = []; found = 0; busy = 0; after = null; mind = new Map(); peek = demo ? 0 : 60 + n * (saved.mode === 'time' ? 9 : 14);
    if (saved.deck === 'world') world ||= WORLD();
    const base = saved.deck === 'world' ? world : PROJECTS, some = demo || n < 12 ? shuffle([...base]) : base;
    const deck = shuffle([...some.slice(0, n - extra), ...SPECIAL.slice(0, extra)].flatMap((c) => [c, c])), board = $('#board');
    board.innerHTML = deck.map(() => `<button type="button" class="card"><span><i>${QUESTION}</i><b><em></em></b></span></button>`).join('');
    cards = [...board.children].map((el, i) => {
      const card = { ...deck[i], el, i, up: false, done: false };
      dress(card); el.onclick = () => { if (saved.mode !== 'robot' || turn === 0) choose(card); };
      return card;
    });
    board.inert = demo; cards.forEach((c, i) => flip(c, demo ? i % 3 !== 1 : true));
    if (!demo) { hud(); App.banner(L('Remember!', 'Ezberle!'), saved.mode === 'time' ? `${L('Board', 'Masa')} ${round + 1}` : ''); }
    fitBoard();
  }
  function dress(card) { const b = card.el.querySelector('b'); b.style.backgroundImage = card.css; b.lastChild.textContent = card.name; b.style.imageRendering = card.css.startsWith('url(data') ? 'pixelated' : ''; }
  function fitBoard() {
    const w = App.W * App.scale, h = App.H * App.scale, n = cards.length, phone = w < 720, idle = App.state === 'idle' && !phone;
    const left = idle ? Math.min(560, w * .46) : 12, top = phone ? (versus() ? 64 : 56) : 62, low = (App.H - ground) * App.scale + 6, bw = w - left - 12, bh = h - top - low;
    let best = { c: 0 };
    for (let cols = 2; cols <= n; cols++) { if (n % cols) continue; const gap = phone ? 7 : 12, c = Math.floor(Math.min((bw - gap * (cols - 1)) / cols, (bh - gap * (n / cols - 1)) / (n / cols), 190)); if (c > best.c) best = { c, cols, gap }; }
    $('#board').style.cssText = `left:${left}px;top:${top}px;width:${bw}px;height:${bh}px;--c:${best.c}px;--gap:${best.gap}px;grid-template-columns:repeat(${best.cols},${best.c}px)`;
  }
  function flip(card, up) { card.up = up; card.el.classList.toggle('up', up); card.el.setAttribute('aria-label', up ? card.name : `${L('Closed card', 'Kapalı kart')} ${card.i + 1}`); }
  const centre = (card) => { const r = card.el.getBoundingClientRect(), s = $('#stage').getBoundingClientRect(); return [(r.left + r.width / 2 - s.left) / App.scale, (r.top + r.height / 2 - s.top) / App.scale]; };
  function settle(a, b) { a.done = b.done = true; found++; for (const c of [a, b]) { if (!c.up) flip(c, true); c.el.classList.add('done'); const [x, y] = centre(c); fx.burst(x, y, ['#ffd257', '#fff', '#7cc46a', '#e8503a'], 22, 3); } }
  function choose(card) {
    if (App.state !== 'play' || peek || busy || card.up || card.done) return;
    flip(card, true); open.push(card); mind.set(card.i, card.id); App.beep([520 + card.i * 14], .06, 'triangle', .06);
    heroes[turn].to = clamp(centre(card)[0], 10, App.W - 10);
    if (open.length < 2) return;
    moves++;
    const [a, b] = open; open = [];
    if (a.id === b.id) match(a, b); else miss(a, b);
    hud();
  }
  function match(a, b) {
    settle(a, b); streak++; points[turn]++; heroes[turn].vy = -2.6;
    const [x, y] = centre(b); let text = streak > 1 ? `${streak} ${L('in a row!', 'seri!')}` : L('Match!', 'Eşleşti!');
    App.beep([523, 659, 784, 1047].slice(0, 2 + Math.min(2, streak)), .08);
    // Later boards give less time.
    if (saved.mode === 'time') { const s = Math.max(1, 5 - round) + Math.min(2, streak - 1); time += s * 60; text = `+${s} ${L('sec', 'sn')}`; total++; }
    const left = cards.filter((c) => !c.done);
    if (a.id === '+star' && left.length) { // Finds one more pair by itself.
      const c = left.find((o) => !o.id.startsWith('+')) || left[0], d = left.find((o) => o !== c && o.id === c.id);
      settle(c, d); points[turn]++; if (saved.mode === 'time') total++; text = L('Star: a free pair!', 'Yıldız: bir eş bedava!');
    } else if (a.id === '+eye' && left.length) { busy = 90; left.forEach((c) => flip(c, true)); after = () => left.forEach((c) => { if (!c.done) flip(c, false); }); text = L('Eye: look quickly!', 'Göz: çabuk bak!'); }
    App.pop(x, y, text, 'bigp');
    if (found === pairs()) { busy = 65; after = cleared; }
  }
  function miss(a, b) {
    streak = 0; busy = 52; App.beep([220, 180], .09);
    for (const c of [a, b]) { c.el.classList.remove('no'); void c.el.offsetWidth; c.el.classList.add('no'); }
    after = () => {
      for (const c of [a, b]) { flip(c, false); c.el.classList.remove('no'); }
      if (a.id === '+swirl' || b.id === '+swirl') swirl();
      if (versus()) { turn = 1 - turn; think = 40; hud(); }
    };
  }
  // A missed swirl makes two closed cards trade places.
  function swirl() {
    const [a, b] = shuffle(cards.filter((c) => !c.done && !c.up)); if (!b) return;
    const keep = { id: a.id, name: a.name, css: a.css }; Object.assign(a, { id: b.id, name: b.name, css: b.css }); Object.assign(b, keep);
    mind.delete(a.i); mind.delete(b.i);
    busy = Math.max(busy, 24); after = () => { dress(a); dress(b); }; // After they have turned over
    for (const c of [a, b]) { c.el.classList.remove('no'); void c.el.offsetWidth; c.el.classList.add('no'); const [x, y] = centre(c); fx.burst(x, y, ['#b07be8', '#dcbcff', '#fff'], 30, 2.4); }
    const [x, y] = centre(a); App.pop(x, y, L('Swapped!', 'Yer değişti!'), 'bad'); App.beep([600, 400, 600], .07, 'sine');
  }
  function robot() {
    if (--think > 0) return;
    think = 46;
    const shut = cards.filter((c) => !c.done && !c.up), known = shut.filter((c) => mind.has(c.i) && Math.random() < MIND[saved.size]);
    let pick;
    if (open.length) pick = known.find((c) => c.id === open[0].id) || shuffle(shut.filter((c) => !mind.has(c.i)))[0];
    else pick = known.find((c) => known.some((o) => o !== c && o.id === c.id)) || shuffle(shut.filter((c) => !mind.has(c.i)))[0];
    choose(pick || shuffle(shut)[0]);
  }
  const clock = () => { const s = Math.ceil(time / 60); return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`; };
  const NAMES = () => (saved.mode === 'robot' ? [L('You', 'Sen'), 'Robot'] : [L('Player 1', '1. oyuncu'), L('Player 2', '2. oyuncu')]);
  function hud() {
    if (demo) return;
    const left = versus() ? NAMES().map((n, i) => `<span class="chip ${turn === i ? 'turn' : ''}">${n}: ${points[i]}</span>`).join('')
      : saved.mode === 'time' ? `<span class="chip" id="m-time">${clock()}</span><span class="chip">${L('Pairs', 'Eş')} ${total}</span><span class="chip">${L('Board', 'Masa')} ${round + 1}</span>`
        : `<span class="chip">${L('Pairs', 'Eş')} ${found}/${pairs()}</span><span class="chip">${L('Moves', 'Hamle')} ${moves}</span><span class="chip" id="m-time">${clock()}</span>`;
    $('#hud').innerHTML = `<div class="row" style="gap:8px;justify-content:start">${left}</div>${versus() ? '' : `<button class="chip" id="m-hint" style="pointer-events:auto;border:0;font:inherit;min-height:44px;background:#ffd257;color:#17202e" ${hints ? '' : 'disabled'}>${L('Hint', 'İpucu')} ${hints}</button>`}`;
    if ($('#m-hint')) $('#m-hint').onclick = () => { if (App.state !== 'play' || !hints || peek || busy) return; hints--; if (saved.mode === 'solo') moves += 2; peek = 55; cards.forEach((c) => flip(c, true)); hud(); };
  }
  function update() {
    t++; fx.update(.05);
    for (const h of heroes) {
      if (h.y < 0 || h.vy) { h.y += h.vy; h.vy += .15; if (h.y >= 0) { h.y = 0; h.vy = App.state === 'over' && h.happy ? -2 : 0; } }
      if (App.state === 'idle' && t % 200 === 0) h.to = rnd(20, App.W - 20);
      const d = h.to - h.x; h.walk = Math.abs(d) > 1.5; if (h.walk) { h.x += Math.sign(d) * 1.1; h.face = Math.sign(d); }
    }
    if (App.state !== 'play') return;
    if (peek) { if (--peek === 0) cards.forEach((c) => { if (!c.done && !open.includes(c)) flip(c, false); }); return; }
    if (busy) { if (--busy === 0) { const f = after; after = null; f?.(); } if (saved.mode !== 'solo' || busy) return; }
    if (saved.mode === 'time') { if (--time <= 0) { timeUp(); return; } if (time === 600) App.beep([880, 880], .1); } else time++;
    if (t % 20 === 0) { const e = $('#m-time'); if (e) { e.textContent = clock(); e.style.color = saved.mode === 'time' && time < 600 ? '#ff9d8a' : ''; } }
    if (saved.mode === 'robot' && turn === 1) robot();
  }
  const record = (key, value, lower) => { const old = saved.best[key]; if (old !== undefined && (lower ? value >= old : value <= old)) return false; saved.best[key] = value; App.save('memory', saved); return true; };
  const confetti = () => { App.beep([523, 659, 784, 1047, 784, 1047], .12); for (let i = 0; i < 6; i++) fx.burst(App.W * (i + 1) / 7, App.H * .3, ['#ffd257', '#e8503a', '#fff', '#8fe3ff'], 26, 3, 3); };
  const again = () => `<button class="btn gold" data-do="play">${L('Play again', 'Tekrar oyna')}</button>${MENU}`;
  function cleared() {
    if (saved.mode === 'time') { round++; time += 5 * 60; deal(); return; }
    if (versus()) {
      const w = points[0] === points[1] ? -1 : points[0] > points[1] ? 0 : 1, title = w < 0 ? L('A draw!', 'Berabere!') : saved.mode === 'robot' ? (w ? L('The robot won', 'Robot kazandı') : L('You beat the robot!', 'Robotu yendin!')) : L(`Player ${w + 1} won!`, `${w + 1}. oyuncu kazandı!`);
      if (w >= 0) { heroes[w].happy = true; heroes[w].vy = -2; } if (!(saved.mode === 'robot' && w === 1)) confetti();
      if (saved.mode === 'robot' && w === 0) { saved.best['wins-' + saved.size] = (saved.best['wins-' + saved.size] || 0) + 1; App.save('memory', saved); }
      App.end(`<h1>${title}</h1><p class="score">${points[0]} : ${points[1]}</p><p class="lead">${NAMES().join(' : ')}</p><div class="row">${again()}</div>`); return;
    }
    const n = pairs(), s = moves <= n * 1.6 ? 3 : moves <= n * 2.3 ? 2 : 1, rec = record('solo-' + saved.size, moves, true), next = { easy: 'normal', normal: 'hard' }[saved.size];
    heroes[0].happy = true; heroes[0].vy = -2; confetti();
    App.end(`<h1>${L('All found!', 'Hepsini buldun!')}</h1>${stars(s)}<p class="lead">${moves} ${L('moves', 'hamle')}, ${L('time', 'süre')} ${clock()}<br>${rec ? L('New record!', 'Yeni rekor!') : `${L('Best', 'Rekor')} ${saved.best['solo-' + saved.size]} ${L('moves', 'hamle')}`}</p><div class="row">${next ? `<button class="btn gold" data-do="size" data-k="${next}" data-go="1">${SIZES[next][0]}</button>` : ''}<button class="btn" data-do="play">${L('Play again', 'Tekrar oyna')}</button>${MENU}</div>`);
  }
  function timeUp() {
    time = 0; hud(); const rec = total > 0 && record('time', total); if (rec) confetti(); else App.beep([330, 262, 196], .14); cards.forEach((c) => flip(c, true));
    App.end(`<h1>${L('Time is up', 'Süre bitti')}</h1><p class="score">${total}</p><p class="lead">${L('pairs', 'eş')}. ${rec ? L('New record!', 'Yeni rekor!') : `${L('Best', 'Rekor')} ${saved.best.time || 0}`}</p><p>${L(`You reached board ${round + 1}.`, `${round + 1}. masaya ulaştın.`)}</p><div class="row">${again()}</div>`);
  }
  function backdrop() {
    ground = App.H - Math.max(13, Math.round(56 / App.scale));
    let seed = 9; const R = () => (seed = seed * 16807 % 2147483647) / 2147483647;
    const ridge = (base, waves) => { const ph = waves.map(() => R() * 2); return (x) => Math.round(base - waves.reduce((s, [h, w], i) => s + h * (1 - Math.abs((x / w + ph[i]) % 2 - 1)), 0)); };
    scene = sheet(App.W, App.H, (c, W, H) => {
      const box = (x, y, w, h, col) => { c.fillStyle = col; c.fillRect(x, y, w, h); };
      box(0, 0, W, H, '#8fc6ea'); ['#a4d1ee', '#b9dcf0', '#d9e6e4', '#fbe0ae'].forEach((col, i) => box(0, ground - 58 + i * 13, W, H, col));
      const far = ridge(ground - 16, [[34, 48], [9, 13], [2, 3]]), near = ridge(ground - 5, [[17, 28], [5, 8]]);
      for (let x = 0; x < W; x++) { const y = far(x); box(x, y, 1, H, '#6f8fb5'); const s = Math.round((ground - 38 - y) * .7 + R() * 2); if (s > 0) box(x, y, 1, s, '#fff'); }
      for (let x = 0; x < W; x++) box(x, near(x), 1, H, '#3f6b86');
      for (let x = 5; x < W; x += 9 + R() * 22 | 0) { const n = 7 + R() * 7 | 0; for (let i = 0; i < n; i++) box(x - (i >> 1), ground - n + i, 2 * (i >> 1) + 1, 1, '#1f4a4a'); }
      box(0, ground, W, H, '#2f7a4f'); box(0, ground, W, 1, '#7cc46a'); for (let i = 0; i < W / 4; i++) box(R() * W | 0, ground + 3 + R() * (H - ground - 3) | 0, 2, 1, '#25643f');
    });
    clouds = Array.from({ length: 4 }, (_, i) => ({ x: App.W * i / 4 + R() * 20, y: 8 + R() * App.H * .35 | 0, w: 14 + R() * 12 | 0 }));
  }
  // Player two is the same hero in a red shirt.
  const friend = {}; for (const k of ['stand', 'step', 'air']) friend[k] = sheet(ART[k].width, ART[k].height, (c, w) => { c.drawImage(ART[k], 0, 0); const d = c.getImageData(0, 0, w, 11); for (let i = 0; i < d.data.length; i += 4) if (d.data[i] === 255 && d.data[i + 2] === 255 && d.data[i + 3]) { d.data[i] = 232; d.data[i + 1] = 80; d.data[i + 2] = 58; } c.putImageData(d, 0, 0); });
  function draw(c) {
    c.drawImage(scene, 0, 0);
    for (const k of clouds) { const x = Math.round((k.x + t * .04) % (App.W + 60) - 40); c.fillStyle = '#fff'; c.fillRect(x, k.y + 3, k.w + 6, 3); c.fillRect(x + 3, k.y, k.w - 4, 4); }
    heroes.forEach((h, i) => {
      const pose = h.y < 0 ? 'air' : h.walk && t >> 3 & 1 ? 'step' : 'stand', img = h.img === 'robot' ? ROBOT : h.img === 'friend' ? friend[pose] : ART[pose], x = Math.round(h.x), y = Math.round(ground - img.height + h.y - (h.img === 'robot' && h.walk ? t >> 3 & 1 : 0));
      c.save(); if (h.face < 0) { c.translate(x + 5, y); c.scale(-1, 1); c.drawImage(img, 0, 0); } else c.drawImage(img, x - 4, y); c.restore();
      if (App.state === 'play' && versus() && turn === i) { const b = y - 7 + (t >> 4 & 1); c.fillStyle = PAL.K; c.fillRect(x - 3, b - 1, 7, 3); c.fillRect(x - 1, b + 1, 3, 3); c.fillStyle = PAL.Y; c.fillRect(x - 2, b, 5, 1); c.fillRect(x - 1, b + 1, 3, 1); c.fillRect(x, b + 2, 1, 1); }
    });
    fx.draw(c);
  }
  const seg = (what, list) => `<div class="seg">${list.map(([k, n]) => `<button type="button" data-do="${what}" data-k="${k}" aria-pressed="${saved[what] === k}">${n}</button>`).join('')}</div>`;
  function menu() {
    const b = saved.best, best = saved.mode === 'solo' && b['solo-' + saved.size] ? `${L('Best', 'Rekor')} ${b['solo-' + saved.size]} ${L('moves', 'hamle')}` : saved.mode === 'time' && b.time ? `${L('Best', 'Rekor')} ${b.time} ${L('pairs', 'eş')}` : saved.mode === 'robot' && b['wins-' + saved.size] ? L(`You beat it ${b['wins-' + saved.size]} times`, `Robotu ${b['wins-' + saved.size]} kez yendin`) : '';
    const extra = saved.mode === 'time' || SIZES[saved.size][2] ? L('Special pairs: the star finds a pair, the eye shows all cards, a missed swirl swaps two cards.', 'Özel eşler: yıldız bir eş bulur, göz bütün kartları gösterir, kaçırılan girdap iki kartın yerini değiştirir.') : '';
    App.panel(`<h1>${App.cur.title}</h1><div class="opts">${seg('mode', Object.entries(MODES))}<p>${ABOUT[saved.mode]}</p>${saved.mode === 'time' ? '' : seg('size', Object.entries(SIZES).map(([k, v]) => [k, v[0]]))}${seg('deck', [['projects', L('Projects', 'Projeler')], ['world', L('Game world', 'Oyun dünyası')]])}</div>
      <button class="btn gold" data-do="play">${L('Play', 'Oyna')}</button>${best ? `<p class="lead">${best}</p>` : ''}${extra ? `<p>${extra}</p>` : ''}`, 'side');
  }
  return {
    title: L('Memory cards', 'Hafıza kartları'), reset, update, draw, menu,
    act(d, data) { saved[d] = data.k; App.save('memory', saved); if (data.go) { App.play(); return; } reset(true); menu(); $(`#panel [data-do=${d}][data-k=${data.k}]`)?.focus(); },
    fit: (w) => (w < 720 ? 3 : 4),
    resized() { backdrop(); if (cards.length && $('#board').childElementCount) fitBoard(); },
    key(code) {
      // Arrow keys move between the cards; Enter or Space turns one.
      const step = { ArrowLeft: -1, ArrowRight: 1, ArrowUp: 'up', ArrowDown: 'down' }[code]; if (!step) return;
      const cols = getComputedStyle($('#board')).gridTemplateColumns.split(' ').length, now = cards.findIndex((k) => k.el === document.activeElement);
      cards[now < 0 ? 0 : clamp(now + (step === 'up' ? -cols : step === 'down' ? cols : step), 0, cards.length - 1)].el.focus();
    },
    test: () => ({ cards, choose, saved, points, turn, peek, busy, found, moves, total, round, time })
  };
})();
