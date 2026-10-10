/**
 * Streak levels, highest first. `key` indexes the translated names in
 * StreakModal.
 */

export const LEVELS = [
  {
    level: 4,
    minStreak: 50,
    key: 'beast',
    icon: '💀',
    color: 'text-red-500',
    bg: 'bg-red-500/20',
  },
  {
    level: 3,
    minStreak: 22,
    key: 'legend',
    icon: '👑',
    color: 'text-purple-500',
    bg: 'bg-purple-500/20',
  },
  {
    level: 2,
    minStreak: 8,
    key: 'focus',
    icon: '🎯',
    color: 'text-blue-500',
    bg: 'bg-blue-500/20',
  },
  {
    level: 1,
    minStreak: 0,
    key: 'flame',
    icon: '🔥',
    color: 'text-orange-500',
    bg: 'bg-orange-500/20',
  },
];

export const getLevelByStreak = (streak) =>
  LEVELS.find((l) => streak >= l.minStreak) || LEVELS[LEVELS.length - 1];
