# Engine source

This directory contains the canvas-game-engine engine source: a vanilla ES2022 +
Canvas 2D engine built on the Node 20+ / browser standard library with zero npm
dependencies. Modules are plain `.mjs` files consumed through direct ES module
imports. This repository is the realized extraction of that engine — there is no
separate upstream package to track.

## One-way dependency rule

Engine modules in `src/` MAY import sibling `src/` peers (for example
`import { aabbOverlap } from './collision.mjs'`). Engine modules MUST NOT import
from any consuming game or application code — the dependency arrow points only
inward, toward the engine. A fail-closed linter at
`scripts/check-engine-isolation.mjs` enforces this rule in CI.

## API surface

The named exports below are the engine's public surface. Update this table in
lock-step with any change to engine module exports — every consumer treats it as
the contract.

| Module | Named exports | Purpose |
|---|---|---|
| `loop.mjs` | `createLoop` | Fixed-timestep update plus variable-rate render loop with accumulator clamp. |
| `entity.mjs` | `Entity` | Base entity with position, velocity, dimensions, AABB, and alive state. |
| `collision.mjs` | `aabbOverlap`, `groupCollisions` | Closed-interval AABB overlap test and group-vs-group collision iteration. |
| `input.mjs` | `createInput` | Keyboard + touch input with per-frame edge state; recognised codes: ArrowLeft/Right, KeyA/D, Space, KeyW, ArrowUp, Escape, KeyM. |
| `renderer.mjs` | `createRenderer` | DPR-aware Canvas 2D drawing wrapper (`clear`, `drawSprite`, `drawRect`, `drawText`). |
| `sprite.mjs` | `loadSpriteSheet`, `createFrame`, `createAnimation` | Sprite loading, single-frame helper, and animation clock. |
| `audio.mjs` | `createAudioPool` | HTML `<audio>` element pool for future SFX hooks. |
| `scene.mjs` | `createSceneStack` | Duck-typed scene stack with lifecycle and input forwarding. |
| `seed.mjs` | `createRng` | Mulberry32 seedable random number generator. |

## Date-seeded RNG

`createRng` is a deterministic Mulberry32 generator: the same seed always yields
the same sequence on every machine and reload. A common pattern is to seed it
with a UTC-date-derived value so that everyone sees the same draws for the same
calendar day — handy for a reproducible "daily challenge" with no server
coordination.

```js
import { createRng } from './seed.mjs';

// Today's UTC date as YYYY-MM-DD (e.g. '2026-05-14').
const utcDate = new Date().toISOString().slice(0, 10);

// Compose the seed by stripping dashes and parsing as a decimal int.
const seed = parseInt(utcDate.replaceAll('-', ''), 10); // → 20260514

const rng = createRng(seed);

// Every draw from this rng is shared: the same `utcDate` always produces the
// same sequence on every machine, so the run is reproducible without a server.
```

Treat `createRng`'s output as a stable contract: changing the algorithm changes
every seeded sequence, so bump any reproducibility guarantee that depends on it
before touching the implementation.

## Dependency example

A consumer wires the engine modules together through their `.mjs` specifiers:

```js
import { createRenderer } from './renderer.mjs';
import { createInput } from './input.mjs';
import { createSceneStack } from './scene.mjs';
import { createLoop } from './loop.mjs';

const renderer = createRenderer({ canvas: document.querySelector('canvas') });
const input = createInput({ target: window }).attach();
const scenes = createSceneStack();

scenes.push({
  update: (dt) => { /* advance game state from input + dt */ },
  render: (r) => r.clear(),
});

createLoop({
  update: (dt) => {
    scenes.update(dt);
    input.endFrame();
  },
  render: () => scenes.render(renderer),
}).start();
```
