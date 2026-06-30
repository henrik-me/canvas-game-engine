# CS01 — Bootstrap canvas-game-engine from sub-invaders@714a356 (v0.1.0 extraction)

**Status:** done
**Owner:** yoga-cge
**Branch:** bootstrap
**Started:** 2026-06-30
**Closed:** 2026-06-30
**Filed by:** yoga-cge (Claude Opus 4.8) on 2026-06-30, as the bootstrap work-record for the `henrik-me/canvas-game-engine` repository created during sub-invaders **CS13** (engine extraction). Per CS13 Decision CS13-10, the originating arc is owned by sub-invaders CS13; this clickstop is this repo's operational first record and hosts its own plan-review attestation. Self-bootstrapping caveat (standard new-consumer pattern): the same bootstrap commit that seeds `REVIEWS.md` + the `project/clickstops/` structure via `harness init` also commits this clickstop, so the doctrine that mandates the plan-review table is installed by the same change that uses it.
**Depends on:** sub-invaders CS13 (originating extraction arc; provides the lifted `src/engine/` surface and the package-shape decisions), sub-invaders CS14 (esbuild bundler — the bundler that resolves this package's per-module bare specifiers in browser consumers).

## Goal

Stand up `henrik-me/canvas-game-engine` as a standalone, public, agent-harness-managed repository at harness pin `v0.8.0`, containing the 9-module Canvas 2D engine lifted 1:1 from `henrik-me/sub-invaders@714a356` (plus JSDoc-as-types and an export-contract test), ready to tag and release as `v0.1.0`. After this clickstop:

- The repo is a full harness consumer (config, composed/seeded docs, managed workflows, public-tier constraints).
- The engine surface (9 modules, 12 named exports) is present with full sibling test coverage and a fail-closed one-way isolation linter, all green.
- `package.json` declares a per-module `exports` map so consumers import `canvas-game-engine/<module>.mjs`; zero npm dependencies.
- An export-contract test asserts each module's named exports exactly match the published contract.
- CI (`node --test` + isolation lint on Node 20.x/22.x) and `harness lint` are green, enabling the `v0.1.0` tag + GitHub release.

## Background

sub-invaders shipped a 9-module Canvas 2D engine in `src/engine/` (CS02) and locked an "engine isolation invariant" anticipating extraction. CS13 realizes that extraction. CS13's plan review (R1) surfaced that browsers cannot resolve bare-package ESM specifiers from a raw `src/` tree, so CS14 introduced an esbuild bundler in sub-invaders as a prerequisite; this repo's `package.json` `exports` map is designed for that bundler-resolved consumption (CS13-3 / CS13-7). This bootstrap is CS13 Phase A: create the repo, lift the engine, package it, and prepare `v0.1.0`.

## Decisions

| # | Decision | Choice | Rationale |
|---|----------|--------|-----------|
| CS01-1 | Harness pin | `v0.8.0` (matches sub-invaders) | Unifies process across both repos (same CONVENTIONS/OPERATIONS/REVIEWS, lint gates). Mirrors CS13-4. |
| CS01-2 | Agent suffix | `cge` | Repo-local agent-ID suffix (e.g. `yoga-cge`); distinct from sub-invaders `si`. |
| CS01-3 | Review gates | Disabled (`review_gates.enabled=false`, explicit opt-out reason) | Lean library: CI is `node --test` + isolation lint (CS13 deliverable 10); the managed `harness-pr-check` still runs `harness lint` on PRs; rubber-duck pre-merge review still applies per `REVIEWS.md`. Full PR-evidence/copilot CI machinery is out of scope for v0.1.0. |
| CS01-4 | Scaffolds | None | `harness init` scaffolds are opt-in (`--with-scaffold`); a library repo simply omits all deploy-oriented scaffolds (`feature-flags`, `verify-deploy`, `container-validate`, `seed`, `health-check`). This cleanly resolves CS13 Risk R4 — no irrelevant `flags/`, `health/`, `seeds/`, `api/` dirs are ever created (no prune needed). |
| CS01-5 | Import specifier shape | Per-module `exports` map (`./loop.mjs` → `./src/loop.mjs`, ×9); no barrel | Preserves the per-module import granularity sub-invaders uses; bundler-resolved. (CS13-7) |
| CS01-6 | Types | JSDoc-as-types on every public export; no TypeScript, no `.d.ts` | IntelliSense for consumers without a TS toolchain or build step; comment-only, runtime-inert. (CS13-5) |
| CS01-7 | Extraction fidelity | Engine `.mjs` + tests lifted byte-for-byte (executable code proven identical); only adaptation is the isolation linter `DEFAULT_DIR` `src/engine`→`src` for this repo's layout | Smallest blast radius; correctness provable by "the lifted test suite stays green." (CS13-5) |
| CS01-8 | Line endings | `.gitattributes` `* text=auto eol=lf` + `core.autocrlf=input` | Public repo must be LF-clean on every platform regardless of contributor `autocrlf` (LRN-006/018). |

## Deliverables

1. **Harness consumer scaffold** — `harness init` at `v0.8.0`: `harness.config.json` (project `canvas-game-engine`, suffix `cge`, repo `henrik-me/canvas-game-engine`), composed docs (`CONVENTIONS.md`, `OPERATIONS.md`, `REVIEWS.md`), seeded docs, managed workflows (`workboard-auto-approve.yml`, `harness-pr-check.yml`), public-tier constraints, `.harness-lock.json` (pin `v0.8.0`).
2. **`.gitattributes`** enforcing LF.
3. **Engine lift** — `src/{loop,entity,collision,input,renderer,sprite,audio,scene,seed}.mjs` (9) + sibling `*.test.mjs` (9), lifted byte-for-byte, with JSDoc-as-types on all 12 public exports; `src/README.md` (API-surface contract table preserved).
4. **Isolation linter** — `scripts/check-engine-isolation.mjs` (one layout adaptation) + `scripts/check-engine-isolation.test.mjs` (verbatim).
5. **`package.json`** — per-module `exports` map (×9), `files`, `engines: { node: ">=20" }`, `scripts.test` (all test trees), `scripts.lint` (isolation); zero deps.
6. **Export-contract test** — `tests/expected-exports.json` (sorted named exports per module) + `tests/export-contract.test.mjs` (exact-equality per module; fails on missing OR unexpected exports).
7. **`CHANGELOG.md`** — `v0.1.0` entry.
8. **`README.md`** — public-facing: install, exports table, usage example (real signatures), bundler note, Architecture/Status/License pointers, agent-harness link.
9. **`.github/workflows/ci.yml`** — Node 20.x/22.x matrix; `npm test` + `npm run lint`; SHA-pinned actions; no publish job.
10. **`ARCHITECTURE.md`** — engine architecture (modules, isolation invariant, zero-dep, JSDoc-as-types).
11. **`CONTEXT.md` + `WORKBOARD.md`** — repo state + orchestrator coordination.
12. **This clickstop** — `project/clickstops/done/done_cs01_bootstrap.md`.

## User-approval gates

This bootstrap performs no user-gated operations of its own. The two irreversible/public operations in CS13 Phase A — `gh repo create` (CS13-14 G1) and `git push origin v0.1.0` + `gh release create` (CS13-14 G2) — are gated in the parent sub-invaders CS13 and approved there by the user (who delegated autonomous execution for this arc).

## Exit criteria

1. `henrik-me/canvas-game-engine` is public with `main`; CI green on the bootstrap merge.
2. `npm test` = 144/0 (119 engine + 16 isolation + 9 export-contract); `npm run lint` exit 0; `harness lint` green.
3. `package.json` declares the per-module `exports` map; zero dependencies.
4. After merge, `npm install github:henrik-me/canvas-game-engine#<merge-sha>` resolves and each module's named exports equal the contract exactly (CS13 Phase A step 14).
5. `v0.1.0` tagged on the bootstrap merge commit with a published GitHub release.

## Risks + open questions

1. **Cross-repo doctrine drift** — mitigated: the arc is owned unambiguously by sub-invaders CS13; this repo's records are operational and live in clickstop files (not doctrine docs). (CS13-10)
2. **harness-init shape mismatch for a library repo** — RESOLVED: scaffolds are opt-in, so `harness init` produced a clean consumer tree with no deploy-oriented directories. No prune was required. (CS13 Risk R4; see Notes/Learnings.)
3. **Tag immutability** — once `v0.1.0` is pushed it is immutable; any post-tag fix ships as `v0.1.1`. Mitigated by CS13 Phase A step 14 post-merge integration verification before tagging.

## Tasks

| Task | State | Owner | Notes |
|------|-------|-------|-------|
| Create repo + `harness init` (v0.8.0) + config customization (cge) + `.gitattributes` | done | orchestrator (yoga-cge) | Deliverables 1–2. CS13 G1 (repo create) approved upstream. |
| Lift engine + JSDoc-as-types + isolation linter | done | sub-agent (claude-opus-4.8) | Deliverables 3–4. 119/119 engine + 16/16 isolation green. |
| Package metadata + export-contract test + CHANGELOG + README + CI + ARCHITECTURE | done | sub-agent (claude-opus-4.8) | Deliverables 5–10. `npm test` 144/0. |
| Close-out: docs + restart state | done | orchestrator (yoga-cge) | Update `CONTEXT.md`, `WORKBOARD.md` so a fresh agent can restart from repo state; this clickstop records the bootstrap. |
| Close-out: learnings + follow-ups | done | orchestrator (yoga-cge) | Record bootstrap learnings (Notes/Learnings); no unresolved follow-ups — future engine work filed as new clickstops when scoped. |

## Notes / Learnings

- **harness init scaffolds are opt-in, not opt-out.** CS13 Risk R4 anticipated needing to opt OUT of deploy scaffolds and prune irrelevant dirs for a library repo. In practice `harness init` adds scaffolds only via `--with-scaffold`, so omitting them yields a clean library tree with no `flags/`/`health/`/`seeds/`/`api/` directories — no prune needed. (Recorded here per CS13-17: in-repo learning, not an upstream harness issue.)
- **Fresh `harness init` defaults review_gates ON and leaves `REPLACE_ME`/`my-project` placeholders** in `harness.config.json` (project name/suffix/repo + templating + a stale sub-invaders `high_risk_clickstops` list). Bootstrap must fix the config and re-run `harness sync` to re-render composed docs with the correct suffix; `--disable-review-gates "<reason>"` satisfies the sync migration gate for a lean library.
- **`.harness-lock.json harness_ref` is recorded as `"unknown"`** when `harness init`/`sync` runs via `npx github:henrik-me/agent-harness#v0.8.0` (the package can't self-report its git ref from the npx cache). `sync --mode=check` does not use `harness_ref` for drift detection (config `version` is authoritative), but the lock was set to `v0.8.0` + the resolved tag SHA for correctness.
- **Source-README inaccuracies caught during lift:** sub-invaders' `src/engine/README.md` "Dependency example" used call shapes (`createRenderer(canvasEl)`, `createInput(window)`) that mismatch the real `createRenderer({ canvas })` / `createInput({ target })` signatures, and its input-codes prose omits `KeyL` (which `input.mjs` recognises). The lifted `src/README.md` preserves the contract table verbatim; the new public `README.md` uses the corrected signatures.
- **`node --test` glob args are Node 21+ only.** The first CI run failed on the `node-version: 20.x` leg with `Could not find 'src/*.test.mjs'`: Node 20's test runner does NOT expand glob patterns passed as arguments (that landed in Node 21). The `test` script was changed from the explicit glob form to bare `node --test`, which uses the test runner's recursive auto-discovery (stable since Node 18) and finds all 144 tests across `src/`, `scripts/`, and `tests/` on both Node 20.x and 22.x. The `test (22.x)` leg had passed because Node 22 supports glob args.

## Model audit

| Field | Value |
|---|---|
| Implementer models | claude-opus-4.8 |
| Reviewer model | gpt-5.5 |
| Implementer agent | yoga-cge |
| Reviewer agent | rubber-duck |

## Plan review

| Round | Reviewer model | Plan author model(s) | Reviewer agent | Reviewed sections hash | Timestamp (UTC) | Verdict | Findings recap (≤200 chars) |
|---|---|---|---|---|---|---|---|
| R1 | gpt-5.5 | claude-opus-4.8 | rubber-duck dispatched (orchestrator: yoga-cge) | 548c937bdaa4 | 2026-06-30T05:00Z | Go | All 12 deliverables match; npm test 144/0, lint exit 0; sole NEEDS-FIX item was the self-referential PVI placeholder in this file, filled by this review. No substantive divergence. |

## Plan-vs-implementation review

**Reviewer:** gpt-5.5 (rubber-duck, dispatched by orchestrator yoga-cge)
**Date:** 2026-06-30T05:00Z
**Outcome:** GO

All 12 deliverables match the plan with no drops or unplanned additions. The reviewer's only NEEDS-FIX item was the self-referential `PENDING_PVI` placeholder in this very section (the standard bootstrap self-reference per CS13-10); recording this review resolves it. Independent verification: `npm test` 144/144 pass (119 engine + 16 isolation + 9 export-contract), `npm run lint` exit 0, `harness lint` green on every gate except the orchestrator's interim `commit-trailers` (resolved by re-committing with the `Co-authored-by` trailer on its own line before merge). Lift fidelity confirmed — all 9 modules are code-identical to `sub-invaders@714a356` after stripping comments/whitespace; all 9 sibling tests byte-match; the isolation linter's only delta is the `DEFAULT_DIR` layout adaptation.

| Deliverable | Outcome | Notes |
|---|---|---|
| D1 — Harness consumer scaffold | match | config (cge), composed/seeded docs, managed workflows, public constraints, lock at v0.8.0. |
| D2 — `.gitattributes` LF | match | `* text=auto eol=lf` + binary/sh rules. |
| D3 — Engine lift + tests + JSDoc + `src/README.md` | match | 9 modules code-identical to source; 9 tests byte-match; JSDoc on all 12 exports; contract table preserved. |
| D4 — Isolation linter | match | Only `DEFAULT_DIR src/engine→src` + help text; `--dir src` passes; test verbatim. |
| D5 — `package.json` | match | 9-entry exports map, `type: module`, `engines>=20`, zero deps, test/lint scripts. |
| D6 — Export-contract test | match | `deepStrictEqual` exact-equality per module; matches actual exports. |
| D7 — `CHANGELOG.md` | match | v0.1.0 entry, 2026-06-30. |
| D8 — Public `README.md` | match | Required H2s; `#v0.1.0` install; real `{ canvas }`/`{ target }` signatures; bundler note. |
| D9 — `ci.yml` | match | push/PR→main, Node 20.x/22.x, `npm test`+`npm run lint`, SHA-pinned, no publish, `contents: read`. |
| D10 — `ARCHITECTURE.md` | match | Engine modules, isolation invariant, zero-dep, JSDoc-as-types. |
| D11 — `CONTEXT.md` + `WORKBOARD.md` | match | Repo state + yoga-cge orchestrator row. |
| D12 — Clickstop | match | PVI fields filled by this review (was the sole pending item). |

**Test-coverage assessment:** sufficient — 144 tests (119 engine sibling + 16 isolation + 9 export-contract); the export-contract test guards the public API surface against missing or accidental exports.
