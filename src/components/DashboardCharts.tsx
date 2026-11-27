import React from 'react';
import {
  ALL_CATEGORY_ITEMS,
  getCategoryMeta,
  getEffectivePriority,
  PRIORITY_LEVELS,
  type ReportRow,
} from '../types/report';

interface DashboardChartsProps {
  reports: ReportRow[];
}

export const DashboardCharts: React.FC<DashboardChartsProps> = ({ reports }) => {
  const total = reports.length;

  const knownValues = new Set<string>(ALL_CATEGORY_ITEMS.map((c) => c.value));

  const categoryCounts = ALL_CATEGORY_ITEMS.map((item) => ({
    label: item.value,
    colorBar: item.colorBar,
    colorText: item.colorText,
    count: reports.filter((r) => r.category === item.value).length,
  }));

  const extraCategories = Array.from(
    new Set(reports.map((r) => r.category).filter((c) => !knownValues.has(c)))
  ).map((category) => {
    const meta = getCategoryMeta(category);
    return {
      label: category,
      colorBar: meta.colorBar,
      colorText: meta.colorText,
      count: reports.filter((r) => r.category === category).length,
    };
  });

  // Sort active categories first (or show all categories with counts, highest count first while keeping stable order for zeros)
  const allCategories = [...categoryCounts, ...extraCategories].sort((a, b) => b.count - a.count);
  const maxCategoryCount = Math.max(1, ...allCategories.map((c) => c.count));

  const priorityColors: Record<string, { bar: string; text: string }> = {
    High: { bar: 'bg-red-500', text: 'text-red-300' },
    Medium: { bar: 'bg-amber-500', text: 'text-amber-300' },
    Low: { bar: 'bg-emerald-500', text: 'text-emerald-300' },
  };

  const priorityCounts = PRIORITY_LEVELS.map((priority) => ({
    label: priority,
    count: reports.filter((r) => getEffectivePriority(r) === priority).length,
  }));
  const maxPriorityCount = Math.max(1, ...priorityCounts.map((p) => p.count));

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
      <section
        aria-label="Reports by category"
        className="rounded-xl border border-slate-800 bg-[#0F1622] p-4 sm:p-5"
      >
        <div className="flex items-baseline justify-between gap-2 mb-4">
          <h2 className="text-sm font-semibold text-slate-100">Reports by category</h2>
          <span className="font-mono text-xs text-slate-300 tabular-nums">{total} total</span>
        </div>

        <div className="space-y-3">
          {allCategories.map((item) => {
            const pct = total > 0 ? Math.round((item.count / total) * 100) : 0;
            const barWidth =
              item.count > 0 ? Math.max(4, Math.round((item.count / maxCategoryCount) * 100)) : 0;
            return (
              <div key={item.label} className="space-y-1">
                <div className="flex items-center justify-between gap-2 text-xs">
                  <span className={`font-medium truncate ${item.count > 0 ? item.colorText : 'text-slate-400'}`}>
                    {item.label}
                  </span>
                  <span className="font-mono text-slate-200 tabular-nums shrink-0">
                    {item.count} <span className="text-slate-400">({pct}%)</span>
                  </span>
                </div>
                <div className="h-2 w-full rounded-full bg-slate-800/90 overflow-hidden">
                  <div
                    className={`h-full rounded-full ${item.colorBar} transition-all duration-300`}
                    style={{ width: `${barWidth}%` }}
                  />
                </div>
              </div>
            );
          })}
        </div>
      </section>

      <section
        aria-label="Reports by priority"
        className="rounded-xl border border-slate-800 bg-[#0F1622] p-4 sm:p-5"
      >
        <div className="flex items-baseline justify-between gap-2 mb-4">
          <h2 className="text-sm font-semibold text-slate-100">Reports by priority</h2>
          <span className="text-xs text-slate-300">Effective triage</span>
        </div>

        <div className="space-y-3.5">
          {priorityCounts.map((item) => {
            const pct = total > 0 ? Math.round((item.count / total) * 100) : 0;
            const barWidth =
              item.count > 0 ? Math.max(4, Math.round((item.count / maxPriorityCount) * 100)) : 0;
            const style = priorityColors[item.label] || { bar: 'bg-sky-500', text: 'text-slate-300' };
            return (
              <div key={item.label} className="space-y-1.5">
                <div className="flex items-center justify-between gap-2 text-xs">
                  <span className={`font-semibold ${style.text}`}>{item.label}</span>
                  <span className="font-mono text-slate-200 tabular-nums shrink-0">
                    {item.count} <span className="text-slate-400">({pct}%)</span>
                  </span>
                </div>
                <div className="h-2.5 w-full rounded-full bg-slate-800/90 overflow-hidden">
                  <div
                    className={`h-full rounded-full ${style.bar} transition-all duration-300`}
                    style={{ width: `${barWidth}%` }}
                  />
                </div>
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
};
