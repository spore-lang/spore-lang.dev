import { renderOgCard } from '../../../../shared/og/cards.mjs';

export async function GET() {
  const { png } = await renderOgCard('docs-en');
  return new Response(new Uint8Array(png), {
    headers: { 'Content-Type': 'image/png' },
  });
}
