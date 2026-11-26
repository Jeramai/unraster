'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import type { Format } from '@/lib/formats';
import { errorMessage } from '@/lib/messages';
import { rasterize } from '@/lib/rasterize';
import { createWorker, fileProblem, jobErrorCode, runJob, type JobResult } from '@/lib/vectorize-job';
import { uniqueNames, zip } from '@/lib/zip';

export const MAX_BULK_FILES = 100;
const MAX_WORKERS = 8;

// Each worker peaks near 200 MB of engine memory, so allow about one per GB; one core stays free for the page.
function poolSize(jobs: number) {
  const cores = navigator.hardwareConcurrency || 2;
  const gigabytes = (navigator as Navigator & { deviceMemory?: number }).deviceMemory ?? 4;
  return Math.max(1, Math.min(jobs, cores - 1, Math.floor(gigabytes), MAX_WORKERS));
}

export type BulkItem = {
  id: number;
  file: File;
  previewUrl: string;
  status: 'queued' | 'working' | 'done' | 'error';
  percent: number | null;
  result: (JobResult & { svgUrl: string }) | null;
  error: string | null;
};

function revoke(items: BulkItem[]) {
  for (const item of items) {
    URL.revokeObjectURL(item.previewUrl);
    if (item.result) URL.revokeObjectURL(item.result.svgUrl);
  }
}

export function useBulkVectorize() {
  const [items, setItems] = useState<BulkItem[]>([]);
  const [skipped, setSkipped] = useState(0);
  const itemsRef = useRef(items);
  const runRef = useRef<object | null>(null);
  const workersRef = useRef(new Set<Worker>());

  const patch = useCallback((id: number, change: Partial<BulkItem>) => {
    itemsRef.current = itemsRef.current.map((item) => (item.id === id ? { ...item, ...change } : item));
    setItems(itemsRef.current);
  }, []);

  const endWorkers = useCallback(() => {
    workersRef.current.forEach((worker) => worker.terminate());
    workersRef.current.clear();
  }, []);

  const reset = useCallback(() => {
    runRef.current = null;
    endWorkers();
    revoke(itemsRef.current);
    itemsRef.current = [];
    setItems([]);
    setSkipped(0);
  }, [endWorkers]);

  const start = useCallback(
    async (files: File[]) => {
      reset();
      const run = {};
      runRef.current = run;
      const current = () => runRef.current === run;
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
          error: problem && errorMessage(problem),
        };
      });
      setItems(itemsRef.current);

      const queue = itemsRef.current.filter((item) => item.status === 'queued');
      let next = 0;
      const runner = async () => {
        let worker: Worker | null = null;
        const drop = () => {
          if (!worker) return;
          worker.terminate();
          workersRef.current.delete(worker);
          worker = null;
        };
        while (current() && next < queue.length) {
          const { id, file } = queue[next++];
          patch(id, { status: 'working' });
          if (!worker) {
            worker = createWorker();
            workersRef.current.add(worker);
          }
          try {
            const result = await runJob(worker, file, ({ percent }) => {
              if (current()) patch(id, { percent });
            });
            if (!current()) return;
            patch(id, { status: 'done', result: { ...result, svgUrl: URL.createObjectURL(result.files.svg) } });
          } catch (error) {
            if (!current()) return;
            drop();
            patch(id, { status: 'error', error: errorMessage(jobErrorCode(error)) });
          }
        }
        drop();
      };
      await Promise.all(Array.from({ length: poolSize(queue.length) }, runner));
    },
    [patch, reset],
  );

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

  useEffect(() => {
    const workers = workersRef.current;
    return () => {
      runRef.current = null;
      workers.forEach((worker) => worker.terminate());
      revoke(itemsRef.current);
    };
  }, []);

  return { items, skipped, start, reset, archive };
}
