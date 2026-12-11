import { test } from 'node:test';
import assert from 'node:assert/strict';
import { comparerCodes, trierParCode } from '../../src/lib/ordreCrayons.js';

const trier = (codes) => [...codes].sort(comparerCodes);

test('lettre par lettre, les lettres avant les chiffres', () => {
  assert.deepEqual(trier(['GY1', 'GYa2', 'Ga3', 'GY', 'G5']), ['Ga3', 'GY', 'GYa2', 'GY1', 'G5']);
});

test('majuscules ignorées et nombres comparés en entier', () => {
  assert.deepEqual(trier(['A10', 'a9', 'b3', 'B10', 'RA2', 'R10', 'R2']), ['a9', 'A10', 'b3', 'B10', 'RA2', 'R2', 'R10']);
});

test('codes en chiffres seulement à la fin, en ordre croissant', () => {
  assert.deepEqual(trier(['241', '10', 'B2', '9', '002', '520-010']), ['B2', '002', '9', '10', '241', '520-010']);
});

test('les groupes gardent leur ordre', () => {
  const l = [{ p: 'X', code: '10' }, { p: 'X', code: '2' }, { p: 'A', code: '1' }];
  assert.deepEqual(trierParCode(l, 'code', (e) => e.p).map((e) => e.code), ['2', '10', '1']);
});
