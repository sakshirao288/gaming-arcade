import {
  AchievementDef,
  AvatarFrame,
  AvatarOption,
  CommunityEvent,
  DailyChallengeDef,
  GameCategory,
  GameGenre,
  GameMeta,
} from '../types/arcade';

export const HERO_BANNER_IMAGE = '/src/assets/images/hero_arcade_cabinet_1796205814811.jpg';
export const CATEGORY_ARCADE_IMAGE = '/src/assets/images/category_arcade_cover_1796205814238.jpg';
export const CATEGORY_PUZZLE_IMAGE = '/src/assets/images/category_puzzle_cover_1796205815715.jpg';
export const CATEGORY_CARD_IMAGE = '/src/assets/images/category_card_cover_1796205815353.jpg';
export const AVATAR_CHAMPION_IMAGE = '/src/assets/images/avatar_pack_champion_1796205815495.jpg';

export const CATEGORY_LABELS: Record<GameCategory | 'all', string> = {
  all: 'All Games',
  arcade: 'Arcade',
  puzzle: 'Puzzle & Logic',
  'card-board': 'Card & Board',
  'word-memory': 'Word & Memory',
  'reflex-math': 'Reflex & Math',
};

export const GENRE_LABELS: Record<GameGenre | 'all', string> = {
  all: 'All Games',
  arcade: 'Arcade',
  action: 'Action',
  puzzle: 'Puzzle',
  strategy: 'Strategy',
};

