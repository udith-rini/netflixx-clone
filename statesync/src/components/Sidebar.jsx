import React from 'react';
import {
  Activity,
  ChevronLeft,
  ChevronRight,
  GitCompareArrows,
  History,
  Laptop,
  Layers,
  LayoutDashboard,
  LogOut,
  RefreshCw,
  ShieldCheck,
} from 'lucide-react';
import { useStateSync } from '../context/StateSyncContext';

const NAV_ITEMS = [
  { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { id: 'editor', label: 'Workspace Editor', icon: Layers },
  { id: 'history', label: 'State History & Restore', icon: History },
  { id: 'devices', label: 'Device Management', icon: Laptop },
  { id: 'recovery', label: 'Recovery Summary', icon: Activity },
  { id: 'conflicts', label: 'Conflict Resolution', icon: GitCompareArrows },
];

export function Sidebar({ mobileOpen, onCloseMobile }) {
  const {
    activeRoute,
    navigate,
    sidebarCollapsed,
    setSidebarCollapsed,
    unresolvedConflicts,
    syncQueue,
    user,
    currentDevice,
    signOut,
  } = useStateSync();

  return (
    <>
      {/* Mobile backdrop */}
      {mobileOpen && (
        <div
          className="fixed inset-0 z-40 bg-black/60 backdrop-blur-sm lg:hidden"
          onClick={onCloseMobile}
        />
      )}

      <aside
        className={`fixed inset-y-0 left-0 z-50 flex flex-col border-r border-slate-800/80 bg-[#080F20] transition-all duration-200 lg:static lg:translate-x-0 ${
          mobileOpen ? 'translate-x-0' : '-translate-x-full'
        } ${sidebarCollapsed ? 'w-20' : 'w-68'}`}
      >
        {/* Brand Header */}
        <div className="flex h-16 items-center justify-between border-b border-slate-800/80 px-4">
          <button
            type="button"
            onClick={() => navigate('dashboard')}
            className="flex items-center gap-3 text-left"
          >
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-sky-400 to-blue-600 shadow-lg shadow-sky-500/20">
              <RefreshCw className="h-5 w-5 text-white" />
            </div>
            {!sidebarCollapsed && (
              <div>
                <div className="text-sm font-bold tracking-tight text-white">StateSync</div>
                <div className="text-[10px] font-medium uppercase tracking-wider text-sky-400">
                  Resume Engine
                </div>
              </div>
            )}
          </button>

          <button
            type="button"
            onClick={() => setSidebarCollapsed(!sidebarCollapsed)}
            title={sidebarCollapsed ? 'Expand sidebar' : 'Collapse sidebar'}
            className="hidden rounded-lg p-1.5 text-slate-400 hover:bg-slate-800/70 hover:text-slate-100 lg:inline-flex"
          >
            {sidebarCollapsed ? (
              <ChevronRight className="h-4 w-4" />
            ) : (
              <ChevronLeft className="h-4 w-4" />
            )}
          </button>
        </div>

        {/* Navigation Links */}
        <nav className="flex-1 space-y-1 overflow-y-auto px-3 py-4">
          {!sidebarCollapsed && (
            <div className="mb-2 px-2 text-[11px] font-semibold uppercase tracking-wider text-slate-500">
              Platform Views
            </div>
          )}

          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const isActive = activeRoute === item.id;
            const showConflictBadge = item.id === 'conflicts' && unresolvedConflicts.length > 0;
            const showQueueBadge = item.id === 'recovery' && syncQueue.length > 0;

            return (
              <button
                key={item.id}
                type="button"
                onClick={() => {
                  navigate(item.id);
                  onCloseMobile?.();
                }}
                title={sidebarCollapsed ? item.label : undefined}
                className={`group flex w-full items-center justify-between rounded-xl px-3 py-2.5 text-sm font-medium transition-all ${
                  isActive
                    ? 'bg-gradient-to-r from-blue-600/25 to-sky-500/10 text-sky-300 ring-1 ring-sky-500/30'
                    : 'text-slate-400 hover:bg-slate-800/50 hover:text-slate-100'
                }`}
              >
                <div className="flex items-center gap-3 overflow-hidden">
                  <Icon
                    className={`h-4 w-4 shrink-0 ${
                      isActive ? 'text-sky-400' : 'text-slate-400 group-hover:text-slate-200'
                    }`}
                  />
                  {!sidebarCollapsed && <span className="truncate">{item.label}</span>}
                </div>

                {!sidebarCollapsed && showConflictBadge && (
                  <span className="ml-2 rounded-full bg-rose-500/20 px-2 py-0.5 font-mono text-[11px] font-semibold text-rose-300 ring-1 ring-rose-500/40">
                    {unresolvedConflicts.length}
                  </span>
                )}
                {!sidebarCollapsed && showQueueBadge && (
                  <span className="ml-2 rounded-full bg-amber-500/20 px-2 py-0.5 font-mono text-[11px] font-semibold text-amber-300 ring-1 ring-amber-500/40">
                    {syncQueue.length}
                  </span>
                )}
              </button>
            );
          })}
        </nav>

        {/* Bottom Device & User Card */}
        <div className="border-t border-slate-800/80 p-3">
          {!sidebarCollapsed && currentDevice && (
            <div className="mb-3 rounded-xl border border-slate-800/90 bg-[#0B1324] p-2.5">
              <div className="flex items-center justify-between text-[11px] text-slate-400">
                <span className="flex items-center gap-1.5 font-medium text-sky-300">
                  <ShieldCheck className="h-3.5 w-3.5" />
                  This Device
                </span>
                <span className="font-mono text-[10px] text-slate-500">{currentDevice.id}</span>
              </div>
              <div className="mt-1 truncate text-xs font-medium text-slate-200">
                {currentDevice.name}
              </div>
            </div>
          )}

          <div className="flex items-center justify-between gap-2 rounded-xl bg-slate-900/60 p-2">
            <div className="flex min-w-0 items-center gap-2.5">
              <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-sky-500/20 text-xs font-bold text-sky-300 ring-1 ring-sky-500/30">
                {(user?.name || 'U').slice(0, 2).toUpperCase()}
              </div>
              {!sidebarCollapsed && (
                <div className="min-w-0">
                  <div className="truncate text-xs font-semibold text-slate-100">{user?.name}</div>
                  <div className="truncate text-[11px] text-slate-400">
                    {user?.isLocalDemo ? 'Local-First Mode' : user?.email}
                  </div>
                </div>
              )}
            </div>

            <button
              type="button"
              onClick={signOut}
              title="Sign out"
              className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-800 hover:text-rose-300"
            >
              <LogOut className="h-4 w-4" />
            </button>
          </div>
        </div>
      </aside>
    </>
  );
}
