import React, { useState } from 'react';
import {
  ArrowRight,
  CheckCircle2,
  Cloud,
  Database,
  Lock,
  Mail,
  RefreshCw,
  ShieldCheck,
  Sparkles,
  User,
} from 'lucide-react';
import { useStateSync } from '../context/StateSyncContext';

export function AuthPage() {
  const { signIn, signUp, signInDemo, supabaseConfigured } = useStateSync();
  const [mode, setMode] = useState('login');
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [info, setInfo] = useState('');
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e) {
    e.preventDefault();
    setError('');
    setInfo('');

    if (!supabaseConfigured) {
      await signInDemo(fullName || email.split('@')[0] || 'Alex Rivera', email || 'alex@statesync.dev');
      return;
    }

    setLoading(true);
    try {
      if (mode === 'login') {
        await signIn(email, password);
      } else {
        const res = await signUp(email, password, fullName);
        if (!res) {
          setInfo('Verification email sent! Confirm your email or continue in Local-First Demo Mode below.');
        }
      }
    } catch (err) {
      setError(err.message || 'Authentication failed.');
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="relative flex min-h-screen flex-col justify-center overflow-hidden bg-[#060B18] px-4 py-10 lg:px-8">
      {/* Background Glows */}
      <div className="pointer-events-none absolute -top-40 left-1/4 h-96 w-96 rounded-full bg-blue-600/15 blur-3xl" />
      <div className="pointer-events-none absolute -bottom-40 right-1/4 h-96 w-96 rounded-full bg-sky-500/10 blur-3xl" />

      <div className="relative mx-auto grid w-full max-w-5xl items-center gap-10 lg:grid-cols-12">
        {/* Left Value Prop Column */}
        <div className="space-y-6 lg:col-span-6">
          <div className="inline-flex items-center gap-2 rounded-full border border-sky-500/30 bg-sky-500/10 px-3 py-1 text-xs font-medium text-sky-300">
            <Sparkles className="h-3.5 w-3.5" />
            <span>Zero-Loss Continuity Architecture</span>
          </div>

          <div className="flex items-center gap-3.5">
            <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-to-br from-sky-400 to-blue-600 shadow-xl shadow-sky-500/25">
              <RefreshCw className="h-6 w-6 text-white" />
            </div>
            <div>
              <h1 className="text-3xl font-extrabold tracking-tight text-white">StateSync</h1>
              <p className="text-sm font-medium text-sky-400">Websites That Resume Themselves</p>
            </div>
          </div>

          <p className="text-base leading-relaxed text-slate-300">
            Capture and reconstruct your exact working state across browser reloads, offline periods,
            sudden closures, and multi-device hand-offs — powered by local-first IndexedDB persistence
            and Supabase cloud sync.
          </p>

          <div className="grid gap-3 sm:grid-cols-2">
            {[
              {
                icon: Database,
                title: 'IndexedDB Persistence',
                desc: 'Every edit & UI tab saved locally in milliseconds.',
              },
              {
                icon: Cloud,
                title: 'Queued Cloud Sync',
                desc: 'Offline mutations auto-flush when connectivity returns.',
              },
              {
                icon: ShieldCheck,
                title: 'Conflict Resolution',
                desc: 'Side-by-side version diffing & field-level merge.',
              },
              {
                icon: CheckCircle2,
                title: 'Reload Recovery',
                desc: 'Resumes exact route, project, step & scroll state.',
              },
            ].map((feat) => {
              const Icon = feat.icon;
              return (
                <div
                  key={feat.title}
                  className="rounded-2xl border border-slate-800/90 bg-[#0B1324]/80 p-4"
                >
                  <Icon className="mb-2 h-5 w-5 text-sky-400" />
                  <div className="text-sm font-semibold text-white">{feat.title}</div>
                  <div className="mt-1 text-xs text-slate-400">{feat.desc}</div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Right Auth Card */}
        <div className="lg:col-span-6">
          <div className="rounded-3xl border border-slate-800 bg-[#0B1324]/95 p-6 shadow-2xl shadow-black/50 sm:p-8">
            <div className="mb-6 flex rounded-xl border border-slate-800 bg-[#060B18] p-1">
              <button
                type="button"
                onClick={() => {
                  setMode('login');
                  setError('');
                }}
                className={`flex-1 rounded-lg py-2 text-xs font-semibold transition ${
                  mode === 'login'
                    ? 'bg-gradient-to-r from-blue-600 to-sky-500 text-white shadow'
                    : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                Sign In
              </button>
              <button
                type="button"
                onClick={() => {
                  setMode('signup');
                  setError('');
                }}
                className={`flex-1 rounded-lg py-2 text-xs font-semibold transition ${
                  mode === 'signup'
                    ? 'bg-gradient-to-r from-blue-600 to-sky-500 text-white shadow'
                    : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                Create Account
              </button>
            </div>

            <div className="mb-5">
              <h2 className="text-xl font-bold text-white">
                {mode === 'login' ? 'Resume your workspace' : 'Create a StateSync identity'}
              </h2>
              <p className="mt-1 text-xs text-slate-400">
                {supabaseConfigured
                  ? 'Connected to live Supabase Auth & Cloud Sync.'
                  : 'Supabase .env not detected — form signs into Local-First IndexedDB Mode or use Quick Demo.'}
              </p>
            </div>

            {error && (
              <div className="mb-4 rounded-xl border border-rose-500/40 bg-rose-500/10 px-3.5 py-2.5 text-xs text-rose-300">
                {error}
              </div>
            )}
            {info && (
              <div className="mb-4 rounded-xl border border-sky-500/40 bg-sky-500/10 px-3.5 py-2.5 text-xs text-sky-300">
                {info}
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-4">
              {mode === 'signup' && (
                <div>
                  <label className="mb-1.5 block text-xs font-medium text-slate-300">
                    Full Name
                  </label>
                  <div className="relative">
                    <User className="absolute left-3.5 top-3 h-4 w-4 text-slate-500" />
                    <input
                      type="text"
                      placeholder="Alex Rivera"
                      value={fullName}
                      onChange={(e) => setFullName(e.target.value)}
                      className="w-full rounded-xl border border-slate-700/80 bg-[#060B18] py-2.5 pl-10 pr-4 text-sm text-white outline-none focus:border-sky-500"
                    />
                  </div>
                </div>
              )}

              <div>
                <label className="mb-1.5 block text-xs font-medium text-slate-300">
                  Email Address
                </label>
                <div className="relative">
                  <Mail className="absolute left-3.5 top-3 h-4 w-4 text-slate-500" />
                  <input
                    type="email"
                    required={supabaseConfigured}
                    placeholder="you@company.com"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="w-full rounded-xl border border-slate-700/80 bg-[#060B18] py-2.5 pl-10 pr-4 text-sm text-white outline-none focus:border-sky-500"
                  />
                </div>
              </div>

              <div>
                <label className="mb-1.5 block text-xs font-medium text-slate-300">
                  Password
                </label>
                <div className="relative">
                  <Lock className="absolute left-3.5 top-3 h-4 w-4 text-slate-500" />
                  <input
                    type="password"
                    required={supabaseConfigured}
                    minLength={6}
                    placeholder="••••••••"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className="w-full rounded-xl border border-slate-700/80 bg-[#060B18] py-2.5 pl-10 pr-4 text-sm text-white outline-none focus:border-sky-500"
                  />
                </div>
              </div>

              <button
                type="submit"
                disabled={loading}
                className="flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-blue-600 to-sky-500 py-2.5 text-sm font-semibold text-white shadow-lg shadow-blue-600/25 transition hover:brightness-110 disabled:opacity-60"
              >
                <span>
                  {loading
                    ? 'Authenticating...'
                    : mode === 'login'
                      ? 'Sign In & Hydrate State'
                      : 'Create Account'}
                </span>
                <ArrowRight className="h-4 w-4" />
              </button>
            </form>

            <div className="my-5 flex items-center gap-3">
              <div className="h-px flex-1 bg-slate-800" />
              <span className="text-[11px] font-medium uppercase tracking-wider text-slate-500">
                Or instant workspace
              </span>
              <div className="h-px flex-1 bg-slate-800" />
            </div>

            <button
              type="button"
              onClick={() => signInDemo()}
              className="flex w-full items-center justify-center gap-2 rounded-xl border border-sky-500/30 bg-sky-500/10 py-2.5 text-xs font-semibold text-sky-300 transition hover:bg-sky-500/20"
            >
              <Database className="h-4 w-4" />
              <span>Continue in Local-First Demo Mode (IndexedDB)</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