export const GAMES_CATALOG: GameMeta[] = [
  // Arcade (6)
  {
    id: 'snake',
    title: 'Neon Snake',
    subtitle: 'Classic grid serpent with progressive speed waves',
    category: 'arcade',
    genre: 'arcade',
    controlsHint: 'Arrow keys, WASD, or swipe / on-screen D-pad',
    objective: 'Collect energy orbs to grow your tail without hitting walls or yourself.',
    dailyTarget: 140,
    scoreUnit: 'pts',
    accentHex: '#2563EB',
    featuredImage: CATEGORY_ARCADE_IMAGE,
  },
  {
    id: 'breakout',
    title: 'Brick Breaker',
    subtitle: 'Precision paddle ricochet through layered walls',
    category: 'arcade',
    genre: 'arcade',
    controlsHint: 'Mouse / touch drag or Left / Right arrow keys',
    objective: 'Clear multi-hit brick formations and catch bonus score drops.',
    dailyTarget: 450,
    scoreUnit: 'pts',
    accentHex: '#0EA5E9',
  },
  {
    id: 'invaders',
    title: 'Starfield Invaders',
    subtitle: 'Wave-based orbital defense against descending fleets',
    category: 'arcade',
    genre: 'action',
    controlsHint: 'Left / Right to strafe, Space or Fire button to shoot',
    objective: 'Eliminate incoming alien squadrons before they breach your line.',
    dailyTarget: 600,
    scoreUnit: 'pts',
    accentHex: '#2563EB',
  },
  {
    id: 'asteroids',
    title: 'Asteroid Drift',
    subtitle: 'Zero-gravity vector thruster and boulder splitter',
    category: 'arcade',
    genre: 'action',
    controlsHint: 'Rotate Left/Right, Thrust Up, Fire with Space',
    objective: 'Fracture drifting asteroids into smaller fragments while dodging debris.',
    dailyTarget: 500,
    scoreUnit: 'pts',
    accentHex: '#6366F1',
  },
  {
    id: 'flappy',
    title: 'Flappy Glide',
    subtitle: 'Rhythmic altitude threading through steel gates',
    category: 'arcade',
    genre: 'arcade',
    controlsHint: 'Spacebar, Click, or Tap anywhere to boost',
    objective: 'Navigate narrow vertical gaps cleanly to build a steady flight streak.',
    dailyTarget: 150,
    scoreUnit: 'pts',
    accentHex: '#0284C7',
  },
  {
    id: 'runner',
    title: 'Horizon Runner',
    subtitle: 'High-speed endless desert dash with double obstacles',
    category: 'arcade',
    genre: 'action',
    controlsHint: 'Up / Space to jump, Down to crouch',
    objective: 'Time leaps over ground barriers and duck beneath aerial drones.',
    dailyTarget: 350,
    scoreUnit: 'pts',
    accentHex: '#D97706',
  },

  // Puzzle & Logic (6)
  {
    id: 'game2048',
    title: '2048 Merge',
    subtitle: 'Exponential tile sliding on a 4x4 tactical board',
    category: 'puzzle',
    genre: 'puzzle',
    controlsHint: 'Arrow keys, swipe, or directional pad buttons',
    objective: 'Combine matching powers of two to forge the 2048 tile and beyond.',
    dailyTarget: 1200,
    scoreUnit: 'pts',
    accentHex: '#D97706',
    featuredImage: CATEGORY_PUZZLE_IMAGE,
  },
  {
    id: 'minesweeper',
    title: 'Minesweeper',
    subtitle: 'Deductive minefield clearing with flag markers',
    category: 'puzzle',
    genre: 'puzzle',
    controlsHint: 'Click to reveal, Flag toggle or Right-click to mark mines',
    objective: 'Uncover every safe tile on the 9x9 grid without triggering a mine.',
    dailyTarget: 600,
    scoreUnit: 'pts',
    accentHex: '#059669',
  },
  {
    id: 'tetris',
    title: 'Tetromino Stack',
    subtitle: '7-bag block rotation with ghost preview & hard drop',
    category: 'puzzle',
    genre: 'puzzle',
    controlsHint: 'Left/Right move, Up rotate, Down soft drop, Space hard drop',
    objective: 'Complete horizontal lines simultaneously for multi-line score bonuses.',
    dailyTarget: 500,
    scoreUnit: 'pts',
    accentHex: '#2563EB',
  },
  {
    id: 'sudoku',
    title: 'Sudoku 9x9',
    subtitle: 'Pure logic number placement with pencil note mode',
    category: 'puzzle',
    genre: 'puzzle',
    controlsHint: 'Select a cell and tap 1-9 or use keyboard digits',
    objective: 'Fill every row, column, and 3x3 box with digits 1 through 9.',
    dailyTarget: 800,
    scoreUnit: 'pts',
    accentHex: '#0F766E',
  },
  {
    id: 'lightsout',
    title: 'Lights Out',
    subtitle: '5x5 cross-toggle circuit board puzzle',
    category: 'puzzle',
    genre: 'puzzle',
    controlsHint: 'Click or tap any node to invert it and its 4 neighbors',
    objective: 'Extinguish every lit cell on the board in as few moves as possible.',
    dailyTarget: 400,
    scoreUnit: 'pts',
    accentHex: '#D97706',
  },
  {
    id: 'sliding15',
    title: 'Sliding 15',
    subtitle: 'Solvable 4x4 numbered tile restoration puzzle',
    category: 'puzzle',
    genre: 'puzzle',
    controlsHint: 'Click any tile adjacent to the empty slot or use Arrow keys',
    objective: 'Arrange tiles 1 through 15 in ascending order.',
    dailyTarget: 500,
    scoreUnit: 'pts',
    accentHex: '#2563EB',
  },

  // Card & Board (5)
  {
    id: 'solitaire',
    title: 'Klondike Solitaire',
    subtitle: 'Full 52-card tableau patience with foundation auto-sort',
    category: 'card-board',
    genre: 'strategy',
    controlsHint: 'Tap a card to select, then tap destination stack or foundation',
    objective: 'Sort all four suits from Ace to King onto the foundation piles.',
    dailyTarget: 500,
    scoreUnit: 'pts',
    accentHex: '#059669',
    featuredImage: CATEGORY_CARD_IMAGE,
  },
  {
    id: 'blackjack',
    title: 'Blackjack 21',
    subtitle: 'Classic dealer showdown with double-down bankroll stakes',
    category: 'card-board',
    genre: 'strategy',
    controlsHint: 'Choose stake, then Hit, Stand, or Double Down',
    objective: 'Beat the dealer hand without exceeding 21 to grow your chip stack.',
    dailyTarget: 1200,
    scoreUnit: 'chips',
    accentHex: '#059669',
  },
  {
    id: 'connect4',
    title: 'Connect Four',
    subtitle: 'Vertical gravity strategy against a lookahead bot',
    category: 'card-board',
    genre: 'strategy',
    controlsHint: 'Click any column header or slot to drop your cobalt disc',
    objective: 'Align four discs horizontally, vertically, or diagonally before the bot.',
    dailyTarget: 400,
    scoreUnit: 'pts',
    accentHex: '#2563EB',
  },
  {
    id: 'reversi',
    title: 'Reversi Othello',
    subtitle: 'Corner-control disc capture against positional AI',
    category: 'card-board',
    genre: 'strategy',
    controlsHint: 'Tap highlighted valid squares to outflank opponent discs',
    objective: 'Control the majority of the 64 board squares when no moves remain.',
    dailyTarget: 450,
    scoreUnit: 'pts',
    accentHex: '#0F766E',
  },
  {
    id: 'checkers',
    title: 'Grand Checkers',
    subtitle: '8x8 tactical draughts with multi-jumps and kings',
    category: 'card-board',
    genre: 'strategy',
    controlsHint: 'Select a piece to view legal moves and capture paths',
    objective: 'Capture all opponent pieces or block every legal move.',
    dailyTarget: 500,
    scoreUnit: 'pts',
    accentHex: '#B45309',
  },

  // Word & Memory (4)
  {
    id: 'wordguess',
    title: 'Lexicon 5',
    subtitle: 'Six-attempt five-letter word deduction puzzle',
    category: 'word-memory',
    genre: 'puzzle',
    controlsHint: 'Type letters on keyboard or tap the on-screen keys',
    objective: 'Deduce the hidden five-letter word using exact and near-match clues.',
    dailyTarget: 400,
    scoreUnit: 'pts',
    accentHex: '#059669',
  },
  {
    id: 'memory',
    title: 'Memory Pairs',
    subtitle: 'Symbol deck matching with consecutive combo multipliers',
    category: 'word-memory',
    genre: 'puzzle',
    controlsHint: 'Click or tap two cards per turn to reveal matching pairs',
    objective: 'Clear all 8 pairs with minimal mistakes to maximize combo points.',
    dailyTarget: 600,
    scoreUnit: 'pts',
    accentHex: '#2563EB',
  },
  {
    id: 'simon',
    title: 'Simon Echo',
    subtitle: 'Harmonic four-quadrant audio-visual sequence recall',
    category: 'word-memory',
    genre: 'arcade',
    controlsHint: 'Click pads or press keys 1-4 to repeat the growing melody',
    objective: 'Echo increasingly long tonal sequences without a single misstep.',
    dailyTarget: 250,
    scoreUnit: 'pts',
    accentHex: '#D97706',
  },
  {
    id: 'wordsearch',
    title: 'Word Search Grid',
    subtitle: 'High-legibility 10x10 word hunt with 4-tier hints',
    category: 'word-memory',
    genre: 'puzzle',
    controlsHint: 'Tap start letter and end letter of a word, or use Hints',
    objective: 'Locate all six hidden words across horizontal, vertical, and diagonal lines.',
    dailyTarget: 500,
    scoreUnit: 'pts',
    accentHex: '#0284C7',
  },

  // Reflex & Math (3)
  {
    id: 'whackamole',
    title: 'Target Blitz',
    subtitle: '30-second rapid 3x3 target strike with golden bonuses',
    category: 'reflex-math',
    genre: 'arcade',
    controlsHint: 'Tap targets or press keys 1-9 matching the 3x3 grid',
    objective: 'Hit active targets quickly while avoiding decoy traps.',
    dailyTarget: 350,
    scoreUnit: 'pts',
    accentHex: '#D97706',
  },
  {
    id: 'reaction',
    title: 'Reaction Gauge',
    subtitle: 'Five-round millisecond visual reflex benchmark',
    category: 'reflex-math',
    genre: 'action',
    controlsHint: 'Click or press Space the instant the signal panel turns green',
    objective: 'Achieve the lowest 5-round average reaction time for maximum points.',
    dailyTarget: 700,
    scoreUnit: 'pts',
    accentHex: '#059669',
  },
  {
    id: 'mathblitz',
    title: 'Speed Math Blitz',
    subtitle: '60-second mental arithmetic sprint with streak multipliers',
    category: 'reflex-math',
    genre: 'action',
    controlsHint: 'Tap the correct answer button or press keys 1-4',
    objective: 'Solve rapid arithmetic equations accurately to stack streak multipliers.',
    dailyTarget: 400,
    scoreUnit: 'pts',
    accentHex: '#2563EB',
  },
];

