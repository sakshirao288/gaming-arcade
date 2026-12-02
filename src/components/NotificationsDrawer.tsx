import React from 'react';
import { Bell, X } from 'lucide-react';
import { useArcade } from '../context/ArcadeContext';
import { GAME_MAP } from '../data/catalog';
import { AvatarView } from './AvatarView';

interface NotificationsDrawerProps {
  open: boolean;
  onClose: () => void;
  onLaunchGame: (gameId: string) => void;
}

function formatRelative(ms: number): string {
  const diffSec = Math.max(0, Math.floor((Date.now() - ms) / 1000));
  if (diffSec < 60) return 'Just now';
  const mins = Math.floor(diffSec / 60);
  if (mins < 60) return `${mins}m ago`;
  const hrs = Math.floor(mins / 60);
  if (hrs < 24) return `${hrs}h ago`;
  return `${Math.floor(hrs / 24)}d ago`;
}

export const NotificationsDrawer: React.FC<NotificationsDrawerProps> = ({
  open,
  onClose,
  onLaunchGame,
}) => {
  const { communityFeed } = useArcade();

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 flex justify-end bg-slate-950/50" onClick={onClose}>
      <aside
        className="w-full max-w-md h-full bg-white dark:bg-slate-900 border-l border-slate-200 dark:border-slate-800 flex flex-col shadow-2xl"
        onClick={(e) => e.stopPropagation()}
        aria-label="Community and Game Updates"
      >
        <div className="px-5 py-4 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Bell className="w-4 h-4 text-blue-600 dark:text-blue-400" />
            <h3 className="text-base font-bold text-slate-900 dark:text-white">
              Community &amp; Game Updates
            </h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-lg text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800"
            aria-label="Close notifications"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto divide-y divide-slate-100 dark:divide-slate-800">
          {communityFeed.length === 0 ? (
            <div className="p-8 text-center text-sm text-slate-500 dark:text-slate-400">
              No recent activity yet. Play a game to post the first milestone!
            </div>
          ) : (
            communityFeed.map((evt) => {
              const game = GAME_MAP[evt.gameId];
              return (
                <div key={evt.id} className="p-4 hover:bg-slate-50 dark:hover:bg-slate-800/50 transition-colors">
                  <div className="flex items-start gap-3">
                    <AvatarView
                      avatarId={evt.avatarId || 'kestrel'}
                      avatarBg={evt.isSystemUpdate ? '#0F172A' : '#2563EB'}
                      displayName={evt.displayName}
                      size="sm"
                    />
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-xs font-semibold text-slate-900 dark:text-slate-100 truncate">
                          {evt.title}
                        </span>
                        <span className="text-xs text-slate-400 shrink-0 tabular-nums">
                          {formatRelative(evt.createdAtMs)}
                        </span>
                      </div>
                      <p className="mt-1 text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                        {evt.displayName} · {evt.detail}
                      </p>
                      {game && (
                        <button
                          type="button"
                          onClick={() => {
                            onClose();
                            onLaunchGame(game.id);
                          }}
                          className="mt-2 text-xs font-semibold text-blue-600 dark:text-blue-400 hover:underline"
                        >
                          Play {game.title} →
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              );
            })
          )}
        </div>
      </aside>
    </div>
  );
};
