'use strict';
/* Shared by the three arcade games: pixel sprites, sound, input, the frame loop and the panel.
   The page runs inside a frame of the site; the address carries ?lang= and ?sound= and the game's name after #. */
const $ = (s) => document.querySelector(s);
const PAL = {
  K: '#17202e', W: '#ffffff', G: '#c9d6e6', g: '#8398b3', d: '#46546c', R: '#e8503a', r: '#9c2a1a', P: '#ff9d8a',
  Y: '#ffd257', O: '#ffb03a', o: '#c46a1a', B: '#4aa3df', b: '#2b5c9a', C: '#8fe3ff', N: '#2b3f66', T: '#7cc46a', t: '#3f8f4c', D: '#25643f',
  V: '#b07be8', v: '#6a3fa6', L: '#dcbcff', S: '#e8b48f', H: '#3a2a20', s: '#b5824f', M: '#6e4a2c'
};
const query = new URLSearchParams(location.search);
const LANG = query.get('lang') === 'tr' ? 'tr' : 'en';
const L = (en, tr) => (LANG === 'tr' ? tr : en);
const touch = matchMedia('(pointer: coarse)').matches;
const rnd = (a, b) => a + Math.random() * (b - a);
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;

function sheet(w, h, draw) {
  const c = document.createElement('canvas');
  c.width = Math.max(1, Math.ceil(w)); c.height = Math.max(1, Math.ceil(h));
  draw(c.getContext('2d'), c.width, c.height);
  return c;
}
// Rows give the left half including the centre column; the right half is mirrored.
function sprite(rows, { mirror = true, outline = false } = {}) {
  const full = rows.map((r) => (mirror ? r + [...r.slice(0, -1)].reverse().join('') : r));
  const m = outline ? 1 : 0, w = Math.max(...full.map((r) => r.length));
  return sheet(w + 2 * m, full.length + 2 * m, (c) => {
    const dot = (x, y, col) => { c.fillStyle = col; c.fillRect(x + m, y + m, 1, 1); };
    if (outline) full.forEach((r, y) => [...r].forEach((ch, x) => { if (PAL[ch]) for (const [i, j] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) dot(x + i, y + j, PAL.K); }));
    full.forEach((r, y) => [...r].forEach((ch, x) => { if (PAL[ch]) dot(x, y, PAL[ch]); }));
  });
}
const tinted = (img, color) => sheet(img.width, img.height, (c) => { c.drawImage(img, 0, 0); c.globalCompositeOperation = 'source-in'; c.fillStyle = color; c.fillRect(0, 0, img.width, img.height); });
// A filled ellipse in whole pixels, without smoothing.
function blob(c, x, y, rx, ry, color) {
  c.fillStyle = color;
  for (let j = -Math.floor(ry); j <= ry; j++) {
    const w = Math.round(rx * Math.sqrt(Math.max(0, 1 - (j / (ry + .3)) ** 2)));
    c.fillRect(Math.round(x) - w, Math.round(y) + j, 2 * w + 1, 1);
  }
}
function line(c, x0, y0, x1, y1, color, size = 1) {
  c.fillStyle = color;
  const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
  for (let i = 0; i <= n; i++) c.fillRect(Math.round(x0 + (x1 - x0) * i / n - (size - 1) / 2), Math.round(y0 + (y1 - y0) * i / n - (size - 1) / 2), size, size);
}
function ring(c, x, y, r, color, dash = 0) {
  c.fillStyle = color;
  const n = Math.ceil(r * 6.3);
  for (let i = 0; i < n; i++) if (!dash || i % (dash * 2) < dash) c.fillRect(Math.round(x + Math.cos(i / n * 6.283) * r), Math.round(y + Math.sin(i / n * 6.283) * r), 1, 1);
}

