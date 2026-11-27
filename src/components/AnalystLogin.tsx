import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { AlertCircle, ArrowLeft, Lock } from 'lucide-react';
import { SUPABASE_CONFIG_ERROR, isSupabaseConfigured, supabase } from '../lib/supabase';
import { AboutAndLimits } from './AboutAndLimits';

export const AnalystLogin: React.FC = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setError(null);

    if (!isSupabaseConfigured || !supabase) {
      setError(SUPABASE_CONFIG_ERROR);
      return;
    }

    if (!email.trim() || !password) {
      setError('Enter both your analyst email and password.');
      return;
    }

    setLoading(true);
    try {
      const { error: authError } = await supabase.auth.signInWithPassword({
        email: email.trim(),
        password,
      });

      if (authError) {
        setError(authError.message);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to sign in right now.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="mx-auto w-full max-w-md px-4 py-8 sm:py-14 space-y-6">
      <div className="rounded-2xl border border-slate-800 bg-[#0F1622] p-5 sm:p-7">
        <div className="flex h-11 w-11 items-center justify-center rounded-xl border border-sky-500/30 bg-sky-500/10 text-sky-400">
          <Lock className="h-5 w-5" aria-hidden="true" />
        </div>
        <h1 className="mt-4 text-xl sm:text-2xl font-bold tracking-tight text-slate-100">
          Analyst login
        </h1>
        <p className="mt-1.5 text-sm text-slate-400">
          Sign in with your assigned SOC analyst credentials to review incoming reports.
        </p>

        {!isSupabaseConfigured && (
          <div
            role="status"
            className="mt-4 rounded-xl border border-amber-500/35 bg-amber-950/40 p-3 text-xs text-amber-200 leading-relaxed"
          >
            {SUPABASE_CONFIG_ERROR}
          </div>
        )}

        {error && (
          <div
            role="alert"
            className="mt-4 flex items-start gap-2.5 rounded-xl border border-red-500/40 bg-red-950/50 p-3 text-xs sm:text-sm text-red-200"
          >
            <AlertCircle className="h-4 w-4 shrink-0 text-red-400 mt-0.5" aria-hidden="true" />
            <span className="break-words">{error}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="mt-5 space-y-4">
          <div>
            <label htmlFor="analyst-email" className="block text-sm font-medium text-slate-200 mb-1.5">
              Email
            </label>
            <input
              id="analyst-email"
              type="email"
              autoComplete="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="analyst@example.gov"
              className="w-full min-h-[48px] rounded-xl border border-slate-700 bg-[#070B12] px-3.5 py-2.5 text-sm text-slate-100 placeholder:text-slate-500 focus:border-sky-500 focus:outline-none focus:ring-2 focus:ring-sky-500/30"
            />
          </div>

          <div>
            <label
              htmlFor="analyst-password"
              className="block text-sm font-medium text-slate-200 mb-1.5"
            >
              Password
            </label>
            <input
              id="analyst-password"
              type="password"
              autoComplete="current-password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Enter password"
              className="w-full min-h-[48px] rounded-xl border border-slate-700 bg-[#070B12] px-3.5 py-2.5 text-sm text-slate-100 placeholder:text-slate-500 focus:border-sky-500 focus:outline-none focus:ring-2 focus:ring-sky-500/30"
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            className="inline-flex min-h-[48px] w-full items-center justify-center rounded-xl bg-sky-600 px-5 py-3 text-sm font-semibold text-white hover:bg-sky-500 active:scale-[0.99] transition-all disabled:opacity-60 disabled:cursor-not-allowed"
          >
            {loading ? 'Signing in...' : 'Sign in'}
          </button>
        </form>

        <div className="mt-5 pt-4 border-t border-slate-800/80">
          <Link
            to="/"
            className="inline-flex min-h-[44px] items-center gap-1.5 text-xs font-medium text-slate-400 hover:text-slate-200 transition-colors"
          >
            <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Back to public report form</span>
          </Link>
        </div>
      </div>

      <AboutAndLimits />
    </main>
  );
};
