import { test, assert, calls, reset } from './harness.js';
import { run } from '../index.js';

test('holdings view', async () => { reset(); const o = await run({ _: ['AEjQP2gxyVrrtJqUw5dCoNLgfjXhoTreJY8sTKar6dPv'] }); assert.match(o.text, /Total/); assert.match(calls[0].url, /holdings$/); });
test('--all', async () => { reset(); await run({ _: ['AEjQP2gxyVrrtJqUw5dCoNLgfjXhoTreJY8sTKar6dPv'], all: true }); assert.match(calls[0].url, /all=true/); });
test('bad wallet', async () => { await assert.rejects(run({ _: ['x'] }), /doesn't look like/); });
