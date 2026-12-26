import test from 'node:test';
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const cli = fileURLToPath(new URL('../cli.js', import.meta.url));
const cleanEnv = { ...process.env };
delete cleanEnv.MEMECOINAPI_KEY;

test('cli --demo works offline without MEMECOINAPI_KEY', () => {
  const out = execFileSync(process.execPath, [cli, '--demo'], { env: cleanEnv, encoding: 'utf8' });
  assert.ok(out.trim().length > 10, 'expected non-empty demo output');
  assert.doesNotMatch(out, /\x1b\[/, 'non-TTY output should not contain ANSI escapes');
});

test('cli --demo --json emits valid JSON without MEMECOINAPI_KEY', () => {
  const out = execFileSync(process.execPath, [cli, '--demo', '--json'], { env: cleanEnv, encoding: 'utf8' });
  const parsed = JSON.parse(out);
  assert.ok(parsed && typeof parsed === 'object');
});

test('cli --demo --csv emits only the header and unformatted holdings', () => {
  const out = execFileSync(process.execPath, [cli, '--demo', '--csv'], { env: cleanEnv, encoding: 'utf8' });
  const data = JSON.parse(execFileSync(process.execPath, [cli, '--demo', '--json'], { env: cleanEnv, encoding: 'utf8' }));
  assert.equal(out, 'mint,amount,price_usd,value_usd,launchpad\n' + data.holdings[0].mint + ',10,,,\n');
});

test('csv rejects conflicting output modes before querying a wallet', () => {
  for (const flag of ['--watch', '--json']) {
    assert.throws(() => execFileSync(process.execPath, [cli, '--csv', flag], { env: cleanEnv, stdio: 'pipe' }),
      /--csv cannot be combined/);
  }
});
