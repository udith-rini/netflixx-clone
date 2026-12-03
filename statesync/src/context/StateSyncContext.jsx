import React, { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import { STORES, deleteById, getAll, putItem } from '../services/indexedDbService';
import { initializeSeedDataIfNeeded } from '../services/seedService';
import {
  getConnectivityState,
  setSimulatedOffline,
  subscribeConnectivity,
} from '../services/connectivityService';
import {
  ensureCurrentDevice,
  getAllDevices,
  registerSimulatedDevice,
  removeDevice,
  renameDevice,
} from '../services/deviceService';
import {
  createSnapshot,
  getRecoveryLogs,
  getSnapshotsForProject,
  getUiSessionState,
  logRecoveryEvent,
  persistProjectLocally,
  restoreProjectFromSnapshot,
  saveUiSessionState,
  saveUiSessionSyncBeacon,
} from '../services/stateCaptureService';
import {
  enqueueProjectSync,
  flushSyncQueue,
  getAllConflicts,
  getSyncQueue,
  getSyncTargetLabel,
  pullCloudProjects,
  resolveConflict,
  simulateRemoteEditConflict,
} from '../services/syncService';
import {
  getSupabaseSession,
  isSupabaseConfigured,
  signInWithSupabase,
  signOutFromSupabase,
  signUpWithSupabase,
  supabase,
} from '../services/supabaseClient';

const DEMO_USER_STORAGE_KEY = 'statesync_demo_user';

const StateSyncContext = createContext(null);

export function StateSyncProvider({ children }) {
  const [initializing, setInitializing] = useState(true);
  const [user, setUser] = useState(null);
  const [activeRoute, setActiveRoute] = useState('dashboard');
  const [activeProjectId, setActiveProjectId] = useState(null);
  const [editorTab, setEditorTab] = useState('overview');
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);

  const [projects, setProjects] = useState([]);
  const [snapshots, setSnapshots] = useState([]);
  const [syncQueue, setSyncQueue] = useState([]);
  const [devices, setDevices] = useState([]);
  const [conflicts, setConflicts] = useState([]);
  const [recoveryLogs, setRecoveryLogs] = useState([]);

  const [connectivity, setConnectivity] = useState(() => getConnectivityState());
  const [isSyncing, setIsSyncing] = useState(false);
  const [lastSavedAt, setLastSavedAt] = useState(null);
  const [lastSyncResult, setLastSyncResult] = useState(null);
  const [recoveryBanner, setRecoveryBanner] = useState(null);
  const [toast, setToast] = useState(null);

  const autoSnapshotTimers = useRef({});
  const wasOnlineRef = useRef(connectivity.isOnline);
  const userRef = useRef(user);
  userRef.current = user;

  const uiStateRef = useRef({
    activeRoute,
    activeProjectId,
    editorTab,
    sidebarCollapsed,
  });
  uiStateRef.current = {
    activeRoute,
    activeProjectId,
    editorTab,
    sidebarCollapsed,
  };

  const showToast = useCallback((message, tone = 'info') => {
    const id = Date.now();
    setToast({ id, message, tone });
    setTimeout(() => {
      setToast((curr) => (curr?.id === id ? null : curr));
    }, 3800);
  }, []);

  const refreshAllStores = useCallback(async () => {
    const [projs, snaps, queue, devs, confs, logs] = await Promise.all([
      getAll(STORES.PROJECTS),
      getSnapshotsForProject('all'),
      getSyncQueue(),
      getAllDevices(),
      getAllConflicts(),
      getRecoveryLogs(),
    ]);

    setProjects(projs.sort((a, b) => new Date(b.updatedAt) - new Date(a.updatedAt)));
    setSnapshots(snaps);
    setSyncQueue(queue);
    setDevices(devs);
    setConflicts(confs);
    setRecoveryLogs(logs);
  }, []);

  const triggerSync = useCallback(
    async ({ silent = false } = {}) => {
      if (!connectivity.isOnline) {
        if (!silent) {
          showToast('Currently offline. Changes remain queued in IndexedDB.', 'warning');
        }
        return null;
      }

      setIsSyncing(true);
      try {
        const result = await flushSyncQueue({ user: userRef.current });
        await pullCloudProjects({ user: userRef.current });
        await refreshAllStores();
        setLastSyncResult(result);

        if (!silent) {
          if (result.conflictCount > 0) {
            showToast(
              `Sync paused: ${result.conflictCount} conflict(s) detected and queued for review.`,
              'warning'
            );
          } else if (result.syncedCount > 0) {
            showToast(`Synced ${result.syncedCount} update(s) to ${result.target}.`, 'success');
          } else {
            showToast(`Workspace is up to date (${result.target}).`, 'success');
          }
        }
        return result;
      } catch (err) {
        if (!silent) showToast(err.message || 'Cloud sync failed.', 'error');
        return null;
      } finally {
        setIsSyncing(false);
      }
    },
    [connectivity.isOnline, refreshAllStores, showToast]
  );

  // Initial hydration & reload recovery
  useEffect(() => {
    let mounted = true;

    async function bootstrap() {
      const startPerf = performance.now();
      await initializeSeedDataIfNeeded();

      // Restore Auth Session (Supabase or Demo)
      let restoredUser = null;
      if (isSupabaseConfigured()) {
        const session = await getSupabaseSession();
        if (session?.user) {
          restoredUser = {
            id: session.user.id,
            email: session.user.email,
            name: session.user.user_metadata?.full_name || session.user.email.split('@')[0],
            isLocalDemo: false,
          };
        }
      }

      if (!restoredUser) {
        const rawDemo = localStorage.getItem(DEMO_USER_STORAGE_KEY);
        if (rawDemo) {
          try {
            restoredUser = JSON.parse(rawDemo);
          } catch {
            restoredUser = null;
          }
        }
      }

      const savedUi = await getUiSessionState();
      await refreshAllStores();
      const allProjects = await getAll(STORES.PROJECTS);

      if (!mounted) return;

      if (restoredUser) {
        setUser(restoredUser);
      }

      const targetRoute = savedUi?.activeRoute || 'dashboard';
      const targetProjectId =
        savedUi?.activeProjectId && allProjects.some((p) => p.id === savedUi.activeProjectId)
          ? savedUi.activeProjectId
          : allProjects[0]?.id || null;

      setActiveRoute(targetRoute);
      setActiveProjectId(targetProjectId);
      if (savedUi?.editorTab) setEditorTab(savedUi.editorTab);
      if (typeof savedUi?.sidebarCollapsed === 'boolean') {
        setSidebarCollapsed(savedUi.sidebarCollapsed);
      }

      if (savedUi?.capturedAt && restoredUser) {
        const elapsedMs = Math.max(1, Math.round(performance.now() - startPerf));
        const restoredProject = allProjects.find((p) => p.id === targetProjectId);
        await logRecoveryEvent(
          'reload_recovery',
          `Resumed "${targetRoute}" view in ${elapsedMs}ms`,
          `Restored ${restoredProject ? `project "${restoredProject.title}"` : 'workspace'} (tab: ${savedUi.editorTab || 'overview'}) from IndexedDB.`
        );
        await refreshAllStores();
        setRecoveryBanner({
          route: targetRoute,
          projectTitle: restoredProject?.title || null,
          capturedAt: savedUi.capturedAt,
          elapsedMs,
        });

        if (typeof savedUi.scrollY === 'number' && savedUi.scrollY > 0) {
          setTimeout(() => {
            window.scrollTo({ top: savedUi.scrollY, behavior: 'smooth' });
          }, 120);
        }
      }

      setInitializing(false);
    }

    bootstrap();

    return () => {
      mounted = false;
    };
  }, [refreshAllStores]);

  // Listen to Supabase auth state changes if configured
  useEffect(() => {
    if (!supabase) return;
    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, session) => {
      if (session?.user) {
        setUser({
          id: session.user.id,
          email: session.user.email,
          name: session.user.user_metadata?.full_name || session.user.email.split('@')[0],
          isLocalDemo: false,
        });
      }
    });
    return () => subscription.unsubscribe();
  }, []);

  // Connectivity listener + auto-flush queue when back online
  useEffect(() => {
    const unsubscribe = subscribeConnectivity((nextConn) => {
      setConnectivity(nextConn);
      if (!wasOnlineRef.current && nextConn.isOnline && userRef.current) {
        triggerSync({ silent: false });
      }
      wasOnlineRef.current = nextConn.isOnline;
    });
    return unsubscribe;
  }, [triggerSync]);

  // Persist UI state on route/tab/project change & before browser unload
  useEffect(() => {
    if (initializing || !user) return;
    saveUiSessionState({
      activeRoute,
      activeProjectId,
      editorTab,
      sidebarCollapsed,
      scrollY: window.scrollY || 0,
    });
  }, [activeRoute, activeProjectId, editorTab, sidebarCollapsed, initializing, user]);

  useEffect(() => {
    const handleBeforeUnload = () => {
      saveUiSessionSyncBeacon({
        ...uiStateRef.current,
        scrollY: window.scrollY || 0,
      });
    };
    window.addEventListener('beforeunload', handleBeforeUnload);
    document.addEventListener('visibilitychange', handleBeforeUnload);
    return () => {
      window.removeEventListener('beforeunload', handleBeforeUnload);
      document.removeEventListener('visibilitychange', handleBeforeUnload);
    };
  }, []);

  const navigate = useCallback((route, projectId = null) => {
    setActiveRoute(route);
    if (projectId) {
      setActiveProjectId(projectId);
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  // Auth actions
  const signIn = useCallback(
    async (email, password) => {
      const data = await signInWithSupabase(email, password);
      const authUser = {
        id: data.user.id,
        email: data.user.email,
        name: data.user.user_metadata?.full_name || data.user.email.split('@')[0],
        isLocalDemo: false,
      };
      localStorage.removeItem(DEMO_USER_STORAGE_KEY);
      setUser(authUser);
      await ensureCurrentDevice({ lastActiveRoute: 'dashboard' });
      await logRecoveryEvent('auth', 'Signed in via Supabase Auth', `Authenticated ${authUser.email}.`);
      await refreshAllStores();
      showToast(`Welcome back, ${authUser.name}`, 'success');
      return authUser;
    },
    [refreshAllStores, showToast]
  );

  const signUp = useCallback(
    async (email, password, fullName) => {
      const data = await signUpWithSupabase(email, password, fullName);
      if (!data.session) {
        showToast('Account created. Check your email to confirm, or use Local Demo Mode.', 'info');
        return null;
      }
      const authUser = {
        id: data.user.id,
        email: data.user.email,
        name: fullName || data.user.email.split('@')[0],
        isLocalDemo: false,
      };
      localStorage.removeItem(DEMO_USER_STORAGE_KEY);
      setUser(authUser);
      await refreshAllStores();
      return authUser;
    },
    [refreshAllStores, showToast]
  );

  const signInDemo = useCallback(
    async (name = 'Alex Rivera', email = 'alex@statesync.dev') => {
      const demoUser = {
        id: 'demo_user_local',
        email,
        name,
        isLocalDemo: true,
      };
      localStorage.setItem(DEMO_USER_STORAGE_KEY, JSON.stringify(demoUser));
      setUser(demoUser);
      await ensureCurrentDevice({ lastActiveRoute: 'dashboard' });
      await logRecoveryEvent('auth', 'Started Local-First Workspace Session', `Signed in as ${demoUser.name}.`);
      await refreshAllStores();
      showToast(`Signed in to Local-First Mode as ${demoUser.name}`, 'success');
      return demoUser;
    },
    [refreshAllStores, showToast]
  );

  const signOut = useCallback(async () => {
    await signOutFromSupabase();
    localStorage.removeItem(DEMO_USER_STORAGE_KEY);
    setUser(null);
  }, []);

  // Project mutations with instant IndexedDB persistence + pending queue + debounced auto-snapshot
  const updateProjectDraft = useCallback(
    async (updatedProject, summary = 'Auto-captured editor changes') => {
      const nextProj = {
        ...updatedProject,
        syncStatus: updatedProject.syncStatus === 'conflict' ? 'conflict' : 'pending',
      };

      setProjects((prev) =>
        prev
          .map((p) => (p.id === nextProj.id ? nextProj : p))
          .sort((a, b) => new Date(b.updatedAt || 0) - new Date(a.updatedAt || 0))
      );

      const persisted = await persistProjectLocally(nextProj, {
        syncStatus: nextProj.syncStatus,
      });
      await enqueueProjectSync(persisted, 'upsert');
      setLastSavedAt(persisted.updatedAt);

      const queue = await getSyncQueue();
      setSyncQueue(queue);

      // Debounced auto-snapshot & optional auto-sync when online
      if (autoSnapshotTimers.current[persisted.id]) {
        clearTimeout(autoSnapshotTimers.current[persisted.id]);
      }

      autoSnapshotTimers.current[persisted.id] = setTimeout(async () => {
        const latestProj = (await getAll(STORES.PROJECTS)).find((p) => p.id === persisted.id);
        if (!latestProj) return;

        await createSnapshot(latestProj, 'Auto-capture', summary);
        if (getConnectivityState().isOnline && latestProj.syncStatus !== 'conflict') {
          await flushSyncQueue({ user: userRef.current });
        }
        await refreshAllStores();
      }, 1500);

      return persisted;
    },
    [refreshAllStores]
  );

  const createProject = useCallback(
    async ({ title, description, category }) => {
      const device = await ensureCurrentDevice();
      const now = new Date().toISOString();
      const newProject = {
        id: `proj_${crypto.randomUUID().slice(0, 8)}`,
        title: title.trim() || 'Untitled Resumable Workspace',
        description:
          description.trim() || 'Local-first application state tracked automatically by StateSync.',
        category: category || 'Web Platform',
        version: 1,
        baseVersion: 0,
        syncStatus: 'pending',
        lastDeviceId: device.id,
        lastDeviceName: device.name,
        selectedComponents: [
          { id: 'comp_edge_cache', name: 'IndexedDB Edge Cache', category: 'Storage', enabled: true, variant: 'persistent' },
        ],
        workflowSteps: [
          {
            id: `step_${crypto.randomUUID().slice(0, 6)}`,
            title: 'Initialize workspace state schema',
            assignee: 'Owner',
            completed: true,
            notes: 'Created locally in IndexedDB.',
          },
          {
            id: `step_${crypto.randomUUID().slice(0, 6)}`,
            title: 'Configure components & telemetry',
            assignee: 'Owner',
            completed: false,
            notes: '',
          },
        ],
        chartData: {
          activeMetric: 'State Checkpoints',
          series: [
            { label: 'Mon', value: 20, latency: 18 },
            { label: 'Tue', value: 32, latency: 17 },
            { label: 'Wed', value: 45, latency: 16 },
            { label: 'Thu', value: 52, latency: 15 },
            { label: 'Fri', value: 60, latency: 14 },
            { label: 'Sat', value: 55, latency: 14 },
            { label: 'Sun', value: 70, latency: 12 },
          ],
        },
        uiState: { activeTab: 'overview', activeStepId: null },
        updatedAt: now,
        createdAt: now,
      };

      await putItem(STORES.PROJECTS, newProject);
      await createSnapshot(newProject, 'Manual Checkpoint', 'Initial workspace creation');
      await enqueueProjectSync(newProject, 'upsert');
      await logRecoveryEvent('create', `Created workspace "${newProject.title}"`, 'Saved to IndexedDB and queued for cloud sync.');

      if (connectivity.isOnline) {
        await flushSyncQueue({ user: userRef.current });
      }

      await refreshAllStores();
      setActiveProjectId(newProject.id);
      setActiveRoute('editor');
      showToast(`Workspace "${newProject.title}" created`, 'success');
      return newProject;
    },
    [connectivity.isOnline, refreshAllStores, showToast]
  );

  const deleteProject = useCallback(
    async (projectId) => {
      const target = projects.find((p) => p.id === projectId);
      await deleteById(STORES.PROJECTS, projectId);
      if (target) {
        await enqueueProjectSync(target, 'delete');
        await logRecoveryEvent('delete', `Deleted workspace "${target.title}"`, 'Removed local record and queued cloud deletion.');
      }
      if (connectivity.isOnline) {
        await flushSyncQueue({ user: userRef.current });
      }
      await refreshAllStores();
      if (activeProjectId === projectId) {
        const remaining = projects.filter((p) => p.id !== projectId);
        setActiveProjectId(remaining[0]?.id || null);
      }
      showToast('Workspace removed.', 'info');
    },
    [activeProjectId, connectivity.isOnline, projects, refreshAllStores, showToast]
  );

  const createManualCheckpoint = useCallback(
    async (project, note = 'Manual user checkpoint') => {
      const bumped = {
        ...project,
        version: project.version + 1,
        syncStatus: project.syncStatus === 'conflict' ? 'conflict' : 'pending',
      };
      const persisted = await persistProjectLocally(bumped, { syncStatus: bumped.syncStatus });
      await createSnapshot(persisted, 'Manual Checkpoint', note);
      await enqueueProjectSync(persisted, 'upsert');
      await logRecoveryEvent('checkpoint', `Saved checkpoint v${persisted.version} for "${persisted.title}"`, note);
      if (connectivity.isOnline && persisted.syncStatus !== 'conflict') {
        await flushSyncQueue({ user: userRef.current });
      }
      await refreshAllStores();
      setLastSavedAt(new Date().toISOString());
      showToast(`Checkpoint v${persisted.version} captured!`, 'success');
    },
    [connectivity.isOnline, refreshAllStores, showToast]
  );

  const handleRestoreSnapshot = useCallback(
    async (snapshotId) => {
      const restored = await restoreProjectFromSnapshot(snapshotId);
      await enqueueProjectSync(restored, 'upsert');
      if (connectivity.isOnline) {
        await flushSyncQueue({ user: userRef.current });
      }
      await refreshAllStores();
      setActiveProjectId(restored.id);
      showToast(`Restored "${restored.title}" (now v${restored.version})`, 'success');
      return restored;
    },
    [connectivity.isOnline, refreshAllStores, showToast]
  );

  const handleSimulateConflict = useCallback(
    async (projectId) => {
      const conflict = await simulateRemoteEditConflict(projectId);
      await refreshAllStores();
      showToast('Conflict detected! Remote device edit diverged from local state.', 'warning');
      return conflict;
    },
    [refreshAllStores, showToast]
  );

  const handleResolveConflict = useCallback(
    async (conflictId, strategy, customMergedState = null) => {
      const resolved = await resolveConflict(conflictId, strategy, customMergedState, userRef.current);
      await refreshAllStores();
      showToast(`Conflict resolved via "${strategy}" (now v${resolved.version}).`, 'success');
      return resolved;
    },
    [refreshAllStores, showToast]
  );

  const handleRenameDevice = useCallback(
    async (deviceId, name) => {
      await renameDevice(deviceId, name);
      await refreshAllStores();
      showToast('Device name updated.', 'success');
    },
    [refreshAllStores, showToast]
  );

  const handleAddSimulatedDevice = useCallback(
    async (payload) => {
      const dev = await registerSimulatedDevice(payload);
      await logRecoveryEvent('device', `Paired device "${dev.name}"`, `${dev.os} · ${dev.browser}`);
      await refreshAllStores();
      showToast(`Paired "${dev.name}"`, 'success');
      return dev;
    },
    [refreshAllStores, showToast]
  );

  const handleRemoveDevice = useCallback(
    async (deviceId) => {
      await removeDevice(deviceId);
      await refreshAllStores();
      showToast('Device access revoked.', 'info');
    },
    [refreshAllStores, showToast]
  );

  const toggleSimulatedOffline = useCallback(() => {
    const next = !connectivity.simulatedOffline;
    setSimulatedOffline(next);
    showToast(
      next
        ? 'Offline Simulation ON — edits will queue in IndexedDB.'
        : 'Back Online — flushing pending IndexedDB queue...',
      next ? 'warning' : 'success'
    );
  }, [connectivity.simulatedOffline, showToast]);

  const activeProject = useMemo(
    () => projects.find((p) => p.id === activeProjectId) || projects[0] || null,
    [projects, activeProjectId]
  );

  const currentDevice = useMemo(
    () => devices.find((d) => d.isCurrent) || null,
    [devices]
  );

  const unresolvedConflicts = useMemo(
    () => conflicts.filter((c) => c.status === 'unresolved'),
    [conflicts]
  );

  const value = {
    initializing,
    user,
    signIn,
    signUp,
    signInDemo,
    signOut,
    activeRoute,
    navigate,
    activeProjectId,
    setActiveProjectId,
    activeProject,
    editorTab,
    setEditorTab,
    sidebarCollapsed,
    setSidebarCollapsed,
    projects,
    snapshots,
    syncQueue,
    devices,
    currentDevice,
    conflicts,
    unresolvedConflicts,
    recoveryLogs,
    connectivity,
    toggleSimulatedOffline,
    isSyncing,
    lastSavedAt,
    lastSyncResult,
    syncTargetLabel: getSyncTargetLabel(user),
    supabaseConfigured: isSupabaseConfigured(),
    triggerSync,
    createProject,
    updateProjectDraft,
    deleteProject,
    createManualCheckpoint,
    restoreSnapshot: handleRestoreSnapshot,
    simulateConflict: handleSimulateConflict,
    resolveConflict: handleResolveConflict,
    renameDevice: handleRenameDevice,
    addSimulatedDevice: handleAddSimulatedDevice,
    removeDevice: handleRemoveDevice,
    refreshAllStores,
    recoveryBanner,
    dismissRecoveryBanner: () => setRecoveryBanner(null),
    toast,
    showToast,
  };

  return <StateSyncContext.Provider value={value}>{children}</StateSyncContext.Provider>;
}

export function useStateSync() {
  const ctx = useContext(StateSyncContext);
  if (!ctx) throw new Error('useStateSync must be used inside StateSyncProvider');
  return ctx;
}
