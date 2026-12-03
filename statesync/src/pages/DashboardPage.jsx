import React, { useMemo, useState } from 'react';
import {
  AlertTriangle,
  ArrowUpRight,
  Clock,
  Cloud,
  FolderKanban,
  GitCompareArrows,
  Laptop,
  Layers,
  Plus,
  Search,
  Sparkles,
  Trash2,
} from 'lucide-react';
import { useStateSync } from '../context/StateSyncContext';
import { StatusBadge } from '../components/StatusBadge';
import { NewProjectModal } from '../components/NewProjectModal';
import { formatRelativeTime } from '../utils/formatters';

export function DashboardPage() {
  const {
    projects,
    syncQueue,
    devices,
    unresolvedConflicts,
    connectivity,
    syncTargetLabel,
    navigate,
    createProject,
    deleteProject,
    simulateConflict,
    triggerSync,
    recoveryBanner,
    dismissRecoveryBanner,
  } = useStateSync();

  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [modalOpen, setModalOpen] = useState(false);

  const filteredProjects = useMemo(() => {
    return projects.filter((p) => {
      const matchesSearch =
        p.title.toLowerCase().includes(search.toLowerCase()) ||
        p.description.toLowerCase().includes(search.toLowerCase()) ||
        (p.category || '').toLowerCase().includes(search.toLowerCase());

      const matchesStatus = statusFilter === 'all' || p.syncStatus === statusFilter;
      return matchesSearch && matchesStatus;
    });
  }, [projects, search, statusFilter]);

  const syncedCount = projects.filter((p) => p.syncStatus === 'synced').length;

  return (
    <div className="animate-fade-slide-up space-y-6">
      {/* Reload Recovery Banner */}
      {recoveryBanner && (
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-sky-500/35 bg-gradient-to-r from-sky-500/15 via-blue-600/10 to-transparent p-4">
          <div className="flex items-center gap-3">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-sky-500/20 text-sky-300">
              <Sparkles className="h-4 w-4" />
            </div>
            <div>
              <div className="text-sm font-semibold text-white">
                Session Resumed Automatically ({recoveryBanner.elapsedMs}ms)
              </div>
              <div className="text-xs text-slate-300">
                Reconstructed your working state from IndexedDB
                {recoveryBanner.projectTitle ? ` — active project: "${recoveryBanner.projectTitle}"` : ''}.
              </div>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => navigate('recovery')}
              className="rounded-lg border border-sky-400/30 bg-sky-500/15 px-3 py-1.5 text-xs font-medium text-sky-200 hover:bg-sky-500/25"
            >
              View Recovery Summary
            </button>
            <button
              type="button"
              onClick={dismissRecoveryBanner}
              className="rounded-lg px-2.5 py-1.5 text-xs text-slate-400 hover:text-white"
            >
              Dismiss
            </button>
          </div>
        </div>
      )}

      {/* Top Metric Cards */}
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <div className="rounded-2xl border border-slate-800/80 bg-[#0B1324] p-5">
          <div className="flex items-center justify-between text-xs font-medium text-slate-400">
            <span>Resumable Projects</span>
            <FolderKanban className="h-4 w-4 text-sky-400" />
          </div>
          <div className="mt-2 text-2xl font-bold text-white">{projects.length}</div>
          <div className="mt-1 text-xs text-emerald-400">
            {syncedCount} fully synced · {projects.length - syncedCount} active/attention
          </div>
        </div>

        <div className="rounded-2xl border border-slate-800/80 bg-[#0B1324] p-5">
          <div className="flex items-center justify-between text-xs font-medium text-slate-400">
            <span>Pending Sync Queue</span>
            <Clock className="h-4 w-4 text-amber-400" />
          </div>
          <div className="mt-2 font-mono text-2xl font-bold text-white">{syncQueue.length}</div>
          <div className="mt-1 text-xs text-slate-400">
            {connectivity.isOnline
              ? `Ready to push to ${syncTargetLabel}`
              : 'Offline — queued safely in IndexedDB'}
          </div>
        </div>

        <div className="rounded-2xl border border-slate-800/80 bg-[#0B1324] p-5">
          <div className="flex items-center justify-between text-xs font-medium text-slate-400">
            <span>Connected Devices</span>
            <Laptop className="h-4 w-4 text-blue-400" />
          </div>
          <div className="mt-2 text-2xl font-bold text-white">{devices.length}</div>
          <button
            type="button"
            onClick={() => navigate('devices')}
            className="mt-1 inline-flex items-center gap-1 text-xs text-sky-400 hover:text-sky-300"
          >
            Manage device hand-offs <ArrowUpRight className="h-3 w-3" />
          </button>
        </div>

        <div className="rounded-2xl border border-slate-800/80 bg-[#0B1324] p-5">
          <div className="flex items-center justify-between text-xs font-medium text-slate-400">
            <span>Version Conflicts</span>
            <AlertTriangle
              className={`h-4 w-4 ${unresolvedConflicts.length > 0 ? 'text-rose-400' : 'text-emerald-400'}`}
            />
          </div>
          <div className="mt-2 text-2xl font-bold text-white">{unresolvedConflicts.length}</div>
          <button
            type="button"
            onClick={() => navigate('conflicts')}
            className={`mt-1 inline-flex items-center gap-1 text-xs ${
              unresolvedConflicts.length > 0
                ? 'text-rose-400 hover:text-rose-300'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            {unresolvedConflicts.length > 0 ? 'Resolve diverging versions' : 'No active conflicts'}
            <ArrowUpRight className="h-3 w-3" />
          </button>
        </div>
      </div>

      {/* Sync Queue Live Panel (shown when items are queued) */}
      {syncQueue.length > 0 && (
        <div className="rounded-2xl border border-amber-500/30 bg-amber-500/5 p-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2.5">
              <Cloud className="h-4 w-4 text-amber-400" />
              <div>
                <h3 className="text-sm font-semibold text-amber-200">
                  Pending Outbound Sync Queue ({syncQueue.length})
                </h3>
                <p className="text-xs text-amber-200/70">
                  {connectivity.isOnline
                    ? 'Online — click Flush Queue or wait for auto-sync.'
                    : 'Offline mode active — edits are stored locally and will auto-sync on reconnect.'}
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => triggerSync({ silent: false })}
              className="rounded-xl bg-amber-500/20 px-3 py-1.5 text-xs font-semibold text-amber-200 ring-1 ring-amber-500/40 hover:bg-amber-500/30"
            >
              Flush Queue Now
            </button>
          </div>
          <div className="mt-3 grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
            {syncQueue.map((item) => (
              <div
                key={item.id}
                className="flex items-center justify-between rounded-xl border border-amber-500/20 bg-[#060B18]/80 px-3 py-2 text-xs"
              >
                <div className="min-w-0">
                  <div className="truncate font-medium text-slate-200">{item.projectTitle}</div>
                  <div className="font-mono text-[10px] text-slate-400">
                    action: {item.action} · v{item.localVersion}
                  </div>
                </div>
                <span className="ml-2 rounded-md bg-amber-500/15 px-2 py-0.5 font-mono text-[10px] text-amber-300">
                  {item.status}
                </span>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Projects Filter + Create Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-1 flex-wrap items-center gap-2.5">
          <div className="relative min-w-[220px] flex-1 sm:max-w-xs">
            <Search className="absolute left-3 top-2.5 h-4 w-4 text-slate-500" />
            <input
              type="text"
              placeholder="Search workspaces..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full rounded-xl border border-slate-800 bg-[#0B1324] py-2 pl-9 pr-3 text-xs text-white outline-none focus:border-sky-500"
            />
          </div>

          <div className="flex rounded-xl border border-slate-800 bg-[#0B1324] p-1">
            {['all', 'synced', 'pending', 'conflict'].map((status) => (
              <button
                key={status}
                type="button"
                onClick={() => setStatusFilter(status)}
                className={`rounded-lg px-2.5 py-1 text-xs font-medium capitalize transition ${
                  statusFilter === status
                    ? 'bg-sky-500/20 text-sky-300'
                    : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                {status}
              </button>
            ))}
          </div>
        </div>

        <button
          type="button"
          onClick={() => setModalOpen(true)}
          className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-blue-600 to-sky-500 px-4 py-2 text-xs font-semibold text-white shadow-lg shadow-blue-600/20 transition hover:brightness-110"
        >
          <Plus className="h-4 w-4" />
          <span>New Workspace</span>
        </button>
      </div>

      {/* Project Cards Grid */}
      {filteredProjects.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-slate-800 bg-[#0B1324]/50 p-12 text-center">
          <Layers className="mx-auto h-10 w-10 text-slate-600" />
          <h3 className="mt-3 text-sm font-semibold text-slate-200">No workspaces match your filter</h3>
          <p className="mt-1 text-xs text-slate-400">
            Create a new resumable workspace or clear your search filter.
          </p>
        </div>
      ) : (
        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          {filteredProjects.map((project) => {
            const totalSteps = project.workflowSteps?.length || 0;
            const doneSteps = project.workflowSteps?.filter((s) => s.completed).length || 0;
            const pct = totalSteps > 0 ? Math.round((doneSteps / totalSteps) * 100) : 0;

            return (
              <div
                key={project.id}
                className="group flex flex-col justify-between rounded-2xl border border-slate-800/80 bg-[#0B1324] p-5 transition hover:border-sky-500/40 hover:bg-[#0F1A30]"
              >
                <div>
                  <div className="flex items-start justify-between gap-3">
                    <span className="rounded-lg bg-slate-800/80 px-2.5 py-1 text-[11px] font-medium text-sky-300">
                      {project.category || 'Web Platform'}
                    </span>
                    <StatusBadge status={project.syncStatus} size="xs" />
                  </div>

                  <h3 className="mt-3 text-base font-bold text-white group-hover:text-sky-300">
                    {project.title}
                  </h3>
                  <p className="mt-1.5 line-clamp-2 text-xs leading-relaxed text-slate-400">
                    {project.description}
                  </p>

                  {/* Workflow progress */}
                  <div className="mt-4">
                    <div className="mb-1.5 flex items-center justify-between text-[11px]">
                      <span className="text-slate-400">
                        Workflow Progress ({doneSteps}/{totalSteps} steps)
                      </span>
                      <span className="font-mono font-semibold text-sky-300">{pct}%</span>
                    </div>
                    <div className="h-1.5 w-full overflow-hidden rounded-full bg-slate-800">
                      <div
                        className="h-full rounded-full bg-gradient-to-r from-blue-500 to-sky-400 transition-all duration-300"
                        style={{ width: `${pct}%` }}
                      />
                    </div>
                  </div>

                  {/* Metadata */}
                  <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-slate-800/80 pt-3 text-[11px] text-slate-400">
                    <span>
                      v{project.version} · {project.selectedComponents?.length || 0} components
                    </span>
                    <span className="truncate">{formatRelativeTime(project.updatedAt)}</span>
                  </div>
                </div>

                {/* Card Actions */}
                <div className="mt-4 flex items-center justify-between gap-2">
                  <button
                    type="button"
                    onClick={() => navigate('editor', project.id)}
                    className="flex-1 rounded-xl bg-sky-500/15 px-3 py-2 text-xs font-semibold text-sky-300 ring-1 ring-sky-500/30 transition hover:bg-sky-500/25"
                  >
                    Open Workspace
                  </button>

                  {project.syncStatus === 'conflict' ? (
                    <button
                      type="button"
                      onClick={() => navigate('conflicts')}
                      className="inline-flex items-center gap-1 rounded-xl bg-rose-500/15 px-3 py-2 text-xs font-semibold text-rose-300 ring-1 ring-rose-500/40 hover:bg-rose-500/25"
                    >
                      <GitCompareArrows className="h-3.5 w-3.5" />
                      Resolve
                    </button>
                  ) : (
                    <button
                      type="button"
                      onClick={() => simulateConflict(project.id)}
                      title="Simulate multi-device conflict on this workspace"
                      className="rounded-xl border border-slate-700/80 p-2 text-slate-400 hover:border-amber-500/40 hover:text-amber-300"
                    >
                      <GitCompareArrows className="h-3.5 w-3.5" />
                    </button>
                  )}

                  <button
                    type="button"
                    onClick={() => deleteProject(project.id)}
                    title="Delete workspace"
                    className="rounded-xl border border-slate-700/80 p-2 text-slate-400 hover:border-rose-500/40 hover:text-rose-300"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}

      <NewProjectModal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        onCreate={createProject}
      />
    </div>
  );
}
