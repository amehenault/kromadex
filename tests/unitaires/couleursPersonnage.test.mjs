import test from 'node:test';
import assert from 'node:assert/strict';
import { ajouterCouleurs, lignesDe } from '../../src/lib/couleursPersonnage.js';

test('seules les couleurs avec une utilisation sont ajoutées, sans doublon', () => {
  let n = 0;
  const { lignes, ajoutees } = ajouterCouleurs([{ num: 'DS-186 Languo', label: 'Pelage' }], [
    { num: 'DS-186 Languo', label: 'Pelage' }, { num: '864 Guangna', label: 'Ombre pelage' }, { num: '763 Guangna', label: '' }, { num: '', label: 'Langue' },
  ], () => `x${n++}`);
  assert.equal(ajoutees, 1);
  assert.deepEqual(lignes.map((r) => r.label), ['Pelage', 'Ombre pelage']);
});

test('les anciennes sections deviennent une seule liste', () => {
  assert.equal(lignesDe([{ rows: [{ num: '1' }] }, { rows: [{ num: '2' }, { num: '3' }] }]).length, 3);
});
