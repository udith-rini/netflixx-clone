import React, { useEffect, useState } from 'react';
import {
  AlertTriangle,
  Check,
  CheckCircle2,
  GitCompareArrows,
  GitMerge,
  Laptop,
  Sparkles,
} from 'lucide-react';
import { useStateSync } from '../context/StateSyncContext';
import { formatExactTime } from '../utils/formatters';

export function ConflictsPage() {
  const {
    projects,
    conflicts,
    unresolvedConflicts,
    resolveConflict,
    simulateConflict,
  } = useStateSync();

  const [selectedConflictId, setSelectedConflictId] = useState(null);
  const [mergeMode, setMergeMode] = useState(false);
  const [mergeChoices, setMergeChoices] = useState({
    meta: 'local',
    components: 'remote',
    workflow: 'local',
    chart: 'remote',
  });
  const [resolving, setResolving] = useState(false);

  const activeConflict =
    conflicts.find((c) => c.id === selectedConflictId) ||
    unresolvedConflicts[0] ||
    conflicts[0] ||
    null;

  useEffect(() => {
    setMergeMode(false);
  }, [activeConflict?.id]);

  async function handleResolve(strategy) {
    if (!activeConflict) return;
    setResolving(true);
    try {
      let customMerged = null;
      if (strategy === 'merge') {
        const local = activeConflict.localState;
        const remote = activeConflict.remoteState;
        customMerged = {
          ...local,
          title: mergeChoices.meta === 'local' ? local.title : remote.title,
          description: mergeChoices.meta === 'local' ? local.description : remote.description,
          category: mergeChoices.meta === 'local' ? local.category : remote.category,
          selectedComponents:
            mergeChoices.components === 'local'
              ? local.selectedComponents
              : remote.selectedComponents,
          workflowSteps:
            mergeChoices.workflow === 'local' ? local.workflowSteps : remote.workflowSteps,
          chartData: mergeChoices.chart === 'local' ? local.chartData : remote.chartData,
        };
      }
      await resolveConflict(activeConflict.id, strategy, customMerged);
    } finally {
      setResolving(false);
    }
  }

  return (
    <div className="animate-fade-slide-up space-y-6">
      {/* Header Banner */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-slate-800/80 bg-[#0B1324] p-5">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-rose-500/15 text-rose-400">
            <GitCompareArrows className="h-5 w-5" />
          </div>
          <div>
            <h2 className="text-base font-bold text-white">
              Conflict Resolution & Version Comparison
            </h2>
            <p className="text-xs text-slate-400">
              {unresolvedConflicts.length} unresolved conflict(s) · Compare diverging offline & remote device edits.
            </p>
          </div>
        </div>

        {projects[0] && (
          <button
            type="button"
            onClick={() => simulateConflict(projects[0].id)}
            className="inline-flex items-center gap-1.5 rounded-xl border border-amber-500/35 bg-amber-500/10 px-3.5 py-2 text-xs font-semibold text-amber-300 hover:bg-amber-500/20"
          >
            <Sparkles className="h-3.5 w-3.5" />
            <span>Simulate New Conflict</span>
          </button>
        )}
      </div>

      {conflicts.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-slate-800 bg-[#0B1324] p-12 text-center">
          <CheckCircle2 className="mx-auto h-10 w-10 text-emerald-400" />
          <h3 className="mt-3 text-sm font-semibold text-white">All workspaces in sync</h3>
          <p className="mt-1 text-xs text-slate-400">
            No version conflicts detected. Use "Simulate New Conflict" to test side-by-side resolution.
          </p>
        </div>
      ) : (
        <div className="grid gap-6 lg:grid-cols-12">
          {/* Conflict Queue Sidebar */}
          <div className="space-y-2.5 lg:col-span-4">
            {conflicts.map((conf) => {
              const isSelected = activeConflict?.id === conf.id;
              const isResolved = conf.status === 'resolved';
              return (
                <div
                  key={conf.id}
                  onClick={() => setSelectedConflictId(conf.id)}
                  className={`cursor-pointer rounded-2xl border p-4 transition ${
                    isSelected
                      ? 'border-sky-500/50 bg-[#0F1A30]'
                      : 'border-slate-800/80 bg-[#0B1324] hover:border-slate-700'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span
                      className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[10px] font-semibold ${
                        isResolved
                          ? 'bg-emerald-500/15 text-emerald-300'
                          : 'bg-rose-500/15 text-rose-300'
                      }`}
                    >
                      {isResolved ? (
                        <>
                          <Check className="h-3 w-3" /> Resolved ({conf.resolvedStrategy})
                        </>
                      ) : (
                        <>
                          <AlertTriangle className="h-3 w-3" /> Unresolved
                        </>
                      )}
                    </span>
                    <span className="font-mono text-[11px] text-slate-400">
                      v{conf.localVersion} vs v{conf.remoteVersion}
                    </span>
                  </div>

                  <h3 className="mt-2 text-sm font-semibold text-white">
                    {conf.localState?.title || conf.projectId}
                  </h3>
                  <p className="mt-1 text-[11px] text-slate-400">
                    Detected {formatExactTime(conf.detectedAt)}
                  </p>
                </div>
              );
            })}
          </div>

          {/* Side-by-Side Comparison & Resolution Panel */}
          {activeConflict && (
            <div className="space-y-5 lg:col-span-8">
              <div className="grid gap-4 md:grid-cols-2">
                {/* Local Version Card */}
                <div className="rounded-2xl border border-sky-500/35 bg-[#0B1324] p-5">
                  <div className="flex items-center justify-between border-b border-slate-800 pb-3">
                    <div>
                      <span className="rounded-md bg-sky-500/15 px-2 py-0.5 font-mono text-[11px] font-semibold text-sky-300">
                        LOCAL · v{activeConflict.localVersion}
                      </span>
                      <div className="mt-1.5 flex items-center gap-1.5 text-xs text-slate-300">
                        <Laptop className="h-3.5 w-3.5 text-sky-400" />
                        <span>{activeConflict.localState?.lastDeviceName || 'This Device'}</span>
                      </div>
                    </div>
                  </div>

                  <div className="mt-4 space-y-3 text-xs">
                    <div
                      className={`rounded-xl p-2.5 ${
                        activeConflict.localState?.title !== activeConflict.remoteState?.title
                          ? 'bg-sky-500/10 ring-1 ring-sky-500/30'
                          : 'bg-[#060B18]'
                      }`}
                    >
                      <div className="text-[10px] uppercase text-slate-400">Title</div>
                      <div className="mt-0.5 font-semibold text-white">
                        {activeConflict.localState?.title}
                      </div>
                    </div>

                    <div
                      className={`rounded-xl p-2.5 ${
                        activeConflict.localState?.description !== activeConflict.remoteState?.description
                          ? 'bg-sky-500/10 ring-1 ring-sky-500/30'
                          : 'bg-[#060B18]'
                      }`}
                    >
                      <div className="text-[10px] uppercase text-slate-400">Description</div>
                      <p className="mt-0.5 text-slate-300">
                        {activeConflict.localState?.description}
                      </p>
                    </div>

                    <div className="rounded-xl bg-[#060B18] p-2.5">
                      <div className="text-[10px] uppercase text-slate-400">
                        Components ({activeConflict.localState?.selectedComponents?.length || 0})
                      </div>
                      <div className="mt-1.5 flex flex-wrap gap-1">
                        {(activeConflict.localState?.selectedComponents || []).map((c) => (
                          <span
                            key={c.id}
                            className="rounded bg-slate-800 px-2 py-0.5 text-[10px] text-slate-200"
                          >
                            {c.name}
                          </span>
                        ))}
                      </div>
                    </div>

                    <div className="rounded-xl bg-[#060B18] p-2.5">
                      <div className="text-[10px] uppercase text-slate-400">
                        Workflow Steps ({activeConflict.localState?.workflowSteps?.length || 0})
                      </div>
                      <ul className="mt-1.5 space-y-1">
                        {(activeConflict.localState?.workflowSteps || []).map((s) => (
                          <li key={s.id} className="text-[11px] text-slate-300">
                            {s.completed ? '✓' : '○'} {s.title}
                            {s.notes ? <span className="block text-[10px] text-slate-500">{s.notes}</span> : null}
                          </li>
                        ))}
                      </ul>
                    </div>
                  </div>
                </div>

                {/* Remote Version Card */}
                <div className="rounded-2xl border border-amber-500/35 bg-[#0B1324] p-5">
                  <div className="flex items-center justify-between border-b border-slate-800 pb-3">
                    <div>
                      <span className="rounded-md bg-amber-500/15 px-2 py-0.5 font-mono text-[11px] font-semibold text-amber-300">
                        REMOTE · v{activeConflict.remoteVersion}
                      </span>
                      <div className="mt-1.5 flex items-center gap-1.5 text-xs text-slate-300">
                        <Laptop className="h-3.5 w-3.5 text-amber-400" />
                        <span>{activeConflict.remoteState?.lastDeviceName || 'Remote Device'}</span>
                      </div>
                    </div>
                  </div>

                  <div className="mt-4 space-y-3 text-xs">
                    <div
                      className={`rounded-xl p-2.5 ${
                        activeConflict.localState?.title !== activeConflict.remoteState?.title
                          ? 'bg-amber-500/10 ring-1 ring-amber-500/30'
                          : 'bg-[#060B18]'
                      }`}
                    >
                      <div className="text-[10px] uppercase text-slate-400">Title</div>
                      <div className="mt-0.5 font-semibold text-white">
                        {activeConflict.remoteState?.title}
                      </div>
                    </div>

                    <div
                      className={`rounded-xl p-2.5 ${
                        activeConflict.localState?.description !== activeConflict.remoteState?.description
                          ? 'bg-amber-500/10 ring-1 ring-amber-500/30'
                          : 'bg-[#060B18]'
                      }`}
                    >
                      <div className="text-[10px] uppercase text-slate-400">Description</div>
                      <p className="mt-0.5 text-slate-300">
                        {activeConflict.remoteState?.description}
                      </p>
                    </div>

                    <div className="rounded-xl bg-[#060B18] p-2.5">
                      <div className="text-[10px] uppercase text-slate-400">
                        Components ({activeConflict.remoteState?.selectedComponents?.length || 0})
                      </div>
                      <div className="mt-1.5 flex flex-wrap gap-1">
                        {(activeConflict.remoteState?.selectedComponents || []).map((c) => (
                          <span
                            key={c.id}
                            className="rounded bg-slate-800 px-2 py-0.5 text-[10px] text-slate-200"
                          >
                            {c.name}
                          </span>
                        ))}
                      </div>
                    </div>

                    <div className="rounded-xl bg-[#060B18] p-2.5">
                      <div className="text-[10px] uppercase text-slate-400">
                        Workflow Steps ({activeConflict.remoteState?.workflowSteps?.length || 0})
                      </div>
                      <ul className="mt-1.5 space-y-1">
                        {(activeConflict.remoteState?.workflowSteps || []).map((s) => (
                          <li key={s.id} className="text-[11px] text-slate-300">
                            {s.completed ? '✓' : '○'} {s.title}
                            {s.notes ? <span className="block text-[10px] text-slate-500">{s.notes}</span> : null}
                          </li>
                        ))}
                      </ul>
                    </div>
                  </div>
                </div>
              </div>

              {/* Resolution Controls */}
              {activeConflict.status === 'unresolved' ? (
                <div className="rounded-2xl border border-slate-800 bg-[#0B1324] p-5">
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <div>
                      <h3 className="text-sm font-semibold text-white">Choose Resolution Strategy</h3>
                      <p className="text-xs text-slate-400">
                        StateSync automatically creates a pre-resolution snapshot before applying your choice.
                      </p>
                    </div>

                    <div className="flex flex-wrap gap-2">
                      <button
                        type="button"
                        disabled={resolving}
                        onClick={() => handleResolve('local')}
                        className="rounded-xl border border-sky-500/40 bg-sky-500/15 px-3.5 py-2 text-xs font-semibold text-sky-300 hover:bg-sky-500/25"
                      >
                        Keep Local (v{activeConflict.localVersion})
                      </button>

                      <button
                        type="button"
                        disabled={resolving}
                        onClick={() => handleResolve('remote')}
                        className="rounded-xl border border-amber-500/40 bg-amber-500/15 px-3.5 py-2 text-xs font-semibold text-amber-300 hover:bg-amber-500/25"
                      >
                        Accept Remote (v{activeConflict.remoteVersion})
                      </button>

                      <button
                        type="button"
                        onClick={() => setMergeMode(!mergeMode)}
                        className="inline-flex items-center gap-1.5 rounded-xl bg-gradient-to-r from-blue-600 to-sky-500 px-3.5 py-2 text-xs font-semibold text-white hover:brightness-110"
                      >
                        <GitMerge className="h-3.5 w-3.5" />
                        <span>{mergeMode ? 'Hide Field Merge' : 'Custom Field Merge'}</span>
                      </button>
                    </div>
                  </div>

                  {mergeMode && (
                    <div className="mt-4 space-y-3 border-t border-slate-800 pt-4">
                      <div className="grid gap-3 sm:grid-cols-2">
                        {[
                          { key: 'meta', label: 'Title, Category & Description' },
                          { key: 'components', label: 'Selected Components' },
                          { key: 'workflow', label: 'Workflow Steps & Notes' },
                          { key: 'chart', label: 'Telemetry Chart Data' },
                        ].map((section) => (
                          <div
                            key={section.key}
                            className="flex items-center justify-between rounded-xl border border-slate-800 bg-[#060B18] p-3 text-xs"
                          >
                            <span className="font-medium text-slate-200">{section.label}</span>
                            <div className="flex rounded-lg border border-slate-700 p-0.5">
                              {['local', 'remote'].map((side) => (
                                <button
                                  key={side}
                                  type="button"
                                  onClick={() =>
                                    setMergeChoices((prev) => ({ ...prev, [section.key]: side }))
                                  }
                                  className={`rounded-md px-2.5 py-1 text-[11px] font-semibold capitalize ${
                                    mergeChoices[section.key] === side
                                      ? side === 'local'
                                        ? 'bg-sky-500/25 text-sky-300'
                                        : 'bg-amber-500/25 text-amber-300'
                                      : 'text-slate-400'
                                  }`}
                                >
                                  {side}
                                </button>
                              ))}
                            </div>
                          </div>
                        ))}
                      </div>

                      <div className="flex justify-end">
                        <button
                          type="button"
                          disabled={resolving}
                          onClick={() => handleResolve('merge')}
                          className="rounded-xl bg-emerald-500 px-4 py-2 text-xs font-semibold text-slate-950 hover:bg-emerald-400"
                        >
                          Commit Merged State
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              ) : (
                <div className="rounded-2xl border border-emerald-500/30 bg-emerald-500/10 p-4 text-xs text-emerald-200">
                  Conflict resolved using <strong>{activeConflict.resolvedStrategy}</strong> strategy on{' '}
                  {formatExactTime(activeConflict.resolvedAt)}.
                </div>
              )}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
