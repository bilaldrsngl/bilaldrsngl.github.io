'use strict';

const $ = (selector) => document.querySelector(selector);
const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');

function remember(key, value) {
  try { localStorage.setItem(key, value); } catch (e) { /* storage can be blocked */ }
}
function recall(key) {
  try { return localStorage.getItem(key); } catch (e) { return null; }
}

/* ---------- Language ---------- */

// The English text of the page lives in index.html; it is read from there once.
const strings = {
  tr: {
    skip: 'Projelere geç', navProjects: 'Projeler', navAbout: 'Hakkımda', navContact: 'İletişim',
    gameLabel: 'Mini oyun. Ok tuşları yürütür, boşluk zıplatır. Yetenekleri toplamak için bloklara vur, böceklerin üstüne zıpla, sonra bayrağa ulaş.',
    intro: 'Atatürk Üniversitesi’nde Bilgisayar Mühendisliği öğrencisiyim. C#, C++ ve Unity ile oyun geliştirmeye ilerliyorum.',
    play: 'Oyna', seeProjects: 'Projelere bak', left: 'Sola yürü', right: 'Sağa yürü', jump: 'Zıpla',
    projects: 'Projeler', level1: 'Bölüm 1', level2: 'Bölüm 2', complete: 'Tamamlandı', look: 'İçine bak',
    current: 'Şu anki bölüm', building: 'Geliştiriliyor', memoCourse: 'Kendi mobil uygulamam, önce Android',
    memoText: 'Fotoğraf ve videolarını dönen bir 3D dünyaya yerleştiren uygulama. Anılarını şehir şehir sakla, arkadaşlarınla ortak dünyalar kur ve her birini kimin göreceğini seç. Yalnızca şehir saklanır, tam konum asla.',
    memoAlt1: 'MemoSphere ana ekranı: 3D dünyada fotoğraflar', memoAlt2: 'MemoSphere keşfet ekranı, şehirlere göre anılar', memoAlt3: 'MemoSphere profil ekranı',
    bebiAlt: 'BeBi etkinlik listesi ve bilet kartları', bebiCourse: 'Web Programlama dersi projesi',
    bebiText: 'Etkinlik biletleri için uçtan uca bir web uygulaması: arama, bilet alma ve kategori analizli yönetim paneli. Hazırlanmış sorgular ve şifre özetleme ile güvenli.',
    cineAlt: 'CineGalaxy vizyondaki filmler sayfası', cineCourse: 'Veritabanı Yönetim Sistemleri dersi projesi',
    cineText: 'Bir sinemanın veri tarafı: film, salon, seans ve biletler normalize bir şemada. Transaction’lar aynı koltuğun iki kez satılmasını engelliyor.',
    level3: 'Bölüm 3', playable: 'Burada oynanır', snakeAlt: 'Yeşil zeminde kırmızı yemlerin peşindeki mavi 3D yılan', snakeCourse: 'Unity ile yaptığım 3D yılan oyunu',
    snakeText: 'Yılanı yönlendir, kırmızı yemleri ye, gövdenin uzamasını izle. Her parça başın geçtiği yolu takip eder. Buradaki, Unity sahnesinin aynı hız ve dönüşle tarayıcıya uyarlanmış hali.',
    snakePlay: 'SNAKEE oyna', code: 'Koduna bak', restart: 'Baştan başla', steerLeft: 'Sola dön', steerRight: 'Sağa dön',
    snakeLabel: '3D yılan oyunu. Sol ve sağ ok tuşları yılanı kırmızı yemlere yönlendirir.',
    photoAlt: 'Bilal, beyaz gömlekle Seine kıyısında, arkada Eyfel Kulesi', about: 'Oyuncu profili',
    aboutText: 'İngilizce Bilgisayar Mühendisliği okuyorum, projelerimi nesne yönelimli programlama üzerine kuruyorum. Sıradaki hedefim Unity ile oyun yapmak.',
    school: 'Okul', schoolText: 'Atatürk Üniversitesi, Erzurum, 2022’den beri', languages: 'Diller', languagesText: 'Türkçe (ana dil), İngilizce (B2)',
    inventory: 'Envanter', viewCv: 'CV’yi aç', downloadCv: 'CV’yi indir',
    bonus: 'Bonus bölüm', erasmusTitle: 'Portekiz’de iki ay',
    erasmusText: 'Temmuz ve Ağustos 2025’te Arrouquelas’ta Avrupa Dayanışma Programı ile Erasmus+ gönüllüsüydüm. Topluluk etkinliklerinin planlanmasına katıldım, çevre atölyelerine destek verdim ve farklı ülkelerden insanlarla İngilizce çalıştım.',
    certificate: 'Sertifikayı gör', contactTitle: 'Takıma katılır mısın?', contactText: 'Proje, staj ya da merak ettiğin bir şey için bana yaz.',
    email: 'E-posta', name: 'Ad', yourEmail: 'E-postan', message: 'Mesaj', send: 'Mesajı gönder',
    close: 'Kapat', prev: 'Önceki görsel', next: 'Sonraki görsel'
  },
  en: {}
};

