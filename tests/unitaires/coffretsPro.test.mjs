import test from 'node:test';
import assert from 'node:assert/strict';
import { reunirCoffretsPro, estCoffretPro, ID_PRO } from '../../src/lib/coffretsPro.js';

const sorte = 'Acrylique Pro pointe fine 0,7 mm';
const packs = [
  { id: 1, marque: 'Flysea', sorte, gamme: 'Pro 36 Bleus (ZX-1904-004)' },
  { id: 2, marque: 'Flysea', sorte, gamme: 'Pro 36 Tons de peau (ZX-1902-014)' },
  { id: 3, marque: 'Flysea', sorte: 'Acrylique Brush', gamme: 'Set de 36' },
];
const crayons = [
  { id: 10, code: '601', pack: 1 }, { id: 11, code: '601', pack: 2 },
  { id: 12, code: '620', pack: 2 }, { id: 13, code: '601', pack: 3 },
];

test('les boîtes Pro deviennent un seul coffret, sans numéro en double', () => {
  const r = reunirCoffretsPro({ crayons, packs });
  assert.deepEqual(r.packs.map((p) => p.id), [ID_PRO, 3]);
  const pro = r.crayons.filter((c) => c.pack === ID_PRO);
  assert.deepEqual(pro.map((c) => [c.code, c.boites]), [['601', ['Bleus', 'Tons de peau']], ['620', ['Tons de peau']]]);
  assert.equal(r.crayons.filter((c) => c.pack === 3).length, 1);
});

test('rien ne change sans coffret Pro', () => {
  const seul = { crayons: [crayons[3]], packs: [packs[2]] };
  assert.deepEqual(reunirCoffretsPro(seul), seul);
  assert.equal(estCoffretPro('Flysea', 'Set de 36'), false);
  assert.equal(estCoffretPro('Autre', 'Pro 36 Bleus'), false);
});
