import assert from 'node:assert/strict';
import { attribution, dayAt, endpoint, events } from '../src/playground/traffic.mjs';
import { collectPlayground } from '../worker/playground.mjs';

const channel = (params, referrer) => attribution(new URLSearchParams(params), referrer);
const source = channel('utm_source=V2EX&utm_medium=paid&utm_campaign=shipping_v1', 'https://github.com/');
assert.deepEqual(source, { source: 'v2ex', medium: 'paid', campaign: 'shipping_v1' });
assert.equal(channel('', 'https://mp.weixin.qq.com/s/secret').source, 'wechat');
assert.equal(channel('', 'https://www.v2ex.com/t/42').source, 'v2ex');
assert.equal(channel('', 'https://examplev2ex.com').source, 'other');
assert.equal(channel('', 'https://docs.spore-lang.dev/zh/').source, 'direct');
assert.equal(channel('utm_source=xhs').source, 'xiaohongshu');
assert.deepEqual(channel('utm_source=secret&utm_medium=secret&utm_campaign=secret'), {
  source: 'other', medium: 'unknown', campaign: 'other',
});
assert.equal(dayAt(Date.parse('2027-01-01T16:00:00Z')) - dayAt(Date.parse('2027-01-01T15:59:59Z')), 1);

const writes = [];
const store = { writeDataPoint(point) { writes.push(point); } };
const origin = 'https://spore-lang.dev';
const day = dayAt(Date.now());
async function post(data, headers, site = origin) {
  const body = typeof data === 'string' ? data : JSON.stringify(data);
  const request = new Request(site + endpoint, {
    method: 'POST', body, headers: {
      'content-type': 'application/json', 'content-length': String(Buffer.byteLength(body)),
      origin: site, ...headers,
    },
  });
  return (await collectPlayground(request, store)).status;
}
assert.equal(await collectPlayground(new Request(origin + '/install.sh'), store), undefined);
assert.equal((await collectPlayground(new Request(origin + endpoint), store)).status, 405);
for (const event of events) {
  const cohort = event === 'return_7d' ? day - 7 : day;
  assert.equal(await post({ ...source, event, day: cohort }), 204);
  assert.deepEqual(writes.at(-1), { indexes: ['v2ex'], blobs: [event, 'v2ex', 'paid', 'shipping_v1'], doubles: [cohort] });
}
const data = { ...source, day, event: 'open' };
assert.equal(await post(data, { origin: 'https://elsewhere.test' }), 403);
assert.equal(await post(data, {}, 'https://preview.workers.dev'), 403);
assert.equal(await post(data, { 'content-type': 'text/plain' }), 400);
assert.equal(await post(data, { 'content-length': '257' }), 413);
assert.equal(await post('x'.repeat(257), { 'content-length': '10' }), 413);
const unframed = new Request(origin + endpoint, {
  method: 'POST', headers: { origin, 'content-type': 'application/json' }, body: JSON.stringify(data),
});
assert.equal((await collectPlayground(unframed, store)).status, 204);
assert.equal(writes.pop().blobs[0], 'open');
assert.equal(await post(data, { 'Sec-GPC': '1' }), 204);
assert.equal(await post(data, { DNT: '1' }), 204);
for (const invalid of [null, '{', { code: 'private' }, { ...data, output: '42' }, { ...data, event: 'anything' },
  { ...data, source: 'https://private.example/' }, { ...data, day: day + 1 },
  { ...data, day: day - 8 }, { ...data, event: 'return_7d' }]) {
  assert.equal(await post(invalid), 400);
}
assert.equal(writes.length, events.length);
console.log('Checked campaign normalization and the analytics collector without network access.');
