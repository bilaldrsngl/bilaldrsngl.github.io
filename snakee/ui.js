/* The window around SNAKEE: menu, score, sounds and controls. */
import { createGame } from './game.js?v=9';
import { SKINS } from './models.js?v=9';
import '../scores/scores.js?v=1';

const TEXT = {
  en: {
    islands: 'Islands', endless: 'Endless', longer: 'Longer!', full: 'No room left!', filled: 'Island filled', islandsHow: 'Eat apples, reach the next island', endlessHow: 'Grow until there is no room to move', again: 'Play again', resume: 'Continue', menu: 'Menu', pause: 'Pause', sound: 'Sound', close: 'Close',
    paused: 'Paused', over: 'Game over', record: 'New record!', best: 'Best', score: 'Score', dash: 'Dash', bonus: 'bonus',
    howKeys: 'Hold A or D (or the left and right arrows) to turn; the longer you hold, the more it turns. W or Space dashes, S slows down.', howTouch: 'Drag anywhere to choose the direction. Hold the dash button to speed up.',
    howBugs: 'Beetles hurt, but a dash squashes them.', skin: 'Snake', locked: (n) => `Opens at ${n} points`,
    meadow: 'Meadow', desert: 'Desert', snow: 'Snow', night: 'Night garden',
    magnet: 'Magnet', shield: 'Shield', star: 'Double score', heart: 'Extra heart',
    apples: 'Apples', bugs: 'Beetles', combo: 'Best combo', island: 'Island', opened: 'New snake opened!',
    skins: { sky: 'Sky', coral: 'Coral', tiger: 'Tiger', galaxy: 'Galaxy' }
  },
  tr: {
    islands: 'Adalar', endless: 'Sonsuz', longer: 'Uzadın!', full: 'Yer kalmadı!', filled: 'Ada doluluğu', islandsHow: 'Elmaları ye, sonraki adaya geç', endlessHow: 'Hareket edecek yer kalmayana dek uza', again: 'Tekrar oyna', resume: 'Devam et', menu: 'Menü', pause: 'Duraklat', sound: 'Ses', close: 'Kapat',
    paused: 'Duraklatıldı', over: 'Oyun bitti', record: 'Yeni rekor!', best: 'Rekor', score: 'Skor', dash: 'Hızlan', bonus: 'bonus',
    howKeys: 'A ve D ya da sol ve sağ ok ile dönersin, ne kadar basarsan o kadar döner. W veya boşluk hızlandırır, S yavaşlatır.', howTouch: 'Yön için ekranda parmağını sürükle. Hızlan düğmesine basılı tutunca atağa geçersin.',
    howBugs: 'Böcekler can yakar, ama hızlanırken onları ezersin.', skin: 'Yılan', locked: (n) => `${n} puanda açılır`,
    meadow: 'Çayır', desert: 'Çöl', snow: 'Kar', night: 'Gece bahçesi',
    magnet: 'Mıknatıs', shield: 'Kalkan', star: 'Çift puan', heart: 'Ek can',
    apples: 'Elma', bugs: 'Böcek', combo: 'En iyi seri', island: 'Ada', opened: 'Yeni yılan açıldı!',
    skins: { sky: 'Gök', coral: 'Mercan', tiger: 'Kaplan', galaxy: 'Galaksi' }
  }
};

const HEART = '<svg viewBox="0 0 9 8" aria-hidden="true"><path d="M1 0h2v1h1v1h1V1h1V0h2v1h1v3H8v1H7v1H6v1H5v1H4V7H3V6H2V5H1V4H0V1h1z"/></svg>';
const icon = (path) => `<svg viewBox="0 0 7 7" aria-hidden="true"><path d="${path}"/></svg>`;
const PAUSE = icon('M1 0h2v7H1zM4 0h2v7H4z');
const CLOSE = icon('M0 0h2v1h1v1h1V1h1V0h2v2H6v1H5v1h1v1h1v2H5V6H4V5H3v1H2v1H0V5h1V4h1V3H1V2H0z');
const SOUND = icon('M0 2h1v3H0zM1 2h1v3H1zM2 1h1v5H2zM3 0h1v7H3zM5 2h1v3H5z');
const MUTED = icon('M0 2h1v3H0zM1 2h1v3H1zM2 1h1v5H2zM3 0h1v7H3zM5 2h1v1H5zM6 3h1v1H6zM5 4h1v1H5z');