// Text that only the script shows.
const messages = {
  en: {
    title: 'Bilal Dursunoğlu | Computer Engineering Student',
    night: 'Night mode', sound: 'Sound', idle: 'Hit the blocks, squash the bugs, reach the flag',
    keys: 'Arrow keys walk, space jumps', score: (s, S, b, B) => `Skills ${s}/${S}   Bugs ${b}/${B}`,
    left: (n) => `${n} more ${n === 1 ? 'skill' : 'skills'} to find`, win: 'Level clear! All skills collected', again: 'Play again',
    needName: 'Write your name.', needEmail: 'Write an email address like name@example.com.', needMessage: 'Write a message.',
    sending: 'Sending...', sent: 'Message sent. Thank you, I will write back.', failed: 'The message was not sent. Try again, or use the Email link.',
    snakeKeys: 'Steer with the arrows', snakeScore: (n, all) => `Score ${n} / ${all}`, snakeWin: 'All eaten! The snake is full', snakeLoading: 'Loading...', snakeFailed: 'The game could not start in this browser.',
    image: (i, n) => `Image ${i} of ${n}`
  },
  tr: {
    title: 'Bilal Dursunoğlu | Bilgisayar Mühendisliği Öğrencisi',
    night: 'Gece modu', sound: 'Ses', idle: 'Bloklara vur, böcekleri ez, bayrağa ulaş',
    keys: 'Ok tuşları yürütür, boşluk zıplatır', score: (s, S, b, B) => `Yetenek ${s}/${S}   Böcek ${b}/${B}`,
    left: (n) => `Bulman gereken ${n} yetenek kaldı`, win: 'Bölüm geçildi! Tüm yetenekler toplandı', again: 'Tekrar oyna',
    needName: 'Adını yaz.', needEmail: 'ad@ornek.com gibi bir e-posta adresi yaz.', needMessage: 'Bir mesaj yaz.',
    sending: 'Gönderiliyor...', sent: 'Mesajın ulaştı. Teşekkürler, sana döneceğim.', failed: 'Mesaj gönderilemedi. Tekrar dene ya da E-posta bağlantısını kullan.',
    snakeKeys: 'Oklarla yönlendir', snakeScore: (n, all) => `Skor ${n} / ${all}`, snakeWin: 'Hepsini yedin! Yılan doydu', snakeLoading: 'Yükleniyor...', snakeFailed: 'Oyun bu tarayıcıda başlatılamadı.',
    image: (i, n) => `Görsel ${i} / ${n}`
  }
};

const targets = [
  ['data-i18n', (el) => el.textContent, (el, v) => { el.textContent = v; }],
  ['data-i18n-label', (el) => el.getAttribute('aria-label'), (el, v) => el.setAttribute('aria-label', v)],
  ['data-i18n-alt', (el) => el.alt, (el, v) => { el.alt = v; }]
];
for (const [attr, read] of targets) {
  document.querySelectorAll(`[${attr}]`).forEach((el) => { strings.en[el.getAttribute(attr)] = read(el); });
}

let lang = recall('lang') || (navigator.language || 'en').slice(0, 2).toLowerCase();
if (lang !== 'tr') lang = 'en';
const t = (key, ...args) => {
  const value = messages[lang][key];
  return typeof value === 'function' ? value(...args) : value;
};

function applyLanguage() {
  document.documentElement.lang = lang;
  document.title = t('title');
  for (const [attr, , write] of targets) {
    document.querySelectorAll(`[${attr}]`).forEach((el) => write(el, strings[lang][el.getAttribute(attr)]));
  }
  const button = $('#lang');
  button.textContent = lang === 'en' ? 'TR' : 'EN';
  button.lang = lang === 'en' ? 'tr' : 'en';
  button.setAttribute('aria-label', lang === 'en' ? 'Türkçeye geç' : 'Switch to English');
  $('#theme').setAttribute('aria-label', t('night'));
  $('#sound').setAttribute('aria-label', t('sound'));
}

/* ---------- Sound ---------- */

let audio = null;
let soundOn = false;

function beep(notes, length = 0.08, type = 'square') {
  if (!soundOn || !audio) return;
  notes.forEach((frequency, i) => {
    const osc = audio.createOscillator();
    const gain = audio.createGain();
    const start = audio.currentTime + i * length;
    osc.type = type;
    osc.frequency.value = frequency;
    gain.gain.setValueAtTime(0.05, start);
    gain.gain.exponentialRampToValueAtTime(0.001, start + length);
    osc.connect(gain).connect(audio.destination);
    osc.start(start);
    osc.stop(start + length);
  });
}

$('#sound').addEventListener('click', () => {
  soundOn = !soundOn;
  if (soundOn) {
    const Context = window.AudioContext || window.webkitAudioContext;
    if (Context && !audio) audio = new Context();
    if (audio) audio.resume();
  }
  $('#sound').setAttribute('aria-pressed', soundOn);
  beep([523, 784]);
});

