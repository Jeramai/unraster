import {
  ACCEPTED_TYPES,
  MAX_UPLOAD_BYTES,
  MIME_TYPES,
  VECTOR_FORMATS,
  type VectorFormat,
  type WorkerEvent,
  type WorkerRequest,
} from '@/lib/formats';
import type { Progress } from '@/lib/progress';

// Large anti-aliased images take minutes, so only a job whose progress stops is ended.
const STALL_TIMEOUT_MS = 60_000;

export type JobResult = { width: number; height: number; files: Record<VectorFormat, Blob> };

export class JobError extends Error {
  constructor(readonly code: string) {
    super(code);
  }
}

export function fileProblem(file: File) {
  if (file.type && !ACCEPTED_TYPES.includes(file.type)) return 'unsupported_image';
  if (file.size > MAX_UPLOAD_BYTES) return 'too_large';
  return null;
}

export function createWorker() {
  return new Worker(new URL('../workers/vectorize.worker.ts', import.meta.url), { type: 'module' });
}

// The engine runs synchronously in the worker, so the caller ends a job by ending the worker.
export function runJob(worker: Worker, file: File, onProgress: (progress: Progress) => void): Promise<JobResult> {
  return new Promise((resolve, reject) => {
    let timer = setTimeout(() => reject(new JobError('timeout')), STALL_TIMEOUT_MS);
    const settle = () => clearTimeout(timer);

    worker.onerror = () => {
      settle();
      reject(new JobError('failed'));
    };
    worker.onmessage = ({ data }: MessageEvent<WorkerEvent>) => {
      if (data.type === 'progress') {
        clearTimeout(timer);
        timer = setTimeout(() => reject(new JobError('timeout')), STALL_TIMEOUT_MS);
        onProgress(data);
        return;
      }
      settle();
      if (data.type === 'error') return reject(new JobError(data.code));
      const files = Object.fromEntries(
        VECTOR_FORMATS.map((format) => [format, new Blob([data.files[format]], { type: MIME_TYPES[format] })]),
      ) as Record<VectorFormat, Blob>;
      resolve({ width: data.width, height: data.height, files });
    };

    file.arrayBuffer().then(
      (bytes) => {
        const request: WorkerRequest = { bytes, name: file.name };
        worker.postMessage(request, [request.bytes]);
      },
      () => {
        settle();
        reject(new JobError('failed'));
      },
    );
  });
}

export function jobErrorCode(error: unknown) {
  return error instanceof JobError ? error.code : 'failed';
}
