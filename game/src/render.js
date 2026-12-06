// Rung Up! — everything the player sees: the three screens, the ladder, the
// letter tiles and the feedback line. It only reads game state and writes DOM.

import { changedIndex } from './ladder.js';

const SCREENS = ['title', 'play', 'end'];

/** The letters of a ladder word as tiles, with the changed letter highlighted. */
function wordTiles(word, previous) {
  return [...word].map((letter, i) => {
    const changed = previous !== null && changedIndex(previous, word) === i;
    return `<span class="letter${changed ? ' changed' : ''}">${letter.toUpperCase()}</span>`;
  }).join('');
}

/** Show one screen, hide the other two. */
export function showScreen(els, name) {
  for (const screen of SCREENS) {
    els[`screen${screen[0].toUpperCase()}${screen.slice(1)}`].hidden = screen !== name;
  }
}

/** The title screen: best score line only. */
export function renderTitle(els, game) {
  showScreen(els, 'title');
  els.bestScore.textContent = String(game.best);
}

/** The play screen: HUD, ladder, typed rung, feedback, keyboard. */
export function renderPlay(els, game) {
  showScreen(els, 'play');
  els.hudLevel.textContent = String(game.level);
  els.hudScore.textContent = String(game.score);
  els.hudStreak.textContent = `x${Math.max(1, Math.min(game.streak, 5))}`;
  els.hudHearts.textContent = '♥'.repeat(game.hearts) + '♡'.repeat(3 - game.hearts);
  els.hudTime.textContent = String(game.timeLeft);
  els.timeFill.style.width = `${(game.timeLeft / game.seconds) * 100}%`;
  els.timeFill.classList.toggle('low', game.timeLeft <= 15);
  els.startWord.textContent = game.start.toUpperCase();
  els.targetWord.textContent = game.target.toUpperCase();
  els.parLine.textContent = `(par ${game.par} rungs)`;

  const rows = [];
  rows.push(`<li class="start-row">${wordTiles(game.start, null)}</li>`);
  for (let i = 0; i < game.rungs.length; i += 1) {
    const previous = i === 0 ? game.start : game.rungs[i - 1];
    rows.push(`<li class="filled-row">${wordTiles(game.rungs[i], previous)}</li>`);
  }
  els.ladder.innerHTML = rows.join('');

  const length = game.start.length;
  const tiles = [];
  for (let i = 0; i < length; i += 1) {
    const letter = game.input[i] || '';
    const cursor = i === game.input.length ? ' cursor' : '';
    tiles.push(`<span class="tile${letter ? ' filled' : ''}${cursor}">${letter.toUpperCase()}</span>`);
  }
  els.currentRung.innerHTML = tiles.join('');

  els.feedback.textContent = game.feedback;
  els.feedback.className = `feedback ${game.feedbackKind}`;
  els.btnHint.disabled = game.status !== 'playing';
}

/** The end screen: level done (with the time bonus) or game over. */
export function renderEnd(els, game) {
  showScreen(els, 'end');
  if (game.status === 'levelDone') {
    els.endTitle.textContent = 'Level complete!';
    els.endDetail.textContent = `You climbed ${game.start.toUpperCase()} to ${game.target.toUpperCase()} in ${game.rungs.length} rungs (par ${game.par}) with ${game.timeLeft}s to spare — time bonus +${game.timeBonus}.`;
    els.btnNext.hidden = false;
    els.btnAgain.hidden = true;
  } else {
    els.endTitle.textContent = 'Climb over';
    els.endDetail.textContent = game.reason === 'time'
      ? `The clock ran out on level ${game.level} — ${game.start.toUpperCase()} to ${game.target.toUpperCase()} stays unclimbed.`
      : `Three wrong rungs on level ${game.level} — ${game.start.toUpperCase()} to ${game.target.toUpperCase()} stays unclimbed.`;
    els.btnNext.hidden = true;
    els.btnAgain.hidden = false;
  }
  els.endScore.textContent = String(game.score);
  els.endBest.textContent = String(game.best);
}

/** Build the on-screen keyboard once; keys call `onKey` with the letter or action. */
export function buildKeyboard(els, onKey) {
  const rows = ['qwertyuiop', 'asdfghjkl', 'zxcvbnm'];
  els.keyboard.innerHTML = '';
  for (const row of rows) {
    const rowEl = document.createElement('div');
    rowEl.className = 'key-row';
    for (const letter of row) {
      const key = document.createElement('button');
      key.type = 'button';
      key.className = 'key';
      key.textContent = letter.toUpperCase();
      key.addEventListener('click', () => onKey(letter));
      rowEl.appendChild(key);
    }
    els.keyboard.appendChild(rowEl);
  }
  const wideRow = document.createElement('div');
  wideRow.className = 'key-row';
  const back = document.createElement('button');
  back.type = 'button';
  back.className = 'key wide';
  back.textContent = '⌫';
  back.addEventListener('click', () => onKey('backspace'));
  const enter = document.createElement('button');
  enter.type = 'button';
  enter.className = 'key wide enter';
  enter.textContent = 'Enter ⏎';
  enter.addEventListener('click', () => onKey('enter'));
  wideRow.append(back, enter);
  els.keyboard.appendChild(wideRow);
}
