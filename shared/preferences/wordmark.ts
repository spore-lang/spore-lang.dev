import standard from './spore-wordmark.svg?raw';

// Both Workers serve the same URLs. Only the text changes colour in dark mode.
export function getStaticPaths() {
  const reversed = standard.replace('fill="#0F2D20"', 'fill="#F7F8F3"');
  return [
    { params: { wordmark: 'spore-wordmark' }, props: { svg: standard } },
    { params: { wordmark: 'spore-wordmark-reversed' }, props: { svg: reversed } },
  ];
}

export function GET({ props }: { props: { svg: string } }) {
  return new Response(props.svg, { headers: { 'Content-Type': 'image/svg+xml' } });
}
