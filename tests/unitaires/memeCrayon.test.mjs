import test from 'node:test';
import assert from 'node:assert/strict';
import { memeCrayon } from '../../src/lib/memeCrayon.js';

const pro = { color_code: '651', brand_name: 'Flysea', sub_type: 'Série Pro paquet de 36 (0,7 mm)' };
const guangna = { color_code: '651', brand_name: 'Guangna', sub_type: 'Acrylique Brush' };

test('le même numéro chez une autre marque ne compte pas', () => {
  assert.equal(memeCrayon({ num: '651 Guangna' }, pro), false);
  assert.equal(memeCrayon({ num: '651 Guangna' }, guangna), true);
});

test('la sorte compte aussi, et un numéro sans marque ne prouve rien', () => {
  assert.equal(memeCrayon({ num: '651 Flysea' }, pro), false);
  assert.equal(memeCrayon({ num: '651 Flysea acrylique Pro', code: '651', marque: 'Flysea acrylique Pro' }, pro), true);
  assert.equal(memeCrayon({ num: '651' }, pro), false);
  assert.equal(memeCrayon({ num: '6512 Guangna' }, guangna), false);
});
