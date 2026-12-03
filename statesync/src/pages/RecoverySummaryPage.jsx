import React, { useEffect, useRef, useState } from 'react';
import {
  Activity,
  CheckCircle2,
  Database,
  Download,
  HardDrive,
  RefreshCw,
  RotateCw,
  ShieldCheck,
  Upload,
} from 'lucide-react';
import { useStateSync } from '../context/StateSyncContext';
import {
  exportDatabaseBackup,
  getStorageMetrics,
  importDatabaseBackup,
} from '../services/indexedDbService';
import { formatBytes, formatExactTime, formatRelativeTime } from '../utils/formatters';

export function RecoverySummaryPage() {
  const {
    activeRoute,
    activeProject,
    editorTab,
    recoveryLogs,
    syncQueue,
    projects,
    snapshots,
    unresolvedConflicts,
    recoveryBanner,
    refreshAllStores,
    showToast,
    navigate,
  } = useStateSync();

  const [metrics, setMetrics] = useState(null);
  const fileInputRef = useRef(null);

  useEffect(() => {
    getStorageMetrics().then(setMetrics);
  }, [projects, snapshots, syncQueue, recoveryLogs]);

  async function handleExportBackup() {
    const backup = await exportDatabaseBackup();
    const blob = new Blob([JSON.stringify(backup, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `statesync-backup-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
    showToast('Exported full IndexedDB state backup.', 'success');
  }

  async function handleImportBackup(e) {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const text = await file.text();
      const parsed = JSON.parse(text);
      await importDatabaseBackup(parsed);
      await refreshAllStores();
      const nextMetrics = await getStorageMetrics();
      setMetrics(nextMetrics);
      showToast('Restored workspace database from JSON backup.', 'success');
    } catch (err) {
      showToast(err.message || 'Failed to import backup file.', 'error');
    } finally {
      e.target.value = '';
    }
  }

  const completedSteps =
    activeProject?.workflowSteps?.filter((s) => s.completed).length || 0;
  const totalSteps = activeProject?.workflowSteps?.length || 0;

  return (
    <div className="animate-fade-slide-up space-y-6">
      {/* Top Continuity Hero Card */}
      <div className="rounded-2xl border border-sky-500/30 bg-gradient-to-r from-[#0F1A30] via-[#0B1324] to-[#081022] p-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-start gap-4">
            <div className="animate-pulse-glow flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-sky-500/20 text-sky-400">
              <ShieldCheck className="h-6 w-6" />
            </div>
            <div>
              <h2 className="text-lg font-bold text-white">
                Session Continuity & Reload Recovery Center
              </h2>
              <p className="mt-1 max-w-2xl text-xs leading-relaxed text-slate-300">
                StateSync continuously persists your active route, workspace draft, selected components,
                workflow step focus, and pending offline mutations in IndexedDB. Closing or refreshing
                this browser tab automatically reconstructs your session.
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => window.location.reload()}
              className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-blue-600 to-sky-500 px-4 py-2 text-xs font-semibold text-white shadow-lg shadow-blue-600/25 hover:brightness-110"
            >
              <RotateCw className="h-3.5 w-3.5" />
              <span>Test Browser Reload Recovery</span>
            </button>
          </div>
        </div>
      </div>

      {/* Restored Context Breakdown */}
      <div className="grid gap-4 md:grid-cols-3">
        <div className="rounded-2xl border border-slate-800/80 bg-[#0B1324] p-5">
          <div className="flex items-center justify-between text-xs text-slate-400">
            <span>Restored UI & Route</span>
            <Activity className="h-4 w-4 text-sky-400" />
          </div>
          <div className="mt-3 space-y-2 text-xs">
            <div className="flex justify-between">
              <span className="text-slate-400">Active Route</span>
              <span className="font-mono text-sky-300">/{activeRoute}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-400">Active Editor Tab</span>
              <span className="font-mono text-slate-200">{editorTab}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-400">Hydration Time</span>
              <span className="font-mono text-emerald-300">
                {recoveryBanner?.elapsedMs ? `${recoveryBanner.elapsedMs} ms` : '< 25 ms'}
              </span>
            </div>
          </div>
        </div>

        <div className="rounded-2xl border border-slate-800/80 bg-[#0B1324] p-5">
          <div className="flex items-center justify-between text-xs text-slate-400">
            <span>Active Workflow State</span>
            <CheckCircle2 className="h-4 w-4 text-emerald-400" />
          </div>
          {activeProject ? (
            <div className="mt-3 space-y-2 text-xs">
              <div className="truncate font-semibold text-white">{activeProject.title}</div>
              <div className="flex justify-between text-slate-400">
                <span>Workflow Progress</span>
                <span className="font-mono text-slate-200">
                  {completedSteps}/{totalSteps} steps
                </span>
              </div>
              <div className="flex justify-between text-slate-400">
                <span>Components Restored</span>
                <span className="font-mono text-slate-200">
                  {activeProject.selectedComponents?.length || 0} active
                </span>
              </div>
              <button
                type="button"
                onClick={() => navigate('editor', activeProject.id)}
                className="mt-1 text-[11px] font-semibold text-sky-400 hover:text-sky-300"
              >
                Jump back into Editor →
              </button>
            </div>
          ) : (
            <div className="mt-3 text-xs text-slate-500">No active workspace selected.</div>
          )}
        </div>

        <div className="rounded-2xl border border-slate-800/80 bg-[#0B1324] p-5">
          <div className="flex items-center justify-between text-xs text-slate-400">
            <span>IndexedDB Storage Footprint</span>
            <HardDrive className="h-4 w-4 text-blue-400" />
          </div>
          <div className="mt-3 space-y-2 text-xs">
            <div className="flex justify-between">
              <span className="text-slate-400">Local Usage</span>
              <span className="font-mono text-white">
                {formatBytes(metrics?.usageBytes)}
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-400">Stored Snapshots</span>
              <span className="font-mono text-slate-200">{snapshots.length}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-400">Queued / Conflicts</span>
              <span className="font-mono text-amber-300">
                {syncQueue.length} queued · {unresolvedConflicts.length} conflicts
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Backup / Portability Controls */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-slate-800/80 bg-[#0B1324] p-4">
        <div className="flex items-center gap-3">
          <Database className="h-5 w-5 text-sky-400" />
          <div>
            <div className="text-sm font-semibold text-white">Portable State Snapshot Archive</div>
            <div className="text-xs text-slate-400">
              Export or restore your entire IndexedDB store (projects, snapshots, queue, devices) as JSON.
            </div>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={handleExportBackup}
            className="inline-flex items-center gap-1.5 rounded-xl border border-slate-700 bg-[#060B18] px-3.5 py-2 text-xs font-medium text-slate-200 hover:border-sky-500/50 hover:text-white"
          >
            <Download className="h-3.5 w-3.5" />
            <span>Export JSON</span>
          </button>

          <input
            ref={fileInputRef}
            type="file"
            accept="application/json"
            onChange={handleImportBackup}
            className="hidden"
          />
          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            className="inline-flex items-center gap-1.5 rounded-xl border border-slate-700 bg-[#060B18] px-3.5 py-2 text-xs font-medium text-slate-200 hover:border-sky-500/50 hover:text-white"
          >
            <Upload className="h-3.5 w-3.5" />
            <span>Import JSON</span>
          </button>
        </div>
      </div>

      {/* Recovery Event Log */}
      <div className="rounded-2xl border border-slate-800/80 bg-[#0B1324] p-5">
        <div className="mb-4 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <RefreshCw className="h-4 w-4 text-sky-400" />
            <h3 className="text-sm font-semibold text-white">
              Recovery & Sync Event Log ({recoveryLogs.length})
            </h3>
          </div>
        </div>

        <div className="space-y-2.5">
          {recoveryLogs.slice(0, 20).map((log) => (
            <div
              key={log.id}
              className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-800/90 bg-[#060B18] px-4 py-3 text-xs"
            >
              <div className="min-w-0">
                <div className="flex items-center gap-2">
                  <span className="rounded bg-sky-500/15 px-2 py-0.5 font-mono text-[10px] uppercase text-sky-300">
                    {log.type}
                  </span>
                  <span className="font-semibold text-white">{log.title}</span>
                </div>
                <p className="mt-1 text-slate-400">{log.details}</p>
              </div>

              <div className="text-right text-[11px] text-slate-400">
                <div>{log.deviceName}</div>
                <div className="font-mono text-slate-500">
                  {formatRelativeTime(log.timestamp)} · {formatExactTime(log.timestamp)}
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
