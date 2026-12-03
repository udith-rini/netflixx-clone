import React from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  Clock,
  CloudOff,
  RefreshCw,
} from 'lucide-react';

const STATUS_MAP = {
  synced: {
    label: 'Synced',
    icon: CheckCircle2,
    classes: 'bg-emerald-500/10 text-emerald-300 border-emerald-500/30',
  },
  pending: {
    label: 'Queued',
    icon: Clock,
    classes: 'bg-amber-500/10 text-amber-300 border-amber-500/30',
  },
  syncing: {
    label: 'Syncing',
    icon: RefreshCw,
    classes: 'bg-sky-500/10 text-sky-300 border-sky-500/30',
    spin: true,
  },
  conflict: {
    label: 'Conflict',
    icon: AlertTriangle,
    classes: 'bg-rose-500/15 text-rose-300 border-rose-500/40',
  },
  offline: {
    label: 'Offline Draft',
    icon: CloudOff,
    classes: 'bg-slate-700/40 text-slate-300 border-slate-600/50',
  },
};

export function StatusBadge({ status = 'synced', size = 'sm' }) {
  const cfg = STATUS_MAP[status] || STATUS_MAP.synced;
  const Icon = cfg.icon;
  const padding = size === 'xs' ? 'px-2 py-0.5 text-[11px]' : 'px-2.5 py-1 text-xs';

  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full border font-medium ${padding} ${cfg.classes}`}
    >
      <Icon className={`h-3.5 w-3.5 ${cfg.spin ? 'animate-spin' : ''}`} />
      <span>{cfg.label}</span>
    </span>
  );
}
