(function () {
  'use strict';

  const storageKey = 'siyu.workspace.1';
  const broadcast = typeof BroadcastChannel === 'function' && location.protocol !== 'file:'
    ? new BroadcastChannel(storageKey) : null;
  let db;

  function openDatabase() {
    return new Promise((resolve, reject) => {
      const request = indexedDB.open(storageKey, 1);
      request.onupgradeneeded = () => request.result.createObjectStore('workspace');
      request.onerror = () => reject(request.error);
      request.onsuccess = () => resolve(request.result);
    });
  }

  function transaction(change, broadcastChange) {
    return new Promise((resolve, reject) => {
      const job = db.transaction('workspace', 'readwrite');
      const store = job.objectStore('workspace');
      const request = store.get('data');
      let updated;
      let error;
      request.onsuccess = () => {
        try {
          const existing = request.result;
          updated = existing || exampleWorkspace();
          if (change) updated = change(updated) || updated;
          if (!existing || change) store.put(updated, 'data');
        } catch (exception) {
          error = exception;
          job.abort();
        }
      };
      job.oncomplete = () => {
        if (broadcastChange) broadcast?.postMessage('updated');
        resolve(updated);
      };
      job.onabort = () => reject(error || job.error || new Error('无法写入工作区。'));
    });
  }

  function readLocal(change) {
    const previous = localStorage.getItem(storageKey);
    let updated = previous ? JSON.parse(previous) : exampleWorkspace();
    if (change) updated = change(updated) || updated;
    if (!previous || change) localStorage.setItem(storageKey, JSON.stringify(updated));
    return updated;
  }

  async function open() {
    try {
      db = await openDatabase();
    } catch {
      return readLocal();
    }
    let older;
    try { older = localStorage.getItem(storageKey); } catch { return transaction(null, false); }
    if (older) {
      const existing = await new Promise((resolve, reject) => {
        const request = db.transaction('workspace').objectStore('workspace').get('data');
        request.onsuccess = () => resolve(request.result);
        request.onerror = () => reject(request.error);
      });
      if (!existing) await transaction(() => Research.backupData(JSON.parse(older)), false);
      try { localStorage.removeItem(storageKey); } catch { /* The IndexedDB copy is already saved. */ }
    }
    return transaction(null, false);
  }

  async function change(update) {
    return db ? transaction(update, true) : readLocal(update);
  }

  function watch(callback) {
    if (broadcast) broadcast.onmessage = async () => {
      if (db) await transaction(null, false).then(callback).catch(() => {});
    };
    window.addEventListener('storage', event => {
      if (!db && event.key === storageKey && event.newValue) callback(JSON.parse(event.newValue));
    });
  }

  globalThis.WorkspaceStore = { open, change, watch };
})();
