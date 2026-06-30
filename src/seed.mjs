/**
 * Create a deterministic Mulberry32 seedable pseudo-random number generator.
 *
 * The same seed always produces the same sequence on every machine and reload,
 * so draws are reproducible without server coordination.
 *
 * @param {number} [seed=1] - Initial seed; coerced to an unsigned 32-bit integer.
 * @returns {{
 *   next: () => number,
 *   range: (min: number, max: number) => number,
 *   int: (min: number, max: number) => number,
 *   seed: (value: number) => number
 * }} RNG API: `next()` yields a float in [0, 1); `range(min, max)` a float in
 *   [min, max); `int(min, max)` an integer in [min, max] inclusive; `seed(value)`
 *   reseeds and returns the new unsigned 32-bit internal state.
 */
export function createRng(seed = 1) {
  let state = 0;

  function reseed(value) {
    state = Number(value) >>> 0;
    return state;
  }

  function next() {
    state = (state + 0x6d2b79f5) >>> 0;
    let value = state;
    value = Math.imul(value ^ (value >>> 15), value | 1);
    value ^= value + Math.imul(value ^ (value >>> 7), value | 61);
    return ((value ^ (value >>> 14)) >>> 0) / 4294967296;
  }

  function range(min, max) {
    return min + next() * (max - min);
  }

  function int(min, max) {
    return Math.floor(next() * (max - min + 1)) + min;
  }

  reseed(seed);

  return {
    next,
    range,
    int,
    seed: reseed,
  };
}
