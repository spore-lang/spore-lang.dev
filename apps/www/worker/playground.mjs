import { dayAt, endpoint, isProduction, validEvent } from '../src/playground/traffic.mjs';

/** @param {Request} request @param {AnalyticsEngineDataset} dataset */
export async function collectPlayground(request, dataset) {
  const url = new URL(request.url);
  if (url.pathname !== endpoint) return;
  const reply = (status) => new Response(null, { status, headers: { 'Cache-Control': 'no-store' } });
  if (request.method !== 'POST') return reply(405);
  if (!isProduction(url.origin) || request.headers.get('origin') !== url.origin) return reply(403);
  if (request.headers.get('DNT') === '1' || request.headers.get('Sec-GPC') === '1') return reply(204);
  if (url.search || request.headers.get('content-type') !== 'application/json') return reply(400);
  // Intermediaries can omit Content-Length. Bound the body itself in all cases.
  if (Number(request.headers.get('content-length')) > 256) return reply(413);
  if (!request.body) return reply(400);
  const bytes = new Uint8Array(256);
  let size = 0;
  let data;
  try {
    for await (const chunk of request.body) {
      if (size + chunk.byteLength > bytes.length) return reply(413);
      bytes.set(chunk, size);
      size += chunk.byteLength;
    }
    data = JSON.parse(new TextDecoder().decode(bytes.subarray(0, size)));
  } catch { return reply(400); }
  if (!validEvent(data, dayAt(Date.now()))) return reply(400);
  dataset.writeDataPoint({
    indexes: [data.source],
    blobs: [data.event, data.source, data.medium, data.campaign],
    doubles: [data.day],
  });
  return reply(204);
}
