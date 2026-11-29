'use client';

import Image from 'next/image';
import { useUi } from '@/components/ui-provider';
import type { UiKey } from '@/lib/i18n/ui/en';
import { BASE_PATH } from '@/lib/site';

const SAMPLES: { file: string; alt: UiKey }[] = [
  { file: 'poster.jpg', alt: 'samplePoster' },
  { file: 'label.jpg', alt: 'sampleLabel' },
  { file: 'sketch.jpg', alt: 'sampleSketch' },
  { file: 'photo.jpg', alt: 'samplePhoto' },
];

type Props = {
  onFile: (file: File) => void;
  onError: () => void;
};

export function SampleRow({ onFile, onError }: Props) {
  const ui = useUi();
  const pick = async (name: string) => {
    try {
      const res = await fetch(`${BASE_PATH}/samples/${name}`);
      if (!res.ok) throw new Error(`Sample request failed: ${res.status}`);
      const blob = await res.blob();
      onFile(new File([blob], name, { type: blob.type }));
    } catch {
      onError();
    }
  };

  return (
    <div role="group" aria-label={ui.samples} className="samples">
      {SAMPLES.map(({ file, alt }) => (
        <button key={file} type="button" onClick={() => pick(file)} title={ui[alt]}>
          <Image src={`${BASE_PATH}/samples/thumbs/${file}`} alt={ui[alt]} width={44} height={44} className="size-full object-cover" />
        </button>
      ))}
    </div>
  );
}
