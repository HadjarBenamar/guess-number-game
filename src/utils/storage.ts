import { UserProfile, ThemeMode } from '../types';

const STORAGE_KEY = 'gtn_user_profile';
const THEME_KEY = 'gtn_theme';

const DEFAULT_PROFILE: UserProfile = {
  nickname: 'Player',
  hasCustomNickname: false,
  xp: 0,
  level: 1,
  stats: {
    gamesPlayed: 0,
    gamesWon: 0,
    currentStreak: 0,
    bestStreak: 0,
  },
};

/**
 * Persists ONLY user profile data (nickname, XP, level, stats counters).
 * Guesses and active games are NEVER saved to localStorage.
 */
export function loadUserProfile(): UserProfile {
  try {
    // Purge any legacy game/guesses storage keys so no old guesses ever survive
    localStorage.removeItem('gtn_active_bot_game');
    localStorage.removeItem('gtn_game_history');

    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return DEFAULT_PROFILE;
    const parsed = JSON.parse(raw);
    return {
      nickname: typeof parsed.nickname === 'string' && parsed.nickname.trim() ? parsed.nickname.slice(0, 12) : 'Player',
      hasCustomNickname: Boolean(parsed.hasCustomNickname),
      xp: typeof parsed.xp === 'number' && parsed.xp >= 0 ? parsed.xp : 0,
      level: typeof parsed.level === 'number' && parsed.level >= 1 ? parsed.level : 1,
      stats: {
        gamesPlayed: Number(parsed.stats?.gamesPlayed) || 0,
        gamesWon: Number(parsed.stats?.gamesWon) || 0,
        currentStreak: Number(parsed.stats?.currentStreak) || 0,
        bestStreak: Number(parsed.stats?.bestStreak) || 0,
      },
    };
  } catch {
    return DEFAULT_PROFILE;
  }
}

export function saveUserProfile(profile: UserProfile): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(profile));
  } catch {
    // Storage quota or private mode fallback
  }
}

/**
 * Persists theme preference ('light' | 'dark').
 * Default is light mode.
 */
export function loadTheme(): ThemeMode {
  try {
    const saved = localStorage.getItem(THEME_KEY);
    if (saved === 'dark' || saved === 'light') return saved;
    return 'light';
  } catch {
    return 'light';
  }
}

export function saveTheme(theme: ThemeMode): void {
  try {
    localStorage.setItem(THEME_KEY, theme);
  } catch {
    // Storage quota or private mode fallback
  }
}
