/* Runs the app on its own website, with Firebase keeping the numbers.
   There is no sign-in: a private link is the key. It looks like https://<this site>/#key=<secret code>.
   Open it once on a device and the code stays there, so the plain address works from then on.
   index.html only ever asks for claude.use('db') and claude.use('user'); this file answers both.
   Documents live under private/<secret code>/costs, income, spend and prefs, and firestore.rules refuse every other code. */
(() => {
  'use strict';
  const VERSION = '11.10.0', from = part => `https://www.gstatic.com/firebasejs/${VERSION}/firebase-${part}.js`;
  let answer;
  const ready = new Promise(done => answer = done);
  window.claude = { use: async name => (await ready)?.[name] ?? null, link: null };
  const within = (ms, work) => Promise.race([work, new Promise(done => setTimeout(done, ms))]);

  /* the secret code: from the address, or kept on this device */
  const NAME = 'money-management-key';
  const keyIn = text => (/key=([\w-]{20,200})/.exec(text) || /^\s*([\w-]{20,200})\s*$/.exec(text))?.[1] || '';
  const keep = key => { try { localStorage.setItem(NAME, key); return true; } catch { return false; } };
  const kept = () => { try { return localStorage.getItem(NAME) || ''; } catch { return ''; } };
  function findKey() {
    const key = keyIn(location.hash);
    if (!key) return kept();
    if (keep(key)) history.replaceState(null, '', location.pathname + location.search); /* so the code does not stay in the address bar */
    return key;
  }
  addEventListener('hashchange', () => keyIn(location.hash) && location.reload()); /* the link was opened in a tab that already shows the site */

  /* the panel: asks for the link, or says what went wrong. It stays until the page loads again */
  const gate = document.createElement('div');
  gate.id = 'gate';
  gate.innerHTML = `<style>
    #gate{position:fixed;inset:0;z-index:50;display:grid;place-items:center;padding:20px;background:#050a1880}
    #gate section{width:min(400px,100%);padding:30px 26px 26px;border-radius:36px;display:grid;gap:8px;text-align:center}
    #gate h2{font-size:26px}#gate p{color:var(--t2);text-wrap:balance}
    #gate form{display:grid;gap:12px;margin-top:14px}#gate .btn{min-height:52px;border-radius:26px}
    @media (max-height:340px){#gate{padding:8px}#gate section{padding:14px 22px 16px;gap:4px}#gate form{margin-top:6px;gap:8px}#gate .btn{min-height:44px}}
  </style><section class="glass" role="dialog" aria-modal="true" aria-labelledby="gate-h"><h2 id="gate-h">Money management</h2><p role="status"></p>
  <form novalidate><div class="well"><input type="text" aria-label="Private link" placeholder="Paste your private link" autocomplete="off" autocapitalize="off" spellcheck="false" enterkeyhint="go"></div><button class="btn main hov"></button></form></section>`;
  const field = gate.querySelector('input');
  function panel(text, action, run, asks) {
    gate.querySelector('p').textContent = text; gate.querySelector('.well').hidden = !asks; gate.querySelector('button').textContent = action;
    gate.querySelector('form').onsubmit = e => { e.preventDefault(); run(); };
    if (!gate.isConnected) document.body.append(gate);
    document.getElementById('stage').inert = true;
    if (asks && matchMedia('(pointer:fine)').matches) field.focus();
  }
  const ask = (text = 'Open your private link once on this device, or paste it here.') => panel(text, 'Open', () => {
    const key = keyIn(field.value);
    if (!key) return ask('That is not the whole link. It ends with #key= and a long code.');
    if (keep(key)) location.reload(); else location.hash = 'key=' + key;
  }, true);

  async function boot() {
    const config = window.FIREBASE_CONFIG;
    if (!config?.projectId) return answer(null); /* not set up: the app opens and says nothing is saved */
    const key = findKey();
    if (!key) return ask();
    let App, Store;
    try { [App, Store] = await Promise.all([import(from('app')), import(from('firestore'))]); }
    catch { return panel('No connection. Check your internet and try again.', 'Try again', () => location.reload()); }
    const app = App.initializeApp(config);
    let store;
    try { store = Store.initializeFirestore(app, { localCache: Store.persistentLocalCache({ tabManager: Store.persistentMultipleTabManager() }) }); }
    catch { store = Store.getFirestore(app); }

    const place = path => path.replace(/^data\/users\/[^/]+\/lists\//, `private/${key}/`);
    /* without a connection Firebase keeps a change on this device and sends it later, so a save is not waited for longer than 8 seconds */
    const db = {
      collection: path => ({ onSnapshot: (next, fail) => Store.onSnapshot(Store.collection(store, place(path)), { includeMetadataChanges: true },
        s => next({ docs: s.docs.map(d => ({ id: d.id, data: () => d.data() })), metadata: { fromCache: s.metadata.fromCache && navigator.onLine } }),
        e => { if (e?.code === 'permission-denied') ask('This private link does not work. Check that you copied all of it.'); fail?.(e); }) }),
      doc: path => { const ref = Store.doc(store, place(path)); return { set: data => within(8000, Store.setDoc(ref, data)), delete: () => within(8000, Store.deleteDoc(ref)) }; }
    };

    window.claude.link = {
      async copy() {
        const text = location.origin + location.pathname + '#key=' + key;
        try { await navigator.clipboard.writeText(text); }
        catch { /* browsers that do not allow the line above */
          const box = document.createElement('textarea');
          box.value = text; box.style.cssText = 'position:fixed;top:0;opacity:0'; document.body.append(box); box.select();
          const copied = document.execCommand('copy'); box.remove();
          if (!copied) throw new Error('not copied');
        }
      },
      /* takes the code and the copy of the numbers off this device. What is saved in Firebase stays */
      async remove() {
        await within(4000, Store.waitForPendingWrites(store).catch(() => {}));
        try { localStorage.removeItem(NAME); } catch {}
        await within(3000, Store.terminate(store).then(() => Store.clearIndexedDbPersistence(store)).catch(() => {}));
        history.replaceState(null, '', location.pathname); location.reload();
      }
    };
    answer({ db, user: { id: async () => 'owner', can: async () => true } });
  }
  boot();
})();
