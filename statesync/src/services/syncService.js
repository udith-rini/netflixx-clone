import {
  STORES,
  deleteById,
  getAll,
  getById,
  getSessionValue,
  putItem,
  setSessionValue,
} from './indexedDbService';
import { isAppOnline } from './connectivityService';
import { isSupabaseConfigured, supabase } from './supabaseClient';
import { createSnapshot, logRecoveryEvent } from './stateCaptureService';
import { ensureCurrentDevice } from './deviceService';

export async function getSyncQueue() {
  const items = await getAll(STORES.SYNC_QUEUE);
  return items.sort((a, b) => new Date(b.queuedAt) - new Date(a.queuedAt));
}

export async function enqueueProjectSync(project, action = 'upsert') {
  const existingQueue = await getAll(STORES.SYNC_QUEUE);
  const existingForProject = existingQueue.find((q) => q.projectId === project.id);

  const queueItem = {
    id: existingForProject ? existingForProject.id : `queue_${crypto.randomUUID().slice(0, 10)}`,
    projectId: project.id,
    projectTitle: project.title,
    action,
    localVersion: project.version,
    baseVersion: project.baseVersion ?? project.version,
    payload: structuredClone(project),
    status: 'pending',
    attempts: existingForProject ? existingForProject.attempts : 0,
    lastError: null,
    queuedAt: new Date().toISOString(),
  };

  await putItem(STORES.SYNC_QUEUE, queueItem);
  return queueItem;
}

export async function getAllConflicts() {
  const conflicts = await getAll(STORES.CONFLICTS);
  return conflicts.sort((a, b) => new Date(b.detectedAt) - new Date(a.detectedAt));
}

function toSupabaseProjectRow(project, userId) {
  return {
    id: project.id,
    user_id: userId,
    title: project.title,
    description: project.description,
    category: project.category || 'Web Platform',
    version: project.version,
    base_version: project.baseVersion ?? project.version,
    sync_status: 'synced',
    last_device_id: project.lastDeviceId,
    last_device_name: project.lastDeviceName,
    selected_components: project.selectedComponents || [],
    workflow_steps: project.workflowSteps || [],
    chart_data: project.chartData || {},
    ui_state: project.uiState || {},
    updated_at: project.updatedAt || new Date().toISOString(),
    created_at: project.createdAt || new Date().toISOString(),
  };
}

function fromSupabaseProjectRow(row) {
  return {
    id: row.id,
    title: row.title,
    description: row.description,
    category: row.category || 'Web Platform',
    version: row.version,
    baseVersion: row.base_version ?? row.version,
    syncStatus: row.sync_status || 'synced',
    lastDeviceId: row.last_device_id,
    lastDeviceName: row.last_device_name,
    selectedComponents: row.selected_components || [],
    workflowSteps: row.workflow_steps || [],
    chartData: row.chart_data || {},
    uiState: row.ui_state || {},
    updatedAt: row.updated_at,
    createdAt: row.created_at,
  };
}

function statesDifferSignificantly(localProj, remoteProj) {
  if (!localProj || !remoteProj) return false;
  return (
    localProj.title !== remoteProj.title ||
    localProj.description !== remoteProj.description ||
    JSON.stringify(localProj.selectedComponents) !== JSON.stringify(remoteProj.selectedComponents) ||
    JSON.stringify(localProj.workflowSteps) !== JSON.stringify(remoteProj.workflowSteps) ||
    JSON.stringify(localProj.chartData) !== JSON.stringify(remoteProj.chartData)
  );
}

async function createConflictRecord(localProject, remoteProject) {
  const existing = await getAll(STORES.CONFLICTS);
  const openExisting = existing.find(
    (c) => c.projectId === localProject.id && c.status === 'unresolved'
  );

  const conflict = {
    id: openExisting ? openExisting.id : `conf_${crypto.randomUUID().slice(0, 10)}`,
    projectId: localProject.id,
    localVersion: localProject.version,
    remoteVersion: remoteProject.version,
    localState: structuredClone(localProject),
    remoteState: structuredClone(remoteProject),
    status: 'unresolved',
    resolvedStrategy: null,
    detectedAt: new Date().toISOString(),
    resolvedAt: null,
  };

  await putItem(STORES.CONFLICTS, conflict);
  await putItem(STORES.PROJECTS, {
    ...localProject,
    syncStatus: 'conflict',
  });
  await logRecoveryEvent(
    'conflict',
    `Version conflict detected on "${localProject.title}"`,
    `Local v${localProject.version} (base v${localProject.baseVersion}) diverged from remote v${remoteProject.version} (${remoteProject.lastDeviceName || 'Remote Device'}).`
  );

  return conflict;
}

