'use client';

import {
  ArrowCounterClockwiseIcon,
  ArrowLeftIcon,
  CaretDownIcon,
  CaretLeftIcon,
  CaretRightIcon,
  CheckIcon,
  DownloadSimpleIcon,
  LockSimpleIcon,
  WarningCircleIcon,
} from '@phosphor-icons/react';
import Image from 'next/image';
import { useEffect, useId, useRef, useState } from 'react';
import { CompareViewer } from '@/components/compare-viewer';
import { DownloadPanel } from '@/components/download-panel';
import { useUi } from '@/components/ui-provider';
import { UpgradeDialog } from '@/components/upgrade-dialog';
import { useAnchoredPopover } from '@/hooks/use-anchored-popover';
import { MAX_BULK_FILES, type BulkItem } from '@/hooks/use-bulk-vectorize';
import { useLicense } from '@/hooks/use-license';
import { FORMATS, type Format } from '@/lib/formats';
import { fill } from '@/lib/i18n/fill';

const ORDER: Format[] = ['svg', 'pdf', 'eps', 'dxf', 'png'];
const ZIP_NAME = 'unraster.zip';

type Props = {
  items: BulkItem[];
  skipped: number;
  archive: (format: Format) => Promise<Blob>;
  onRetry: (id: number) => void;
  urlsFor: (id: number) => Promise<Record<Format, string>>;
  onReset: () => void;
};

const thumbId = (id: number) => `bulk-thumb-${id}`;

function Thumb({ item, onOpen }: { item: BulkItem; onOpen: () => void }) {
  const ui = useUi();
  const image = (
    <Image
      src={item.result?.svgUrl ?? item.previewUrl}
      alt=""
      fill
      unoptimized
      className={item.result ? 'object-contain' : 'tracing object-contain'}
    />
  );
  if (item.result) {
    return (
      <button type="button" id={thumbId(item.id)} className="bulk-thumb" aria-label={fill(ui.openImage, { name: item.file.name })} onClick={onOpen}>
        {image}
      </button>
    );
  }
  return (
    <div className="bulk-thumb">
      {image}
      {item.status === 'working' && (
        <progress
          className="bar"
          aria-label={fill(ui.converting, { name: item.file.name })}
          max={100}
          {...(item.percent === null ? {} : { value: item.percent })}
        />
      )}
      {item.status === 'error' && <WarningCircleIcon size={28} weight="bold" aria-hidden />}
    </div>
  );
}

function save(blob: Blob) {
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = ZIP_NAME;
  link.click();
  setTimeout(() => URL.revokeObjectURL(url), 60_000);
}

