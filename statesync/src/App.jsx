import React, { useState } from 'react';
import { RefreshCw } from 'lucide-react';
import { StateSyncProvider, useStateSync } from './context/StateSyncContext';
import { Sidebar } from './components/Sidebar';
import { TopBar } from './components/TopBar';
import { AuthPage } from './pages/AuthPage';
import { DashboardPage } from './pages/DashboardPage';
import { WorkspaceEditorPage } from './pages/WorkspaceEditorPage';
import { HistoryPage } from './pages/HistoryPage';
import { DevicesPage } from './pages/DevicesPage';
import { RecoverySummaryPage } from './pages/RecoverySummaryPage';
import { ConflictsPage } from './pages/ConflictsPage';

function ToastOverlay({ toast }) {
  if (!toast) return null;
  const toneStyles = {
    success: 'border-emerald-500/40 bg-emerald-950/90 text-emerald-200',
    warning: 'border-amber-500/40 bg-amber-950/90 text-amber-200',
    error: 'border-rose-500/40 bg-rose-950/90 text-rose-200',
    info: 'border-sky-500/40 bg-slate-900/95 text-sky-200',
  };

  return (
    <div
      className={`animate-fade-slide-up fixed bottom-5 right-5 z-50 max-w-sm rounded-xl border px-4 py-3 text-xs font-medium shadow-2xl backdrop-blur-md ${
        toneStyles[toast.tone] || toneStyles.info
      }`}
    >
      {toast.message}
    </div>
  );
}

function StateSyncShell() {
  const { initializing, user, activeRoute, toast } = useStateSync();
  const [mobileSidebarOpen, setMobileSidebarOpen] = useState(false);

  if (initializing) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center bg-[#060B18] text-slate-300">
        <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-to-br from-sky-400 to-blue-600 shadow-xl shadow-sky-500/20">
          <RefreshCw className="h-6 w-6 animate-spin text-white" />
        </div>
        <div className="mt-4 text-sm font-semibold text-white">Hydrating StateSync Engine...</div>
        <div className="mt-1 text-xs text-slate-400">
          Reconstructing IndexedDB session & workspace state
        </div>
      </div>
    );
  }

  if (!user) {
    return (
      <>
        <AuthPage />
        <ToastOverlay toast={toast} />
      </>
    );
  }

  function renderPage() {
    switch (activeRoute) {
      case 'editor':
        return <WorkspaceEditorPage />;
      case 'history':
        return <HistoryPage />;
      case 'devices':
        return <DevicesPage />;
      case 'recovery':
        return <RecoverySummaryPage />;
      case 'conflicts':
        return <ConflictsPage />;
      case 'dashboard':
      default:
        return <DashboardPage />;
    }
  }

  return (
    <div className="flex min-h-screen bg-[#060B18] text-slate-100">
      <Sidebar
        mobileOpen={mobileSidebarOpen}
        onCloseMobile={() => setMobileSidebarOpen(false)}
      />

      <div className="flex min-w-0 flex-1 flex-col">
        <TopBar onOpenMobileSidebar={() => setMobileSidebarOpen(true)} />

        <main className="mx-auto w-full max-w-7xl flex-1 p-4 lg:p-6">
          {renderPage()}
        </main>
      </div>

      <ToastOverlay toast={toast} />
    </div>
  );
}

export default function App() {
  return (
    <StateSyncProvider>
      <StateSyncShell />
    </StateSyncProvider>
  );
}