export async function flushSyncQueue({ user } = {}) {
  if (!isAppOnline()) {
    return { syncedCount: 0, conflictCount: 0, skipped: true, reason: 'offline' };
  }

  const queue = await getSyncQueue();
  if (queue.length === 0) {
    return { syncedCount: 0, conflictCount: 0, skipped: false, target: getSyncTargetLabel(user) };
  }

  const useLiveSupabase = Boolean(isSupabaseConfigured() && supabase && user && !user.isLocalDemo);
  const cloudMirror = (await getSessionValue('cloud_mirror')) || {};

  let syncedCount = 0;
  let conflictCount = 0;

  for (const item of queue) {
    try {
      const latestLocal = await getById(STORES.PROJECTS, item.projectId);

      if (item.action === 'delete') {
        if (useLiveSupabase) {
          const { error } = await supabase
            .from('projects')
            .delete()
            .eq('id', item.projectId)
            .eq('user_id', user.id);
          if (error) throw error;
        }
        delete cloudMirror[item.projectId];
        await deleteById(STORES.SYNC_QUEUE, item.id);
        syncedCount += 1;
        continue;
      }

      if (!latestLocal) {
        await deleteById(STORES.SYNC_QUEUE, item.id);
        continue;
      }

      let remoteProject = null;
      if (useLiveSupabase) {
        const { data: remoteRow, error: fetchErr } = await supabase
          .from('projects')
          .select('*')
          .eq('id', item.projectId)
          .maybeSingle();
        if (fetchErr) throw fetchErr;
        if (remoteRow) {
          remoteProject = fromSupabaseProjectRow(remoteRow);
        }
      } else {
        remoteProject = cloudMirror[item.projectId] || null;
      }

      // Optimistic conflict detection
      const baseVer = latestLocal.baseVersion ?? 1;
      if (
        remoteProject &&
        remoteProject.version > baseVer &&
        remoteProject.lastDeviceId !== latestLocal.lastDeviceId &&
        statesDifferSignificantly(latestLocal, remoteProject)
      ) {
        await createConflictRecord(latestLocal, remoteProject);
        await deleteById(STORES.SYNC_QUEUE, item.id);
        conflictCount += 1;
        continue;
      }

      const nextVersion = Math.max(latestLocal.version, (remoteProject?.version || 0) + 1);
      const syncedProject = {
        ...latestLocal,
        version: nextVersion,
        baseVersion: nextVersion,
        syncStatus: 'synced',
        updatedAt: new Date().toISOString(),
      };

      if (useLiveSupabase) {
        const row = toSupabaseProjectRow(syncedProject, user.id);
        const { error: upsertErr } = await supabase.from('projects').upsert(row, { onConflict: 'id' });
        if (upsertErr) throw upsertErr;

        const device = await ensureCurrentDevice();
        await supabase.from('devices').upsert(
          {
            id: device.id,
            user_id: user.id,
            name: device.name,
            os: device.os,
            browser: device.browser,
            device_type: device.deviceType,
            status: 'online',
            last_active_project_id: syncedProject.id,
            last_active_route: device.lastActiveRoute,
            last_seen_at: new Date().toISOString(),
          },
          { onConflict: 'id' }
        );
      }

      cloudMirror[syncedProject.id] = structuredClone(syncedProject);
      await putItem(STORES.PROJECTS, syncedProject);
      await deleteById(STORES.SYNC_QUEUE, item.id);
      syncedCount += 1;
    } catch (err) {
      await putItem(STORES.SYNC_QUEUE, {
        ...item,
        status: 'error',
        attempts: (item.attempts || 0) + 1,
        lastError: err.message || 'Sync failed',
      });
    }
  }

  await setSessionValue('cloud_mirror', cloudMirror);

  if (syncedCount > 0) {
    await logRecoveryEvent(
      'sync',
      `Flushed ${syncedCount} pending update${syncedCount === 1 ? '' : 's'}`,
      `Synchronized queued state changes to ${getSyncTargetLabel(user)}.`
    );
  }

  return {
    syncedCount,
    conflictCount,
    skipped: false,
    target: getSyncTargetLabel(user),
  };
}

export async function pullCloudProjects({ user } = {}) {
  if (!isAppOnline()) {
    return { pulled: 0, conflicts: 0, skipped: true };
  }
  const useLiveSupabase = Boolean(isSupabaseConfigured() && supabase && user && !user.isLocalDemo);
  if (!useLiveSupabase) {
    return { pulled: 0, conflicts: 0, skipped: false };
  }

  const { data: rows, error } = await supabase
    .from('projects')
    .select('*')
    .eq('user_id', user.id)
    .order('updated_at', { ascending: false });

  if (error) throw error;

  let pulled = 0;
  let conflicts = 0;

  for (const row of rows || []) {
    const remoteProj = fromSupabaseProjectRow(row);
    const localProj = await getById(STORES.PROJECTS, remoteProj.id);

    if (!localProj) {
      await putItem(STORES.PROJECTS, remoteProj);
      pulled += 1;
      continue;
    }

    if (
      localProj.syncStatus === 'pending' &&
      remoteProj.version > (localProj.baseVersion ?? 1) &&
      statesDifferSignificantly(localProj, remoteProj)
    ) {
      await createConflictRecord(localProj, remoteProj);
      conflicts += 1;
    } else if (remoteProj.version > localProj.version && localProj.syncStatus === 'synced') {
      await putItem(STORES.PROJECTS, remoteProj);
      pulled += 1;
    }
  }

  return { pulled, conflicts, skipped: false };
}

