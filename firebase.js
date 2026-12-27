/* Runs the app on its own website, with Firebase keeping the numbers.
   There is no lock and no sign-in: the website opens directly, and everyone who opens it sees the same numbers and can change them.
   index.html only ever asks for claude.use('db') and claude.use('user'); this file answers both.
   Documents live under open/main/costs, income, spend, menus and prefs. firestore.rules open these five lists and nothing else. */
(() => {
  'use strict';
  const VERSION = '11.10.0', from = part => `https://www.gstatic.com/firebasejs/${VERSION}/firebase-${part}.js`;
  let answer;
  const ready = new Promise(done => answer = done);
  window.claude = { use: async name => (await ready)?.[name] ?? null };
  const within = (ms, work) => Promise.race([work, new Promise(done => setTimeout(done, ms))]);

  /* an older private link still opens the website; its code is not needed any more */
  if (location.hash.includes('key=')) history.replaceState(null, '', location.pathname + location.search);

  function noConnection() {
    const gate = document.createElement('div');
    gate.id = 'gate';
    gate.innerHTML = `<style>
      #gate{position:fixed;inset:0;z-index:50;display:grid;place-items:center;padding:20px;background:#050a1880}
      #gate section{width:min(380px,100%);padding:28px 26px 26px;border-radius:36px;display:grid;gap:8px;text-align:center}
      #gate h2{font-size:24px}#gate p{color:var(--t2);text-wrap:balance}#gate .btn{min-height:52px;border-radius:26px;margin-top:14px}
      @media (max-height:340px){#gate{padding:8px}#gate section{padding:14px 22px 16px}#gate .btn{min-height:44px;margin-top:6px}}
    </style><section class="glass" role="alertdialog" aria-modal="true" aria-labelledby="gate-h"><h2 id="gate-h">No connection</h2><p>Your numbers are saved. Check your internet and try again.</p><button type="button" class="btn main hov">Try again</button></section>`;
    gate.querySelector('button').onclick = () => location.reload();
    document.body.append(gate);
    document.getElementById('stage').inert = true;
    gate.querySelector('button').focus();
  }

  async function boot() {
    const config = window.FIREBASE_CONFIG;
    if (!config?.projectId) return answer(null); /* not set up: the app opens and says nothing is saved */
    let App, Store;
    try { [App, Store] = await Promise.all([import(from('app')), import(from('firestore'))]); }
    catch { return noConnection(); }
    const app = App.initializeApp(config);
    let store;
    try { store = Store.initializeFirestore(app, { localCache: Store.persistentLocalCache({ tabManager: Store.persistentMultipleTabManager() }) }); }
    catch { store = Store.getFirestore(app); }

    const place = path => path.replace(/^data\/users\/[^/]+\/lists\//, 'open/main/');
    /* without a connection Firebase keeps a change on this device and sends it later, so a save is not waited for longer than 8 seconds */
    const db = {
      collection: path => ({ onSnapshot: (next, fail) => Store.onSnapshot(Store.collection(store, place(path)), { includeMetadataChanges: true },
        s => next({ docs: s.docs.map(d => ({ id: d.id, data: () => d.data() })), metadata: { fromCache: s.metadata.fromCache && navigator.onLine } }), fail) }),
      doc: path => { const ref = Store.doc(store, place(path)); return { set: data => within(8000, Store.setDoc(ref, data)), delete: () => within(8000, Store.deleteDoc(ref)) }; }
    };
    answer({ db, user: { id: async () => 'owner', can: async () => true } });
  }
  boot();
})();
