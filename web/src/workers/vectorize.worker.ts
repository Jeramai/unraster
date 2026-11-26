import init, { vectorize } from '@/wasm/engine.js';
import { VECTOR_FORMATS, type VectorFormat, type WorkerEvent, type WorkerRequest } from '@/lib/formats';
import { overallProgress } from '@/lib/progress';

const ready = init({ module_or_path: new URL('../wasm/engine_bg.wasm', import.meta.url) });

function post(event: WorkerEvent, transfer: Transferable[] = []) {
  self.postMessage(event, { transfer });
}

self.onmessage = async ({ data }: MessageEvent<WorkerRequest>) => {
  try {
    await ready;
    const progress = overallProgress();
    const result = vectorize(new Uint8Array(data.bytes), data.name, (stage: string, percent: number) => {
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