/* ---------- Game ---------- */

const game = (() => {
  const canvas = $('#game');
  const hero = $('.hero');
  const ctx = canvas.getContext('2d');
  const hud = $('#hud');
  const pop = $('#pop');
  const pad = $('#pad');
  const SKILLS = ['C#', 'C++', 'Unity', 'PHP', 'SQL', 'JavaScript', 'HTML/CSS', 'Git'];
  const GRAVITY = 0.17, JUMP = -3.05, SPEED = 1.15;

  const PALETTES = {
    day: { sky: '#8fc6ea', bands: ['#b9dcf0', '#d9e6e4', '#fbe0ae'], far: '#6f8fb5', snow: '#ffffff', near: '#3f6b86', tree: '#1f4a4a', grass: '#7cc46a', soil: '#2f7a4f', dark: '#25643f' },
    night: { sky: '#131c36', bands: ['#1b2747', '#263459', '#38446d'], far: '#33456f', snow: '#c4d3ea', near: '#1f3050', tree: '#0f2230', grass: '#3f8a5c', soil: '#1c4d39', dark: '#16402f' }
  };
  const COLORS = { H: '#3a2a20', S: '#e8b48f', K: '#17202e', W: '#ffffff', N: '#2b3f66', R: '#d8452e', D: '#8f2417', Y: '#ffd257', O: '#ffb03a' };

  const body = ['..HHHHH..', '.HHHHHHH.', '.HHSSSSH.', '.HSKSSKS.', '..SSSSSS.', '...SSSS..', '..WWWWWW.', '.WWWWWWWW', '.SWWWWWWS', '..WWWWWW.', '..NNNNNN.'];
  const sprites = {
    stand: [...body, '..NN..NN.', '..NN..NN.', '..KKK.KKK'],
    step: [...body, '..NNNNN..', '.NN..NN..', '.KK...KK.'],
    air: [...body, '.NN...NN.', '.NN..NN..', '.KK..KK..'],
    bug1: ['..KK..KK..', '...RRRR...', '.RRDRRDRR.', 'RRRRRRRRRR', 'KRRRRRRRRK', 'K.K.KK.K.K'],
    bug2: ['.KK....KK.', '...RRRR...', '.RRDRRDRR.', 'RRRRRRRRRR', 'KRRRRRRRRK', '.K.K..K.K.'],
    block: ['KKKKKKKKKKKK', 'KOOOOOOOOOOK', 'KOOOWWWWOOOK', 'KOOWWOOWWOOK', 'KOOOOOOWWOOK', 'KOOOOOWWOOOK', 'KOOOOWWOOOOK', 'KOOOOOOOOOOK', 'KOOOOWWOOOOK', 'KOOOOOOOOOOK', 'KOOOOOOOOOOK', 'KKKKKKKKKKKK'],
    used: ['KKKKKKKKKKKK', ...Array(10).fill('KWWWWWWWWWWK'), 'KKKKKKKKKKKK']
  };
  const images = {};
  for (const [name, rows] of Object.entries(sprites)) {
    const image = document.createElement('canvas');
    image.width = rows[0].length;
    image.height = rows.length;
    const c = image.getContext('2d');
    rows.forEach((row, y) => [...row].forEach((ch, x) => {
      if (COLORS[ch]) { c.fillStyle = COLORS[ch]; c.fillRect(x, y, 1, 1); }
    }));
    images[name] = image;
  }

  // One screen pixel of the scene is `scale` CSS pixels.
  let scale, W, H, ground, world, layers;
  let player, blocks, bugs, sparks, collected, squashed, won, playing = false, camera = 0, tick = 0, notice = '';
  const keys = { left: false, right: false, jump: false };

  // Small repeatable random generator, so the mountains look the same on each visit.
  function seeded(seed) {
    return () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
  }

  function ridge(width, base, waves, seed) {
    const random = seeded(seed);
    const phases = waves.map(() => random() * 2);
    return Array.from({ length: width }, (_, x) =>
      Math.round(base - waves.reduce((sum, [height, size], i) => sum + height * (1 - Math.abs(((x / size + phases[i]) % 2) - 1)), 0)));
  }

  function layer(width, draw) {
    const image = document.createElement('canvas');
    image.width = width;
    image.height = H;
    draw(image.getContext('2d'), width);
    return image;
  }

  function paintLayers() {
    const night = document.documentElement.classList.contains('night');
    const p = PALETTES[night ? 'night' : 'day'];
    layers = {
      sky: layer(W, (c, w) => {
        c.fillStyle = p.sky;
        c.fillRect(0, 0, w, H);
        p.bands.forEach((color, i) => { c.fillStyle = color; c.fillRect(0, ground - 32 + i * 7, w, H); });
        if (!night) return;
        const random = seeded(77);
        c.fillStyle = '#eef3fb';
        const textEnd = ($('.intro').offsetHeight + 8) / scale;
        for (let i = 0; i < w * 0.6; i++) {
          const x = Math.floor(random() * w), y = Math.floor(random() * (ground - 45));
          // Keep stars out from behind the text.
          if (y > textEnd || Math.abs(x - w / 2) * scale > 330) c.fillRect(x, y, 1, 1);
        }
        c.fillStyle = '#f7e7b0';
        const mx = Math.round(w * 0.86), my = 22;
        c.fillRect(mx - 3, my - 5, 7, 11); c.fillRect(mx - 5, my - 3, 11, 7); c.fillRect(mx - 4, my - 4, 9, 9);
        c.fillStyle = '#dcc98c';
        c.fillRect(mx - 2, my - 2, 2, 2); c.fillRect(mx + 2, my + 1, 2, 2);
      }),
      far: layer(world, (c, w) => {
        const random = seeded(5);
        ridge(w, ground - 14, [[22, 34], [7, 11], [2, 3]], 9).forEach((y, x) => {
          c.fillStyle = p.far;
          c.fillRect(x, y, 1, H);
          const snow = Math.round((ground - 27 - y) * 0.62 + random() * 2 - 1);
          if (snow > 0) { c.fillStyle = p.snow; c.fillRect(x, y, 1, snow); }
        });
      }),
      near: layer(world, (c, w) => {
        c.fillStyle = p.near;
        ridge(w, ground - 6, [[12, 22], [4, 7]], 21).forEach((y, x) => c.fillRect(x, y, 1, H));
      }),
      front: layer(world, (c, w) => {
        const random = seeded(31);
        c.fillStyle = p.tree;
        for (let x = 6; x < w; x += 10 + Math.floor(random() * 26)) {
          const size = 6 + Math.floor(random() * 5);
          for (let i = 0; i < size; i++) c.fillRect(x - (i >> 1), ground - size + i, 2 * (i >> 1) + 1, 1);
        }
        c.fillStyle = p.soil;
        c.fillRect(0, ground, w, H);
        c.fillStyle = p.grass;
        c.fillRect(0, ground, w, 1);
        c.fillStyle = p.dark;
        for (let i = 0; i < w / 5; i++) c.fillRect(Math.floor(random() * w), ground + 3 + Math.floor(random() * (H - ground - 4)), 2, 1);
      })
    };
  }

  function reset() {
    player = { x: 24, y: ground - 14, w: 7, h: 14, vx: 0, vy: 0, face: 1, grounded: true, hurt: 0 };
    const gap = (world - 150) / (SKILLS.length - 1);
    blocks = SKILLS.map((name, i) => ({ name, x: Math.round(58 + i * gap), y: ground - (i % 2 ? 48 : 43), w: 12, h: 12, got: false, bump: 0 }));
    bugs = [0.3, 0.55, 0.78].map((f, i) => ({ x: world * f, y: ground - 6, w: 10, h: 6, vx: i % 2 ? 0.28 : -0.28, from: world * f - 28, to: world * f + 28, flat: 0 }));
    sparks = [];
    collected = 0;
    squashed = 0;
    won = false;
    notice = '';
  }

  function resize() {
    const box = hero.getBoundingClientRect();
    scale = box.width < 720 ? 4 : 6;
    W = Math.ceil(box.width / scale);
    H = Math.ceil(box.height / scale);
    ground = H - (box.width < 720 ? 18 : 12);
    const size = Math.max(480, W);
    const changed = size !== world;
    world = size;
    canvas.width = W;
    canvas.height = H;
    // A phone's address bar changes only the height: keep the game going then.
    if (!player || changed) reset();
    else {
      const shift = ground - resize.ground;
      [player, ...blocks, ...bugs].forEach((thing) => { thing.y += shift; });
      sparks = [];
    }
    resize.ground = ground;
    paintLayers();
    draw();
  }

  function showHud() {
    let text = t('idle');
    if (won) text = t('win');
    else if (notice) text = notice;
    else if (collected || squashed) text = t('score', collected, SKILLS.length, squashed, bugs.length);
    else if (playing && pad.hidden) text = t('keys');
    if (hud.textContent !== text) hud.textContent = text;
    $('#play').textContent = won ? t('again') : strings[lang].play;
  }

  function burst(x, y, colors, count) {
    if (reducedMotion.matches) return;
    for (let i = 0; i < count; i++) {
      sparks.push({ x, y, vx: (Math.random() - 0.5) * 3, vy: -Math.random() * 3, life: 30 + Math.random() * 50, color: colors[i % colors.length] });
    }
  }

  function collect(block) {
    block.bump = 8;
    if (block.got) { beep([140]); return; }
    block.got = true;
    collected++;
    notice = '';
    burst(block.x + 6, block.y, ['#ffd257', '#ffffff'], 10);
    beep([660, 880]);
    pop.textContent = block.name;
    const half = pop.offsetWidth / 2 + 4;
    const x = (block.x + 6 - camera) * scale;
    pop.style.left = `${Math.max(half, Math.min(hero.clientWidth - half, x)) - pop.offsetWidth / 2}px`;
    pop.style.top = `${block.y * scale - 48}px`;
    pop.classList.remove('show');
    void pop.offsetWidth; // restart the animation
    pop.classList.add('show');
  }

  const overlaps = (a, b) => a.x < b.x + b.w && a.x + a.w > b.x && a.y < b.y + b.h && a.y + a.h > b.y;

  function jump() {
    if (player.grounded) { player.vy = JUMP; player.grounded = false; beep([330, 440], 0.05); }
  }

  function movePlayer() {
    player.vx = player.hurt > 20 ? player.vx : (keys.right - keys.left) * SPEED;
    if (player.hurt) player.hurt--;
    if (player.vx && player.hurt <= 20) player.face = Math.sign(player.vx);
    if (keys.jump) jump();

    player.x = Math.max(2, Math.min(world - 10, player.x + player.vx));
    for (const block of blocks) {
      if (overlaps(player, block)) player.x = player.vx > 0 ? block.x - player.w : block.x + block.w;
    }
    player.vy = Math.min(player.vy + GRAVITY, 4);
    player.y += player.vy;
    player.grounded = false;
    const hits = blocks.filter((block) => overlaps(player, block));
    if (hits.length) {
      if (player.vy < 0) {
        hits.forEach(collect);
        player.y = hits[0].y + hits[0].h;
      } else {
        player.y = hits[0].y - player.h;
        player.grounded = true;
      }
      player.vy = 0;
    }
    if (player.y + player.h >= ground) {
      player.y = ground - player.h;
      player.vy = 0;
      player.grounded = true;
    }
  }

  function update() {
    tick++;
    const falling = player.vy > 0;
    if (playing) movePlayer();

    for (const bug of bugs) {
      if (bug.flat) { if (bug.flat < 60) bug.flat++; continue; }
      if (playing || !reducedMotion.matches) {
        bug.x += bug.vx;
        if (bug.x < bug.from || bug.x > bug.to) bug.vx = bug.x < bug.from ? Math.abs(bug.vx) : -Math.abs(bug.vx);
      }
      if (!playing || !overlaps(player, bug)) continue;
      if (falling && player.y + player.h < bug.y + 5) {
        bug.flat = 1;
        squashed++;
        notice = '';
        player.vy = JUMP * 0.7;
        burst(bug.x + 5, bug.y, ['#d8452e', '#17202e'], 8);
        beep([220, 160]);
      } else if (!player.hurt) {
        player.hurt = 50;
        player.vx = player.x < bug.x ? -1.6 : 1.6;
        player.vy = -1.6;
        beep([200, 150, 110]);
      }
    }

    for (const block of blocks) if (block.bump) block.bump--;
    sparks = sparks.filter((s) => { s.x += s.vx; s.y += s.vy; s.vy += 0.08; return --s.life > 0; });

    if (playing && !won) {
      if (player.x > world - 34) {
        if (collected === SKILLS.length) {
          won = true;
          beep([523, 659, 784, 1047, 784, 1047], 0.12);
          for (let i = 0; i < 6; i++) burst(world - 60 + i * 10, ground - 50, ['#ffd257', '#d8452e', '#ffffff', '#7cc46a', '#8fc6ea'], 16);
        } else notice = t('left', SKILLS.length - collected);
      } else if (notice && player.x < world - 60) notice = '';
    }
    const target = Math.max(0, Math.min(world - W, player.x - W / 2 + 4));
    camera += (target - camera) * 0.12;
    if (Math.abs(target - camera) < 0.3) camera = target;
  }

  function put(image, x, y, flip) {
    x = Math.round(x - camera);
    y = Math.round(y);
    if (x < -20 || x > W + 20) return;
    if (!flip) { ctx.drawImage(image, x, y); return; }
    ctx.save();
    ctx.scale(-1, 1);
    ctx.drawImage(image, -x - image.width, y);
    ctx.restore();
  }

  function draw() {
    ctx.drawImage(layers.sky, 0, 0);
    ctx.drawImage(layers.far, -Math.round(camera * 0.2), 0);
    ctx.drawImage(layers.near, -Math.round(camera * 0.45), 0);
    ctx.drawImage(layers.front, -Math.round(camera), 0);

    // Finish flag
    const fx = Math.round(world - 22 - camera);
    ctx.fillStyle = '#17202e';
    ctx.fillRect(fx, ground - 34, 2, 34);
    ctx.fillStyle = collected === SKILLS.length ? '#7cc46a' : '#d8452e';
    ctx.fillRect(fx + 2, ground - 33, 10, 3);
    ctx.fillRect(fx + 2, ground - 30, 13, 3);
    ctx.fillRect(fx + 2, ground - 27, 10, 3);

    for (const block of blocks) put(images[block.got ? 'used' : 'block'], block.x, block.y - (block.bump > 4 ? 8 - block.bump : block.bump) / 2);
    for (const bug of bugs) {
      if (!bug.flat) put(images[tick >> 3 & 1 ? 'bug1' : 'bug2'], bug.x, bug.y);
      else if (bug.flat < 60) { ctx.fillStyle = '#8f2417'; ctx.fillRect(Math.round(bug.x - camera), ground - 2, 10, 2); }
    }
    if (!(player.hurt && tick >> 2 & 1)) {
      const pose = !player.grounded ? 'air' : player.vx && tick >> 3 & 1 ? 'step' : 'stand';
      put(images[pose], player.x - 1, player.y, player.face < 0);
    }
    for (const s of sparks) {
      ctx.fillStyle = s.color;
      ctx.fillRect(Math.round(s.x - camera), Math.round(s.y), 2, 2);
    }
  }

  // Fixed 60 steps a second whatever the screen's refresh rate; stops while off screen.
  let frame = 0, last = 0, rest = 0, visible = true;
  function loop(now) {
    rest = Math.min(rest + now - last, 100);
    last = now;
    let moved = false;
    while (rest >= 1000 / 60) { update(); rest -= 1000 / 60; moved = true; }
    if (moved) { draw(); showHud(); }
    frame = requestAnimationFrame(loop);
  }
  function run() {
    const wanted = visible && !document.hidden && (playing || !reducedMotion.matches);
    if (wanted && !frame) { last = performance.now(); frame = requestAnimationFrame(loop); }
    if (!wanted && frame) { cancelAnimationFrame(frame); frame = 0; }
  }

  function release() {
    keys.left = keys.right = keys.jump = false;
    pad.querySelectorAll('.down').forEach((button) => button.classList.remove('down'));
  }
  function start() {
    if (won) reset();
    playing = true;
    pad.hidden = !matchMedia('(pointer: coarse)').matches;
    canvas.focus({ preventScroll: true });
    hero.scrollIntoView({ block: 'end' });
    showHud();
    run();
  }

  const KEYS = { ArrowLeft: 'left', KeyA: 'left', ArrowRight: 'right', KeyD: 'right', ArrowUp: 'jump', KeyW: 'jump', Space: 'jump' };
  canvas.addEventListener('keydown', (event) => {
    const key = KEYS[event.code];
    if (!key || event.ctrlKey || event.metaKey || event.altKey) return;
    event.preventDefault();
    if (!playing) start();
    keys[key] = true;
  });
  canvas.addEventListener('keyup', (event) => { if (KEYS[event.code]) keys[KEYS[event.code]] = false; });
  canvas.addEventListener('blur', release);
  canvas.addEventListener('click', () => { if (!playing) start(); });

  pad.querySelectorAll('button').forEach((button) => {
    const set = (down) => { keys[button.dataset.key] = down; button.classList.toggle('down', down); };
    button.addEventListener('pointerdown', (event) => { event.preventDefault(); set(true); });
    for (const type of ['pointerup', 'pointercancel', 'pointerleave']) button.addEventListener(type, () => set(false));
    button.addEventListener('contextmenu', (event) => event.preventDefault());
    // Keyboard and screen reader activation arrives as a click without a pointer.
    button.addEventListener('click', (event) => {
      if (event.detail) return;
      set(true);
      setTimeout(() => set(false), 250);
    });
  });

  $('#play').addEventListener('click', start);
  document.addEventListener('visibilitychange', () => { release(); run(); });
  reducedMotion.addEventListener('change', run);
  new IntersectionObserver(([entry]) => { visible = entry.isIntersecting; run(); }).observe(hero);
  new ResizeObserver(resize).observe(hero);
  resize();

  return { repaint() { paintLayers(); draw(); }, showHud };
})();

