# Changelog

All notable changes to **canvas-game-engine** are documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.1.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [v0.1.0] — 2026-06-30

Initial public release: the Canvas 2D engine extracted from
[`henrik-me/sub-invaders`](https://github.com/henrik-me/sub-invaders) at commit
[`714a356`](https://github.com/henrik-me/sub-invaders/commit/714a356) and
packaged as a standalone, zero-dependency library during sub-invaders **CS13**
(the engine-extraction change set).

### Added

- **Nine engine modules** under `src/`, each a vanilla ES2022 `.mjs` file built
  on the Node 20+ / browser standard library with zero npm dependencies:
  - `loop.mjs` — fixed-timestep update plus variable-rate render loop with
    accumulator clamp (`createLoop`).
  - `entity.mjs` — base entity with position, velocity, dimensions, AABB, and
    alive state (`Entity`).
  - `collision.mjs` — closed-interval AABB overlap test and group-vs-group
    collision iteration (`aabbOverlap`, `groupCollisions`).
  - `input.mjs` — keyboard and touch input with per-frame edge state
    (`createInput`).
  - `renderer.mjs` — device-pixel-ratio-aware Canvas 2D drawing wrapper
    (`createRenderer`).
  - `sprite.mjs` — sprite-sheet loading, single-frame helper, and animation
    clock (`loadSpriteSheet`, `createFrame`, `createAnimation`).
  - `audio.mjs` — pooled HTML `<audio>` element player for SFX
    (`createAudioPool`).
  - `scene.mjs` — duck-typed scene stack with lifecycle hooks and input
    forwarding (`createSceneStack`).
  - `seed.mjs` — deterministic Mulberry32 seedable random number generator
    (`createRng`).
- **One-way isolation contract** — engine modules may import sibling `src/`
  peers but must never import consumer or game code. The dependency arrow points
  only inward, enforced fail-closed by `scripts/check-engine-isolation.mjs` in
  CI.
- **JSDoc-as-types** on every public API — all exported functions and classes
  carry JSDoc `@param`/`@returns` signatures, so editors surface types with no
  TypeScript toolchain.
- **Export-contract test** (`tests/export-contract.test.mjs`) introduced by the
  bootstrap — asserts each module exposes EXACTLY its declared named exports
  against `tests/expected-exports.json` (fails on either a missing or an
  unexpected export).
- **Package manifest** (`package.json`) with a per-module `exports` map, the
  `npm test` and `npm run lint` scripts, and `engines.node >= 20`.

[v0.1.0]: https://github.com/henrik-me/canvas-game-engine/releases/tag/v0.1.0
