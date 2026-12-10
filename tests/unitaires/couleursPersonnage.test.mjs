import test from 'node:test';
import assert from 'node:assert/strict';
import { ajouterCouleurs, lignesDe, enGroupes, groupePour } from '../../src/lib/couleursPersonnage.js';

test('le groupe est détecté d’après l’utilisation', () => {
  const cas = {
    Peau: 'Peau ou Pelage', 'Ombre peau': 'Peau ou Pelage', Pelage: 'Peau ou Pelage', 'Ombre pelage': 'Peau ou Pelage',
    Langue: 'Corps', Yeux: 'Corps', 'Ombre queue': 'Corps', Cheveux: 'Cheveux', 'Mèches foncées': 'Cheveux',
    Chandail: 'Vêtements', 'Ombre chandail': 'Vêtements', Chaussure: 'Vêtements', Pantalon: 'Vêtements', 'Veste et chaussure': 'Vêtements',
    Collier: 'Accessoires', Médaille: 'Accessoires', 'Boucle d’oreille': 'Accessoires', Arc: 'Accessoires',
    Contour: 'Autres', '': 'Autres', Citrouille: 'Autres',
  };
  for (const [texte, attendu] of Object.entries(cas)) assert.equal(groupePour(texte), attendu, texte);
});

test('seules les couleurs avec une utilisation sont ajoutées, sans doublon', () => {
  let n = 0;
  const { lignes, ajoutees } = ajouterCouleurs([{ num: 'DS-186 Languo', label: 'Pelage' }], [
    { num: 'DS-186 Languo', label: 'Pelage' }, { num: '864 Guangna', label: 'Ombre pelage' }, { num: '763 Guangna', label: '' }, { num: '', label: 'Langue' },
  ], () => `x${n++}`);
  assert.equal(ajoutees, 1);
  assert.deepEqual(lignes.map((r) => r.label), ['Pelage', 'Ombre pelage']);
  assert.equal(lignes[1].groupe, 'Peau ou Pelage');
});

test('une ancienne liste sans groupe est rangée, dans l’ordre des groupes', () => {
  const lignes = lignesDe([{ name: '', rows: [{ num: '1', label: 'Contour' }, { num: '2', label: 'Collier' }, { num: '3', label: 'Pelage' }] }]);
  assert.deepEqual(enGroupes(lignes).map((g) => `${g.name}:${g.rows.map((r) => r.label).join('/')}`), ['Peau ou Pelage:Pelage', 'Accessoires:Collier', 'Autres:Contour']);
});

test('un groupe choisi à la main est gardé', () => {
  const lignes = lignesDe([{ name: 'Corps', rows: [{ num: '1', label: 'Pelage' }] }]);
  assert.equal(lignes[0].groupe, 'Corps');
});

test('les couleurs sont rangées par partie, de la plus pâle à la plus foncée', async () => {
  const { ordonner } = await import('../../src/lib/couleursPersonnage.js');
  const labels = ['Ombre très foncée de la peau', 'Cheveux', 'Ombre de la peau', 'Ombre des cheveux', 'Peau', 'Ombre foncée de la peau', 'Lumière de la peau'];
  assert.deepEqual(ordonner(labels.map((label) => ({ label }))).map((r) => r.label), [
    'Lumière de la peau', 'Peau', 'Ombre de la peau', 'Ombre foncée de la peau', 'Ombre très foncée de la peau', 'Cheveux', 'Ombre des cheveux',
  ]);
});
