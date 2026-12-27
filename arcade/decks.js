'use strict';
/* The pictures on the memory cards, drawn in code: fruit, animals, flags, space and playing cards. */
const DECKS = (() => {
  // Shapes are drawn on a 28 x 28 sheet; the dark outline is added around the whole picture afterwards.
  function picture(paint) {
    const img = sheet(28, 28, (c) => {
      const box = (x, y, w, h, col) => { c.fillStyle = col; c.fillRect(x, y, w, h); };
      const e = (x, y, rx, ry, col) => blob(c, x, y, rx, ry, col), l = (x, y, a, b, col, s) => line(c, x, y, a, b, col, s);
      const tri = (x, y, h, col, up = true) => { for (let i = 0; i < h; i++) box(x - (up ? i : h - 1 - i), y + i, 2 * (up ? i : h - 1 - i) + 1, 1, col); };
      paint({ box, e, l, tri, eyes: (x, y, gap, s = 2) => { for (const m of [-1, 1]) { box(x + m * gap - (s >> 1), y, s, s + 1, PAL.K); box(x + m * gap - (s >> 1), y, 1, 1, '#fff'); } } });
    });
    const dark = tinted(img, PAL.K);
    return sheet(30, 30, (c) => { for (const [x, y] of [[0, 1], [2, 1], [1, 0], [1, 2]]) c.drawImage(dark, x, y); c.drawImage(img, 1, 1); });
  }
  const LEAF = '#4fa64f', STEM = '#6e4a2c', RED = '#e2402f';
  const FRUIT = [
    ['apple', L('Apple', 'Elma'), '#cfeec4', (p) => { p.e(10, 16, 8, 9, RED); p.e(17, 16, 8, 9, RED); p.e(18, 19, 6, 6, '#b52a20'); p.e(16, 16, 7, 7, RED); p.e(8, 12, 2, 3, '#ffb0a0'); p.box(13, 3, 2, 6, STEM); p.e(18, 4, 4, 2, LEAF); }],
    ['banana', L('Banana', 'Muz'), '#bfe3f7', (p) => { for (let i = 0; i <= 40; i++) { const a = .25 + i / 40 * 1.75, x = 17 + Math.cos(a + .55) * 13, y = 6 + Math.sin(a + .1) * 15, r = 1.5 + Math.sin(i / 40 * Math.PI) * 3; p.e(x, y, r, r, '#ffd84a'); } for (let i = 4; i <= 36; i++) { const a = .25 + i / 40 * 1.75; p.box(Math.round(17 + Math.cos(a + .55) * 14.5), Math.round(7.5 + Math.sin(a + .1) * 15.5), 2, 2, '#e0a92c'); } p.box(23, 6, 3, 4, STEM); p.box(3, 14, 3, 2, STEM); }],
    ['cherry', L('Cherry', 'Kiraz'), '#ffe3a8', (p) => { p.l(8, 18, 16, 4, '#3f8f4c', 2); p.l(20, 19, 16, 4, '#3f8f4c', 2); p.e(20, 5, 5, 2, LEAF); p.e(8, 20, 6, 6, '#c8203a'); p.e(20, 21, 6, 6, '#c8203a'); p.e(6, 18, 2, 2, '#ff9db0'); p.e(18, 19, 2, 2, '#ff9db0'); }],
    ['grape', L('Grapes', 'Üzüm'), '#fff0c9', (p) => { for (const [x, y] of [[6, 10], [13, 10], [20, 10], [9, 15], [17, 15], [13, 20], [13, 25]]) { if (y > 24) { p.e(x, 24, 3, 2, '#7a3fb0'); continue; } p.e(x, y, 4, 4, '#7a3fb0'); p.e(x, y - 1, 3, 2, '#9a5bd0'); p.box(x - 2, y - 2, 2, 1, '#dcbcff'); } p.box(13, 1, 2, 6, STEM); p.e(19, 4, 5, 2, LEAF); }],
    ['melon', L('Watermelon', 'Karpuz'), '#bfe3f7', (p) => { for (let y = 0; y < 14; y++) { const w = Math.round(Math.sqrt(1 - (y / 14) ** 2) * 13); p.box(14 - w, 8 + y, 2 * w, 1, '#2f8f4c'); } for (let y = 0; y < 11; y++) { const w = Math.round(Math.sqrt(1 - (y / 11) ** 2) * 11); p.box(14 - w, 8 + y, 2 * w, 1, '#e8f7c8'); } for (let y = 0; y < 10; y++) { const w = Math.round(Math.sqrt(1 - (y / 10) ** 2) * 10); p.box(14 - w, 8 + y, 2 * w, 1, '#ff5a5a'); } for (const [x, y] of [[8, 10], [13, 11], [18, 10], [11, 14], [16, 14]]) p.box(x, y, 1, 2, PAL.K); }],
    ['orange', L('Orange', 'Portakal'), '#c5e8ff', (p) => { p.e(14, 15, 11, 11, '#ff9a2e'); p.e(16, 19, 7, 6, '#ea7d14'); p.e(13, 14, 9, 9, '#ff9a2e'); p.e(9, 10, 3, 2, '#ffd08a'); for (const [x, y] of [[17, 13], [13, 19], [19, 18], [8, 16]]) p.box(x, y, 1, 1, '#d96f10'); p.e(18, 4, 4, 2, LEAF); p.box(13, 2, 2, 3, STEM); }],
    ['strawberry', L('Strawberry', 'Çilek'), '#dff3c8', (p) => { for (let y = 0; y < 19; y++) { const w = Math.round(10 * Math.sin(Math.min(1.57, (y + 3) / 5)) * Math.sqrt(1 - (y / 19.5) ** 2.2)); p.box(14 - w, 8 + y, 2 * w + 1, 1, y > 12 ? '#c92c30' : '#ee3b3b'); } for (const [x, y] of [[8, 13], [13, 12], [19, 13], [10, 17], [16, 17], [13, 21]]) p.box(x, y, 1, 2, '#ffe08a'); for (const x of [6, 10, 14, 18, 22]) p.l(14, 5, x, 9, LEAF, 3); p.box(13, 1, 2, 4, '#3f8f4c'); }],
    ['pineapple', L('Pineapple', 'Ananas'), '#ffd1c4', (p) => { p.e(14, 18, 8, 9, '#ffc23a'); for (let i = -8; i <= 8; i += 4) for (let y = 10; y < 27; y++) for (const x of [14 + i + (y - 18) / 2, 14 + i - (y - 18) / 2]) if (((x - 14) / 8) ** 2 + ((y - 18) / 9) ** 2 < .9) p.box(Math.round(x), y, 1, 1, '#d98a1a'); for (const [x, y] of [[7, 5], [10, 1], [14, 0], [18, 1], [21, 5]]) p.l(14, 10, x, y, LEAF, 3); }],
    ['lemon', L('Lemon', 'Limon'), '#d9ccff', (p) => { p.e(14, 15, 11, 7, '#ffe14a'); p.e(3, 15, 2, 2, '#ffe14a'); p.e(25, 15, 2, 2, '#ffe14a'); p.e(15, 18, 8, 3, '#eec22a'); p.e(9, 12, 3, 1, '#fff7c0'); p.e(18, 5, 5, 2, LEAF); p.l(14, 8, 15, 5, STEM); }],
    ['pear', L('Pear', 'Armut'), '#ffe3a8', (p) => { p.e(14, 19, 9, 8, '#b6d84a'); p.e(14, 11, 5, 6, '#b6d84a'); p.e(18, 20, 4, 5, '#93b830'); p.e(10, 16, 2, 4, '#e2f29a'); p.box(13, 1, 2, 5, STEM); p.e(18, 4, 4, 2, LEAF); }],
    ['kiwi', L('Kiwi', 'Kivi'), '#ffd1c4', (p) => { p.e(14, 14, 12, 11, '#8a5a34'); p.e(14, 14, 10, 9, '#8fd04a'); p.e(14, 14, 7, 6, '#a9e066'); p.e(14, 14, 3, 3, '#f4f7d8'); for (let i = 0; i < 12; i++) p.box(Math.round(14 + Math.cos(i * .5236) * 5.6), Math.round(14 + Math.sin(i * .5236) * 5), 1, 2, PAL.K); }],
    ['plum', L('Plum', 'Erik'), '#fff0c9', (p) => { p.e(14, 16, 10, 10, '#6a4bc0'); p.e(18, 18, 5, 7, '#523699'); p.l(13, 7, 11, 24, '#523699', 1); p.e(8, 12, 2, 3, '#b9a3f2'); p.box(13, 2, 2, 5, STEM); p.e(19, 4, 4, 2, LEAF); }]
  ];
  const face = (p, col, light) => { p.e(14, 16, 11, 10, col); if (light) p.e(14, 20, 6, 5, light); };
  const nose = (p, y, col = PAL.K) => { p.box(12, y, 4, 2, col); p.box(13, y + 2, 2, 2, PAL.K); };
  const ANIMALS = [
    ['cat', L('Cat', 'Kedi'), '#bfe3f7', (p) => { for (const m of [-1, 1]) { p.tri(14 + m * 8, 2, 8, '#f2a23c'); p.tri(14 + m * 8, 5, 4, '#ffb9c4'); } face(p, '#f2a23c', '#fff0d8'); for (const x of [10, 13, 16]) p.box(x, 7, 2, 4, '#c97818'); p.eyes(14, 14, 5, 3); nose(p, 18, '#ff7a8f'); for (const m of [-1, 1]) { p.l(14 + m * 7, 20, 14 + m * 12, 19, PAL.K); p.l(14 + m * 7, 22, 14 + m * 12, 23, PAL.K); } }],
    ['dog', L('Dog', 'Köpek'), '#cfeec4', (p) => { face(p, '#c98d54', '#fff0d8'); p.e(19, 13, 4, 5, '#fff0d8'); for (const m of [-1, 1]) p.e(14 + m * 11, 14, 3, 8, '#7a4a28'); p.eyes(14, 13, 5, 3); nose(p, 17); p.box(12, 23, 4, 3, '#ff7a8f'); }],
    ['rabbit', L('Rabbit', 'Tavşan'), '#dcbcff', (p) => { for (const m of [-1, 1]) { p.e(14 + m * 5, 7, 3, 7, '#f4f6fa'); p.e(14 + m * 5, 7, 1, 5, '#ffb9c4'); } p.e(14, 18, 10, 8, '#f4f6fa'); p.eyes(14, 15, 5, 3); nose(p, 19, '#ff7a8f'); p.box(12, 23, 4, 3, '#fff'); p.box(14, 23, 1, 3, '#aab8d2'); }],
    ['bear', L('Bear', 'Ayı'), '#ffe3a8', (p) => { for (const m of [-1, 1]) { p.e(14 + m * 9, 7, 4, 4, '#8a5a34'); p.e(14 + m * 9, 7, 2, 2, '#c98d54'); } face(p, '#8a5a34', '#d9a970'); p.eyes(14, 13, 5, 2); nose(p, 17); }],
    ['panda', L('Panda', 'Panda'), '#cfeec4', (p) => { for (const m of [-1, 1]) p.e(14 + m * 9, 6, 4, 4, '#2b3548'); face(p, '#f7f9fc'); for (const m of [-1, 1]) { p.e(14 + m * 5, 15, 3, 4, '#2b3548'); p.box(14 + m * 5 - 1, 14, 2, 2, '#fff'); } nose(p, 20); }],
    ['fox', L('Fox', 'Tilki'), '#c5e8ff', (p) => { for (const m of [-1, 1]) { p.tri(14 + m * 8, 1, 9, '#ee7430'); p.tri(14 + m * 8, 5, 4, '#2b3548'); } for (let y = 0; y < 16; y++) { const w = Math.round(12 * (1 - (y / 17) ** 2)); p.box(14 - w, 10 + y, 2 * w + 1, 1, '#ee7430'); } for (const m of [-1, 1]) p.e(14 + m * 6, 18, 4, 3, '#fff'); p.eyes(14, 14, 5, 2); p.box(13, 24, 3, 2, PAL.K); }],
    ['frog', L('Frog', 'Kurbağa'), '#ffd1c4', (p) => { p.e(14, 18, 12, 8, '#5cbf4c'); for (const m of [-1, 1]) { p.e(14 + m * 7, 8, 5, 5, '#5cbf4c'); p.e(14 + m * 7, 8, 3, 3, '#fff'); p.box(13 + m * 7, 7, 3, 3, PAL.K); } p.l(5, 19, 10, 22, PAL.K); p.l(10, 22, 18, 22, PAL.K); p.l(18, 22, 23, 19, PAL.K); p.e(6, 21, 1, 1, '#ffb0a0'); p.e(22, 21, 1, 1, '#ffb0a0'); }],
    ['chick', L('Chick', 'Civciv'), '#c5e8ff', (p) => { p.e(14, 16, 10, 10, '#ffdb4a'); p.e(17, 20, 6, 5, '#f2bf2a'); p.e(13, 15, 9, 9, '#ffdb4a'); p.box(13, 3, 2, 4, '#f2bf2a'); p.box(16, 4, 2, 3, '#f2bf2a'); p.eyes(14, 12, 5, 3); p.box(11, 16, 6, 2, '#ff9a2e'); p.box(12, 18, 4, 1, '#ea7d14'); }],
    ['pig', L('Pig', 'Domuz'), '#cfeec4', (p) => { for (const m of [-1, 1]) p.tri(14 + m * 8, 4, 6, '#f088a0', false); face(p, '#ffadbf'); p.e(14, 19, 5, 4, '#f088a0'); p.box(11, 18, 2, 3, '#a84560'); p.box(16, 18, 2, 3, '#a84560'); p.eyes(14, 12, 6, 2); }],
    ['penguin', L('Penguin', 'Penguen'), '#ffe3a8', (p) => { p.e(14, 14, 10, 12, '#2b3548'); p.e(14, 18, 7, 8, '#fff'); for (const m of [-1, 1]) p.e(14 + m * 4, 10, 4, 4, '#fff'); p.eyes(14, 9, 4, 2); p.tri(14, 13, 4, '#ff9a2e', false); for (const m of [-1, 1]) p.box(14 + m * 5 - 2, 25, 5, 2, '#ff9a2e'); }],
    ['owl', L('Owl', 'Baykuş'), '#dcbcff', (p) => { for (const m of [-1, 1]) p.tri(14 + m * 7, 1, 6, '#8a5a34'); p.e(14, 15, 11, 11, '#8a5a34'); p.e(14, 21, 7, 5, '#d9a970'); for (const m of [-1, 1]) { p.e(14 + m * 5, 12, 5, 5, '#ffe9b8'); p.e(14 + m * 5, 12, 2, 2, PAL.K); p.box(14 + m * 5 - 1, 11, 1, 1, '#fff'); } p.tri(14, 15, 4, '#ff9a2e', false); }],
    ['fish', L('Fish', 'Balık'), '#bfe3f7', (p) => { for (let i = 0; i < 8; i++) p.box(20 + i, 14 - i, 1, 2 * i + 1, '#ea7d14'); p.e(12, 14, 11, 8, '#ff9a2e'); p.box(11, 7, 3, 15, '#fff'); p.box(17, 9, 3, 11, '#fff'); p.e(11, 5, 4, 1, '#ea7d14'); p.box(4, 11, 3, 3, '#fff'); p.box(4, 12, 2, 2, PAL.K); p.l(2, 17, 5, 18, '#9c4a08'); }]
  ];
  // Flags fill 26 x 17 pixels.
  const FX = 1, FY = 5, FW = 26, FH = 17;
  const rows3 = (a, b, c) => (p) => { p.box(FX, FY, FW, FH, b); p.box(FX, FY, FW, 6, a); p.box(FX, FY + 11, FW, 6, c); };
  const cols3 = (a, b, c) => (p) => { p.box(FX, FY, FW, FH, b); p.box(FX, FY, 9, FH, a); p.box(FX + 17, FY, 9, FH, c); };
  const cross = (ground, col, inner) => (p) => { p.box(FX, FY, FW, FH, ground); p.box(FX + 7, FY, 5, FH, col); p.box(FX, FY + 6, FW, 5, col); if (inner) { p.box(FX + 8, FY, 3, FH, inner); p.box(FX, FY + 7, FW, 3, inner); } };
  const SEA = '#cfe6f5', LAND = '#ffe3a8';
  const FLAGS = [
    ['tr', L('Türkiye', 'Türkiye'), SEA, (p) => { p.box(FX, FY, FW, FH, '#e30a17'); p.e(10, 13, 5, 5, '#fff'); p.e(12, 13, 4, 4, '#e30a17'); p.box(18, 11, 1, 5, '#fff'); p.box(16, 13, 5, 1, '#fff'); p.box(17, 12, 3, 3, '#fff'); }],
    ['jp', L('Japan', 'Japonya'), LAND, (p) => { p.box(FX, FY, FW, FH, '#fff'); p.e(14, 13, 5, 5, '#bc002d'); }], ['fr', L('France', 'Fransa'), LAND, cols3('#1f3f94', '#fff', '#e1000f')], ['it', L('Italy', 'İtalya'), SEA, cols3('#009246', '#fff', '#ce2b37')],
    ['de', L('Germany', 'Almanya'), SEA, rows3('#17202e', '#dd1f26', '#ffce00')], ['br', L('Brazil', 'Brezilya'), LAND, (p) => { p.box(FX, FY, FW, FH, '#009c3b'); for (let i = -7; i <= 7; i++) { const w = Math.round(11 * (1 - Math.abs(i) / 7.5)); p.box(14 - w, 13 + i, 2 * w + 1, 1, '#ffdf00'); } p.e(14, 13, 4, 4, '#002776'); p.l(11, 12, 17, 14, '#fff'); }],
    ['se', L('Sweden', 'İsveç'), LAND, cross('#006aa7', '#fecc00')], ['ch', L('Switzerland', 'İsviçre'), SEA, (p) => { p.box(5, 4, 19, 19, '#da291c'); p.box(12, 7, 5, 13, '#fff'); p.box(8, 11, 13, 5, '#fff'); }],
    ['no', L('Norway', 'Norveç'), SEA, cross('#ba0c2f', '#fff', '#00205b')], ['ua', L('Ukraine', 'Ukrayna'), LAND, (p) => { p.box(FX, FY, FW, FH, '#0057b7'); p.box(FX, FY + 9, FW, 8, '#ffd700'); }],
    ['nl', L('Netherlands', 'Hollanda'), SEA, rows3('#ae1c28', '#fff', '#21468b')], ['pt', L('Portugal', 'Portekiz'), LAND, (p) => { p.box(FX, FY, FW, FH, '#da291c'); p.box(FX, FY, 10, FH, '#046a38'); p.e(11, 13, 4, 4, '#ffe900'); p.box(9, 11, 5, 5, '#da291c'); p.box(10, 12, 3, 3, '#fff'); p.box(11, 13, 1, 1, '#21468b'); }]
  ];
  const NIGHT = '#1a1f47', DUSK = '#3b2a63', DEEP = '#0f2b4d';
  const SPACE = [
    ['rocket', L('Rocket', 'Roket'), DEEP, (p) => { for (const m of [-1, 1]) for (let i = 0; i < 7; i++) p.box(14 + m * (4 + (i >> 1)) - 1, 15 + i, 3, 2, RED); p.e(14, 11, 5, 10, '#eef3fb'); p.e(16, 12, 2, 8, '#c9d6e6'); p.tri(14, 0, 5, RED); p.e(14, 10, 3, 3, '#2b5c9a'); p.e(14, 10, 2, 2, PAL.C); p.box(11, 20, 7, 2, PAL.g); p.tri(14, 22, 5, '#ffb03a', false); p.tri(14, 22, 3, '#fff', false); }],
    ['saturn', L('Saturn', 'Satürn'), DUSK, (p) => { for (let i = 0; i < 90; i++) { const a = i / 90 * 6.283; p.box(Math.round(14 + Math.cos(a) * 12.5), Math.round(14 + Math.sin(a) * 4 - Math.cos(a) * 3), 2, 2, '#e8b48f'); } p.e(14, 14, 8, 8, '#f0c060'); p.e(16, 17, 5, 4, '#d99a3a'); p.box(7, 11, 13, 1, '#fff0c9'); for (let i = 0; i <= 45; i++) { const a = i / 45 * 3.1416; p.box(Math.round(14 + Math.cos(a) * 12.5), Math.round(14 + Math.sin(a) * 4 - Math.cos(a) * 3), 2, 2, '#ffd9b0'); } }],
    ['moon', L('Moon', 'Ay'), NIGHT, (p) => { p.e(14, 14, 11, 11, '#dfe6f0'); p.e(18, 17, 6, 7, '#b9c6d8'); p.e(13, 13, 9, 9, '#dfe6f0'); for (const [x, y, r] of [[9, 9, 3], [17, 12, 2], [11, 18, 3], [18, 20, 2]]) { p.e(x, y, r, r - 1, '#aab8cc'); p.box(x - r + 1, y - r + 1, r, 1, '#8c9bb3'); } }],
    ['sun', L('Sun', 'Güneş'), '#7ab8e6', (p) => { for (let i = 0; i < 8; i++) { const a = i * .7854; p.l(14 + Math.cos(a) * 8, 14 + Math.sin(a) * 8, 14 + Math.cos(a) * 12, 14 + Math.sin(a) * 12, '#ff9a2e', 3); } p.e(14, 14, 8, 8, '#ffd84a'); p.e(11, 11, 3, 2, '#fff3b0'); p.eyes(14, 13, 3, 2); p.l(12, 18, 16, 18, PAL.K); }],
    ['earth', L('Earth', 'Dünya'), NIGHT, (p) => { p.e(14, 14, 11, 11, '#3f94d6'); p.e(9, 10, 5, 4, '#5cb85c'); p.e(8, 15, 3, 4, '#5cb85c'); p.e(19, 12, 3, 5, '#5cb85c'); p.e(17, 20, 4, 2, '#5cb85c'); p.box(10, 4, 8, 2, '#fff'); p.box(7, 13, 5, 1, '#fff'); p.box(15, 17, 6, 1, '#fff'); }],
    ['ufo', L('UFO', 'Uçan daire'), DUSK, (p) => { for (let i = 0; i < 9; i++) p.box(14 - 4 - (i >> 1), 18 + i, 9 + 2 * (i >> 1), 1, i % 2 ? '#fff3a0' : '#ffe14a'); p.e(14, 10, 6, 6, PAL.C); p.e(12, 8, 2, 2, '#fff'); p.e(14, 15, 12, 4, '#8398b3'); p.e(14, 14, 11, 2, '#c9d6e6'); for (const x of [6, 11, 16, 21]) p.box(x, 16, 2, 2, RED); }],
    ['comet', L('Comet', 'Kuyruklu yıldız'), DEEP, (p) => { for (let i = 0; i < 16; i++) { p.l(9 + i, 19 - i, 9 + i, 21 - i, i < 6 ? '#8fe3ff' : i < 11 ? '#4aa3df' : '#2b5c9a', Math.max(1, 6 - (i >> 1))); } p.e(8, 20, 5, 5, '#eef3fb'); p.e(9, 21, 3, 3, '#b9d6ec'); p.box(5, 17, 2, 2, '#fff'); }],
    ['astronaut', L('Astronaut', 'Astronot'), NIGHT, (p) => { p.box(4, 15, 20, 9, '#8398b3'); p.e(14, 21, 7, 6, '#fff'); p.e(14, 11, 10, 9, '#fff'); p.e(17, 13, 6, 6, '#c9d6e6'); p.e(14, 11, 8, 6, '#2b3f66'); p.e(13, 10, 6, 4, '#ffb03a'); p.box(9, 8, 4, 2, '#fff'); p.box(11, 22, 3, 2, RED); p.box(15, 22, 3, 2, '#4aa3df'); }],
    ['satellite', L('Satellite', 'Uydu'), DUSK, (p) => { for (const m of [-1, 1]) { p.box(14 + m * 9 - 4, 10, 8, 9, '#2b5c9a'); for (const y of [12, 15]) p.box(14 + m * 9 - 4, y, 8, 1, PAL.C); p.box(14 + m * 9, 10, 1, 9, PAL.C); } p.box(9, 13, 11, 3, PAL.g); p.box(11, 8, 7, 13, '#ffd257'); p.box(15, 8, 3, 13, '#d99a3a'); p.e(14, 5, 4, 2, '#eef3fb'); p.box(14, 1, 1, 4, RED); p.box(13, 21, 3, 4, PAL.g); }],
    ['mars', L('Mars', 'Mars'), DEEP, (p) => { p.e(14, 14, 11, 11, '#d9623a'); p.e(17, 18, 7, 6, '#b04526'); p.e(12, 12, 9, 8, '#d9623a'); p.box(6, 9, 8, 2, '#f0906a'); p.box(13, 13, 9, 2, '#a83c20'); p.e(9, 17, 3, 2, '#a83c20'); p.box(11, 3, 6, 2, '#fff'); }],
    ['alien', L('Alien', 'Uzaylı'), NIGHT, (p) => { for (const m of [-1, 1]) { p.l(14 + m * 4, 7, 14 + m * 7, 2, '#5cbf4c', 1); p.e(14 + m * 7, 2, 1, 1, '#ffd257'); } for (let y = 0; y < 21; y++) { const w = Math.round(y < 9 ? 11 * Math.sqrt(1 - ((y - 9) / 9.5) ** 2) : 11 * (1 - ((y - 9) / 13) ** 1.7)); p.box(14 - w, 6 + y, 2 * w + 1, 1, '#7fd45c'); } for (const m of [-1, 1]) { p.e(14 + m * 5, 15, 3, 4, PAL.K); p.box(14 + m * 5 - 1, 12, 2, 2, '#fff'); } p.box(12, 22, 5, 1, PAL.K); }],
    ['scope', L('Telescope', 'Teleskop'), DUSK, (p) => { p.l(14, 17, 8, 26, PAL.s, 2); p.l(14, 17, 20, 26, PAL.s, 2); p.l(14, 17, 14, 26, PAL.M, 2); p.l(6, 18, 14, 13, '#c9d6e6', 5); p.l(12, 14, 20, 9, RED, 7); p.l(20, 9, 22, 8, '#ffd257', 9); }]
  ];
  // Playing cards: a big suit with its letter in two corners.
  const SUIT = {
    s: [PAL.K, L('spades', 'Maça'), ['.......#.......', '......###......', '.....#####.....', '....#######....', '...#########...', '..###########..', '.#############.', '###############', '###############', '###############', '.######.######.', '..####.#.####..', '......###......', '.....#####.....']],
    h: [RED, L('hearts', 'Kupa'), ['..####...####..', '.######.######.', '###############', '###############', '###############', '###############', '.#############.', '..###########..', '...#########...', '....#######....', '.....#####.....', '......###......', '.......#.......']],
    d: [RED, L('diamonds', 'Karo'), ['.......#.......', '......###......', '.....#####.....', '....#######....', '...#########...', '..###########..', '.#############.', '..###########..', '...#########...', '....#######....', '.....#####.....', '......###......', '.......#.......']],
    c: [PAL.K, L('clubs', 'Sinek'), ['.....#####.....', '....#######....', '....#######....', '....#######....', '.....#####.....', '.####.###.####.', '###############', '###############', '###############', '.####.###.####.', '......###......', '.....#####.....', '....#######....']]
  };
  const LETTER = { A: ['.##.', '#..#', '#..#', '####', '#..#', '#..#'], K: ['#..#', '#.#.', '##..', '##..', '#.#.', '#..#'], Q: ['.##.', '#..#', '#..#', '#..#', '#.#.', '.#.#'] };
  const TITLE = { A: L('Ace', 'as'), K: L('King', 'papaz'), Q: L('Queen', 'kız') };
  const playing = (r, s) => sheet(38, 38, (c) => {
    const [col, , rows] = SUIT[s], dots = (list, x, y, turn) => { c.fillStyle = col; list.forEach((row, j) => [...row].forEach((ch, i) => { if (ch === '#') c.fillRect(turn ? x - i : x + i, turn ? y - j : y + j, 1, 1); })); };
    c.fillStyle = '#fff'; c.fillRect(0, 0, 38, 38);
    dots(rows, 12, 8); dots(LETTER[r], 3, 3); dots(LETTER[r], 34, 27, true);
  });
  const card = (r, s) => ({ id: r + s, name: LANG === 'tr' ? `${SUIT[s][1]} ${TITLE[r]}` : `${TITLE[r]} of ${SUIT[s][1]}`, img: playing(r, s), full: true });
  const drawn = (list) => list.map(([id, name, ground, paint]) => ({ id, name, ground, img: picture(paint) }));
  return { fruit: () => drawn(FRUIT), animals: () => drawn(ANIMALS), flags: () => drawn(FLAGS), space: () => drawn(SPACE), cards: () => ['A', 'K', 'Q'].flatMap((r) => ['s', 'h', 'd', 'c'].map((s) => card(r, s))) };
})();
