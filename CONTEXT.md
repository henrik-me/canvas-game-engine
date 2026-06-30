# Project Context

> **Last updated:** 2026-06-30 (CS01 bootstrap — engine extracted at v0.1.0)

## Codebase state

**CS01 bootstrap complete** — `canvas-game-engine` was extracted from
[`henrik-me/sub-invaders`](https://github.com/henrik-me/sub-invaders) at commit
`714a356` as part of sub-invaders **CS13**. The repo is an agent-harness
consumer pinned to `v0.8.0`. It ships the 9-module vanilla ES2022 + Canvas 2D
engine (`loop`, `entity`, `collision`, `input`, `renderer`, `sprite`, `audio`,
`scene`, `seed`) with JSDoc-as-types on every public export, full sibling test
coverage, a fail-closed one-way isolation linter, and an export-contract test.
Zero npm dependencies. **144 tests pass** (119 engine + 16 isolation + 9
export-contract). `v0.1.0` is the first published release; consumers install via
`npm install github:henrik-me/canvas-game-engine#v0.1.0` and import per-module
bare specifiers (e.g. `canvas-game-engine/loop.mjs`) resolved by a bundler.

## Constraints

See `.harness-known-constraints.md` for repository tier and disposition (detected 2026-06-30T04:11:35.675Z).

## Architecture pointer

See [ARCHITECTURE.md](ARCHITECTURE.md).

_(Keep this section as a short pointer. All architecture detail lives in
`ARCHITECTURE.md`. Add a sentence or two summarising the top-level design only
if it helps orient a reader skimming this file.)_

## Blockers / open questions

None.

## CS plan

The clickstop history lives under `project/clickstops/`:

- `done/done_cs01_bootstrap.md` — bootstrap + v0.1.0 extraction from sub-invaders
  CS13 (complete).

No further clickstops are planned yet. Future engine work (v0.2.0+ — e.g.
gamepad input, WebAudio, rotation transforms, additional input codes) will be
filed as new clickstops under `project/clickstops/planned/` when scoped.
