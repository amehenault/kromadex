import { test } from 'node:test';
import assert from 'node:assert/strict';
import { xpQueteDestin, peutProlonger } from '../../src/lib/destin.js';

test('chaque prolongation divise l’XP par 2', () => {
  assert.deepEqual([0, 1, 2, 3].map(xpQueteDestin), [10, 5, 2, 1]);
});

test('plus de prolongation quand il ne resterait aucune XP', () => {
  assert.equal(peutProlonger(2), true);
  assert.equal(peutProlonger(3), false);
});
