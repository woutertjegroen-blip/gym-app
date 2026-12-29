// Opslag op het toestel (IndexedDB). Lukt dat niet, dan werkt de app in het geheugen en meldt dat.
(function () {
  let db = null; const mem = { workouts: new Map(), kv: new Map() };
  const open = () => new Promise(res => {
    if (self.PREVIEW) return res(null); // De voorvertoning bewaart niets.
    try {
      const r = indexedDB.open('gym', 1);
      r.onupgradeneeded = () => { r.result.createObjectStore('workouts', { keyPath: 'id' }); r.result.createObjectStore('kv'); };
      r.onsuccess = () => res(r.result); r.onerror = r.onblocked = () => res(null);
    } catch { res(null); }
  });
  const tx = (stores, fn) => new Promise((res, rej) => { const t = db.transaction(stores, 'readwrite'); fn(t); t.oncomplete = () => res(); t.onerror = t.onabort = () => rej(t.error || new Error('Opslaan mislukt')); });
  const all = (s, keys) => new Promise((res, rej) => { const r = db.transaction(s).objectStore(s)[keys ? 'getAllKeys' : 'getAll'](); r.onsuccess = () => res(r.result); r.onerror = () => rej(r.error); });
  self.DB = {
    persistent: false,
    async load() {
      db = await open(); this.persistent = !!db;
      if (!db) return { workouts: [], kv: {} };
      const [workouts, k, v] = await Promise.all([all('workouts'), all('kv', true), all('kv')]);
      return { workouts, kv: Object.fromEntries(k.map((x, i) => [x, v[i]])) };
    },
    async putWorkouts(list) { if (!db) return list.forEach(w => mem.workouts.set(w.id, w)); return tx(['workouts'], t => { const s = t.objectStore('workouts'); list.forEach(w => s.put(w)); }); },
    async delWorkout(id) { if (!db) return mem.workouts.delete(id); return tx(['workouts'], t => t.objectStore('workouts').delete(id)); },
    async set(k, v) { if (!db) return mem.kv.set(k, v); return tx(['kv'], t => t.objectStore('kv').put(v, k)); },
    // Vervangt alles in één transactie: een mislukte herstelactie laat de oude gegevens staan.
    async replaceAll(workouts, kv) { if (!db) return; return tx(['workouts', 'kv'], t => { const w = t.objectStore('workouts'), k = t.objectStore('kv'); w.clear(); k.clear(); workouts.forEach(x => w.put(x)); Object.entries(kv).forEach(([a, b]) => k.put(b, a)); }); }
  };
})();
