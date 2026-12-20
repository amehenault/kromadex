import { test } from 'node:test';
import assert from 'node:assert/strict';
import { normaliserIsbn, isbn13 } from '../../src/lib/isbn.js';

test('normaliserIsbn retire tirets et espaces', () => {
  assert.equal(normaliserIsbn('978-2-01-710291-3'), '9782017102913');
  assert.equal(normaliserIsbn(' 2 07 036024 x '), '207036024X');
});

test('isbn13 accepte un EAN-13 valide', () => {
  assert.equal(isbn13('9782295016652'), '9782295016652');
});

test('isbn13 convertit un ISBN-10', () => {
  assert.equal(isbn13('0-306-40615-2'), '9780306406157');
});

test('isbn13 refuse un code faux ou incomplet', () => {
  assert.equal(isbn13('9782295016653'), null);
  assert.equal(isbn13('12345'), null);
  assert.equal(isbn13(''), null);
});
