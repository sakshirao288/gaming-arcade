import React, { useMemo, useState } from 'react';
import { Bell, Moon, Play, Search, Sun } from 'lucide-react';
import { useArcade } from '../context/ArcadeContext';
import {
  CATEGORY_LABELS,
  GAME_MAP,
  GAMES_CATALOG,
  GENRE_LABELS,
  getDailyChallengeForDate,
  getTodayUtcDateKey,
  HERO_BANNER_IMAGE,
} from '../data/catalog';
import { GameGenre } from '../types/arcade';
import { GameThumbnail } from './GameThumbnail';
import { PWAInstallButton } from './PWAInstallButton';

interface DashboardViewProps {
  onLaunchGame: (gameId: string) => void;
  onOpenNotifications: () => void;
  onGoToDaily: () => void;
}

type SortOption = 'featured' | 'high-score' | 'alphabetical' | 'most-played';

export const DashboardView: React.FC<DashboardViewProps> = ({
  onLaunchGame,
  onOpenNotifications,
  onGoToDaily,
}) => {
  const {
    scoresByGame,
    recentlyPlayed,
    profile,
    completedDailyDates,
    darkMode,
    toggleDarkMode,
    unreadNotifications,
  } = useArcade();

  const [queryText, setQueryText] = useState('');
  const [genre, setGenre] = useState<GameGenre | 'all'>('all');
  const [sortBy, setSortBy] = useState<SortOption>('featured');
  const [heroImgError, setHeroImgError] = useState(false);

  const todayKey = getTodayUtcDateKey();
  const daily = getDailyChallengeForDate(todayKey);
  const dailyGame = GAME_MAP[daily.primaryGameId];
  const dailyCompleted = completedDailyDates.includes(todayKey);

  const genres: (GameGenre | 'all')[] = ['all', 'arcade', 'action', 'puzzle', 'strategy'];

  const genreCounts = useMemo(() => {
    const counts: Record<GameGenre | 'all', number> = {
      all: GAMES_CATALOG.length,
      arcade: 0,
      action: 0,
      puzzle: 0,
      strategy: 0,
    };
    for (const g of GAMES_CATALOG) {
      counts[g.genre] += 1;
    }
    return counts;
  }, []);

  const filteredGames = useMemo(() => {
    const q = queryText.trim().toLowerCase();
    const list = GAMES_CATALOG.filter((g) => {
      const genreMatch = genre === 'all' || g.genre === genre;
      const textMatch =
        !q ||
        g.title.toLowerCase().includes(q) ||
        g.subtitle.toLowerCase().includes(q) ||
        GENRE_LABELS[g.genre].toLowerCase().includes(q) ||
        CATEGORY_LABELS[g.category].toLowerCase().includes(q);
      return genreMatch && textMatch;
    });

    if (sortBy === 'alphabetical') {
      return [...list].sort((a, b) => a.title.localeCompare(b.title));
    }
    if (sortBy === 'high-score') {
      return [...list].sort(
        (a, b) => (scoresByGame[b.id]?.bestScore || 0) - (scoresByGame[a.id]?.bestScore || 0)
      );
    }
    if (sortBy === 'most-played') {
      return [...list].sort(
        (a, b) => (scoresByGame[b.id]?.plays || 0) - (scoresByGame[a.id]?.plays || 0)
      );
    }
    return list;
  }, [genre, queryText, scoresByGame, sortBy]);

  const totalPlays = Object.values(scoresByGame).reduce((acc, s) => acc + (s.plays || 0), 0);
  const uniquePlayed = Object.values(scoresByGame).filter((s) => s.plays > 0).length;

  const handleTabKeyDown = (e: React.KeyboardEvent, idx: number) => {
    if (e.key === 'ArrowRight') {
      e.preventDefault();
      setGenre(genres[(idx + 1) % genres.length]);
    } else if (e.key === 'ArrowLeft') {
      e.preventDefault();
      setGenre(genres[(idx - 1 + genres.length) % genres.length]);
    } else if (e.key === 'Home') {
      e.preventDefault();
      setGenre(genres[0]);
    } else if (e.key === 'End') {
      e.preventDefault();
      setGenre(genres[genres.length - 1]);
    }
  };

  return (
    <div className="space-y-8">
      {/* Workspace Utility Bar (Search, Dark Mode, Notifications, PWA Install) */}
      <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-slate-200 dark:border-slate-800">
        <div className="relative flex-1 min-w-[240px] max-w-md">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="search"
            value={queryText}
            onChange={(e) => setQueryText(e.target.value)}
            placeholder="Search 24 instant browser games..."
            aria-label="Search games"
            className="w-full pl-10 pr-4 py-2 rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-sm text-slate-900 dark:text-slate-100 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-600"
          />
        </div>

        <div className="flex items-center gap-2.5 flex-wrap">
          <PWAInstallButton />

          <button
            type="button"
            onClick={toggleDarkMode}
            className="inline-flex items-center gap-2 px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-xs font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors whitespace-nowrap shrink-0"
            aria-label={darkMode ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
          >
            {darkMode ? <Sun className="w-3.5 h-3.5 text-amber-400" /> : <Moon className="w-3.5 h-3.5 text-slate-600" />}
            {darkMode ? 'Light Mode' : 'Night Mode'}
          </button>

          <button
            type="button"
            onClick={onOpenNotifications}
            className="inline-flex items-center gap-2 px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-xs font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors whitespace-nowrap shrink-0"
          >
            <Bell className="w-3.5 h-3.5 text-blue-600 dark:text-blue-400" />
            <span>Updates</span>
            {unreadNotifications > 0 && (
              <span className="font-mono text-xs font-bold text-blue-600 dark:text-blue-400 tabular-nums">
                ({unreadNotifications})
              </span>
            )}
          </button>
        </div>
      </div>

      {/* Hero Split Showcase */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
        <div className="lg:col-span-7 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 sm:p-8 flex flex-col justify-between">
          <div>
            <p className="text-xs font-semibold text-blue-600 dark:text-blue-400">
              24 Browser Games · Zero Downloads · Offline Ready
            </p>
            <h1 className="mt-3 text-3xl sm:text-4xl font-display font-extrabold tracking-tight text-slate-900 dark:text-white leading-tight">
              Instant competitive play across arcade, puzzle, and strategy cabinets.
            </h1>
            <p className="mt-3 text-sm sm:text-base text-slate-600 dark:text-slate-300 max-w-xl leading-relaxed">
              Launch any cabinet in milliseconds, track your personal bests, unlock exclusive profile badges, and compete on real-time global leaderboards.
            </p>
          </div>

          <div className="mt-6 flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={() => onLaunchGame(dailyGame.id)}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-blue-600 hover:bg-blue-700 text-white text-sm font-semibold transition-colors whitespace-nowrap shrink-0"
            >
              <Play className="w-4 h-4" />
              Play Daily: {dailyGame.title}
            </button>
            <button
              type="button"
              onClick={onGoToDaily}
              className="px-4 py-2.5 rounded-lg border border-slate-200 dark:border-slate-700 text-sm font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors whitespace-nowrap shrink-0"
            >
              View Daily Quests
            </button>
          </div>
        </div>

        <div className="lg:col-span-5 rounded-2xl border border-slate-200 dark:border-slate-800 overflow-hidden bg-slate-900 relative min-h-[240px]">
          {!heroImgError ? (
            <img
              src={HERO_BANNER_IMAGE}
              alt="Kestrel Arcade tactile desktop console"
              referrerPolicy="no-referrer"
              onError={() => setHeroImgError(true)}
              className="w-full h-full object-cover"
            />
          ) : (
            <div className="w-full h-full bg-slate-900 flex items-center justify-center p-6 text-slate-300 text-sm">
              Kestrel Arcade Console
            </div>
          )}
          <div className="absolute inset-0 bg-gradient-to-t from-slate-950/90 via-slate-950/35 to-transparent flex flex-col justify-end p-6">
            <div className="text-xs font-medium text-amber-400">
              Featured Daily Target · {dailyCompleted ? 'Completed Today' : `${daily.primaryTarget.toLocaleString()} ${dailyGame.scoreUnit}`}
            </div>
            <div className="mt-1 text-lg font-bold text-white">
              {dailyGame.title} (+{daily.xpReward} XP)
            </div>
          </div>
        </div>
      </section>

      {/* 4-Column Personal KPI Strip */}
      <section className="grid grid-cols-2 lg:grid-cols-4 gap-4" aria-label="Player Progression Summary">
        <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4">
          <div className="text-xs font-medium text-slate-500 dark:text-slate-400">Arcade XP</div>
          <div className="mt-1 text-2xl font-mono font-bold text-slate-900 dark:text-white tabular-nums">
            {profile.totalXp.toLocaleString()}
          </div>
        </div>
        <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4">
          <div className="text-xs font-medium text-slate-500 dark:text-slate-400">Games Explored</div>
          <div className="mt-1 text-2xl font-mono font-bold text-slate-900 dark:text-white tabular-nums">
            {uniquePlayed} / {GAMES_CATALOG.length}
          </div>
        </div>
        <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4">
          <div className="text-xs font-medium text-slate-500 dark:text-slate-400">Unlocked Badges</div>
          <div className="mt-1 text-2xl font-mono font-bold text-slate-900 dark:text-white tabular-nums">
            {profile.unlockedBadges.length} / 16
          </div>
        </div>
        <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4">
          <div className="text-xs font-medium text-slate-500 dark:text-slate-400">Sessions &amp; Streak</div>
          <div className="mt-1 text-2xl font-mono font-bold text-slate-900 dark:text-white tabular-nums">
            {totalPlays} · {profile.streakDays}d
          </div>
        </div>
      </section>

      {/* Recently Played Strip */}
      {recentlyPlayed.length > 0 && (
        <section aria-label="Recently Played Games">
          <div className="flex items-center justify-between mb-3">
            <h2 className="text-base font-bold text-slate-900 dark:text-white">Jump Back In</h2>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
            {recentlyPlayed.slice(0, 3).map((id) => {
              const g = GAME_MAP[id];
              if (!g) return null;
              const best = scoresByGame[id]?.bestScore || 0;
              return (
                <button
                  key={id}
                  type="button"
                  onClick={() => onLaunchGame(id)}
                  className="flex items-center justify-between gap-3 p-3.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 hover:border-blue-500 dark:hover:border-blue-500 transition-colors text-left"
                >
                  <div className="min-w-0">
                    <div className="text-sm font-bold text-slate-900 dark:text-white truncate">{g.title}</div>
                    <div className="text-xs text-slate-500 dark:text-slate-400 tabular-nums">
                      Best: {best.toLocaleString()} {g.scoreUnit}
                    </div>
                  </div>
                  <span className="text-xs font-semibold text-blue-600 dark:text-blue-400 shrink-0">Play →</span>
                </button>
              );
            })}
          </div>
        </section>
      )}

      {/* Genre Tab Navigation + 24-Game Grid */}
      <section aria-label="Game Library">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-5 border-b border-slate-200 dark:border-slate-800 pb-3">
          <div
            role="tablist"
            aria-label="Filter games by genre"
            className="flex items-center gap-1 overflow-x-auto"
          >
            {genres.map((g, idx) => {
              const isSelected = genre === g;
              return (
                <button
                  key={g}
                  id={`genre-tab-${g}`}
                  role="tab"
                  type="button"
                  aria-selected={isSelected}
                  aria-controls="games-tabpanel"
                  tabIndex={isSelected ? 0 : -1}
                  onClick={() => setGenre(g)}
                  onKeyDown={(e) => handleTabKeyDown(e, idx)}
                  className={`px-3.5 py-2 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap shrink-0 border-b-2 ${
                    isSelected
                      ? 'border-blue-600 bg-blue-50/70 dark:bg-blue-950/40 text-blue-700 dark:text-blue-300'
                      : 'border-transparent text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100 hover:bg-slate-100/70 dark:hover:bg-slate-800/60'
                  }`}
                >
                  {GENRE_LABELS[g]}{' '}
                  <span className="font-mono text-[11px] opacity-75 tabular-nums">
                    ({genreCounts[g]})
                  </span>
                </button>
              );
            })}
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <label htmlFor="game-sort" className="text-xs font-medium text-slate-500 dark:text-slate-400">
              Sort:
            </label>
            <select
              id="game-sort"
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as SortOption)}
              className="rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 px-3 py-1.5 text-xs font-semibold text-slate-800 dark:text-slate-100"
            >
              <option value="featured">Curated Order</option>
              <option value="high-score">Highest Personal Score</option>
              <option value="most-played">Most Played</option>
              <option value="alphabetical">Alphabetical (A–Z)</option>
            </select>
          </div>
        </div>

        <div
          id="games-tabpanel"
          role="tabpanel"
          aria-labelledby={`genre-tab-${genre}`}
        >
        {filteredGames.length === 0 ? (
          <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-10 text-center">
            <p className="text-sm text-slate-600 dark:text-slate-400">
              No games match "{queryText}" in {GENRE_LABELS[genre]}. Try clearing your search or switching genres.
            </p>
            <button
              type="button"
              onClick={() => {
                setQueryText('');
                setGenre('all');
              }}
              className="mt-3 px-4 py-2 rounded-lg bg-blue-600 text-white text-xs font-semibold hover:bg-blue-700"
            >
              Reset Filters
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
            {filteredGames.map((game) => {
              const stats = scoresByGame[game.id] || { bestScore: 0, plays: 0 };
              return (
                <article
                  key={game.id}
                  className="group rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 overflow-hidden flex flex-col justify-between hover:border-blue-500/70 dark:hover:border-blue-500/70 transition-colors"
                >
                  <div>
                    <GameThumbnail game={game} className="w-full h-36 border-b border-slate-100 dark:border-slate-800" />
                    <div className="p-4">
                      <div className="text-xs font-medium text-slate-500 dark:text-slate-400 tabular-nums">
                        {GENRE_LABELS[game.genre]} · Best: {stats.bestScore.toLocaleString()} {game.scoreUnit}
                      </div>
                      <h3 className="mt-1 text-base font-bold text-slate-900 dark:text-white">
                        {game.title}
                      </h3>
                      <p className="mt-1 text-xs text-slate-600 dark:text-slate-400 line-clamp-2 leading-relaxed">
                        {game.subtitle}
                      </p>
                    </div>
                  </div>

                  <div className="px-4 pb-4 pt-1 flex items-center justify-between gap-2">
                    <span className="text-xs text-slate-500 dark:text-slate-400 tabular-nums">
                      {stats.plays} {stats.plays === 1 ? 'play' : 'plays'}
                    </span>
                    <button
                      type="button"
                      onClick={() => onLaunchGame(game.id)}
                      className="px-3.5 py-2 rounded-lg bg-slate-900 dark:bg-blue-600 hover:bg-blue-600 dark:hover:bg-blue-700 text-white text-xs font-semibold transition-colors whitespace-nowrap shrink-0"
                    >
                      Play Now
                    </button>
                  </div>
                </article>
              );
            })}
          </div>
        )}
        </div>
      </section>
    </div>
  );
};