export const GAME_MAP: Record<string, GameMeta> = Object.fromEntries(
  GAMES_CATALOG.map((g) => [g.id, g])
);

export const ACHIEVEMENTS_LIST: AchievementDef[] = [
  {
    id: 'first_score',
    title: 'First Quarter',
    description: 'Complete any game and record your first verified score.',
    xpReward: 100,
    tier: 'bronze',
    iconKey: 'spark',
  },
  {
    id: 'explorer_5',
    title: 'Arcade Regular',
    description: 'Play 5 different games across the Kestrel library.',
    xpReward: 200,
    tier: 'bronze',
    iconKey: 'compass',
  },
  {
    id: 'polymath_12',
    title: 'Cabinet Polymath',
    description: 'Record scores in at least 12 unique browser games.',
    xpReward: 400,
    tier: 'silver',
    iconKey: 'layers',
  },
  {
    id: 'completionist_24',
    title: 'Full Spectrum',
    description: 'Play all 24 browser games in the Kestrel Arcade catalog.',
    xpReward: 1000,
    tier: 'gold',
    iconKey: 'crown',
  },
  {
    id: 'arcade_ace',
    title: 'Reflex Pilot',
    description: 'Score 500+ points in any Arcade category game.',
    xpReward: 250,
    tier: 'silver',
    iconKey: 'zap',
  },
  {
    id: 'puzzle_savant',
    title: 'Logic Architect',
    description: 'Score 1,000+ points in any Puzzle & Logic game.',
    xpReward: 300,
    tier: 'silver',
    iconKey: 'puzzle',
  },
  {
    id: 'card_shark',
    title: 'Felt Table Tactician',
    description: 'Score 1,000+ points or chips in a Card & Board game.',
    xpReward: 300,
    tier: 'silver',
    iconKey: 'spade',
  },
  {
    id: 'wordsmith',
    title: 'Lexicon Scholar',
    description: 'Score 450+ points in a Word & Memory challenge.',
    xpReward: 250,
    tier: 'silver',
    iconKey: 'book',
  },
  {
    id: 'lightning_reflex',
    title: 'Sub-250ms Reflex',
    description: 'Score 750+ points in Reaction Gauge or Speed Math Blitz.',
    xpReward: 350,
    tier: 'cobalt',
    iconKey: 'target',
  },
  {
    id: 'daily_victor',
    title: 'Daily Contender',
    description: 'Complete a Featured Daily Challenge target.',
    xpReward: 300,
    tier: 'gold',
    iconKey: 'calendar',
  },
  {
    id: 'streak_3',
    title: 'Three-Day Rhythm',
    description: 'Maintain a 3-day Daily Challenge streak.',
    xpReward: 450,
    tier: 'gold',
    iconKey: 'flame',
  },
  {
    id: 'high_xp_2500',
    title: 'High Roller',
    description: 'Accumulate 2,500 total Arcade XP across sessions.',
    xpReward: 350,
    tier: 'cobalt',
    iconKey: 'trophy',
  },
  {
    id: 'high_xp_10000',
    title: 'Grandmaster Rank',
    description: 'Accumulate 10,000 total Arcade XP.',
    xpReward: 800,
    tier: 'gold',
    iconKey: 'star',
  },
  {
    id: 'dedicated_25',
    title: 'Quarter Century',
    description: 'Log 25 total completed game sessions.',
    xpReward: 300,
    tier: 'silver',
    iconKey: 'shield',
  },
  {
    id: 'social_challenger',
    title: 'Rivalry Starter',
    description: 'Share a score challenge link with friends or teammates.',
    xpReward: 150,
    tier: 'bronze',
    iconKey: 'share',
  },
  {
    id: 'cloud_synced',
    title: 'Cloud Carrier',
    description: 'Connect Google Sign-In to sync scores to the global leaderboard.',
    xpReward: 200,
    tier: 'cobalt',
    iconKey: 'cloud',
  },
];

