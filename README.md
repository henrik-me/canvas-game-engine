# canvas-game-engine

[![ci](https://github.com/henrik-me/canvas-game-engine/actions/workflows/ci.yml/badge.svg)](https://github.com/henrik-me/canvas-game-engine/actions/workflows/ci.yml)

Vanilla ES2022 + Canvas 2D game engine, extracted from
[sub-invaders](https://github.com/henrik-me/sub-invaders). Nine small, framework-free
`.mjs` modules that run on the Node 20+ / browser standard library with **zero npm
dependencies** — bring your own bundler (or import map) and ship.

## Quickstart

Install straight from GitHub, pinned to a tag:

```sh
npm install github:henrik-me/canvas-game-engine#v0.1.0
```

Wire a renderer, input, scene stack, and loop together. The package `exports` map
publishes each module under a bare specifier (`canvas-game-engine/<module>.mjs`),
resolved by your bundler at build time:

```js
import { createRenderer } from 'canvas-game-engine/renderer.mjs';
import { createInput } from 'canvas-game-engine/input.mjs';
import { createSceneStack } from 'canvas-game-engine/scene.mjs';
import { createLoop } from 'canvas-game-engine/loop.mjs';

const renderer = createRenderer({ canvas: document.querySelector('canvas') });
const input = createInput({ target: window }).attach();
const scenes = createSceneStack();
scenes.push({ update: (dt) => { /* advance state from input + dt */ }, render: (r) => r.clear() });

createLoop({
  update: (dt) => { scenes.update(dt); input.endFrame(); },
  render: () => scenes.render(renderer),
}).start();
```

### Exports

The named exports below are the engine's public surface, mirroring
[`src/README.md`](src/README.md). Each module is imported through its own
`.mjs` specifier.

| Module | Named exports | Purpose |
|---|---|---|
| `loop.mjs` | `createLoop` | Fixed-timestep update plus variable-rate render loop with accumulator clamp. |
| `entity.mjs` | `Entity` | Base entity with position, velocity, dimensions, AABB, and alive state. |
| `collision.mjs` | `aabbOverlap`, `groupCollisions` | Closed-interval AABB overlap test and group-vs-group collision iteration. |
| `input.mjs` | `createInput` | Keyboard + touch input with per-frame edge state (`down`, `pressed`, `released`, `touchDx`). |
| `renderer.mjs` | `createRenderer` | DPR-aware Canvas 2D drawing wrapper (`clear`, `drawSprite`, `drawRect`, `drawText`). |
| `sprite.mjs` | `loadSpriteSheet`, `createFrame`, `createAnimation` | Sprite-sheet loading, single-frame helper, and animation clock. |
| `audio.mjs` | `createAudioPool` | Pooled HTML `<audio>` element player for SFX. |
| `scene.mjs` | `createSceneStack` | Duck-typed scene stack with lifecycle and input forwarding. |
| `seed.mjs` | `createRng` | Mulberry32 seedable random number generator. |

### A note on resolution

The bare specifiers above (e.g. `canvas-game-engine/renderer.mjs`) are resolved by
a **bundler** (such as [esbuild](https://esbuild.github.io/)) at build time via the
package `exports` map. A raw browser cannot resolve bare specifiers on its own:
consumers without a bundler must supply an [import map](https://developer.mozilla.org/en-US/docs/Web/HTML/Element/script/type/importmap)
and vendor the `.mjs` files alongside their app. Detailing that setup is out of
scope here.

## Architecture

Nine independent Canvas 2D modules held together by a one-way isolation
invariant (the engine never imports consumer code). See
[ARCHITECTURE.md](ARCHITECTURE.md) for the full picture.

## Status

Delivery status, current change set, and roadmap live in
[CONTEXT.md](CONTEXT.md).

## License

Released under the MIT License. See [LICENSE](LICENSE).

---

Developed with the [agent-harness](https://github.com/henrik-me/agent-harness)
toolchain.
