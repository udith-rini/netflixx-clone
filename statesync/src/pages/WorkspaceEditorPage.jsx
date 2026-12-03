import React, { useState } from 'react';
import {
  ArrowDown,
  ArrowUp,
  BookmarkCheck,
  CheckCircle2,
  Circle,
  Cpu,
  GitCompareArrows,
  Layers,
  ListChecks,
  Plus,
  SlidersHorizontal,
  Trash2,
} from 'lucide-react';
import { useStateSync } from '../context/StateSyncContext';
import { COMPONENT_CATALOG } from '../services/seedService';
import { StatusBadge } from '../components/StatusBadge';
import { TelemetryChart } from '../components/TelemetryChart';
import { formatRelativeTime } from '../utils/formatters';

export function WorkspaceEditorPage() {
  const {
    projects,
    activeProject,
    setActiveProjectId,
    editorTab,
    setEditorTab,
    updateProjectDraft,
    createManualCheckpoint,
    simulateConflict,
    navigate,
  } = useStateSync();

  const [newStepTitle, setNewStepTitle] = useState('');
  const [newStepAssignee, setNewStepAssignee] = useState('Core Team');

  if (!activeProject) {
    return (
      <div className="rounded-2xl border border-slate-800 bg-[#0B1324] p-10 text-center">
        <Layers className="mx-auto h-10 w-10 text-slate-500" />
        <h2 className="mt-3 text-base font-semibold text-white">No workspace selected</h2>
        <p className="mt-1 text-xs text-slate-400">
          Return to the Dashboard to create or select a resumable project.
        </p>
        <button
          type="button"
          onClick={() => navigate('dashboard')}
          className="mt-4 rounded-xl bg-sky-500/20 px-4 py-2 text-xs font-semibold text-sky-300"
        >
          Go to Dashboard
        </button>
      </div>
    );
  }

  const activeStepId = activeProject.uiState?.activeStepId || activeProject.workflowSteps?.[0]?.id;

  function patchProject(patch, summary) {
    updateProjectDraft({ ...activeProject, ...patch }, summary);
  }

  function handleToggleComponent(catalogItem) {
    const existing = activeProject.selectedComponents || [];
    const found = existing.find((c) => c.id === catalogItem.id);
    let nextComponents;
    if (found) {
      nextComponents = existing.filter((c) => c.id !== catalogItem.id);
    } else {
      nextComponents = [
        ...existing,
        {
          id: catalogItem.id,
          name: catalogItem.name,
          category: catalogItem.category,
          enabled: true,
          variant: 'standard',
        },
      ];
    }
    patchProject(
      { selectedComponents: nextComponents },
      `${found ? 'Removed' : 'Selected'} component "${catalogItem.name}"`
    );
  }

  function handleUpdateComponentProp(compId, key, val) {
    const next = (activeProject.selectedComponents || []).map((c) =>
      c.id === compId ? { ...c, [key]: val } : c
    );
    patchProject({ selectedComponents: next }, `Updated component configuration`);
  }

  function handleAddStep(e) {
    e.preventDefault();
    if (!newStepTitle.trim()) return;
    const step = {
      id: `step_${crypto.randomUUID().slice(0, 6)}`,
      title: newStepTitle.trim(),
      assignee: newStepAssignee.trim() || 'Owner',
      completed: false,
      notes: '',
    };
    patchProject(
      {
        workflowSteps: [...(activeProject.workflowSteps || []), step],
        uiState: { ...(activeProject.uiState || {}), activeStepId: step.id },
      },
      `Added workflow step "${step.title}"`
    );
    setNewStepTitle('');
  }

  function handleUpdateStep(stepId, fields) {
    const nextSteps = (activeProject.workflowSteps || []).map((s) =>
      s.id === stepId ? { ...s, ...fields } : s
    );
    patchProject({ workflowSteps: nextSteps }, `Updated workflow step`);
  }

  function handleMoveStep(index, direction) {
    const steps = [...(activeProject.workflowSteps || [])];
    const target = index + direction;
    if (target < 0 || target >= steps.length) return;
    [steps[index], steps[target]] = [steps[target], steps[index]];
    patchProject({ workflowSteps: steps }, `Reordered workflow steps`);
  }

  function handleDeleteStep(stepId) {
    const steps = (activeProject.workflowSteps || []).filter((s) => s.id !== stepId);
    patchProject({ workflowSteps: steps }, `Removed workflow step`);
  }

  function handleChartMetricChange(metric) {
    patchProject(
      { chartData: { ...(activeProject.chartData || {}), activeMetric: metric } },
      `Switched chart metric to ${metric}`
    );
  }

  function handleChartPointAdjust(idx, field, val) {
    const series = [...(activeProject.chartData?.series || [])];
    if (!series[idx]) return;
    series[idx] = { ...series[idx], [field]: val };
    patchProject(
      { chartData: { ...(activeProject.chartData || {}), series } },
      `Adjusted telemetry data point ${series[idx].label}`
    );
  }

  const tabs = [
    { id: 'overview', label: 'Overview & Telemetry', icon: SlidersHorizontal },
    { id: 'components', label: `Components (${activeProject.selectedComponents?.length || 0})`, icon: Cpu },
    { id: 'workflow', label: `Workflow Steps (${activeProject.workflowSteps?.length || 0})`, icon: ListChecks },
  ];

  return (
    <div className="animate-fade-slide-up space-y-5">
      {/* Workspace Selector & Toolbar */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-slate-800/80 bg-[#0B1324] p-4">
        <div className="flex flex-wrap items-center gap-3">
          <select
            value={activeProject.id}
            onChange={(e) => setActiveProjectId(e.target.value)}
            className="rounded-xl border border-slate-700 bg-[#060B18] px-3 py-2 text-xs font-semibold text-white outline-none focus:border-sky-500"
          >
            {projects.map((p) => (
              <option key={p.id} value={p.id}>
                {p.title} (v{p.version})
              </option>
            ))}
          </select>

          <StatusBadge status={activeProject.syncStatus} />
          <span className="text-xs text-slate-400">
            Last edited {formatRelativeTime(activeProject.updatedAt)} on{' '}
            <span className="text-slate-200">{activeProject.lastDeviceName || 'This device'}</span>
          </span>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => simulateConflict(activeProject.id)}
            className="inline-flex items-center gap-1.5 rounded-xl border border-amber-500/30 bg-amber-500/10 px-3 py-2 text-xs font-medium text-amber-300 hover:bg-amber-500/20"
          >
            <GitCompareArrows className="h-3.5 w-3.5" />
            <span>Simulate Conflict</span>
          </button>

          <button
            type="button"
            onClick={() => createManualCheckpoint(activeProject, 'Manual checkpoint from Editor')}
            className="inline-flex items-center gap-1.5 rounded-xl bg-gradient-to-r from-blue-600 to-sky-500 px-3.5 py-2 text-xs font-semibold text-white shadow-md shadow-blue-600/20 hover:brightness-110"
          >
            <BookmarkCheck className="h-3.5 w-3.5" />
            <span>Save Checkpoint</span>
          </button>
        </div>
      </div>

      {/* Conflict Alert if project is conflicted */}
      {activeProject.syncStatus === 'conflict' && (
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-rose-500/40 bg-rose-500/10 px-4 py-3 text-xs text-rose-200">
          <span>
            This workspace has an unresolved version conflict. Review side-by-side differences before
            cloud sync resumes.
          </span>
          <button
            type="button"
            onClick={() => navigate('conflicts')}
            className="rounded-lg bg-rose-500 px-3 py-1.5 font-semibold text-white hover:bg-rose-400"
          >
            Open Conflict Resolver
          </button>
        </div>
      )}

      {/* Editor Sub-navigation Tabs (persisted in UI recovery state) */}
      <div className="flex flex-wrap gap-2 border-b border-slate-800/80 pb-3">
        {tabs.map((tab) => {
          const Icon = tab.icon;
          const active = editorTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => setEditorTab(tab.id)}
              className={`inline-flex items-center gap-2 rounded-xl px-4 py-2 text-xs font-semibold transition ${
                active
                  ? 'bg-sky-500/20 text-sky-300 ring-1 ring-sky-500/40'
                  : 'bg-[#0B1324] text-slate-400 hover:text-slate-200'
              }`}
            >
              <Icon className="h-3.5 w-3.5" />
              <span>{tab.label}</span>
            </button>
          );
        })}
      </div>

      {/* TAB 1: Overview & Telemetry */}
      {editorTab === 'overview' && (
        <div className="grid gap-6 lg:grid-cols-12">
          <div className="space-y-4 rounded-2xl border border-slate-800/80 bg-[#0B1324] p-5 lg:col-span-5">
            <div>
              <label className="mb-1.5 block text-xs font-medium text-slate-300">
                Workspace Title (Auto-Captured)
              </label>
              <input
                type="text"
                value={activeProject.title}
                onChange={(e) => patchProject({ title: e.target.value }, 'Edited workspace title')}
                className="w-full rounded-xl border border-slate-700/80 bg-[#060B18] px-3.5 py-2.5 text-sm font-semibold text-white outline-none focus:border-sky-500"
              />
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-medium text-slate-300">Category</label>
              <select
                value={activeProject.category || 'Web Platform'}
                onChange={(e) =>
                  patchProject({ category: e.target.value }, `Changed category to ${e.target.value}`)
                }
                className="w-full rounded-xl border border-slate-700/80 bg-[#060B18] px-3.5 py-2.5 text-xs text-white outline-none focus:border-sky-500"
              >
                <option value="Web Platform">Web Platform</option>
                <option value="FinTech Flow">FinTech Flow</option>
                <option value="Observability">Observability</option>
                <option value="SaaS Provisioning">SaaS Provisioning</option>
                <option value="AI Workflow">AI Workflow</option>
              </select>
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-medium text-slate-300">
                Description & Working Notes
              </label>
              <textarea
                rows={5}
                value={activeProject.description}
                onChange={(e) =>
                  patchProject({ description: e.target.value }, 'Updated workspace description')
                }
                className="w-full rounded-xl border border-slate-700/80 bg-[#060B18] px-3.5 py-2.5 text-xs leading-relaxed text-slate-100 outline-none focus:border-sky-500"
              />
            </div>

            <div className="rounded-xl border border-slate-800 bg-[#060B18] p-3 text-xs text-slate-400">
              <div className="flex justify-between">
                <span>Local Version</span>
                <span className="font-mono text-sky-300">v{activeProject.version}</span>
              </div>
              <div className="mt-1 flex justify-between">
                <span>Base Cloud Version</span>
                <span className="font-mono text-slate-300">v{activeProject.baseVersion ?? 1}</span>
              </div>
            </div>
          </div>

          <div className="lg:col-span-7">
            <TelemetryChart
              chartData={activeProject.chartData}
              editable
              onChangeMetric={handleChartMetricChange}
              onAdjustPoint={handleChartPointAdjust}
            />
          </div>
        </div>
      )}

      {/* TAB 2: Selected Components */}
      {editorTab === 'components' && (
        <div className="grid gap-6 lg:grid-cols-12">
          <div className="space-y-3 rounded-2xl border border-slate-800/80 bg-[#0B1324] p-5 lg:col-span-6">
            <h3 className="text-sm font-semibold text-white">Component Catalog</h3>
            <p className="text-xs text-slate-400">
              Select architectural modules to include in this workspace state.
            </p>
            <div className="space-y-2.5 pt-2">
              {COMPONENT_CATALOG.map((item) => {
                const isSelected = activeProject.selectedComponents?.some((c) => c.id === item.id);
                return (
                  <div
                    key={item.id}
                    className={`flex items-center justify-between gap-3 rounded-xl border p-3.5 transition ${
                      isSelected
                        ? 'border-sky-500/40 bg-sky-500/10'
                        : 'border-slate-800 bg-[#060B18]/70 hover:border-slate-700'
                    }`}
                  >
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="text-xs font-semibold text-white">{item.name}</span>
                        <span className="rounded bg-slate-800 px-1.5 py-0.5 text-[10px] text-slate-300">
                          {item.category}
                        </span>
                      </div>
                      <p className="mt-1 text-[11px] text-slate-400">{item.description}</p>
                    </div>
                    <button
                      type="button"
                      onClick={() => handleToggleComponent(item)}
                      className={`shrink-0 rounded-lg px-3 py-1.5 text-xs font-semibold transition ${
                        isSelected
                          ? 'bg-rose-500/15 text-rose-300 hover:bg-rose-500/25'
                          : 'bg-sky-500/20 text-sky-300 hover:bg-sky-500/30'
                      }`}
                    >
                      {isSelected ? 'Remove' : 'Select'}
                    </button>
                  </div>
                );
              })}
            </div>
          </div>

          <div className="space-y-3 rounded-2xl border border-slate-800/80 bg-[#0B1324] p-5 lg:col-span-6">
            <h3 className="text-sm font-semibold text-white">
              Active Workspace Components ({activeProject.selectedComponents?.length || 0})
            </h3>
            <p className="text-xs text-slate-400">
              Toggle runtime flags or variants — changes persist immediately in IndexedDB.
            </p>

            {(activeProject.selectedComponents || []).length === 0 ? (
              <div className="rounded-xl border border-dashed border-slate-800 p-8 text-center text-xs text-slate-500">
                No components selected yet. Add modules from the catalog on the left.
              </div>
            ) : (
              <div className="space-y-2.5 pt-2">
                {activeProject.selectedComponents.map((comp) => (
                  <div
                    key={comp.id}
                    className="rounded-xl border border-slate-800 bg-[#060B18] p-3.5"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <div>
                        <div className="text-xs font-semibold text-white">{comp.name}</div>
                        <div className="text-[11px] text-slate-400">{comp.category}</div>
                      </div>
                      <label className="inline-flex cursor-pointer items-center gap-2 text-xs">
                        <input
                          type="checkbox"
                          checked={comp.enabled !== false}
                          onChange={(e) =>
                            handleUpdateComponentProp(comp.id, 'enabled', e.target.checked)
                          }
                          className="h-4 w-4 rounded accent-sky-500"
                        />
                        <span className={comp.enabled !== false ? 'text-emerald-300' : 'text-slate-500'}>
                          {comp.enabled !== false ? 'Enabled' : 'Paused'}
                        </span>
                      </label>
                    </div>

                    <div className="mt-3 flex items-center gap-2">
                      <span className="text-[11px] text-slate-400">Mode / Variant:</span>
                      <select
                        value={comp.variant || 'standard'}
                        onChange={(e) =>
                          handleUpdateComponentProp(comp.id, 'variant', e.target.value)
                        }
                        className="rounded-lg border border-slate-700 bg-slate-900 px-2 py-1 text-[11px] text-sky-300 outline-none"
                      >
                        <option value="standard">standard</option>
                        <option value="strict">strict</option>
                        <option value="persistent">persistent</option>
                        <option value="streaming">streaming</option>
                        <option value="manual-merge">manual-merge</option>
                      </select>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      {/* TAB 3: Workflow Steps */}
      {editorTab === 'workflow' && (
        <div className="space-y-4">
          <form
            onSubmit={handleAddStep}
            className="flex flex-wrap items-center gap-2.5 rounded-2xl border border-slate-800/80 bg-[#0B1324] p-4"
          >
            <input
              type="text"
              placeholder="Add a new resumable workflow step..."
              value={newStepTitle}
              onChange={(e) => setNewStepTitle(e.target.value)}
              className="min-w-[220px] flex-1 rounded-xl border border-slate-700/80 bg-[#060B18] px-3.5 py-2 text-xs text-white outline-none focus:border-sky-500"
            />
            <input
              type="text"
              placeholder="Assignee / Service"
              value={newStepAssignee}
              onChange={(e) => setNewStepAssignee(e.target.value)}
              className="w-40 rounded-xl border border-slate-700/80 bg-[#060B18] px-3 py-2 text-xs text-white outline-none focus:border-sky-500"
            />
            <button
              type="submit"
              className="inline-flex items-center gap-1.5 rounded-xl bg-sky-500 px-4 py-2 text-xs font-semibold text-white hover:bg-sky-400"
            >
              <Plus className="h-3.5 w-3.5" />
              Add Step
            </button>
          </form>

          <div className="space-y-3">
            {(activeProject.workflowSteps || []).map((step, idx) => {
              const isFocused = activeStepId === step.id;
              return (
                <div
                  key={step.id}
                  onClick={() =>
                    patchProject(
                      { uiState: { ...(activeProject.uiState || {}), activeStepId: step.id } },
                      'Focused workflow step'
                    )
                  }
                  className={`rounded-2xl border p-4 transition ${
                    isFocused
                      ? 'border-sky-500/50 bg-[#0F1A30]'
                      : 'border-slate-800/80 bg-[#0B1324] hover:border-slate-700'
                  }`}
                >
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <div className="flex flex-1 items-center gap-3">
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          handleUpdateStep(step.id, { completed: !step.completed });
                        }}
                        className="shrink-0 text-sky-400 hover:scale-105"
                      >
                        {step.completed ? (
                          <CheckCircle2 className="h-5 w-5 text-emerald-400" />
                        ) : (
                          <Circle className="h-5 w-5 text-slate-500" />
                        )}
                      </button>

                      <input
                        type="text"
                        value={step.title}
                        onChange={(e) => handleUpdateStep(step.id, { title: e.target.value })}
                        className={`w-full bg-transparent text-sm font-semibold outline-none ${
                          step.completed ? 'text-slate-400 line-through' : 'text-white'
                        }`}
                      />
                    </div>

                    <div className="flex items-center gap-2">
                      {isFocused && (
                        <span className="rounded-full bg-sky-500/15 px-2.5 py-0.5 text-[10px] font-semibold text-sky-300">
                          Active Focus
                        </span>
                      )}
                      <input
                        type="text"
                        value={step.assignee || ''}
                        onChange={(e) => handleUpdateStep(step.id, { assignee: e.target.value })}
                        className="w-28 rounded-lg border border-slate-700/80 bg-[#060B18] px-2 py-1 text-[11px] text-slate-300 outline-none"
                      />
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          handleMoveStep(idx, -1);
                        }}
                        className="rounded-lg p-1 text-slate-400 hover:bg-slate-800 hover:text-white"
                      >
                        <ArrowUp className="h-3.5 w-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          handleMoveStep(idx, 1);
                        }}
                        className="rounded-lg p-1 text-slate-400 hover:bg-slate-800 hover:text-white"
                      >
                        <ArrowDown className="h-3.5 w-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          handleDeleteStep(step.id);
                        }}
                        className="rounded-lg p-1 text-slate-400 hover:bg-rose-500/15 hover:text-rose-300"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </div>

                  <textarea
                    rows={2}
                    placeholder="Step notes, checkpoints, or error context..."
                    value={step.notes || ''}
                    onChange={(e) => handleUpdateStep(step.id, { notes: e.target.value })}
                    className="mt-3 w-full rounded-xl border border-slate-800 bg-[#060B18] px-3 py-2 text-xs text-slate-300 outline-none focus:border-sky-500"
                  />
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}
