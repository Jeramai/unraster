// The deploy sets both; a GitHub project page serves the site under /<repo>.
export const BASE_PATH = process.env.NEXT_PUBLIC_BASE_PATH ?? '';
export const SITE_ORIGIN = process.env.NEXT_PUBLIC_SITE_ORIGIN ?? 'http://localhost:3000';
export const SITE_URL = `${SITE_ORIGIN}${BASE_PATH}`;

export const SITE_NAME = 'Unraster';
export const SITE_TITLE = 'Unraster: vectorize any image online, free SVG converter';
export const SITE_DESCRIPTION =
  'Convert PNG, JPEG, WebP, GIF, BMP and TIFF images to SVG, PDF, EPS, DXF and PNG in your browser.';
