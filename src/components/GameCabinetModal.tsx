import React, { useState } from 'react';
import { Share2, Volume2, VolumeX, X } from 'lucide-react';
import { useArcade } from '../context/ArcadeContext';
import { GAME_COMPONENTS } from '../games/GameRegistry';
import { CATEGORY_LABELS } from '../data/catalog';
import { GameMeta } from '../types/arcade';
import { ShareModal } from './ShareModal';

interface GameCabinetModalProps {
  game: GameMeta;
  challengeTarget?: number | null;
  onClose: () => void;
}

export const GameCabinetModal: React.FC<GameCabinetModalProps> = ({
  game,
  challengeTarget,
  onClose,
}) => {
  const { scoresByGame, soundMuted, toggleSoundMuted, recordGameResult } = useArcade();
  const [lastRoundScore, setLastRoundScore] = useState<number | null>(null);
  const [showShare, setShowShare] = useState(false);

  const personalBest = scoresByGame[game.id]?.bestScore || 0;
  const plays = scoresByGame[game.id]?.plays || 0;
  const GameComponent = GAME_COMPONENTS[game.id];

  const handleGameOver = (score: number) => {
    setLastRoundScore(score);
    recordGameResult(game.id, score);
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-xs flex items-center justify-center p-2 sm:p-5">
      <div className="w-full max-w-3xl max-h-[95vh] overflow-y-auto rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950 shadow-2xl flex flex-col">
        {/* Cabinet Header */}
        <div className="px-5 py-4 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between gap-4">
          <div className="min-w-0">
            <div className="text-xs font-medium text-slate-500 dark:text-slate-400">
              {CATEGORY_LABELS[game.category]} · Best: <span className="font-mono tabular-nums">{personalBest.toLocaleString()} {game.scoreUnit}</span> · {plays} Plays
            </div>
            <h2 className="text-xl font-bold text-slate-900 dark:text-white truncate">
              {game.title}
            </h2>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={toggleSoundMuted}
              className="p-2 rounded-lg border border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800"
              aria-label={soundMuted ? 'Unmute game audio' : 'Mute game audio'}
            >
              {soundMuted ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
            </button>
            <button
              type="button"
              onClick={() => setShowShare(true)}
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-800 text-xs font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800"
            >
              <Share2 className="w-3.5 h-3.5" />
              Share
            </button>
            <button
              type="button"
              onClick={onClose}
              className="p-2 rounded-lg bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200 hover:bg-slate-200 dark:hover:bg-slate-700"
              aria-label="Exit game"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Friend Challenge Banner if opened via share link */}
        {typeof challengeTarget === 'number' && challengeTarget > 0 && (
          <div className="px-5 py-2.5 bg-amber-50 dark:bg-amber-950/40 border-b border-amber-200 dark:border-amber-900/60 flex items-center justify-between text-xs font-semibold text-amber-800 dark:text-amber-300">
            <span>
              Friend Challenge Active — Target to Beat: {challengeTarget.toLocaleString()} {game.scoreUnit}
            </span>
            {(lastRoundScore ?? personalBest) >= challengeTarget && (
              <span className="text-emerald-600 dark:text-emerald-400">Target Surpassed!</span>
            )}
          </div>
        )}

        {/* Active Game Stage */}
        <div className="p-4 sm:p-6 flex flex-col items-center justify-center min-h-[360px]">
          {GameComponent ? (
            <GameComponent onGameOver={handleGameOver} bestScore={personalBest} />
          ) : (
            <p className="text-sm text-slate-500">Game module unavailable.</p>
          )}
        </div>

        {/* Instructions Footer */}
        <div className="px-5 py-3.5 border-t border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900/60 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs text-slate-600 dark:text-slate-400">
          <span><strong>Controls:</strong> {game.controlsHint}</span>
          <span><strong>Objective:</strong> {game.objective}</span>
        </div>
      </div>

      {showShare && (
        <ShareModal
          game={game}
          score={lastRoundScore ?? personalBest}
          onClose={() => setShowShare(false)}
        />
      )}
    </div>
  );
};
