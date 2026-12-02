import React, { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import { onAuthStateChanged, signInWithPopup, signOut, User } from 'firebase/auth';
import {
  collection,
  doc,
  getDoc,
  getDocs,
  limit,
  onSnapshot,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
  Timestamp,
  updateDoc,
  where,
} from 'firebase/firestore';
import {
  ACHIEVEMENTS_LIST,
  GAME_MAP,
  GAMES_CATALOG,
  getDailyChallengeForDate,
  getTodayUtcDateKey,
  SYSTEM_RELEASE_NOTIFICATIONS,
} from '../data/catalog';
import { useOnlineStatus } from '../hooks/useOnlineStatus';
import {
  auth,
  clampScore,
  db,
  googleProvider,
  handleFirestoreError,
  OperationType,
  sanitizeBio,
  sanitizeDisplayName,
  sanitizeId,
  testConnection,
} from '../lib/firebase';
import { setGlobalSoundMuted } from '../lib/sound';
import {
  AvatarFrame,
  CommunityEvent,
  LeaderboardEntry,
  PendingSyncScore,
  PersonalGameScore,
  PlayerProfile,
} from '../types/arcade';

const STORAGE_KEYS = {
  SCORES: 'kestrel_scores_v1',
  PROFILE: 'kestrel_profile_v1',
  DAILY: 'kestrel_daily_v1',
  PREFS: 'kestrel_prefs_v1',
  PENDING: 'kestrel_pending_v1',
  RECENT: 'kestrel_recent_v1',
  SHARED: 'kestrel_shared_v1',
};

export interface ToastNotice {
  id: string;
  title: string;
  detail: string;
  tone: 'info' | 'success' | 'amber';
}

interface LocalPrefs {
  darkMode: boolean;
  soundMuted: boolean;
}

interface LocalDailyState {
  completedDates: string[];
  completedBonusesByDate: Record<string, string[]>;
  streakDays: number;
}

interface ArcadeContextValue {
  user: User | null;
  authReady: boolean;
  authError: string | null;
  isOnline: boolean;
  profile: PlayerProfile;
  scoresByGame: Record<string, { bestScore: number; plays: number }>;
  recentlyPlayed: string[];
  completedDailyDates: string[];
  completedBonusGamesToday: string[];
  globalPlayers: PlayerProfile[];
  perGameLeaderboard: LeaderboardEntry[];
  communityFeed: CommunityEvent[];
  unreadNotifications: number;
  darkMode: boolean;
  soundMuted: boolean;
  pendingSyncCount: number;
  toasts: ToastNotice[];
  signInWithGoogle: () => Promise<void>;
  signOutUser: () => Promise<void>;
  toggleDarkMode: () => void;
  toggleSoundMuted: () => void;
  updateProfileCustomization: (updates: {
    displayName: string;
    bio: string;
    avatarId: string;
    avatarBg: string;
    avatarFrame: AvatarFrame;
    featuredBadge: string;
  }) => Promise<void>;
  recordGameResult: (gameId: string, score: number) => Promise<void>;
  markSharedChallenge: () => void;
  markNotificationsRead: () => void;
  dismissToast: (id: string) => void;
  subscribeToGameLeaderboard: (gameId: string) => void;
}

const DEFAULT_PROFILE: PlayerProfile = {
  uid: 'guest',
  displayName: 'Guest Challenger',
  avatarId: 'kestrel',
  avatarBg: '#2563EB',
  avatarFrame: 'cobalt',
  bio: 'Playing browser classics offline and online.',
  totalXp: 0,
  gamesPlayedCount: 0,
  badgeCount: 0,
  unlockedBadges: [],
  featuredBadge: '',
  streakDays: 0,
};

function safeReadJson<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

function safeWriteJson(key: string, val: unknown) {
  try {
    localStorage.setItem(key, JSON.stringify(val));
  } catch {
    // Ignore storage quota errors
  }
}

function evaluateUnlockedBadges(params: {
  currentBadges: string[];
  scores: Record<string, { bestScore: number; plays: number }>;
  totalXp: number;
  streakDays: number;
  completedDailyCount: number;
  hasShared: boolean;
  isAuthenticated: boolean;
}): string[] {
  const unlocked = new Set<string>(params.currentBadges);
  const playedIds = Object.keys(params.scores).filter((id) => (params.scores[id]?.plays || 0) > 0);
  const totalPlays = Object.values(params.scores).reduce((acc, s) => acc + (s.plays || 0), 0);

  if (totalPlays >= 1) unlocked.add('first_score');
  if (playedIds.length >= 5) unlocked.add('explorer_5');
  if (playedIds.length >= 12) unlocked.add('polymath_12');
  if (playedIds.length >= 24) unlocked.add('completionist_24');
  if (totalPlays >= 25) unlocked.add('dedicated_25');

  for (const game of GAMES_CATALOG) {
    const best = params.scores[game.id]?.bestScore || 0;
    if (game.category === 'arcade' && best >= 500) unlocked.add('arcade_ace');
    if (game.category === 'puzzle' && best >= 1000) unlocked.add('puzzle_savant');
    if (game.category === 'card-board' && best >= 1000) unlocked.add('card_shark');
    if (game.category === 'word-memory' && best >= 450) unlocked.add('wordsmith');
  }

  if ((params.scores.reaction?.bestScore || 0) >= 750 || (params.scores.mathblitz?.bestScore || 0) >= 750) {
    unlocked.add('lightning_reflex');
  }
  if (params.completedDailyCount >= 1) unlocked.add('daily_victor');
  if (params.streakDays >= 3) unlocked.add('streak_3');
  if (params.totalXp >= 2500) unlocked.add('high_xp_2500');
  if (params.totalXp >= 10000) unlocked.add('high_xp_10000');
  if (params.hasShared) unlocked.add('social_challenger');
  if (params.isAuthenticated) unlocked.add('cloud_synced');

  return Array.from(unlocked).slice(0, 30);
}

const ArcadeContext = createContext<ArcadeContextValue | null>(null);

export const ArcadeProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const isOnline = useOnlineStatus();

  const [prefs, setPrefs] = useState<LocalPrefs>(() => {
    const saved = safeReadJson<LocalPrefs>(STORAGE_KEYS.PREFS, {
      darkMode: true,
      soundMuted: false,
    });
    return saved;
  });

  const [user, setUser] = useState<User | null>(null);
  const [authReady, setAuthReady] = useState(false);
  const [authError, setAuthError] = useState<string | null>(null);

  const [profile, setProfile] = useState<PlayerProfile>(() =>
    safeReadJson<PlayerProfile>(STORAGE_KEYS.PROFILE, DEFAULT_PROFILE)
  );
  const [scoresByGame, setScoresByGame] = useState<Record<string, { bestScore: number; plays: number }>>(() =>
    safeReadJson(STORAGE_KEYS.SCORES, {})
  );
  const [dailyState, setDailyState] = useState<LocalDailyState>(() =>
    safeReadJson<LocalDailyState>(STORAGE_KEYS.DAILY, {
      completedDates: [],
      completedBonusesByDate: {},
      streakDays: 0,
    })
  );
  const [recentlyPlayed, setRecentlyPlayed] = useState<string[]>(() =>
    safeReadJson<string[]>(STORAGE_KEYS.RECENT, [])
  );
  const [pendingSync, setPendingSync] = useState<PendingSyncScore[]>(() =>
    safeReadJson<PendingSyncScore[]>(STORAGE_KEYS.PENDING, [])
  );
  const [hasShared, setHasShared] = useState<boolean>(() =>
    safeReadJson<boolean>(STORAGE_KEYS.SHARED, false)
  );

  const [globalPlayers, setGlobalPlayers] = useState<PlayerProfile[]>([]);
  const [perGameLeaderboard, setPerGameLeaderboard] = useState<LeaderboardEntry[]>([]);
  const [selectedLeaderboardGame, setSelectedLeaderboardGame] = useState<string>('snake');
  const [remoteFeed, setRemoteFeed] = useState<CommunityEvent[]>([]);
  const [unreadNotifications, setUnreadNotifications] = useState(2);
  const [toasts, setToasts] = useState<ToastNotice[]>([]);

  const seenFeedIdsRef = useRef<Set<string>>(new Set());
  const initialFeedLoadedRef = useRef(false);

  const pushToast = useCallback((title: string, detail: string, tone: ToastNotice['tone'] = 'info') => {
    const id = `toast-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
    setToasts((prev) => [...prev.slice(-3), { id, title, detail, tone }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 4500);
  }, []);

  const dismissToast = useCallback((id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  // Sync dark mode class on <html>
  useEffect(() => {
    document.documentElement.classList.toggle('dark', prefs.darkMode);
    setGlobalSoundMuted(prefs.soundMuted);
    safeWriteJson(STORAGE_KEYS.PREFS, prefs);
  }, [prefs]);

  // Persist local states
  useEffect(() => {
    safeWriteJson(STORAGE_KEYS.PROFILE, profile);
  }, [profile]);

  useEffect(() => {
    safeWriteJson(STORAGE_KEYS.SCORES, scoresByGame);
  }, [scoresByGame]);

  useEffect(() => {
    safeWriteJson(STORAGE_KEYS.DAILY, dailyState);
  }, [dailyState]);

  useEffect(() => {
    safeWriteJson(STORAGE_KEYS.RECENT, recentlyPlayed);
  }, [recentlyPlayed]);

  useEffect(() => {
    safeWriteJson(STORAGE_KEYS.PENDING, pendingSync);
  }, [pendingSync]);

  // Startup connection validation
  useEffect(() => {
    testConnection();
  }, []);

  // Firebase Auth listener
  useEffect(() => {
    const unsub = onAuthStateChanged(auth, (firebaseUser) => {
      setUser(firebaseUser);
      setAuthReady(true);
    });
    return () => unsub();
  }, []);

  // Ensure user documents exist and merge local progress on sign-in
  const syncUserCloudBootstrap = useCallback(
    async (firebaseUser: User) => {
      const uid = firebaseUser.uid;
      const privPath = `user_private/${uid}`;
      const pubPath = `players/${uid}`;

      try {
        // 1. Ensure user_private/{uid} exists (required by Master Gate)
        const privRef = doc(db, 'user_private', uid);
        const privSnap = await getDoc(privRef);
        let mergedDailyDates = dailyState.completedDates;

        if (!privSnap.exists()) {
          await setDoc(privRef, {
            uid,
            email: (firebaseUser.email || '').slice(0, 160),
            darkMode: prefs.darkMode,
            soundMuted: prefs.soundMuted,
            completedDailyDates: dailyState.completedDates.slice(-365),
            updatedAt: serverTimestamp(),
          });
        } else {
          const remotePriv = privSnap.data();
          const remoteDates = Array.isArray(remotePriv.completedDailyDates)
            ? (remotePriv.completedDailyDates as string[])
            : [];
          mergedDailyDates = Array.from(new Set([...remoteDates, ...dailyState.completedDates])).slice(-365);
          if (mergedDailyDates.length > remoteDates.length) {
            await updateDoc(privRef, {
              completedDailyDates: mergedDailyDates,
              updatedAt: serverTimestamp(),
            });
          }
          setDailyState((prev) => ({ ...prev, completedDates: mergedDailyDates }));
        }

        // 2. Fetch existing remote game scores & merge with local scores
        const scoresColPath = `user_private/${uid}/game_scores`;
        const remoteScoresSnap = await getDocs(
          query(collection(db, 'user_private', uid, 'game_scores'), where('uid', '==', uid))
        );
        const mergedScores: Record<string, { bestScore: number; plays: number }> = { ...scoresByGame };
        remoteScoresSnap.forEach((docSnap) => {
          const data = docSnap.data() as PersonalGameScore;
          const local = mergedScores[data.gameId] || { bestScore: 0, plays: 0 };
          mergedScores[data.gameId] = {
            bestScore: Math.max(local.bestScore, data.bestScore || 0),
            plays: Math.max(local.plays, data.plays || 0),
          };
        });
        setScoresByGame(mergedScores);

        // Push any local scores higher than remote to user_private/{uid}/game_scores and leaderboard
        for (const [gameId, entry] of Object.entries(mergedScores)) {
          if (entry.plays <= 0) continue;
          const safeGameId = sanitizeId(gameId, 'game', 40);
          const remoteDoc = remoteScoresSnap.docs.find((d) => d.id === safeGameId);
          const remoteData = remoteDoc?.data() as PersonalGameScore | undefined;
          if (!remoteData) {
            await setDoc(doc(db, scoresColPath, safeGameId), {
              uid,
              gameId: safeGameId,
              bestScore: clampScore(entry.bestScore),
              plays: entry.plays,
              updatedAt: serverTimestamp(),
            });
          } else if (entry.bestScore > remoteData.bestScore || entry.plays > remoteData.plays) {
            await updateDoc(doc(db, scoresColPath, safeGameId), {
              bestScore: Math.max(remoteData.bestScore, clampScore(entry.bestScore)),
              plays: Math.max(remoteData.plays, entry.plays),
              updatedAt: serverTimestamp(),
            });
          }
        }

        // 3. Ensure public player profile exists & merge badges/XP
        const pubRef = doc(db, 'players', uid);
        const pubSnap = await getDoc(pubRef);
        const baseName = sanitizeDisplayName(
          profile.uid === uid
            ? profile.displayName
            : firebaseUser.displayName || firebaseUser.email?.split('@')[0] || 'Arcade Player'
        );

        const remotePub = pubSnap.exists() ? (pubSnap.data() as PlayerProfile) : null;
        const combinedXp = Math.max(profile.totalXp, remotePub?.totalXp || 0);
        const combinedStreak = Math.max(dailyState.streakDays, remotePub?.streakDays || 0);
        const combinedBadges = evaluateUnlockedBadges({
          currentBadges: Array.from(new Set([...(remotePub?.unlockedBadges || []), ...profile.unlockedBadges])),
          scores: mergedScores,
          totalXp: combinedXp,
          streakDays: combinedStreak,
          completedDailyCount: mergedDailyDates.length,
          hasShared,
          isAuthenticated: true,
        });

        const playedCount = Object.values(mergedScores).filter((s) => s.plays > 0).length;

        if (!pubSnap.exists()) {
          const initialProfile: PlayerProfile = {
            uid,
            displayName: baseName,
            avatarId: sanitizeId(profile.avatarId || 'champion', 'champion', 40),
            avatarBg: profile.avatarBg || '#2563EB',
            avatarFrame: profile.avatarFrame || 'cobalt',
            bio: sanitizeBio(profile.bio || 'Competing across 24 browser cabinets.'),
            totalXp: combinedXp,
            gamesPlayedCount: playedCount,
            badgeCount: combinedBadges.length,
            unlockedBadges: combinedBadges,
            featuredBadge: profile.featuredBadge || combinedBadges[0] || '',
            streakDays: combinedStreak,
          };
          await setDoc(pubRef, {
            ...initialProfile,
            createdAt: serverTimestamp(),
            updatedAt: serverTimestamp(),
          });
          setProfile(initialProfile);
        } else {
          const syncedProfile: PlayerProfile = {
            uid,
            displayName: sanitizeDisplayName(remotePub?.displayName || baseName),
            avatarId: sanitizeId(remotePub?.avatarId || profile.avatarId, 'kestrel', 40),
            avatarBg: remotePub?.avatarBg || profile.avatarBg,
            avatarFrame: remotePub?.avatarFrame || profile.avatarFrame,
            bio: sanitizeBio(remotePub?.bio ?? profile.bio),
            totalXp: combinedXp,
            gamesPlayedCount: Math.max(playedCount, remotePub?.gamesPlayedCount || 0),
            badgeCount: combinedBadges.length,
            unlockedBadges: combinedBadges,
            featuredBadge: remotePub?.featuredBadge || combinedBadges[0] || '',
            streakDays: combinedStreak,
          };
          await updateDoc(pubRef, {
            totalXp: syncedProfile.totalXp,
            gamesPlayedCount: syncedProfile.gamesPlayedCount,
            badgeCount: syncedProfile.badgeCount,
            unlockedBadges: syncedProfile.unlockedBadges,
            featuredBadge: syncedProfile.featuredBadge,
            streakDays: syncedProfile.streakDays,
            updatedAt: serverTimestamp(),
          });
          setProfile(syncedProfile);
        }

        // Clear pending queue after sync
        if (pendingSync.length > 0) {
          setPendingSync([]);
        }
      } catch (err) {
        if (err instanceof Error && err.message.includes('permission')) {
          handleFirestoreError(err, OperationType.WRITE, `${privPath} | ${pubPath}`);
        } else {
          console.warn('Cloud bootstrap deferred (offline or transient):', err);
        }
      }
    },
    [dailyState.completedDates, dailyState.streakDays, hasShared, pendingSync.length, prefs.darkMode, prefs.soundMuted, profile, scoresByGame]
  );

  // Trigger cloud bootstrap when user signs in and is online
  useEffect(() => {
    if (authReady && user && isOnline) {
      syncUserCloudBootstrap(user);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [authReady, user?.uid, isOnline]);

  // Listen to Global Player XP Leaderboard (top 50)
  useEffect(() => {
    const q = query(collection(db, 'players'), orderBy('totalXp', 'desc'), limit(50));
    const unsub = onSnapshot(
      q,
      (snap) => {
        const list: PlayerProfile[] = [];
        snap.forEach((docSnap) => {
          list.push(docSnap.data() as PlayerProfile);
        });
        setGlobalPlayers(list);
      },
      (error) => {
        handleFirestoreError(error, OperationType.LIST, 'players');
      }
    );
    return () => unsub();
  }, []);

  // Listen to Per-Game Leaderboard
  useEffect(() => {
    const safeGameId = sanitizeId(selectedLeaderboardGame, 'snake', 40);
    const q = query(
      collection(db, 'leaderboard_scores'),
      where('gameId', '==', safeGameId),
      limit(50)
    );
    const unsub = onSnapshot(
      q,
      (snap) => {
        const rows: LeaderboardEntry[] = [];
        snap.forEach((docSnap) => {
          rows.push({ id: docSnap.id, ...(docSnap.data() as LeaderboardEntry) });
        });
        rows.sort((a, b) => b.score - a.score);
        setPerGameLeaderboard(rows);
      },
      (error) => {
        handleFirestoreError(error, OperationType.LIST, 'leaderboard_scores');
      }
    );
    return () => unsub();
  }, [selectedLeaderboardGame]);

  // Listen to Real-Time Community Notifications Feed
  useEffect(() => {
    const q = query(collection(db, 'community_feed'), orderBy('createdAt', 'desc'), limit(25));
    const unsub = onSnapshot(
      q,
      (snap) => {
        const items: CommunityEvent[] = [];
        snap.forEach((docSnap) => {
          const d = docSnap.data();
          const ts = d.createdAt as Timestamp | null;
          items.push({
            id: docSnap.id,
            uid: d.uid,
            displayName: d.displayName,
            avatarId: d.avatarId,
            eventType: d.eventType,
            gameId: d.gameId,
            title: d.title,
            detail: d.detail,
            createdAtMs: ts?.toMillis ? ts.toMillis() : Date.now(),
          });
        });

        if (initialFeedLoadedRef.current) {
          for (const item of items) {
            if (!seenFeedIdsRef.current.has(item.id) && item.uid !== user?.uid) {
              setUnreadNotifications((n) => n + 1);
              pushToast(item.title, `${item.displayName}: ${item.detail}`, 'info');
            }
          }
        }
        items.forEach((i) => seenFeedIdsRef.current.add(i.id));
        initialFeedLoadedRef.current = true;
        setRemoteFeed(items);
      },
      (error) => {
        handleFirestoreError(error, OperationType.LIST, 'community_feed');
      }
    );
    return () => unsub();
  }, [pushToast, user?.uid]);

  const communityFeed = useMemo(() => {
    const merged = [...remoteFeed, ...SYSTEM_RELEASE_NOTIFICATIONS];
    merged.sort((a, b) => b.createdAtMs - a.createdAtMs);
    return merged.slice(0, 30);
  }, [remoteFeed]);

  const signInWithGoogle = useCallback(async () => {
    setAuthError(null);
    try {
      await signInWithPopup(auth, googleProvider);
      pushToast('Signed in with Google', 'Your scores and avatar now sync across devices.', 'success');
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Unable to sign in right now.';
      setAuthError(msg);
      pushToast('Sign-in paused', msg, 'amber');
    }
  }, [pushToast]);

  const signOutUser = useCallback(async () => {
    await signOut(auth);
    setProfile((prev) => ({ ...prev, uid: 'guest' }));
    pushToast('Signed out', 'Local offline progress remains saved on this device.', 'info');
  }, [pushToast]);

  const toggleDarkMode = useCallback(() => {
    setPrefs((prev) => {
      const next = { ...prev, darkMode: !prev.darkMode };
      if (user && isOnline) {
        updateDoc(doc(db, 'user_private', user.uid), {
          darkMode: next.darkMode,
          updatedAt: serverTimestamp(),
        }).catch(() => {});
      }
      return next;
    });
  }, [isOnline, user]);

  const toggleSoundMuted = useCallback(() => {
    setPrefs((prev) => {
      const next = { ...prev, soundMuted: !prev.soundMuted };
      if (user && isOnline) {
        updateDoc(doc(db, 'user_private', user.uid), {
          soundMuted: next.soundMuted,
          updatedAt: serverTimestamp(),
        }).catch(() => {});
      }
      return next;
    });
  }, [isOnline, user]);

  const postCommunityEvent = useCallback(
    async (payload: {
      uid: string;
      displayName: string;
      avatarId: string;
      eventType: CommunityEvent['eventType'];
      gameId: string;
      title: string;
      detail: string;
    }) => {
      if (!isOnline || !auth.currentUser) return;
      const eventId = sanitizeId(`evt_${Date.now()}_${payload.uid.slice(0, 8)}`, 'evt', 64);
      try {
        await setDoc(doc(db, 'community_feed', eventId), {
          uid: payload.uid,
          displayName: sanitizeDisplayName(payload.displayName),
          avatarId: sanitizeId(payload.avatarId, 'kestrel', 40),
          eventType: payload.eventType,
          gameId: sanitizeId(payload.gameId, 'snake', 40),
          title: payload.title.trim().slice(0, 80),
          detail: payload.detail.trim().slice(0, 140),
          createdAt: serverTimestamp(),
        });
      } catch (err) {
        if (err instanceof Error && err.message.includes('permission')) {
          handleFirestoreError(err, OperationType.CREATE, `community_feed/${eventId}`);
        }
      }
    },
    [isOnline]
  );

  const updateProfileCustomization = useCallback(
    async (updates: {
      displayName: string;
      bio: string;
      avatarId: string;
      avatarBg: string;
      avatarFrame: AvatarFrame;
      featuredBadge: string;
    }) => {
      const nextDisplayName = sanitizeDisplayName(updates.displayName);
      const nextBio = sanitizeBio(updates.bio);
      const nextAvatarId = sanitizeId(updates.avatarId, 'kestrel', 40);

      setProfile((prev) => ({
        ...prev,
        displayName: nextDisplayName,
        bio: nextBio,
        avatarId: nextAvatarId,
        avatarBg: updates.avatarBg,
        avatarFrame: updates.avatarFrame,
        featuredBadge: updates.featuredBadge.slice(0, 40),
      }));

      if (user && isOnline) {
        const pubPath = `players/${user.uid}`;
        try {
          await updateDoc(doc(db, 'players', user.uid), {
            displayName: nextDisplayName,
            bio: nextBio,
            avatarId: nextAvatarId,
            avatarBg: updates.avatarBg,
            avatarFrame: updates.avatarFrame,
            featuredBadge: updates.featuredBadge.slice(0, 40),
            updatedAt: serverTimestamp(),
          });
          pushToast('Profile saved', 'Avatar and gamer card synced to the cloud.', 'success');
        } catch (err) {
          handleFirestoreError(err, OperationType.UPDATE, pubPath);
        }
      } else {
        pushToast('Profile saved locally', 'Sign in online to publish changes to the leaderboard.', 'info');
      }
    },
    [isOnline, pushToast, user]
  );

  const recordGameResult = useCallback(
    async (rawGameId: string, rawScore: number) => {
      const gameId = sanitizeId(rawGameId, 'snake', 40);
      const score = clampScore(rawScore);
      const gameMeta = GAME_MAP[gameId];
      if (!gameMeta) return;

      const prevEntry = scoresByGame[gameId] || { bestScore: 0, plays: 0 };
      const isNewHigh = score > prevEntry.bestScore && score > 0;
      const nextEntry = {
        bestScore: Math.max(prevEntry.bestScore, score),
        plays: prevEntry.plays + 1,
      };
      const nextScores = { ...scoresByGame, [gameId]: nextEntry };
      setScoresByGame(nextScores);

      setRecentlyPlayed((prev) => [gameId, ...prev.filter((id) => id !== gameId)].slice(0, 6));

      // Check Daily Challenges
      const todayKey = getTodayUtcDateKey();
      const daily = getDailyChallengeForDate(todayKey);
      let gainedXp = Math.max(15, Math.min(120, Math.round(score / 15) + 15));
      let nextCompletedDates = dailyState.completedDates;
      let nextStreak = dailyState.streakDays;
      const todayBonuses = dailyState.completedBonusesByDate[todayKey] || [];
      let nextBonuses = todayBonuses;

      if (gameId === daily.primaryGameId && score >= daily.primaryTarget && !todayKeyIncluded(dailyState.completedDates, todayKey)) {
        nextCompletedDates = [...dailyState.completedDates, todayKey].slice(-365);
        nextStreak = dailyState.streakDays + 1;
        gainedXp += daily.xpReward;
        pushToast('Daily Challenge Complete!', `+${daily.xpReward} XP earned in ${gameMeta.title}.`, 'amber');
        if (user && isOnline) {
          postCommunityEvent({
            uid: user.uid,
            displayName: profile.displayName,
            avatarId: profile.avatarId,
            eventType: 'DAILY_CHALLENGE',
            gameId,
            title: 'Daily Challenge Cleared',
            detail: `Beat ${daily.primaryTarget} ${gameMeta.scoreUnit} in ${gameMeta.title}`,
          });
        }
      }

      const bonusMatch = daily.bonusGames.find((b) => b.gameId === gameId && score >= b.target);
      if (bonusMatch && !todayBonuses.includes(gameId)) {
        nextBonuses = [...todayBonuses, gameId];
        gainedXp += bonusMatch.xpReward;
        pushToast('Bonus Quest Complete!', `+${bonusMatch.xpReward} XP earned in ${gameMeta.title}.`, 'success');
      }

      setDailyState((prev) => ({
        completedDates: nextCompletedDates,
        completedBonusesByDate: { ...prev.completedBonusesByDate, [todayKey]: nextBonuses },
        streakDays: nextStreak,
      }));

      // Evaluate Badges & Achievements
      const preXp = profile.totalXp + gainedXp;
      const nextBadges = evaluateUnlockedBadges({
        currentBadges: profile.unlockedBadges,
        scores: nextScores,
        totalXp: preXp,
        streakDays: nextStreak,
        completedDailyCount: nextCompletedDates.length,
        hasShared,
        isAuthenticated: !!user,
      });

      const newlyUnlockedIds = nextBadges.filter((id) => !profile.unlockedBadges.includes(id));
      let badgeBonusXp = 0;
      for (const badgeId of newlyUnlockedIds) {
        const def = ACHIEVEMENTS_LIST.find((a) => a.id === badgeId);
        if (def) {
          badgeBonusXp += def.xpReward;
          pushToast(`Badge Unlocked: ${def.title}`, `+${def.xpReward} XP · ${def.description}`, 'amber');
          if (user && isOnline) {
            postCommunityEvent({
              uid: user.uid,
              displayName: profile.displayName,
              avatarId: profile.avatarId,
              eventType: 'ACHIEVEMENT',
              gameId,
              title: `Unlocked ${def.title}`,
              detail: def.description,
            });
          }
        }
      }

      const finalXp = preXp + badgeBonusXp;
      const playedCount = Object.values(nextScores).filter((s) => s.plays > 0).length;

      setProfile((prev) => ({
        ...prev,
        totalXp: finalXp,
        gamesPlayedCount: playedCount,
        badgeCount: nextBadges.length,
        unlockedBadges: nextBadges,
        featuredBadge: prev.featuredBadge || nextBadges[0] || '',
        streakDays: nextStreak,
      }));

      if (isNewHigh) {
        pushToast(`New Personal Best in ${gameMeta.title}`, `${score.toLocaleString()} ${gameMeta.scoreUnit}`, 'success');
      }

      // Sync to Firestore if signed in & online, else queue offline
      if (user && isOnline) {
        const uid = user.uid;
        try {
          // 1. Update private game score
          const scoreDocRef = doc(db, 'user_private', uid, 'game_scores', gameId);
          const existingScoreSnap = await getDoc(scoreDocRef);
          if (!existingScoreSnap.exists()) {
            await setDoc(scoreDocRef, {
              uid,
              gameId,
              bestScore: nextEntry.bestScore,
              plays: nextEntry.plays,
              updatedAt: serverTimestamp(),
            });
          } else {
            const remoteScore = existingScoreSnap.data() as PersonalGameScore;
            await updateDoc(scoreDocRef, {
              bestScore: Math.max(remoteScore.bestScore, nextEntry.bestScore),
              plays: Math.max(remoteScore.plays + 1, nextEntry.plays),
              updatedAt: serverTimestamp(),
            });
          }

          // 2. Update global leaderboard score if > 0
          if (nextEntry.bestScore > 0) {
            const lbId = `${gameId}__${uid}`;
            const lbRef = doc(db, 'leaderboard_scores', lbId);
            const lbSnap = await getDoc(lbRef);
            if (!lbSnap.exists()) {
              await setDoc(lbRef, {
                uid,
                gameId,
                displayName: sanitizeDisplayName(profile.displayName),
                avatarId: sanitizeId(profile.avatarId, 'kestrel', 40),
                avatarBg: profile.avatarBg,
                avatarFrame: profile.avatarFrame,
                score: nextEntry.bestScore,
                createdAt: serverTimestamp(),
                updatedAt: serverTimestamp(),
              });
            } else {
              const existingLb = lbSnap.data() as LeaderboardEntry;
              if (nextEntry.bestScore >= existingLb.score) {
                await updateDoc(lbRef, {
                  displayName: sanitizeDisplayName(profile.displayName),
                  avatarId: sanitizeId(profile.avatarId, 'kestrel', 40),
                  avatarBg: profile.avatarBg,
                  avatarFrame: profile.avatarFrame,
                  score: Math.max(existingLb.score, nextEntry.bestScore),
                  updatedAt: serverTimestamp(),
                });
              }
            }
          }

          // 3. Update public player profile
          await updateDoc(doc(db, 'players', uid), {
            totalXp: finalXp,
            gamesPlayedCount: playedCount,
            badgeCount: nextBadges.length,
            unlockedBadges: nextBadges,
            featuredBadge: profile.featuredBadge || nextBadges[0] || '',
            streakDays: nextStreak,
            updatedAt: serverTimestamp(),
          });

          // 4. Update private daily dates if changed
          if (nextCompletedDates.length > dailyState.completedDates.length) {
            await updateDoc(doc(db, 'user_private', uid), {
              completedDailyDates: nextCompletedDates.slice(-365),
              updatedAt: serverTimestamp(),
            });
          }

          // 5. Post community event on notable new high score
          if (isNewHigh && score >= Math.round(gameMeta.dailyTarget * 0.5)) {
            await postCommunityEvent({
              uid,
              displayName: profile.displayName,
              avatarId: profile.avatarId,
              eventType: 'HIGH_SCORE',
              gameId,
              title: `New High Score in ${gameMeta.title}`,
              detail: `Scored ${score.toLocaleString()} ${gameMeta.scoreUnit}`,
            });
          }
        } catch (err) {
          handleFirestoreError(err, OperationType.WRITE, `game_result/${gameId}`);
        }
      } else if (!isOnline) {
        setPendingSync((prev) => [...prev, { gameId, score, timestamp: Date.now() }]);
      }
    },
    [
      dailyState.completedBonusesByDate,
      dailyState.completedDates,
      dailyState.streakDays,
      hasShared,
      isOnline,
      postCommunityEvent,
      profile.avatarBg,
      profile.avatarFrame,
      profile.avatarId,
      profile.displayName,
      profile.featuredBadge,
      profile.totalXp,
      profile.unlockedBadges,
      pushToast,
      scoresByGame,
      user,
    ]
  );

  const markSharedChallenge = useCallback(() => {
    setHasShared(true);
    safeWriteJson(STORAGE_KEYS.SHARED, true);
    if (!profile.unlockedBadges.includes('social_challenger')) {
      const def = ACHIEVEMENTS_LIST.find((a) => a.id === 'social_challenger');
      const nextBadges = [...profile.unlockedBadges, 'social_challenger'].slice(0, 30);
      const nextXp = profile.totalXp + (def?.xpReward || 150);
      setProfile((prev) => ({
        ...prev,
        totalXp: nextXp,
        badgeCount: nextBadges.length,
        unlockedBadges: nextBadges,
      }));
      if (def) {
        pushToast(`Badge Unlocked: ${def.title}`, `+${def.xpReward} XP · ${def.description}`, 'amber');
      }
      if (user && isOnline) {
        updateDoc(doc(db, 'players', user.uid), {
          totalXp: nextXp,
          badgeCount: nextBadges.length,
          unlockedBadges: nextBadges,
          updatedAt: serverTimestamp(),
        }).catch(() => {});
      }
    }
  }, [isOnline, profile.totalXp, profile.unlockedBadges, pushToast, user]);

  const markNotificationsRead = useCallback(() => {
    setUnreadNotifications(0);
  }, []);

  const subscribeToGameLeaderboard = useCallback((gameId: string) => {
    setSelectedLeaderboardGame(gameId);
  }, []);

  const todayKey = getTodayUtcDateKey();

  const value: ArcadeContextValue = {
    user,
    authReady,
    authError,
    isOnline,
    profile,
    scoresByGame,
    recentlyPlayed,
    completedDailyDates: dailyState.completedDates,
    completedBonusGamesToday: dailyState.completedBonusesByDate[todayKey] || [],
    globalPlayers,
    perGameLeaderboard,
    communityFeed,
    unreadNotifications,
    darkMode: prefs.darkMode,
    soundMuted: prefs.soundMuted,
    pendingSyncCount: pendingSync.length,
    toasts,
    signInWithGoogle,
    signOutUser,
    toggleDarkMode,
    toggleSoundMuted,
    updateProfileCustomization,
    recordGameResult,
    markSharedChallenge,
    markNotificationsRead,
    dismissToast,
    subscribeToGameLeaderboard,
  };

  return <ArcadeContext.Provider value={value}>{children}</ArcadeContext.Provider>;
};

function todayKeyIncluded(dates: string[], key: string): boolean {
  return dates.includes(key);
}

export function useArcade() {
  const ctx = useContext(ArcadeContext);
  if (!ctx) throw new Error('useArcade must be used within ArcadeProvider');
  return ctx;
}
