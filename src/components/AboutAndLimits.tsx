import React from 'react';
import { Info } from 'lucide-react';

export const AboutAndLimits: React.FC = () => {
  return (
    <section
      aria-labelledby="about-limits-heading"
      className="rounded-xl border border-slate-800/90 bg-[#0B111C] p-4 sm:p-5"
    >
      <div className="flex items-center gap-2 text-slate-200">
        <Info className="h-4 w-4 shrink-0 text-sky-400" aria-hidden="true" />
        <h2 id="about-limits-heading" className="text-sm font-semibold">
          About and limits
        </h2>
      </div>
      <ul className="mt-3 grid grid-cols-1 sm:grid-cols-2 gap-x-6 gap-y-2 text-xs leading-relaxed text-slate-400">
        <li>
          <strong className="font-medium text-slate-300">Demo application:</strong> Built for demonstration and civic triage workflow testing.
        </li>
        <li>
          <strong className="font-medium text-slate-300">Unverified submissions:</strong> Public reports are not verified before appearing in the queue.
        </li>
        <li>
          <strong className="font-medium text-slate-300">AI analysis can be wrong:</strong> Automated scores and suggestions require human verification.
        </li>
        <li>
          <strong className="font-medium text-slate-300">No automatic blocking:</strong> Submissions do not automatically suspend accounts, domains, or portals.
        </li>
      </ul>
    </section>
  );
};