/* ---------- Header buttons ---------- */

function applyTheme() {
  const night = document.documentElement.classList.contains('night');
  $('#theme').setAttribute('aria-pressed', night);
  $('meta[name=theme-color]').content = night ? '#131c36' : '#8fc6ea';
}
$('#theme').addEventListener('click', () => {
  const night = document.documentElement.classList.toggle('night');
  remember('theme', night ? 'dark' : 'light');
  applyTheme();
  game.repaint();
  beep(night ? [440, 330] : [330, 440]);
});
$('#lang').addEventListener('click', () => {
  lang = lang === 'en' ? 'tr' : 'en';
  remember('lang', lang);
  applyLanguage();
  game.showHud();
});

/* ---------- Project and certificate viewer ---------- */

const galleries = {
  memosphere: {
    title: { en: 'MemoSphere', tr: 'MemoSphere' }, folder: 'images/memosphere', count: 4, size: [810, 1710],
    points: {
      en: ['Photos pop up over their cities while the globe spins; tap a city to open its memories.', 'The nearest city is found on the phone. Location and device details are removed before anything is uploaded.', 'Shared worlds have owners, admins and members, and people join by invitation.', 'Likes, comments, follows, blocking and reporting are built in, in Turkish and English.', 'Built with Flutter, Riverpod and Firebase. Automated tests cover the app and the database security rules.', 'Still in development and not in the store yet. The screens show sample data.'],
      tr: ['Dünya dönerken fotoğraflar şehirlerinin üstünde açılır, şehre dokununca oradaki anılar gelir.', 'En yakın şehir telefonda bulunur. Konum ve cihaz bilgileri yüklemeden önce silinir.', 'Ortak dünyalarda sahip, yönetici ve üye rolleri vardır, katılım davetle olur.', 'Beğeni, yorum, takip, engelleme ve şikâyet hazır. Türkçe ve İngilizce çalışır.', 'Flutter, Riverpod ve Firebase ile yazıldı. Otomatik testler uygulamayı ve veritabanı güvenlik kurallarını denetler.', 'Hâlâ geliştiriliyor, henüz mağazada değil. Ekranlarda örnek veri var.']
    }
  },
  bebi: {
    title: { en: 'BeBi', tr: 'BeBi' }, folder: 'images/bebi', count: 8, size: [1600, 790],
    points: {
      en: ['Visitors search events, add tickets to a cart and pay.', 'Managers handle events and users in an admin panel and see sales by category.', 'Built from scratch with PHP and MySQL on the server and plain JavaScript in the browser.', 'Prepared statements block SQL injection, and passwords are stored hashed.'],
      tr: ['Ziyaretçiler etkinlik arar, biletleri sepete ekler ve öder.', 'Yöneticiler panelden etkinlik ve kullanıcıları yönetir, satışları kategoriye göre görür.', 'Sunucuda PHP ve MySQL, tarayıcıda saf JavaScript ile sıfırdan yazıldı.', 'Hazırlanmış sorgular SQL enjeksiyonunu engeller, şifreler özetlenerek saklanır.']
    }
  },
  cinegalaxy: {
    title: { en: 'CineGalaxy', tr: 'CineGalaxy' }, folder: 'images/cinegalaxy', count: 9, size: [1600, 783],
    points: {
      en: ['Movies, halls, sessions, tickets and users are modeled from ER diagrams with one-to-many and many-to-many relations.', 'Transactions and concurrency control prevent double-booked seats.', 'Joins and grouping calculate revenue and seat occupancy.', 'The schema is normalized to keep data from repeating.'],
      tr: ['Film, salon, seans, bilet ve kullanıcılar ER diyagramlarından bire çok ve çoka çok ilişkilerle modellendi.', 'Transaction ve eşzamanlılık kontrolü aynı koltuğun iki kez satılmasını önler.', 'Join ve gruplama sorguları geliri ve salon doluluğunu hesaplar.', 'Şema, veri tekrarını önlemek için normalize edildi.']
    }
  },
  certificate: {
    title: { en: 'Youthpass certificate', tr: 'Youthpass sertifikası' }, folder: 'images/certificate', count: 2, size: [1140, 1600],
    points: {
      en: ['Host: H2O - Associação de Jovens de Arrouquelas, Portugal.', '1 July to 30 August 2025, issued 7 September 2025.', 'Verification ID: CXSG-CY7G-9D4L-9T7U'],
      tr: ['Ev sahibi: H2O - Associação de Jovens de Arrouquelas, Portekiz.', '1 Temmuz - 30 Ağustos 2025, veriliş tarihi 7 Eylül 2025.', 'Doğrulama kodu: CXSG-CY7G-9D4L-9T7U']
    }
  }
};

