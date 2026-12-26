import test from 'node:test';
import assert from 'node:assert/strict';
import { csv } from '../index.js';

const header = 'mint,amount,price_usd,value_usd,launchpad';

test('csv keeps raw numbers, leaves missing fields empty and escapes text', () => {
  const data = { holdings: [
    { mint: 'one', amount: 0, price_usd: null, launchpad: 'Pad, "A"' },
    { mint: 'two', amount: 1234.5, price_usd: 0.001, value_usd: 0, launchpad: 'first\r\nsecond' },
  ] };
  assert.equal(csv(data), [
    header,
    'one,0,,,"Pad, ""A"""',
    'two,1234.5,0.001,0,"first\r\nsecond"',
  ].join('\n'));
});

test('csv still emits a header with no holdings', () => {
  assert.equal(csv({ holdings: [] }), header);
  assert.equal(csv({}), header);
});
