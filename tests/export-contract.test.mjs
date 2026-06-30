import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';

/**
 * Export-contract test (CS13 Phase A bootstrap).
 *
 * Asserts that every engine module exposes EXACTLY its declared named exports —
 * no missing exports and no unexpected additions. The authoritative expectation
 * lives in `expected-exports.json` (sorted named exports per module), resolved
 * relative to this test file so the suite is location-independent.
 */

const expectedPath = path.join(import.meta.dirname, 'expected-exports.json');
const expected = JSON.parse(fs.readFileSync(expectedPath, 'utf8'));

const moduleNames = Object.keys(expected).sort();

for (const moduleName of moduleNames) {
  test(`${moduleName} exposes exactly its declared named exports`, async () => {
    const namespace = await import(`../src/${moduleName}`);
    const actual = Object.keys(namespace)
      .filter((key) => key !== 'default')
      .sort();

    assert.deepStrictEqual(actual, expected[moduleName]);
  });
}