const viewer = $('#viewer');
const track = $('#track');
let slides = 0;
const current = () => Math.round(track.scrollLeft / track.clientWidth);

function updateCount() {
  const i = current();
  $('#count').textContent = `${i + 1} / ${slides}`;
  $('#prev').disabled = i === 0;
  $('#next').disabled = i === slides - 1;
}
function go(step) {
  const i = Math.max(0, Math.min(slides - 1, current() + step));
  track.scrollTo({ left: i * track.clientWidth, behavior: reducedMotion.matches ? 'auto' : 'smooth' });
}
document.querySelectorAll('[data-open]').forEach((button) => button.addEventListener('click', () => {
  const gallery = galleries[button.dataset.open];
  slides = gallery.count;
  $('#viewer-title').textContent = gallery.title[lang];
  track.replaceChildren(...Array.from({ length: slides }, (_, i) => {
    const link = document.createElement('a');
    const image = new Image(...gallery.size);
    link.href = `${gallery.folder}/${i + 1}.webp`;
    link.target = '_blank';
    link.rel = 'noopener';
    image.loading = i ? 'lazy' : 'eager';
    image.alt = `${gallery.title[lang]}, ${t('image', i + 1, slides)}`;
    image.src = link.href;
    link.append(image);
    return link;
  }));
  $('#points').replaceChildren(...gallery.points[lang].map((text) => {
    const item = document.createElement('li');
    item.textContent = text;
    return item;
  }));
  viewer.showModal();
  viewer.scrollTop = 0;
  track.scrollLeft = 0;
  updateCount();
  beep([392, 523]);
}));
track.addEventListener('scroll', updateCount, { passive: true });
$('#prev').addEventListener('click', () => go(-1));
$('#next').addEventListener('click', () => go(1));
$('#close').addEventListener('click', () => viewer.close());
viewer.addEventListener('click', (event) => { if (event.target === viewer) viewer.close(); });
viewer.addEventListener('keydown', (event) => {
  if (event.key === 'ArrowLeft') { event.preventDefault(); go(-1); }
  if (event.key === 'ArrowRight') { event.preventDefault(); go(1); }
});

