// The screenshot scenes behind ?shot=start|play|end. Each one plays the real rules
// forward from a fresh level, so every frame is what a short game really looks
// like and the same seed always gives the same frame. The clock stays frozen
// (main.js sets demo), so a scene never times out mid-shot.

import { createGame, setInput, startLevel, submitRung } from './game.js';

/** Type a whole rung letter by letter, then climb with it. */
function playRung(game, word) {
  setInput(game, '');
  for (const letter of word) {
    // The rung is set in full: typing it out letter by letter would do the same.
    setInput(game, game.input + letter);
  }
  submitRung(game);
}

/**
 * Set `game` to the named scene (start, play or end; any other name is start).
 * Start shows the title screen. Play is mid-climb on level 1 with two rungs in
 * and the third half typed. End is level 1 finished, on the end screen.
 */
export function stageShot(name, game, seed) {
  if (name !== 'play' && name !== 'end') {
    const fresh = createGame(0);
    Object.assign(game, fresh);
    return game;
  }
  startLevel(game, 1, seed);
  playRung(game, 'cot');
  playRung(game, 'dot');
  if (name === 'play') {
    setInput(game, 'do');
    game.feedback = 'Two rungs climbed — one more to reach DOG!';
    game.feedbackKind = 'info';
    return game;
  }
  playRung(game, 'dog');
  return game;
}
