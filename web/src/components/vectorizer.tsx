'use client';

import { CompareViewer } from '@/components/compare-viewer';
import { DownloadPanel } from '@/components/download-panel';
import { ProgressCard } from '@/components/progress-card';
import { SampleRow } from '@/components/sample-row';
import { UploadCard } from '@/components/upload-card';
import { useVectorize } from '@/hooks/use-vectorize';
import { useWindowFiles } from '@/hooks/use-window-files';

export function Vectorizer() {
  const { state, start, reset } = useVectorize();
  const acceptsFiles = state.status === 'idle' || state.status === 'error';
  const dragging = useWindowFiles(start, acceptsFiles);

  return (
    <section aria-label="Vectorize an image" className="flex w-full flex-col gap-6">
      {acceptsFiles && (
        <>
          <UploadCard error={state.status === 'error' ? state.message : null} onFile={start} />
          <SampleRow onFile={start} />
        </>
      )}

      {state.status === 'working' && (
        <ProgressCard previewUrl={state.previewUrl} stage={state.stage} percent={state.percent} onCancel={reset} />
      )}

      {state.status === 'done' && (
        <div className="grid gap-6 rounded-3xl border border-line bg-card p-4 lg:grid-cols-[1fr_16rem]">
          <CompareViewer
            originalUrl={state.previewUrl}
            vectorUrl={state.result.urls.svg}
            width={state.result.width}
            height={state.result.height}
          />
          <DownloadPanel fileName={state.file.name} result={state.result} onReset={reset} />
        </div>
      )}

      <p role="status" className="sr-only">
        {state.status === 'done' ? 'Vector ready to download.' : ''}
      </p>

      {dragging && (
        <div className="drop-overlay" aria-hidden>
          <span>Drop to vectorize</span>
        </div>
      )}
    </section>
  );
}