export const AVATAR_OPTIONS: AvatarOption[] = [
  { id: 'champion', label: 'Champion', type: 'image', imageSrc: AVATAR_CHAMPION_IMAGE },
  { id: 'kestrel', label: 'Kestrel Crest', type: 'svg', symbol: 'kestrel' },
  { id: 'knight', label: 'Chess Knight', type: 'svg', symbol: 'knight' },
  { id: 'rocket', label: 'Orbital Craft', type: 'svg', symbol: 'rocket' },
  { id: 'prism', label: 'Logic Prism', type: 'svg', symbol: 'prism' },
  { id: 'ace', label: 'Ace Spade', type: 'svg', symbol: 'ace' },
  { id: 'bolt', label: 'Volt Core', type: 'svg', symbol: 'bolt' },
  { id: 'owl', label: 'Night Owl', type: 'svg', symbol: 'owl' },
];

export const AVATAR_BG_SWATCHES = [
  { id: '#1E293B', label: 'Obsidian' },
  { id: '#2563EB', label: 'Cobalt' },
  { id: '#0F766E', label: 'Teal' },
  { id: '#B45309', label: 'Amber' },
  { id: '#059669', label: 'Emerald' },
  { id: '#4338CA', label: 'Indigo' },
];

export const AVATAR_FRAMES: { id: AvatarFrame; label: string }[] = [
  { id: 'none', label: 'Clean' },
  { id: 'cobalt', label: 'Cobalt Ring' },
  { id: 'amber', label: 'Trophy Gold' },
  { id: 'emerald', label: 'Emerald' },
  { id: 'slate', label: 'Brushed Steel' },
];

