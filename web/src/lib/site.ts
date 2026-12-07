// The deploy sets both; a GitHub project page serves the site under /<repo>.
export const BASE_PATH = process.env.NEXT_PUBLIC_BASE_PATH ?? '';
export const SITE_ORIGIN = process.env.NEXT_PUBLIC_SITE_ORIGIN ?? 'http://localhost:3000';
export const SITE_URL = `${SITE_ORIGIN}${BASE_PATH}`;

export const SITE_NAME = 'Unraster';
export const SITE_TITLE = 'Unraster image vectorizer: free PNG to SVG converter';
export const SITE_DESCRIPTION =
  'Unraster (unraster.app) is a free image vectorizer that runs in your browser. Convert PNG, JPEG, WebP, GIF, BMP and TIFF to SVG, PDF, EPS, DXF and PNG.';
export const SOURCE_URL = 'https://github.com/Jeramai/unraster';
export const PROFILE_URLS = [SOURCE_URL, 'https://www.saashub.com/unraster'];
