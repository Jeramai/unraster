'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import type { Format } from '@/lib/formats';
import { errorMessage } from '@/lib/messages';
import { rasterize } from '@/lib/rasterize';
import { createWorker, fileProblem, jobErrorCode, runJob, type JobResult } from '@/lib/vectorize-job';
import { uniqueNames, zip } from '@/lib/zip';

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
  const itemsRef = useRef(items);
  const runRef = useRef<object | null>(null);
  const workerRef = useRef<Worker | null>(null);

  const patch = useCallback((id: number, change: Partial<BulkItem>) => {
    itemsRef.current = itemsRef.current.map((item) => (item.id === id ? { ...item, ...change } : item));
    setItems(itemsRef.current);
  }, []);

  const endWorker = useCallback(() => {
    workerRef.current?.terminate();
    workerRef.current = null;
  }, []);

  const reset = useCallback(() => {
    runRef.current = null;
    endWorker();
    revoke(itemsRef.current);
    itemsRef.current = [];
    setItems([]);
  }, [endWorker]);

  const start = useCallback(
    async (files: File[]) => {
      reset();
      const run = {};
      runRef.current = run;
      const current = () => runRef.current === run;
      itemsRef.current = files.map((file, id) => {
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

      for (const { id, file, status } of itemsRef.current) {
        if (!current()) return;
        if (status === 'error') continue;
        patch(id, { status: 'working' });
        workerRef.current ??= createWorker();
        try {
          const result = await runJob(workerRef.current, file, ({ percent }) => {
            if (current()) patch(id, { percent });
          });
          if (!current()) return;
          patch(id, { status: 'done', result: { ...result, svgUrl: URL.createObjectURL(result.files.svg) } });
        } catch (error) {
          if (!current()) return;
          endWorker();
          patch(id, { status: 'error', error: errorMessage(jobErrorCode(error)) });
        }
      }
    },
    [endWorker, patch, reset],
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

  useEffect(
    () => () => {
      runRef.current = null;
      workerRef.current?.terminate();
      revoke(itemsRef.current);
    },
    [],
  );

  return { items, start, reset, archive };
}
