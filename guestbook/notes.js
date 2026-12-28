'use strict';
/* What the guestbook on the page and Bilal's approval page (index.html here) share: the stamps, the note cards and the database calls. */
globalThis.Notes = (() => {
  const COLORS = { K: '#17202e', W: '#ffffff', R: '#ff3b4c', D: '#b3202f', Y: '#ffd257', O: '#ffb03a', B: '#4aa3df', C: '#8fe3ff', G: '#7fc95a', T: '#8a5a3c', P: '#a06be0', S: '#c9d6e6' };
  // The place in this list is what the database keeps: add new ones at the end only, and raise the limit in the rules.
  const STAMPS = [
    { en: 'Heart', tr: 'Kalp', rows: ['.KK...KK.', 'KRRK.KRRK', 'KRWRKRRRK', 'KRRRRRRRK', 'KRRRRRRDK', '.KRRRRDK.', '..KRRDK..', '...KDK...', '....K....'] },
    { en: 'Star', tr: 'Yıldız', rows: ['....K....', '...KYK...', '...KYK...', 'KKKYYYKKK', 'KYYYYYYOK', '.KYYYYOK.', '.KYYYYOK.', 'KYYOKOYOK', 'KKKK.KKKK'] },
    { en: 'Ghost', tr: 'Hayalet', rows: ['..KKKKK..', '.KWWWWWK.', 'KWWWWWWWK', 'KWKKWKKWK', 'KWKKWKKWK', 'KWWWWWWSK', 'KWWWWWWSK', 'KWSKWSKSK', '.K.K.K.K.'] },
    { en: 'Mushroom', tr: 'Mantar', rows: ['..KKKKK..', '.KRRWRRK.', 'KRWRRRWRK', 'KWWRWRWWK', 'KRRRRRRDK', '.KKKKKKK.', '.KWKWKWK.', '.KWWWWSK.', '..KKKKK..'] },
    { en: 'Diamond', tr: 'Elmas', rows: ['.........', '.KKKKKKK.', 'KCWCCCBBK', 'KKKKKKKKK', 'KCCWCCBBK', '.KCCCBBK.', '..KCCBK..', '...KBK...', '....K....'] },
    { en: 'Cat', tr: 'Kedi', rows: ['KK.....KK', 'KOK...KOK', 'KOOKKKOOK', 'KOOOOOOOK', 'KOKOOOKOK', 'KOOORROOK', 'KWWOOOWWK', '.KWWWWWK.', '..KKKKK..'] },
    { en: 'Coffee', tr: 'Kahve', rows: ['..S...S..', '...S.S...', '..S...S..', 'KKKKKKK..', 'KTTTTTKKK', 'KWWWWSK.K', 'KWWWWSKKK', 'KWWWWSK..', '.KKKKK...'] },
    { en: 'Gamepad', tr: 'Oyun kolu', rows: ['.........', '.KKKKKKK.', 'KPPPPPPPK', 'KPKPPPRPK', 'KKKKPYPPK', 'KPKPPPPPK', 'KPPKKKPPK', 'KPK...KPK', '.K.....K.'] }
  ];
  const SVG = 'http://www.w3.org/2000/svg';
  function stamp(n) {
    const svg = document.createElementNS(SVG, 'svg');
    svg.setAttribute('viewBox', '0 0 9 9');
    svg.setAttribute('aria-hidden', 'true');
    (STAMPS[n] || STAMPS[0]).rows.forEach((row, y) => [...row].forEach((ch, x) => {
      if (!COLORS[ch]) return;
      const dot = document.createElementNS(SVG, 'path');
      dot.setAttribute('fill', COLORS[ch]);
      dot.setAttribute('d', `M${x} ${y}h1v1h-1z`);
      svg.append(dot);
    }));
    return svg;
  }

  const make = (tag, className, text) => { const e = document.createElement(tag); if (className) e.className = className; if (text !== undefined) e.textContent = text; return e; };
  function card(note, lang) {
    const box = make('li', 'g-note'), by = make('p', 'g-by');
    by.append(make('b', '', note.name), make('time', '', note.at.toLocaleDateString(lang, { day: 'numeric', month: 'short', year: 'numeric' })));
    box.append(stamp(note.stamp), make('p', 'g-text', note.text), by);
    return box;
  }

  /* ---------- Database ---------- */

  const read = (d) => ({ id: d.name.split('/').pop(), name: d.fields.name.stringValue, text: d.fields.text.stringValue, stamp: Number(d.fields.stamp.integerValue), at: new Date(d.fields.at.timestampValue) });
  const fields = (note) => ({ name: { stringValue: note.name }, text: { stringValue: note.text }, stamp: { integerValue: String(note.stamp) } });
  const pass = (token) => (token ? { Authorization: `Bearer ${token}` } : {});
  // Newest first.
  async function list(db, collection, limit, token) {
    const request = db.post({ structuredQuery: { from: [{ collectionId: collection }], orderBy: [{ field: { fieldPath: 'at' }, direction: 'DESCENDING' }], limit } });
    Object.assign(request.headers, pass(token));
    return (await db.call(`${db.api}${db.docs}:runQuery?key=${db.key}`, request)).filter((r) => r.document).map((r) => read(r.document));
  }
  // All of the writes happen, or none.
  function commit(db, writes, token) {
    const request = db.post({ writes });
    Object.assign(request.headers, pass(token));
    return db.call(`${db.api}${db.docs}:commit?key=${db.key}`, request);
  }
  const get = async (db, path, token) => read(await db.call(`${db.api}${db.docs}/${path}?key=${db.key}`, { headers: pass(token) }));

  return { STAMPS, stamp, card, make, list, commit, get, fields };
})();
