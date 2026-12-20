import { test } from 'node:test';
import assert from 'node:assert/strict';
import { cleTag, slugTag, initialesTag, couleurTag } from '../../src/lib/tags.js';

test('la clé ignore majuscules, accents, espaces et tirets', () => {
  assert.equal(cleTag('Hei-Hei'), cleTag('hei hei'));
  assert.equal(cleTag('Héi  Héi'), 'heihei');
  assert.equal(cleTag('DRAGON_rouge'), 'dragonrouge');
});

test('le slug est lisible et sans accents', () => {
  assert.equal(slugTag('Dragon rouge'), 'dragon-rouge');
  assert.equal(slugTag('  Fée   des bois! '), 'fee-des-bois');
  assert.equal(slugTag('!!!'), 'tag');
});

test('les initiales', () => {
  assert.equal(initialesTag('Dragon rouge'), 'DR');
  assert.equal(initialesTag('chat'), 'CH');
  assert.equal(initialesTag(''), '?');
});

test('la couleur est stable et vient de la palette', () => {
  assert.equal(couleurTag('Dragon'), couleurTag('dragon'));
  assert.match(couleurTag('Chat'), /^#[0-9A-F]{6}$/);
});
