'use client';

import { ArrowCounterClockwiseIcon, CaretDownIcon, CheckIcon, DownloadSimpleIcon } from '@phosphor-icons/react';
import { useEffect, useId, useRef, useState } from 'react';
import { FORMATS, type Format } from '@/lib/formats';
import type { VectorResult } from '@/hooks/use-vectorize';

const ORDER: Format[] = ['svg', 'pdf', 'eps', 'dxf', 'png'];

type Props = {
  fileName: string;
  result: VectorResult;
  onReset: () => void;
};

export function DownloadPanel({ fileName, result, onReset }: Props) {
  const stem = fileName.replace(/\.[^.]+$/, '') || 'image';
  const [format, setFormat] = useState<Format>('svg');
  const [open, setOpen] = useState(false);
  const primary = useRef<HTMLAnchorElement>(null);
  const trigger = useRef<HTMLButtonElement>(null);
  const list = useRef<HTMLDivElement>(null);
  const listId = useId();

  useEffect(() => {
    const popover = list.current;
    const button = trigger.current;
    if (!popover || !button) return;
    const anchored = CSS.supports('position-area', 'block-start');
    const onToggle = (event: Event) => {
      const isOpen = (event as ToggleEvent).newState === 'open';
      setOpen(isOpen);
      if (!isOpen || anchored) return;
      const rect = button.getBoundingClientRect();
      popover.style.right = `${window.innerWidth - rect.right}px`;
      popover.style.bottom = `${window.innerHeight - rect.top + 8}px`;
    };
    popover.addEventListener('toggle', onToggle);
    return () => popover.removeEventListener('toggle', onToggle);
  }, []);

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (!(event.metaKey || event.ctrlKey) || event.key.toLowerCase() !== 's') return;
      event.preventDefault();
      primary.current?.click();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  return (
    <div className="flex items-center justify-between gap-4">
      <button type="button" className="btn btn-ghost" onClick={onReset}>
        <ArrowCounterClockwiseIcon size={20} weight="bold" aria-hidden />
        New image
      </button>
      <div className="split">
        <a
          ref={primary}
          className="btn btn-primary"
          aria-keyshortcuts="Meta+S Control+S"
          href={result.urls[format]}
          download={`${stem}.${format}`}
        >
          <DownloadSimpleIcon size={20} weight="bold" aria-hidden />
          Download {FORMATS[format]}
        </a>
        <button
          ref={trigger}
          type="button"
          className="btn btn-primary split-toggle"
          aria-label="Choose format"
          aria-expanded={open}
          popoverTarget={listId}
        >
          <CaretDownIcon size={16} weight="bold" aria-hidden />
        </button>
        <div ref={list} id={listId} popover="auto" className="format-list">
          {ORDER.map((item) => (
            <a
              key={item}
              href={result.urls[item]}
              download={`${stem}.${item}`}
              onClick={() => {
                setFormat(item);
                list.current?.hidePopover();
              }}
            >
              {FORMATS[item]}
              {item === format && <CheckIcon size={16} weight="bold" aria-label="Selected" />}
            </a>
          ))}
        </div>
      </div>
    </div>
  );
}