export async function simulateRemoteEditConflict(projectId) {
  const localProject = await getById(STORES.PROJECTS, projectId);
  if (!localProject) throw new Error('Project not found.');

  const devices = await getAll(STORES.DEVICES);
  const remoteDevice =
    devices.find((d) => !d.isCurrent) || {
      id: 'dev_remote_peer',
      name: 'MacBook Pro 16" · Chrome',
    };

  const remoteVersion = Math.max(localProject.version, localProject.baseVersion || 1) + 1;
  const remoteState = structuredClone(localProject);
  remoteState.version = remoteVersion;
  remoteState.baseVersion = remoteVersion;
  remoteState.lastDeviceId = remoteDevice.id;
  remoteState.lastDeviceName = remoteDevice.name;
  remoteState.updatedAt = new Date().toISOString();
  remoteState.title = localProject.title.includes('(Remote Sync)')
    ? localProject.title
    : `${localProject.title} (Remote Sync)`;
  remoteState.description = `${localProject.description} [Updated remotely from ${remoteDevice.name} with priority telemetry checks.]`;

  if (remoteState.workflowSteps?.length > 0) {
    remoteState.workflowSteps = remoteState.workflowSteps.map((step, idx) =>
      idx === remoteState.workflowSteps.length - 1
        ? {
            ...step,
            completed: !step.completed,
            notes: `Modified remotely by ${remoteDevice.name} at ${new Date().toLocaleTimeString()}`,
          }
        : step
    );
  }

  if (remoteState.chartData?.series?.length > 0) {
    remoteState.chartData.series = remoteState.chartData.series.map((pt, idx) =>
      idx === remoteState.chartData.series.length - 1
        ? { ...pt, value: pt.value + 14, latency: Math.max(5, pt.latency - 3) }
        : pt
    );
  }

  const cloudMirror = (await getSessionValue('cloud_mirror')) || {};
  cloudMirror[projectId] = remoteState;
  await setSessionValue('cloud_mirror', cloudMirror);

  // Ensure local has an unmerged local change if it was synced
  const localDiverged = {
    ...localProject,
    version: localProject.version + 1,
    baseVersion: localProject.baseVersion ?? localProject.version,
    syncStatus: 'conflict',
    updatedAt: new Date().toISOString(),
  };

  return createConflictRecord(localDiverged, remoteState);
}

export async function resolveConflict(conflictId, strategy, customMergedState = null, user = null) {
  const conflict = await getById(STORES.CONFLICTS, conflictId);
  if (!conflict) throw new Error('Conflict record not found.');

  const currentProject = await getById(STORES.PROJECTS, conflict.projectId);
  if (currentProject) {
    await createSnapshot(
      currentProject,
      'Pre-Resolution Backup',
      `Backup before resolving conflict via "${strategy}"`
    );
  }

  let winningState;
  if (strategy === 'local') {
    winningState = structuredClone(conflict.localState);
  } else if (strategy === 'remote') {
    winningState = structuredClone(conflict.remoteState);
  } else if (strategy === 'merge' && customMergedState) {
    winningState = structuredClone(customMergedState);
  } else {
    throw new Error('Invalid conflict resolution strategy.');
  }

  const device = await ensureCurrentDevice({ lastActiveProjectId: conflict.projectId });
  const nextVersion = Math.max(conflict.localVersion, conflict.remoteVersion) + 1;

  const resolvedProject = {
    ...winningState,
    id: conflict.projectId,
    version: nextVersion,
    baseVersion: nextVersion,
    syncStatus: isAppOnline() ? 'synced' : 'pending',
    lastDeviceId: device.id,
    lastDeviceName: device.name,
    updatedAt: new Date().toISOString(),
  };

  await putItem(STORES.PROJECTS, resolvedProject);
  await putItem(STORES.CONFLICTS, {
    ...conflict,
    status: 'resolved',
    resolvedStrategy: strategy,
    resolvedAt: new Date().toISOString(),
  });

  await createSnapshot(
    resolvedProject,
    'Conflict Resolved',
    `Resolved v${conflict.localVersion} vs v${conflict.remoteVersion} using "${strategy}" strategy`
  );

  const cloudMirror = (await getSessionValue('cloud_mirror')) || {};
  if (isAppOnline()) {
    cloudMirror[resolvedProject.id] = structuredClone(resolvedProject);
    await setSessionValue('cloud_mirror', cloudMirror);

    if (isSupabaseConfigured() && supabase && user && !user.isLocalDemo) {
      await supabase
        .from('projects')
        .upsert(toSupabaseProjectRow(resolvedProject, user.id), { onConflict: 'id' });
    }
  } else {
    await enqueueProjectSync(resolvedProject, 'upsert');
  }

  await logRecoveryEvent(
    'conflict_resolved',
    `Conflict resolved for "${resolvedProject.title}"`,
    `Applied "${strategy}" resolution and promoted workspace to v${nextVersion}.`
  );

  return resolvedProject;
}

export function getSyncTargetLabel(user) {
  if (isSupabaseConfigured() && user && !user.isLocalDemo) {
    return 'Supabase Cloud';
  }
  return 'Local Cloud Mirror';
}
