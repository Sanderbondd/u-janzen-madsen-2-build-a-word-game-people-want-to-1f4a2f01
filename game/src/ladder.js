// Rung Up! — the pure word-ladder logic: no DOM, no state, just words.
// A rung is legal when it changes exactly one letter of the word above it and is a
// real word in the dictionary. The hint walks the shortest path between two words.

/** How many positions differ between two same-length words. */
export function letterDiff(a, b) {
  let diff = 0;
  for (let i = 0; i < a.length; i += 1) if (a[i] !== b[i]) diff += 1;
  return diff;
}

/** True when two same-length words differ in exactly one letter. */
export function differsByOne(a, b) {
  return a.length === b.length && letterDiff(a, b) === 1;
}

/** The index of the single changed letter, or -1 when the words are not one apart. */
export function changedIndex(a, b) {
  if (!differsByOne(a, b)) return -1;
  for (let i = 0; i < a.length; i += 1) if (a[i] !== b[i]) return i;
  return -1;
}

/** Every word in `wordSet` that is one letter away from `word`. */
export function neighbors(word, wordSet) {
  const out = [];
  const letters = 'abcdefghijklmnopqrstuvwxyz';
  for (let i = 0; i < word.length; i += 1) {
    for (const letter of letters) {
      if (letter === word[i]) continue;
      const candidate = word.slice(0, i) + letter + word.slice(i + 1);
      if (wordSet.has(candidate)) out.push(candidate);
    }
  }
  return out;
}

/**
 * The shortest ladder from `from` to `to` (both words included), or null when no
 * ladder exists. Breadth-first search over one-letter neighbours.
 */
export function shortestPath(from, to, wordSet) {
  if (from === to) return [from];
  if (!wordSet.has(from) || !wordSet.has(to)) return null;
  const cameFrom = new Map([[from, null]]);
  const queue = [from];
  for (let head = 0; head < queue.length; head += 1) {
    const word = queue[head];
    for (const next of neighbors(word, wordSet)) {
      if (cameFrom.has(next)) continue;
      cameFrom.set(next, word);
      if (next === to) {
        const path = [to];
        let step = word;
        while (step !== null) {
          path.unshift(step);
          step = cameFrom.get(step);
        }
        return path;
      }
      queue.push(next);
    }
  }
  return null;
}

/**
 * The next rung on the shortest ladder from `current` to `target`, or null when
 * there is no ladder. This is what the Hint button reveals.
 */
export function nextHintWord(current, target, wordSet) {
  const path = shortestPath(current, target, wordSet);
  return path && path.length > 1 ? path[1] : null;
}

/**
 * Check a typed rung against the word above it. Returns { ok, reason } where
 * reason is one of 'short', 'same', 'not-one-letter', 'not-a-word' or null.
 */
export function checkRung(rung, above, wordSet) {
  if (rung.length !== above.length) return { ok: false, reason: 'short' };
  if (rung === above) return { ok: false, reason: 'same' };
  if (!differsByOne(rung, above)) return { ok: false, reason: 'not-one-letter' };
  if (!wordSet.has(rung)) return { ok: false, reason: 'not-a-word' };
  return { ok: true, reason: null };
}
