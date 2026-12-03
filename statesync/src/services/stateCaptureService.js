import {
  STORES,
  getAll,
  getById,
  getByIndex,
  getSessionValue,
  putItem,
  setSessionValue,
} from './indexedDbService';
import { ensureCurrentDevice, getCurrentDeviceId } from './deviceService';

const UI_BACKUP_LOCALSTORAGE_KEY = 'statesync_ui_session_backup';

export async function logRecoveryEvent(type, title, details) {
  const device = await ensureCurrentDevice();
  const entry = {
    id: `rec_${crypto.randomUUID().slice(0, 10)}`,
    type,
    title,
    details,
    deviceName: device.name,
    timestamp: new Date().toISOString(),
  };
  await putItem(STORES.RECOVERY_LOGS, entry);
  return entry;
}

export async function getRecoveryLogs() {
  const logs = await getAll(STORES.RECOVERY_LOGS);
  return logs.sort((a, b) => new Date(b.timestamp) - new Date(a.timestamp));
}

export async function saveUiSessionState(partialState) {
  const current = (await getUiSessionState()) || {};
  const next = {
    ...current,
    ...partialState,
    deviceId: getCurrentDeviceId(),
    capturedAt: new Date().toISOString(),
  };

  try {
    localStorage.setItem(UI_BACKUP_LOCALSTORAGE_KEY, JSON.stringify(next));
  } catch {
    // Ignore storage quota issues for lightweight backup
  }

  await setSessionValue('ui_recovery_state', next);
  await ensureCurrentDevice({
    lastActiveRoute: next.activeRoute,
    lastActiveProjectId: next.activeProjectId,
  });

  return next;
}

export function saveUiSessionSyncBeacon(partialState) {
  try {
    const prevRaw = localStorage.getItem(UI_BACKUP_LOCALSTORAGE_KEY);
    const prev = prevRaw ? JSON.parse(prevRaw) : {};
    const next = {
      ...prev,
      ...partialState,
      deviceId: getCurrentDeviceId(),
      capturedAt: new Date().toISOString(),
    };
    localStorage.setItem(UI_BACKUP_LOCALSTORAGE_KEY, JSON.stringify(next));
  } catch {
    // No-op
  }
}

export async function getUiSessionState() {
  const idbState = await getSessionValue('ui_recovery_state');
  let lsState = null;
  try {
    const raw = localStorage.getItem(UI_BACKUP_LOCALSTORAGE_KEY);
    lsState = raw ? JSON.parse(raw) : null;
  } catch {
    lsState = null;
  }

  if (idbState && lsState) {
    return new Date(lsState.capturedAt || 0) > new Date(idbState.capturedAt || 0) ? lsState : idbState;
  }
  return idbState || lsState || null;
}

export async function createSnapshot(project, triggerType = 'Auto-capture', summary = '') {
  const device = await ensureCurrentDevice();
  const snapshot = {
    id: `snap_${crypto.randomUUID().slice(0, 10)}`,
    projectId: project.id,
    version: project.version,
    triggerType,
    summary: summary || `${triggerType} on ${project.title}`,
    deviceId: device.id,
    deviceName: device.name,
    statePayload: structuredClone(project),
    createdAt: new Date().toISOString(),
  };
  await putItem(STORES.SNAPSHOTS, snapshot);
  return snapshot;
}

export async function getSnapshotsForProject(projectId) {
  if (!projectId || projectId === 'all') {
    const all = await getAll(STORES.SNAPSHOTS);
    return all.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
  }
  const items = await getByIndex(STORES.SNAPSHOTS, 'projectId', projectId);
  return items.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
}

export async function persistProjectLocally(project, { syncStatus = 'pending' } = {}) {
  const device = await ensureCurrentDevice({ lastActiveProjectId: project.id });
  const updated = {
    ...project,
    syncStatus,
    lastDeviceId: device.id,
    lastDeviceName: device.name,
    updatedAt: new Date().toISOString(),
  };
  await putItem(STORES.PROJECTS, updated);
  return updated;
}

export async function restoreProjectFromSnapshot(snapshotId) {
  const snapshot = await getById(STORES.SNAPSHOTS, snapshotId);
  if (!snapshot) {
    throw new Error('Snapshot not found in IndexedDB.');
  }

  const currentProject = await getById(STORES.PROJECTS, snapshot.projectId);
  if (currentProject) {
    await createSnapshot(
      currentProject,
      'Pre-Restore Backup',
      `Safety backup before restoring v${snapshot.version}`
    );
  }

  const device = await ensureCurrentDevice({ lastActiveProjectId: snapshot.projectId });
  const nextVersion = Math.max(currentProject?.version || 1, snapshot.version) + 1;

  const restoredProject = {
    ...structuredClone(snapshot.statePayload),
    id: snapshot.projectId,
    version: nextVersion,
    baseVersion: currentProject?.baseVersion ?? snapshot.statePayload.baseVersion ?? 1,
    syncStatus: 'pending',
    lastDeviceId: device.id,
    lastDeviceName: device.name,
    updatedAt: new Date().toISOString(),
  };

  await putItem(STORES.PROJECTS, restoredProject);
  await createSnapshot(
    restoredProject,
    'State Restored',
    `Restored from snapshot v${snapshot.version} (${snapshot.triggerType})`
  );
  await logRecoveryEvent(
    'restore',
    `Restored "${restoredProject.title}" to v${snapshot.version}`,
    `Created pre-restore backup and promoted restored state to v${nextVersion}.`
  );

  return restoredProject;
}
