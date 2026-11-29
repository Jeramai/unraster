import report from '@/lib/benchmark.json';

export type Tool = keyof (typeof report.images)[number]['results'];
export type Result = (typeof report.images)[number]['results'][Tool];

export const BENCHMARK = report;

export const TOOL_NAMES: Record<Tool, string> = { unraster: 'Unraster', inkscape: 'Inkscape', vtracer: 'VTracer' };

export const IMAGE_NAMES: Record<string, { title: string; about: string }> = {
  logo: { title: 'Flat logo', about: 'Three flat shapes with hard edges, 480 × 360 pixels.' },
  label: { title: 'Vintage label', about: 'A printed lemon crate label with lettering and paper grain, 960 × 686 pixels.' },
  poster: { title: 'Illustrated poster', about: 'A WPA wildlife poster from 1936 to 1940, screen-printed in flat colors, 960 × 1231 pixels.' },
  sketch: { title: 'Pen sketch', about: 'The Zouave, a pen drawing by Vincent van Gogh with fine hatching, 491 × 640 pixels.' },
  photo: { title: 'Photo', about: 'A close-up photo of pink parrot tulips, 960 × 1280 pixels.' },
};

export function best(results: Record<Tool, Result>, metric: 'bytes' | 'ssim'): Tool {
  const tools = Object.keys(results) as Tool[];
  const better = (a: Tool, b: Tool) => (metric === 'bytes' ? results[a].bytes <= results[b].bytes : results[a].ssim >= results[b].ssim);
  return tools.reduce((winner, tool) => (better(winner, tool) ? winner : tool));
}

export function formatBytes(bytes: number) {
  const kb = bytes / 1024;
  if (kb < 10) return `${kb.toFixed(1)} KB`;
  return kb < 1024 ? `${Math.round(kb)} KB` : `${(kb / 1024).toFixed(1)} MB`;
}
