/* =========================================================
   FACELESS STUDIO AI — localStorage + IndexedDB Persistence
   Zero-budget, offline-safe, schema-validated storage layer
   ========================================================= */
window.FS_STORAGE = (() => {
  'use strict';

  const STORAGE_KEY = 'faceless_studio_ai_state_v1';
  const IDB_NAME = 'faceless_studio_media_v1';
  const IDB_STORE = 'assets';
  const IDB_VERSION = 1;

  let dbPromise = null;

  function loadState() {
    try {
      const raw = window.localStorage.getItem(STORAGE_KEY);
      if (!raw) {
        const demo = FS_DATA.createDemoProject();
        const initial = {
          schemaVersion: FS_DATA.SCHEMA_VERSION,
          activeProjectId: demo.id,
          projects: [demo],
          lastSavedAt: new Date().toISOString()
        };
        saveState(initial);
        return { state: initial, recovered: false, error: null };
      }
      const parsed = JSON.parse(raw);
      if (!parsed || !Array.isArray(parsed.projects)) {
        throw new Error('Stored data format is invalid.');
      }
      const normalized = parsed.projects
        .map(normalizeProject)
        .filter(Boolean);

      if (normalized.length === 0) {
        const fresh = FS_DATA.createDemoProject();
        const fallback = {
          schemaVersion: FS_DATA.SCHEMA_VERSION,
          activeProjectId: fresh.id,
          projects: [fresh],
          lastSavedAt: new Date().toISOString()
        };
        return { state: fallback, recovered: true, error: null };
      }

      const activeOk = normalized.some((p) => p.id === parsed.activeProjectId);
      return {
        state: {
          schemaVersion: FS_DATA.SCHEMA_VERSION,
          activeProjectId: activeOk ? parsed.activeProjectId : normalized[0].id,
          projects: normalized,
          lastSavedAt: parsed.lastSavedAt || new Date().toISOString()
        },
        recovered: false,
        error: null
      };
    } catch (err) {
      const demo = FS_DATA.createDemoProject();
      return {
        state: {
          schemaVersion: FS_DATA.SCHEMA_VERSION,
          activeProjectId: demo.id,
          projects: [demo],
          lastSavedAt: new Date().toISOString()
        },
        recovered: true,
        error: err && err.message ? err.message : 'Unable to read saved projects.'
      };
    }
  }

  function saveState(state) {
    try {
      const payload = {
        schemaVersion: FS_DATA.SCHEMA_VERSION,
        activeProjectId: state.activeProjectId,
        projects: state.projects,
        lastSavedAt: new Date().toISOString()
      };
      const serialized = JSON.stringify(payload);
      window.localStorage.setItem(STORAGE_KEY, serialized);
      return { ok: true, bytes: new Blob([serialized]).size, savedAt: payload.lastSavedAt };
    } catch (err) {
      const quota = err && (err.name === 'QuotaExceededError' || err.code === 22);
      return {
        ok: false,
        error: quota
          ? 'Browser storage is full. Export a JSON backup and delete old projects.'
          : (err && err.message) || 'Failed to save to localStorage.'
      };
    }
  }

  function normalizeProject(raw) {
    if (!raw || typeof raw !== 'object') return null;
    const base = FS_DATA.createEmptyProject({
      title: typeof raw.title === 'string' && raw.title.trim() ? raw.title.trim() : 'Untitled Project',
      format: raw.format === 'long' ? 'long' : 'shorts',
      duration: Number.isFinite(Number(raw.duration)) ? Number(raw.duration) : 45,
      language: raw.language === 'fil' ? 'fil' : 'en'
    });

    const mergeObj = (b, r) => (r && typeof r === 'object' ? { ...b, ...r } : b);

    const p = {
      ...base,
      ...raw,
      id: typeof raw.id === 'string' && raw.id.trim() ? raw.id : base.id,
      schemaVersion: FS_DATA.SCHEMA_VERSION,
      ideas: mergeObj(base.ideas, raw.ideas),
      script: {
        ...mergeObj(base.script, raw.script),
        sections: mergeObj(base.script.sections, raw.script && raw.script.sections)
      },
      consistency: mergeObj(base.consistency, raw.consistency),
      scenes: Array.isArray(raw.scenes) ? raw.scenes.map((s) => ({
        id: s && s.id ? String(s.id) : FS_DATA.uid('scn'),
        beat: (s && FS_DATA.BEAT_META[s.beat]) ? s.beat : 'development',
        duration: Math.max(1, Number(s && s.duration) || 5),
        narration: String((s && s.narration) || ''),
        visual: String((s && s.visual) || ''),
        camera: String((s && s.camera) || FS_DATA.CAMERA_MOVES[0]),
        transition: String((s && s.transition) || FS_DATA.TRANSITIONS[0]),
        onScreenText: String((s && s.onScreenText) || ''),
        imagePromptOverride: String((s && s.imagePromptOverride) || ''),
        videoPromptOverride: String((s && s.videoPromptOverride) || ''),
        stockKeywords: String((s && s.stockKeywords) || '')
      })) : [],
      visuals: mergeObj(base.visuals, raw.visuals),
      voice: mergeObj(base.voice, raw.voice),
      sound: mergeObj(base.sound, raw.sound),
      editing: mergeObj(base.editing, raw.editing),
      thumbnail: mergeObj(base.thumbnail, raw.thumbnail),
      publisher: {
        ...mergeObj(base.publisher, raw.publisher),
        checklist: Array.isArray(raw.publisher && raw.publisher.checklist)
          ? raw.publisher.checklist.map((c, idx) => ({
            id: c.id || `c${idx}`,
            title: String(c.title || 'Check item'),
            desc: String(c.desc || ''),
            done: Boolean(c.done)
          }))
          : base.publisher.checklist
      }
    };

    if (!Array.isArray(p.ideas.saved)) p.ideas.saved = [];
    if (!Array.isArray(p.ideas.generated)) p.ideas.generated = [];
    if (!Array.isArray(p.script.titleOptions)) p.script.titleOptions = [];
    if (!Array.isArray(p.script.hooks)) p.script.hooks = [];
    if (!Array.isArray(p.visuals.referenceAssets)) p.visuals.referenceAssets = [];
    if (!Array.isArray(p.voice.audioAssets)) p.voice.audioAssets = [];
    if (!Array.isArray(p.sound.assets)) p.sound.assets = [];
    if (!p.sound.sceneAudio || typeof p.sound.sceneAudio !== 'object') p.sound.sceneAudio = {};
    if (!p.voice.chunkStatus || typeof p.voice.chunkStatus !== 'object') p.voice.chunkStatus = {};
    if (!p.editing.manualChecklistDone || typeof p.editing.manualChecklistDone !== 'object') p.editing.manualChecklistDone = {};
    if (!Array.isArray(p.thumbnail.concepts)) p.thumbnail.concepts = [];
    if (!Array.isArray(p.publisher.seoTitles)) p.publisher.seoTitles = [];
    if (!Array.isArray(p.publisher.pinnedComments)) p.publisher.pinnedComments = [];

    return p;
  }

  function getLocalStorageUsage() {
    try {
      const raw = window.localStorage.getItem(STORAGE_KEY) || '';
      const bytes = new Blob([raw]).size;
      return { bytes, kb: (bytes / 1024).toFixed(1), limitMb: 5 };
    } catch {
      return { bytes: 0, kb: '0.0', limitMb: 5 };
    }
  }

  /* ---------- IndexedDB for imported images & audio ---------- */
  function openMediaDb() {
    if (!('indexedDB' in window)) {
      return Promise.reject(new Error('IndexedDB is not supported in this browser.'));
    }
    if (dbPromise) return dbPromise;
    dbPromise = new Promise((resolve, reject) => {
      try {
        const req = window.indexedDB.open(IDB_NAME, IDB_VERSION);
        req.onupgradeneeded = (ev) => {
          const db = ev.target.result;
          if (!db.objectStoreNames.contains(IDB_STORE)) {
            db.createObjectStore(IDB_STORE, { keyPath: 'id' });
          }
        };
        req.onsuccess = () => resolve(req.result);
        req.onerror = () => reject(req.error || new Error('Failed to open local media database.'));
      } catch (err) {
        reject(err);
      }
    });
    return dbPromise;
  }

  async function saveMediaBlob(id, blob, meta = {}) {
    const db = await openMediaDb();
    return new Promise((resolve, reject) => {
      const tx = db.transaction(IDB_STORE, 'readwrite');
      tx.objectStore(IDB_STORE).put({ id, blob, meta, savedAt: Date.now() });
      tx.oncomplete = () => resolve(true);
      tx.onerror = () => reject(tx.error || new Error('Failed to save media file.'));
    });
  }

  async function getMediaBlob(id) {
    const db = await openMediaDb();
    return new Promise((resolve, reject) => {
      const tx = db.transaction(IDB_STORE, 'readonly');
      const req = tx.objectStore(IDB_STORE).get(id);
      req.onsuccess = () => resolve(req.result ? req.result.blob : null);
      req.onerror = () => reject(req.error || new Error('Failed to load media file.'));
    });
  }

  async function deleteMediaBlob(id) {
    const db = await openMediaDb();
    return new Promise((resolve, reject) => {
      const tx = db.transaction(IDB_STORE, 'readwrite');
      tx.objectStore(IDB_STORE).delete(id);
      tx.oncomplete = () => resolve(true);
      tx.onerror = () => reject(tx.error || new Error('Failed to delete media file.'));
    });
  }

  async function countMediaBlobs() {
    try {
      const db = await openMediaDb();
      return await new Promise((resolve) => {
        const tx = db.transaction(IDB_STORE, 'readonly');
        const req = tx.objectStore(IDB_STORE).count();
        req.onsuccess = () => resolve(req.result || 0);
        req.onerror = () => resolve(0);
      });
    } catch {
      return 0;
    }
  }

  /* ---------- Validate imported JSON ---------- */
  function parseImportedJson(text) {
    let data;
    try {
      data = JSON.parse(text);
    } catch {
      throw new Error('Invalid JSON file. Please pick a valid Faceless Studio export.');
    }
    if (!data || typeof data !== 'object') {
      throw new Error('JSON file does not contain a valid project object.');
    }

    // Handle either single project export or full backup bundle
    if (Array.isArray(data.projects)) {
      const items = data.projects.map(normalizeProject).filter(Boolean);
      if (!items.length) throw new Error('Backup contains no valid projects.');
      return { mode: 'bundle', projects: items };
    }

    if (data.project && typeof data.project === 'object') {
      const p = normalizeProject(data.project);
      if (!p) throw new Error('Could not parse project inside export.');
      return { mode: 'single', projects: [p] };
    }

    if (data.title || data.script || data.scenes) {
      const p = normalizeProject(data);
      if (!p) throw new Error('Could not parse project data.');
      return { mode: 'single', projects: [p] };
    }

    throw new Error('Unrecognized JSON format. Expected a Faceless Studio AI project or backup.');
  }

  return {
    STORAGE_KEY,
    loadState,
    saveState,
    normalizeProject,
    getLocalStorageUsage,
    saveMediaBlob,
    getMediaBlob,
    deleteMediaBlob,
    countMediaBlobs,
    parseImportedJson
  };
})();
