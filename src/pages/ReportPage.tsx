import React, { useMemo, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  AlertCircle,
  ArrowRight,
  Bug,
  Check,
  CheckCircle2,
  CreditCard,
  DatabaseZap,
  FileWarning,
  FolderLock,
  GlobeLock,
  HelpCircle,
  Home,
  KeyRound,
  Lock,
  MessageSquareWarning,
  PhoneCall,
  Send,
  ShieldAlert,
  Sparkles,
  UserCheck,
  WifiOff,
  type LucideIcon,
} from 'lucide-react';
import { AboutAndLimits } from '../components/AboutAndLimits';
import { SUPABASE_CONFIG_ERROR, isSupabaseConfigured, supabase } from '../lib/supabase';
import {
  CATEGORY_GROUPS,
  computeStartingPriority,
  getCategoryMeta,
  REPORT_SERVICES,
  type ReportCategory,
  type ReportService,
} from '../types/report';

const CATEGORY_ICONS: Record<ReportCategory, LucideIcon> = {
  'Fake SMS or phishing': MessageSquareWarning,
  'Fake website or app': GlobeLock,
  'Payment or UPI fraud': CreditCard,
  'Impersonation call or message': PhoneCall,
  'Suspicious login': UserCheck,
  'Account takeover': KeyRound,
  'Unauthorized access to records': FolderLock,
  'Portal slow or down': WifiOff,
  'Website defaced': FileWarning,
  'Data leak': DatabaseZap,
  'Malware or ransomware': Bug,
  Other: HelpCircle,
};

const SEVERITY_OPTIONS = [
  {
    value: 1,
    label: 'Minor',
    description: 'Minor issue or nuisance affecting a single page with no sensitive data involved.',
  },
  {
    value: 2,
    label: 'Low',
    description: 'Low-impact suspicious message or glitch with no confirmed account or payment loss.',
  },
  {
    value: 3,
    label: 'Moderate',
    description: 'Moderate risk affecting login security, impersonation, or normal service access.',
  },
  {
    value: 4,
    label: 'Severe',
    description: 'Severe incident involving active fraud, unauthorized access, or widespread outage.',
  },
  {
    value: 5,
    label: 'Critical',
    description: 'Critical emergency involving exposed citizen data, ransomware, or major harm.',
  },
] as const;

const STEPS = [
  { step: 1, label: 'Choose problem' },
  { step: 2, label: 'Describe it' },
  { step: 3, label: 'Submit' },
] as const;

