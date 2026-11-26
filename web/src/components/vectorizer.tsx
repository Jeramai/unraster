'use client';

import { CompareViewer } from '@/components/compare-viewer';
import { DownloadPanel } from '@/components/download-panel';
import { LoupeHero } from '@/components/loupe-hero';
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
    <main id="main" aria-label="Vectorize an image" className="gutter screen">
      {acceptsFiles && (
        <>
          <LoupeHero />
          <div className="touch-none" />
          <div className="flex flex-wrap items-end justify-between gap-6">
            <h1 className="display-title">
              Turn any image
              <br />
              into a clean vector
            </h1>
            <div className="flex items-end gap-4">
              <SampleRow onFile={start} />
              <UploadCard error={state.status === 'error' ? state.message : null} onFile={start} />
            </div>
          </div>
        </>
      )}

      {!acceptsFiles && <h1 className="sr-only">Turn any image into a clean vector</h1>}

      {state.status === 'working' && (
        <ProgressCard previewUrl={state.previewUrl} stage={state.stage} percent={state.percent} onCancel={reset} />
      )}

      {state.status === 'done' && (
        <>
          <CompareViewer
            originalUrl={state.previewUrl}
            vectorUrl={state.result.urls.svg}
            width={state.result.width}
            height={state.result.height}
          />
          <DownloadPanel fileName={state.file.name} result={state.result} onReset={reset} />
        </>
      )}

      <p role="status" className="sr-only">
        {state.status === 'done' ? 'Vector ready to download.' : ''}
      </p>

      {dragging && (
        <div className="drop-overlay" aria-hidden>
          <span>Drop to vectorize</span>
        </div>
      )}
    </main>
  );
}
