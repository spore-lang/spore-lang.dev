import { site } from '../src/data/release.mjs';
import { dayAt, events, media, sources, validSource } from '../src/playground/traffic.mjs';

const today = dayAt(Date.now());
const days = 30;
const sql = `SELECT blob2 AS channel, blob3 AS medium, blob4 AS campaign,
       double1 AS cohort, blob1 AS step, SUM(_sample_interval) AS n
FROM spore_playground
WHERE double1 >= ${today - days + 1} AND double1 <= ${today}
GROUP BY blob2, blob3, blob4, double1, blob1
FORMAT JSON`;

function links(medium) {
  if (!media.includes(medium) || medium === 'unknown') throw new Error('Choose organic, paid or partner.');
  for (const source of sources.filter(value => value !== 'other' && value !== 'direct')) {
    const url = new URL('/zh/playground/', site);
    url.search = new URLSearchParams({ utm_source: source, utm_medium: medium, utm_campaign: 'shipping_v1' });
    console.log(url.href);
  }
}

const ratio = (n, total) => total > 0 ? (n * 100 / total).toFixed(1) + '%' : '—';

function report(rows) {
  const groups = new Map();
  for (const { channel: source, medium, campaign, cohort, step, n } of rows) {
    if (!validSource({ source, medium, campaign }) || !events.includes(step)) continue;
    const label = [source, medium, campaign].join(' / ');
    if (!groups.has(label)) {
      groups.set(label, { ...Object.fromEntries(events.map(name => [name, 0])), eligible: 0, returned: 0 });
    }
    const counts = groups.get(label);
    counts[step] += Number(n);
    // Include a cohort only after all seven following calendar days have closed.
    if (Number(cohort) < today - 7) {
      if (step === 'follow') counts.eligible += Number(n);
      if (step === 'return_7d') counts.returned += Number(n);
    }
  }
  if (!groups.size) return console.log('No measured playground events in the last 30 days.');
  console.log('30 calendar days (UTC+8) · estimated sessions, not unique people');
  console.table([...groups].map(([channel, c]) => ({
    channel, open: c.open, ready: c.ready, edit: c.edit, run: c.run, verified: c.verified,
    'verified/open': ratio(c.verified, c.open), guided: c.guided, custom: c.custom,
    download: c.download, installLink: c.install, loadError: c.engine_error,
  })));
  console.log('Return on days 1–7 · completed observation windows, opt-in browsers only');
  console.table([...groups].map(([channel, c]) => ({
    channel, eligible: c.eligible, returned: c.returned, 'returned/eligible': ratio(c.returned, c.eligible),
  })));
}

const [option, medium] = process.argv.slice(2);
if (option === '--links') {
  links(medium ?? 'organic');
} else if (option === '--sql') {
  console.log(sql);
} else if (option === '--stdin') {
  const { readFileSync } = await import('node:fs');
  report(JSON.parse(readFileSync(0, 'utf8')).data);
} else if (option) {
  throw new Error('Usage: playground-report.mjs [--links organic|paid|partner | --sql | --stdin]');
} else {
  const { CLOUDFLARE_ACCOUNT_ID: account, CLOUDFLARE_API_TOKEN: token } = process.env;
  if (!account || !token) throw new Error('Set CLOUDFLARE_ACCOUNT_ID and a read-only CLOUDFLARE_API_TOKEN or use --sql.');
  const response = await fetch('https://api.cloudflare.com/client/v4/accounts/' + encodeURIComponent(account) + '/analytics_engine/sql', {
    method: 'POST', headers: { Authorization: 'Bearer ' + token }, body: sql, signal: AbortSignal.timeout(15000),
  });
  if (!response.ok) throw new Error('Analytics Engine returned ' + response.status + '. Check read access and dataset creation.');
  report((await response.json()).data);
}
