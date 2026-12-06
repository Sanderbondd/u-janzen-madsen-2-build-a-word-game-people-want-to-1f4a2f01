// Rung Up! — the game state machine. No DOM here: it takes typed words in and
// hands back what happened, so the screen code only renders state. One level is one
// climb from a start word to a target word; every rung must change exactly one
// letter and be a real word. Hearts run out, or the clock, and the climb ends.

import { HINT_COST, MAX_STREAK_MULTIPLIER, POINTS_PER_RUNG, START_HEARTS, TIME_BONUS_PER_SECOND, levelPlan } from './config.js';
import { checkRung, nextHintWord, shortestPath } from './ladder.js';
import { makeRng, pick, shuffled } from './rng.js';
import { LEVEL_PAIRS, wordsForLength } from './words.js';

/** A fresh game: title screen, no level started, best score carried in. */
export function createGame(best) {
  return {
    status: 'title', // title | playing | levelDone | gameOver
    level: 1,
    score: 0,
    streak: 0,
    hearts: START_HEARTS,
    timeLeft: 0,
    seconds: 0,
    start: '',
    target: '',
    par: 0,
    rungs: [],
    input: '',
    feedback: '',
    feedbackKind: '', // good | bad | info
    reason: '', // time | hearts — why the climb ended
    timeBonus: 0,
    best: best || 0,
    demo: false, // screenshot scenes freeze the clock
    wordSet: null,
  };
}

/**
 * Pick a start/target pair for a level beyond the fixed table: a random word, then
 * the first word at exactly `rungs` ladder steps away. Falls back to a fixed pair
 * when the random search comes up empty.
 */
export function pickPair(rng, wordLength, rungs) {
  const wordSet = wordsForLength(wordLength);
  const words = [...wordSet];
  for (let attempt = 0; attempt < 40; attempt += 1) {
    const start = pick(rng, words);
    const candidates = shuffled(rng, words).filter((w) => w !== start);
    for (const target of candidates) {
      const path = shortestPath(start, target, wordSet);
      if (path && path.length - 1 === rungs) return { start, target, par: rungs };
    }
  }
  const fixed = LEVEL_PAIRS[(wordLength - 3) % LEVEL_PAIRS.length];
  return { start: fixed.start, target: fixed.target, par: fixed.par };
}

/** Begin a level: fresh ladder, full hearts, full clock. `seed` fixes the pair. */
export function startLevel(game, level, seed) {
  const plan = levelPlan(level);
  const wordSet = wordsForLength(plan.wordLength);
  let pair;
  if (level <= LEVEL_PAIRS.length) {
    pair = LEVEL_PAIRS[level - 1];
  } else {
    const rungs = plan.wordLength === 5 ? 5 + (plan.extraRungs || 0) : plan.wordLength;
    pair = pickPair(makeRng(seed ?? (Date.now() % 2147483647)), plan.wordLength, rungs);
  }
  game.level = level;
  game.status = 'playing';
  game.hearts = START_HEARTS;
  game.streak = 0;
  game.seconds = plan.seconds;
  game.timeLeft = plan.seconds;
  game.start = pair.start;
  game.target = pair.target;
  game.par = pair.par;
  game.rungs = [];
  game.input = '';
  game.feedback = `Climb from ${pair.start.toUpperCase()} to ${pair.target.toUpperCase()} — change one letter per rung.`;
  game.feedbackKind = 'info';
  game.reason = '';
  game.timeBonus = 0;
  game.wordSet = wordSet;
  return game;
}

/** The word the next rung builds on: the last rung, or the start word. */
export function currentWord(game) {
  return game.rungs.length > 0 ? game.rungs[game.rungs.length - 1] : game.start;
}

/** Add a letter to the rung being typed, up to the word length. */
export function typeLetter(game, letter) {
  if (game.status !== 'playing') return;
  if (game.input.length < game.start.length) game.input += letter.toLowerCase();
}

/** Drop the last letter of the rung being typed. */
export function backspace(game) {
  if (game.status !== 'playing') return;
  game.input = game.input.slice(0, -1);
}

