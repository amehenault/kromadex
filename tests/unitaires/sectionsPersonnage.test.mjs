import test from 'node:test';
import assert from 'node:assert/strict';
import { sectionPour, rangerCouleurs } from '../../src/lib/sectionsPersonnage.js';

test('chaque utilisation va dans sa section', () => {
  const cas = {
    Peau: 'Peau', 'ombre peau': 'Peau', 'Joues': 'Peau', 'Cheveux': 'Cheveux', 'mèches foncées': 'Cheveux', 'ombre cheveux': 'Cheveux',
    'Yeux': 'Yeux', 'iris': 'Yeux', 'Sourcils': 'Yeux', 'lèvres': 'Lèvres', 'Robe': 'Vêtements', 'ombre robe': 'Vêtements',
    'collier': 'Accessoires', 'Couronne': 'Accessoires', 'boucle d’oreille': 'Accessoires', 'arc': 'Arme', 'Flèche': 'Arme',
    'pelage': 'Animal', 'Ciel': 'Arrière-plan', 'contour': 'Autres', '': 'Autres', 'dentelle': 'Vêtements', 'lunettes': 'Accessoires',
  };
  for (const [texte, attendu] of Object.entries(cas)) assert.equal(sectionPour(texte), attendu, texte);
});

test('une section créée par la personne passe en premier', () => {
  assert.equal(sectionPour('ombre robe', ['Peau', 'Robe']), 'Robe');
});

test('ranger : sans doublons, dans des sections dans l’ordre habituel', () => {
  let n = 0;
  const id = () => `x${n++}`;
  const { groupes, ajoutees } = rangerCouleurs([{ id: 'a', name: 'Cheveux', rows: [{ num: '784', label: 'Cheveux' }] }], [
    { num: '784', label: 'cheveux' }, { num: '805', label: 'ombre peau' }, { num: '650', label: 'robe' }, { num: '000', label: '' },
  ], id);
  assert.equal(ajoutees, 3);
  assert.deepEqual(groupes.map((g) => g.name), ['Peau', 'Cheveux', 'Vêtements', 'Autres']);
});

test('le nom de la section n’est pas répété dans l’utilisation', async () => {
  const { utilisationSansSection } = await import('../../src/lib/sectionsPersonnage.js');
  assert.equal(utilisationSansSection('Ombre peau', 'Peau'), 'Ombre');
  assert.equal(utilisationSansSection('Peau', 'Peau'), '');
  assert.equal(utilisationSansSection('cheveux', 'Cheveux'), '');
  assert.equal(utilisationSansSection('ombre de la peau', 'Peau'), 'Ombre');
  assert.equal(utilisationSansSection('Vêtement clair', 'Vêtements'), 'Clair');
  assert.equal(utilisationSansSection('mèches foncées', 'Cheveux'), 'mèches foncées');
  assert.equal(utilisationSansSection('Reflet', 'Cheveux'), 'Reflet');
});
