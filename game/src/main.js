// Rung Up! — the wiring: reads the page, drives the state machine in game.js,
// and hands every state change to render.js. Keyboard, mouse and the clock all
// land here; the ?shot= scenes in shots.js stage a frame for screenshots.

import { backspace, backToTitle, createGame, nextLevel, startLevel, submitRung, tick, typeLetter, useHint } from './game.js';
import { buildKeyboard, renderEnd, renderPlay, renderTitle } from './render.js';
import { stageShot } from './shots.js';

const BEST_KEY = 'rung-up-best';

/** The best score this browser has seen, or 0 when storage is unavailable. */
function loadBest() {
  try {
    return Number(localStorage.getItem(BEST_KEY)) || 0;
  } catch {
    return 0;
  }
}

function saveBest(best) {
  try {
    localStorage.setItem(BEST_KEY, String(best));
  } catch {
    // A browser that blocks storage just forgets the best score; the game plays on.
  }
}

function queryElements() {
  const byId = (id) => document.getElementById(id);
  return {
    screenTitle: byId('screen-title'),
    screenPlay: byId('screen-play'),
    screenEnd: byId('screen-end'),
    bestScore: byId('best-score'),
    hudLevel: byId('hud-level'),
    hudScore: byId('hud-score'),
    hudStreak: byId('hud-streak'),
    hudHearts: byId('hud-hearts'),
    hudTime: byId('hud-time'),
    timeFill: byId('time-fill'),
    startWord: byId('start-word'),
    targetWord: byId('target-word'),
    parLine: byId('par-line'),
    ladder: byId('ladder'),
    currentRung: byId('current-rung'),
    feedback: byId('feedback'),
    keyboard: byId('keyboard'),
    btnHint: byId('btn-hint'),
    btnRestart: byId('btn-restart'),
    btnStart: byId('btn-start'),
    btnNext: byId('btn-next'),
    btnAgain: byId('btn-again'),
    endTitle: byId('end-title'),
    endDetail: byId('end-detail'),
    endScore: byId('end-score'),
    endBest: byId('end-best'),
  };
}

/** Draw whichever screen the state says is showing. */
function render(els, game) {
  if (game.status === 'title') renderTitle(els, game);
  else if (game.status === 'playing') renderPlay(els, game);
  else renderEnd(els, game);
}

/** One key press, physical or on-screen: a letter, backspace, or enter to climb. */
function handleKey(els, game, key) {
  if (game.status !== 'playing') return;
  if (key === 'enter') {
    submitRung(game);
    if (game.status !== 'playing') saveBest(game.best);
  } else if (key === 'backspace') {
    backspace(game);
  } else if (/^[a-z]$/.test(key)) {
    typeLetter(game, key);
  }
  render(els, game);
}

/** The clock: one tick a second while a level is being played. */
function startClock(els, game) {
  setInterval(() => {
    if (game.status !== 'playing' || game.demo) return;
    tick(game);
    if (game.status !== 'playing') saveBest(game.best);
    render(els, game);
  }, 1000);
}

/** The buttons on every screen, each wired to one state change. */
function wireButtons(els, game) {
  els.btnStart.addEventListener('click', () => {
    startLevel(game, 1);
    render(els, game);
  });
  els.btnHint.addEventListener('click', () => {
    useHint(game);
    render(els, game);
  });
  els.btnRestart.addEventListener('click', () => {
    startLevel(game, game.level);
    render(els, game);
  });
  els.btnNext.addEventListener('click', () => {
    nextLevel(game);
    render(els, game);
  });
  els.btnAgain.addEventListener('click', () => {
    backToTitle(game);
    render(els, game);
  });
}

function wireKeyboard(els, game) {
  document.addEventListener('keydown', (event) => {
    if (event.metaKey || event.ctrlKey || event.altKey) return;
    if (event.key === 'Enter') {
      event.preventDefault();
      handleKey(els, game, 'enter');
    } else if (event.key === 'Backspace') {
      event.preventDefault();
      handleKey(els, game, 'backspace');
    } else if (/^[a-zA-Z]$/.test(event.key)) {
      handleKey(els, game, event.key.toLowerCase());
    }
  });
  buildKeyboard(els, (key) => handleKey(els, game, key));
}

/**
 * Boot: a plain open shows the title screen; ?shot=start|play|end stages one
 * screenshot scene from the real rules instead, with the clock frozen.
 */
function boot() {
  const els = queryElements();
  const game = createGame(loadBest());
  const params = new URLSearchParams(window.location.search);
  const shot = params.get('shot');
  if (shot) {
    const seed = Number(params.get('seed')) || 1;
    stageShot(shot, game, seed);
    game.demo = true;
  }
  wireButtons(els, game);
  wireKeyboard(els, game);
  startClock(els, game);
  render(els, game);
}

boot();
