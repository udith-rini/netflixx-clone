const DB_NAME = 'statesync_db';
const DB_VERSION = 1;

export const STORES = {
  PROJECTS: 'projects',
  SNAPSHOTS: 'snapshots',
  SYNC_QUEUE: 'syncQueue',
  DEVICES: 'devices',
  CONFLICTS: 'conflicts',
  RECOVERY_LOGS: 'recoveryLogs',
  APP_SESSION: 'appSession',
};

let dbPromise = null;

export function openDatabase() {
  if (dbPromise) return dbPromise;

  dbPromise = new Promise((resolve, reject) => {
    const request = indexedDB.open(DB_NAME, DB_VERSION);

    request.onupgradeneeded = (event) => {
      const db = event.target.result;

      if (!db.objectStoreNames.contains(STORES.PROJECTS)) {
        const projectStore = db.createObjectStore(STORES.PROJECTS, { keyPath: 'id' });
        projectStore.createIndex('updatedAt', 'updatedAt', { unique: false });
      }

      if (!db.objectStoreNames.contains(STORES.SNAPSHOTS)) {
        const snapshotStore = db.createObjectStore(STORES.SNAPSHOTS, { keyPath: 'id' });
        snapshotStore.createIndex('projectId', 'projectId', { unique: false });
        snapshotStore.createIndex('createdAt', 'createdAt', { unique: false });
      }

      if (!db.objectStoreNames.contains(STORES.SYNC_QUEUE)) {
        const queueStore = db.createObjectStore(STORES.SYNC_QUEUE, { keyPath: 'id' });
        queueStore.createIndex('projectId', 'projectId', { unique: false });
        queueStore.createIndex('status', 'status', { unique: false });
      }

      if (!db.objectStoreNames.contains(STORES.DEVICES)) {
        db.createObjectStore(STORES.DEVICES, { keyPath: 'id' });
      }

      if (!db.objectStoreNames.contains(STORES.CONFLICTS)) {
        const conflictStore = db.createObjectStore(STORES.CONFLICTS, { keyPath: 'id' });
        conflictStore.createIndex('projectId', 'projectId', { unique: false });
        conflictStore.createIndex('status', 'status', { unique: false });
      }

      if (!db.objectStoreNames.contains(STORES.RECOVERY_LOGS)) {
        const logStore = db.createObjectStore(STORES.RECOVERY_LOGS, { keyPath: 'id' });
        logStore.createIndex('timestamp', 'timestamp', { unique: false });
      }

      if (!db.objectStoreNames.contains(STORES.APP_SESSION)) {
        db.createObjectStore(STORES.APP_SESSION, { keyPath: 'key' });
      }
    };

    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error);
  });

  return dbPromise;
}

function runTx(storeName, mode, operation) {
  return openDatabase().then(
    (db) =>
      new Promise((resolve, reject) => {
        const tx = db.transaction(storeName, mode);
        const store = tx.objectStore(storeName);
        const request = operation(store);

        if (request) {
          request.onsuccess = () => resolve(request.result);
          request.onerror = () => reject(request.error);
        } else {
          tx.oncomplete = () => resolve();
          tx.onerror = () => reject(tx.error);
        }
      })
  );
}

export function getAll(storeName) {
  return runTx(storeName, 'readonly', (store) => store.getAll());
}

export function getById(storeName, id) {
  return runTx(storeName, 'readonly', (store) => store.get(id));
}

export function putItem(storeName, item) {
  return runTx(storeName, 'readwrite', (store) => store.put(item)).then(() => item);
}

export async function putMany(storeName, items) {
  const db = await openDatabase();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(storeName, 'readwrite');
    const store = tx.objectStore(storeName);
    items.forEach((item) => store.put(item));
    tx.oncomplete = () => resolve(items);
    tx.onerror = () => reject(tx.error);
  });
}

export function deleteById(storeName, id) {
  return runTx(storeName, 'readwrite', (store) => store.delete(id));
}

export function clearStore(storeName) {
  return runTx(storeName, 'readwrite', (store) => store.clear());
}

export function getByIndex(storeName, indexName, value) {
  return runTx(storeName, 'readonly', (store) => store.index(indexName).getAll(value));
}

export async function getSessionValue(key) {
  const record = await getById(STORES.APP_SESSION, key);
  return record ? record.value : null;
}

export async function setSessionValue(key, value) {
  await putItem(STORES.APP_SESSION, {
    key,
    value,
    updatedAt: new Date().toISOString(),
  });
  return value;
}

export async function getStorageMetrics() {
  const [projects, snapshots, queue, devices, conflicts, logs] = await Promise.all([
    getAll(STORES.PROJECTS),
    getAll(STORES.SNAPSHOTS),
    getAll(STORES.SYNC_QUEUE),
    getAll(STORES.DEVICES),
    getAll(STORES.CONFLICTS),
    getAll(STORES.RECOVERY_LOGS),
  ]);

  let quotaEstimate = null;
  if (navigator.storage && navigator.storage.estimate) {
    try {
      quotaEstimate = await navigator.storage.estimate();
    } catch {
      quotaEstimate = null;
    }
  }

  return {
    counts: {
      projects: projects.length,
      snapshots: snapshots.length,
      syncQueue: queue.length,
      devices: devices.length,
      conflicts: conflicts.length,
      recoveryLogs: logs.length,
    },
    usageBytes: quotaEstimate?.usage ?? null,
    quotaBytes: quotaEstimate?.quota ?? null,
  };
}

export async function exportDatabaseBackup() {
  const [projects, snapshots, syncQueue, devices, conflicts, recoveryLogs] = await Promise.all([
    getAll(STORES.PROJECTS),
    getAll(STORES.SNAPSHOTS),
    getAll(STORES.SYNC_QUEUE),
    getAll(STORES.DEVICES),
    getAll(STORES.CONFLICTS),
    getAll(STORES.RECOVERY_LOGS),
  ]);

  return {
    app: 'StateSync',
    schemaVersion: DB_VERSION,
    exportedAt: new Date().toISOString(),
    data: {
      projects,
      snapshots,
      syncQueue,
      devices,
      conflicts,
      recoveryLogs,
    },
  };
}

export async function importDatabaseBackup(backup) {
  if (!backup?.data) {
    throw new Error('Invalid StateSync backup format.');
  }
  const { projects = [], snapshots = [], syncQueue = [], devices = [], conflicts = [], recoveryLogs = [] } =
    backup.data;

  await Promise.all([
    clearStore(STORES.PROJECTS),
    clearStore(STORES.SNAPSHOTS),
    clearStore(STORES.SYNC_QUEUE),
    clearStore(STORES.DEVICES),
    clearStore(STORES.CONFLICTS),
    clearStore(STORES.RECOVERY_LOGS),
  ]);

  await Promise.all([
    putMany(STORES.PROJECTS, projects),
    putMany(STORES.SNAPSHOTS, snapshots),
    putMany(STORES.SYNC_QUEUE, syncQueue),
    putMany(STORES.DEVICES, devices),
    putMany(STORES.CONFLICTS, conflicts),
    putMany(STORES.RECOVERY_LOGS, recoveryLogs),
  ]);
}
