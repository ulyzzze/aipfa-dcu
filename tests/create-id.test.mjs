import assert from 'node:assert/strict';
import { webcrypto } from 'node:crypto';
import test from 'node:test';
import { createId } from '../src/lib/create-id.ts';

const replaceCrypto = (context, value) => {
  const descriptor = Object.getOwnPropertyDescriptor(globalThis, 'crypto');
  Object.defineProperty(globalThis, 'crypto', { configurable: true, value });
  context.after(() => {
    if (descriptor) Object.defineProperty(globalThis, 'crypto', descriptor);
    else delete globalThis.crypto;
  });
};

test('uses native UUID generation when available', (context) => {
  const expected = 'b43a1a16-f64f-40d0-9894-65046f80acbe';
  const crypto = { randomUUID() { assert.equal(this, crypto); return expected; } };
  replaceCrypto(context, crypto);
  assert.equal(createId(), expected);
});

test('generates distinct v4 UUIDs when HTTP exposes getRandomValues but no randomUUID', (context) => {
  replaceCrypto(context, { getRandomValues: webcrypto.getRandomValues.bind(webcrypto) });
  const ids = Array.from({ length: 1000 }, () => createId());
  assert.equal(new Set(ids).size, ids.length);
  for (const id of ids) {
    assert.match(id, /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/);
  }
});

test('keeps local IDs distinct without Web Crypto even with identical time and randomness', (context) => {
  replaceCrypto(context, undefined);
  context.mock.method(Date, 'now', () => 1795521600000);
  context.mock.method(Math, 'random', () => 0.5);
  const ids = Array.from({ length: 1000 }, () => createId());
  assert.equal(new Set(ids).size, ids.length);
  assert.ok(ids.every((id) => typeof id === 'string' && id.length > 0));
});
