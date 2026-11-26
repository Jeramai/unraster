import type { Format } from '@/lib/formats';
import { rasterize } from '@/lib/rasterize';
import type { JobResult } from '@/lib/vectorize-job';

export async function resultUrls({ files, width, height }: JobResult): Promise<Record<Format, string>> {
  const blobs: Record<Format, Blob> = { ...files, png: await rasterize(files.svg, width, height) };
  const entries = Object.entries(blobs).map(([format, blob]) => [format, URL.createObjectURL(blob)]);
  return Object.fromEntries(entries) as Record<Format, string>;
}

export function revokeUrls(urls: Record<Format, string>) {
  Object.values(urls).forEach((url) => URL.revokeObjectURL(url));
}