/* ---------- SNAKEE ---------- */

const snakeDialog = $('#snake');
const snakeStatus = $('#snake-status');
let snakee = null;

// The 3D library is large, so it is only fetched when somebody opens the game.
$('#snake-open').addEventListener('click', async () => {
  snakeDialog.showModal();
  $('#snake-game').focus();
  try {
    if (!snakee) {
      snakeStatus.textContent = t('snakeLoading');
      const { createSnakee } = await import('./snakee.js?v=4');
      snakee ??= createSnakee($('#snake-game'), {
        onScore(score, all) {
          snakeStatus.textContent = score ? t('snakeScore', score, all) : t('snakeKeys');
          if (score) beep([660, 880]);
        },
        onWin() {
          snakeStatus.textContent = t('snakeWin');
          beep([523, 659, 784, 1047], 0.12);
        }
      });
    }
    if (snakeDialog.open) snakee.start();
  } catch (error) {
    snakeStatus.textContent = t('snakeFailed');
  }
});
$('#snake-again').addEventListener('click', () => {
  if (!snakee) return;
  snakee.start();
  $('#snake-game').focus();
});
$('#snake-close').addEventListener('click', () => snakeDialog.close());
snakeDialog.addEventListener('close', () => snakee?.stop());
snakeDialog.addEventListener('click', (event) => { if (event.target === snakeDialog) snakeDialog.close(); });

