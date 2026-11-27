import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { AlertCircle, ArrowRight, CheckCircle2, Lock, Send, ShieldAlert } from 'lucide-react';
import { AboutAndLimits } from '../components/AboutAndLimits';
import { SUPABASE_CONFIG_ERROR, isSupabaseConfigured, supabase } from '../lib/supabase';
import {
  computeStartingPriority,
  REPORT_CATEGORIES,
  REPORT_SERVICES,
  type ReportCategory,
  type ReportService,
} from '../types/report';

const SEVERITY_OPTIONS = [
  { value: 1, label: 'Minor' },
  { value: 2, label: 'Low' },
  { value: 3, label: 'Moderate' },
  { value: 4, label: 'Severe' },
  { value: 5, label: 'Critical' },
] as const;

export const ReportPage: React.FC = () => {
  const [category, setCategory] = useState<ReportCategory>(REPORT_CATEGORIES[0]);
  const [service, setService] = useState<ReportService>(REPORT_SERVICES[0]);
  const [description, setDescription] = useState('');
  const [severity, setSeverity] = useState<number>(3);
  const [submitting, setSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setErrorMessage(null);

    const trimmed = description.trim();
    if (!trimmed) {
      setErrorMessage('Please describe what happened before submitting.');
      return;
    }

    if (trimmed.length > 1000) {
      setErrorMessage('Description must be 1000 characters or fewer.');
      return;
    }

    if (!isSupabaseConfigured || !supabase) {
      setErrorMessage(SUPABASE_CONFIG_ERROR);
      return;
    }

    setSubmitting(true);
    try {
      const id = crypto.randomUUID();
      const priority = computeStartingPriority(category, severity);

      const { error } = await supabase.from('reports').insert({
        id,
        category,
        service,
        description: trimmed,
        severity,
        priority,
      });

      if (error) {
        setErrorMessage(error.message || 'Unable to submit your report. Please try again.');
        setSubmitting(false);
        return;
      }

      // Trigger server-side Edge Function without waiting for completion
      void supabase.functions
        .invoke('analyze-report', {
          body: { report_id: id },
        })
        .catch(() => {
          // Intentionally non-blocking for public reporter UX
        });

      setSubmitted(true);
    } catch (err) {
      setErrorMessage(
        err instanceof Error ? err.message : 'An unexpected error occurred while submitting.'
      );
    } finally {
      setSubmitting(false);
    }
  };

  const handleReset = () => {
    setCategory(REPORT_CATEGORIES[0]);
    setService(REPORT_SERVICES[0]);
    setDescription('');
    setSeverity(3);
    setErrorMessage(null);
    setSubmitted(false);
  };

  return (
    <main className="mx-auto w-full max-w-6xl px-4 py-6 sm:px-6 sm:py-10">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-start">
        <div className="lg:col-span-7">
          <div className="mb-6">
            <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-100 text-balance">
              Report a public service cyber issue
            </h1>
            <p className="mt-2 text-sm sm:text-base text-slate-400 leading-relaxed max-w-2xl">
              Submit suspicious messages, outages, or security concerns affecting civic digital services for analyst review.
            </p>
          </div>

          {submitted ? (
            <section
              aria-live="polite"
              className="rounded-2xl border border-emerald-500/35 bg-[#0F1622] p-6 sm:p-8"
            >
              <div className="flex h-12 w-12 items-center justify-center rounded-xl border border-emerald-500/30 bg-emerald-500/15 text-emerald-400">
                <CheckCircle2 className="h-6 w-6" aria-hidden="true" />
              </div>
              <h2 className="mt-4 text-xl font-bold text-slate-100">
                Report received. Thank you.
              </h2>
              <p className="mt-2 text-sm text-slate-300 leading-relaxed">
                Your submission has been queued for triage by a security analyst. For your privacy, submitted reports cannot be viewed publicly.
              </p>
              <div className="mt-6 flex flex-col sm:flex-row gap-3">
                <button
                  type="button"
                  onClick={handleReset}
                  className="inline-flex min-h-[48px] w-full sm:w-auto items-center justify-center gap-2 rounded-xl bg-sky-600 px-6 py-3 text-sm font-semibold text-white hover:bg-sky-500 active:scale-[0.99] transition-all"
                >
                  <span>Send another report</span>
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </button>
              </div>
            </section>
          ) : (
            <form
              onSubmit={handleSubmit}
              noValidate
              className="rounded-2xl border border-slate-800 bg-[#0F1622] p-4 sm:p-6 space-y-5"
            >
              {errorMessage && (
                <div
                  role="alert"
                  className="flex items-start gap-3 rounded-xl border border-red-500/40 bg-red-950/50 p-3.5 text-sm text-red-200"
                >
                  <AlertCircle className="h-5 w-5 shrink-0 text-red-400 mt-0.5" aria-hidden="true" />
                  <div className="min-w-0">
                    <p className="font-semibold text-red-100">Submission failed</p>
                    <p className="mt-0.5 text-xs sm:text-sm text-red-200/90 break-words">
                      {errorMessage}
                    </p>
                  </div>
                </div>
              )}

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label
                    htmlFor="report-category"
                    className="block text-sm font-medium text-slate-200 mb-2"
                  >
                    Category
                  </label>
                  <select
                    id="report-category"
                    value={category}
                    onChange={(e) => setCategory(e.target.value as ReportCategory)}
                    className="w-full min-h-[48px] rounded-xl border border-slate-700 bg-[#070B12] px-3.5 py-2.5 text-sm text-slate-100 focus:border-sky-500 focus:outline-none focus:ring-2 focus:ring-sky-500/30"
                  >
                    {REPORT_CATEGORIES.map((item) => (
                      <option key={item} value={item}>
                        {item}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label
                    htmlFor="report-service"
                    className="block text-sm font-medium text-slate-200 mb-2"
                  >
                    Affected service
                  </label>
                  <select
                    id="report-service"
                    value={service}
                    onChange={(e) => setService(e.target.value as ReportService)}
                    className="w-full min-h-[48px] rounded-xl border border-slate-700 bg-[#070B12] px-3.5 py-2.5 text-sm text-slate-100 focus:border-sky-500 focus:outline-none focus:ring-2 focus:ring-sky-500/30"
                  >
                    {REPORT_SERVICES.map((item) => (
                      <option key={item} value={item}>
                        {item}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div>
                <div className="flex items-baseline justify-between gap-2 mb-2">
                  <label
                    htmlFor="report-description"
                    className="block text-sm font-medium text-slate-200"
                  >
                    Description <span className="text-red-400">*</span>
                  </label>
                  <span className="font-mono text-xs text-slate-400 tabular-nums">
                    {description.length} / 1000
                  </span>
                </div>
                <textarea
                  id="report-description"
                  required
                  maxLength={1000}
                  rows={5}
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="Describe the suspicious message, link, outage, or error you observed..."
                  className="w-full rounded-xl border border-slate-700 bg-[#070B12] px-3.5 py-3 text-sm sm:text-base text-slate-100 placeholder:text-slate-500 focus:border-sky-500 focus:outline-none focus:ring-2 focus:ring-sky-500/30 resize-y"
                />
                <p className="mt-2 flex items-center gap-1.5 text-xs font-medium text-amber-300/90">
                  <Lock className="h-3.5 w-3.5 shrink-0 text-amber-400" aria-hidden="true" />
                  <span>Do not enter names, phone numbers or passwords</span>
                </p>
              </div>

              <fieldset>
                <legend className="block text-sm font-medium text-slate-200 mb-2.5">
                  Severity (1 to 5)
                </legend>
                <div className="grid grid-cols-5 gap-2">
                  {SEVERITY_OPTIONS.map((option) => {
                    const selected = severity === option.value;
                    const activeColors =
                      option.value >= 4
                        ? 'border-red-500 bg-red-500/20 text-red-200'
                        : option.value === 3
                          ? 'border-amber-500 bg-amber-500/20 text-amber-200'
                          : 'border-sky-500 bg-sky-500/20 text-sky-200';
                    return (
                      <button
                        key={option.value}
                        type="button"
                        aria-pressed={selected}
                        onClick={() => setSeverity(option.value)}
                        className={`flex min-h-[54px] flex-col items-center justify-center rounded-xl border px-1 py-2 text-center transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-400 ${
                          selected
                            ? activeColors
                            : 'border-slate-700/90 bg-[#070B12] text-slate-300 hover:border-slate-600 hover:bg-slate-900'
                        }`}
                      >
                        <span className="font-mono text-base font-bold tabular-nums leading-none">
                          {option.value}
                        </span>
                        <span className="mt-1 text-[11px] font-medium leading-none truncate max-w-full">
                          {option.label}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </fieldset>

              <button
                type="submit"
                disabled={submitting}
                className="inline-flex min-h-[52px] w-full items-center justify-center gap-2 rounded-xl bg-sky-600 px-5 py-3 text-sm sm:text-base font-semibold text-white shadow-sm transition-all hover:bg-sky-500 active:scale-[0.99] disabled:opacity-60 disabled:cursor-not-allowed focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-400"
              >
                <Send className="h-4 w-4 shrink-0" aria-hidden="true" />
                <span>{submitting ? 'Submitting report...' : 'Submit report'}</span>
              </button>
            </form>
          )}
        </div>

        <aside className="lg:col-span-5 space-y-4">
          <div className="rounded-2xl border border-slate-800 bg-[#0F1622] p-4 sm:p-5">
            <div className="flex items-center gap-2 text-slate-100">
              <ShieldAlert className="h-4 w-4 shrink-0 text-sky-400" aria-hidden="true" />
              <h2 className="text-sm font-semibold">Before you submit</h2>
            </div>
            <ul className="mt-3 space-y-2.5 text-xs sm:text-sm text-slate-400 leading-relaxed">
              <li>Share the portal name, exact error, or suspicious link domain without personal identifiers.</li>
              <li>High-severity and data leak alerts are prioritized automatically for triage review.</li>
              <li>Security analysts inspect submissions in the triage console before taking any action.</li>
            </ul>
            <div className="mt-4 pt-4 border-t border-slate-800/80 flex items-center justify-between gap-3">
              <span className="text-xs text-slate-400">Authorized SOC personnel</span>
              <Link
                to="/analyst"
                className="inline-flex min-h-[44px] items-center gap-1.5 text-xs font-semibold text-sky-400 hover:text-sky-300 transition-colors whitespace-nowrap shrink-0"
              >
                <span>Analyst login</span>
                <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
              </Link>
            </div>
          </div>

          <AboutAndLimits />
        </aside>
      </div>
    </main>
  );
};
