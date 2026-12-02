export type GameCategory =
  | 'arcade'
  | 'puzzle'
  | 'card-board'
  | 'word-memory'
  | 'reflex-math';

export type GameGenre = 'arcade' | 'action' | 'puzzle' | 'strategy';

export type AvatarFrame = 'none' | 'cobalt' | 'amber' | 'emerald' | 'slate';

export interface GameMeta {
  id: string;
  title: string;
  subtitle: string;
  category: GameCategory;
  genre: GameGenre;
  controlsHint: string;
  objective: string;
  dailyTarget: number;
  scoreUnit: string;
  accentHex: string;
  featuredImage?: string;
}

export interface AchievementDef {
  id: string;
  title: string;
  description: string;
  xpReward: number;
  tier: 'bronze' | 'silver' | 'gold' | 'cobalt';
  iconKey:
    | 'spark'
    | 'compass'
    | 'layers'
    | 'crown'
    | 'flame'
    | 'target'
    | 'puzzle'
    | 'spade'
    | 'book'
    | 'zap'
    | 'shield'
    | 'trophy'
    | 'calendar'
    | 'share'
    | 'cloud'
    | 'star';
}

export interface AvatarOption {
  id: string;
  label: string;
  type: 'image' | 'svg';
  imageSrc?: string;
  symbol?: string;
}

export interface PlayerProfile {
  uid: string;
  displayName: string;
  avatarId: string;
  avatarBg: string;
  avatarFrame: AvatarFrame;
  bio: string;
  totalXp: number;
  gamesPlayedCount: number;
  badgeCount: number;
  unlockedBadges: string[];
  featuredBadge: string;
  streakDays: number;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface UserPrivateState {
  uid: string;
  email: string;
  darkMode: boolean;
  soundMuted: boolean;
  completedDailyDates: string[];
  updatedAt?: unknown;
}

export interface PersonalGameScore {
  uid: string;
  gameId: string;
  bestScore: number;
  plays: number;
  updatedAt?: unknown;
}

export interface LeaderboardEntry {
  id?: string;
  uid: string;
  gameId: string;
  displayName: string;
  avatarId: string;
  avatarBg: string;
  avatarFrame: AvatarFrame;
  score: number;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export type CommunityEventType = 'HIGH_SCORE' | 'ACHIEVEMENT' | 'DAILY_CHALLENGE';

export interface CommunityEvent {
  id: string;
  uid: string;
  displayName: string;
  avatarId: string;
  eventType: CommunityEventType;
  gameId: string;
  title: string;
  detail: string;
  createdAtMs: number;
  isSystemUpdate?: boolean;
}

export interface DailyChallengeDef {
  dateKey: string;
  primaryGameId: string;
  primaryTarget: number;
  primaryTitle: string;
  xpReward: number;
  bonusGames: {
    gameId: string;
    target: number;
    xpReward: number;
  }[];
}

export interface PendingSyncScore {
  gameId: string;
  score: number;
  timestamp: number;
}
