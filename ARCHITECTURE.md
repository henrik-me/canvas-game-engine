# Architecture

> **Last updated:** 2026-06-30 (CS13 Phase A — engine-extraction bootstrap)
>
> **Purpose:** This file is created once by `harness init` and is never overwritten on subsequent syncs.

---

## Overview

`canvas-game-engine` is a vanilla ES2022 + Canvas 2D game engine: nine small,
framework-free `.mjs` modules built on the Node 20+ / browser standard library
with **zero npm dependencies**. It was lifted out of the `sub-invaders` game so
the reusable engine layer can evolve, test, and ship independently of any single
game.

Key characteristics:

- **Runtime / language:** Vanilla ES2022 ES modules (`.mjs`); Node 20+ standard
  library and the browser Canvas 2D API. No TypeScript and no build step for the
  engine itself — consumers bring their own bundler.
- **Deployment target:** Consumed as a GitHub-installed library
  (`npm install github:henrik-me/canvas-game-engine#<tag>`). CI runs on GitHub
  Actions against Node 20.x and 22.x.
- **Primary consumers:** Browser / Canvas games (the originating `sub-invaders`,
  and future games) that wire the modules together behind their own bundler or
  import map.

```mermaid
graph LR
  C[Consumer game + bundler] -->|imports| E[canvas-game-engine: 9 src modules]
  E -. never imports .-> C
```

The single most important invariant is the **one-way isolation rule**: the
dependency arrow points only inward (consumer → engine). Engine modules may
import sibling `src/` peers, but must never import consumer or game code. A
fail-closed linter, `scripts/check-engine-isolation.mjs`, enforces this in CI.
(Today no engine module imports a sibling, so the engine graph is in fact fully
independent — every module stands alone.)

---

## Components

Each engine module is an independent component exposing a small named-export
surface. Signatures below are the real, JSDoc-typed shapes (see each `src/*.mjs`).

- **`loop.mjs`** — _Responsibility:_ fixed-timestep update plus variable-rate
  render with an accumulator clamp. _Interface:_
  `createLoop({ update, render, fixedDt, maxAccumulator, raf, cancelRaf, now }) -> { start, stop, pause, resume, isRunning, isPaused }`.
  _Constraints:_ `fixedDt > 0`; `raf`/`now` are injectable for headless tests.
- **`entity.mjs`** — _Responsibility:_ base game entity. _Interface:_
  `class Entity({ x, y, vx, vy, w, h })` with `aabb()`, `update(dt)`, `render()`,
  `kill()`. _Constraints:_ plain mutable fields; `render()` is a no-op hook meant
  to be overridden.
- **`collision.mjs`** — _Responsibility:_ AABB overlap and group-vs-group
  collisions. _Interface:_ `aabbOverlap(a, b)`,
  `groupCollisions(groupA, groupB, { aabbOf })`. _Constraints:_ closed intervals
  (touching edges count as overlap); entities with `alive === false` are skipped.
- **`input.mjs`** — _Responsibility:_ keyboard + touch input with per-frame edge
  state. _Interface:_
  `createInput({ target }) -> { down, pressed, released, touchDx, attach, detach, endFrame }`.
  _Constraints:_ call `endFrame()` once per frame; only a fixed code set is
  recognised.
- **`renderer.mjs`** — _Responsibility:_ device-pixel-ratio-aware Canvas 2D
  drawing wrapper. _Interface:_
  `createRenderer({ canvas, logicalWidth, logicalHeight, dpr }) -> frozen { clear, drawSprite, drawRect, drawText, width, height, ctx }`.
  _Constraints:_ requires a canvas exposing `getContext('2d')`.
- **`sprite.mjs`** — _Responsibility:_ sprite-sheet loading and an animation
  clock. _Interface:_ `loadSpriteSheet(src, { imageFactory })`,
  `createFrame({ x, y, w, h })`,
  `createAnimation({ frames, fps, loop }) -> { tick, currentFrame }`.
  _Constraints:_ `frames` must be non-empty; `fps` must be positive and finite.
