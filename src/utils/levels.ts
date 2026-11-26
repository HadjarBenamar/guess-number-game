import { LevelTier } from '../types';

export const LEVEL_TIERS: LevelTier[] = [
  { level: 1, title: 'Squire', threshold: 0 },
  { level: 2, title: 'Knight', threshold: 1000 },
  { level: 3, title: 'Guardian', threshold: 3000 },
  { level: 4, title: 'Paladin', threshold: 5000 },
  { level: 5, title: 'Champion', threshold: 12000 },
  { level: 6, title: 'Legend', threshold: 25000 },
];

export function getTierForLevel(level: number): LevelTier {
  const tier = LEVEL_TIERS.find((t) => t.level === level);
  return tier || LEVEL_TIERS[0];
}

export function getNextTier(currentLevel: number): LevelTier | null {
  const nextTier = LEVEL_TIERS.find((t) => t.level === currentLevel + 1);
  return nextTier || null;
}

export function canLevelUp(xp: number, currentLevel: number): boolean {
  const next = getNextTier(currentLevel);
  if (!next) return false;
  return xp >= next.threshold;
}

export interface LevelProgress {
  currentTier: LevelTier;
  nextTier: LevelTier | null;
  floorXp: number;
  nextThresholdXp: number;
  progressPercent: number;
  canIncrease: boolean;
}

export function getLevelProgress(xp: number, currentLevel: number): LevelProgress {
  const currentTier = getTierForLevel(currentLevel);
  const nextTier = getNextTier(currentLevel);
  const floorXp = currentTier.threshold;

  if (!nextTier) {
    return {
      currentTier,
      nextTier: null,
      floorXp,
      nextThresholdXp: currentTier.threshold,
      progressPercent: 100,
      canIncrease: false,
    };
  }

  const nextThresholdXp = nextTier.threshold;
  const range = nextThresholdXp - floorXp;
  const earnedInRange = Math.max(0, xp - floorXp);
  const progressPercent = Math.min(100, Math.max(0, (earnedInRange / range) * 100));

  return {
    currentTier,
    nextTier,
    floorXp,
    nextThresholdXp,
    progressPercent,
    canIncrease: xp >= nextThresholdXp,
  };
}
