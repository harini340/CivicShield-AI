import React from 'react';

interface RiskGaugeProps {
  score: number | null;
}

export const RiskGauge: React.FC<RiskGaugeProps> = ({ score }) => {
  const clamped = typeof score === 'number' && !Number.isNaN(score) ? Math.max(0, Math.min(100, Math.round(score))) : 0;
  const radius = 54;
  const circumference = Math.PI * radius;
  const offset = circumference * (1 - clamped / 100);

  let strokeColor = '#10B981'; // emerald
  let bandLabel = 'Low risk';
  let textColor = 'text-emerald-400';

  if (clamped >= 70) {
    strokeColor = '#EF4444'; // crimson
    bandLabel = 'High risk';
    textColor = 'text-red-400';
  } else if (clamped >= 40) {
    strokeColor = '#F59E0B'; // amber
    bandLabel = 'Moderate risk';
    textColor = 'text-amber-400';
  }

  return (
    <div className="flex flex-col items-center justify-center py-2">
      <div className="relative w-40 h-24 flex items-end justify-center">
        <svg viewBox="0 0 140 82" className="w-full h-full overflow-visible" role="img" aria-label={`AI risk score ${clamped} out of 100, ${bandLabel}`}>
          <path
            d="M 16 70 A 54 54 0 0 1 124 70"
            fill="none"
            stroke="#1E293B"
            strokeWidth="12"
            strokeLinecap="round"
          />
          <path
            d="M 16 70 A 54 54 0 0 1 124 70"
            fill="none"
            stroke={strokeColor}
            strokeWidth="12"
            strokeLinecap="round"
            strokeDasharray={circumference}
            strokeDashoffset={offset}
            className="transition-[stroke-dashoffset] duration-500 ease-out"
          />
        </svg>
        <div className="absolute bottom-1 flex flex-col items-center">
          <span className="font-mono text-3xl font-bold tracking-tight text-slate-100 tabular-nums leading-none">
            {score === null || score === undefined ? '—' : clamped}
          </span>
          <span className="mt-1 text-[11px] font-medium text-slate-400 tabular-nums">/ 100</span>
        </div>
      </div>
      <span className={`mt-2 text-xs font-semibold ${textColor}`}>{bandLabel}</span>
    </div>
  );
};
