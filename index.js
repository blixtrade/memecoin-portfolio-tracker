import { call, addr, API, KEY_URL, MemecoinApiError } from './lib/client.js';
import { usd, pct, num, short, ago, yes, table } from './lib/format.js';
export { API, KEY_URL, MemecoinApiError };
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

export const USAGE = 'Usage: memecoin-portfolio-tracker <wallet> [--all] [--watch] [--json]';

/** The memecoins a wallet holds now, priced. all: every token, not just launchpad coins. */
export const holdings = (wallet, { all = false, ...o } = {}) => call('/v1/memecoin/wallet/' + addr(wallet, 'wallet') + '/holdings', { ...o, query: { all: all ? 'true' : undefined } });

export function view(d) {
  const rows = [...(d.holdings || [])].sort((a, b) => (b.value_usd || 0) - (a.value_usd || 0));
  return [d.wallet, 'Total: ' + usd(d.value_usd) + '  (' + (d.count ?? rows.length) + ' coins' + (d.unpriced ? ', ' + d.unpriced + ' unpriced' : '') + ')', '', table(rows, [['MINT', (h) => h.mint], ['AMOUNT', (h) => num(h.amount, 0)], ['PRICE', (h) => usd(h.price_usd)], ['VALUE', (h) => usd(h.value_usd)], ['PAD', (h) => h.launchpad]])].join('\n');
}

export async function run(args) {
  if (!args._[0]) throw new Error(USAGE);
  for (;;) {
    const data = await holdings(args._[0], { all: Boolean(args.all) });
    if (!args.watch) return { data, text: view(data) };
    console.clear(); console.log(view(data) + '\n\nUpdated ' + new Date().toLocaleTimeString() + '. Ctrl+C to stop.');
    await sleep(60000);
  }
}
