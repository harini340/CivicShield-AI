import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Shield } from 'lucide-react';
import { PWAInstallButton } from './PWAInstallButton';

interface TopNavProps {
  isAuthenticated?: boolean;
  onLogout?: () => void;
}

export const TopNav: React.FC<TopNavProps> = ({ isAuthenticated, onLogout }) => {
  const location = useLocation();
  const isAnalystRoute = location.pathname.startsWith('/analyst');

  return (
    <header className="sticky top-0 z-30 border-b border-slate-800/90 bg-[#070B12]/90 backdrop-blur-md">
      <div className="mx-auto flex h-14 max-w-6xl items-center justify-between gap-4 px-4 sm:px-6">
        <Link
          to="/"
          className="inline-flex min-h-[44px] items-center gap-2 text-base font-bold tracking-tight text-slate-100 whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-400 rounded-md"
        >
          <Shield className="h-5 w-5 text-sky-400 shrink-0" aria-hidden="true" />
          <span className="font-display">CivicShield Reports</span>
        </Link>

        <nav aria-label="Primary" className="flex items-center gap-2 sm:gap-4 shrink-0">
          {isAnalystRoute ? (
            <Link
              to="/"
              className="inline-flex min-h-[44px] items-center px-2 text-xs sm:text-sm font-medium text-slate-300 hover:text-white transition-colors whitespace-nowrap shrink-0"
            >
              Report form
            </Link>
          ) : (
            <Link
              to="/analyst"
              className="inline-flex min-h-[44px] items-center px-2 text-xs sm:text-sm font-medium text-sky-400 hover:text-sky-300 transition-colors whitespace-nowrap shrink-0"
            >
              Analyst login
            </Link>
          )}

          {isAnalystRoute && isAuthenticated && onLogout ? (
            <button
              type="button"
              onClick={onLogout}
              className="inline-flex min-h-[44px] items-center rounded-lg border border-slate-700 bg-slate-800/80 px-3.5 py-2 text-xs font-semibold text-slate-100 hover:bg-slate-700 transition-colors whitespace-nowrap shrink-0"
            >
              Logout
            </button>
          ) : (
            <PWAInstallButton />
          )}
        </nav>
      </div>
    </header>
  );
};
