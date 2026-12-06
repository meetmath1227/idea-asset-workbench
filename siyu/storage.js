(function () {
  'use strict';

  const storageKey = 'siyu.workspace.1';
  const imageKey = id => `image:${id}`;
  const broadcast = typeof BroadcastChannel === 'function' && location.protocol !== 'file:'
    ? new BroadcastChannel(storageKey) : null;
  let db;

  function openDatabase() {
    return new Promise((resolve, reject) => {
      const request = indexedDB.open(storageKey, 1);
      request.onupgradeneeded = () => request.result.createObjectStore('workspace');
      request.onerror = () => reject(request.error);
      request.onsuccess = () => {
        request.result.onversionchange = () => request.result.close();
        resolve(request.result);
      };
    });
  }

  function transaction(change, broadcastChange, files = new Map()) {
    return new Promise((resolve, reject) => {
      const job = db.transaction('workspace', 'readwrite');
      const store = job.objectStore('workspace');
      const request = store.get('data');
      let updated;
      let error;
      const abort = exception => {
        error = exception;
        job.abort();
      };
      request.onsuccess = () => {
        try {
          const existing = request.result;
          updated = existing || exampleWorkspace();
          if (change) {
            const before = Research.imageIds(updated);
            updated = change(updated) || updated;
            const after = Research.imageIds(updated);
            for (const id of before) if (!after.has(id)) store.delete(imageKey(id));
            for (const [id, blob] of files) if (after.has(id)) store.put(blob, imageKey(id));
            for (const id of after) {
              if (before.has(id) || files.has(id)) continue;
              const lookup = store.getKey(imageKey(id));
              lookup.onsuccess = () => {
                if (lookup.result === undefined) abort(new Error('有图片已被移除。请重新打开记录后再试。'));
              };
            }
          }
          if (!existing || change) store.put(updated, 'data');
        } catch (exception) {
          abort(exception);
        }
      };
      job.oncomplete = () => {
        if (broadcastChange) broadcast?.postMessage('updated');
        resolve(updated);
      };
      job.onabort = () => reject(job.error?.name === 'QuotaExceededError'
        ? new Error('浏览器存储空间已满，无法保存。') : error || job.error || new Error('无法写入工作区。'));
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

  async function change(update, files) {
    if (db) return transaction(update, true, files);
    if (files?.size) throw new Error('此浏览器的图片存储不可用。请允许网站存储数据后刷新。');
    return readLocal(update);
  }

  async function readImages(ids) {
    if (!db) return { data: ids ? null : readLocal(), files: new Map() };
    return new Promise((resolve, reject) => {
      const job = db.transaction('workspace');
      const store = job.objectStore('workspace');
      const files = new Map();
      let data;
      function collect(keys) {
        for (const id of keys) {
          const request = store.get(imageKey(id));
          request.onsuccess = () => { if (request.result) files.set(id, request.result); };
        }
      }
      if (ids) collect(new Set(ids));
      else {
        const request = store.get('data');
        request.onsuccess = () => {
          data = request.result || exampleWorkspace();
          collect(Research.imageIds(data));
        };
      }
      job.oncomplete = () => resolve({ data, files });
      job.onabort = () => reject(job.error || new Error('无法读取图片。'));
    });
  }

  function watch(callback) {
    if (broadcast) broadcast.onmessage = async () => {
      if (db) await transaction(null, false).then(callback).catch(() => {});
    };
    window.addEventListener('storage', event => {
      if (!db && event.key === storageKey && event.newValue) callback(JSON.parse(event.newValue));
    });
  }

  globalThis.WorkspaceStore = { open, change, readImages, watch };
})();
