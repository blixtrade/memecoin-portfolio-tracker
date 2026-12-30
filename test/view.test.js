import test from 'node:test';
import assert from 'node:assert/strict';
import { run, view } from '../index.js';

test('view shows an empty-state message instead of an empty table when a wallet holds no memecoins', () => {
  const out = view({ wallet: 'AEjQP2gxyVrrtJqUw5dCoNLgfjXhoTreJY8sTKar6dPv', value_usd: 0, count: 0, holdings: [] });
  assert.match(out, /No memecoin holdings found\./);
  assert.doesNotMatch(out, /MINT|-{3,}/, 'expected no table header or separator line');
});

test('minValue hides dust without changing portfolio totals', () => {
  const holdings = [
    { mint: 'large', value_usd: 120 },
    { mint: 'small', value_usd: 0.50 },
    { mint: 'dust', value_usd: 0.01 },
  ];
  const data = { wallet: 'wallet', value_usd: 120.51, holdings };
  const out = view(data, { minValue: 1 });
  assert.match(out, /large/);
  assert.doesNotMatch(out, /small|dust/);
  assert.match(out, /Total: \$120\.51  \(3 coins, 2 hidden\)/);
  assert.match(view(data, { minValue: 0.5 }), /small/);
  assert.match(view(data, { minValue: 121 }), /No holdings meet/);
  assert.match(view(data), /dust/);
});

test('invalid --min-value fails before requesting holdings', async () => {
  for (const value of [true, '', '-1', 'abc', 'Infinity']) {
    await assert.rejects(run({ _: ['x'], 'min-value': value }), /--min-value/);
  }
});