/** Set the typed rung wholesale (used by the Hint button and the screenshots). */
export function setInput(game, word) {
  if (game.status !== 'playing') return;
  game.input = word.toLowerCase().slice(0, game.start.length);
}

function loseHeart(game, message) {
  game.hearts -= 1;
  game.streak = 0;
  game.input = '';
  game.feedback = message;
  game.feedbackKind = 'bad';
  if (game.hearts <= 0) {
    game.status = 'gameOver';
    game.reason = 'hearts';
    game.feedback = 'Out of hearts — the climb ends here.';
  }
}

function finishLevel(game) {
  game.timeBonus = game.timeLeft * TIME_BONUS_PER_SECOND;
  game.score += game.timeBonus;
  game.status = 'levelDone';
  if (game.score > game.best) game.best = game.score;
  game.feedback = `Reached ${game.target.toUpperCase()}! Time bonus +${game.timeBonus}.`;
  game.feedbackKind = 'good';
}

/**
 * Try to climb with the typed rung. A good rung scores 10 points times the streak
 * multiplier (up to x5); a bad one costs a heart. Reaching the target finishes
 * the level with a time bonus.
 */
export function submitRung(game) {
  if (game.status !== 'playing') return { ok: false, reason: 'not-playing' };
  const rung = game.input.toLowerCase();
  const above = currentWord(game);
  const checked = checkRung(rung, above, game.wordSet);
  if (!checked.ok) {
    const messages = {
      short: `That rung needs ${above.length} letters — keep typing.`,
      same: 'That is the word you are standing on — change one letter.',
      'not-one-letter': 'Change exactly one letter of the word above.',
      'not-a-word': `${rung.toUpperCase()} is not a word I know — try another.`,
    };
    loseHeart(game, messages[checked.reason]);
    return { ok: false, reason: checked.reason };
  }
  game.streak += 1;
  const multiplier = Math.min(game.streak, MAX_STREAK_MULTIPLIER);
  const points = POINTS_PER_RUNG * multiplier;
  game.score += points;
  game.rungs.push(rung);
  game.input = '';
  if (rung === game.target) {
    finishLevel(game);
    return { ok: true, reason: 'complete', points };
  }
  game.feedback = `Nice climb! ${rung.toUpperCase()} is a real word. +${points} points.`;
  game.feedbackKind = 'good';
  return { ok: true, reason: 'rung', points };
}

/**
 * The Hint button: reveals the next rung on the shortest ladder, fills it in, and
 * costs 15 points plus the streak. Nothing to reveal when no ladder exists.
 */
export function useHint(game) {
  if (game.status !== 'playing') return { ok: false, reason: 'not-playing' };
  const hint = nextHintWord(currentWord(game), game.target, game.wordSet);
  if (hint === null) {
    game.feedback = 'No ladder from here — restart the level and try another route.';
    game.feedbackKind = 'info';
    return { ok: false, reason: 'no-path' };
  }
  game.score = Math.max(0, game.score - HINT_COST);
  game.streak = 0;
  game.input = hint;
  game.feedback = `Hint: try ${hint.toUpperCase()} — press Enter to climb. (−${HINT_COST} points)`;
  game.feedbackKind = 'info';
  return { ok: true, reason: 'hint', word: hint };
}

/** One second of clock. At zero the climb ends. Frozen while demo is set. */
export function tick(game) {
  if (game.status !== 'playing' || game.demo) return;
  game.timeLeft -= 1;
  if (game.timeLeft <= 0) {
    game.timeLeft = 0;
    game.status = 'gameOver';
    game.reason = 'time';
    game.feedback = 'Time ran out — the climb ends here.';
    game.feedbackKind = 'bad';
  }
}

/** Start the next level, keeping the score and the hearts the player has left. */
export function nextLevel(game) {
  return startLevel(game, game.level + 1);
}

/** Back to the title screen after a finished climb. */
export function backToTitle(game) {
  game.status = 'title';
  game.feedback = '';
  game.feedbackKind = '';
}