export const ReportPage: React.FC = () => {
  const [category, setCategory] = useState<ReportCategory | null>(null);
  const [service, setService] = useState<ReportService | null>(null);
  const [description, setDescription] = useState('');
  const [severity, setSeverity] = useState<number>(3);
  const [submitting, setSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [submittedId, setSubmittedId] = useState<string | null>(null);

  const descriptionRef = useRef<HTMLTextAreaElement | null>(null);

  const selectedCategoryMeta = useMemo(
    () => (category ? getCategoryMeta(category) : null),
    [category]
  );

  const selectedSeverityOption = useMemo(
    () => SEVERITY_OPTIONS.find((opt) => opt.value === severity) || SEVERITY_OPTIONS[2],
    [severity]
  );

  const currentStep = useMemo(() => {
    if (submittedId) return 3;
    if (!category || !service) return 1;
    if (!description.trim()) return 2;
    return 3;
  }, [submittedId, category, service, description]);

  const handleQuickExample = (sample: string) => {
    setDescription(sample.slice(0, 1000));
    setErrorMessage(null);
    window.setTimeout(() => {
      descriptionRef.current?.focus();
    }, 0);
  };

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setErrorMessage(null);

    if (!category) {
      setErrorMessage('Please choose a problem category first.');
      return;
    }

    if (!service) {
      setErrorMessage('Please select the affected service.');
      return;
    }

    const trimmed = description.trim();
    if (!trimmed) {
      setErrorMessage('Please describe what happened before submitting.');
      descriptionRef.current?.focus();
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

      setSubmittedId(id);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } catch (err) {
      setErrorMessage(
        err instanceof Error ? err.message : 'An unexpected error occurred while submitting.'
      );
    } finally {
      setSubmitting(false);
    }
  };

  const resetForm = () => {
    setCategory(null);
    setService(null);
    setDescription('');
    setSeverity(3);
    setErrorMessage(null);
    setSubmittedId(null);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <main className="mx-auto w-full max-w-6xl px-4 py-5 sm:px-6 sm:py-9">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-start">
        <div className="lg:col-span-7 min-w-0">
          <div className="mb-4 sm:mb-5">
            <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-100 text-balance">
              Report a public service cyber issue
            </h1>
            <p className="mt-1.5 text-sm sm:text-base text-slate-300 leading-relaxed max-w-2xl">
              Quickly flag scams, suspicious logins, outages, or exposed data for security analyst review.
            </p>
          </div>

          {/* 3-Step Indicator */}
          <nav aria-label="Report progress" className="mb-5">
            <ol className="grid grid-cols-3 gap-2">
              {STEPS.map((item) => {
                const isCurrent = currentStep === item.step && !submittedId;
                const isDone = submittedId ? true : currentStep > item.step;
                return (
                  <li
                    key={item.step}
                    aria-current={isCurrent ? 'step' : undefined}
                    className={`flex min-h-[48px] items-center gap-2 rounded-xl border px-2.5 py-2 transition-colors ${
                      isCurrent
                        ? 'border-sky-500 bg-sky-500/15 text-slate-100'
                        : isDone
                          ? 'border-emerald-500/40 bg-emerald-500/10 text-emerald-200'
                          : 'border-slate-800 bg-[#0F1622] text-slate-400'
                    }`}
                  >
                    <span
                      className={`inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-full font-mono text-xs font-bold tabular-nums ${
                        isCurrent
                          ? 'bg-sky-500 text-slate-950'
                          : isDone
                            ? 'bg-emerald-500 text-slate-950'
                            : 'bg-slate-800 text-slate-300'
                      }`}
                    >
                      {isDone ? <Check className="h-3.5 w-3.5" aria-hidden="true" /> : item.step}
                    </span>
                    <span className="text-xs font-semibold leading-tight break-words">
                      {item.label}
                    </span>
                  </li>
                );
              })}
            </ol>
          </nav>

          {submittedId ? (
            <section
              aria-live="polite"
              className="rounded-2xl border border-emerald-500/35 bg-[#0F1622] p-5 sm:p-8 space-y-5"
            >
              <div className="flex h-14 w-14 items-center justify-center rounded-2xl border border-emerald-500/35 bg-emerald-500/15 text-emerald-400">
                <CheckCircle2 className="h-8 w-8" aria-hidden="true" />
              </div>

              <div>
                <h2 className="text-2xl font-bold text-slate-100">Report received</h2>
                <p className="mt-2 text-sm sm:text-base text-slate-300 leading-relaxed">
                  Thank you. Your report has been queued for triage by a security analyst.
                </p>
              </div>

              <div className="rounded-xl border border-slate-800 bg-[#070B12] p-4 flex flex-wrap items-center justify-between gap-3">
                <span className="text-xs sm:text-sm font-medium text-slate-300">
                  Reference code
                </span>
                <span className="font-mono text-lg font-bold tracking-wider text-sky-300 tabular-nums">
                  {submittedId.slice(0, 8).toUpperCase()}
                </span>
              </div>

              <div className="flex flex-col sm:flex-row gap-3 pt-1">
                <button
                  type="button"
                  onClick={resetForm}
                  className="inline-flex min-h-[48px] w-full sm:w-auto items-center justify-center gap-2 rounded-xl bg-sky-600 px-5 py-3 text-sm font-semibold text-white transition-all duration-150 hover:bg-sky-500 active:scale-[0.98] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-400"
                >
                  <span>Send another report</span>
                  <ArrowRight className="h-4 w-4 shrink-0" aria-hidden="true" />
                </button>
                <button
                  type="button"
                  onClick={resetForm}
                  className="inline-flex min-h-[48px] w-full sm:w-auto items-center justify-center gap-2 rounded-xl border border-slate-700 bg-[#070B12] px-5 py-3 text-sm font-semibold text-slate-200 transition-all duration-150 hover:bg-slate-800 active:scale-[0.98] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-400"
                >
                  <Home className="h-4 w-4 shrink-0" aria-hidden="true" />
                  <span>Back to home</span>
                </button>
              </div>
            </section>
          ) : (
            <form onSubmit={handleSubmit} noValidate className="space-y-6">
              {errorMessage && (
                <div
                  role="alert"
                  className="flex items-start gap-3 rounded-xl border border-red-500/50 bg-red-950/60 p-4 text-sm text-red-100"
                >
                  <AlertCircle className="h-5 w-5 shrink-0 text-red-400 mt-0.5" aria-hidden="true" />
                  <div className="min-w-0">
                    <p className="font-semibold text-red-50">Please check your submission</p>
                    <p className="mt-0.5 text-xs sm:text-sm text-red-200 break-words">
                      {errorMessage}
                    </p>
                  </div>
                </div>
              )}

              {/* Step 1A: Grouped Category Cards */}
              <section
                aria-labelledby="category-section-heading"
                className="rounded-2xl border border-slate-800 bg-[#0F1622] p-4 sm:p-5 space-y-5"
              >
                <div className="flex items-baseline justify-between gap-2">
                  <h2 id="category-section-heading" className="text-base font-bold text-slate-100">
                    What kind of problem is it?
                  </h2>
                  <span className="text-xs font-medium text-slate-300">Required</span>
                </div>

                <div className="space-y-5">
                  {CATEGORY_GROUPS.map((group) => (
                    <div key={group.id} className="space-y-2.5">
                      <h3 className="text-xs font-bold tracking-wider text-slate-300 uppercase">
                        {group.heading}
                      </h3>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                        {group.items.map((item) => {
                          const Icon = CATEGORY_ICONS[item.value];
                          const isSelected = category === item.value;
                          return (
                            <button
                              key={item.value}
                              type="button"
                              aria-pressed={isSelected}
                              onClick={() => {
                                setCategory(item.value);
                                setErrorMessage(null);
                              }}
                              className={`group flex min-h-[60px] w-full items-start gap-3 rounded-xl border p-3.5 text-left transition-all duration-150 active:scale-[0.985] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-400 ${
                                isSelected
                                  ? 'border-sky-400 bg-sky-500/15 shadow-sm'
                                  : 'border-slate-800 bg-[#070B12] hover:border-slate-600 hover:bg-[#111928]'
                              }`}
                            >
                              <div
                                className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border transition-colors ${
                                  isSelected
                                    ? 'border-sky-400/50 bg-sky-500/20 text-sky-300'
                                    : 'border-slate-800 bg-[#0F1622] text-slate-300 group-hover:text-sky-300'
                                }`}
                              >
                                <Icon className="h-4 w-4" aria-hidden="true" />
                              </div>
                              <div className="min-w-0 flex-1">
                                <div className="flex items-center justify-between gap-2">
                                  <span className="text-sm font-semibold text-slate-100 leading-snug">
                                    {item.value}
                                  </span>
                                  {isSelected && (
                                    <Check
                                      className="h-4 w-4 shrink-0 text-sky-400"
                                      aria-hidden="true"
                                    />
                                  )}
                                </div>
                                <p className="mt-0.5 text-xs text-slate-300 leading-snug line-clamp-1">
                                  {item.example}
                                </p>
                              </div>
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  ))}
                </div>
              </section>

              {/* Step 1B: Affected Service Chips */}
              <section
                aria-labelledby="service-section-heading"
                className="rounded-2xl border border-slate-800 bg-[#0F1622] p-4 sm:p-5 space-y-3.5"
              >
                <div className="flex items-baseline justify-between gap-2">
                  <h2 id="service-section-heading" className="text-base font-bold text-slate-100">
                    Affected service
                  </h2>
                  <span className="text-xs font-medium text-slate-300">Required</span>
                </div>

                <div className="flex flex-wrap gap-2" role="group" aria-label="Affected service">
                  {REPORT_SERVICES.map((item) => {
                    const isSelected = service === item;
                    return (
                      <button
                        key={item}
                        type="button"
                        aria-pressed={isSelected}
                        onClick={() => {
                          setService(item);
                          setErrorMessage(null);
                        }}
                        className={`inline-flex min-h-[48px] items-center gap-2 rounded-xl border px-4 py-2.5 text-sm font-medium transition-all duration-150 active:scale-[0.98] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-400 ${
                          isSelected
                            ? 'border-sky-400 bg-sky-500/20 text-sky-100 font-semibold'
                            : 'border-slate-700/90 bg-[#070B12] text-slate-200 hover:border-slate-500 hover:bg-[#111928]'
                        }`}
                      >
                        {isSelected && <Check className="h-4 w-4 shrink-0 text-sky-300" aria-hidden="true" />}
                        <span>{item}</span>
                      </button>
                    );
                  })}
                </div>
              </section>

              {/* Step 2: Description, Quick Examples & Severity */}
              <section
                aria-labelledby="describe-section-heading"
                className="rounded-2xl border border-slate-800 bg-[#0F1622] p-4 sm:p-5 space-y-5"
              >
                <div>
                  <div className="flex items-baseline justify-between gap-2 mb-2">
                    <label
                      id="describe-section-heading"
                      htmlFor="report-description"
                      className="block text-base font-bold text-slate-100"
                    >
                      Describe what happened <span className="text-red-400">*</span>
                    </label>
                    <span className="font-mono text-xs text-slate-300 tabular-nums shrink-0">
                      {description.length} / 1000
                    </span>
                  </div>

                  <textarea
                    ref={descriptionRef}
                    id="report-description"
                    required
                    maxLength={1000}
                    rows={4}
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                    placeholder={
                      selectedCategoryMeta
                        ? `Example: ${selectedCategoryMeta.example}`
                        : 'Select a problem above or describe what happened...'
                    }
                    className="w-full rounded-xl border border-slate-700 bg-[#070B12] px-3.5 py-3 text-sm sm:text-base text-slate-100 placeholder:text-slate-400 focus:border-sky-400 focus:outline-none focus:ring-2 focus:ring-sky-400/30 resize-y"
                  />

                  <p className="mt-2 flex items-center gap-1.5 text-xs font-medium text-amber-300">
                    <Lock className="h-3.5 w-3.5 shrink-0 text-amber-400" aria-hidden="true" />
                    <span>Do not enter names, phone numbers or passwords</span>
                  </p>

                  {selectedCategoryMeta && (
                    <div className="mt-3.5 space-y-2">
                      <p className="flex items-center gap-1.5 text-xs font-semibold text-slate-300">
                        <Sparkles className="h-3.5 w-3.5 text-sky-400 shrink-0" aria-hidden="true" />
                        <span>Quick examples (tap to fill &amp; edit)</span>
                      </p>
                      <div className="flex flex-wrap gap-2">
                        {selectedCategoryMeta.quickExamples.map((sample, idx) => (
                          <button
                            key={idx}
                            type="button"
                            onClick={() => handleQuickExample(sample)}
                            className="inline-flex min-h-[48px] items-center rounded-xl border border-slate-700 bg-[#070B12] px-3.5 py-2 text-left text-xs font-medium text-slate-200 transition-all duration-150 hover:border-sky-500/60 hover:bg-[#111928] active:scale-[0.985] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-400"
                          >
                            {sample}
                          </button>
                        ))}
                      </div>
                    </div>
                  )}
                </div>

                {/* Severity 1 to 5 */}
                <fieldset className="pt-2 border-t border-slate-800/90">
                  <legend className="block text-sm font-semibold text-slate-100 mb-2.5">
                    Severity (1 to 5)
                  </legend>
                  <div className="grid grid-cols-5 gap-2">
                    {SEVERITY_OPTIONS.map((option) => {
                      const selected = severity === option.value;
                      const activeColors =
                        option.value >= 4
                          ? 'border-red-400 bg-red-500/20 text-red-100'
                          : option.value === 3
                            ? 'border-amber-400 bg-amber-500/20 text-amber-100'
                            : 'border-sky-400 bg-sky-500/20 text-sky-100';
                      return (
                        <button
                          key={option.value}
                          type="button"
                          aria-pressed={selected}
                          onClick={() => setSeverity(option.value)}
                          className={`flex min-h-[54px] flex-col items-center justify-center rounded-xl border px-1 py-2 text-center transition-all duration-150 active:scale-[0.97] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-400 ${
                            selected
                              ? activeColors
                              : 'border-slate-700/90 bg-[#070B12] text-slate-200 hover:border-slate-500 hover:bg-[#111928]'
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
                  <p className="mt-2.5 text-xs sm:text-sm text-slate-300 leading-relaxed">
                    <span className="font-semibold text-slate-100">
                      Level {selectedSeverityOption.value} ({selectedSeverityOption.label}):
                    </span>{' '}
                    {selectedSeverityOption.description}
                  </p>
                </fieldset>
              </section>

              {/* Step 3: Submit CTA */}
              <button
                type="submit"
                disabled={submitting}
                className="inline-flex min-h-[54px] w-full items-center justify-center gap-2 rounded-xl bg-sky-600 px-5 py-3.5 text-base font-semibold text-white shadow-sm transition-all duration-150 hover:bg-sky-500 active:scale-[0.985] disabled:opacity-60 disabled:cursor-not-allowed focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-400"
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
            <ul className="mt-3 space-y-2.5 text-xs sm:text-sm text-slate-300 leading-relaxed">
              <li>Share the portal name, exact error, or suspicious link domain without personal details.</li>
              <li>Urgent issues such as data leaks, payment fraud, or ransomware are prioritized immediately.</li>
              <li>Security analysts inspect submissions in the triage console before taking any action.</li>
            </ul>
            <div className="mt-4 pt-4 border-t border-slate-800/80 flex items-center justify-between gap-3">
              <span className="text-xs text-slate-300">Authorized SOC personnel</span>
              <Link
                to="/analyst"
                className="inline-flex min-h-[48px] items-center gap-1.5 text-xs sm:text-sm font-semibold text-sky-400 hover:text-sky-300 transition-colors whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-400 rounded-md px-1"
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
