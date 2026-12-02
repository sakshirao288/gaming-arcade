import React, { useEffect, useState } from 'react';
import { X } from 'lucide-react';
import { ErrorBoundary } from './components/ErrorBoundary';
import { DashboardView } from './components/DashboardView';
import { DailyChallengesView } from './components/DailyChallengesView';
import { GameCabinetModal } from './components/GameCabinetModal';
import { Header, NavTab } from './components/Header';
import { LeaderboardView } from './components/LeaderboardView';
import { NotificationsDrawer } from './components/NotificationsDrawer';
import { OfflineIndicator } from './components/OfflineIndicator';
import { ProfileView } from './components/ProfileView';
import { ArcadeProvider, useArcade } from './context/ArcadeContext';
import { GAME_MAP } from './data/catalog';

const ArcadeShell: React.FC = () => {
  const { toasts, dismissToast, pendingSyncCount, markNotificationsRead } = useArcade();
  const [activeTab, setActiveTab] = useState<NavTab>('games');
  const [activeGameId, setActiveGameId] = useState<string | null>(null);
  const [challengeTarget, setChallengeTarget] = useState<number | null>(null);
  const [notificationsOpen, setNotificationsOpen] = useState(false);

  // Parse friend challenge deep links (?game=snake&challenge=150)
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const gId = params.get('game');
    const chal = params.get('challenge');
    if (gId && GAME_MAP[gId]) {
      setActiveGameId(gId);
      if (chal) {
        const parsed = Number(chal);
        if (Number.isFinite(parsed) && parsed > 0) setChallengeTarget(Math.round(parsed));
      }
    }
  }, []);

  const openNotifications = () => {
    setNotificationsOpen(true);
    markNotificationsRead();
  };

  const activeGame = activeGameId ? GAME_MAP[activeGameId] : null;

  return (
    <div className="min-h-screen flex flex-col bg-slate-50 text-slate-900 dark:bg-slate-950 dark:text-slate-100 transition-colors">
      <Header activeTab={activeTab} onSelectTab={setActiveTab} />

      <main className="flex-1 max-w-[1280px] w-full mx-auto px-4 sm:px-6 py-6 sm:py-8">
        {activeTab === 'games' && (
          <DashboardView
            onLaunchGame={(id) => {
              setChallengeTarget(null);
              setActiveGameId(id);
            }}
            onOpenNotifications={openNotifications}
            onGoToDaily={() => setActiveTab('daily')}
          />
        )}
        {activeTab === 'daily' && (
          <DailyChallengesView
            onLaunchGame={(id) => {
              setChallengeTarget(null);
              setActiveGameId(id);
            }}
          />
        )}
        {activeTab === 'leaderboard' && (
          <LeaderboardView
            onLaunchGame={(id) => {
              setChallengeTarget(null);
              setActiveGameId(id);
            }}
          />
        )}
        {activeTab === 'profile' && (
          <ProfileView
            onLaunchGame={(id) => {
              setChallengeTarget(null);
              setActiveGameId(id);
            }}
          />
        )}
      </main>

      <footer className="border-t border-slate-200 dark:border-slate-800 py-6 mt-12">
        <div className="max-w-[1280px] mx-auto px-4 sm:px-6 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-slate-500 dark:text-slate-400">
          <span>Kestrel Arcade · 24 Instant Browser Games</span>
          <div className="flex items-center gap-5">
            <button type="button" onClick={() => setActiveTab('games')} className="hover:text-slate-900 dark:hover:text-white">
              Games
            </button>
            <button type="button" onClick={() => setActiveTab('daily')} className="hover:text-slate-900 dark:hover:text-white">
              Daily Challenges
            </button>
            <button type="button" onClick={() => setActiveTab('leaderboard')} className="hover:text-slate-900 dark:hover:text-white">
              Leaderboard
            </button>
            <button type="button" onClick={() => setActiveTab('profile')} className="hover:text-slate-900 dark:hover:text-white">
              Profile &amp; Badges
            </button>
          </div>
        </div>
      </footer>

      {activeGame && (
        <GameCabinetModal
          game={activeGame}
          challengeTarget={challengeTarget}
          onClose={() => {
            setActiveGameId(null);
            setChallengeTarget(null);
            if (window.location.search) {
              window.history.replaceState({}, '', window.location.pathname);
            }
          }}
        />
      )}

      <NotificationsDrawer
        open={notificationsOpen}
        onClose={() => setNotificationsOpen(false)}
        onLaunchGame={(id) => setActiveGameId(id)}
      />

      <OfflineIndicator pendingCount={pendingSyncCount} />

      {/* Live Toast Notifications */}
      <div className="fixed bottom-4 right-4 z-50 flex flex-col gap-2 max-w-xs w-full pointer-events-none">
        {toasts.map((toast) => (
          <div
            key={toast.id}
            className="pointer-events-auto rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 p-3.5 shadow-lg flex items-start justify-between gap-3"
          >
            <div className="min-w-0">
              <div
                className={`text-xs font-bold ${
                  toast.tone === 'amber'
                    ? 'text-amber-600 dark:text-amber-400'
                    : toast.tone === 'success'
                    ? 'text-emerald-600 dark:text-emerald-400'
                    : 'text-blue-600 dark:text-blue-400'
                }`}
              >
                {toast.title}
              </div>
              <p className="mt-0.5 text-xs text-slate-600 dark:text-slate-300 leading-snug">
                {toast.detail}
              </p>
            </div>
            <button
              type="button"
              onClick={() => dismissToast(toast.id)}
              className="p-1 text-slate-400 hover:text-slate-700 dark:hover:text-slate-200"
              aria-label="Dismiss notification"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </div>
        ))}
      </div>
    </div>
  );
};

export default function App() {
  return (
    <ErrorBoundary>
      <ArcadeProvider>
        <ArcadeShell />
      </ArcadeProvider>
    </ErrorBoundary>
  );
}