const ROWS = { scout: ['.K....', '..K..R', '..RRRR', '.RWWRR', '.RWKRr', 'RRRRRr', 'RrRRRr', '.RRrRr', 'K.RRRr', '.K.rr.', 'K..K..'] };
const ART = {
  scout: sprite(ROWS.scout),
  fighter: sprite(['...K....', '....K..L', '.C..VVVV', 'CC.VWWVL', 'CCCVWKVv', 'BCCVVVVv', '.BCVvVVv', '..BVvVvv', '..v.Vvv.', '.v..vV..', '.....O..']),
  wasp: sprite(['..K...', '...K.Y', '...YYY', '..YWWY', '.CYWKY', 'CCOYYY', 'CCKKKK', '.CYYYY', '..KKKK', '..OYYY', '...KKK', '....OY', '.....K']),
  tank: sprite(['.....K.....', '......K..T.', '.....TTTTTT', '...TTWWWTTT', '..TTTWKWTTt', '.KTTTWWWTTt', 'K.DTTTTTTtK', '..DTtTTTTTK', '.KDTTTTtTTK', 'K.DDTTTTTTK', '..DDTtTTtTK', '.K.DDTTTTTK', 'K...DDDTTTK', '.....DDDDDK'])
};
// The big beetle, drawn at any size.
function bigBug(s) {
  const w = 58 * s, h = 40 * s, x = Math.floor(w / 2), e = (c, dx, dy, rx, ry, col) => { blob(c, x + dx * s, dy * s, rx * s, ry * s, col); };
  return sheet(w, h, (c) => {
    for (const m of [-1, 1]) {
      for (const [a, b, d, f] of [[12, 14, 25, 7], [14, 20, 28, 20], [12, 26, 25, 35]]) line(c, x + m * a * s, b * s, x + m * d * s, f * s, PAL.r, Math.ceil(3 * s));
      line(c, x + m * 5 * s, 33 * s, x + m * 2 * s, 38 * s, PAL.G, Math.ceil(3 * s));
      line(c, x + m * 7 * s, 31 * s, x + m * 6 * s, 37 * s, PAL.G, Math.ceil(3 * s));
    }
    e(c, 0, 17, 21, 16, PAL.K); e(c, 0, 17, 19, 14, PAL.r); e(c, 0, 15, 17, 12, PAL.R); e(c, -6, 10, 7, 4, PAL.P);
    c.fillStyle = PAL.r; c.fillRect(x, 2 * s, Math.max(1, s), 22 * s);
    for (const m of [-1, 1]) { e(c, m * 10, 8, 3, 2, PAL.K); e(c, m * 13, 16, 3, 3, PAL.K); e(c, m * 6, 16, 2, 2, PAL.K); }
    e(c, 0, 28, 13, 8, PAL.K); e(c, 0, 28, 11, 6, '#5b2333'); e(c, 0, 26, 9, 3, '#7c3044');
    for (const m of [-1, 1]) { e(c, m * 6, 28, 4, 4, PAL.Y); e(c, m * 5, 29, 2, 2, PAL.K); line(c, x + m * 2 * s, 23 * s, x + m * 9 * s, 25 * s, PAL.K, Math.ceil(2 * s)); }
  });
}
ART.boss = bigBug(1);
ART.boss2 = bigBug(.45);
{
  const body = ['..HHHHH..', '.HHHHHHH.', '.HHSSSSH.', '.HSKSSKS.', '..SSSSSS.', '...SSSS..', '..WWWWWW.', '.WWWWWWWW', '.SWWWWWWS', '..WWWWWW.', '..NNNNNN.'];
  const o = { mirror: false };
  ART.stand = sprite([...body, '..NN..NN.', '..NN..NN.', '..KKK.KKK'], o);
  ART.step = sprite([...body, '..NNNNN..', '.NN..NN..', '.KK...KK.'], o);
  ART.air = sprite([...body, '.NN...NN.', '.NN..NN..', '.KK..KK..'], o);
}

const HEART = '<svg viewBox="0 0 9 8"><path d="M1 0h2v1h1v1h1V1h1V0h2v1h1v3H8v1H7v1H6v1H5v1H4V7H3V6H2V5H1V4H0V1h1z"/></svg>';
const COIN = '<svg viewBox="0 0 8 8" style="color:#ffd257"><path d="M2 0h4v1h1v1h1v4H7v1H6v1H2V7H1V6H0V2h1V1h1z"/><path fill="#c46a1a" d="M3 2h2v4H3z"/></svg>';
const STAR = '<svg viewBox="0 0 11 11"><path d="M5 0h1v2h1v2h4v1h-1v1H9v1H8v2h1v2H8v-1H7V9H4v1H3v1H2V9h1V7H2V6H1V5H0V4h4V2h1z"/></svg>';

const stars = (n) => `<div class="stars">${[1, 2, 3].map((i) => `<i class="${i <= n ? 'on' : ''}">${STAR}</i>`).join('')}</div>`;
const swap = (rows, from, to) => rows.map((r) => [...r].map((ch) => { const i = from.indexOf(ch); return i < 0 ? ch : to[i]; }).join(''));
// Opens the shared score table of a game; missing while no database is set.
const SCORES = Scores.on ? `<button class="btn" data-do="scores">${Scores.title(LANG)}</button>` : '';
const MENU = `<button class="btn" data-do="menu">${L('Menu', 'Menü')}</button>`;

