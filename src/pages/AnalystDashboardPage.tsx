import React, { useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import type { Session } from '@supabase/supabase-js';
import { AlertCircle, ChevronRight, RefreshCw } from 'lucide-react';
import { AboutAndLimits } from '../components/AboutAndLimits';
import { AnalystLogin } from '../components/AnalystLogin';
import { DashboardCharts } from '../components/DashboardCharts';
import { PriorityBadge, StatusLabel } from '../components/PriorityBadge';
import { supabase } from '../lib/supabase';
import {
  getEffectivePriority,
  hasAiAnalysis,
  PRIORITY_LEVELS,
  REPORT_STATUSES,
  type ReportRow,
} from '../types/report';

interface AnalystDashboardPageProps {
  session: Session | null;
  authLoading: boolean;
}

function formatReportTime(iso: string): string {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return '—';
  const now = new Date();
  const sameDay =
    date.getFullYear() === now.getFullYear() &&
    date.getMonth() === now.getMonth() &&
    date.getDate() === now.getDate();

  if (sameDay) {
    return date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  }
  return date.toLocaleDateString([], { month: 'short', day: 'numeric' }) + ' ' + date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
}

export const AnalystDashboardPage: React.FC<AnalystDashboardPageProps> = ({
  session,
  authLoading,
}) => {
  const navigate = useNavigate();
  const [reports, setReports] = useState<ReportRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [priorityFilter, setPriorityFilter] = useState<string>('All');
  const [statusFilter, setStatusFilter] = useState<string>('All');

  const fetchReports = async () => {
    if (!supabase || !session) return;
    setError(null);
    const { data, error: fetchError } = await supabase
      .from('reports')
      .select('*')
      .order('created_at', { ascending: false });

    if (fetchError) {
      setError(fetchError.message || 'Failed to load reports.');
    } else if (data) {
      setReports(data as ReportRow[]);
    }
    setLoading(false);
  };

  useEffect(() => {
    if (!session || !supabase) {
      setLoading(false);
      return;
    }

    const client = supabase;
    setLoading(true);
    void fetchReports();

    const channel = client
      .channel('reports-realtime-dashboard')
      .on(
        'postgres_changes',
        { event: 'INSERT', schema: 'public', table: 'reports' },
        (payload) => {
          const inserted = payload.new as ReportRow;
          setReports((prev) => {
            if (prev.some((r) => r.id === inserted.id)) return prev;
            return [inserted, ...prev].sort(
              (a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime()
            );
          });
        }
      )
      .on(
        'postgres_changes',
        { event: 'UPDATE', schema: 'public', table: 'reports' },
        (payload) => {
          const updated = payload.new as ReportRow;
          setReports((prev) => {
            const exists = prev.some((r) => r.id === updated.id);
            if (!exists) return [updated, ...prev];
            return prev.map((r) => (r.id === updated.id ? updated : r));
          });
        }
      )
      .subscribe();

    return () => {
      void client.removeChannel(channel);
    };
  }, [session]);

  const metrics = useMemo(() => {
    const startOfToday = new Date();
    startOfToday.setHours(0, 0, 0, 0);
    const todayTs = startOfToday.getTime();

    const totalReports = reports.length;
    const highPriorityCount = reports.filter((r) => getEffectivePriority(r) === 'High').length;
    const reportsTodayCount = reports.filter(
      (r) => new Date(r.created_at).getTime() >= todayTs
    ).length;
    const aiAnalysedCount = reports.filter((r) => hasAiAnalysis(r)).length;

    return {
      totalReports,
      highPriorityCount,
      reportsTodayCount,
      aiAnalysedCount,
    };
  }, [reports]);

  const filteredReports = useMemo(() => {
    return reports.filter((report) => {
      const effectivePriority = getEffectivePriority(report);
      const matchesPriority = priorityFilter === 'All' || effectivePriority === priorityFilter;
      const matchesStatus = statusFilter === 'All' || (report.status || 'New') === statusFilter;
      return matchesPriority && matchesStatus;
    });
  }, [reports, priorityFilter, statusFilter]);

  if (authLoading) {
    return (
      <main className="mx-auto w-full max-w-6xl px-4 py-8 sm:px-6">
        <div className="h-32 rounded-2xl border border-slate-800 bg-[#0F1622] animate-pulse" />
      </main>
    );
  }

  if (!session) {
    return <AnalystLogin />;
  }

  return (
    <main className="mx-auto w-full max-w-6xl px-4 py-6 sm:px-6 sm:py-8 space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div className="min-w-0">
          <h1 className="text-xl sm:text-2xl font-bold tracking-tight text-slate-100">
            Analyst triage dashboard
          </h1>
          <p className="mt-1 text-xs sm:text-sm text-slate-400 truncate">
            Signed in as <span className="font-mono text-slate-300">{session.user.email}</span>
          </p>
        </div>

        <button
          type="button"
          onClick={() => void fetchReports()}
          className="inline-flex min-h-[44px] items-center justify-center gap-2 self-start sm:self-auto rounded-xl border border-slate-700 bg-[#0F1622] px-4 py-2 text-xs font-semibold text-slate-200 hover:bg-slate-800 transition-colors whitespace-nowrap shrink-0"
        >
          <RefreshCw className="h-3.5 w-3.5" aria-hidden="true" />
          <span>Refresh queue</span>
        </button>
      </div>

      {error && (
        <div
          role="alert"
          className="flex items-start gap-3 rounded-xl border border-red-500/40 bg-red-950/50 p-3.5 text-sm text-red-200"
        >
          <AlertCircle className="h-5 w-5 shrink-0 text-red-400 mt-0.5" aria-hidden="true" />
          <span className="break-words">{error}</span>
        </div>
      )}

      {/* Top 4 KPI Cards */}
      <section aria-label="Summary metrics" className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
        <div className="rounded-xl border border-slate-800 bg-[#0F1622] p-4">
          <p className="text-xs font-medium text-slate-400">Total reports</p>
          <p className="mt-2 font-mono text-2xl sm:text-3xl font-bold text-slate-100 tabular-nums">
            {metrics.totalReports}
          </p>
        </div>
        <div className="rounded-xl border border-slate-800 bg-[#0F1622] p-4">
          <p className="text-xs font-medium text-slate-400">High priority</p>
          <p className="mt-2 font-mono text-2xl sm:text-3xl font-bold text-red-400 tabular-nums">
            {metrics.highPriorityCount}
          </p>
        </div>
        <div className="rounded-xl border border-slate-800 bg-[#0F1622] p-4">
          <p className="text-xs font-medium text-slate-400">Reports today</p>
          <p className="mt-2 font-mono text-2xl sm:text-3xl font-bold text-sky-400 tabular-nums">
            {metrics.reportsTodayCount}
          </p>
        </div>
        <div className="rounded-xl border border-slate-800 bg-[#0F1622] p-4">
          <p className="text-xs font-medium text-slate-400">AI-analysed</p>
          <p className="mt-2 font-mono text-2xl sm:text-3xl font-bold text-emerald-400 tabular-nums">
            {metrics.aiAnalysedCount}
          </p>
        </div>
      </section>

      {/* Two Charts */}
      <DashboardCharts reports={reports} />

      {/* Filters & Live Queue */}
      <section aria-label="Incoming reports" className="space-y-4">
        <div className="rounded-xl border border-slate-800 bg-[#0F1622] p-4 space-y-4">
          <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
            <div className="space-y-1.5">
              <span className="block text-xs font-medium text-slate-400">Priority filter</span>
              <div className="flex flex-wrap gap-1.5">
                {['All', ...PRIORITY_LEVELS].map((level) => {
                  const active = priorityFilter === level;
                  return (
                    <button
                      key={level}
                      type="button"
                      onClick={() => setPriorityFilter(level)}
                      className={`min-h-[44px] rounded-lg px-3.5 py-2 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
                        active
                          ? 'bg-sky-600 text-white'
                          : 'border border-slate-700/80 bg-[#070B12] text-slate-300 hover:bg-slate-800'
                      }`}
                    >
                      {level}
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="space-y-1.5">
              <span className="block text-xs font-medium text-slate-400">Status filter</span>
              <div className="flex flex-wrap gap-1.5">
                {['All', ...REPORT_STATUSES].map((status) => {
                  const active = statusFilter === status;
                  return (
                    <button
                      key={status}
                      type="button"
                      onClick={() => setStatusFilter(status)}
                      className={`min-h-[44px] rounded-lg px-3.5 py-2 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
                        active
                          ? 'bg-sky-600 text-white'
                          : 'border border-slate-700/80 bg-[#070B12] text-slate-300 hover:bg-slate-800'
                      }`}
                    >
                      {status}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        </div>

        <div className="flex items-center justify-between gap-2 px-1">
          <h2 className="text-sm font-semibold text-slate-200">Live alert feed</h2>
          <span className="font-mono text-xs text-slate-400 tabular-nums">
            {filteredReports.length} shown
          </span>
        </div>

        {loading ? (
          <div className="space-y-3">
            {[1, 2, 3].map((n) => (
              <div
                key={n}
                className="h-24 rounded-xl border border-slate-800 bg-[#0F1622] animate-pulse"
              />
            ))}
          </div>
        ) : filteredReports.length === 0 ? (
          <div className="rounded-xl border border-slate-800 bg-[#0F1622] p-8 text-center">
            <p className="text-sm font-medium text-slate-200">No reports match these filters</p>
            <p className="mt-1 text-xs text-slate-400">
              {reports.length === 0
                ? 'New public submissions will appear here automatically in real time.'
                : 'Try resetting the priority or status filters above.'}
            </p>
            {(priorityFilter !== 'All' || statusFilter !== 'All') && (
              <button
                type="button"
                onClick={() => {
                  setPriorityFilter('All');
                  setStatusFilter('All');
                }}
                className="mt-4 inline-flex min-h-[44px] items-center justify-center rounded-xl border border-slate-700 bg-slate-800 px-4 py-2 text-xs font-semibold text-slate-100 hover:bg-slate-700"
              >
                Reset filters
              </button>
            )}
          </div>
        ) : (
          <ul className="space-y-2.5">
            {filteredReports.map((report) => {
              const effectivePriority = getEffectivePriority(report);
              const status = report.status || 'New';
              return (
                <li key={report.id}>
                  <button
                    type="button"
                    onClick={() => navigate(`/analyst/report/${report.id}`)}
                    className="w-full min-h-[76px] rounded-xl border border-slate-800 bg-[#0F1622] p-4 text-left transition-colors hover:border-slate-700 hover:bg-[#131C2B] active:scale-[0.995] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-400"
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div className="min-w-0 flex-1">
                        <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-slate-400">
                          <span className="font-mono tabular-nums text-slate-300">
                            {formatReportTime(report.created_at)}
                          </span>
                          <span aria-hidden="true">·</span>
                          <span className="font-medium text-sky-300 truncate">
                            {report.service}
                          </span>
                        </div>
                        <p className="mt-1.5 text-sm sm:text-base font-semibold text-slate-100 truncate">
                          {report.category}
                        </p>
                        <div className="mt-2.5 flex flex-wrap items-center gap-3">
                          <PriorityBadge priority={effectivePriority} />
                          <StatusLabel status={status} />
                        </div>
                      </div>
                      <ChevronRight
                        className="h-5 w-5 shrink-0 text-slate-500 mt-1"
                        aria-hidden="true"
                      />
                    </div>
                  </button>
                </li>
              );
            })}
          </ul>
        )}
      </section>

      <AboutAndLimits />
    </main>
  );
};
