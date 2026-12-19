'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import type { Format } from '@/lib/formats';
import { useUi } from '@/components/ui-provider';
import { errorMessage } from '@/lib/messages';
import { resultUrls, revokeUrls } from '@/lib/result-urls';
import { createWorker, fileProblem, jobErrorCode, runJob } from '@/lib/vectorize-job';

export type VectorResult = {
  width: number;
  height: number;
  urls: Record<Format, string>;
};

export type VectorizeState =
  | { status: 'idle' }
  | { status: 'error'; message: string }
  | { status: 'working'; file: File; previewUrl: string; stage: string | null; percent: number | null }
  | { status: 'done'; file: File; previewUrl: string; sample: boolean; result: VectorResult };

function revoke(state: VectorizeState) {
  if (state.status === 'working' || state.status === 'done') URL.revokeObjectURL(state.previewUrl);
  if (state.status === 'done') revokeUrls(state.result.urls);
}

export function useVectorize() {
  const ui = useUi();
  const [state, setState] = useState<VectorizeState>({ status: 'idle' });
  const stateRef = useRef(state);
  const workerRef = useRef<Worker | null>(null);
  const jobRef = useRef<object | null>(null);

  const update = useCallback((next: VectorizeState) => {
    if (stateRef.current !== next) revoke(stateRef.current);
    stateRef.current = next;
    setState(next);
  }, []);

  const stop = useCallback(() => {
    if (!jobRef.current) return;
    jobRef.current = null;
    workerRef.current?.terminate();
    workerRef.current = null;
  }, []);

  const reset = useCallback(() => {
    stop();
    update({ status: 'idle' });
  }, [stop, update]);

  const fail = useCallback(
    (code: string) => {
      stop();
      update({ status: 'error', message: errorMessage(code, ui) });
    },
    [stop, update, ui],
  );

  const start = useCallback(
    async (file: File, sample = false) => {
      stop();
      const problem = fileProblem(file);
      if (problem) return update({ status: 'error', message: errorMessage(problem, ui) });

      const previewUrl = URL.createObjectURL(file);
      update({ status: 'working', file, previewUrl, stage: null, percent: null });
      const job = {};
      jobRef.current = job;
      const current = () => jobRef.current === job;
      workerRef.current ??= createWorker();

      try {
        const result = await runJob(workerRef.current, file, ({ stage, percent }) => {
          const working = stateRef.current;
          if (!current() || working.status !== 'working') return;
          stateRef.current = { ...working, stage, percent: Math.max(percent, working.percent ?? 0) };
          setState(stateRef.current);
        });
        if (!current()) return;
        const urls = await resultUrls(result);
        if (!current()) return revokeUrls(urls);
        jobRef.current = null;
        stateRef.current = { status: 'done', file, previewUrl, sample, result: { width: result.width, height: result.height, urls } };
        setState(stateRef.current);
      } catch (error) {
        if (!current()) return;
        stop();
        update({ status: 'error', message: errorMessage(jobErrorCode(error), ui) });
      }
    },
    [stop, update, ui],
  );

  useEffect(
    () => () => {
      stop();
      workerRef.current?.terminate();
      revoke(stateRef.current);
    },
    [stop],
  );

  return { state, start, reset, fail };
}