const App = {
  games: {}, cur: null, state: 'idle', sound: query.get('sound') === '1', speed: 1, W: 0, H: 0, scale: 1, shake: 0, keys: {},
  ctx: $('#cv').getContext('2d'),
  beep(notes, len = .07, type = 'square', vol = .035) {
    if (!this.sound || !this.audio || this.state === 'idle') return;
    if (notes.length === 1 && this.audio.currentTime - (this.lastBeep || 0) < .035) return;
    this.lastBeep = this.audio.currentTime;
    notes.forEach((f, i) => {
      const o = this.audio.createOscillator(), g = this.audio.createGain(), t = this.audio.currentTime + i * len;
      o.type = type; o.frequency.setValueAtTime(f, t);
      if (notes.length === 1) o.frequency.exponentialRampToValueAtTime(f * .6, t + len);
      g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(.0008, t + len);
      o.connect(g).connect(this.audio.destination); o.start(t); o.stop(t + len);
    });
  },
  pop(x, y, text, cls = '') {
    const box = $('#pops');
    if (this.state === 'idle' || box.childElementCount > 24) return;
    const s = document.createElement('span');
    s.className = cls; s.textContent = text;
    s.style.top = Math.max(60, y * this.scale) + 'px';
    s.onanimationend = () => s.remove();
    box.append(s);
    const half = Math.min(box.clientWidth / 2, s.offsetWidth / 2 + 8);
    s.style.left = clamp(x * this.scale, half, box.clientWidth - half) + 'px';
  },
  banner(big, small = '') {
    if (this.state === 'idle') return;
    const b = $('#banner'); b.innerHTML = `<b>${big}</b><span>${small}</span>`;
    b.classList.remove('show'); void b.offsetWidth; b.classList.add('show');
  },
  panel(html, look = '') {
    const p = $('#panel');
    p.hidden = !html; p.innerHTML = html || ''; p.className = look; p.scrollTop = 0;
    $('#pause').disabled = this.state !== 'play';
  },
  load(key, fallback) {
    try { return { ...fallback, ...JSON.parse(localStorage.getItem('arcade-' + key)) }; } catch (e) { return { ...fallback }; }
  },
  save(key, value) { try { localStorage.setItem('arcade-' + key, JSON.stringify(value)); } catch (e) { /* storage can be blocked */ } },
  open(name) {
    if (!this.games[name]) name = 'space';
    this.name = name; this.cur = this.games[name];
    $('#title').textContent = document.title = this.cur.title;
    this.menu();
  },
  menu() {
    this.state = 'idle'; this.speed = 1; this.clear();
    $('#stage').className = 'idle ' + this.name;
    this.resize(); this.cur.reset(true); this.cur.menu();
  },
  clear() { for (const id of ['hud', 'bar', 'board', 'pops']) $('#' + id).innerHTML = ''; $('#banner').classList.remove('show'); this.keys = {}; this.shake = 0; },
  play(data = {}) {
    if (!this.audio) { const A = window.AudioContext || window.webkitAudioContext; if (A) this.audio = new A(); }
    this.audio?.resume();
    this.clear(); this.state = 'play'; this.speed = 1;
    $('#stage').classList.remove('idle');
    this.panel(''); this.cur.reset(false, data); $('#cv').focus({ preventScroll: true });
  },
  // Back into a running game after a panel with a choice.
  go() { this.state = 'play'; this.keys = {}; this.panel(''); $('#cv').focus({ preventScroll: true }); },
  // With the name of a board the panel also shows its best five, above the buttons.
  end(html, look, board) {
    this.state = 'over'; this.keys = {}; this.panel(html, look);
    if (!board || !Scores.on) return;
    const box = document.createElement('div');
    [...document.querySelectorAll('#panel>.row')].pop().before(box);
    Scores.mount(box, { lang: LANG, boards: this.cur.boards().filter((b) => b.id === board), rows: 5 });
  },
  scores() {
    this.panel(`<h1>${Scores.title(LANG)}</h1><div></div><div class="row">${MENU}</div>`, 'side');
    Scores.mount($('#panel>div'), { lang: LANG, boards: this.cur.boards(), at: this.cur.board?.() });
  },
  pause(on) {
    if (on && this.state === 'play') {
      this.state = 'pause'; this.keys = {};
      this.panel(`<h1>${L('Paused', 'Duraklatıldı')}</h1><div class="row"><button class="btn gold" data-do="resume">${L('Continue', 'Devam et')}</button>${MENU}</div>`);
      $('#panel .btn').focus();
    } else if (!on && this.state === 'pause') { this.state = 'play'; this.panel(''); $('#cv').focus({ preventScroll: true }); }
  },
  resize() {
    const st = $('#stage'), w = st.clientWidth, h = st.clientHeight, dpr = window.devicePixelRatio || 1;
    if (!w || !h) return;
    // Whole device pixels per sprite pixel keep the pixels square.
    this.scale = Math.max(1, Math.floor(this.cur.fit(w, h) * dpr)) / dpr;
    this.W = Math.ceil(w / this.scale); this.H = Math.ceil(h / this.scale);
    const c = $('#cv');
    c.width = this.W; c.height = this.H; c.style.width = this.W * this.scale + 'px'; c.style.height = this.H * this.scale + 'px';
    this.ctx.imageSmoothingEnabled = false;
    this.cur.resized?.();
  },
  frame(now) {
    this.rest = Math.min((this.rest || 0) + now - (this.last || now), 100); this.last = now;
    const run = this.state !== 'pause' && !(calm && this.state === 'idle');
    while (this.rest >= 1000 / 60) {
      this.rest -= 1000 / 60;
      if (run) for (let i = 0; i < this.speed; i++) this.cur.update();
      if (this.shake > 0) this.shake--;
    }
    const s = this.shake && !calm ? Math.min(3, this.shake / 5) : 0;
    this.ctx.setTransform(1, 0, 0, 1, Math.round(rnd(-s, s)), Math.round(rnd(-s, s)));
    this.cur.draw(this.ctx);
    requestAnimationFrame((t) => this.frame(t));
  },
  boot() {
    const cv = $('#cv'), at = (e) => { const r = cv.getBoundingClientRect(); return { x: (e.clientX - r.left) / this.scale, y: (e.clientY - r.top) / this.scale, touch: e.pointerType !== 'mouse', id: e.pointerId }; };
    addEventListener('hashchange', () => this.open(location.hash.slice(1)));
    new ResizeObserver(() => this.resize()).observe($('#stage'));
    addEventListener('keydown', (e) => {
      if (e.ctrlKey || e.metaKey || e.altKey) return;
      if (e.code === 'Escape' || e.code === 'KeyP') { this.pause(this.state === 'play'); return; }
      if (this.state !== 'play') return;
      const onButton = document.activeElement?.closest('button,a');
      if (/^(Arrow|Space)/.test(e.code) && !(onButton && (e.code === 'Space' || this.name === 'memory'))) e.preventDefault();
      if (!e.repeat && !(onButton && e.code === 'Space')) this.cur.key?.(e.code);
      this.keys[e.code] = true;
    });
    addEventListener('keyup', (e) => { this.keys[e.code] = false; });
    addEventListener('blur', () => { this.keys = {}; });
    document.addEventListener('visibilitychange', () => { if (document.hidden) this.pause(true); });
    for (const type of ['down', 'move', 'up', 'cancel', 'leave']) cv.addEventListener('pointer' + type, (e) => {
      if (type === 'down') { cv.focus({ preventScroll: true }); if (e.pointerType !== 'mouse') cv.setPointerCapture(e.pointerId); }
      if (this.state === 'play') this.cur.pointer?.(type, at(e));
    });
    cv.addEventListener('contextmenu', (e) => e.preventDefault());
    $('#panel').addEventListener('click', (e) => {
      const b = e.target.closest('[data-do]');
      if (!b) return;
      const d = b.dataset.do;
      if (d === 'play') this.play(b.dataset); else if (d === 'resume') this.pause(false); else if (d === 'menu') this.menu(); else if (d === 'scores') this.scores();
      else this.cur.act(d, b.dataset);
    });
    $('#pause').onclick = () => this.pause(this.state === 'play');
    const tell = (data) => { if (parent !== window) parent.postMessage({ arcade: data }, location.origin); };
    const icon = () => $('#sound').setAttribute('aria-pressed', this.sound);
    $('#sound').onclick = () => { this.sound = !this.sound; icon(); tell(this.sound ? 'sound-on' : 'sound-off'); };
    $('#close').onclick = () => (parent === window ? location.assign('../') : tell('close'));
    icon(); document.documentElement.lang = LANG;
    for (const [id, name] of [['pause', L('Pause', 'Duraklat')], ['sound', L('Sound', 'Ses')], ['close', L('Close', 'Kapat')], ['cv', L('Game', 'Oyun alanı')]]) $('#' + id).setAttribute('aria-label', name);
    this.open(location.hash.slice(1));
    requestAnimationFrame((t) => this.frame(t));
  }
};
// Sparks used by every game.
const Sparks = () => {
  let list = [];
  return {
    burst(x, y, colors, n = 10, v = 1.6, size = 2) { if (list.length < 400) for (let i = 0; i < n; i++) { const a = rnd(0, 6.283), s = rnd(.2, v); list.push({ x, y, vx: Math.cos(a) * s, vy: Math.sin(a) * s, t: rnd(14, 38), c: colors[i % colors.length], s: size }); } },
    update(g = 0) { list = list.filter((p) => { p.x += p.vx; p.y += p.vy; p.vx *= .96; p.vy = p.vy * .96 + g; return --p.t > 0; }); },
    draw(c) { for (const p of list) { c.fillStyle = p.c; const s = p.t < 10 ? 1 : p.s; c.fillRect(Math.round(p.x), Math.round(p.y), s, s); } }
  };
};
