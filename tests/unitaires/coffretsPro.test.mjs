import test from 'node:test';
import assert from 'node:assert/strict';
import { familleCrayon } from '../../src/lib/famillesCrayons.js';
import { libelleMarque } from '../../src/lib/libelleCrayon.js';
import { reunirCoffretsPro, formatPro, idPro } from '../../src/lib/coffretsPro.js';

const sorte = 'Série Pro paquet de 36 (0,7 mm)';
const sorte22 = 'Série Pro paquet de 22 (0,7 mm)';
const packs = [
  { id: 1, marque: 'Flysea', sorte, gamme: 'Set de 36 Bleu' },
  { id: 2, marque: 'Flysea', sorte, gamme: 'Set de 36 Tons de peau' },
  { id: 3, marque: 'Flysea', sorte: 'Acrylique Brush', gamme: 'Set de 36' },
  { id: 4, marque: 'Flysea', sorte: sorte22, gamme: 'Set de 22 Pailleté' },
];
const crayons = [
  { id: 10, code: '601', pack: 1 }, { id: 11, code: '601', pack: 2 },
  { id: 12, code: 'G01', pack: 2 }, { id: 13, code: '601', pack: 3 }, { id: 14, code: 'G01', pack: 4 },
];

test('les boîtes Pro du même format deviennent un seul coffret, sans numéro en double', () => {
  const r = reunirCoffretsPro({ crayons, packs });
  assert.deepEqual(r.packs.map((p) => p.id), [idPro('36'), 3, idPro('22')]);
  const pro = r.crayons.filter((c) => c.pack === idPro('36'));
  assert.deepEqual(pro.map((c) => [c.code, c.boites]), [['601', ['Bleu', 'Tons de peau']], ['G01', ['Tons de peau']]]);
  assert.equal(r.crayons.filter((c) => c.pack === 3).length, 1);
});

test('les 22 et les 36 restent séparés', () => {
  const r = reunirCoffretsPro({ crayons, packs });
  assert.deepEqual(r.crayons.filter((c) => c.pack === idPro('22')).map((c) => [c.id, c.boites]), [[14, ['Pailleté']]]);
});

test('rien ne change sans coffret Pro', () => {
  const seul = { crayons: [crayons[3]], packs: [packs[2]] };
  assert.deepEqual(reunirCoffretsPro(seul), seul);
  assert.equal(formatPro('Flysea', 'Acrylique Brush', 'Set de 36'), null);
  assert.equal(formatPro('Flysea', sorte22, 'Set de 330 (15 boîtes de 22)'), null);
  assert.equal(formatPro('Autre', sorte, 'Set de 36 Bleu'), null);
});

test('la Série Pro reste de l’acrylique et garde un nom court', () => {
  assert.equal(familleCrayon(sorte, 'Flysea'), 'acrylique');
  assert.equal(libelleMarque('Flysea', sorte), 'Flysea acrylique Pro');
});
