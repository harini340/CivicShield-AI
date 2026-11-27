import React, { useCallback, useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import type { Session } from '@supabase/supabase-js';
import {
  AlertCircle,
  AlertTriangle,
  ArrowLeft,
  Check,
  ChevronRight,
  Clock,
  RefreshCw,
} from 'lucide-react';
import { AboutAndLimits } from '../components/AboutAndLimits';
import { AnalystLogin } from '../components/AnalystLogin';
import { CategoryLabel, PriorityBadge, StatusLabel } from '../components/PriorityBadge';
import { RiskGauge } from '../components/RiskGauge';
import { supabase } from '../lib/supabase';
import {
  getEffectivePriority,
  hasAiAnalysis,
  PRIORITY_LEVELS,
  REPORT_STATUSES,
  type PriorityLevel,
  type ReportRow,
  type ReportStatus,
} from '../types/report';

interface ExamineAlertPageProps {
  session: Session | null;
  authLoading: boolean;
}

export const ExamineAlertPage: React.FC<ExamineAlertPageProps> = ({
  session,
  authLoading,
}) => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();

  const [report, setReport] = useState<ReportRow | null>(null);
  const [relatedReports, setRelatedReports] = useState<ReportRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [savingAction, setSavingAction] = useState(false);
  const [saveNotice, setSaveNotice] = useState<string | null>(null);
  const [aiTimedOut, setAiTimedOut] = useState(false);

  const loadReport = useCallback(async () => {
    if (!supabase || !session || !id) return;
    const { data, error: fetchError } = await supabase
      .from('reports')
      .select('*')
      .eq('id', id)
      .single();

    if (fetchError) {
      setError(fetchError.message || 'Could not load this report.');
      setLoading(false);
      return;
    }

    const loaded = data as ReportRow;
    setReport(loaded);
    setError(null);
    setLoading(false);

    // Fetch other reports with the same service in the last 60 minutes
    const sixtyMinutesAgoIso = new Date(Date.now() - 60 * 60 * 1000).toISOString();
    const { data: relatedData } = await supabase
      .from('reports')
      .select('*')
      .eq('service', loaded.service)
      .neq('id', loaded.id)
      .gte('created_at', sixtyMinutesAgoIso)
      .order('created_at', { ascending: false });

    if (relatedData) {
      setRelatedReports(relatedData as ReportRow[]);
    }
  }, [id, session]);

  useEffect(() => {
    if (!session || !supabase || !id) {
      setLoading(false);
      return;
    }

    const client = supabase;
    setLoading(true);
    setAiTimedOut(false);
    setSaveNotice(null);
    void loadReport();

    const channel = client
      .channel(`report-examine-${id}`)
      .on(
        'postgres_changes',
        { event: 'UPDATE', schema: 'public', table: 'reports', filter: `id=eq.${id}` },
        (payload) => {
          setReport(payload.new as ReportRow);
        }
      )
      .subscribe();

    return () => {
      void client.removeChannel(channel);
    };
  }, [id, session, loadReport]);

  // Automatic refresh while AI analysis is pending, stopping after 60 seconds
  const aiReady = report ? hasAiAnalysis(report) : false;

  useEffect(() => {
    if (!session || !report || aiReady || aiTimedOut) return;

    const pollInterval = window.setInterval(() => {
      void loadReport();
    }, 4000);

    const timeoutHandle = window.setTimeout(() => {
      setAiTimedOut(true);
    }, 60000);

    return () => {
      window.clearInterval(pollInterval);
      window.clearTimeout(timeoutHandle);
    };
  }, [session, report?.id, aiReady, aiTimedOut, loadReport]);

  const updateReportFields = async (updates: Partial<ReportRow>, notice: string) => {
    if (!supabase || !report) return;
    setSavingAction(true);
    setError(null);
    setSaveNotice(null);

    const { data, error: updateError } = await supabase
      .from('reports')
      .update(updates)
      .eq('id', report.id)
      .select('*')
      .single();

    if (updateError) {
      setError(updateError.message || 'Failed to update report.');
    } else if (data) {
      setReport(data as ReportRow);
      setSaveNotice(notice);
    }
    setSavingAction(false);
  };

  if (authLoading) {
    return (
      <main className="mx-auto w-full max-w-5xl px-4 py-8 sm:px-6">
        <div className="h-40 rounded-2xl border border-slate-800 bg-[#0F1622] animate-pulse" />
      </main>
    );
  }

  if (!session) {
    return <AnalystLogin />;
  }

  return (
    <main className="mx-auto w-full max-w-5xl px-4 py-6 sm:px-6 sm:py-8 space-y-6">
      <div>
        <button
          type="button"
          onClick={() => navigate('/analyst')}
          className="inline-flex min-h-[44px] items-center gap-2 rounded-xl border border-slate-800 bg-[#0F1622] px-3.5 py-2 text-xs sm:text-sm font-medium text-slate-200 hover:bg-slate-800 transition-colors"
        >
          <ArrowLeft className="h-4 w-4 shrink-0" aria-hidden="true" />
          <span>Back to dashboard</span>
        </button>
      </div>

      {error && (
        <div
          role="alert"
          className="flex items-start gap-3 rounded-xl border border-red-500/40 bg-red-950/50 p-4 text-sm text-red-200"
        >
          <AlertCircle className="h-5 w-5 shrink-0 text-red-400 mt-0.5" aria-hidden="true" />
          <span className="break-words">{error}</span>
        </div>
      )}

      {loading ? (
        <div className="space-y-4">
          <div className="h-44 rounded-2xl border border-slate-800 bg-[#0F1622] animate-pulse" />
          <div className="h-60 rounded-2xl border border-slate-800 bg-[#0F1622] animate-pulse" />
        </div>
      ) : !report ? (
        <div className="rounded-2xl border border-slate-800 bg-[#0F1622] p-8 text-center">
          <p className="text-base font-semibold text-slate-100">Report not found</p>
          <p className="mt-1 text-sm text-slate-400">
            This report may have been removed or you may not have permission to view it.
          </p>
        </div>
      ) : (
        <>
          {/* Header & Original Report */}
          <section className="rounded-2xl border border-slate-800 bg-[#0F1622] p-4 sm:p-6 space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-3">
              <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-slate-300">
                  <span className="font-semibold text-sky-300">{report.service}</span>
                  <span aria-hidden="true">·</span>
                  <span className="font-mono tabular-nums">
                    {new Date(report.created_at).toLocaleString()}
                  </span>
                </div>
                <h1 className="mt-1.5 text-xl sm:text-2xl font-bold tracking-tight text-slate-100">
                  Examine alert
                </h1>
                <div className="mt-1.5">
                  <CategoryLabel category={report.category} />
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-2.5 shrink-0">
                <PriorityBadge priority={getEffectivePriority(report)} />
                <StatusLabel status={report.status || 'New'} />
              </div>
            </div>

            <div className="border-t border-slate-800/80 pt-4 space-y-3">
              <div className="flex flex-wrap items-center gap-x-6 gap-y-2 text-xs sm:text-sm">
                <div>
                  <span className="text-slate-400">User severity: </span>
                  <span className="font-mono font-bold text-slate-100 tabular-nums">
                    {report.severity} / 5
                  </span>
                </div>
                <div>
                  <span className="text-slate-400">Initial priority: </span>
                  <span className="font-semibold text-slate-200">{report.priority}</span>
                </div>
                {report.analyst_decision && (
                  <div>
                    <span className="text-slate-400">Analyst decision: </span>
                    <span className="font-semibold text-sky-300">
                      {report.analyst_decision === 'agree'
                        ? 'Agreed with triage'
                        : `Changed to ${report.analyst_priority}`}
                    </span>
                  </div>
                )}
              </div>

              <div className="rounded-xl border border-slate-800 bg-[#070B12] p-4">
                <p className="text-xs font-medium text-slate-400 mb-1.5">Original report text</p>
                <p className="text-sm sm:text-base text-slate-100 whitespace-pre-wrap break-words leading-relaxed">
                  {report.description}
                </p>
              </div>
            </div>
          </section>

          {/* AI Analysis Section */}
          <section
            aria-labelledby="ai-analysis-heading"
            className="rounded-2xl border border-slate-800 bg-[#0F1622] p-4 sm:p-6 space-y-5"
          >
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
              <h2 id="ai-analysis-heading" className="text-base sm:text-lg font-bold text-slate-100">
                Automated AI analysis
              </h2>
              <div className="inline-flex items-center gap-2 rounded-lg border border-amber-500/40 bg-amber-500/10 px-3 py-1.5 text-xs font-semibold text-amber-200 self-start sm:self-auto">
                <AlertTriangle className="h-3.5 w-3.5 shrink-0 text-amber-400" aria-hidden="true" />
                <span>AI-generated. Check before acting.</span>
              </div>
            </div>

            {!aiReady ? (
              <div className="rounded-xl border border-slate-800 bg-[#070B12] p-6 text-center space-y-3">
                {aiTimedOut ? (
                  <>
                    <p className="text-sm font-semibold text-slate-200">
                      AI analysis unavailable
                    </p>
                    <p className="text-xs text-slate-400 max-w-md mx-auto">
                      No AI enrichment was received after 60 seconds. You can still triage this alert manually below.
                    </p>
                    <button
                      type="button"
                      onClick={() => {
                        setAiTimedOut(false);
                        void loadReport();
                      }}
                      className="inline-flex min-h-[44px] items-center gap-2 rounded-xl border border-slate-700 bg-slate-800 px-4 py-2 text-xs font-semibold text-slate-100 hover:bg-slate-700 transition-colors"
                    >
                      <RefreshCw className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>Check again</span>
                    </button>
                  </>
                ) : (
                  <>
                    <div className="inline-flex items-center justify-center gap-2 text-sky-400">
                      <RefreshCw className="h-4 w-4 animate-spin" aria-hidden="true" />
                      <span className="text-sm font-semibold text-slate-200">
                        AI analysis pending...
                      </span>
                    </div>
                    <p className="text-xs text-slate-400">
                      Waiting for the server analysis function. This screen refreshes automatically.
                    </p>
                  </>
                )}
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-12 gap-5 items-start">
                <div className="md:col-span-4 rounded-xl border border-slate-800 bg-[#070B12] p-4 flex flex-col items-center">
                  <span className="text-xs font-medium text-slate-400 mb-1">AI risk score</span>
                  <RiskGauge score={report.ai_risk_score} />
                </div>

                <div className="md:col-span-8 space-y-4">
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                    <div className="rounded-xl border border-slate-800 bg-[#070B12] p-3.5">
                      <p className="text-xs text-slate-400">AI category</p>
                      <p className="mt-1 text-sm font-semibold text-slate-100 break-words">
                        {report.ai_category || '—'}
                      </p>
                    </div>
                    <div className="rounded-xl border border-slate-800 bg-[#070B12] p-3.5">
                      <p className="text-xs text-slate-400">AI priority</p>
                      <div className="mt-1.5">
                        {report.ai_priority ? (
                          <PriorityBadge priority={report.ai_priority} />
                        ) : (
                          <span className="text-sm text-slate-300">—</span>
                        )}
                      </div>
                    </div>
                    <div className="rounded-xl border border-slate-800 bg-[#070B12] p-3.5">
                      <p className="text-xs text-slate-400">AI confidence</p>
                      <p className="mt-1 font-mono text-sm font-semibold text-slate-100 tabular-nums">
                        {report.ai_confidence !== null && report.ai_confidence !== undefined
                          ? typeof report.ai_confidence === 'number' && report.ai_confidence <= 1
                            ? `${Math.round(report.ai_confidence * 100)}%`
                            : `${report.ai_confidence}`
                          : '—'}
                      </p>
                    </div>
                  </div>

                  {Array.isArray(report.ai_indicators) && report.ai_indicators.length > 0 && (
                    <div>
                      <p className="text-xs font-medium text-slate-400 mb-2">Detected indicators</p>
                      <div className="flex flex-wrap gap-2">
                        {report.ai_indicators.map((indicator, idx) => (
                          <span
                            key={`${indicator}-${idx}`}
                            className="inline-flex items-center rounded-lg border border-sky-500/30 bg-sky-500/10 px-2.5 py-1 font-mono text-xs text-sky-200 break-all"
                          >
                            {indicator}
                          </span>
                        ))}
                      </div>
                    </div>
                  )}

                  {report.ai_explanation && (
                    <div className="rounded-xl border border-slate-800 bg-[#070B12] p-3.5">
                      <p className="text-xs font-medium text-slate-400 mb-1">Explanation</p>
                      <p className="text-sm text-slate-200 leading-relaxed whitespace-pre-wrap break-words">
                        {report.ai_explanation}
                      </p>
                    </div>
                  )}

                  {report.ai_action && (
                    <div className="rounded-xl border border-slate-800 bg-[#070B12] p-3.5">
                      <p className="text-xs font-medium text-slate-400 mb-1">Suggested action</p>
                      <p className="text-sm text-slate-200 leading-relaxed whitespace-pre-wrap break-words">
                        {report.ai_action}
                      </p>
                    </div>
                  )}
                </div>
              </div>
            )}
          </section>

          {/* Analyst Controls */}
          <section
            aria-labelledby="analyst-actions-heading"
            className="rounded-2xl border border-slate-800 bg-[#0F1622] p-4 sm:p-6 space-y-4"
          >
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 id="analyst-actions-heading" className="text-base font-bold text-slate-100">
                Analyst decision & status
              </h2>
              {saveNotice && (
                <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-400">
                  <Check className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>{saveNotice}</span>
                </span>
              )}
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 items-end">
              {/* Agree button */}
              <div>
                <p className="text-xs font-medium text-slate-400 mb-2">Confirm triage</p>
                <button
                  type="button"
                  disabled={savingAction}
                  onClick={() =>
                    void updateReportFields(
                      { analyst_decision: 'agree' },
                      'Decision saved: Agree'
                    )
                  }
                  className={`inline-flex min-h-[48px] w-full items-center justify-center gap-2 rounded-xl border px-4 py-2.5 text-sm font-semibold transition-colors disabled:opacity-60 ${
                    report.analyst_decision === 'agree'
                      ? 'border-emerald-500 bg-emerald-500/20 text-emerald-200'
                      : 'border-slate-700 bg-[#070B12] text-slate-100 hover:bg-slate-800'
                  }`}
                >
                  <Check className="h-4 w-4 shrink-0" aria-hidden="true" />
                  <span>Agree</span>
                </button>
              </div>

              {/* Change priority */}
              <div>
                <p className="text-xs font-medium text-slate-400 mb-2">Change priority</p>
                <div className="grid grid-cols-3 gap-2">
                  {PRIORITY_LEVELS.map((level: PriorityLevel) => {
                    const isSelected =
                      report.analyst_decision === 'changed' && report.analyst_priority === level;
                    return (
                      <button
                        key={level}
                        type="button"
                        disabled={savingAction}
                        onClick={() =>
                          void updateReportFields(
                            { analyst_decision: 'changed', analyst_priority: level },
                            `Priority set to ${level}`
                          )
                        }
                        className={`min-h-[48px] rounded-xl border px-2 py-2 text-xs sm:text-sm font-semibold transition-colors disabled:opacity-60 ${
                          isSelected
                            ? 'border-sky-500 bg-sky-500/20 text-sky-200'
                            : 'border-slate-700 bg-[#070B12] text-slate-300 hover:bg-slate-800'
                        }`}
                      >
                        {level}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Status dropdown */}
              <div>
                <label
                  htmlFor="alert-status-select"
                  className="block text-xs font-medium text-slate-400 mb-2"
                >
                  Status
                </label>
                <select
                  id="alert-status-select"
                  disabled={savingAction}
                  value={report.status || 'New'}
                  onChange={(e) =>
                    void updateReportFields(
                      { status: e.target.value as ReportStatus },
                      `Status updated to ${e.target.value}`
                    )
                  }
                  className="w-full min-h-[48px] rounded-xl border border-slate-700 bg-[#070B12] px-3.5 py-2.5 text-sm font-medium text-slate-100 focus:border-sky-500 focus:outline-none focus:ring-2 focus:ring-sky-500/30 disabled:opacity-60"
                >
                  {REPORT_STATUSES.map((statusOption) => (
                    <option key={statusOption} value={statusOption}>
                      {statusOption}
                    </option>
                  ))}
                </select>
              </div>
            </div>
          </section>

          {/* Possible related reports */}
          <section
            aria-labelledby="related-reports-heading"
            className="rounded-2xl border border-slate-800 bg-[#0F1622] p-4 sm:p-6 space-y-3"
          >
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <Clock className="h-4 w-4 text-sky-400 shrink-0" aria-hidden="true" />
                <h2 id="related-reports-heading" className="text-sm sm:text-base font-bold text-slate-100">
                  Possible related reports
                </h2>
              </div>
              <span className="text-xs text-slate-400">Same service · last 60 min</span>
            </div>

            {relatedReports.length === 0 ? (
              <p className="text-xs sm:text-sm text-slate-400 py-2">
                No other reports for <span className="text-slate-300 font-medium">{report.service}</span> in the last 60 minutes.
              </p>
            ) : (
              <ul className="space-y-2">
                {relatedReports.map((rel) => (
                  <li key={rel.id}>
                    <button
                      type="button"
                      onClick={() => navigate(`/analyst/report/${rel.id}`)}
                      className="w-full min-h-[60px] rounded-xl border border-slate-800 bg-[#070B12] p-3.5 text-left hover:border-slate-700 hover:bg-slate-900 transition-colors flex items-center justify-between gap-3"
                    >
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center gap-2 text-xs text-slate-400">
                          <span className="font-mono tabular-nums text-slate-300">
                            {new Date(rel.created_at).toLocaleTimeString([], {
                              hour: '2-digit',
                              minute: '2-digit',
                            })}
                          </span>
                          <span aria-hidden="true">·</span>
                          <span className="truncate">{rel.category}</span>
                        </div>
                        <p className="mt-1 text-xs sm:text-sm text-slate-200 truncate">
                          {rel.description}
                        </p>
                      </div>
                      <div className="flex items-center gap-2 shrink-0">
                        <PriorityBadge priority={getEffectivePriority(rel)} />
                        <ChevronRight className="h-4 w-4 text-slate-500" aria-hidden="true" />
                      </div>
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </section>
        </>
      )}

      <AboutAndLimits />
    </main>
  );
};