export function getTodayUtcDateKey(date = new Date()): string {
  return date.toISOString().slice(0, 10);
}

export function getDailyChallengeForDate(dateKey: string): DailyChallengeDef {
  // Deterministic hash from YYYY-MM-DD
  let hash = 0;
  for (let i = 0; i < dateKey.length; i++) {
    hash = (hash * 31 + dateKey.charCodeAt(i)) >>> 0;
  }
  const primaryIdx = hash % GAMES_CATALOG.length;
  const primaryGame = GAMES_CATALOG[primaryIdx];
  const bonus1 = GAMES_CATALOG[(primaryIdx + 7) % GAMES_CATALOG.length];
  const bonus2 = GAMES_CATALOG[(primaryIdx + 14) % GAMES_CATALOG.length];

  return {
    dateKey,
    primaryGameId: primaryGame.id,
    primaryTarget: primaryGame.dailyTarget,
    primaryTitle: `${primaryGame.title} Challenge`,
    xpReward: 350,
    bonusGames: [
      {
        gameId: bonus1.id,
        target: Math.round(bonus1.dailyTarget * 0.8),
        xpReward: 180,
      },
      {
        gameId: bonus2.id,
        target: Math.round(bonus2.dailyTarget * 0.8),
        xpReward: 180,
      },
    ],
  };
}

export function getSecondsUntilNextUtcDay(): number {
  const now = new Date();
  const next = Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate() + 1);
  return Math.max(0, Math.floor((next - now.getTime()) / 1000));
}

export const SYSTEM_RELEASE_NOTIFICATIONS: CommunityEvent[] = [
  {
    id: 'sys-24-games',
    uid: 'system',
    displayName: 'Kestrel Arcade',
    avatarId: 'kestrel',
    eventType: 'ACHIEVEMENT',
    gameId: 'solitaire',
    title: '24 Browser Cabinets Ready',
    detail: 'All 24 instant-play games are cached for offline play and cross-device score sync.',
    createdAtMs: Date.now() - 1000 * 60 * 18,
    isSystemUpdate: true,
  },
  {
    id: 'sys-daily-rotation',
    uid: 'system',
    displayName: 'Kestrel Arcade',
    avatarId: 'kestrel',
    eventType: 'DAILY_CHALLENGE',
    gameId: getDailyChallengeForDate(getTodayUtcDateKey()).primaryGameId,
    title: 'Daily Challenge Reset Live',
    detail: 'New UTC daily quests and bonus XP multipliers are active now.',
    createdAtMs: Date.now() - 1000 * 60 * 55,
    isSystemUpdate: true,
  },
];