const steerKeys = { ArrowLeft: 'left', KeyA: 'left', ArrowRight: 'right', KeyD: 'right' };
function steer(side, down) {
  if (snakee) snakee.keys[side] = down;
  $(`[data-steer=${side}]`).classList.toggle('down', down);
}
snakeDialog.addEventListener('keydown', (event) => {
  const side = steerKeys[event.code];
  if (!side || event.ctrlKey || event.metaKey || event.altKey) return;
  event.preventDefault();
  steer(side, true);
});
snakeDialog.addEventListener('keyup', (event) => { if (steerKeys[event.code]) steer(steerKeys[event.code], false); });
document.querySelectorAll('[data-steer]').forEach((button) => {
  const side = button.dataset.steer;
  button.addEventListener('pointerdown', (event) => { event.preventDefault(); steer(side, true); });
  for (const type of ['pointerup', 'pointercancel', 'pointerleave']) button.addEventListener(type, () => steer(side, false));
  button.addEventListener('contextmenu', (event) => event.preventDefault());
  // Keyboard and screen reader activation arrives as a click without a pointer.
  button.addEventListener('click', (event) => {
    if (event.detail) return;
    steer(side, true);
    setTimeout(() => steer(side, false), 250);
  });
});
function pauseSnake() {
  steer('left', false);
  steer('right', false);
  if (document.hidden) snakee?.stop();
  else if (snakeDialog.open) snakee?.resume();
}
window.addEventListener('blur', pauseSnake);
document.addEventListener('visibilitychange', pauseSnake);

