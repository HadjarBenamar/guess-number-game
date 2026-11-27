export type GameMode = 'bot' | 'online' | 'race' | 'pass-and-play';

export type AppScreen = 'home' | 'bot-game' | 'online-room' | 'pass-and-play' | 'profile';

export type ThemeMode = 'light' | 'dark';

export interface LevelTier {
  level: number;
  title: string;
  threshold: number;
}

export interface UserStats {
  gamesPlayed: number;
  gamesWon: number;
  currentStreak: number;
  bestStreak: number;
}

export interface UserProfile {
  nickname: string;
  hasCustomNickname: boolean;
  xp: number;
  level: number;
  stats: UserStats;
}

export interface GuessFeedback {
  greenCount: number;
  yellowCount: number;
}

export interface GuessRecord {
  guessNumber: number;
  guess: string;
  greenCount: number;
  yellowCount: number;
  guessesLeftAfter?: number;
  timestamp: number;
  guesser?: string;
}

export interface ActiveBotGame {
  id: string;
  obfuscatedSecret: string;
  guesses: GuessRecord[];
  isGameOver: boolean;
  outcome: 'win' | 'loss' | null;
  secretRevealed?: string;
  startTime: number;
}
