import init, { vectorize } from '@/wasm/engine.js';
import { VECTOR_FORMATS, type VectorFormat, type WorkerEvent, type WorkerRequest } from '@/lib/formats';
import { overallProgress } from '@/lib/progress';
import { engineName, isWebp, webpToPng } from '@/lib/webp';

const ready = init({ module_or_path: new URL('../wasm/engine_bg.wasm', import.meta.url) });

async function engineInput(bytes: Uint8Array<ArrayBuffer>, name: string) {
  if (!isWebp(bytes)) return { bytes, name };
  const png = await webpToPng(bytes).catch(() => {
    throw new Error('unsupported_image');
  });
  return { bytes: png, name: engineName(bytes, name) };
}

function post(event: WorkerEvent, transfer: Transferable[] = []) {
  self.postMessage(event, { transfer });
}

self.onmessage = async ({ data }: MessageEvent<WorkerRequest>) => {
  try {
    const [input] = await Promise.all([engineInput(new Uint8Array(data.bytes), data.name), ready]);
    const progress = overallProgress();
    const result = vectorize(input.bytes, input.name, (stage: string, percent: number) => {
      const event = progress(stage, percent);
      if (event) post({ type: 'progress', ...event });
    });
    const files = {} as Record<VectorFormat, Uint8Array<ArrayBuffer>>;
    for (const format of VECTOR_FORMATS) files[format] = new Uint8Array(result.take(format) ?? []);
    const { width, height } = result;
    result.free();
    post({ type: 'result', width, height, files }, Object.values(files).map((file) => file.buffer));
  } catch (error) {
    post({ type: 'error', code: error instanceof Error && error.message === 'unsupported_image' ? 'unsupported_image' : 'failed' });
  }
};