/* ---------- Contact form ---------- */

const form = $('#form');
const checks = {
  name: (value) => value ? '' : 'needName',
  email: (value) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value) ? '' : 'needEmail',
  message: (value) => value ? '' : 'needMessage'
};
function check(name) {
  const field = form.elements[name];
  const problem = checks[name](field.value.trim());
  field.setAttribute('aria-invalid', problem !== '');
  $(`#${name}-error`).textContent = problem ? t(problem) : '';
  return !problem;
}
for (const name of Object.keys(checks)) {
  form.elements[name].addEventListener('input', () => {
    if (form.elements[name].getAttribute('aria-invalid') === 'true') check(name);
  });
}
form.addEventListener('submit', async (event) => {
  event.preventDefault();
  const status = $('#status');
  const bad = Object.keys(checks).filter((name) => !check(name));
  if (bad.length) { form.elements[bad[0]].focus(); return; }
  const button = form.querySelector('button');
  const value = (name) => form.elements[name].value.trim();
  button.disabled = true;
  status.textContent = t('sending');
  try {
    const response = await fetch('https://api.web3forms.com/submit', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
      body: JSON.stringify({
        access_key: '2c077938-46fb-4d74-8300-4ca789ab87ab',
        subject: `Portfolio Contact Form: ${value('name')}`,
        from_name: value('name'),
        name: value('name'),
        email: value('email'), // used as the reply-to address
        message: value('message')
      })
    });
    const result = await response.json();
    if (!response.ok || !result.success) throw new Error(result.message);
    form.reset();
    status.textContent = t('sent');
    beep([523, 659, 784]);
  } catch (error) {
    status.textContent = t('failed');
  } finally {
    button.disabled = false;
  }
});

applyTheme();
applyLanguage();
game.showHud();