// One bar of a small tune per world: bass on the beat, melody between.
const TUNES = {
  meadow: [262, 330, 392, 330, 440, 392, 330, 294, 262, 330, 392, 523, 440, 392, 330, 392],
  desert: [294, 311, 370, 392, 370, 311, 294, 220, 294, 370, 440, 466, 440, 370, 311, 294],
  snow: [523, 392, 330, 392, 494, 392, 330, 294, 440, 349, 294, 349, 392, 494, 587, 494],
  night: [220, 262, 330, 415, 330, 262, 220, 165, 175, 220, 262, 349, 262, 220, 196, 247]
};

export function openSnakee(dialog, site) {
  const text = (key) => TEXT[site.lang()][key];
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  dialog.innerHTML = `
    <canvas id="snake-game" role="img" tabindex="-1" aria-label="SNAKEE"></canvas>
    <div class="s-hud">
      <div class="s-left"><p class="s-score"></p><p class="s-best"></p><p class="s-powers"></p></div>
      <div class="s-mid"><p class="s-world"></p><p class="s-apples"></p></div>
      <div class="s-right"><p class="s-hearts"></p></div>
    </div>
    <p class="s-combo" hidden></p>
    <div class="s-pops" aria-hidden="true"></div>
    <i class="s-guide" hidden></i>
    <div class="s-tools">
      <button type="button" class="square" data-do="pause">${PAUSE}</button>
      <button type="button" class="square" data-do="sound"></button>
      <button type="button" class="square" data-do="close">${CLOSE}</button>
    </div>
    <div class="s-energy"><i></i><button type="button" data-do="dash"></button></div>
    <div class="s-stick" hidden><i></i></div>
    <div class="s-wipe"></div>
    <div class="s-banner" role="status"></div>
    <div class="s-panel"></div>`;
  const $ = (selector) => dialog.querySelector(selector);
  const canvas = $('canvas'), panel = $('.s-panel'), stick = $('.s-stick'), combo = $('.s-combo'), arrow = $('.s-guide');
  const KEYS_BEST = { islands: 'snakee-best', endless: 'snakee-best-endless' };
  const records = { islands: Number(site.recall(KEYS_BEST.islands)) || 0, endless: Number(site.recall(KEYS_BEST.endless)) || 0 };
  const record = () => Math.max(records.islands, records.endless); // opens snakes, whatever the mode
  const modeOf = (state) => state.endless ? 'endless' : 'islands';
  let skin = SKINS.find((s) => s.id === site.recall('snakee-skin') && s.from <= record()) || SKINS[0];
  const touch = matchMedia('(pointer: coarse)');

  /* ---------- What the game tells the page ---------- */

  const shown = {};
  function write(selector, value) {
    if (shown[selector] !== value) { shown[selector] = value; $(selector).innerHTML = value; }
  }
  function banner(title, line) {
    const box = $('.s-banner');
    box.innerHTML = `<b>${title}</b>${line ? `<span>${line}</span>` : ''}`;
    box.classList.remove('show');
    void box.offsetWidth; // restart the animation
    box.classList.add('show');
  }
  const events = {
    name: ({ type }) => text(type),
    frame(state) {
      music(state);
      if (state.mode === 'idle') return;
      write('.s-score', String(state.score));
      write('.s-best', `${text('best')} ${Math.max(records[modeOf(state)], state.score)}`);
      write('.s-hearts', state.endless ? `<span class="s-fill" style="--fill:${state.filled}%">${state.filled}%</span>` : [0, 1, 2].map((i) => `<span class="${i < state.hearts ? 'on' : ''}">${HEART}</span>`).join(''));
      write('.s-world', state.endless ? text('endless') : `${state.level + 1}. ${text(state.themeId)}`);
      write('.s-apples', state.endless ? `<b>${state.total}</b><i class="on"></i>` : Array.from({ length: state.goal }, (_, i) => `<i class="${i < state.eaten ? 'on' : ''}"></i>`).join(''));
      write('.s-powers', [state.shield ? 'shield' : '', state.magnet > 0 ? 'magnet' : '', state.star > 0 ? 'star' : ''].filter(Boolean)
        .map((type) => `<span class="${type}">${text(type)}${state[type] === true ? '' : ` ${Math.ceil(state[type])}`}</span>`).join(''));
      combo.hidden = state.combo < 2;
      if (state.combo > 1) {
        write('.s-combo', `<b>x${state.combo}</b><i></i>`);
        combo.lastElementChild.style.width = `${state.comboLeft / 4.5 * 100}%`;
      }
      arrow.hidden = !state.guide;
      if (state.guide) {
        arrow.style.left = `${state.guide.x * 100}%`;
        arrow.style.top = `${state.guide.y * 100}%`;
        arrow.style.rotate = `${state.guide.angle}rad`;
      }
      const energy = $('.s-energy');
      energy.style.setProperty('--fill', state.energy);
      energy.classList.toggle('low', state.energy < 0.2);
    },
    pop({ text: label, kind, x, y }) {
      if (game.state.mode !== 'play') return;
      const item = document.createElement('span');
      item.className = kind;
      item.textContent = label;
      item.style.left = `${x * 100}%`;
      item.style.top = `${y * 100}%`;
      item.addEventListener('animationend', () => item.remove());
      $('.s-pops').append(item);
    },
    eat({ combo: n, gold }) { quiet(() => site.beep(gold ? [784, 988, 1319] : [523 * 2 ** (n / 12), 784 * 2 ** (n / 12)], 0.06)); },
    power() { quiet(() => site.beep([523, 659, 784, 1047], 0.06)); },
    squash() { quiet(() => site.beep([180, 120, 420], 0.06)); },
    shieldLost() { quiet(() => site.beep([700, 420], 0.08)); },
    hurt() { quiet(() => site.beep([220, 165, 110], 0.09)); },
    clear({ bonus }) {
      quiet(() => site.beep([523, 659, 784, 1047, 784, 1047], 0.1));
      if (game.state.mode === 'play') banner(`+${bonus}`, text('bonus'));
      const wipe = $('.s-wipe');
      wipe.classList.remove('go');
      void wipe.offsetWidth;
      wipe.classList.add('go');
    },
    level({ level, theme }) {
      game.state.themeId = theme;
      if (game.state.endless) banner(text('endless'), text(theme));
      else banner(text(theme), `${text('island')} ${level + 1}`);
    },
    pause() { showPause(); },
    over(state) {
      const mode = modeOf(state), before = record(), isRecord = state.score > records[mode];
      if (isRecord) { records[mode] = state.score; site.remember(KEYS_BEST[mode], state.score); }
      const opened = SKINS.some((s) => s.from > before && s.from <= record());
      quiet(() => site.beep(isRecord ? [392, 523, 659, 784] : [330, 262, 196], 0.14));
      release();
      setTimeout(() => { if (game.state.mode === 'over') showOver(state, isRecord, opened); }, 900);
    }
  };
  const quiet = (sound) => { if (game.state.mode !== 'idle') sound(); };
  const game = createGame(canvas, { calm, emit: (name, data) => events[name]?.(data) });
  game.dress(skin.id);

  let nextNote = 0, note = 0;
  function music(state) {
    if (state.mode !== 'play' || !site.soundOn()) return;
    const now = performance.now();
    if (now < nextNote) return;
    const tune = TUNES[state.themeId] || TUNES.meadow;
    if (note % 4 === 0) site.beep([tune[note % 16] / 4], 0.28, 'triangle');
    if (note % 2 === 0 || note % 8 === 7) site.beep([tune[note % 16]], 0.14, 'sine');
    note++;
    nextNote = now + (state.dashing ? 130 : 170);
  }

  /* ---------- Menus ---------- */

  function show(html) {
    panel.innerHTML = html;
    panel.hidden = false;
    dialog.classList.add('menu');
    panel.querySelector('.btn.gold')?.focus();
  }
  function skins() {
    return `<div class="s-skins" role="group" aria-label="${text('skin')}">${SKINS.map((s) => {
      const locked = s.from > record();
      return `<button type="button" data-skin="${s.id}" aria-pressed="${s === skin}" ${locked ? 'disabled' : ''} style="--a:${s.base};--b:${s.mark};--c:${s.belly}"><i></i><span>${locked ? text('locked')(s.from) : text('skins')[s.id]}</span></button>`;
    }).join('')}</div>`;
  }
  function showMenu() {
    release();
    if (game.state.mode !== 'idle') game.demo();
    dialog.classList.add('idle');
    show(`<h2 id="snake-title">SNAKEE</h2><div class="s-modes">${['islands', 'endless'].map((mode) => `<div><button type="button" class="btn ${mode === 'islands' ? 'gold' : 'blue'}" data-do="${mode}">${text(mode)}</button>
      <p>${text(`${mode}How`)}</p>${records[mode] ? `<p class="s-record">${text('best')} ${records[mode]}</p>` : ''}</div>`).join('')}</div>${skins()}
      ${Scores.on ? `<button type="button" class="btn" data-do="scores">${Scores.title(site.lang())}</button>` : ''}
      <p class="s-how">${text(touch.matches ? 'howTouch' : 'howKeys')} ${text('howBugs')}</p>`);
  }
  function showPause() {
    release();
    show(`<h2>${text('paused')}</h2><div class="row"><button type="button" class="btn gold" data-do="resume">${text('resume')}</button>
      <button type="button" class="btn" data-do="menu">${text('menu')}</button></div><p class="s-how">${text(touch.matches ? 'howTouch' : 'howKeys')} ${text('howBugs')}</p>`);
  }
  function showOver(state, isRecord, opened) {
    show(`<h2>${text(isRecord ? 'record' : state.reason === 'full' ? 'full' : 'over')}</h2><p class="s-total">${state.score}</p>
      <dl><div><dt>${text('apples')}</dt><dd>${state.total}</dd></div><div><dt>${text('bugs')}</dt><dd>${state.squashed}</dd></div>
      <div><dt>${text(state.endless ? 'filled' : 'combo')}</dt><dd>${state.endless ? `${state.filled}%` : `x${state.best}`}</dd></div><div><dt>${text('best')}</dt><dd>${records[modeOf(state)]}</dd></div></dl>
      ${isRecord && state.reason === 'full' ? `<p class="s-tag">${text('full')}</p>` : ''}${opened ? `<p class="s-tag">${text('opened')}</p>` : ''}
      ${Scores.on ? '<div class="s-scores"></div>' : ''}
      <div class="row"><button type="button" class="btn gold" data-do="again">${text('again')}</button><button type="button" class="btn" data-do="menu">${text('menu')}</button></div>`);
    table(modeOf(state), 5);
  }
  // The table shared by all visitors, one for each mode.
  function table(mode, rows) {
    if (!Scores.on) return;
    const boards = Object.keys(records).map((m) => ({ id: `snakee-${m}`, label: text(m), show: String, best: records[m] }));
    Scores.mount($('.s-scores'), { lang: site.lang(), boards: mode ? boards.filter((b) => b.id === `snakee-${mode}`) : boards, rows });
  }
  function showScores() {
    show(`<h2>${Scores.title(site.lang())}</h2><div class="s-scores"></div><div class="row"><button type="button" class="btn" data-do="menu">${text('menu')}</button></div>`);
    table();
  }
  function hide() {
    panel.hidden = true;
    dialog.classList.remove('menu', 'idle');
    canvas.focus();
  }
  function soundIcon() {
    const button = $('[data-do=sound]');
    button.innerHTML = site.soundOn() ? SOUND : MUTED;
    button.setAttribute('aria-pressed', site.soundOn());
  }

  const actions = {
    islands() { hide(); game.play(); },
    endless() { hide(); game.play(true); },
    again() { hide(); game.play(game.state.endless); },
    resume() { hide(); game.resume(); },
    pause() { if (game.state.mode === 'play') game.pause(); else if (game.state.mode === 'pause') actions.resume(); },
    menu: showMenu,
    scores: showScores,
    sound() { site.toggleSound(); soundIcon(); },
    close() { dialog.close(); }
  };
  dialog.addEventListener('click', (event) => {
    const button = event.target.closest('button');
    if (!button) return;
    if (button.dataset.skin) {
      skin = SKINS.find((s) => s.id === button.dataset.skin);
      site.remember('snakee-skin', skin.id);
      game.dress(skin.id);
      panel.querySelectorAll('[data-skin]').forEach((b) => b.setAttribute('aria-pressed', b === button));
    }
    actions[button.dataset.do]?.();
  });

  /* ---------- Controls ---------- */

  // Left and right turn the snake as seen from its own head, for as long as they are held.
  const KEYS = { ArrowLeft: 'left', KeyA: 'left', ArrowRight: 'right', KeyD: 'right', ArrowUp: 'dash', KeyW: 'dash', Space: 'dash', ShiftLeft: 'dash', ShiftRight: 'dash', ArrowDown: 'brake', KeyS: 'brake' };
  let held = []; // oldest first: with left and right both down the newer one counts
  function applyKeys() {
    const down = held.map((code) => KEYS[code]);
    game.turnKey({ left: 1, right: -1 }[down.filter((action) => action === 'left' || action === 'right').pop()] || 0);
    game.input.dash = down.includes('dash');
    game.input.brake = down.includes('brake');
  }
  function release() {
    held = [];
    finger = null;
    stick.hidden = true;
    Object.assign(game.input, { x: 0, z: 0, held: false, turn: 0, brake: false, dash: false });
  }
  // Listening on the window: a click can move the focus out of the game.
  window.addEventListener('keydown', (event) => {
    if (!dialog.open) return;
    if (event.ctrlKey || event.metaKey || event.altKey) return;
    if (event.code === 'KeyP' && !event.repeat) { actions.pause(); return; }
    if (event.code === 'Escape' && game.state.mode === 'play') { event.preventDefault(); game.pause(); return; }
    if (game.state.mode !== 'play') return;
    if (KEYS[event.code]) {
      event.preventDefault();
      if (!held.includes(event.code)) { held.push(event.code); applyKeys(); }
    }
  });
  window.addEventListener('keyup', (event) => {
    // macOS sends no keyup for keys let go while Cmd is down.
    if (event.key === 'Meta') { held = []; applyKeys(); }
    if (held.includes(event.code)) { held = held.filter((code) => code !== event.code); applyKeys(); }
  });

  // Press anywhere and pull: the direction from the first point steers.
  let finger = null;
  canvas.addEventListener('pointerdown', (event) => {
    if (game.state.mode !== 'play' || finger) return;
    event.preventDefault();
    try { canvas.setPointerCapture(event.pointerId); } catch (e) { /* the pointer is already gone */ }
    finger = { id: event.pointerId, x: event.clientX, y: event.clientY };
    const box = dialog.getBoundingClientRect();
    stick.style.left = `${event.clientX - box.left}px`;
    stick.style.top = `${event.clientY - box.top}px`;
    stick.firstElementChild.style.transform = '';
    stick.hidden = false;
  });
  canvas.addEventListener('pointermove', (event) => {
    if (finger?.id !== event.pointerId) return;
    const x = event.clientX - finger.x, y = event.clientY - finger.y;
    const size = Math.hypot(x, y);
    if (size < 8) return;
    game.steer(x / size, y / size);
    // The first point is pulled along, so turning back needs only a short move.
    const extra = Math.max(0, size - 40) / size;
    finger.x += x * extra;
    finger.y += y * extra;
    const box = dialog.getBoundingClientRect();
    stick.style.left = `${finger.x - box.left}px`;
    stick.style.top = `${finger.y - box.top}px`;
    stick.firstElementChild.style.transform = `translate(${x * (1 - extra)}px,${y * (1 - extra)}px)`;
  });
  for (const type of ['pointerup', 'pointercancel']) {
    canvas.addEventListener(type, (event) => {
      if (finger?.id !== event.pointerId) return;
      finger = null;
      stick.hidden = true;
      game.input.held = false;
    });
  }
  const dash = $('[data-do=dash]');
  dash.addEventListener('pointerdown', (event) => { event.preventDefault(); game.input.dash = true; });
  for (const type of ['pointerup', 'pointercancel', 'pointerleave']) dash.addEventListener(type, () => { game.input.dash = false; });
  dialog.addEventListener('contextmenu', (event) => event.preventDefault());

  window.addEventListener('blur', () => { release(); game.pause(); });
  document.addEventListener('visibilitychange', () => {
    game.pause();
    if (document.hidden) game.stop();
    else if (dialog.open) game.run();
  });
  dialog.addEventListener('close', () => { release(); game.stop(); });

  function open() {
    $('[data-do=pause]').setAttribute('aria-label', text('pause'));
    $('[data-do=sound]').setAttribute('aria-label', text('sound'));
    $('[data-do=close]').setAttribute('aria-label', text('close'));
    dash.textContent = text('dash');
    soundIcon();
    game.demo();
    showMenu();
    game.run();
  }
  return { open, game };
}
