import React from 'react';
import { AlertTriangle, CheckCircle2, Clock, ShieldAlert, ShieldCheck } from 'lucide-react';
import { getCategoryMeta } from '../types/report';

interface PriorityBadgeProps {
  priority: string;
}

export const PriorityBadge: React.FC<PriorityBadgeProps> = ({ priority }) => {
  const normalized = priority === 'High' || priority === 'Medium' || priority === 'Low' ? priority : 'Low';

  if (normalized === 'High') {
    return (
      <span className="inline-flex items-center gap-1.5 rounded-md border border-red-500/35 bg-red-500/15 px-2.5 py-1 text-xs font-semibold text-red-300 whitespace-nowrap shrink-0">
        <ShieldAlert className="h-3.5 w-3.5 shrink-0 text-red-400" aria-hidden="true" />
        <span>High</span>
      </span>
    );
  }

  if (normalized === 'Medium') {
    return (
      <span className="inline-flex items-center gap-1.5 rounded-md border border-amber-500/35 bg-amber-500/15 px-2.5 py-1 text-xs font-semibold text-amber-300 whitespace-nowrap shrink-0">
        <AlertTriangle className="h-3.5 w-3.5 shrink-0 text-amber-400" aria-hidden="true" />
        <span>Medium</span>
      </span>
    );
  }

  return (
    <span className="inline-flex items-center gap-1.5 rounded-md border border-emerald-500/35 bg-emerald-500/15 px-2.5 py-1 text-xs font-semibold text-emerald-300 whitespace-nowrap shrink-0">
      <ShieldCheck className="h-3.5 w-3.5 shrink-0 text-emerald-400" aria-hidden="true" />
      <span>Low</span>
    </span>
  );
};

interface StatusLabelProps {
  status: string;
}

export const StatusLabel: React.FC<StatusLabelProps> = ({ status }) => {
  const normalized = status === 'Reviewing' || status === 'Resolved' ? status : 'New';

  if (normalized === 'Resolved') {
    return (
      <span className="inline-flex items-center gap-1.5 text-xs font-medium text-emerald-400 whitespace-nowrap shrink-0">
        <CheckCircle2 className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
        <span>Resolved</span>
      </span>
    );
  }

  if (normalized === 'Reviewing') {
    return (
      <span className="inline-flex items-center gap-1.5 text-xs font-medium text-sky-400 whitespace-nowrap shrink-0">
        <Clock className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
        <span>Reviewing</span>
      </span>
    );
  }

  return (
    <span className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-300 whitespace-nowrap shrink-0">
      <span className="h-1.5 w-1.5 rounded-full bg-slate-400" aria-hidden="true" />
      <span>New</span>
    </span>
  );
};

interface CategoryLabelProps {
  category: string;
}

export const CategoryLabel: React.FC<CategoryLabelProps> = ({ category }) => {
  const meta = getCategoryMeta(category);
  return (
    <span className={`inline-flex items-center gap-2 text-sm sm:text-base font-semibold ${meta.colorText} min-w-0`}>
      <span className={`h-2 w-2 rounded-full shrink-0 ${meta.colorDot}`} aria-hidden="true" />
      <span className="truncate">{category}</span>
    </span>
  );
};
