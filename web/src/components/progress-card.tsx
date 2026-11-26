'use client';

import Image from 'next/image';
import { stageLabel } from '@/lib/messages';

type Props = {
  previewUrl: string;
  stage: string | null;
  percent: number | null;
  onCancel: () => void;
};

export function ProgressCard({ previewUrl, stage, percent, onCancel }: Props) {
  const label = stageLabel(stage);

  return (
    <div className="flex flex-col gap-4 rounded-3xl border border-line bg-card p-4">
      <div className="checker relative h-96 overflow-hidden rounded-2xl">
        <Image src={previewUrl} alt="" fill unoptimized className="tracing object-contain" />
      </div>
      <div className="flex items-center gap-4 px-2 pb-1">
        <div className="flex min-w-0 flex-1 flex-col gap-2">
          <div className="flex justify-between text-sm">
            <span id="progress-label" className="font-medium">
              {label}
            </span>
            <span className="text-muted tabular-nums">{percent === null ? '' : `${percent}%`}</span>
          </div>
          <progress
            className="bar"
            aria-labelledby="progress-label"
            max={100}
            {...(percent === null ? {} : { value: percent })}
          />
        </div>
        <button type="button" className="btn btn-ghost" onClick={onCancel}>
          Cancel
        </button>
      </div>
    </div>
  );
}
