import type { Metadata } from 'next';
import { BASE_PATH, SITE_NAME, SITE_TITLE } from '@/lib/site';

export type Faq = { question: string; answer: string };

export type UseCase = {
  label: string;
  title: string;
  description: string;
  heading: [string, string];
  howTo: string;
  steps: string[];
  faqs: Faq[];
};

const FREE_AND_PRO: Faq = {
  question: 'Is it free?',
  answer:
    'Yes. Free downloads include SVG, PDF and PNG files of images up to 1.5 megapixels. Pro adds EPS and DXF files, larger images and ZIP downloads of many images.',
};

const PRIVATE: Faq = {
  question: 'Does my image leave my device?',
  answer: 'No. Unraster converts the image in your browser. We never receive your image or the vector file.',
};

const MANY: Faq = {
  question: 'Can I convert many images at once?',
  answer:
    'Yes. Drop up to 100 images or a folder. Open each result in the viewer and download it. A ZIP of all results needs Pro.',
};

export const USE_CASES = {
  'png-to-svg': {
    label: 'PNG to SVG',
    title: 'PNG to SVG converter',
    description:
      'Convert PNG images to clean SVG vectors in your browser. Free, with no upload and no account. Also exports PDF, EPS and DXF.',
    heading: ['Turn a PNG', 'into a clean SVG'],
    howTo: 'How to convert PNG to SVG',
    steps: [
      'Drop a PNG on this page, paste it, or select Upload image.',
      'Unraster traces the image in your browser. Your file stays on your device.',
      'Compare the original and the vector, then download the SVG.',
    ],
    faqs: [
      FREE_AND_PRO,
      PRIVATE,
      {
        question: 'Which PNG images give the best SVG?',
        answer:
          'Logos, icons, illustrations and other images with clear shapes and flat colors give the cleanest SVG. A photo gives many small shapes.',
      },
      MANY,
    ],
  },
  'jpg-to-svg': {
    label: 'JPG to SVG',
    title: 'JPG to SVG converter',
    description:
      'Convert JPG and JPEG images to clean SVG vectors in your browser. Free, with no upload and no account. Also exports PDF, EPS and DXF.',
    heading: ['Turn a JPG', 'into a clean SVG'],
    howTo: 'How to convert JPG to SVG',
    steps: [
      'Drop a JPG on this page, paste it, or select Upload image.',
      'Unraster traces the image in your browser. Your file stays on your device.',
      'Compare the original and the vector, then download the SVG.',
    ],
    faqs: [
      FREE_AND_PRO,
      PRIVATE,
      {
        question: 'How do I get the cleanest result from a JPG?',
        answer:
          'JPG compression adds noise around edges. Use the largest and sharpest copy of the image that you have.',
      },
      {
        question: 'Which files can I convert?',
        answer: 'PNG, JPEG, GIF, BMP and TIFF images, up to 10 MB each.',
      },
    ],
  },
  'sketch-to-vector': {
    label: 'Sketch to vector',
    title: 'Sketch to vector converter',
    description:
      'Turn a scanned or photographed sketch into a vector file in your browser. Download SVG, PDF, EPS or DXF. No upload and no account.',
    heading: ['Turn a sketch', 'into a vector'],
    howTo: 'How to turn a sketch into a vector',
    steps: [
      'Scan or photograph the sketch in even light.',
      'Drop the image on this page, paste it, or select Upload image.',
      'Compare the sketch and the vector, then download the file.',
    ],
    faqs: [
      {
        question: 'Do I get single lines or filled shapes?',
        answer:
          'Filled shapes. Unraster traces the outline of each stroke. Single-stroke output for plotters is not available yet.',
      },
      {
        question: 'How do I get the cleanest result?',
        answer:
          'Use dark lines on white paper, even light and no shadows. Crop the image to the sketch before you convert it.',
      },
      PRIVATE,
      FREE_AND_PRO,
    ],
  },
  'logo-to-vector': {
    label: 'Logo to vector',
    title: 'Logo to vector converter',
    description:
      'Turn a logo image into a scalable vector in your browser. Download SVG, PDF, EPS or DXF for web, print and cutting. No upload and no account.',
    heading: ['Turn a logo', 'into a vector'],
    howTo: 'How to turn a logo into a vector',
    steps: [
      'Drop the logo on this page, paste it, or select Upload image.',
      'Unraster traces the logo in your browser. Your file stays on your device.',
      'Compare the original and the vector, then download the format that you need.',
    ],
    faqs: [
      {
        question: 'Which format do I need?',
        answer:
          'SVG for the web, PDF and EPS for print, and DXF for CAD, laser and CNC tools. PNG gives a clean bitmap of the vector.',
      },
      {
        question: 'Can I edit the vector?',
        answer:
          'Yes. Open the SVG, PDF or EPS file in Illustrator, Inkscape, Affinity Designer or Figma, then change the shapes and colors.',
      },
      PRIVATE,
      FREE_AND_PRO,
    ],
  },
} satisfies Record<string, UseCase>;

export type UseCaseSlug = keyof typeof USE_CASES;

export function metadataForUseCase(slug: UseCaseSlug): Metadata {
  const { title, description } = USE_CASES[slug];
  const url = `${BASE_PATH}/${slug}/`;
  // A page-level openGraph replaces the inherited opengraph-image, so name it again.
  const images = [{ url: `${BASE_PATH}/opengraph-image.png`, width: 1200, height: 630, alt: SITE_TITLE }];
  return {
    title,
    description,
    alternates: { canonical: url },
    openGraph: { type: 'website', siteName: SITE_NAME, title, description, url, locale: 'en', images },
    twitter: { card: 'summary_large_image', title, description, images },
  };
}
