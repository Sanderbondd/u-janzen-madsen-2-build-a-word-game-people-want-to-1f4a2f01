// Rung Up! — level table and scoring rules, one place so the rules stay consistent.
// Levels climb 3-letter words, then 4, then 5, then keep climbing 5-letter ladders
// that grow one rung longer each level while the clock stays tight.
export const LEVELS = [
  { wordLength: 3, seconds: 90 },
  { wordLength: 4, seconds: 120 },
  { wordLength: 5, seconds: 150 },
];

/** Level plan for any level number (1-based): after the table, 5-letter ladders grow. */
export function levelPlan(level) {
  if (level <= LEVELS.length) return LEVELS[level - 1];
  const extra = level - LEVELS.length;
  return { wordLength: 5, seconds: 150, extraRungs: extra };
}

export const POINTS_PER_RUNG = 10;
export const HINT_COST = 15;
export const TIME_BONUS_PER_SECOND = 2;
export const START_HEARTS = 3;
export const MAX_STREAK_MULTIPLIER = 5;