export function BulkView({ items, skipped, archive, onRetry, urlsFor, onReset }: Props) {
  const ui = useUi();
  const [openId, setOpenId] = useState<number | null>(null);
  const back = useRef<HTMLButtonElement>(null);
  const converted = items.filter((item) => item.result);
  const index = converted.findIndex((item) => item.id === openId);
  const opened = converted[index];

  const openViewer = (id: number) => {
    setOpenId(id);
    requestAnimationFrame(() => back.current?.focus());
  };
  const closeViewer = (id: number) => {
    setOpenId(null);
    requestAnimationFrame(() => document.getElementById(thumbId(id))?.focus());
  };
  const neighbor = (delta: number) => converted[(index + delta + converted.length) % converted.length];
  const step = (delta: number) => setOpenId(neighbor(delta).id);

  const [urlsById, setUrlsById] = useState<ReadonlyMap<number, Record<Format, string>>>(new Map());
  const openedUrls = opened && urlsById.get(opened.id);
  const prevId = opened ? neighbor(-1).id : null;
  const nextId = opened ? neighbor(1).id : null;
  useEffect(() => {
    let live = true;
    for (const id of [opened?.id ?? null, nextId, prevId]) {
      if (id === null) continue;
      urlsFor(id).then(
        (urls) => live && setUrlsById((map) => (map.has(id) ? map : new Map(map).set(id, urls))),
        () => {},
      );
    }
    return () => {
      live = false;
    };
  }, [opened?.id, prevId, nextId, urlsFor]);

  const keys = useRef<(event: KeyboardEvent) => void>(() => {});
  useEffect(() => {
    keys.current = (event) => {
      if (!opened || event.defaultPrevented || event.metaKey || event.ctrlKey || event.altKey) return;
      if (document.querySelector(':popover-open, dialog[open]')) return;
      if (event.key === 'Escape') closeViewer(opened.id);
      else if (event.target instanceof HTMLInputElement || converted.length < 2) return;
      else if (event.key === 'ArrowLeft') step(-1);
      else if (event.key === 'ArrowRight') step(1);
      else return;
      event.preventDefault();
    };
  });
  useEffect(() => {
    const onKey = (event: KeyboardEvent) => keys.current(event);
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);
  const [format, setFormat] = useState<Format>('svg');
  const [zipping, setZipping] = useState(false);
  const [upgrade, setUpgrade] = useState(false);
  const [failed, setFailed] = useState(false);
  const primary = useRef<HTMLButtonElement>(null);
  const trigger = useRef<HTMLButtonElement>(null);
  const list = useRef<HTMLDivElement>(null);
  const listId = useId();
  const open = useAnchoredPopover(trigger, list);
  const downloadAfterUnlock = useRef(false);
  const { pro } = useLicense();

  const finished = items.filter((item) => item.status === 'done' || item.status === 'error').length;
  const running = finished < items.length;
  const blocked = running || zipping || converted.length === 0;

  const download = async (chosen: Format) => {
    if (!pro) return setUpgrade(true);
    setZipping(true);
    setFailed(false);
    try {
      save(await archive(chosen));
    } catch {
      setFailed(true);
    } finally {
      setZipping(false);
    }
  };

  useEffect(() => {
    if (!pro || !downloadAfterUnlock.current) return;
    downloadAfterUnlock.current = false;
    setUpgrade(false);
    primary.current?.click();
  }, [pro]);

  return (
    <>
      {opened?.result && (
        <CompareViewer
          key={opened.id}
          originalUrl={opened.previewUrl}
          vectorUrl={opened.result.svgUrl}
          width={opened.result.width}
          height={opened.result.height}
        >
          {converted.length > 1 && (
            <div role="group" aria-label={opened.file.name} className="image-nav">
              <button type="button" aria-label={ui.previousImage} aria-keyshortcuts="ArrowLeft" onClick={() => step(-1)}>
                <CaretLeftIcon size={18} weight="bold" aria-hidden />
              </button>
              <span className="font-mono text-sm font-medium tabular-nums">
                {index + 1}/{converted.length}
              </span>
              <button type="button" aria-label={ui.nextImage} aria-keyshortcuts="ArrowRight" onClick={() => step(1)}>
                <CaretRightIcon size={18} weight="bold" aria-hidden />
              </button>
            </div>
          )}
        </CompareViewer>
      )}

      <ul className="bulk-grid" aria-label={ui.images} hidden={Boolean(opened)}>
        {items.map((item) => (
          <li key={item.id} className="bulk-tile" data-status={item.status}>
            <Thumb item={item} onOpen={() => openViewer(item.id)} />
            <p className="truncate text-sm font-medium" title={item.file.name}>
              {item.file.name}
            </p>
            {item.error && <p className="text-sm text-danger">{item.error}</p>}
            {item.retryable && (
              <button type="button" className="btn btn-outline btn-small self-start" onClick={() => onRetry(item.id)}>
                {ui.tryAgain}
              </button>
            )}
          </li>
        ))}
      </ul>

      <div className="flex flex-col gap-4">
        {running && <progress className="bar" aria-label={ui.imagesConverted} max={items.length} value={finished} />}
        {skipped > 0 && (
          <p className="text-end text-sm font-medium text-muted">
            {fill(ui.firstImagesOnly, { max: MAX_BULK_FILES, total: MAX_BULK_FILES + skipped })}
          </p>
        )}
        {failed && (
          <p role="alert" className="flex items-center justify-end gap-2 text-sm font-medium text-danger">
            <WarningCircleIcon size={16} weight="bold" aria-hidden />
            {ui.zipFailed}
          </p>
        )}
        <div className="flex flex-wrap items-center justify-between gap-4">
          {opened ? (
            <button
              ref={back}
              type="button"
              className="btn btn-ghost"
              aria-keyshortcuts="Escape"
              onClick={() => closeViewer(opened.id)}
            >
              <ArrowLeftIcon size={20} weight="bold" aria-hidden />
              <span className="max-sm:sr-only">{ui.allImages}</span>
            </button>
          ) : (
            <button type="button" className="btn btn-ghost" onClick={onReset}>
              <ArrowCounterClockwiseIcon size={20} weight="bold" aria-hidden />
              <span className="max-sm:sr-only">{ui.newImages}</span>
            </button>
          )}
          <div className="ms-auto flex items-center gap-4">
            {!opened && (
              <p aria-hidden className="font-mono text-sm font-medium text-muted tabular-nums max-sm:hidden">
                {converted.length}/{items.length}
              </p>
            )}
            <p role="status" className="sr-only">
              {running ? '' : fill(ui.convertedCount, { done: converted.length, total: items.length })}
            </p>
            {opened?.result && openedUrls && (
              <DownloadPanel
                fileName={opened.file.name}
                result={{ width: opened.result.width, height: opened.result.height, urls: openedUrls }}
              />
            )}
            <div className="split" hidden={Boolean(opened)}>
              <button
                ref={primary}
                type="button"
                className="btn btn-primary"
                disabled={blocked}
                onClick={() => download(format)}
              >
                {pro ? (
                  <DownloadSimpleIcon size={20} weight="bold" aria-hidden />
                ) : (
                  <LockSimpleIcon size={20} weight="bold" aria-hidden />
                )}
                {zipping ? ui.packing : fill(ui.downloadZip, { format: FORMATS[format] })}
              </button>
              <button
                ref={trigger}
                type="button"
                className="btn btn-primary split-toggle"
                aria-label={ui.chooseFormat}
                aria-expanded={open}
                disabled={blocked}
                popoverTarget={listId}
              >
                <CaretDownIcon size={16} weight="bold" aria-hidden />
              </button>
              <div ref={list} id={listId} popover="auto" className="format-list">
                {ORDER.map((item) => (
                  <button
                    key={item}
                    type="button"
                    onClick={() => {
                      setFormat(item);
                      list.current?.hidePopover();
                    }}
                  >
                    {FORMATS[item]}
                    {item === format && <CheckIcon size={16} weight="bold" aria-label={ui.selected} />}
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>

      <UpgradeDialog
        open={upgrade}
        reason="bulk"
        onClose={() => setUpgrade(false)}
        onActivated={() => {
          downloadAfterUnlock.current = true;
          setUpgrade(false);
        }}
        onCheckout={() => {
          downloadAfterUnlock.current = true;
        }}
      />
    </>
  );
}
