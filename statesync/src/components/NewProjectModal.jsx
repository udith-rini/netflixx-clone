import React, { useState } from 'react';
import { Plus, X } from 'lucide-react';

export function NewProjectModal({ open, onClose, onCreate }) {
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [category, setCategory] = useState('Web Platform');
  const [submitting, setSubmitting] = useState(false);

  if (!open) return null;

  async function handleSubmit(e) {
    e.preventDefault();
    if (!title.trim()) return;
    setSubmitting(true);
    try {
      await onCreate({ title, description, category });
      setTitle('');
      setDescription('');
      onClose();
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4 backdrop-blur-sm">
      <div className="animate-fade-slide-up w-full max-w-lg rounded-2xl border border-slate-800 bg-[#0B1324] p-6 shadow-2xl">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-lg font-bold text-white">Create Resumable Workspace</h2>
            <p className="text-xs text-slate-400">
              Persisted immediately in IndexedDB and queued for cloud sync.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-800 hover:text-white"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="mt-5 space-y-4">
          <div>
            <label className="mb-1.5 block text-xs font-medium text-slate-300">
              Workspace Title
            </label>
            <input
              type="text"
              required
              placeholder="e.g., Horizon Billing Portal"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className="w-full rounded-xl border border-slate-700/80 bg-[#060B18] px-3.5 py-2.5 text-sm text-white outline-none focus:border-sky-500"
            />
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-medium text-slate-300">
              Category
            </label>
            <select
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              className="w-full rounded-xl border border-slate-700/80 bg-[#060B18] px-3.5 py-2.5 text-sm text-white outline-none focus:border-sky-500"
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
              Description
            </label>
            <textarea
              rows={3}
              placeholder="Describe the workflow, components, or state this workspace captures..."
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              className="w-full rounded-xl border border-slate-700/80 bg-[#060B18] px-3.5 py-2.5 text-sm text-white outline-none focus:border-sky-500"
            />
          </div>

          <div className="flex justify-end gap-2.5 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="rounded-xl border border-slate-700 px-4 py-2 text-xs font-medium text-slate-300 hover:bg-slate-800"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={submitting}
              className="inline-flex items-center gap-1.5 rounded-xl bg-gradient-to-r from-blue-600 to-sky-500 px-4 py-2 text-xs font-semibold text-white shadow-lg shadow-blue-600/20 hover:brightness-110"
            >
              <Plus className="h-4 w-4" />
              {submitting ? 'Creating...' : 'Create Workspace'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
