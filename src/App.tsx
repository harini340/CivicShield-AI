import { useEffect, useState } from 'react';
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import type { Session } from '@supabase/supabase-js';
import { OfflineIndicator } from './components/OfflineIndicator';
import { TopNav } from './components/TopNav';
import { supabase } from './lib/supabase';
import { AnalystDashboardPage } from './pages/AnalystDashboardPage';
import { ExamineAlertPage } from './pages/ExamineAlertPage';
import { ReportPage } from './pages/ReportPage';

export default function App() {
  const [session, setSession] = useState<Session | null>(null);
  const [authLoading, setAuthLoading] = useState(true);

  useEffect(() => {
    if (!supabase) {
      setAuthLoading(false);
      return;
    }

    let mounted = true;
    void supabase.auth.getSession().then(({ data }) => {
      if (mounted) {
        setSession(data.session ?? null);
        setAuthLoading(false);
      }
    });

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, nextSession) => {
      if (mounted) {
        setSession(nextSession);
        setAuthLoading(false);
      }
    });

    return () => {
      mounted = false;
      subscription.unsubscribe();
    };
  }, []);

  const handleLogout = async () => {
    if (!supabase) return;
    await supabase.auth.signOut();
    setSession(null);
  };

  return (
    <BrowserRouter>
      <div className="min-h-screen bg-[#070B12] text-slate-100 flex flex-col overflow-x-hidden">
        <TopNav isAuthenticated={Boolean(session)} onLogout={() => void handleLogout()} />
        <div className="flex-1">
          <Routes>
            <Route path="/" element={<ReportPage />} />
            <Route
              path="/analyst"
              element={<AnalystDashboardPage session={session} authLoading={authLoading} />}
            />
            <Route
              path="/analyst/report/:id"
              element={<ExamineAlertPage session={session} authLoading={authLoading} />}
            />
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </div>
        <OfflineIndicator />
      </div>
    </BrowserRouter>
  );
}
