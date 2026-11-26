'use client';

import { useEffect, useRef } from 'react';

type Point = [number, number];

type Geometry = {
  k: number;
  at: (x: number, y: number) => Point;
  curve: [Point, Point, Point, Point];
};

const INK = '#0a0a0a';
const ACCENT = '#ff4f1a';

function geometry(width: number, height: number): Geometry {
  const k = Math.min(width * 0.7, height * 0.66) / 20;
  const ox = width / 2 - 12 * k;
  const oy = height * 0.44 - 12 * k;
  const at = (x: number, y: number): Point => [ox + x * k, oy + y * k];
  return { k, at, curve: [at(4, 6), at(8, 20), at(16, 20), at(20, 6)] };
}

function drawMark(ctx: CanvasRenderingContext2D, g: Geometry, anatomy: boolean) {
  const [p0, p1, p2, p3] = g.curve;
  ctx.lineWidth = 2 * g.k;
  ctx.strokeStyle = INK;
  ctx.beginPath();
  ctx.moveTo(...p0);
  ctx.bezierCurveTo(...p1, ...p2, ...p3);
  ctx.stroke();
  ctx.fillStyle = ACCENT;
  ctx.fillRect(...g.at(2, 4), 4 * g.k, 4 * g.k);
  ctx.fillRect(...g.at(18, 4), 4 * g.k, 4 * g.k);
  if (!anatomy) return;
  ctx.lineWidth = 1.5;
  ctx.strokeStyle = ACCENT;
  ctx.beginPath();
  ctx.moveTo(...p0);
  ctx.lineTo(...p1);
  ctx.moveTo(...p3);
  ctx.lineTo(...p2);
  ctx.stroke();
  ctx.fillStyle = '#ffffff';
  for (const [x, y] of [p1, p2]) {
    ctx.beginPath();
    ctx.arc(x, y, 6, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
  }
}

function pointOnCurve(g: Geometry, t: number): Point {
  const [p0, p1, p2, p3] = g.curve;
  const u = 1 - t;
  const w = [u * u * u, 3 * u * u * t, 3 * u * t * t, t * t * t];
  return [
    w[0] * p0[0] + w[1] * p1[0] + w[2] * p2[0] + w[3] * p3[0],
    w[0] * p0[1] + w[1] * p1[1] + w[2] * p2[1] + w[3] * p3[1],
  ];
}

export function LoupeHero() {
  const root = useRef<HTMLDivElement>(null);
  const art = useRef<HTMLCanvasElement>(null);
  const lens = useRef<HTMLCanvasElement>(null);
  const coords = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const host = root.current;
    const artCanvas = art.current;
    const lensCanvas = lens.current;
    if (!host || !artCanvas || !lensCanvas) return;

    const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
    const pixels = document.createElement('canvas');
    let width = 0;
    let height = 0;
    let dpr = 1;
    let cell = 14;
    let g: Geometry | null = null;
    let pointer: Point = [0, 0];
    let idle = true;
    let resumeTimer = 0;
    let frame = 0;

    const layout = () => {
      width = host.clientWidth;
      height = host.clientHeight;
      if (!width || !height) return;
      dpr = Math.min(devicePixelRatio || 1, 2);
      for (const canvas of [artCanvas, lensCanvas]) {
        canvas.width = Math.round(width * dpr);
        canvas.height = Math.round(height * dpr);
      }
      g = geometry(width, height);
      const ctx = artCanvas.getContext('2d');
      if (!ctx) return;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, width, height);
      drawMark(ctx, g, true);

      cell = Math.max(10, Math.round(g.k * 0.7));
      pixels.width = Math.ceil(width / cell);
      pixels.height = Math.ceil(height / cell);
      const low = pixels.getContext('2d', { willReadFrequently: true });
      if (!low) return;
      low.setTransform(1 / cell, 0, 0, 1 / cell, 0, 0);
      drawMark(low, g, false);
      const image = low.getImageData(0, 0, pixels.width, pixels.height);
      for (let i = 3; i < image.data.length; i += 4) image.data[i] = image.data[i] > 110 ? 255 : 0;
      low.putImageData(image, 0, 0);
    };

    const render = (time: number) => {
      frame = requestAnimationFrame(render);
      const ctx = lensCanvas.getContext('2d');
      if (!g || !ctx) return;
      if (idle) pointer = pointOnCurve(g, reduced ? 0.5 : 0.5 + 0.42 * Math.sin(time / 1900));
      const [x, y] = pointer;
      const r = Math.max(70, Math.min(150, Math.min(width, height) * 0.17));

      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, width, height);
      ctx.save();
      ctx.beginPath();
      ctx.arc(x, y, r, 0, Math.PI * 2);
      ctx.clip();
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(x - r, y - r, r * 2, r * 2);
      ctx.imageSmoothingEnabled = false;
      ctx.drawImage(pixels, 0, 0, pixels.width * cell, pixels.height * cell);
      ctx.strokeStyle = 'rgb(0 0 0 / 0.08)';
      ctx.lineWidth = 1;
      ctx.beginPath();
      for (let gx = Math.floor((x - r) / cell) * cell; gx < x + r; gx += cell) {
        ctx.moveTo(gx + 0.5, y - r);
        ctx.lineTo(gx + 0.5, y + r);
      }
      for (let gy = Math.floor((y - r) / cell) * cell; gy < y + r; gy += cell) {
        ctx.moveTo(x - r, gy + 0.5);
        ctx.lineTo(x + r, gy + 0.5);
      }
      ctx.stroke();
      ctx.restore();
      ctx.lineWidth = 2;
      ctx.strokeStyle = ACCENT;
      ctx.beginPath();
      ctx.arc(x, y, r, 0, Math.PI * 2);
      ctx.stroke();

      if (coords.current) {
        const pad = (n: number) => String(Math.max(0, Math.round(n))).padStart(4, '0');
        coords.current.textContent = `X ${pad(x)} · Y ${pad(y)} · ${cell} PX`;
      }
    };

    const move = (event: PointerEvent) => {
      if (event.pointerType !== 'mouse' && event.buttons === 0) return;
      const rect = host.getBoundingClientRect();
      pointer = [event.clientX - rect.left, event.clientY - rect.top];
      idle = false;
      clearTimeout(resumeTimer);
      resumeTimer = window.setTimeout(() => {
        idle = true;
      }, 1600);
    };

    const observer = new ResizeObserver(layout);
    observer.observe(host);
    layout();
    frame = requestAnimationFrame(render);
    window.addEventListener('pointermove', move);
    window.addEventListener('pointerdown', move);

    return () => {
      observer.disconnect();
      cancelAnimationFrame(frame);
      clearTimeout(resumeTimer);
      window.removeEventListener('pointermove', move);
      window.removeEventListener('pointerdown', move);
    };
  }, []);

  return (
    <div ref={root} className="loupe" aria-hidden>
      <canvas ref={art} />
      <canvas ref={lens} />
      <span ref={coords} className="coords" />
    </div>
  );
}
