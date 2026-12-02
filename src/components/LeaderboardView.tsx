import React, { useState } from 'react';
import { Trophy } from 'lucide-react';
import { useArcade } from '../context/ArcadeContext';
import { ACHIEVEMENTS_LIST, GAME_MAP, GAMES_CATALOG } from '../data/catalog';
import { AvatarView } from './AvatarView';

interface LeaderboardViewProps {
  onLaunchGame: (gameId: string) => void;
}

export const LeaderboardView: React.FC<LeaderboardViewProps> = ({ onLaunchGame }) => {
  const {
    user,
    signInWithGoogle,
    globalPlayers,
    perGameLeaderboard,
    subscribeToGameLeaderboard,
    profile,
  } = useArcade();

  const [mode, setMode] = useState<'global-xp' | 'per-game'>('global-xp');
  const [selectedGameId, setSelectedGameId] = useState('snake');

  const handleSelectGame = (id: string) => {
    setSelectedGameId(id);
    subscribeToGameLeaderboard(id);
  };

  const selectedMeta = GAME_MAP[selectedGameId] || GAMES_CATALOG[0];

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-5 border-b border-slate-200 dark:border-slate-800">
        <div>
          <p className="text-xs font-semibold text-blue-600 dark:text-blue-400">
            Real-Time Cloud Rankings
          </p>
          <h1 className="mt-1 text-3xl font-display font-extrabold text-slate-900 dark:text-white">
            Global Leaderboard
          </h1>
          <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
            Compare overall Arcade XP and per-cabinet high scores across the community.
          </p>
        </div>

        <div className="flex items-center gap-1 p-1 rounded-xl bg-slate-100 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 self-start">
          <button
            type="button"
            onClick={() => setMode('global-xp')}
            className={`px-3.5 py-2 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
              mode === 'global-xp'
                ? 'bg-white dark:bg-slate-800 text-slate-900 dark:text-white shadow-xs'
                : 'text-slate-600 dark:text-slate-400'
            }`}
          >
            Overall Arcade XP
          </button>
          <button
            type="button"
            onClick={() => {
              setMode('per-game');
              subscribeToGameLeaderboard(selectedGameId);
            }}
            className={`px-3.5 py-2 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
              mode === 'per-game'
                ? 'bg-white dark:bg-slate-800 text-slate-900 dark:text-white shadow-xs'
                : 'text-slate-600 dark:text-slate-400'
            }`}
          >
            By Game Cabinet
          </button>
        </div>
      </div>

      {!user && (
        <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <p className="text-sm text-slate-700 dark:text-slate-300">
            Sign in with Google to publish your high scores ({profile.totalXp.toLocaleString()} local XP) onto the global leaderboard.
          </p>
          <button
            type="button"
            onClick={signInWithGoogle}
            className="px-4 py-2 rounded-lg bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold whitespace-nowrap shrink-0"
          >
            Sign In to Sync
          </button>
        </div>
      )}

      {mode === 'per-game' && (
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <label htmlFor="lb-game-select" className="text-sm font-semibold text-slate-700 dark:text-slate-200">
              Cabinet:
            </label>
            <select
              id="lb-game-select"
              value={selectedGameId}
              onChange={(e) => handleSelectGame(e.target.value)}
              className="rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 px-3 py-2 text-sm font-semibold text-slate-900 dark:text-white"
            >
              {GAMES_CATALOG.map((g) => (
                <option key={g.id} value={g.id}>
                  {g.title}
                </option>
              ))}
            </select>
          </div>
          <button
            type="button"
            onClick={() => onLaunchGame(selectedGameId)}
            className="px-4 py-2 rounded-lg bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold"
          >
            Play {selectedMeta.title}
          </button>
        </div>
      )}

      <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 overflow-hidden">
        {mode === 'global-xp' ? (
          globalPlayers.length === 0 ? (
            <div className="p-10 text-center text-sm text-slate-500 dark:text-slate-400">
              No ranked players synced yet. Sign in and finish a game to claim Rank #1.
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-slate-200 dark:border-slate-800 text-xs font-semibold text-slate-500 dark:text-slate-400">
                    <th className="py-3 px-4 w-16">Rank</th>
                    <th className="py-3 px-4">Player</th>
                    <th className="py-3 px-4">Games</th>
                    <th className="py-3 px-4">Badges</th>
                    <th className="py-3 px-4 text-right">Total XP</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-800 text-sm">
                  {globalPlayers.map((p, idx) => {
                    const badge = ACHIEVEMENTS_LIST.find((a) => a.id === p.featuredBadge);
                    const isMe = user?.uid === p.uid;
                    return (
                      <tr
                        key={p.uid}
                        className={isMe ? 'bg-blue-50/70 dark:bg-blue-950/30' : 'hover:bg-slate-50 dark:hover:bg-slate-800/40'}
                      >
                        <td className="py-3 px-4 font-mono font-bold text-slate-700 dark:text-slate-200 tabular-nums">
                          #{idx + 1}
                        </td>
                        <td className="py-3 px-4">
                          <div className="flex items-center gap-3">
                            <AvatarView
                              avatarId={p.avatarId}
                              avatarBg={p.avatarBg}
                              avatarFrame={p.avatarFrame}
                              displayName={p.displayName}
                              size="sm"
                            />
                            <div className="min-w-0">
                              <div className="font-semibold text-slate-900 dark:text-white truncate">
                                {p.displayName} {isMe ? '(You)' : ''}
                              </div>
                              {badge && (
                                <div className="text-xs text-slate-500 dark:text-slate-400 truncate">
                                  {badge.title}
                                </div>
                              )}
                            </div>
                          </div>
                        </td>
                        <td className="py-3 px-4 font-mono text-slate-700 dark:text-slate-300 tabular-nums">
                          {p.gamesPlayedCount}/24
                        </td>
                        <td className="py-3 px-4 font-mono text-slate-700 dark:text-slate-300 tabular-nums">
                          {p.badgeCount}
                        </td>
                        <td className="py-3 px-4 text-right font-mono font-bold text-blue-600 dark:text-blue-400 tabular-nums">
                          {p.totalXp.toLocaleString()}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )
        ) : perGameLeaderboard.length === 0 ? (
          <div className="p-10 text-center text-sm text-slate-500 dark:text-slate-400">
            No global scores recorded for {selectedMeta.title} yet. Set the inaugural benchmark!
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-slate-200 dark:border-slate-800 text-xs font-semibold text-slate-500 dark:text-slate-400">
                  <th className="py-3 px-4 w-16">Rank</th>
                  <th className="py-3 px-4">Player</th>
                  <th className="py-3 px-4 text-right">High Score ({selectedMeta.scoreUnit})</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800 text-sm">
                {perGameLeaderboard.map((entry, idx) => {
                  const isMe = user?.uid === entry.uid;
                  return (
                    <tr
                      key={entry.id || entry.uid}
                      className={isMe ? 'bg-blue-50/70 dark:bg-blue-950/30' : 'hover:bg-slate-50 dark:hover:bg-slate-800/40'}
                    >
                      <td className="py-3 px-4 font-mono font-bold text-slate-700 dark:text-slate-200 tabular-nums">
                        {idx === 0 ? (
                          <span className="inline-flex items-center gap-1 text-amber-600 dark:text-amber-400">
                            <Trophy className="w-3.5 h-3.5" /> #1
                          </span>
                        ) : (
                          `#${idx + 1}`
                        )}
                      </td>
                      <td className="py-3 px-4">
                        <div className="flex items-center gap-3">
                          <AvatarView
                            avatarId={entry.avatarId}
                            avatarBg={entry.avatarBg}
                            avatarFrame={entry.avatarFrame}
                            displayName={entry.displayName}
                            size="sm"
                          />
                          <span className="font-semibold text-slate-900 dark:text-white">
                            {entry.displayName} {isMe ? '(You)' : ''}
                          </span>
                        </div>
                      </td>
                      <td className="py-3 px-4 text-right font-mono font-bold text-blue-600 dark:text-blue-400 tabular-nums">
                        {entry.score.toLocaleString()}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
};
