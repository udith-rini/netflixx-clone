import React, { useState } from 'react';
import {
  ArrowRight,
  Check,
  Edit3,
  Laptop,
  Monitor,
  Plus,
  ShieldCheck,
  Smartphone,
  Tablet,
  Trash2,
} from 'lucide-react';
import { useStateSync } from '../context/StateSyncContext';
import { formatRelativeTime } from '../utils/formatters';

function DeviceIcon({ type }) {
  if (type === 'mobile') return <Smartphone className="h-5 w-5 text-sky-400" />;
  if (type === 'tablet') return <Tablet className="h-5 w-5 text-sky-400" />;
  return <Laptop className="h-5 w-5 text-sky-400" />;
}

export function DevicesPage() {
  const {
    devices,
    projects,
    renameDevice,
    addSimulatedDevice,
    removeDevice,
    navigate,
  } = useStateSync();

  const [editingId, setEditingId] = useState(null);
  const [draftName, setDraftName] = useState('');

  const [showAddForm, setShowAddForm] = useState(false);
  const [newName, setNewName] = useState('iPad Pro · Safari');
  const [newOs, setNewOs] = useState('iPadOS');
  const [newBrowser, setNewBrowser] = useState('Apple Safari');
  const [newType, setNewType] = useState('tablet');

  async function handleSaveRename(id) {
    await renameDevice(id, draftName);
    setEditingId(null);
  }

  async function handlePairDevice(e) {
    e.preventDefault();
    if (!newName.trim()) return;
    await addSimulatedDevice({
      name: newName.trim(),
      os: newOs,
      browser: newBrowser,
      deviceType: newType,
      lastActiveProjectId: projects[0]?.id || null,
      lastActiveRoute: 'editor',
    });
    setShowAddForm(false);
    setNewName('');
  }

  return (
    <div className="animate-fade-slide-up space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-slate-800/80 bg-[#0B1324] p-5">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-sky-500/15 text-sky-400">
            <Monitor className="h-5 w-5" />
          </div>
          <div>
            <h2 className="text-base font-bold text-white">Connected & Hand-off Devices</h2>
            <p className="text-xs text-slate-400">
              Each device tracks its last active workspace, route, and browser fingerprint for instant session hand-off.
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={() => setShowAddForm(!showAddForm)}
          className="inline-flex items-center gap-1.5 rounded-xl bg-gradient-to-r from-blue-600 to-sky-500 px-3.5 py-2 text-xs font-semibold text-white shadow-md shadow-blue-600/20 hover:brightness-110"
        >
          <Plus className="h-4 w-4" />
          <span>Pair Device</span>
        </button>
      </div>

      {showAddForm && (
        <form
          onSubmit={handlePairDevice}
          className="grid gap-3 rounded-2xl border border-sky-500/30 bg-[#0B1324] p-5 sm:grid-cols-2 lg:grid-cols-5"
        >
          <input
            type="text"
            required
            placeholder="Device label (e.g., Studio Mac)"
            value={newName}
            onChange={(e) => setNewName(e.target.value)}
            className="rounded-xl border border-slate-700 bg-[#060B18] px-3 py-2 text-xs text-white outline-none focus:border-sky-500 lg:col-span-2"
          />
          <input
            type="text"
            placeholder="OS"
            value={newOs}
            onChange={(e) => setNewOs(e.target.value)}
            className="rounded-xl border border-slate-700 bg-[#060B18] px-3 py-2 text-xs text-white outline-none focus:border-sky-500"
          />
          <select
            value={newType}
            onChange={(e) => setNewType(e.target.value)}
            className="rounded-xl border border-slate-700 bg-[#060B18] px-3 py-2 text-xs text-white outline-none focus:border-sky-500"
          >
            <option value="desktop">Desktop</option>
            <option value="tablet">Tablet</option>
            <option value="mobile">Mobile</option>
          </select>
          <button
            type="submit"
            className="rounded-xl bg-sky-500 px-4 py-2 text-xs font-semibold text-white hover:bg-sky-400"
          >
            Confirm Pairing
          </button>
        </form>
      )}

      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
        {devices.map((device) => {
          const lastProj = projects.find((p) => p.id === device.lastActiveProjectId);
          const isEditing = editingId === device.id;

          return (
            <div
              key={device.id}
              className={`flex flex-col justify-between rounded-2xl border p-5 transition ${
                device.isCurrent
                  ? 'border-sky-500/45 bg-gradient-to-b from-[#0F1A30] to-[#0B1324]'
                  : 'border-slate-800/80 bg-[#0B1324]'
              }`}
            >
              <div>
                <div className="flex items-start justify-between gap-2">
                  <div className="flex items-center gap-3">
                    <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-slate-800/80">
                      <DeviceIcon type={device.deviceType} />
                    </div>
                    <div>
                      {isEditing ? (
                        <div className="flex items-center gap-1.5">
                          <input
                            type="text"
                            value={draftName}
                            onChange={(e) => setDraftName(e.target.value)}
                            className="w-40 rounded-lg border border-sky-500 bg-[#060B18] px-2 py-1 text-xs text-white outline-none"
                          />
                          <button
                            type="button"
                            onClick={() => handleSaveRename(device.id)}
                            className="rounded-lg bg-sky-500/20 p-1 text-sky-300"
                          >
                            <Check className="h-3.5 w-3.5" />
                          </button>
                        </div>
                      ) : (
                        <div className="flex items-center gap-2">
                          <h3 className="text-sm font-bold text-white">{device.name}</h3>
                          <button
                            type="button"
                            onClick={() => {
                              setEditingId(device.id);
                              setDraftName(device.name);
                            }}
                            title="Rename device"
                            className="text-slate-500 hover:text-sky-300"
                          >
                            <Edit3 className="h-3.5 w-3.5" />
                          </button>
                        </div>
                      )}
                      <div className="mt-0.5 text-[11px] text-slate-400">
                        {device.os} · {device.browser}
                      </div>
                    </div>
                  </div>

                  {device.isCurrent ? (
                    <span className="inline-flex items-center gap-1 rounded-full bg-emerald-500/15 px-2.5 py-0.5 text-[10px] font-semibold text-emerald-300 ring-1 ring-emerald-500/30">
                      <ShieldCheck className="h-3 w-3" />
                      Active
                    </span>
                  ) : (
                    <span className="rounded-full bg-slate-800 px-2.5 py-0.5 text-[10px] font-medium text-slate-300">
                      Standby
                    </span>
                  )}
                </div>

                <div className="mt-4 space-y-2 rounded-xl border border-slate-800 bg-[#060B18] p-3 text-xs">
                  <div className="flex justify-between">
                    <span className="text-slate-400">Device ID</span>
                    <span className="font-mono text-slate-200">{device.id}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-400">Viewport</span>
                    <span className="font-mono text-slate-200">{device.viewport || 'Responsive'}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-400">Last Active Route</span>
                    <span className="font-mono text-sky-300">/{device.lastActiveRoute || 'dashboard'}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-400">Last Heartbeat</span>
                    <span className="text-slate-200">{formatRelativeTime(device.lastSeenAt)}</span>
                  </div>
                </div>
              </div>

              <div className="mt-4 flex items-center justify-between gap-2">
                {lastProj ? (
                  <button
                    type="button"
                    onClick={() => navigate('editor', lastProj.id)}
                    className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-xl bg-sky-500/15 px-3 py-2 text-xs font-semibold text-sky-300 ring-1 ring-sky-500/30 hover:bg-sky-500/25"
                  >
                    <span className="truncate">Resume: {lastProj.title}</span>
                    <ArrowRight className="h-3.5 w-3.5 shrink-0" />
                  </button>
                ) : (
                  <span className="text-xs text-slate-500">No pinned workspace</span>
                )}

                {!device.isCurrent && (
                  <button
                    type="button"
                    onClick={() => removeDevice(device.id)}
                    title="Revoke device"
                    className="rounded-xl border border-slate-700/80 p-2 text-slate-400 hover:border-rose-500/40 hover:text-rose-300"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