- **`audio.mjs`** — _Responsibility:_ pooled HTML `<audio>` SFX playback.
  _Interface:_ `createAudioPool({ audioFactory }) -> frozen { register, play, setMuted }`.
  _Constraints:_ round-robin pools (default size 4); playback failures are
  swallowed (browser autoplay policy keeps SFX optional).
- **`scene.mjs`** — _Responsibility:_ duck-typed scene stack with lifecycle and
  input forwarding. _Interface:_
  `createSceneStack() -> { push, pop, replace, current, update, render, handleInput, size }`.
  _Constraints:_ only the top scene receives update/render/input; `enter`/`exit`
  and the other hooks are optional per scene.
- **`seed.mjs`** — _Responsibility:_ deterministic seedable RNG. _Interface:_
  `createRng(seed) -> { next, range, int, seed }`. _Constraints:_ Mulberry32;
  output is a stable contract — changing the algorithm changes every seeded
  sequence.

### Cross-cutting design

- **Zero dependencies:** no npm `dependencies` or `devDependencies`; tests run on
  the Node built-in runner (`node --test`).
- **JSDoc-as-types:** every exported function and class carries JSDoc
  `@param`/`@returns`, so editors surface types without a TypeScript toolchain.
- **Per-module test coverage:** each module has a sibling `*.test.mjs` suite, and
  `tests/export-contract.test.mjs` guards the public named-export surface.

---

## Data model

The engine owns **no persistent stores** — no databases, queues, or runtime
files. All "state" is per-instance and lives in closures or objects the
factories return: `createLoop`, `createInput`, `createSceneStack`,
`createAudioPool`, `createRng`, and `createAnimation` each close over private
mutable state, while `Entity` instances hold public mutable fields.

### Stores

| Store | Type | Owner component | Notes |
|-------|------|-----------------|-------|
| `tests/expected-exports.json` | JSON fixture | export-contract test | Authoritative per-module sorted named-export list; enforced in CI. |
| _(none at runtime)_ | — | — | The engine persists nothing; all state is in-memory per instance. |

### Key schemas

- `tests/expected-exports.json` — the export contract (module filename → sorted
  named exports).
- `package.json` `exports` map — the public module-resolution surface
  (`canvas-game-engine/<module>.mjs` → `src/<module>.mjs`).

### State lifecycle

Instances are created by their factory, mutated each frame (loop tick, input
edges, scene transitions, animation clock), and discarded by the consumer.
Nothing is persisted across reloads — except *deterministically* through
`createRng`, where the same seed always reproduces the same sequence on every
machine.

---

## Decision log

### Decision: One-way engine isolation

- **Date:** 2026-06-30
- **Status:** Accepted
- **Context:** The engine was lifted from `sub-invaders` and must stay reusable
  by other games.
- **Decision:** Engine modules in `src/` may import sibling `src/` peers but must
  never import consumer or game code. Enforced fail-closed by
  `scripts/check-engine-isolation.mjs`.
- **Consequences:** The engine stays game-agnostic and independently shippable; a
  CI lint blocks accidental coupling. Today no module imports a sibling, so the
  engine graph is fully independent.

### Decision: Zero dependencies + JSDoc-as-types

- **Date:** 2026-06-30
- **Status:** Accepted
- **Context:** Minimise supply-chain surface and toolchain weight for a small
  library.
- **Decision:** No npm `dependencies` or `devDependencies` and no TypeScript.
  Public APIs are typed via JSDoc; tests use the Node built-in test runner.
- **Consequences:** Editors get types with no compile step and consumers bring
  their own bundler. Trade-off: no emitted `.d.ts` — the types live in JSDoc.

### Decision: Export-contract test

- **Date:** 2026-06-30
- **Status:** Accepted
- **Context:** The named-export surface is the consumer contract and must not
  drift silently.
- **Decision:** `tests/export-contract.test.mjs` asserts each module exposes
  EXACTLY its declared named exports (from `tests/expected-exports.json`),
  failing on either a missing or an unexpected export.
- **Consequences:** Any change to the public surface must update the fixture in
  lock-step, making surface changes explicit and reviewable.
