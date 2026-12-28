/* Bilal's approval page. Google tells the database who is asking; the rules in scores/firestore.rules decide. */
import '../scores/scores.js?v=3';
import { initializeApp, initializeAuth, browserLocalPersistence, browserPopupRedirectResolver, onAuthStateChanged, GoogleAuthProvider, signInWithPopup, signOut } from '../vendor/firebase-auth.js';

const $ = (id) => document.getElementById(id);
const { db } = Scores;
const project = db.docs.split('/')[1];
// A name of its own keeps this sign-in apart from the anonymous account of the games.
const app = initializeApp({ apiKey: db.key, projectId: project, authDomain: `${project}.firebaseapp.com` }, 'desk');
const auth = initializeAuth(app, { persistence: browserLocalPersistence, popupRedirectResolver: browserPopupRedirectResolver });

const say = (text) => { $('state').textContent = text; };
const path = (collection, id) => `${db.docs}/${collection}/${id}`;

function button(className, text, press) {
  const b = Notes.make('button', `btn ${className}`, text);
  b.type = 'button';
  b.onclick = () => press(b);
  return b;
}
// Deleting cannot be undone, so it takes a second press.
const remover = (text, done) => button('', text, (b) => {
  if (b.classList.contains('sure')) { done(); return; }
  b.classList.add('sure');
  b.textContent = 'Emin misin?';
  setTimeout(() => { b.classList.remove('sure'); b.textContent = text; }, 4000);
});

async function change(writes, done) {
  document.querySelectorAll('#lists button').forEach((b) => { b.disabled = true; });
  let result = done;
  try {
    await Notes.commit(db, writes, await auth.currentUser.getIdToken());
  } catch (error) {
    console.error(error);
    result = 'Olmadı, tekrar dene.';
  }
  await show(result);
}
const publish = (note) => change([
  { update: { name: path('guestbook', crypto.randomUUID()), fields: { ...Notes.fields(note), at: { timestampValue: note.at.toISOString() } } }, currentDocument: { exists: false } },
  { delete: path('guestbook-waiting', note.id), currentDocument: { exists: true } }
], `${note.name} adlı ziyaretçinin notu artık sitede.`);
const remove = (collection, note) => change([{ delete: path(collection, note.id) }], 'Not silindi.');

function fill(list, notes, buttons, empty) {
  $(list).replaceChildren(...notes.map((note) => {
    const card = Notes.card(note, 'tr'), row = Notes.make('div', 'row');
    row.append(...buttons(note));
    card.append(row);
    return card;
  }), ...(notes.length ? [] : [Notes.make('li', '', empty)]));
}
async function show(text) {
  try {
    const token = await auth.currentUser.getIdToken();
    const [waiting, published] = await Promise.all([Notes.list(db, 'guestbook-waiting', 100, token), Notes.list(db, 'guestbook', 100, token)]);
    fill('waiting', waiting, (note) => [button('gold', 'Onayla', () => publish(note)), remover('Sil', () => remove('guestbook-waiting', note))], 'Bekleyen not yok.');
    fill('published', published, (note) => [remover('Siteden sil', () => remove('guestbook', note))], 'Henüz yayında not yok.');
    $('lists').hidden = false;
    say(text || 'Onayladığın not hemen sitede görünür.');
  } catch (error) {
    console.error(error);
    $('lists').hidden = true;
    say(error.status === 403 ? `${auth.currentUser.email} hesabı notları onaylayamaz. Çıkış yapıp Bilal’in hesabıyla gir.` : 'Notlar yüklenemedi. Sayfayı yenile.');
  }
}

$('enter').onclick = async () => {
  try {
    await signInWithPopup(auth, new GoogleAuthProvider());
  } catch (error) {
    console.error(error);
    say(error.code === 'auth/popup-blocked' ? 'Tarayıcı giriş penceresini engelledi. İzin verip tekrar dene.' : 'Giriş yapılamadı, tekrar dene.');
  }
};
$('leave').onclick = () => signOut(auth);
onAuthStateChanged(auth, (user) => {
  $('enter').hidden = Boolean(user);
  $('leave').hidden = !user;
  if (user) { say('Yükleniyor…'); show(); return; }
  $('lists').hidden = true;
  say('Notları görmek ve onaylamak için Google hesabınla gir.');
});
