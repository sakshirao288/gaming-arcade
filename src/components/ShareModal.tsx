import React, { useState } from 'react';
import { Check, Copy, Share2, X } from 'lucide-react';
import { useArcade } from '../context/ArcadeContext';
import { GameMeta } from '../types/arcade';
import { AvatarView } from './AvatarView';

interface ShareModalProps {
  game: GameMeta;
  score: number;
  onClose: () => void;
}

export const ShareModal: React.FC<ShareModalProps> = ({ game, score, onClose }) => {
  const { profile, markSharedChallenge } = useArcade();
  const [copied, setCopied] = useState(false);

  const shareUrl = `${window.location.origin}/?game=${encodeURIComponent(game.id)}&challenge=${encodeURIComponent(String(score))}`;
  const shareText = `I scored ${score.toLocaleString()} ${game.scoreUnit} in ${game.title} on Kestrel Arcade. Can you beat my mark?`;

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(`${shareText} ${shareUrl}`);
      setCopied(true);
      markSharedChallenge();
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // Fallback ignored
    }
  };

  const handleNativeShare = async () => {
    if (navigator.share) {
      try {
        await navigator.share({
          title: `Kestrel Arcade — ${game.title} Challenge`,
          text: shareText,
          url: shareUrl,
        });
        markSharedChallenge();
        onClose();
      } catch {
        // User cancelled share sheet
      }
    } else {
      handleCopy();
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/65 p-4">
      <div className="w-full max-w-md rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 shadow-xl">
        <div className="flex items-center justify-between">
          <h3 className="text-lg font-bold text-slate-900 dark:text-white">
            Challenge Friends &amp; Teammates
          </h3>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-lg text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800"
            aria-label="Close share dialog"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="mt-4 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 p-4">
          <div className="flex items-center gap-3">
            <AvatarView
              avatarId={profile.avatarId}
              avatarBg={profile.avatarBg}
              avatarFrame={profile.avatarFrame}
              displayName={profile.displayName}
              size="md"
            />
            <div>
              <div className="text-sm font-bold text-slate-900 dark:text-white">
                {profile.displayName}
              </div>
              <div className="text-xs text-slate-500 dark:text-slate-400">
                {game.title} · Direct Browser Challenge
              </div>
            </div>
          </div>
          <div className="mt-4 pt-3 border-t border-slate-200 dark:border-slate-800 flex items-baseline justify-between">
            <span className="text-xs font-medium text-slate-500 dark:text-slate-400">Target to Beat</span>
            <span className="text-2xl font-mono font-bold text-blue-600 dark:text-blue-400 tabular-nums">
              {score.toLocaleString()} {game.scoreUnit}
            </span>
          </div>
        </div>

        <div className="mt-4">
          <label className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1.5">
            Direct Challenge Link
          </label>
          <div className="flex items-center gap-2">
            <input
              type="text"
              readOnly
              value={shareUrl}
              className="flex-1 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-3 py-2 text-xs font-mono text-slate-700 dark:text-slate-200"
            />
            <button
              type="button"
              onClick={handleCopy}
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 text-xs font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800"
            >
              {copied ? <Check className="w-3.5 h-3.5 text-emerald-500" /> : <Copy className="w-3.5 h-3.5" />}
              {copied ? 'Copied' : 'Copy'}
            </button>
          </div>
        </div>

        <div className="mt-5 flex justify-end gap-2">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 rounded-lg text-xs font-semibold text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800"
          >
            Done
          </button>
          <button
            type="button"
            onClick={handleNativeShare}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold transition-colors"
          >
            <Share2 className="w-3.5 h-3.5" />
            Share Challenge
          </button>
        </div>
      </div>
    </div>
  );
};
