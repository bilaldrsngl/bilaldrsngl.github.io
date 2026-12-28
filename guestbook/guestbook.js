'use strict';

/* The guestbook in the crystal cave. A note goes to the waiting list and Bilal gets an email with a link to guestbook/index.html;
   the wall shows only the notes that were approved there. The database is the one of the score tables (rules in scores/firestore.rules).
   Uses $, lang, beep, remember, recall and sendMail from script.js. */
(() => {
  const TEXT = {
    en: {
      loading: 'Loading…', empty: 'The wall is still empty. Leave the first note!', failed: 'The notes could not be loaded.', retry: 'Try again', more: 'More notes',
      left: (n) => `${n} left`, needName: 'Write a name of at least 2 letters.', needText: 'Write a note of at least 3 letters.', sending: 'Sending…',
      sent: 'Your note has arrived. It shows here for everyone once Bilal approves it.', waiting: 'Waiting for approval', already: 'You already have a note waiting for approval.',
      notSent: 'The note was not sent. Try again in a moment.'
    },
    tr: {
      loading: 'Yükleniyor…', empty: 'Duvar henüz boş. İlk notu sen bırak!', failed: 'Notlar yüklenemedi.', retry: 'Tekrar dene', more: 'Diğer notlar',
      left: (n) => `${n} harf kaldı`, needName: 'En az 2 harflik bir ad yaz.', needText: 'En az 3 harflik bir not yaz.', sending: 'Gönderiliyor…',
      sent: 'Notun ulaştı. Bilal onaylayınca burada herkese görünür.', waiting: 'Onay bekliyor', already: 'Onay bekleyen bir notun zaten var.',
      notSent: 'Not gönderilemedi. Biraz sonra tekrar dene.'
    }
  };
  const FIRST = 6, MOST = 60, WAITING = 'guest-waiting';
  const section = $('#guestbook'), form = $('#guest-form'), status = $('#guest-status'), more = $('#guest-more'), message = $('#guest-message');
  const nameField = $('#guest-name'), textField = $('#guest-text'), stamps = $('#guest-stamps');
  const say = (key, ...args) => { const v = TEXT[lang][key]; return typeof v === 'function' ? v(...args) : v; };

  let notes = null, mine = null, shown = FIRST, state = 'loading', problem = '', busy = false;

  Notes.STAMPS.forEach((_, i) => {
    const label = document.createElement('label'), input = document.createElement('input');
    input.type = 'radio'; input.name = 'stamp'; input.value = i; input.defaultChecked = i === 0;
    label.append(input, Notes.stamp(i));
    stamps.append(label);
  });

  function render() {
    stamps.querySelectorAll('input').forEach((input, i) => input.setAttribute('aria-label', Notes.STAMPS[i][lang]));
    count();
    for (const [field, key] of [[nameField, 'needName'], [textField, 'needText']]) if (field.getAttribute('aria-invalid') === 'true') $(`#${field.id}-error`).textContent = say(key);
    form.hidden = mine !== null;
    status.textContent = problem ? say(problem) : busy ? say('sending') : mine ? say('sent') : '';
    const cards = (notes || []).slice(0, shown).map((note) => Notes.card(note, lang));
    if (mine) {
      const own = Notes.card(mine, lang);
      own.classList.add('g-waiting');
      own.append(Notes.make('p', 'g-tag', say('waiting')));
      cards.unshift(own);
    }
    $('#guest-notes').replaceChildren(...cards);
    more.hidden = !notes || notes.length <= shown;
    more.textContent = say('more');
    message.textContent = state === 'ready' ? (cards.length ? '' : say('empty')) : say(state);
    if (state === 'failed') {
      const again = Notes.make('button', 'g-again', say('retry'));
      again.type = 'button';
      again.onclick = load;
      message.append(' ', again);
    }
  }
  const count = () => { $('#guest-left').textContent = say('left', textField.maxLength - textField.value.length); };

  let database = null;
  async function open() {
    if (!database) {
      await import('../scores/scores.js?v=3'); // the same address as in snakee/ui.js, so that it runs once
      database = Scores.db;
    }
    return database;
  }
  async function load() {
    state = 'loading'; render();
    try {
      const db = await open();
      const [found, own] = await Promise.all([Notes.list(db, 'guestbook', MOST), findMine(db)]);
      notes = found;
      if (own !== undefined) mine = own;
      state = 'ready';
    } catch (error) {
      console.error(error);
      state = 'failed';
    }
    render();
  }
  // The note this browser left, while it waits. Asked only if one was left, or the visit would open an account for nothing.
  async function findMine(db) {
    if (!recall(WAITING)) return null;
    try {
      const token = await db.signIn();
      return await Notes.get(db, `guestbook-waiting/${db.id()}`, token);
    } catch (error) {
      if (error.status !== 404) return undefined;
      remember(WAITING, ''); // approved or deleted: there is room for another one
      return null;
    }
  }

  const tidy = (value) => value.normalize('NFC').replace(/[^\S\n]+/g, ' ').replace(/ ?\n[ \n]*/g, '\n').trim();
  function check(field, least, key) {
    const bad = tidy(field.value).length < least;
    field.setAttribute('aria-invalid', bad);
    $(`#${field.id}-error`).textContent = bad ? say(key) : '';
    return !bad;
  }
  nameField.addEventListener('input', () => { if (nameField.getAttribute('aria-invalid') === 'true') check(nameField, 2, 'needName'); });
  textField.addEventListener('input', () => { count(); if (textField.getAttribute('aria-invalid') === 'true') check(textField, 3, 'needText'); });
  more.addEventListener('click', () => { shown = MOST; render(); });

  form.addEventListener('submit', async (event) => {
    event.preventDefault();
    if (busy) return;
    const fine = [check(nameField, 2, 'needName'), check(textField, 3, 'needText')];
    if (fine.includes(false)) { (fine[0] ? textField : nameField).focus(); return; }
    const note = { name: tidy(nameField.value), text: tidy(textField.value), stamp: Number(form.elements.stamp.value), at: new Date() };
    const button = form.querySelector('[type=submit]');
    button.disabled = busy = true; problem = '';
    status.textContent = say('sending');
    try {
      const db = await open(), token = await db.signIn(), path = `guestbook-waiting/${db.id()}`;
      try {
        await Notes.commit(db, [{ update: { name: `${db.docs}/${path}`, fields: Notes.fields(note) }, updateTransforms: [{ fieldPath: 'at', setToServerValue: 'REQUEST_TIME' }], currentDocument: { exists: false } }], token);
        mine = note;
        // The note is safe in the list even if the email fails, so the visitor is not told.
        sendMail({
          subject: `Ziyaretçi defterinde yeni not: ${note.name}`, from_name: 'Ziyaretçi defteri', name: note.name, message: note.text,
          'Onayla ya da sil': new URL('guestbook/', location.href.split(/[?#]/)[0]).href
        }).catch((error) => console.error(error));
      } catch (error) {
        if (error.status !== 409) throw error; // 409: an earlier note still waits
        mine = await Notes.get(db, path, token);
        problem = 'already';
      }
      remember(WAITING, '1');
      if (!problem) { form.reset(); beep([523, 659, 784]); }
    } catch (error) {
      console.error(error);
      problem = 'notSent';
    }
    button.disabled = busy = false;
    render();
    if (mine) status.focus({ preventScroll: true });
  });

  $('#lang').addEventListener('click', render);
  render();
  // The notes are fetched when the visitor gets near.
  new IntersectionObserver((entries, observer) => {
    if (!entries.some((e) => e.isIntersecting)) return;
    observer.disconnect();
    load();
  }, { rootMargin: '800px' }).observe(section);
})();
