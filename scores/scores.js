'use strict';
/* The score table shared by all visitors. Records live in Firestore (rules in firestore.rules) and are read and written over plain HTTP.
   A player is an anonymous Firebase account that is only made when somebody puts their first record on a table. */
globalThis.Scores = (() => {
  // From the Firebase console, under Project settings. Neither value is a secret: the rules guard the data. Empty them to hide the tables.
  const PROJECT = 'bilal-oyun-skor', KEY = 'AIzaSyBtz7mx_oZF__TMdaVRFnIqDD6QNPNGgcc';
  const DOCS = `projects/${PROJECT}/databases/(default)/documents`, API = 'https://firestore.googleapis.com/v1/';
  const TEXT = {
    en: {
      title: 'High scores', loading: 'Loading…', empty: 'Nobody is here yet. Be the first!', failed: 'The table could not be loaded.', notSent: 'Your record could not be sent.', retry: 'Try again',
      name: 'Your nickname', add: 'Add my record', save: 'Save', open: 'Everyone who opens the table sees it.', mine: (s) => `Your record: ${s}`, rename: 'Change my name', cancel: 'Cancel',
      wrong: '2 to 12 letters or numbers, please.', rude: 'Please pick another name.', player: 'Player'
    },
    tr: {
      title: 'Skor tablosu', loading: 'Yükleniyor…', empty: 'Henüz kimse yok. İlk sen ol!', failed: 'Tablo yüklenemedi.', notSent: 'Rekorun gönderilemedi.', retry: 'Tekrar dene',
      name: 'Takma adın', add: 'Rekorumu ekle', save: 'Kaydet', open: 'Tabloyu açan herkes görür.', mine: (s) => `Rekorun: ${s}`, rename: 'Adımı değiştir', cancel: 'Vazgeç',
      wrong: '2-12 harf ya da rakam yaz.', rude: 'Lütfen başka bir ad seç.', player: 'Oyuncu'
    }
  };

  /* ---------- Names ---------- */

  const NAME = /^[\p{L}0-9][\p{L}0-9 ._-]{0,10}[\p{L}0-9]$/u;
  const RUDE = ['fuck', 'shit', 'nigg', 'cunt', 'bitch', 'whore', 'porn', 'faggot', 'pussy', 'penis', 'hitler', 'orospu', 'siktir', 'sikis', 'sikerim', 'amcik', 'aminako', 'yarrak', 'yarak', 'gavat', 'pezevenk', 'kahpe', 'serefsiz', 'ibne', 'gotver'];
  const RUDE_WORDS = ['sik', 'amk', 'amq', 'aq', 'oc', 'pic', 'got', 'dick', 'cock', 'ass', 'nazi', 'sex'];
  function rude(name) {
    const plain = name.toLocaleLowerCase('tr').normalize('NFD').replace(/\p{M}/gu, '').replace(/[ı013457]/g, (c) => ({ ı: 'i', 0: 'o', 1: 'i', 3: 'e', 4: 'a', 5: 's', 7: 't' })[c]);
    const joined = plain.replace(/[^a-z]/g, '');
    return RUDE.some((w) => joined.includes(w)) || RUDE_WORDS.includes(joined) || plain.split(/[^a-z]+/).some((w) => RUDE_WORDS.includes(w));
  }

  /* ---------- The player of this browser ---------- */

  // sent: board -> [score, name] as they stand on the table.
  let me = { name: '', refresh: '', id: '', sent: {} }, token = null;
  try { me = { ...me, ...JSON.parse(localStorage.getItem('scores-me')) }; } catch (e) { /* storage can be blocked */ }
  const keep = () => { try { localStorage.setItem('scores-me', JSON.stringify(me)); } catch (e) { /* storage can be blocked */ } };

  async function call(url, options = {}) {
    const response = await fetch(url, { ...options, signal: AbortSignal.timeout(12000) });
    if (!response.ok) throw Object.assign(new Error(`Scores: ${response.status}`), { status: response.status });
    return response.json();
  }
  const post = (body) => ({ method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) });
  async function signIn() {
    if (token && token.until > Date.now()) return token.value;
    if (me.refresh) {
      try {
        const r = await call(`https://securetoken.googleapis.com/v1/token?key=${KEY}`, { method: 'POST', body: new URLSearchParams({ grant_type: 'refresh_token', refresh_token: me.refresh }) });
        me.refresh = r.refresh_token; keep();
        token = { value: r.id_token, until: Date.now() + (r.expires_in - 60) * 1000 };
        return token.value;
      } catch (error) {
        if (error.status !== 400) throw error; // 400: the account is gone, so start a new one.
      }
    }
    const r = await call(`https://identitytoolkit.googleapis.com/v1/accounts:signUp?key=${KEY}`, post({ returnSecureToken: true }));
    Object.assign(me, { id: r.localId, refresh: r.refreshToken, sent: {} }); keep();
    token = { value: r.idToken, until: Date.now() + (r.expiresIn - 60) * 1000 };
    return token.value;
  }

  /* ---------- Reading and writing ---------- */

  const better = (board, a, b) => (board.lower ? a < b : a > b);
  const top = (board, limit) => call(`${API}${DOCS}/boards/${board.id}:runQuery?key=${KEY}`, post({ structuredQuery: { from: [{ collectionId: 'scores' }], orderBy: [{ field: { fieldPath: 'score' }, direction: board.lower ? 'ASCENDING' : 'DESCENDING' }], limit } }))
    .then((rows) => rows.filter((r) => r.document).map(({ document: d }) => ({ id: d.name.split('/').pop(), name: d.fields.name.stringValue, score: Number(d.fields.score.integerValue) })));
  const place = (board, score) => call(`${API}${DOCS}/boards/${board.id}:runAggregationQuery?key=${KEY}`, post({ structuredAggregationQuery: {
    structuredQuery: { from: [{ collectionId: 'scores' }], where: { fieldFilter: { field: { fieldPath: 'score' }, op: board.lower ? 'LESS_THAN' : 'GREATER_THAN', value: { integerValue: String(score) } } } }, aggregations: [{ alias: 'n', count: {} }]
  } })).then((r) => Number(r[0].result.aggregateFields.n.integerValue) + 1);
  async function send(board, score) {
    const pass = await signIn(), name = me.name;
    await call(`${API}${DOCS}/boards/${board.id}/scores/${me.id}?key=${KEY}`, { method: 'PATCH', headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${pass}` }, body: JSON.stringify({ fields: { name: { stringValue: name }, score: { integerValue: String(score) } } }) });
    me.sent[board.id] = [score, name];
    me.sent = Object.fromEntries(Object.entries(me.sent).slice(-60)); // The daily puzzle adds a board every day.
    keep();
  }

  /* ---------- House players ---------- */

  // Made-up records that Bilal wanted on every table. They live only here, not in the database. Melek's are high on purpose, but a better record passes them.
  const HOUSE = {
    'snakee-islands': [38640, ['Orkun', 17430], ['Ayşegül', 12950], ['Recep', 9780]],
    'snakee-endless': [27310, ['Recep', 13210], ['Orkun', 10870], ['Ayşegül', 8460]],
    space: [684200, ['Orkun', 286900], ['Recep', 198450], ['Ayşegül', 153200]],
    'tower-0': [73, ['Recep', 41], ['Ayşegül', 36], ['Orkun', 31]],
    'tower-1': [68, ['Ayşegül', 38], ['Orkun', 33], ['Recep', 27]],
    'tower-2': [61, ['Orkun', 34], ['Recep', 29], ['Ayşegül', 24]],
    'memory-time': [82, ['Ayşegül', 47], ['Orkun', 41], ['Recep', 36]]
  };
  // The daily puzzle has a new board every day, so its numbers come from the date.
  function daily(id) {
    let s = 7; for (const ch of id) s = (s * 31 + ch.charCodeAt(0)) % 2147483647;
    const next = (from, to) => { s = s * 16807 % 2147483647; return from + s % (to - from + 1); };
    const names = ['Orkun', 'Recep', 'Ayşegül'], first = next(0, 2);
    return [next(11, 12) * 10000 + next(31, 44), ...[[15, 17], [18, 20], [21, 24]].map(([a, b], i) => [names[(first + i) % 3], next(a, b) * 10000 + next(55 + i * 12, 70 + i * 14)])];
  }
  function house(board) {
    const [first, ...others] = HOUSE[board.id] || (board.id.startsWith('memory-daily-') ? daily(board.id) : []);
    return first ? [['Melek', first], ...others].map(([name, score]) => ({ name, score })) : [];
  }

  /* ---------- What the page shows ---------- */

  const make = (tag, className, text) => { const e = document.createElement(tag); if (className) e.className = className; if (text !== undefined) e.textContent = text; return e; };
  const button = (className, text, press) => { const b = make('button', className, text); b.type = 'button'; b.onclick = press; return b; };

  /* boards: [{ id, label, show(score), best, lower, note }], best being the record kept in this browser.
     With several boards there is a row of tabs; `at` is the one to open. */
  function mount(box, { lang, boards, at, rows = 10 }) {
    const t = TEXT[lang], tabs = make('div', 'sc-tabs'), body = make('div', 'sc-body');
    let board = boards.find((b) => b.id === at) || boards[0], turn = 0;
    box.replaceChildren(); box.classList.add('scores');
    if (boards.length > 1) {
      for (const b of boards) { const tab = button('', b.label, () => { board = b; refresh(); }); tab.board = b; tabs.append(tab); }
      box.append(tabs);
    }
    box.append(body);

    // The score this browser should have on the table, or nothing.
    const target = () => { const old = me.sent[board.id]?.[0], best = board.best || 0; return old && !(best && better(board, best, old)) ? old : best; };
    const waiting = () => { const old = me.sent[board.id]; return target() > 0 && (!old || old[0] !== target() || old[1] !== me.name); };

    async function refresh() {
      const now = ++turn, current = () => now === turn && box.isConnected;
      for (const tab of tabs.children) tab.setAttribute('aria-pressed', tab.board === board);
      const list = make('ol', 'sc-list'), foot = make('div', 'sc-foot');
      body.replaceChildren(...(board.note && boards.length > 1 ? [make('p', 'sc-note', board.note)] : []), list, foot);
      list.append(make('li', 'sc-message', t.loading));
      let unsent = false;
      if (me.name && waiting()) {
        try { await send(board, target()); } catch (error) { console.error(error); unsent = true; }
        if (!current()) return;
      }
      if (unsent) foot.append(make('p', '', t.notSent), button('sc-link', t.retry, refresh));
      else if (waiting()) { foot.append(form(t.add)); list.before(foot); } // Above the list, or a phone would hide it below.
      else if (me.sent[board.id]) foot.append(button('sc-link', t.rename, () => { foot.replaceChildren(form(t.save, refresh)); foot.querySelector('input').focus(); }));
      try {
        const real = await top(board, rows), mine = me.sent[board.id]?.[0], others = house(board);
        const found = [...others, ...real].sort((a, b) => (a.score === b.score ? 0 : better(board, a.score, b.score) ? -1 : 1)).slice(0, rows);
        const outside = mine && !found.some((r) => r.id === me.id) ? await place(board, mine) + others.filter((r) => better(board, r.score, mine)).length : 0;
        if (!current()) return;
        list.replaceChildren(...found.map((r) => row(1 + found.findIndex((o) => o.score === r.score), r))); // Equal scores share a place.
        if (outside) list.append(row(outside, { id: me.id, name: me.name, score: mine }));
        if (!found.length) list.append(make('li', 'sc-message', t.empty));
      } catch (error) {
        console.error(error);
        if (!current()) return;
        const line = make('li', 'sc-message', `${t.failed} `);
        line.append(button('sc-link', t.retry, refresh));
        list.replaceChildren(line);
      }
    }
    function row(n, { id, name, score }) {
      const li = make('li', id === me.id ? 'sc-me' : ''), fine = NAME.test(name) && !rude(name);
      li.append(make('b', n < 4 ? `sc-${n}` : '', n), make('span', '', fine ? name : t.player), make('em', '', board.show(score)));
      return li;
    }
    function form(label, cancel) {
      const f = make('form', 'sc-form'), field = make('label', '', t.name), input = make('input'), error = make('p', 'sc-error'), go = make('button', 'btn gold', label), line = make('div');
      input.value = me.name; input.maxLength = 12; input.autocomplete = 'nickname'; input.enterKeyHint = 'done'; input.spellcheck = false;
      error.setAttribute('role', 'alert');
      field.append(input); line.append(field, go);
      if (!cancel) f.append(make('p', 'sc-mine', t.mine(board.show(target()))));
      f.append(line, error, make('p', 'sc-note', t.open));
      if (cancel) f.append(button('sc-link', t.cancel, cancel));
      f.onsubmit = (event) => {
        event.preventDefault();
        const name = input.value.trim().replace(/\s+/g, ' ').normalize('NFC'), wrong = !NAME.test(name) ? t.wrong : rude(name) ? t.rude : '';
        error.textContent = wrong; input.setAttribute('aria-invalid', wrong !== '');
        if (wrong) { input.focus(); return; }
        me.name = name; keep(); refresh();
      };
      return f;
    }
    refresh();
  }
  // The guestbook keeps its notes in the same database and uses the same account.
  const db = { api: API, docs: DOCS, key: KEY, call, post, signIn, id: () => me.id };
  return { on: PROJECT !== '' && KEY !== '', db, mount, title: (lang) => TEXT[lang].title };
})();
