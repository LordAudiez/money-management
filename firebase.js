/* Runs the app on its own website: Google signs you in and Firebase keeps the numbers.
   index.html only ever asks for claude.use('db') and claude.use('user'); this file answers both.
   A person's documents live under users/<their id>/costs, income, spend and prefs. */
(() => {
  'use strict';
  const VERSION = '11.10.0', from = part => `https://www.gstatic.com/firebasejs/${VERSION}/firebase-${part}.js`;
  let answer, openedBy = '';
  const session = new Promise(done => answer = done);
  window.claude = { use: async name => (await session)?.[name] ?? null, signOut: null };

  /* the sign-in panel */
  const gate = document.createElement('div');
  gate.id = 'gate';
  gate.innerHTML = `<style>
    #gate{position:fixed;inset:0;z-index:50;display:grid;place-items:center;padding:20px;background:#050a1880;transition:opacity .5s var(--ease)}
    #gate.done{opacity:0;pointer-events:none}
    #gate section{width:min(380px,100%);padding:30px 28px 28px;border-radius:36px;display:grid;gap:8px;text-align:center}
    #gate h2{font-size:26px}#gate p{color:var(--t2);min-height:22px}#gate .btn{margin-top:14px;min-height:52px;border-radius:26px}
  </style><section class="glass" role="dialog" aria-modal="true" aria-labelledby="gate-h"><h2 id="gate-h">Money management</h2><p role="status"></p><button type="button" class="btn main hov" hidden></button></section>`;
  document.body.append(gate);
  const say = (text, action, run) => {
    const b = gate.querySelector('button');
    gate.querySelector('p').textContent = text; b.hidden = !action; b.textContent = action || ''; b.onclick = run || null;
    gate.classList.remove('done'); if (!gate.isConnected) document.body.append(gate);
  };

  const place = p => p.replace(/^data\/users\/([^/]+)\/lists\//, 'users/$1/');
  /* without a connection Firebase keeps the change on this device and sends it later, so do not wait for ever */
  const soon = p => Promise.race([p, new Promise(done => setTimeout(done, 8000))]);

  async function boot() {
    const config = window.FIREBASE_CONFIG;
    if (!config?.projectId) { gate.remove(); return answer(null); } /* not set up: the app opens and says nothing is saved */
    say('Opening your numbers…');
    let App, Auth, Store;
    try { [App, Auth, Store] = await Promise.all([import(from('app')), import(from('auth')), import(from('firestore'))]); }
    catch { return say('No connection. Check your internet and try again.', 'Try again', () => location.reload()); }
    const app = App.initializeApp(config), auth = Auth.getAuth(app);
    let store;
    try { store = Store.initializeFirestore(app, { localCache: Store.persistentLocalCache({ tabManager: Store.persistentMultipleTabManager() }) }); }
    catch { store = Store.getFirestore(app); }
    window.claude.signOut = async () => { await Auth.signOut(auth); location.reload(); };

    const ask = (text = 'Sign in to open your numbers.') => say(text, 'Sign in with Google', async () => {
      say('Choose your Google account in the window that opened.');
      try { const g = new Auth.GoogleAuthProvider(); g.setCustomParameters({ prompt: 'select_account' }); await Auth.signInWithPopup(auth, g); }
      catch (e) {
        ask({ 'auth/popup-blocked': 'The sign-in window was blocked. Allow pop-ups for this site, then try again.',
          'auth/unauthorized-domain': 'This web address may not sign in yet. Add it in Firebase: Authentication, Settings, Authorized domains.',
          'auth/network-request-failed': 'No connection. Check your internet and try again.' }[e?.code]);
      }
    });
    const refuse = async () => { await Auth.signOut(auth).catch(() => {}); ask('That Google account cannot open these numbers. Use the owner’s account.'); };

    const db = {
      collection: p => ({ onSnapshot: (next, fail) => Store.onSnapshot(Store.collection(store, place(p)), { includeMetadataChanges: true },
        s => next({ docs: s.docs.map(d => ({ id: d.id, data: () => d.data() })), metadata: { fromCache: s.metadata.fromCache && navigator.onLine } }),
        e => { if (e?.code === 'permission-denied') refuse(); fail?.(e); }) }),
      doc: p => { const ref = Store.doc(store, place(p)); return { set: data => soon(Store.setDoc(ref, data)), delete: () => soon(Store.deleteDoc(ref)) }; }
    };
    Auth.onAuthStateChanged(auth, user => {
      if (!user) return openedBy ? undefined : ask();
      if (openedBy) return location.reload(); /* signed in again after a refusal: start clean */
      openedBy = user.uid; gate.classList.add('done'); setTimeout(() => gate.classList.contains('done') && gate.remove(), 600);
      answer({ db, user: { id: async () => user.uid, can: async () => true } });
    });
  }
  boot();
})();
