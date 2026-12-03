import React from 'react';
import {
  Cloud,
  CloudOff,
  Menu,
  RefreshCw,
  Wifi,
  WifiOff,
} from 'lucide-react';
import { useStateSync } from '../context/StateSyncContext';
import { formatRelativeTime } from '../utils/formatters';

const ROUTE_TITLES = {
  dashboard: 'Workspace Dashboard',
  editor: 'Workspace Editor',
  history: 'State History & Restore',
  devices: 'Device Management',
  recovery: 'Recovery Summary',
  conflicts: 'Conflict Resolution',
};

export function TopBar({ onOpenMobileSidebar }) {
  const {
    activeRoute,
    activeProject,
    connectivity,
    toggleSimulatedOffline,
    syncQueue,
    isSyncing,
    triggerSync,
    lastSavedAt,
    syncTargetLabel,
  } = useStateSync();

  return (
    <header className="sticky top-0 z-30 flex h-16 items-center justify-between border-b border-slate-800/80 bg-[#060B18]/85 px-4 backdrop-blur-md lg:px-6">
      <div className="flex items-center gap-3">
        <button
          type="button"
          onClick={onOpenMobileSidebar}
          className="rounded-lg p-2 text-slate-300 hover:bg-slate-800 lg:hidden"
        >
          <Menu className="h-5 w-5" />
        </button>

        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-base font-semibold text-white sm:text-lg">
              {ROUTE_TITLES[activeRoute] || 'StateSync'}
            </h1>
            {activeProject && activeRoute === 'editor' && (
              <span className="hidden rounded-full border border-sky-500/30 bg-sky-500/10 px-2.5 py-0.5 text-xs font-medium text-sky-300 sm:inline-flex">
                {activeProject.title} · v{activeProject.version}
              </span>
            )}
          </div>
          <div className="flex items-center gap-2 text-[11px] text-slate-400">
            <span className="inline-block h-1.5 w-1.5 rounded-full bg-emerald-400" />
            <span>
              {lastSavedAt
                ? `Auto-captured locally ${formatRelativeTime(lastSavedAt)}`
                : 'IndexedDB auto-capture active'}
            </span>
            <span className="hidden text-slate-600 sm:inline">•</span>
            <span className="hidden text-slate-400 sm:inline">Target: {syncTargetLabel}</span>
          </div>
        </div>
      </div>

      <div className="flex items-center gap-2.5">
        {/* Offline Simulator Toggle for testing offline queue */}
        <button
          type="button"
          onClick={toggleSimulatedOffline}
          title="Toggle offline mode to test IndexedDB queueing & reconnect sync"
          className={`inline-flex items-center gap-2 rounded-xl border px-3 py-1.5 text-xs font-medium transition ${
            connectivity.isOnline
              ? 'border-emerald-500/30 bg-emerald-500/10 text-emerald-300 hover:bg-emerald-500/20'
              : 'border-rose-500/40 bg-rose-500/15 text-rose-300 hover:bg-rose-500/25'
          }`}
        >
          {connectivity.isOnline ? (
            <>
              <Wifi className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">Online</span>
            </>
          ) : (
            <>
              <WifiOff className="h-3.5 w-3.5" />
              <span>{connectivity.simulatedOffline ? 'Simulated Offline' : 'Offline'}</span>
            </>
          )}
        </button>

        {/* Sync Now / Queue Counter */}
        <button
          type="button"
          onClick={() => triggerSync({ silent: false })}
          disabled={isSyncing}
          className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-blue-600 to-sky-500 px-3.5 py-1.5 text-xs font-semibold text-white shadow-md shadow-blue-600/25 transition hover:brightness-110 disabled:opacity-60"
        >
          {connectivity.isOnline ? (
            <RefreshCw className={`h-3.5 w-3.5 ${isSyncing ? 'animate-spin' : ''}`} />
          ) : (
            <CloudOff className="h-3.5 w-3.5" />
          )}
          <span className="hidden sm:inline">{isSyncing ? 'Syncing...' : 'Sync Now'}</span>
          {syncQueue.length > 0 && (
            <span className="rounded-full bg-black/30 px-1.5 py-0.5 font-mono text-[10px]">
              {syncQueue.length}
            </span>
          )}
        </button>
      </div>
    </header>
  );
}
