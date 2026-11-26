'use client';

import Image from 'next/image';
import { useRef, useState, type CSSProperties, type PointerEvent } from 'react';

const ZOOMS = [
  { value: 1, label: 'Fit' },
  { value: 2, label: '2×' },
  { value: 4, label: '4×' },
];

type Props = {
  originalUrl: string;
  vectorUrl: string;
  width: number;
  height: number;
};

export function CompareViewer({ originalUrl, vectorUrl, width, height }: Props) {
  const [position, setPosition] = useState(50);
  const [zoom, setZoom] = useState(1);
  const stage = useRef<HTMLDivElement>(null);

  const moveTo = (event: PointerEvent<HTMLDivElement>) => {
    const rect = stage.current?.getBoundingClientRect();
    if (!rect) return;
    setPosition(Math.min(100, Math.max(0, ((event.clientX - rect.left) / rect.width) * 100)));
  };

  const style = {
    '--pos': `${position}%`,
    '--ratio': width / height,
    '--zoom': zoom,
    aspectRatio: `${width} / ${height}`,
  } as CSSProperties;

  return (
    <div className="flex flex-col gap-3">
      <div className="viewport checker rounded-2xl">
        <div
          ref={stage}
          className="stage"
          style={style}
          onPointerDown={(event) => {
            if (event.pointerType !== 'mouse' || event.button !== 0) return;
            event.currentTarget.setPointerCapture(event.pointerId);
            moveTo(event);
          }}
          onPointerMove={(event) => {
            if (event.currentTarget.hasPointerCapture(event.pointerId)) moveTo(event);
          }}
        >
          <Image src={originalUrl} alt="Original image" fill unoptimized draggable={false} />
          <Image src={vectorUrl} alt="Vector result" fill unoptimized draggable={false} className="vector-layer" />
          <span className="divider" aria-hidden />
          <span className="chip left-3">Original</span>
          <span className="chip right-3">Vector</span>
          <input
            type="range"
            className="compare-range"
            min={0}
            max={100}
            step={0.5}
            value={position}
            aria-label="Compare original and vector"
            aria-valuetext={`${Math.round(position)}% original`}
            onChange={(event) => setPosition(Number(event.target.value))}
          />
        </div>
      </div>
      <div role="group" aria-label="Zoom" className="segmented self-start">
        {ZOOMS.map(({ value, label }) => (
          <button key={value} type="button" aria-pressed={zoom === value} onClick={() => setZoom(value)}>
            {label}
          </button>
        ))}
      </div>
    </div>
  );
}
