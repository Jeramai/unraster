'use client';

import Image from 'next/image';
import { BASE_PATH } from '@/lib/site';

const SAMPLES = [
  { file: 'poster.jpg', alt: 'WPA wildlife poster, 1936 to 1940' },
  { file: 'label.jpg', alt: 'Comet brand lemon crate label' },
  { file: 'sketch.jpg', alt: 'The Zouave, pen drawing by Vincent van Gogh' },
  { file: 'photo.jpg', alt: 'Pink parrot tulips' },
];

type Props = {
  onFile: (file: File) => void;
  onError: () => void;
};

export function SampleRow({ onFile, onError }: Props) {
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
    <div role="group" aria-label="Samples" className="samples">
      {SAMPLES.map(({ file, alt }) => (
        <button key={file} type="button" onClick={() => pick(file)} title={alt}>
          <Image src={`${BASE_PATH}/samples/thumbs/${file}`} alt={alt} width={44} height={44} className="size-full object-cover" />
        </button>
      ))}
    </div>
  );
}
