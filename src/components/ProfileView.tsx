import React, { useEffect, useState } from 'react';
import { Award, Check, Cloud, LogOut, ShieldCheck } from 'lucide-react';
import { useArcade } from '../context/ArcadeContext';
import {
  ACHIEVEMENTS_LIST,
  AVATAR_BG_SWATCHES,
  AVATAR_FRAMES,
  AVATAR_OPTIONS,
  GAMES_CATALOG,
} from '../data/catalog';
import { AvatarFrame } from '../types/arcade';
import { AvatarView } from './AvatarView';

interface ProfileViewProps {
  onLaunchGame: (gameId: string) => void;
}

export const ProfileView: React.FC<ProfileViewProps> = ({ onLaunchGame }) => {
  const {
    user,
    profile,
    scoresByGame,
    signInWithGoogle,
    signOutUser,
    updateProfileCustomization,
  } = useArcade();

  const [displayName, setDisplayName] = useState(profile.displayName);
  const [bio, setBio] = useState(profile.bio);
  const [avatarId, setAvatarId] = useState(profile.avatarId);
  const [avatarBg, setAvatarBg] = useState(profile.avatarBg);
  const [avatarFrame, setAvatarFrame] = useState<AvatarFrame>(profile.avatarFrame);
  const [featuredBadge, setFeaturedBadge] = useState(profile.featuredBadge);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    setDisplayName(profile.displayName);
    setBio(profile.bio);
    setAvatarId(profile.avatarId);
    setAvatarBg(profile.avatarBg);
    setAvatarFrame(profile.avatarFrame);
    setFeaturedBadge(profile.featuredBadge);
  }, [profile]);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      await updateProfileCustomization({
        displayName,
        bio,
        avatarId,
        avatarBg,
        avatarFrame,
        featuredBadge,
      });
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-8">
      {/* Account Status Banner */}
      <section className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-4">
          <AvatarView
            avatarId={avatarId}
            avatarBg={avatarBg}
            avatarFrame={avatarFrame}
            displayName={displayName}
            size="lg"
          />
          <div>
            <div className="flex items-center gap-2 text-xs font-medium text-slate-500 dark:text-slate-400">
              {user ? (
                <span className="inline-flex items-center gap-1 text-emerald-600 dark:text-emerald-400 font-semibold">
                  <Cloud className="w-3.5 h-3.5" /> Cloud Synced ({user.email})
                </span>
              ) : (
                <span>Local Offline Profile · Not Signed In</span>
              )}
            </div>
            <h1 className="mt-1 text-2xl font-display font-extrabold text-slate-900 dark:text-white">
              {profile.displayName}
            </h1>
            <p className="text-xs text-slate-600 dark:text-slate-400 tabular-nums mt-0.5">
              {profile.totalXp.toLocaleString()} XP · {profile.unlockedBadges.length}/16 Badges · {profile.streakDays}d Streak
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2.5">
          {user ? (
            <button
              type="button"
              onClick={signOutUser}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-lg border border-slate-200 dark:border-slate-700 text-xs font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800"
            >
              <LogOut className="w-3.5 h-3.5" />
              Sign Out
            </button>
          ) : (
            <button
              type="button"
              onClick={signInWithGoogle}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold"
            >
              <ShieldCheck className="w-4 h-4" />
              Sign In with Google
            </button>
          )}
        </div>
      </section>

      {/* Avatar & Profile Studio */}
      <section className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6">
        <h2 className="text-lg font-bold text-slate-900 dark:text-white">
          Avatar &amp; Player Card Studio
        </h2>
        <p className="mt-1 text-xs text-slate-600 dark:text-slate-400">
          Customize your character emblem, backdrop, and frame shown on global leaderboards.
        </p>

        <form onSubmit={handleSave} className="mt-6 grid grid-cols-1 lg:grid-cols-12 gap-6">
          <div className="lg:col-span-6 space-y-4">
            <div>
              <label htmlFor="profile-name" className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
                Player Handle (max 40 chars)
              </label>
              <input
                id="profile-name"
                type="text"
                maxLength={40}
                required
                value={displayName}
                onChange={(e) => setDisplayName(e.target.value)}
                className="w-full rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-3.5 py-2 text-sm text-slate-900 dark:text-white"
              />
            </div>

            <div>
              <label htmlFor="profile-bio" className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
                Motto / Bio (max 160 chars)
              </label>
              <textarea
                id="profile-bio"
                rows={2}
                maxLength={160}
                value={bio}
                onChange={(e) => setBio(e.target.value)}
                className="w-full rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-3.5 py-2 text-sm text-slate-900 dark:text-white"
              />
            </div>

            <div>
              <label htmlFor="featured-badge" className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
                Featured Leaderboard Title
              </label>
              <select
                id="featured-badge"
                value={featuredBadge}
                onChange={(e) => setFeaturedBadge(e.target.value)}
                className="w-full rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-3.5 py-2 text-sm text-slate-900 dark:text-white"
              >
                <option value="">None Selected</option>
                {ACHIEVEMENTS_LIST.filter((a) => profile.unlockedBadges.includes(a.id)).map((a) => (
                  <option key={a.id} value={a.id}>
                    {a.title}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="lg:col-span-6 space-y-5">
            <div>
              <div className="text-xs font-semibold text-slate-700 dark:text-slate-300 mb-2">
                Select Avatar Emblem
              </div>
              <div className="grid grid-cols-4 gap-2.5">
                {AVATAR_OPTIONS.map((opt) => (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => setAvatarId(opt.id)}
                    className={`p-2 rounded-xl border flex flex-col items-center gap-1.5 transition-colors ${
                      avatarId === opt.id
                        ? 'border-blue-600 bg-blue-50 dark:bg-blue-950/40'
                        : 'border-slate-200 dark:border-slate-800 hover:bg-slate-50 dark:hover:bg-slate-800'
                    }`}
                  >
                    <AvatarView avatarId={opt.id} avatarBg={avatarBg} size="sm" />
                    <span className="text-[11px] font-medium text-slate-700 dark:text-slate-300 truncate max-w-full">
                      {opt.label}
                    </span>
                  </button>
                ))}
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <div className="text-xs font-semibold text-slate-700 dark:text-slate-300 mb-2">
                  Backdrop Palette
                </div>
                <div className="flex flex-wrap gap-2">
                  {AVATAR_BG_SWATCHES.map((sw) => (
                    <button
                      key={sw.id}
                      type="button"
                      onClick={() => setAvatarBg(sw.id)}
                      aria-label={sw.label}
                      className={`w-8 h-8 rounded-full flex items-center justify-center ${
                        avatarBg === sw.id ? 'ring-2 ring-offset-2 ring-blue-600 dark:ring-offset-slate-900' : ''
                      }`}
                      style={{ backgroundColor: sw.id }}
                    >
                      {avatarBg === sw.id && <Check className="w-3.5 h-3.5 text-white" />}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <div className="text-xs font-semibold text-slate-700 dark:text-slate-300 mb-2">
                  Avatar Frame
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {AVATAR_FRAMES.map((fr) => (
                    <button
                      key={fr.id}
                      type="button"
                      onClick={() => setAvatarFrame(fr.id)}
                      className={`px-2.5 py-1.5 rounded-lg text-xs font-semibold border ${
                        avatarFrame === fr.id
                          ? 'bg-blue-600 border-blue-600 text-white'
                          : 'border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300'
                      }`}
                    >
                      {fr.label}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </div>

          <div className="lg:col-span-12 flex justify-end pt-2 border-t border-slate-100 dark:border-slate-800">
            <button
              type="submit"
              disabled={saving}
              className="px-5 py-2.5 rounded-lg bg-blue-600 hover:bg-blue-700 text-white text-sm font-semibold transition-colors disabled:opacity-50"
            >
              {saving ? 'Saving...' : 'Save Customization'}
            </button>
          </div>
        </form>
      </section>

      {/* Achievements & Exclusive Badges */}
      <section>
        <div className="flex items-center justify-between mb-4">
          <div>
            <h2 className="text-lg font-bold text-slate-900 dark:text-white">
              Achievements &amp; Exclusive Badges
            </h2>
            <p className="text-xs text-slate-600 dark:text-slate-400">
              {profile.unlockedBadges.length} of {ACHIEVEMENTS_LIST.length} badges unlocked
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {ACHIEVEMENTS_LIST.map((ach) => {
            const unlocked = profile.unlockedBadges.includes(ach.id);
            return (
              <div
                key={ach.id}
                className={`rounded-xl border p-4 transition-colors ${
                  unlocked
                    ? 'border-blue-500/40 bg-white dark:bg-slate-900'
                    : 'border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-900/40 opacity-70'
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <span
                    className={`w-9 h-9 rounded-lg flex items-center justify-center ${
                      unlocked
                        ? 'bg-blue-600 text-white'
                        : 'bg-slate-200 dark:bg-slate-800 text-slate-500'
                    }`}
                  >
                    <Award className="w-4 h-4" />
                  </span>
                  <span className="text-xs font-mono font-semibold text-slate-500 dark:text-slate-400 tabular-nums">
                    +{ach.xpReward} XP · {unlocked ? 'Unlocked' : 'Locked'}
                  </span>
                </div>
                <h3 className="mt-3 text-sm font-bold text-slate-900 dark:text-white">{ach.title}</h3>
                <p className="mt-1 text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
                  {ach.description}
                </p>
              </div>
            );
          })}
        </div>
      </section>

      {/* Personal High Score Ledger */}
      <section>
        <h2 className="text-lg font-bold text-slate-900 dark:text-white mb-4">
          Personal High-Score Ledger (All 24 Games)
        </h2>
        <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-sm">
              <thead>
                <tr className="border-b border-slate-200 dark:border-slate-800 text-xs font-semibold text-slate-500 dark:text-slate-400">
                  <th className="py-3 px-4">Game</th>
                  <th className="py-3 px-4">Best Score</th>
                  <th className="py-3 px-4">Sessions</th>
                  <th className="py-3 px-4 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                {GAMES_CATALOG.map((g) => {
                  const st = scoresByGame[g.id] || { bestScore: 0, plays: 0 };
                  return (
                    <tr key={g.id} className="hover:bg-slate-50 dark:hover:bg-slate-800/40">
                      <td className="py-2.5 px-4 font-semibold text-slate-900 dark:text-white">
                        {g.title}
                      </td>
                      <td className="py-2.5 px-4 font-mono text-blue-600 dark:text-blue-400 tabular-nums">
                        {st.bestScore.toLocaleString()} {g.scoreUnit}
                      </td>
                      <td className="py-2.5 px-4 font-mono text-slate-600 dark:text-slate-400 tabular-nums">
                        {st.plays}
                      </td>
                      <td className="py-2.5 px-4 text-right">
                        <button
                          type="button"
                          onClick={() => onLaunchGame(g.id)}
                          className="text-xs font-semibold text-blue-600 dark:text-blue-400 hover:underline"
                        >
                          Play →
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      </section>
    </div>
  );
};
