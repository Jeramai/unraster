'use client';

import { ArrowCounterClockwiseIcon } from '@phosphor-icons/react';
import Image from 'next/image';
import { BulkView } from '@/components/bulk-view';
import { CompareViewer } from '@/components/compare-viewer';
import { DownloadPanel } from '@/components/download-panel';
import { LoupeHero } from '@/components/loupe-hero';
import { ProgressCard } from '@/components/progress-card';
import { SampleRow } from '@/components/sample-row';
import { useUi } from '@/components/ui-provider';
import { UploadCard } from '@/components/upload-card';
import { useBulkVectorize } from '@/hooks/use-bulk-vectorize';
import { useVectorize } from '@/hooks/use-vectorize';
import { useWindowFiles } from '@/hooks/use-window-files';
import type { Format } from '@/lib/formats';

type Props = { title?: [string, string]; format?: Format; example?: { src: string; alt: string } };

export function Vectorizer({ title: customTitle, format, example }: Props) {
  const ui = useUi();
  const title = customTitle ?? [ui.homeTitle1, ui.homeTitle2];
  const { state, start, reset, fail } = useVectorize();
  const bulk = useBulkVectorize();
  const inBulk = bulk.items.length > 0;
  const acceptsFiles = !inBulk && (state.status === 'idle' || state.status === 'error');
  const onFiles = (files: File[]) => {
    if (files.length === 1) return start(files[0]);
    reset();
    bulk.start(files);
  };
  const dragging = useWindowFiles(onFiles, acceptsFiles);
  const heading = (
    <h1 className="display-title">
      {title[0]}
      <br />
      {title[1]}
    </h1>
  );
  const actions = (
    <div className="flex flex-wrap items-end gap-4">
      <SampleRow onFile={(file) => start(file, true)} onError={() => fail('sample')} />
      <UploadCard error={state.status === 'error' ? state.message : null} onFiles={onFiles} />
    </div>
  );

  return (
    <main id="main" aria-label={ui.vectorizeLabel} className={`gutter ${example && acceptsFiles ? 'intro' : 'screen'}`}>
      {acceptsFiles && example && (
        <>
          <div className="flex flex-col items-start gap-6">
            {heading}
            {actions}
          </div>
          <picture className="example">
            <source srcSet={`${example.src}-720.webp 720w, ${example.src}.webp 1120w`} sizes="(max-width: 767px) calc(100vw - 32px), 560px" />
            <Image src={`${example.src}.webp`} alt={example.alt} width={1120} height={840} loading="eager" fetchPriority="high" />
          </picture>
        </>
      )}

      {acceptsFiles && !example && (
        <>
          <LoupeHero />
          <div className="touch-none" />
          <div className="flex flex-wrap items-end justify-between gap-6">
            {heading}
            {actions}
          </div>
        </>
      )}

      {!acceptsFiles && <h1 className="sr-only">{title.join(' ')}</h1>}

      {state.status === 'working' && (
        <ProgressCard previewUrl={state.previewUrl} stage={state.stage} percent={state.percent} onCancel={reset} />
      )}

      {inBulk && <BulkView
          items={bulk.items}
          skipped={bulk.skipped}
          archive={bulk.archive}
          onRetry={bulk.retry}
          urlsFor={bulk.urlsFor}
          onReset={bulk.reset}
        />}

      {state.status === 'done' && (
        <>
          <CompareViewer
            originalUrl={state.previewUrl}
            vectorUrl={state.result.urls.svg}
            width={state.result.width}
            height={state.result.height}
          />
          <div className="flex flex-wrap items-center justify-between gap-4">
            <button type="button" className="btn btn-ghost" onClick={reset}>
              <ArrowCounterClockwiseIcon size={20} weight="bold" aria-hidden />
              <span className="max-sm:sr-only">{ui.newImage}</span>
            </button>
            <DownloadPanel fileName={state.file.name} result={state.result} initialFormat={format} sample={state.sample} />
          </div>
        </>
      )}

      <p role="status" className="sr-only">
        {state.status === 'done' ? ui.vectorReady : ''}
      </p>

      {dragging && (
        <div className="drop-overlay" aria-hidden>
          <span>{ui.dropToVectorize}</span>
        </div>
      )}
    </main>
  );
}
