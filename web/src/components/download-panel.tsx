'use client';

import {
  ArrowCounterClockwiseIcon,
  CaretDownIcon,
  CheckIcon,
  DownloadSimpleIcon,
  LockSimpleIcon,
} from '@phosphor-icons/react';
import { useEffect, useId, useRef, useState, type MouseEvent } from 'react';
import { UpgradeDialog } from '@/components/upgrade-dialog';
import { useLicense } from '@/hooks/use-license';
import type { VectorResult } from '@/hooks/use-vectorize';
import { FORMATS, type Format } from '@/lib/formats';
import { isProFormat, lockReason, type LockReason } from '@/lib/pro';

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
  const { pro } = useLicense();
  const [upgrade, setUpgrade] = useState<LockReason | null>(null);
  const downloadAfterUnlock = useRef(false);
  const locked = lockReason(format, result.width, result.height, pro);

  useEffect(() => {
    if (!pro || !downloadAfterUnlock.current) return;
    downloadAfterUnlock.current = false;
    setUpgrade(null);
    primary.current?.click();
  }, [pro]);

  const guard = (item: Format) => (event: MouseEvent<HTMLAnchorElement>) => {
    const reason = lockReason(item, result.width, result.height, pro);
    if (!reason) return;
    event.preventDefault();
    setUpgrade(reason);
  };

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
          onClick={guard(format)}
        >
          {locked ? (
            <LockSimpleIcon size={20} weight="bold" aria-hidden />
          ) : (
            <DownloadSimpleIcon size={20} weight="bold" aria-hidden />
          )}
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
              onClick={(event) => {
                setFormat(item);
                list.current?.hidePopover();
                guard(item)(event);
              }}
            >
              {FORMATS[item]}
              <span className="flex items-center gap-2">
                {isProFormat(item) && !pro && <span className="pro-tag">Pro</span>}
                {item === format && <CheckIcon size={16} weight="bold" aria-label="Selected" />}
              </span>
            </a>
          ))}
        </div>
      </div>
      <UpgradeDialog
        open={upgrade !== null}
        reason={upgrade}
        onClose={() => setUpgrade(null)}
        onActivated={() => {
          downloadAfterUnlock.current = true;
          setUpgrade(null);
        }}
        onCheckout={() => {
          downloadAfterUnlock.current = true;
        }}
      />
    </div>
  );
}
