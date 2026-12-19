'use client';

import {
  CaretDownIcon,
  CheckIcon,
  DownloadSimpleIcon,
  LockSimpleIcon,
} from '@phosphor-icons/react';
import { useEffect, useId, useRef, useState, type MouseEvent } from 'react';
import { useUi } from '@/components/ui-provider';
import { UpgradeDialog } from '@/components/upgrade-dialog';
import { useAnchoredPopover } from '@/hooks/use-anchored-popover';
import { useLicense } from '@/hooks/use-license';
import type { VectorResult } from '@/hooks/use-vectorize';
import { FORMATS, type Format } from '@/lib/formats';
import { fill } from '@/lib/i18n/fill';
import { isProFormat, lockReason, type LockReason } from '@/lib/pro';

const ORDER: Format[] = ['svg', 'pdf', 'eps', 'dxf', 'png'];

type Props = {
  fileName: string;
  result: VectorResult;
  initialFormat?: Format;
  sample?: boolean;
};

export function DownloadPanel({ fileName, result, initialFormat = 'svg', sample = false }: Props) {
  const ui = useUi();
  const stem = fileName.replace(/\.[^.]+$/, '') || 'image';
  const [format, setFormat] = useState<Format>(initialFormat);
  const primary = useRef<HTMLAnchorElement>(null);
  const trigger = useRef<HTMLButtonElement>(null);
  const list = useRef<HTMLDivElement>(null);
  const listId = useId();
  const open = useAnchoredPopover(trigger, list);
  const { pro } = useLicense();
  const unlocked = pro || sample;
  const [upgrade, setUpgrade] = useState<LockReason | null>(null);
  const downloadAfterUnlock = useRef(false);
  const locked = lockReason(format, result.width, result.height, unlocked);

  useEffect(() => {
    if (!pro || !downloadAfterUnlock.current) return;
    downloadAfterUnlock.current = false;
    setUpgrade(null);
    primary.current?.click();
  }, [pro]);

  const guard = (item: Format) => (event: MouseEvent<HTMLAnchorElement>) => {
    const reason = lockReason(item, result.width, result.height, unlocked);
    if (!reason) return;
    event.preventDefault();
    setUpgrade(reason);
  };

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
    <>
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
          {fill(ui.download, { format: FORMATS[format] })}
        </a>
        <button
          ref={trigger}
          type="button"
          className="btn btn-primary split-toggle"
          aria-label={ui.chooseFormat}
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
                {isProFormat(item) && !unlocked && <span className="pro-tag">Pro</span>}
                {item === format && <CheckIcon size={16} weight="bold" aria-label={ui.selected} />}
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
    </>
  );
}
