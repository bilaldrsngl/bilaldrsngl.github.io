'use strict';
/* Tower defense: three maps, five towers with two final forms each, two spells and an endless mode. */
App.games.tower = (() => {
  const T = 16;
  // Corners of the roads on the wide maps; phones play the same maps turned on their side.
  const MAPS = [
    { name: L('Meadow', 'Çayır'), roads: [[[-1, 1], [3, 1], [3, 6], [7, 6], [7, 2], [11, 2], [11, 7], [13, 7]]], trees: [[1, 4], [5, 0], [9, 5], [13, 0], [0, 8], [13, 4], [5, 8]], hard: 1,
      grass: ['#7cc46a', '#74bb63', '#5da655'], blade: ['#5da655', '#93d67d'], road: ['#4c8f49', '#a8753f', '#e2b877', '#cf9f5c', '#f0cf96'], plant: 'tree' },
    { name: L('Desert', 'Çöl'), roads: [[[-1, 7], [2, 7], [2, 2], [6, 2], [6, 6], [10, 6], [10, 2], [13, 2]]], trees: [[0, 1], [4, 0], [8, 8], [12, 5], [4, 7], [13, 8], [8, 0]], hard: 1.12,
      grass: ['#f0c977', '#ebc16b', '#dcae58'], blade: ['#d9a850', '#f9de9f'], road: ['#c08f45', '#8a5a34', '#b57f4d', '#9c6a3c', '#cb9a68'], plant: 'cactus' },
    { name: L('Snow pass', 'Kar geçidi'), roads: [[[-1, 1], [5, 1], [5, 4], [9, 4], [9, 7], [13, 7]], [[-1, 7], [2, 7], [2, 4], [9, 4], [9, 7], [13, 7]]], trees: [[0, 4], [7, 2], [12, 1], [13, 3], [5, 7], [3, 2], [7, 8]], hard: 1.2,
      grass: ['#e6f1f8', '#dbe9f3', '#c3d9e8'], blade: ['#c3d9e8', '#ffffff'], road: ['#a9c4d8', '#7088a3', '#a9bccd', '#93a9bf', '#c6d5e2'], plant: 'pine' }
  ];
  const TOWERS = {
    archer: { name: L('Archer', 'Okçu'), cost: 50, range: 44, rate: 34, dmg: [4, 7, 12], text: L('fast and cheap', 'hızlı ve ucuz'), forms: [[L('Sniper', 'Keskin nişancı'), L('Very far, one heavy arrow', 'Çok uzağa tek ağır ok')], [L('Triple bow', 'Üçlü yay'), L('Three targets at once', 'Aynı anda üç hedef')]] },
    ice: { name: L('Ice', 'Buz'), cost: 70, range: 36, rate: 70, dmg: [2, 4, 7], text: L('slows everything around', 'çevresini yavaşlatır'), forms: [[L('Deep freeze', 'Dondurucu'), L('Freezes solid for a moment', 'Böcekleri bir an tam dondurur')], [L('Blizzard', 'Tipi'), L('Wide storm, triple damage', 'Geniş fırtına, üç kat hasar')]] },
    cannon: { name: L('Cannon', 'Top'), cost: 100, range: 50, rate: 92, dmg: [14, 24, 42], text: L('hits groups, not flyers', 'kalabalığı vurur, uçanı vuramaz'), ground: true, forms: [[L('Mortar', 'Havan'), L('Huge blast from far away', 'Uzaktan dev patlama')], [L('Cluster', 'Misket'), L('Four small extra blasts', 'Dört küçük ek patlama')]] },
    tesla: { name: L('Tesla', 'Şimşek'), cost: 130, range: 46, rate: 58, dmg: [8, 14, 24], text: L('jumps between beetles', 'böcekten böceğe sıçrar'), forms: [[L('Storm', 'Fırtına'), L('Jumps to nine beetles', 'Dokuz böceğe sıçrar')], [L('Overload', 'Aşırı yük'), L('Triple damage, few jumps', 'Üç kat hasar, az sıçrama')]] },
    mine: { name: L('Mine', 'Maden'), cost: 80, range: 0, rate: 0, dmg: [20, 35, 55], text: L('gold after every wave', 'her dalgada altın verir'), forms: [[L('Gold vein', 'Altın damarı'), L('110 gold per wave', 'Dalga başına 110 altın')], [L('Bank', 'Banka'), L('55 gold and 12% interest', '55 altın ve %12 faiz')]] }
  };
  const upCost = (w) => Math.round(TOWERS[w.type].cost * [.8, 1.5, 2.4][w.lv] / 5) * 5;
  const rangeOf = (w) => (w.type === 'mine' ? 0 : TOWERS[w.type].range + Math.min(w.lv, 2) * 6 + (w.form === 0 && (w.type === 'archer' || w.type === 'cannon') ? 34 : w.form === 1 && w.type === 'ice' ? 16 : 0));
  const AIMS = [L('First', 'İlk'), L('Strong', 'Güçlü'), L('Near', 'Yakın')];

  ART.healer = sprite(['.K...', '..K.W', '..WWW', '.WTWW', '.WKWW', 'WWWWR', 'GWWRR', 'WWWWR', '.GWWR', '..GGW', 'K..K.']);
  ART.sack = sprite(['...K..', '....KP', '..PPPP', '.PWWPP', '.PWKPP', 'PPRPPP', 'PPPPRP', 'PRPPPP', 'rPPRPP', '.rPPPR', '..rrrr', '.K..K.']);
  ART.mini = sprite(['K...', '.KPP', '.PWP', 'PPPR', '.PRR', 'K.K.']);
  ART.armor = sprite(['....K...', '.....K.g', '...GGGGG', '..GWWGGG', '.GGWKGGg', '.GGGGGGg', 'GGgGGGWg', 'GdGGGGGg', 'GGGGgGGg', '.dGGGGGg', '..ddGGGd', '.K..dddd', 'K..K....']);
  const FOES = {
    bug: { img: 'scout', hp: 16, v: .36, gold: 6, c: [PAL.R, PAL.r] }, wasp: { img: 'wasp', hp: 15, v: .5, gold: 7, c: [PAL.Y, PAL.K], air: true }, moth: { img: 'fighter', hp: 42, v: .42, gold: 11, c: [PAL.V, PAL.L] },
    shell: { img: 'tank', hp: 130, v: .24, gold: 22, c: [PAL.T, PAL.D] }, armor: { img: 'armor', hp: 70, v: .3, gold: 16, c: [PAL.G, PAL.g], armor: 5 }, healer: { img: 'healer', hp: 55, v: .32, gold: 16, c: ['#fff', PAL.R] },
    sack: { img: 'sack', hp: 60, v: .3, gold: 10, c: [PAL.P, PAL.R] }, mini: { img: 'mini', hp: 12, v: .62, gold: 2, c: [PAL.P] }, boss: { img: 'boss2', hp: 820, v: .17, gold: 150, c: [PAL.R, PAL.Y], lives: 5 }
  };
  const WAVES = [
    [['bug', 7, 46]], [['bug', 12, 34]], [['wasp', 6, 50], ['bug', 8, 30]], [['moth', 6, 56], ['bug', 10, 26]], [['sack', 4, 60], ['bug', 8, 24], ['boss', 1, 60]],
    [['armor', 6, 60], ['wasp', 10, 34]], [['shell', 5, 80], ['healer', 3, 50], ['bug', 12, 20]], [['sack', 8, 44], ['moth', 8, 34]], [['wasp', 16, 22], ['armor', 8, 40], ['healer', 4, 40]], [['moth', 12, 24], ['boss', 2, 220], ['shell', 6, 40]]
  ];
  // Waves after the tenth are drawn from a growing budget.
  const PRICE = { bug: 2, wasp: 3, moth: 5, armor: 7, healer: 7, sack: 8, shell: 10, boss: 60 };
  function endlessWave(n) {
    let left = 60 + (n - 10) * 16; const out = [];
    if (n % 5 === 0) { const k = 1 + Math.floor((n - 10) / 10); out.push(['boss', k, 160]); left -= k * 40; }
    const kinds = ['bug', 'wasp', 'moth', 'armor', 'healer', 'sack', 'shell'].sort(() => Math.random() - .5).slice(0, 3);
    for (const k of kinds) { const count = Math.min(26, Math.max(2, Math.round(left / 3 / PRICE[k]))); out.push([k, count, Math.max(13, Math.round(300 / count))]); }
    return out;
  }

  /* ---------- Pictures ---------- */
  const half = (rows) => sprite(rows.map((r) => r + r[r.length - 1]), { outline: true }); // 14 wide with an even middle
  const STONE = ['.WGGGG', '.GGGgG', '.GgGGG', '.GGGGg', '.GGgGG', 'WGGGGG', 'GGgGGG', 'gggggg', 'dddddd'];
  const WOOD = ['..sssM', '..Msss', '..sMss', '..sssM', '..Msss', '.WGGGG', '.GGgGG', '.gggGG', '.ddddd'];
  function towerImage(type, lv, form) {
    return sheet(20, 32, (c) => {
      const box = (X, Y, w, h, col) => { c.fillStyle = col; c.fillRect(X, Y, w, h); }, wood = type === 'archer' || type === 'mine';
      box(3, 27, 15, 4, 'rgba(23,32,46,.28)'); box(5, 30, 13, 1, 'rgba(23,32,46,.28)');
      if (type === 'mine') { // A hill with a door, a cart and gold on it.
        for (const [r, col] of [[9, PAL.K], [8, PAL.g]]) blob(c, 10, 22, r, r, col);
        blob(c, 8, 19, 5, 4, PAL.G); box(1, 25, 19, 6, 'rgba(0,0,0,0)'); c.clearRect(0, 29, 20, 3); box(1, 28, 19, 1, PAL.K);
        box(6, 19, 9, 10, PAL.K); box(7, 20, 7, 9, PAL.M); box(8, 21, 5, 8, '#2a1c12'); box(5, 18, 11, 2, PAL.s);
        for (let i = 0; i <= lv; i++) { const x = [15, 3, 13, 7][i], y = [25, 25, 14, 12][i]; box(x - 1, y - 1, 5, 5, PAL.K); box(x, y, 3, 3, PAL.Y); box(x, y, 1, 1, '#fff'); }
      } else {
        const base = half(wood ? WOOD : STONE); c.drawImage(base, 10 - Math.floor(base.width / 2), 19);
        box(2, 16, 16, 5, PAL.K); box(3, 17, 14, 3, wood ? PAL.s : PAL.W); box(3, 19, 14, 1, wood ? PAL.M : PAL.g);
      }
      if (type === 'archer') { // The site's hero is the archer.
        c.drawImage(ART.stand, 0, 0, 9, 9, 5, 7, 9, 9); box(5, 15, 9, 1, PAL.W); box(15, 7, 1, 9, PAL.M); box(14, 6, 1, 1, PAL.M); box(14, 16, 1, 1, PAL.M); box(13, 7, 1, 9, PAL.G);
        if (form === 0) { box(4, 7, 11, 2, PAL.D); box(6, 5, 7, 2, PAL.T); } if (form === 1) { box(4, 7, 11, 1, PAL.R); box(3, 8, 2, 3, PAL.R); box(17, 6, 1, 10, PAL.M); }
      } else if (type === 'cannon') { blob(c, 10, 13, 6, 4, PAL.K); blob(c, 10, 13, 5, 3, form === undefined ? PAL.d : form ? PAL.r : PAL.D); box(7, 11, 4, 1, PAL.g); }
      else if (type === 'ice') { const cr = half(form === 1 ? ['..C..W', '.CC.CW', '.CBCCW', '..BBCW', '...BCC', '..bBCC', '...bBC', '....bB', '.....b'] : ['.....C', '....CW', '....CW', '...BCW', '...BCC', '..bBCC', '...bBC', '....bB', '.....b']); c.drawImage(cr, 3, 4); if (form === 0) { box(3, 14, 14, 2, PAL.C); box(3, 14, 14, 1, PAL.W); } }
      else if (type === 'tesla') { box(8, 9, 4, 8, PAL.K); box(9, 9, 2, 8, PAL.o); box(9, 11, 2, 1, PAL.Y); box(9, 14, 2, 1, PAL.Y); const r = form === undefined ? 4 : 5; blob(c, 9, 6, r, r, PAL.K); blob(c, 9, 6, r - 1, r - 1, form === 1 ? PAL.O : form === 0 ? PAL.B : PAL.V); box(8, 4, 2, 2, form === 1 ? '#fff' : PAL.L); }
      if (type !== 'mine') for (let i = 0; i < Math.min(lv, 2); i++) { box(3, 22 + i * 3, 14, 2, PAL.K); box(4, 22 + i * 3, 12, 1, PAL.Y); }
      if (lv >= 2) { const f = form === undefined ? PAL.R : form ? PAL.O : PAL.B; box(2, 12, 1, 5, PAL.K); box(0, 11, 3, 3, f); box(17, 12, 1, 5, PAL.K); box(17, 11, 3, 3, f); }
    });
  }
  const IMG = {}; for (const k in TOWERS) IMG[k] = [0, 1, 2].map((l) => towerImage(k, l)).concat([towerImage(k, 3, 0), towerImage(k, 3, 1)]);
  const picture = (w) => IMG[w.type][w.lv < 3 ? w.lv : 3 + w.form];
  const pine = (dark, mid, light, snow) => sheet(16, 21, (c) => {
    c.fillStyle = 'rgba(23,32,46,.25)'; c.fillRect(3, 18, 12, 3); c.fillStyle = PAL.M; c.fillRect(7, 15, 3, 5);
    [[3, 0], [5, 4], [7, 9]].forEach(([w, y], n) => { for (let i = 0; i < w + 1; i++) { c.fillStyle = dark; c.fillRect(8 - i, y + i, 2 * i + 1, 1); c.fillStyle = n === 2 ? mid : light; if (i) c.fillRect(8 - i + 1, y + i, i, 1); if (snow && i < 4) { c.fillStyle = '#fff'; c.fillRect(8 - i, y + i, 2 * i + (i < 3), 1); } } });
  });
  const PLANTS = {
    tree: pine('#1b4a3a', '#2c7350', '#3b8a5a'), pine: pine('#24505a', '#356b74', '#4b8790', true),
    cactus: sheet(16, 21, (c) => { const b = (x, y, w, h, col) => { c.fillStyle = col; c.fillRect(x, y, w, h); }; b(4, 18, 10, 3, 'rgba(23,32,46,.22)'); b(5, 2, 6, 18, '#1f5a3c'); b(1, 7, 4, 7, '#1f5a3c'); b(1, 11, 6, 3, '#1f5a3c'); b(11, 5, 4, 7, '#1f5a3c'); b(9, 9, 6, 3, '#1f5a3c'); b(6, 3, 4, 16, '#4c9c5c'); b(2, 8, 2, 5, '#4c9c5c'); b(4, 12, 2, 1, '#4c9c5c'); b(12, 6, 2, 5, '#4c9c5c'); b(10, 10, 2, 1, '#4c9c5c'); b(6, 3, 1, 15, '#7cc46a'); b(6, 1, 4, 2, PAL.P); })
  };
  const rock = sprite(['....KKKK...', '..KKWGGGK..', '.KWWGGGGgK.', 'KWGGGGGgggK', 'KGGGGgggddK', '.KKKKKKKKK.'], { mirror: false });
  const castle = sheet(38, 40, (c) => {
    const box = (x, y, w, h, col) => { c.fillStyle = col; c.fillRect(x, y, w, h); };
    box(2, 34, 36, 5, 'rgba(23,32,46,.3)');
    box(5, 14, 28, 23, PAL.K); box(6, 15, 26, 21, PAL.G); box(6, 15, 26, 3, PAL.W); for (let x = 6; x < 32; x += 6) { box(x, 11, 4, 5, PAL.K); box(x + 1, 12, 2, 4, PAL.W); }
    for (const x of [0, 27]) { box(x, 9, 11, 29, PAL.K); box(x + 1, 10, 9, 27, PAL.W); box(x + 6, 10, 4, 27, PAL.G); box(x + 4, 17, 2, 4, PAL.K); for (let i = 0; i < 7; i++) { box(x + 5 - i, 2 + i, 2 * i + 1, 1, PAL.K); if (i > 1) box(x + 6 - i, 2 + i, 2 * i - 1, 1, i > 3 ? PAL.r : PAL.R); } }
    box(13, 23, 12, 14, PAL.K); box(14, 25, 10, 12, PAL.M); box(18, 25, 1, 12, PAL.K); box(21, 30, 1, 2, PAL.Y);
    box(18, 2, 1, 10, PAL.K); box(19, 2, 7, 4, PAL.Y); box(19, 6, 5, 1, PAL.O);
  });

  const saved = App.load('tower', { stars: {}, far: {}, map: 0 });
  const isOpen = (i) => !i || saved.stars[i - 1] > 0;
  let level = isOpen(saved.map) ? saved.map : 0;
  let M, tall, cols, rows, ox, oy, map, roadCells, blocked, routes, lives, gold, wave, endless, coming, active, queue, foes, towers, shots, fx, zaps, pulses, meteors, t, pick, chosen, ghost, demo, fast, kills, spells, casting;

  // Room in screen pixels that the bars take: top, bottom and each side. The numbers follow style.css.
  const room = (w, h) => (h > w ? [46, 158, 0] : h < 460 && w >= 560 ? [6, 6, 132] : [8, w < 1040 ? 166 : 108, 0]);
  const cell = (x, y) => y * cols + x;
  const turn = ([x, y]) => (tall ? [y, x] : [x, y]);
  function route(road) {
    const pts = road.map(([x, y]) => [x * T + 8, y * T + 8]), len = [0];
    pts[0] = tall ? [pts[0][0], -oy - 12] : [-ox - 12, pts[0][1]];
    for (let i = 1; i < pts.length; i++) len[i] = len[i - 1] + Math.abs(pts[i][0] - pts[i - 1][0]) + Math.abs(pts[i][1] - pts[i - 1][1]);
    return { pts, len, end: len[len.length - 1] };
  }
  function layout() {
    M = MAPS[level]; tall = App.H > App.W; cols = tall ? 9 : 15; rows = tall ? 15 : 9;
    ox = Math.round((App.W - cols * T) / 2);
    const [top, low] = room(App.W * App.scale, App.H * App.scale).map((n) => n / App.scale);
    oy = Math.max(Math.round(top), Math.round(top + (App.H - top - low - rows * T) / 2));
    const roads = M.roads.map((r) => r.map(turn)); routes = roads.map(route);
    roadCells = new Set(); blocked = new Set(M.trees.map(turn).map(([x, y]) => cell(x, y)));
    for (const road of roads) for (let i = 1; i < road.length; i++) { let [x, y] = road[i - 1]; const [a, b] = road[i]; for (;;) { if (x >= 0 && y >= 0) roadCells.add(cell(x, y)); if (x === a && y === b) break; x += Math.sign(a - x); y += Math.sign(b - y); } }
    const [cx, cy] = roads[0][roads[0].length - 1]; for (const [i, j] of [[1, 0], [0, -1], [1, -1], [0, 1], [1, 1], [-1, 0], [-1, -1]]) if (cx + i < cols && cy + j < rows && !roadCells.has(cell(cx + i, cy + j))) blocked.add(cell(cx + i, cy + j));
    map = paint();
  }
  function paint() {
    let seed = 7; const R = () => (seed = seed * 16807 % 2147483647) / 2147483647;
    return sheet(App.W, App.H, (c, W, H) => {
      const x0 = Math.floor(-ox / T) - 1, y0 = Math.floor(-oy / T) - 1, inside = (x, y) => x >= 0 && y >= 0 && x < cols && y < rows;
      for (let y = y0; y * T + oy < H; y++) for (let x = x0; x * T + ox < W; x++) {
        const X = x * T + ox, Y = y * T + oy;
        c.fillStyle = M.grass[inside(x, y) ? (x + y) & 1 : 2]; c.fillRect(X, Y, T, T);
        for (let i = 0; i < 3; i++) { const a = X + 2 + R() * 12 | 0, b = Y + 2 + R() * 11 | 0; c.fillStyle = M.blade[0]; c.fillRect(a, b, 1, 2); c.fillRect(a + 2, b, 1, 2); c.fillStyle = M.blade[1]; c.fillRect(a + 1, b + 1, 1, 1); }
        if (R() < .12 && level < 2) { const a = X + 4 + R() * 8 | 0, b = Y + 4 + R() * 8 | 0; c.fillStyle = R() < .5 ? '#fff' : '#ffd257'; c.fillRect(a - 1, b, 3, 1); c.fillRect(a, b - 1, 1, 3); c.fillStyle = '#e8503a'; c.fillRect(a, b, 1, 1); }
      }
      const strip = (w, col, d = 0) => { c.fillStyle = col; for (const { pts } of routes) for (let i = 1; i < pts.length; i++) { const [a, b] = pts[i - 1], [x, y] = pts[i]; c.fillRect(Math.min(a, x) - w + ox, Math.min(b, y) - w + oy + d, Math.abs(a - x) + 2 * w, Math.abs(b - y) + 2 * w); } };
      strip(8, M.road[0], 1); strip(7, M.road[1]); strip(6, M.road[2]);
      for (const r of routes) for (let i = 0; i < r.end / 3; i++) { const [x, y] = place(R() * r.end, r), a = x + ox + (R() * 11 - 5.5) | 0, b = y + oy + (R() * 11 - 5.5) | 0; c.fillStyle = M.road[R() < .5 ? 3 : 4]; c.fillRect(a, b, R() < .4 ? 2 : 1, 1); }
      const things = [], plant = PLANTS[M.plant], near = (x, y) => routes.some(({ pts: [p] }) => Math.abs((tall ? x * T - p[0] : y * T - p[1]) + 8) < 14) && (tall ? y < 0 : x < 0);
      for (let y = y0; y * T + oy < H + T; y++) for (let x = x0; x * T + ox < W; x++) if (!inside(x, y) && !near(x, y) && R() < (level === 1 ? .42 : .72)) things.push([x, y, R() < (level === 1 ? .7 : .9) ? plant : rock, R() * 5 - 2 | 0]);
      for (const n of M.trees.map(turn)) things.push([...n, (n[0] + n[1]) % 3 ? plant : rock, 0]);
      const { pts } = routes[0], [ex, ey] = pts[pts.length - 1]; things.push([ex / T - .5, ey / T - .1, castle, tall ? 0 : 8]);
      things.sort((a, b) => a[1] - b[1]);
      for (const [x, y, img, dx] of things) c.drawImage(img, Math.round(x * T + 8 + ox - img.width / 2 + dx), Math.round(y * T + 15 + oy - img.height));
    });
  }
  function place(d, { pts, len }) {
    let i = 1; while (i < len.length - 1 && d > len[i]) i++;
    const f = clamp((d - len[i - 1]) / (len[i] - len[i - 1]), 0, 1);
    return [pts[i - 1][0] + (pts[i][0] - pts[i - 1][0]) * f, pts[i - 1][1] + (pts[i][1] - pts[i - 1][1]) * f];
  }
  // Flyers ignore the road and head straight for the castle.
  const flight = (r) => { const a = r.pts[0], b = r.pts[r.pts.length - 1]; return { pts: [a, b], len: [0, Math.hypot(b[0] - a[0], b[1] - a[1])], end: Math.hypot(b[0] - a[0], b[1] - a[1]) }; };

  /* ---------- Rules ---------- */
  function reset(isDemo) {
    demo = isDemo; lives = 15; gold = 170 + level * 40; wave = 0; endless = false; coming = WAVES[0]; active = false; queue = []; foes = []; towers = []; shots = []; zaps = []; pulses = []; meteors = []; fx = Sparks(); t = 0; pick = demo ? null : 'archer'; chosen = null; ghost = null; fast = false; kills = 0; casting = false; spells = { meteor: 0, frost: 0 };
    layout();
    if (demo) { showcase(); } else { hud(); bar(); App.banner(L('Hold the castle!', 'Kaleyi koru!'), M.name); }
  }
  function showcase() {
    towers = []; foes = []; queue = [];
    const list = [['archer', 1], ['cannon', 2], ['ice', 1], ['tesla', 3, 0], ['archer', 3, 1], ['cannon', 1], ['tesla', 0], ['mine', 2]];
    for (const [type, lv, form] of list) { const s = spots()[0]; if (s) { build(s[1], s[2], type); Object.assign(towers.find((w) => w.x === s[1] && w.y === s[2]), { lv, form }); } }
    wave = 6; coming = [['bug', 12, 30], ['moth', 6, 40], ['wasp', 6, 40], ['shell', 3, 60]]; active = false; launch();
  }
  // Free cells, the ones beside the most road first.
  function spots() {
    const out = [];
    for (let y = 0; y < rows; y++) for (let x = 0; x < cols; x++) if (free(x, y)) { let n = 0; for (const k of roadCells) if (Math.hypot(k % cols - x, Math.floor(k / cols) - y) <= 2.7) n++; out.push([n, x, y]); }
    return out.sort((a, b) => b[0] - a[0]);
  }
  function build(x, y, type) { towers.push({ x, y, px: x * T + 8, py: y * T + 8, type, lv: 0, wait: 0, a: 1.57, kick: 0, aim: 0, paid: TOWERS[type].cost }); towers.sort((a, b) => a.y - b.y); }
  const early = () => 15 + wave * 2;
  function income() {
    let sum = 0;
    for (const w of towers) if (w.type === 'mine') { const n = w.lv < 3 ? TOWERS.mine.dmg[w.lv] : w.form ? 55 + Math.min(90, Math.round(gold * .12)) : 110; sum += n; if (!demo) App.pop(w.px + ox, w.py + oy - 10, '+' + n, 'gold'); }
    return sum;
  }
  function launch() {
    if (active && queue.length) return;
    if (active) { const n = early(); gold += n + income() + 20 + wave * 5; App.pop(App.W / 2, App.H * .25, `${L('Early call', 'Erken çağrı')} +${n}`, 'bigp'); }
    let at = 0; queue = [];
    for (const [kind, n, gap] of coming) for (let i = 0; i < n; i++) { at += gap; queue.push({ at, kind }); }
    active = true; const boss = coming.some((g) => g[0] === 'boss'); wave++; coming = wave < WAVES.length ? WAVES[wave] : endlessWave(wave + 1);
    if (!demo) { App.banner(`${L('Wave', 'Dalga')} ${wave}`, boss ? L('A giant beetle is coming', 'Dev böcek yolda') : ''); App.beep([330, 440, 554], .08); hud(); bar(); }
  }
  const last = () => !endless && wave >= WAVES.length;
  const free = (x, y) => x >= 0 && y >= 0 && x < cols && y < rows && !roadCells.has(cell(x, y)) && !blocked.has(cell(x, y)) && !towers.some((w) => w.x === x && w.y === y);
  function spawn(kind, d = 0, r = routes[(kills + foes.length) % routes.length]) {
    const k = FOES[kind], hp = k.hp * M.hard * (1 + (wave - 1) * .19) * (wave > 10 ? 1.07 ** (wave - 10) : 1);
    foes.push({ kind, img: ART[k.img], hp, max: hp, d, r: k.air ? flight(r) : r, x: -99, y: -99, hit: 0, slow: 0, ice: 0, t: 0, off: rnd(-3, 3) });
  }
  function hit(f, n, pierce) {
    const k = FOES[f.kind];
    if (f.hp <= 0) return;
    f.hp -= k.armor && !pierce ? Math.max(1, n - k.armor) : n; if (!f.hit) f.hit = 6;
    if (f.hp > 0) return;
    kills++; gold += k.gold; fx.burst(f.x, f.y, [...k.c, '#fff'], f.kind === 'boss' ? 70 : 14, f.kind === 'boss' ? 3 : 1.7);
    if (f.kind === 'sack') for (let i = 0; i < 3; i++) spawn('mini', Math.max(0, f.d - 8 + i * 6), f.r);
    if (demo) return;
    App.pop(f.x + ox, f.y + oy, '+' + k.gold, f.kind === 'boss' ? 'bigp' : 'gold'); App.beep([260], .1, 'sawtooth', .025); if (f.kind === 'boss') App.shake = 25; money();
  }
  function endWave() {
    active = false;
    if (demo) { showcase(); return; }
    if (endless && wave > (saved.far[level] || 0)) { saved.far[level] = wave; App.save('tower', saved); }
    const mines = income();
    if (last()) {
      const n = lives >= 14 ? 3 : lives >= 8 ? 2 : 1, fresh = !saved.stars[level] && level < 2;
      saved.stars[level] = Math.max(saved.stars[level] || 0, n); App.save('tower', saved); App.beep([523, 659, 784, 1047, 784, 1047], .12);
      for (let i = 0; i < 8; i++) fx.burst(rnd(0, cols * T), rnd(0, rows * T), ['#ffd257', '#e8503a', '#fff', '#8fe3ff'], 24, 2.6, 3);
      App.end(`<h1>${L('Castle saved!', 'Kale kurtuldu!')}</h1>${stars(n)}<p class="lead">${L(`${kills} beetles stopped, ${lives} lives left.`, `${kills} böcek durduruldu, kalede ${lives} can kaldı.`)}${fresh ? `<br>${L('New map:', 'Yeni harita:')} ${MAPS[level + 1].name}` : ''}</p><div class="row">${level < 2 ? `<button class="btn gold" data-do="map" data-k="${level + 1}" data-go="1">${MAPS[level + 1].name}</button>` : ''}<button class="btn" data-do="endless">${L('Go on, endless', 'Sonsuz devam et')}</button>${MENU}</div>`);
      return;
    }
    const bonus = 20 + wave * 5; gold += bonus + mines; App.banner(L('Wave clear!', 'Dalga temiz!'), `+${bonus + mines} ${L('gold', 'altın')}`); App.beep([523, 659, 784], .09); hud(); bar();
  }
  function blast(x, y, r, dmg) {
    pulses.push({ x, y, r: 3, max: r, hot: true }); fx.burst(x, y, ['#ffb03a', '#e8503a', '#fff', '#46546c'], Math.min(40, r), r / 10);
    for (const f of [...foes]) if (!FOES[f.kind].air && Math.hypot(f.x - x, f.y - y) < r) hit(f, dmg);
    App.beep([90], .14, 'sawtooth', .04);
  }
  function shootFrom(w) {
    const d = TOWERS[w.type]; if (w.type === 'mine') return;
    const r = rangeOf(w), near = foes.filter((f) => f.hp > 0 && !(d.ground && FOES[f.kind].air) && Math.hypot(f.x - w.px, f.y - w.py) < r + 4);
    if (!near.length) return;
    const dist = (f) => Math.hypot(f.x - w.px, f.y - w.py), left = (f) => f.r.end - f.d;
    near.sort(w.aim === 1 ? (a, b) => b.hp - a.hp : w.aim === 2 ? (a, b) => dist(a) - dist(b) : (a, b) => left(a) - left(b));
    const f = near[0], lv = Math.min(w.lv, 2), form = w.form;
    let dmg = d.dmg[lv] * (w.lv === 3 ? 1.3 : 1);
    w.a = Math.atan2(f.y - (w.py - 12), f.x - w.px); w.wait = d.rate - lv * 4; w.kick = 8;
    if (w.type === 'archer') {
      if (form === 0) { dmg *= 5; w.wait = 78; }
      for (const o of near.slice(0, form === 1 ? 3 : 1)) shots.push({ k: 'arrow', x: w.px, y: w.py - 13, f: o, dmg, v: form === 0 ? 6 : 3.4, big: form === 0 });
      App.beep([form === 0 ? 420 : 700], .05, 'square', .012);
    } else if (w.type === 'cannon') {
      const [x, y] = place(f.d + (f.ice ? 0 : FOES[f.kind].v * (f.slow ? .5 : 1) * 24), f.r);
      if (form === 0) { dmg *= 1.9; w.wait = 110; }
      shots.push({ k: 'ball', x: w.px, y: w.py - 13, sx: w.px, sy: w.py - 13, tx: x, ty: y, t: 0, dmg, r: form === 0 ? 32 : 19, cluster: form === 1 }); App.beep([130], .14, 'sawtooth', .035);
    } else if (w.type === 'ice') {
      pulses.push({ x: w.px, y: w.py - 2, r: 3, max: r }); if (form === 1) dmg *= 3;
      for (const o of near) { o.slow = 100 + lv * 25; if (form === 0 && o.kind !== 'boss') o.ice = 34; hit(o, dmg, true); } App.beep([1300], .08, 'sine', .025);
    } else {
      let from = { x: w.px, y: w.py - 20 }, cur = f, n = form === 0 ? 9 : form === 1 ? 2 : 3 + lv; const seen = new Set(); if (form === 1) dmg *= 3;
      while (cur && n--) { zaps.push({ a: from, b: { x: cur.x, y: cur.y }, t: 9, hot: form === 1 }); seen.add(cur); hit(cur, dmg, true); fx.burst(cur.x, cur.y, [PAL.L, '#fff'], 5, 1.2, 1); from = { x: cur.x, y: cur.y }; cur = foes.find((o) => o.hp > 0 && !seen.has(o) && Math.hypot(o.x - from.x, o.y - from.y) < 32); }
      App.beep([1000], .07, 'sawtooth', .025);
    }
  }
  const COOL = { meteor: 1500, frost: 2100 };
  function cast(name, x, y) {
    if (App.state !== 'play' || spells[name]) return;
    if (name === 'frost') { if (!foes.length) return; for (const f of foes) f.ice = f.kind === 'boss' ? 70 : 170; pulses.push({ x: cols * T / 2, y: rows * T / 2, r: 3, max: 190 }); App.beep([1600, 1200, 900], .1, 'sine', .05); }
    else if (x === undefined) { casting = !casting; chosen = null; bar(); return; }
    else { casting = false; for (let i = 0; i < 3; i++) meteors.push({ x: x + (i ? rnd(-10, 10) : 0), y: y + (i ? rnd(-10, 10) : 0), t: 34 + i * 9, dmg: 45 + wave * 13 }); App.beep([900, 600, 300], .1, 'sawtooth', .04); }
    spells[name] = COOL[name]; bar();
  }
  function update() {
    t++; fx.update();
    zaps = zaps.filter((z) => --z.t > 0); pulses = pulses.filter((p) => (p.r += p.max > 100 ? 5 : 1.8) < p.max);
    if (App.state === 'over') return;
    for (const k in spells) if (spells[k]) { spells[k]--; if (t % 12 === 0 || !spells[k]) $('#k-' + k)?.style.setProperty('--wait', spells[k] / COOL[k]); }
    if (active) {
      for (const q of queue) if (--q.at === 0) spawn(q.kind);
      const was = queue.length; queue = queue.filter((q) => q.at > 0); if (was && !queue.length && !demo) bar();
    }
    for (const f of [...foes]) {
      const k = FOES[f.kind]; f.t++;
      if (f.slow) f.slow--; if (f.hit) f.hit--; if (f.ice) f.ice--; else f.d += k.v * (f.slow ? (f.kind === 'boss' ? .7 : .5) : 1);
      const [x, y] = place(f.d, f.r), [x2, y2] = place(f.d + 2, f.r); f.x = x + (Math.abs(y2 - y) > 1 ? f.off : 0); f.y = y + (Math.abs(x2 - x) > 1 ? f.off : 0) - (k.air ? 9 : 2);
      if (f.kind === 'healer' && f.t % 90 === 0 && !f.ice) { let any; for (const o of foes) if (o !== f && o.hp < o.max && Math.hypot(o.x - f.x, o.y - f.y) < 34) { o.hp = Math.min(o.max, o.hp + o.max * .12); any = true; } if (any) pulses.push({ x: f.x, y: f.y, r: 3, max: 34, heal: true }); }
      if (f.d >= f.r.end - 6) {
        f.hp = 0; if (demo) continue;
        lives = Math.max(0, lives - (k.lives || 1)); App.shake = 14; App.pop(f.x + ox, f.y + oy, L('Castle hit', 'Kale hasar aldı'), 'bad'); App.beep([200, 140], .1, 'sawtooth', .05); hud();
        if (!lives) { lost(); return; }
      }
    }
    foes = foes.filter((f) => f.hp > 0);
    for (const w of towers) { if (w.kick) w.kick--; if (w.wait > 0) w.wait--; else shootFrom(w); }
    for (const s of shots) {
      if (s.k === 'arrow') { const dx = s.f.x - s.x, dy = s.f.y - s.y, d = Math.hypot(dx, dy); s.a = Math.atan2(dy, dx); if (d < s.v + 2) { hit(s.f, s.dmg, s.big); s.dead = true; } else { s.x += dx / d * s.v; s.y += dy / d * s.v; } }
      else { s.t++; const p = s.t / 24; s.x = s.sx + (s.tx - s.sx) * p; s.y = s.sy + (s.ty - s.sy) * p - Math.sin(p * Math.PI) * (s.r > 20 ? 26 : 14); if (p >= 1) { s.dead = true; blast(s.tx, s.ty, s.r, s.dmg); if (s.cluster) for (let i = 0; i < 4; i++) meteors.push({ x: s.tx + Math.cos(i * 1.57) * 13, y: s.ty + Math.sin(i * 1.57) * 13, t: 8 + i * 4, dmg: s.dmg * .5, r: 13, small: true }); } }
    }
    meteors = meteors.filter((m) => { if (--m.t > 0) return true; blast(m.x, m.y, m.r || 26, m.dmg); if (!m.small) App.shake = 12; return false; });
    shots = shots.filter((s) => !s.dead); foes = foes.filter((f) => f.hp > 0);
    if (active && !queue.length && !foes.length) endWave();
  }
  function lost() {
    if (endless) { saved.far[level] = Math.max(saved.far[level] || 0, wave); App.save('tower', saved); }
    App.end(`<h1>${L('The castle fell', 'Kale düştü')}</h1><p class="score">${L(`Wave ${wave}`, `${wave}. dalga`)}</p><p>${endless ? L(`Best on this map: wave ${saved.far[level]}.`, `Bu haritadaki rekorun ${saved.far[level]}. dalga.`) : L('Put an ice tower at a bend of the road, so the others get more shots. Cannons cannot hit flyers.', 'Buz kulesini yolun kıvrımına koyarsan diğer kuleler daha çok vurur. Top uçanları vuramaz.')}</p><div class="row"><button class="btn gold" data-do="play">${L('Try again', 'Tekrar dene')}</button>${MENU}</div>`, '', endless && `tower-${level}`);
  }

  /* ---------- Bars ---------- */
  function hud() {
    if (demo) return;
    $('#hud').innerHTML = `<div class="row" style="gap:6px"><span class="chip" style="color:#ff6b7f">${HEART}<span style="color:#fff">${lives}</span></span><span class="chip">${COIN}<span id="k-gold">${gold}</span></span></div><div class="col r"><span class="chip">${L('Wave', 'Dalga')} ${wave}${endless ? '' : '/' + WAVES.length}</span>${last() ? '' : `<span class="next" title="${L('Next wave', 'Sıradaki dalga')}">${coming.map(([k, n]) => `<span><canvas data-foe="${k}"></canvas>${n}</span>`).join('')}</span>`}</div>`;
    for (const c of document.querySelectorAll('[data-foe]')) { const m = ART[FOES[c.dataset.foe].img]; c.width = m.width; c.height = m.height; c.getContext('2d').drawImage(m, 0, 0); }
    prices();
  }
  function money() { const e = $('#k-gold'); if (e) e.textContent = gold; prices(); }
  function prices() { for (const b of document.querySelectorAll('[data-cost]')) { const poor = gold < +b.dataset.cost; if (b.classList.contains('tw')) b.classList.toggle('poor', poor); else b.disabled = poor; } }
  function bar() {
    if (demo || App.state !== 'play') return;
    const busy = active && queue.length > 0, el = $('#bar');
    const go = last() ? `<button class="btn gold" disabled>${L('Last wave', 'Son dalga')}</button>` : `<button class="btn gold" id="k-go" ${busy ? 'disabled' : ''}>${busy ? L('Wave on', 'Dalga sürüyor') : active ? `${L('Call early', 'Erken çağır')} +${early()}` : L('Start wave', 'Dalgayı başlat')}</button>`;
    const side = `<div class="side2">${go}<button class="btn skill" id="k-meteor" aria-pressed="${casting}" style="--wait:${spells.meteor / COOL.meteor}">${L('Meteor', 'Meteor')}</button><button class="btn skill" id="k-frost" style="--wait:${spells.frost / COOL.frost}">${L('Freeze', 'Dondur')}</button><button class="btn" id="k-fast" aria-pressed="${fast}">${fast ? '2x' : '1x'}</button></div>`;
    if (chosen) {
      const w = chosen, d = TOWERS[w.type], back = Math.round(w.paid * .7), mine = w.type === 'mine', word = mine ? L('Gold', 'Altın') : L('Damage', 'Hasar');
      const about = w.lv === 3 ? `<b>${d.forms[w.form][0]}</b><br>${d.forms[w.form][1]}` : w.lv === 2 ? `<b>${d.name}</b>, ${L('choose its final form', 'son halini seç')}${d.forms.map((f) => `<br>${f[0]}: ${f[1]}`).join('')}` : `<b>${d.name}</b>, ${L('level', 'seviye')} ${w.lv + 1}<br>${word} ${d.dmg[w.lv]} → ${d.dmg[w.lv + 1]}`;
      const up = w.lv === 2 ? d.forms.map((f, i) => `<button class="btn gold" data-form="${i}" data-cost="${upCost(w)}" title="${f[1]}">${f[0]} ${upCost(w)}</button>`).join('') : w.lv < 2 ? `<button class="btn gold" data-form="" data-cost="${upCost(w)}">${L('Upgrade', 'Yükselt')} ${upCost(w)}</button>` : '';
      el.innerHTML = `<div class="info"><span>${about}</span>${up}${mine || w.type === 'ice' ? '' : `<button class="btn" id="k-aim">${L('Target', 'Hedef')}: ${AIMS[w.aim]}</button>`}<button class="btn" id="k-sell">${L('Sell', 'Sat')} +${back}</button><button class="btn" id="k-x">${L('Close', 'Kapat')}</button></div>${side}`;
      for (const b of el.querySelectorAll('[data-form]')) b.onclick = () => upgrade(w, b.dataset.form === '' ? undefined : +b.dataset.form);
      if ($('#k-aim')) $('#k-aim').onclick = () => { w.aim = (w.aim + 1) % 3; bar(); };
      $('#k-sell').onclick = () => { gold += back; towers = towers.filter((o) => o !== w); fx.burst(w.px, w.py, ['#c9d6e6', '#8398b3'], 16); chosen = null; App.beep([400, 300]); money(); bar(); };
      $('#k-x').onclick = () => { chosen = null; bar(); };
    } else {
      el.innerHTML = `<div class="shop">${Object.entries(TOWERS).map(([k, d]) => `<button class="tw" data-k="${k}" data-cost="${d.cost}" aria-pressed="${pick === k && !casting}" title="${d.name}: ${d.text}"><canvas width="20" height="32"></canvas>${d.name}<small>${d.cost}</small></button>`).join('')}</div>${side}`;
      el.querySelectorAll('.tw').forEach((b) => { b.querySelector('canvas').getContext('2d').drawImage(IMG[b.dataset.k][0], 0, 0); b.onclick = () => { casting = false; pick = pick === b.dataset.k ? null : b.dataset.k; bar(); if (pick) hint(`${TOWERS[pick].name}: ${TOWERS[pick].text}`); }; });
    }
    if ($('#k-go')) $('#k-go').onclick = launch;
    $('#k-fast').onclick = () => { fast = !fast; App.speed = fast ? 2 : 1; bar(); };
    $('#k-meteor').onclick = () => { cast('meteor'); if (casting) hint(L('Tap where it should fall', 'Düşeceği yere dokun')); }; $('#k-frost').onclick = () => cast('frost');
    prices();
  }
  const hint = (text) => { $('#pops').innerHTML = ''; App.pop(App.W / 2, App.H - room(App.W * App.scale, App.H * App.scale)[1] / App.scale - 14, text, 'gold'); };
  function upgrade(w, form) {
    const c = upCost(w); if (gold < c || w.lv > 2) return false;
    gold -= c; w.paid += c; w.lv++; if (w.lv === 3) w.form = form; fx.burst(w.px, w.py - 8, ['#ffd257', '#fff'], w.lv === 3 ? 50 : 26, 2); App.beep([523, 659, 880, 1175].slice(0, w.lv + 1), .07); money(); bar(); return true;
  }

  function draw(c) {
    c.drawImage(map, 0, 0);
    c.save(); c.translate(ox, oy);
    if (!demo && !towers.length && pick && App.state === 'play' && t % 80 < 54) for (const [, x, y] of spots().slice(0, 3)) { c.fillStyle = 'rgba(255,210,87,.65)'; c.fillRect(x * T + 1, y * T + 1, 14, 14); c.fillStyle = '#fff'; c.fillRect(x * T + 7, y * T + 4, 2, 8); c.fillRect(x * T + 4, y * T + 7, 8, 2); }
    for (const p of pulses) { const [a, b] = p.hot ? ['#ffd257', '#e8503a'] : p.heal ? ['#b8f28a', '#3f8f4c'] : ['#fff', '#8fe3ff']; ring(c, p.x, p.y, p.r, a); ring(c, p.x, p.y, p.r - 1, b); if (!p.hot && !p.heal) ring(c, p.x, p.y, p.r - 3, '#4aa3df', 2); }
    if (chosen && chosen.type !== 'mine') { const r = rangeOf(chosen); ring(c, chosen.px, chosen.py, r, '#17202e'); ring(c, chosen.px, chosen.py, r - 1, '#fff', 4); }
    const items = [...towers.map((w) => ({ y: w.py + 6, w })), ...foes.map((f) => ({ y: f.y + (FOES[f.kind].air ? 60 : 4), f }))].sort((a, b) => a.y - b.y);
    for (const { w, f } of items) if (w) drawTower(c, w); else drawFoe(c, f);
    for (const s of shots) if (s.k === 'arrow') { const a = s.a ?? 0, n = s.big ? 11 : 6; line(c, s.x, s.y, s.x - Math.cos(a) * n, s.y - Math.sin(a) * n, s.big ? PAL.D : PAL.K, s.big ? 2 : 1); c.fillStyle = '#fff'; c.fillRect(Math.round(s.x), Math.round(s.y), 2, 2); } else { const r = s.r > 20 ? 3 : 2; blob(c, s.x, s.y, r, r, PAL.K); c.fillStyle = PAL.g; c.fillRect(Math.round(s.x) - 1, Math.round(s.y) - 1, 1, 1); }
    for (const m of meteors) { if (m.small) { blob(c, m.x, m.y - m.t, 1, 1, PAL.K); continue; } const x = m.x + m.t * 2.2, y = m.y - m.t * 4.4; ring(c, m.x, m.y, 12, t & 4 ? '#e8503a' : '#fff', 2); line(c, x, y, x + 9, y - 18, '#ffb03a', 3); blob(c, x, y, 5, 5, PAL.K); blob(c, x, y, 4, 4, '#e8503a'); blob(c, x - 1, y - 1, 2, 2, '#ffd257'); }
    for (const z of zaps) { let p = z.a; for (let i = 1; i <= 4; i++) { const q = i === 4 ? z.b : { x: z.a.x + (z.b.x - z.a.x) * i / 4 + rnd(-4, 4), y: z.a.y + (z.b.y - z.a.y) * i / 4 + rnd(-4, 4) }; line(c, p.x, p.y, q.x, q.y, z.hot ? PAL.O : PAL.V, 3); line(c, p.x, p.y, q.x, q.y, '#fff'); p = q; } }
    fx.draw(c);
    if (ghost && casting) { ring(c, ghost.rx, ghost.ry, 26, '#e8503a'); ring(c, ghost.rx, ghost.ry, 25, '#ffd257', 3); }
    else if (ghost && pick && !chosen && App.state === 'play' && ghost.x >= 0 && ghost.y >= 0 && ghost.x < cols && ghost.y < rows) { const ok = free(ghost.x, ghost.y) && gold >= TOWERS[pick].cost, X = ghost.x * T, Y = ghost.y * T; c.globalAlpha = .45; c.fillStyle = ok ? '#fff' : '#e8503a'; c.fillRect(X, Y, T, T); c.globalAlpha = .75; if (ok) { c.drawImage(IMG[pick][0], X - 2, Y - 15); if (pick !== 'mine') ring(c, X + 8, Y + 8, TOWERS[pick].range, '#fff', 3); } c.globalAlpha = 1; }
    c.restore();
  }
  function drawTower(c, w) {
    c.drawImage(picture(w), w.px - 10, w.py - 23);
    if (w.type === 'cannon') { const big = w.lv === 3 && w.form === 0 ? 2 : 0, k = w.kick > 4 ? 2 : 0, x = w.px, y = w.py - 11, n = 8 + big; line(c, x - Math.cos(w.a) * k, y - Math.sin(w.a) * k, x + Math.cos(w.a) * (n - k), y + Math.sin(w.a) * (n - k), PAL.K, 5 + big); line(c, x, y, x + Math.cos(w.a) * (n - 1 - k), y + Math.sin(w.a) * (n - 1 - k), PAL.g, 3 + big); if (w.kick > 5) blob(c, x + Math.cos(w.a) * (n + 2), y + Math.sin(w.a) * (n + 2), 3, 3, '#ffd257'); }
    if (w.type === 'tesla' && (t + w.px) % 40 < 6) line(c, w.px - 1, w.py - 17, w.px + rnd(-7, 7), w.py - 17 + rnd(-7, 5), '#fff');
    if (w.type === 'ice' && w.kick) { c.fillStyle = '#fff'; c.fillRect(w.px - 1, w.py - 19, 2, 9); }
    if (w.type === 'mine' && (t + w.px * 3) % 90 < 12) { c.fillStyle = '#fff'; const y = w.py - 14; c.fillRect(w.px + 3, y - 2, 1, 5); c.fillRect(w.px + 1, y, 5, 1); }
  }
  function drawFoe(c, f) {
    const m = f.img, air = FOES[f.kind].air, step = f.ice ? 0 : (t + f.off * 10 | 0) >> (air ? 2 : 3) & 1, x = Math.round(f.x - m.width / 2), y = Math.round(f.y - m.height / 2) + step;
    c.fillStyle = 'rgba(23,32,46,.28)'; c.fillRect(x + 1, Math.round(f.y + m.height / 2) + (air ? 10 : 0), m.width - 2, 2);
    const cold = f.ice || f.slow;
    c.drawImage(f.hit > 3 ? (ART['hit' + f.kind] ||= tinted(m, '#fff')) : cold ? (ART['cold' + f.kind] ||= sheet(m.width, m.height, (q) => { q.drawImage(m, 0, 0); q.globalAlpha = .5; q.drawImage(tinted(m, '#8fe3ff'), 0, 0); })) : m, x, y);
    if (f.ice) { c.fillStyle = 'rgba(143,227,255,.45)'; c.fillRect(x - 1, y - 1, m.width + 2, m.height + 2); c.fillStyle = '#fff'; c.fillRect(x - 1, y - 1, m.width + 2, 1); c.fillRect(x, y + 1, 2, 3); }
    if (f.hp < f.max) { const n = Math.max(12, m.width - 4), a = Math.round(f.x - n / 2); c.fillStyle = PAL.K; c.fillRect(a - 1, y - 4, n + 2, 3); c.fillStyle = f.hp > f.max * .4 ? '#b8f28a' : '#ff7a5e'; c.fillRect(a, y - 3, Math.ceil(n * f.hp / f.max), 1); }
  }
  // A small picture of a map for the menu.
  const thumb = (m) => sheet(60, 36, (c) => { for (let y = 0; y < 9; y++) for (let x = 0; x < 15; x++) { c.fillStyle = m.grass[(x + y) & 1]; c.fillRect(x * 4, y * 4, 4, 4); } c.fillStyle = m.road[1]; for (const r of m.roads) for (let i = 1; i < r.length; i++) { const [a, b] = r[i - 1], [x, y] = r[i]; c.fillRect(Math.min(a, x) * 4, Math.min(b, y) * 4, Math.abs(a - x) * 4 + 4, Math.abs(b - y) * 4 + 4); } const [x, y] = m.roads[0].at(-1); c.fillStyle = PAL.K; c.fillRect(x * 4 - 1, y * 4 - 5, 9, 9); c.fillStyle = '#fff'; c.fillRect(x * 4, y * 4 - 2, 7, 5); c.fillStyle = PAL.R; c.fillRect(x * 4, y * 4 - 4, 7, 2); for (const [a, b] of m.trees) { c.fillStyle = level === 1 ? '#3f8f4c' : '#25643f'; c.fillRect(a * 4 + 1, b * 4, 2, 4); } });
  function menu() {
    App.panel(`<h1>${App.cur.title}</h1><p class="lead">${L('Stop the beetles before they reach the castle.', 'Böcekler kaleye varmadan onları durdur.')}</p>
      <div class="picks">${MAPS.map((m, i) => `<button class="pick" data-do="map" data-k="${i}" aria-pressed="${i === level}" ${isOpen(i) ? '' : 'disabled'}><canvas data-map="${i}"></canvas><b>${m.name}</b>${isOpen(i) ? stars(saved.stars[i] || 0) : L('Win the map before', 'Önceki haritayı kazan')}${saved.far[i] ? `${L('Endless', 'Sonsuz')} ${saved.far[i]}` : ''}</button>`).join('')}</div>
      <div class="row"><button class="btn gold" data-do="play">${L('Play', 'Oyna')}</button>${SCORES}</div>
      <p>${L(`Choose a tower below, ${touch ? 'tap' : 'click'} on the grass and start the wave. Select a built tower to upgrade it; after level three it takes one of two final forms.`, `Aşağıdan kule seç, çimene ${touch ? 'dokun' : 'tıkla'}, dalgayı başlat. Kurduğun kuleyi seçip yükselt, üçüncü seviyeden sonra iki son halden birini alır.`)}</p>`, 'side');
    document.querySelectorAll('[data-map]').forEach((c) => { const m = thumb(MAPS[c.dataset.map]); c.width = 60; c.height = 36; c.style.width = '90px'; c.getContext('2d').drawImage(m, 0, 0); });
  }
  return {
    title: L('Tower defense', 'Kule savunması'), reset, update, draw, menu, art: { IMG, castle, tree: PLANTS.tree, cactus: PLANTS.cactus },
    boards: () => MAPS.map((m, i) => ({ id: `tower-${i}`, label: m.name, show: (n) => L(`Wave ${n}`, `${n}. dalga`), best: saved.far[i], note: L('The wave reached in the endless mode, which opens when you save the castle.', 'Sonsuz modda ulaşılan dalga. Kaleyi kurtarınca sonsuz mod açılır.') })), board: () => `tower-${level}`,
    act(d, data) {
      if (d === 'map') { level = +data.k; saved.map = level; App.save('tower', saved); if (data.go) App.play(); else { reset(true); menu(); } }
      if (d === 'endless') { endless = true; active = false; gold += 100; App.go(); hud(); bar(); App.banner(L('Endless', 'Sonsuz mod'), L('How far can you go?', 'Bakalım nereye kadar')); }
    },
    fit(w, h) { const [a, b, side] = room(w, h), [x, y] = h > w ? [9, 15] : [15, 9]; return Math.min((w - 2 * side) / (x * T), (h - a - b) / (y * T)); },
    resized() { if (!map) return; const was = tall; layout(); if (was !== tall) { for (const w of towers) { [w.x, w.y] = [w.y, w.x]; w.px = w.x * T + 8; w.py = w.y * T + 8; } towers.sort((a, b) => a.y - b.y); shots = []; zaps = []; pulses = []; meteors = []; } for (const f of foes) f.r = FOES[f.kind].air ? flight(routes[0]) : routes.find((r) => Math.abs(r.end - f.r.end) < 200) || routes[0]; },
    key(code) { const i = ['Digit1', 'Digit2', 'Digit3', 'Digit4', 'Digit5'].indexOf(code); if (i >= 0) { chosen = null; casting = false; pick = Object.keys(TOWERS)[i]; bar(); } else if ((code === 'Space' || code === 'Enter') && !last()) launch(); else if (code === 'KeyQ') cast('meteor'); else if (code === 'KeyE') cast('frost'); },
    pointer(type, p) {
      const rx = p.x - ox, ry = p.y - oy, x = Math.floor(rx / T), y = Math.floor(ry / T);
      if (type === 'leave' || (type === 'up' && p.touch)) { ghost = null; return; }
      if (type === 'move') { ghost = p.touch ? null : { x, y, rx, ry }; return; }
      if (type !== 'down') return;
      if (casting) { cast('meteor', rx, ry); return; }
      const w = towers.find((o) => o.x === x && o.y === y);
      if (w) { chosen = w; bar(); return; }
      if (chosen) { chosen = null; bar(); return; }
      if (!pick || x < 0 || y < 0 || x >= cols || y >= rows) return;
      const py = p.y - 8;
      if (!free(x, y)) { App.pop(p.x, py, L('Not here', 'Buraya kurulmaz'), 'bad'); App.beep([140]); return; }
      if (gold < TOWERS[pick].cost) { App.pop(p.x, py, L('Not enough gold', 'Altın yetmiyor'), 'bad'); App.beep([140]); return; }
      gold -= TOWERS[pick].cost; build(x, y, pick); fx.burst(x * T + 8, y * T + 10, ['#c9d6e6', '#fff', '#a8753f'], 16); App.beep([330, 494], .06); money();
    },
    test: () => ({ gold, lives, wave, active, queue, foes, towers, spots, upCost, upgrade, launch, cast, spells, TOWERS, saved, pay: (n) => { gold -= n; }, build, choose: (w) => { chosen = w; bar(); }, level: (n) => { level = n; }, ox, oy, T })
  };
})();
