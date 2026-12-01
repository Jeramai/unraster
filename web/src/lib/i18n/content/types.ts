import type { Faq } from '@/lib/use-cases';

export const PILOT_SLUGS = ['vectorize-image', 'png-to-svg', 'jpg-to-svg', 'image-to-svg', 'logo-to-vector', 'png-to-dxf'] as const;

export type PilotSlug = (typeof PILOT_SLUGS)[number];

export type LocalUseCase = {
  path: string;
  label: string;
  title: string;
  description: string;
  heading: [string, string];
  howTo: string;
  steps: string[];
  faqs: Faq[];
  example: string;
};

export type LocaleContent = {
  title: string;
  description: string;
  pages: Record<PilotSlug, LocalUseCase>;
};

export function isPilotSlug(slug: string): slug is PilotSlug {
  return (PILOT_SLUGS as readonly string[]).includes(slug);
}
