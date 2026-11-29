'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import type { Format } from '@/lib/formats';
import { useUi } from '@/components/ui-provider';
import { errorMessage } from '@/lib/messages';
import { rasterize } from '@/lib/rasterize';
import { resultUrls, revokeUrls } from '@/lib/result-urls';
import { createTaskQueue, type TaskQueue } from '@/lib/task-queue';
import { createWorker, fileProblem, jobErrorCode, runJob, type JobResult } from '@/lib/vectorize-job';
import { uniqueNames, zip } from '@/lib/zip';

export const MAX_BULK_FILES = 100;
const MAX_WORKERS = 8;
// The same file fails the same way again for these codes, so they get no retry.
const FINAL_ERRORS = new Set(['unsupported_image', 'too_large']);

// Each worker peaks near 200 MB of engine memory, so allow about one per GB; one core stays free for the page.
function poolSize() {
  const cores = navigator.hardwareConcurrency || 2;
  const gigabytes = (navigator as Navigator & { deviceMemory?: number }).deviceMemory ?? 4;
  return Math.max(1, Math.min(cores - 1, Math.floor(gigabytes), MAX_WORKERS));
}

export type BulkItem = {
  id: number;
  file: File;
  previewUrl: string;
  status: 'queued' | 'working' | 'done' | 'error';
  percent: number | null;
  result: (JobResult & { svgUrl: string }) | null;
  error: string | null;
  retryable: boolean;
};

function revoke(items: BulkItem[]) {
  for (const item of items) {
    URL.revokeObjectURL(item.previewUrl);
    if (item.result) URL.revokeObjectURL(item.result.svgUrl);
  }
}

export function useBulkVectorize() {
  const ui = useUi();
  const [items, setItems] = useState<BulkItem[]>([]);
  const [skipped, setSkipped] = useState(0);
  const itemsRef = useRef(items);
  const queueRef = useRef<TaskQueue<number> | null>(null);
  const urlsRef = useRef(new Map<number, Promise<Record<Format, string>>>());

  const dropUrls = useCallback(() => {
    urlsRef.current.forEach((urls) => urls.then(revokeUrls, () => {}));
    urlsRef.current = new Map();
  }, []);

  const patch = useCallback((id: number, change: Partial<BulkItem>) => {
    itemsRef.current = itemsRef.current.map((item) => (item.id === id ? { ...item, ...change } : item));
    setItems(itemsRef.current);
  }, []);

  const reset = useCallback(() => {
    queueRef.current?.stop();
    queueRef.current = null;
    dropUrls();
    revoke(itemsRef.current);
    itemsRef.current = [];
    setItems([]);
    setSkipped(0);
  }, [dropUrls]);

  const start = useCallback(
    (files: File[]) => {
      reset();
      setSkipped(Math.max(0, files.length - MAX_BULK_FILES));
      itemsRef.current = files.slice(0, MAX_BULK_FILES).map((file, id) => {
        const problem = fileProblem(file);
        return {
          id,
          file,
          previewUrl: URL.createObjectURL(file),
          status: problem ? 'error' : 'queued',
          percent: null,
          result: null,
          error: problem && errorMessage(problem, ui),
          retryable: false,
        };
      });
      setItems(itemsRef.current);

      const queue = createTaskQueue<number, Worker>({
        limit: poolSize(),
        open: createWorker,
        close: (worker) => worker.terminate(),
        run: async (id, worker) => {
          const current = () => queueRef.current === queue;
          const file = itemsRef.current.find((item) => item.id === id)?.file;
          if (!file || !current()) return 'keep';
          patch(id, { status: 'working', percent: null });
          try {
            const result = await runJob(worker, file, ({ percent }) => {
              if (current()) patch(id, { percent });
            });
            if (current()) patch(id, { status: 'done', result: { ...result, svgUrl: URL.createObjectURL(result.files.svg) } });
            return 'keep';
          } catch (error) {
            const code = jobErrorCode(error);
            if (current()) patch(id, { status: 'error', error: errorMessage(code, ui), retryable: !FINAL_ERRORS.has(code) });
            return 'discard';
          }
        },
      });
      queueRef.current = queue;
      queue.push(...itemsRef.current.filter((item) => item.status === 'queued').map((item) => item.id));
    },
    [patch, reset, ui],
  );

  const retry = useCallback(
    (id: number) => {
      const item = itemsRef.current.find((entry) => entry.id === id);
      if (!queueRef.current || !item?.retryable) return;
      patch(id, { status: 'queued', error: null, retryable: false, percent: null });
      queueRef.current.push(id);
    },
    [patch],
  );

  const urlsFor = useCallback((id: number) => {
    const cached = urlsRef.current.get(id);
    if (cached) return cached;
    const result = itemsRef.current.find((item) => item.id === id)?.result;
    if (!result) return Promise.reject(new Error('not converted'));
    const urls = resultUrls(result);
    const cache = urlsRef.current;
    cache.set(id, urls);
    urls.catch(() => cache.delete(id));
    return urls;
  }, []);

  const archive = useCallback(async (format: Format) => {
    const done = itemsRef.current.flatMap(({ file, result }) => (result ? [{ file, result }] : []));
    const names = uniqueNames(done.map(({ file }) => `${file.name.replace(/\.[^.]+$/, '') || 'image'}.${format}`));
    const entries = await Promise.all(
      done.map(async ({ result: { files, width, height } }, index) => {
        const data = format === 'png' ? await rasterize(files.svg, width, height) : files[format];
        return { name: names[index], data };
      }),
    );
    return zip(entries);
  }, []);

  useEffect(
    () => () => {
      queueRef.current?.stop();
      dropUrls();
      revoke(itemsRef.current);
    },
    [dropUrls],
  );

  return { items, skipped, start, reset, retry, archive, urlsFor };
}
