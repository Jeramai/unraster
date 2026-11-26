export const FORMATS = {
  svg: 'SVG',
  pdf: 'PDF',
  eps: 'EPS',
  dxf: 'DXF',
  png: 'PNG',
} as const;

export type Format = keyof typeof FORMATS;

export const VECTOR_FORMATS = ['svg', 'pdf', 'eps', 'dxf'] as const;

export type VectorFormat = (typeof VECTOR_FORMATS)[number];

export const MIME_TYPES: Record<Format, string> = {
  svg: 'image/svg+xml',
  pdf: 'application/pdf',
  eps: 'application/postscript',
  dxf: 'image/vnd.dxf',
  png: 'image/png',
};

export const MAX_UPLOAD_BYTES = 10 * 1024 * 1024;

export const ACCEPTED_TYPES = ['image/png', 'image/jpeg', 'image/webp', 'image/gif', 'image/bmp', 'image/tiff'];

export type WorkerRequest = { bytes: ArrayBuffer; name: string };

export type WorkerEvent =
  | { type: 'progress'; stage: string; percent: number }
  | { type: 'result'; width: number; height: number; files: Record<VectorFormat, Uint8Array<ArrayBuffer>> }
  | { type: 'error'; code: 'unsupported_image' | 'failed' };
