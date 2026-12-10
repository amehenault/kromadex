import test from 'node:test';
import assert from 'node:assert/strict';
import { jePossede, partPossedee, TOLERANCE_MANQUANTS } from '../../src/lib/possession.js';

const crayons = [{ code: '805', marque: 'Guangna' }, { code: '686', marque: 'Guangna' }, { code: 'PC-242', marque: 'Posca' }];

test('un code seul ou suivi de la marque est reconnu', () => {
  assert.ok(jePossede('805', crayons));
  assert.ok(jePossede('805 Guangna', crayons));
  assert.ok(!jePossede('805 Ohuhu', crayons));
  assert.ok(!jePossede('', crayons));
});

test('part des couleurs possédées, sans doublons', () => {
  const groupes = [{ rows: [{ num: '805' }, { num: '686' }] }, { rows: [{ num: '805' }, { num: '999' }] }];
  assert.equal(partPossedee(groupes, crayons), 2 / 3);
  assert.equal(partPossedee([{ rows: [{ label: 'Peau' }] }], crayons), null);
});

test('jusqu’à 5 % de couleurs manquantes sont tolérées', () => {
  const rows = Array.from({ length: 20 }, (_, i) => ({ num: String(i) }));
  const mes = Array.from({ length: 19 }, (_, i) => ({ code: String(i), marque: '' }));
  assert.ok(partPossedee([{ rows }], mes) >= 1 - TOLERANCE_MANQUANTS);
  assert.ok(partPossedee([{ rows }], mes.slice(1)) < 1 - TOLERANCE_MANQUANTS);
});
