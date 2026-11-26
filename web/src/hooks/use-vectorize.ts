'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import {
  ACCEPTED_TYPES,
  MAX_UPLOAD_BYTES,
  MIME_TYPES,
  VECTOR_FORMATS,
  type Format,
  type WorkerEvent,
  type WorkerRequest,
} from '@/lib/formats';
import { errorMessage } from '@/lib/messages';
import { rasterize } from '@/lib/rasterize';

// Large anti-aliased images take minutes, so only a job whose progress stops is ended.
const STALL_TIMEOUT_MS = 60_000;

export type VectorResult = {
  width: number;
  height: number;
  urls: Record<Format, string>;
};

export type VectorizeState =
  | { status: 'idle' }
  | { status: 'error'; message: string }
  | { status: 'working'; file: File; previewUrl: string; stage: string | null; percent: number | null }
  | { status: 'done'; file: File; previewUrl: string; result: VectorResult };

function revoke(state: VectorizeState) {
  if (state.status === 'working' || state.status === 'done') URL.revokeObjectURL(state.previewUrl);
  if (state.status === 'done') Object.values(state.result.urls).forEach((url) => URL.revokeObjectURL(url));
}

async function resultUrls(event: Extract<WorkerEvent, { type: 'result' }>): Promise<Record<Format, string>> {
  const blobs = Object.fromEntries(
    VECTOR_FORMATS.map((format) => [format, new Blob([event.files[format]], { type: MIME_TYPES[format] })]),
  ) as Record<Format, Blob>;
  blobs.png = await rasterize(blobs.svg, event.width, event.height);
  const entries = Object.entries(blobs).map(([format, blob]) => [format, URL.createObjectURL(blob)]);
  return Object.fromEntries(entries) as Record<Format, string>;
}

export function useVectorize() {
  const [state, setState] = useState<VectorizeState>({ status: 'idle' });
  const stateRef = useRef(state);
  const workerRef = useRef<Worker | null>(null);
  const jobRef = useRef<{ timer: ReturnType<typeof setTimeout> } | null>(null);

  const update = useCallback((next: VectorizeState) => {
    if (stateRef.current !== next) revoke(stateRef.current);
    stateRef.current = next;
    setState(next);
  }, []);

  // The engine runs synchronously inside the worker, so stopping a job means ending the worker.
  const stop = useCallback(() => {
    if (!jobRef.current) return;
    clearTimeout(jobRef.current.timer);
    jobRef.current = null;
    workerRef.current?.terminate();
    workerRef.current = null;
  }, []);

  const reset = useCallback(() => {
    stop();
    update({ status: 'idle' });
  }, [stop, update]);

  const start = useCallback(
    async (file: File) => {
      stop();
      if (file.type && !ACCEPTED_TYPES.includes(file.type)) {
        return update({ status: 'error', message: errorMessage('unsupported_image') });
      }
      if (file.size > MAX_UPLOAD_BYTES) {
        return update({ status: 'error', message: errorMessage('too_large') });
      }

      const previewUrl = URL.createObjectURL(file);
      update({ status: 'working', file, previewUrl, stage: null, percent: null });

      const job = { timer: setTimeout(() => fail('timeout'), STALL_TIMEOUT_MS) };
      jobRef.current = job;
      const current = () => jobRef.current === job;
      function fail(code: string) {
        if (!current()) return;
        stop();
        update({ status: 'error', message: errorMessage(code) });
      }

      workerRef.current ??= new Worker(new URL('../workers/vectorize.worker.ts', import.meta.url), { type: 'module' });
      const worker = workerRef.current;
      worker.onerror = () => fail('failed');
      worker.onmessage = async ({ data }: MessageEvent<WorkerEvent>) => {
        if (!current()) return;
        if (data.type === 'progress') {
          clearTimeout(job.timer);
          job.timer = setTimeout(() => fail('timeout'), STALL_TIMEOUT_MS);
          const working = stateRef.current;
          if (working.status !== 'working') return;
          const next = { ...working, stage: data.stage, percent: Math.max(data.percent, working.percent ?? 0) };
          stateRef.current = next;
          setState(next);
          return;
        }
        if (data.type === 'error') return fail(data.code);

        const urls = await resultUrls(data).catch(() => null);
        if (!urls) return fail('failed');
        if (!current()) return Object.values(urls).forEach((url) => URL.revokeObjectURL(url));
        clearTimeout(job.timer);
        jobRef.current = null;
        stateRef.current = { status: 'done', file, previewUrl, result: { width: data.width, height: data.height, urls } };
        setState(stateRef.current);
      };

      const request: WorkerRequest = { bytes: await file.arrayBuffer(), name: file.name };
      if (current()) worker.postMessage(request, [request.bytes]);
    },
    [stop, update],
  );

  useEffect(
    () => () => {
      stop();
      workerRef.current?.terminate();
      revoke(stateRef.current);
    },
    [stop],
  );

  return { state, start, reset };
}
