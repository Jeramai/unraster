const ascii = (bytes: Uint8Array, start: number) => String.fromCharCode(...bytes.subarray(start, start + 4));

export const isWebp = (bytes: Uint8Array) => bytes.length >= 16 && ascii(bytes, 0) === 'RIFF' && ascii(bytes, 8) === 'WEBP';

function isLossless(bytes: Uint8Array) {
  const view = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
  for (let offset = 12; offset + 8 <= bytes.length; ) {
    const kind = ascii(bytes, offset);
    if (kind === 'VP8L') return true;
    if (kind === 'VP8 ') return false;
    const size = view.getUint32(offset + 4, true);
    offset += 8 + size + (size % 2);
  }
  return false;
}

// The engine tunes tracing by extension, and lossy WebP has the edge noise of a JPEG.
export function engineName(bytes: Uint8Array, name: string) {
  return `${name.replace(/\.[^./\\]*$/, '')}.${isLossless(bytes) ? 'png' : 'jpeg'}`;
}

export async function webpToPng(bytes: Uint8Array<ArrayBuffer>) {
  const bitmap = await createImageBitmap(new Blob([bytes], { type: 'image/webp' }));
  const canvas = new OffscreenCanvas(bitmap.width, bitmap.height);
  const context = canvas.getContext('2d');
  if (!context) throw new Error('failed');
  context.drawImage(bitmap, 0, 0);
  bitmap.close();
  return new Uint8Array(await (await canvas.convertToBlob({ type: 'image/png' })).arrayBuffer());
}
