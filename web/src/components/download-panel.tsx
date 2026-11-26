'use client';

import { ArrowCounterClockwiseIcon, DownloadSimpleIcon } from '@phosphor-icons/react';
import { FORMATS, type Format } from '@/lib/formats';
import type { VectorResult } from '@/hooks/use-vectorize';

const SECONDARY: Format[] = ['pdf', 'eps', 'dxf', 'png'];

type Props = {
  fileName: string;
  result: VectorResult;
  onReset: () => void;
};

export function DownloadPanel({ fileName, result, onReset }: Props) {
  const stem = fileName.replace(/\.[^.]+$/, '') || 'image';

  return (
    <div className="flex flex-col gap-3">
      <a className="btn btn-primary" href={result.urls.svg} download={`${stem}.svg`}>
        <DownloadSimpleIcon size={20} weight="bold" aria-hidden />
        Download SVG
      </a>
      <div className="grid grid-cols-4 gap-2">
        {SECONDARY.map((format) => (
          <a key={format} className="btn btn-secondary" href={result.urls[format]} download={`${stem}.${format}`}>
            {FORMATS[format]}
          </a>
        ))}
      </div>
      <hr className="my-2 border-line" />
      <button type="button" className="btn btn-ghost" onClick={onReset}>
        <ArrowCounterClockwiseIcon size={20} weight="bold" aria-hidden />
        New image
      </button>
    </div>
  );
}
