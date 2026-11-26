'use client';

import { UploadSimpleIcon, WarningCircleIcon } from '@phosphor-icons/react';
import { useRef } from 'react';
import { ACCEPTED_TYPES } from '@/lib/formats';

type Props = {
  error: string | null;
  onFile: (file: File) => void;
};

export function UploadCard({ error, onFile }: Props) {
  const input = useRef<HTMLInputElement>(null);

  return (
    <div className="flex min-h-80 flex-col items-center justify-center gap-4 rounded-3xl border-2 border-dashed border-line bg-card px-6 py-12 text-center">
      <span className="flex size-12 items-center justify-center rounded-2xl bg-accent-soft text-accent">
        <UploadSimpleIcon size={24} weight="bold" aria-hidden />
      </span>
      <button type="button" className="btn btn-primary" onClick={() => input.current?.click()}>
        Upload image
      </button>
      <p className="text-sm text-muted">or drop or paste a file</p>
      <input
        ref={input}
        type="file"
        accept={ACCEPTED_TYPES.join(',')}
        className="sr-only"
        tabIndex={-1}
        aria-label="Upload image"
        onChange={(event) => {
          const file = event.target.files?.[0];
          event.target.value = '';
          if (file) onFile(file);
        }}
      />
      {error && (
        <p role="alert" className="flex items-center gap-2 text-sm font-medium text-danger">
          <WarningCircleIcon size={16} weight="bold" aria-hidden />
          {error}
        </p>
      )}
    </div>
  );
}
