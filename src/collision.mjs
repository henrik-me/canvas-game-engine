const defaultAabbOf = (entity) => ({
  x: entity.x,
  y: entity.y,
  w: entity.w,
  h: entity.h,
});

const isCollisionCandidate = (entity) => entity?.alive !== false;

/**
 * Test whether two axis-aligned bounding boxes overlap.
 *
 * AABBs use closed intervals: touching edges or corners count as overlap.
 *
 * @param {{x: number, y: number, w: number, h: number}} a - First AABB (x/y top-left, w/h size).
 * @param {{x: number, y: number, w: number, h: number}} b - Second AABB.
 * @returns {boolean} True when the boxes intersect or touch.
 */
export const aabbOverlap = (a, b) => (
  a.x <= b.x + b.w
  && a.x + a.w >= b.x
  && a.y <= b.y + b.h
  && a.y + a.h >= b.y
);

/**
 * Collect every overlapping pair between two groups of entities.
 *
 * Entities whose `alive` field is strictly `false` are skipped.
 *
 * @param {Iterable<object>} groupA - First group of entities (nullish treated as empty).
 * @param {Iterable<object>} groupB - Second group of entities (nullish treated as empty).
 * @param {object} [opts] - Options.
 * @param {(entity: object) => {x: number, y: number, w: number, h: number}} [opts.aabbOf] - Maps an entity to its AABB; defaults to reading `x`/`y`/`w`/`h`.
 * @returns {Array<{a: object, b: object}>} One `{ a, b }` record per overlapping pair.
 */
export const groupCollisions = (groupA, groupB, opts = {}) => {
  const { aabbOf = defaultAabbOf } = opts ?? {};
  const pairs = [];

  for (const a of groupA ?? []) {
    if (!isCollisionCandidate(a)) {
      continue;
    }

    const aAabb = aabbOf(a);

    for (const b of groupB ?? []) {
      if (!isCollisionCandidate(b)) {
        continue;
      }

      if (aabbOverlap(aAabb, aabbOf(b))) {
        pairs.push({ a, b });
      }
    }
  }

  return pairs;
};
