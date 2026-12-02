import React, { useEffect, useState } from 'react';
import { Calendar, CheckCircle2, Flame, Play } from 'lucide-react';
import { useArcade } from '../context/ArcadeContext';
import {
  CATEGORY_LABELS,
  GAME_MAP,
  getDailyChallengeForDate,
  getSecondsUntilNextUtcDay,
  getTodayUtcDateKey,
} from '../data/catalog';
import { GameThumbnail } from './GameThumbnail';

interface DailyChallengesViewProps {
  onLaunchGame: (gameId: string) => void;
}

function formatCountdown(totalSec: number): string {
  const h = Math.floor(totalSec / 3600);
  const m = Math.floor((totalSec % 3600) / 60);
  const s = totalSec % 60;
  return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
}

export const DailyChallengesView: React.FC<DailyChallengesViewProps> = ({ onLaunchGame }) => {
  const { completedDailyDates, completedBonusGamesToday, profile, scoresByGame } = useArcade();
  const [countdown, setCountdown] = useState(() => getSecondsUntilNextUtcDay());

  useEffect(() => {
    const id = window.setInterval(() => setCountdown(getSecondsUntilNextUtcDay()), 1000);
    return () => window.clearInterval(id);
  }, []);

  const todayKey = getTodayUtcDateKey();
  const daily = getDailyChallengeForDate(todayKey);
  const primaryGame = GAME_MAP[daily.primaryGameId];
  const primaryDone = completedDailyDates.includes(todayKey);

  return (
    <div className="space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-5 border-b border-slate-200 dark:border-slate-800">
        <div>
          <p className="text-xs font-semibold text-blue-600 dark:text-blue-400">
            Daily Rotation · {todayKey} UTC
          </p>
          <h1 className="mt-1 text-3xl font-display font-extrabold text-slate-900 dark:text-white">
            Daily Challenges
          </h1>
          <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
            Hit the target score in a single run to earn bonus XP and extend your daily streak.
          </p>
        </div>

        <div className="flex items-center gap-6 text-sm font-semibold tabular-nums">
          <div className="flex items-center gap-2 text-slate-700 dark:text-slate-200">
            <Flame className="w-4 h-4 text-amber-500" />
            <span>Streak: <span className="font-mono">{profile.streakDays} days</span></span>
          </div>
          <div className="flex items-center gap-2 text-slate-700 dark:text-slate-200">
            <Calendar className="w-4 h-4 text-blue-600 dark:text-blue-400" />
            <span>Resets in <span className="font-mono">{formatCountdown(countdown)}</span></span>
          </div>
        </div>
      </div>

      {/* Primary Featured Daily Challenge */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-6 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 overflow-hidden items-stretch">
        <div className="lg:col-span-5 min-h-[220px]">
          <GameThumbnail game={primaryGame} className="w-full h-full min-h-[220px]" />
        </div>
        <div className="lg:col-span-7 p-6 sm:p-8 flex flex-col justify-between">
          <div>
            <div className="text-xs font-semibold text-amber-600 dark:text-amber-400">
              Featured Daily Quest · +{daily.xpReward} XP Reward
            </div>
            <h2 className="mt-2 text-2xl font-bold text-slate-900 dark:text-white">
              {daily.primaryTitle}
            </h2>
            <p className="mt-2 text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
              Score at least <strong className="font-mono">{daily.primaryTarget.toLocaleString()} {primaryGame.scoreUnit}</strong> in {primaryGame.title}. {primaryGame.objective}
            </p>
            <div className="mt-4 text-xs text-slate-500 dark:text-slate-400 tabular-nums">
              Category: {CATEGORY_LABELS[primaryGame.category]} · Your All-Time Best: {(scoresByGame[primaryGame.id]?.bestScore || 0).toLocaleString()} {primaryGame.scoreUnit}
            </div>
          </div>

          <div className="mt-6 flex items-center gap-4">
            <button
              type="button"
              onClick={() => onLaunchGame(primaryGame.id)}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-blue-600 hover:bg-blue-700 text-white text-sm font-semibold transition-colors"
            >
              <Play className="w-4 h-4" />
              {primaryDone ? 'Replay Challenge' : 'Launch Challenge'}
            </button>
            {primaryDone && (
              <span className="inline-flex items-center gap-1.5 text-sm font-semibold text-emerald-600 dark:text-emerald-400">
                <CheckCircle2 className="w-4 h-4" />
                Completed Today
              </span>
            )}
          </div>
        </div>
      </section>

      {/* Bonus Quests */}
      <section>
        <h2 className="text-lg font-bold text-slate-900 dark:text-white mb-4">Bonus Daily Quests</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {daily.bonusGames.map((b) => {
            const g = GAME_MAP[b.gameId];
            if (!g) return null;
            const done = completedBonusGamesToday.includes(g.id);
            return (
              <div
                key={g.id}
                className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 flex items-center justify-between gap-4"
              >
                <div className="min-w-0">
                  <div className="text-xs font-medium text-slate-500 dark:text-slate-400 tabular-nums">
                    {CATEGORY_LABELS[g.category]} · +{b.xpReward} XP
                  </div>
                  <h3 className="mt-1 text-base font-bold text-slate-900 dark:text-white">{g.title}</h3>
                  <p className="mt-1 text-xs text-slate-600 dark:text-slate-400 tabular-nums">
                    Reach {b.target.toLocaleString()} {g.scoreUnit} in one session
                  </p>
                </div>

                {done ? (
                  <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-600 dark:text-emerald-400 shrink-0">
                    <CheckCircle2 className="w-4 h-4" />
                    Cleared
                  </span>
                ) : (
                  <button
                    type="button"
                    onClick={() => onLaunchGame(g.id)}
                    className="px-4 py-2 rounded-lg bg-slate-900 dark:bg-blue-600 hover:bg-blue-600 dark:hover:bg-blue-700 text-white text-xs font-semibold shrink-0"
                  >
                    Play
                  </button>
                )}
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
};
