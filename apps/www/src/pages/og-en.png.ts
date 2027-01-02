import { renderOgCard } from '../../../../shared/og/cards.mjs';

export async function GET() {
  const { png } = await renderOgCard('www-en');
  return new Response(new Uint8Array(png), {
    headers: { 'Content-Type': 'image/png' },
  });
}
