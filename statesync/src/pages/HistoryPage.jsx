import React, { useMemo, useState } from 'react';
import {
  CheckCircle2,
  Clock,
  Eye,
  History,
  Laptop,
  RotateCcw,
} from 'lucide-react';
import { useStateSync } from '../context/StateSyncContext';
import { formatExactTime, formatRelativeTime } from '../utils/formatters';

export function HistoryPage() {
  const { projects, snapshots, restoreSnapshot, navigate } = useStateSync();
  const [projectFilter, setProjectFilter] = useState('all');
  const [selectedSnapshotId, setSelectedSnapshotId] = useState(null);
  const [restoringId, setRestoringId] = useState(null);

  const filteredSnapshots = useMemo(() => {
    if (projectFilter === 'all') return snapshots;
    return snapshots.filter((s) => s.projectId === projectFilter);
  }, [snapshots, projectFilter]);

  const inspectedSnapshot = useMemo(() => {
    return (
      filteredSnapshots.find((s) => s.id === selectedSnapshotId) ||
      filteredSnapshots[0] ||
      null
    );
  }, [filteredSnapshots, selectedSnapshotId]);

  async function handleRestore(snapshotId) {
    setRestoringId(snapshotId);
    try {
      await restoreSnapshot(snapshotId);
    } finally {
      setRestoringId(null);
    }
  }

  return (
    <div className="animate-fade-slide-up space-y-5">
      {/* Filter Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-slate-800/80 bg-[#0B1324] p-4">
        <div className="flex items-center gap-3">
          <History className="h-5 w-5 text-sky-400" />
          <div>
            <h2 className="text-sm font-semibold text-white">Captured State Snapshots</h2>
            <p className="text-xs text-slate-400">
              {filteredSnapshots.length} versioned checkpoint(s) stored in IndexedDB
            </p>
          </div>
        </div>

        <select
          value={projectFilter}
          onChange={(e) => setProjectFilter(e.target.value)}
          className="rounded-xl border border-slate-700 bg-[#060B18] px-3 py-2 text-xs text-white outline-none focus:border-sky-500"
        >
          <option value="all">All Workspaces ({snapshots.length})</option>
          {projects.map((p) => (
            <option key={p.id} value={p.id}>
              {p.title}
            </option>
          ))}
        </select>
      </div>

      <div className="grid gap-6 lg:grid-cols-12">
        {/* Timeline List */}
        <div className="space-y-3 lg:col-span-6">
          {filteredSnapshots.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-slate-800 bg-[#0B1324] p-10 text-center text-xs text-slate-400">
              No snapshots recorded for this filter yet. Edit a workspace or click Save Checkpoint.
            </div>
          ) : (
            filteredSnapshots.map((snap) => {
              const isSelected = inspectedSnapshot?.id === snap.id;
              const projTitle =
                snap.statePayload?.title ||
                projects.find((p) => p.id === snap.projectId)?.title ||
                snap.projectId;

              return (
                <div
                  key={snap.id}
                  onClick={() => setSelectedSnapshotId(snap.id)}
                  className={`cursor-pointer rounded-2xl border p-4 transition ${
                    isSelected
                      ? 'border-sky-500/50 bg-[#0F1A30]'
                      : 'border-slate-800/80 bg-[#0B1324] hover:border-slate-700'
                  }`}
                >
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="rounded-md bg-sky-500/15 px-2 py-0.5 font-mono text-[11px] font-semibold text-sky-300">
                          v{snap.version}
                        </span>
                        <span className="rounded-md bg-slate-800 px-2 py-0.5 text-[11px] font-medium text-slate-300">
                          {snap.triggerType}
                        </span>
                      </div>
                      <h3 className="mt-2 text-sm font-semibold text-white">{projTitle}</h3>
                      <p className="mt-1 text-xs text-slate-400">{snap.summary}</p>
                    </div>

                    <button
                      type="button"
                      disabled={restoringId === snap.id}
                      onClick={(e) => {
                        e.stopPropagation();
                        handleRestore(snap.id);
                      }}
                      className="inline-flex shrink-0 items-center gap-1.5 rounded-xl bg-blue-600/20 px-3 py-1.5 text-xs font-semibold text-sky-300 ring-1 ring-sky-500/30 hover:bg-blue-600/30 disabled:opacity-50"
                    >
                      <RotateCcw className="h-3.5 w-3.5" />
                      <span>{restoringId === snap.id ? 'Restoring...' : 'Restore'}</span>
                    </button>
                  </div>

                  <div className="mt-3 flex flex-wrap items-center justify-between gap-2 border-t border-slate-800/80 pt-2.5 text-[11px] text-slate-400">
                    <span className="inline-flex items-center gap-1.5">
                      <Laptop className="h-3 w-3 text-slate-500" />
                      {snap.deviceName || 'Local Browser'}
                    </span>
                    <span className="inline-flex items-center gap-1">
                      <Clock className="h-3 w-3 text-slate-500" />
                      {formatRelativeTime(snap.createdAt)} · {formatExactTime(snap.createdAt)}
                    </span>
                  </div>
                </div>
              );
            })
          )}
        </div>

        {/* Snapshot Payload Inspector */}
        <div className="lg:col-span-6">
          {inspectedSnapshot ? (
            <div className="sticky top-22 rounded-2xl border border-slate-800/80 bg-[#0B1324] p-5">
              <div className="flex items-center justify-between border-b border-slate-800 pb-3">
                <div className="flex items-center gap-2">
                  <Eye className="h-4 w-4 text-sky-400" />
                  <h3 className="text-sm font-semibold text-white">
                    Snapshot Inspector · v{inspectedSnapshot.version}
                  </h3>
                </div>
                <button
                  type="button"
                  onClick={() => navigate('editor', inspectedSnapshot.projectId)}
                  className="text-xs font-medium text-sky-400 hover:text-sky-300"
                >
                  Open Live Workspace →
                </button>
              </div>

              <div className="mt-4 space-y-4 text-xs">
                <div>
                  <div className="text-slate-400">Title & Description</div>
                  <div className="mt-1 font-semibold text-white">
                    {inspectedSnapshot.statePayload?.title}
                  </div>
                  <p className="mt-1 text-slate-300">
                    {inspectedSnapshot.statePayload?.description}
                  </p>
                </div>

                <div>
                  <div className="mb-1.5 text-slate-400">
                    Selected Components ({inspectedSnapshot.statePayload?.selectedComponents?.length || 0})
                  </div>
                  <div className="flex flex-wrap gap-1.5">
                    {(inspectedSnapshot.statePayload?.selectedComponents || []).map((c) => (
                      <span
                        key={c.id}
                        className="rounded-lg border border-slate-700 bg-[#060B18] px-2.5 py-1 text-[11px] text-sky-200"
                      >
                        {c.name} ({c.variant || 'standard'})
                      </span>
                    ))}
                  </div>
                </div>

                <div>
                  <div className="mb-1.5 text-slate-400">
                    Workflow Steps ({inspectedSnapshot.statePayload?.workflowSteps?.length || 0})
                  </div>
                  <div className="space-y-1.5">
                    {(inspectedSnapshot.statePayload?.workflowSteps || []).map((step) => (
                      <div
                        key={step.id}
                        className="flex items-center justify-between rounded-lg bg-[#060B18] px-3 py-2"
                      >
                        <div className="flex items-center gap-2">
                          <CheckCircle2
                            className={`h-3.5 w-3.5 ${
                              step.completed ? 'text-emerald-400' : 'text-slate-600'
                            }`}
                          />
                          <span className={step.completed ? 'text-slate-300' : 'text-slate-400'}>
                            {step.title}
                          </span>
                        </div>
                        <span className="text-[10px] text-slate-500">{step.assignee}</span>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="pt-2">
                  <button
                    type="button"
                    onClick={() => handleRestore(inspectedSnapshot.id)}
                    className="flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-blue-600 to-sky-500 py-2.5 text-xs font-semibold text-white shadow-lg shadow-blue-600/20 hover:brightness-110"
                  >
                    <RotateCcw className="h-4 w-4" />
                    Restore Workspace to v{inspectedSnapshot.version} (Creates Safety Backup)
                  </button>
                </div>
              </div>
            </div>
          ) : null}
        </div>
      </div>
    </div>
  );
}
