const ERROR_MESSAGES: Record<string, string> = {
  too_large: 'This file is larger than 10 MB.',
  unsupported_image: 'Use a PNG, JPEG, WebP, GIF, BMP or TIFF image.',
  timeout: 'This image took too long. Try a smaller image.',
  sample: 'Could not load the sample. Try again.',
};

export function errorMessage(code: string): string {
  return ERROR_MESSAGES[code] ?? 'We could not vectorize this image. Try another image.';
}

const STAGE_LABELS: Record<string, string> = {
  palette: 'Picking colors',
  segmentation: 'Finding shapes',
  smoothing: 'Smoothing edges',
  fitting: 'Fitting curves',
};

export function stageLabel(stage: string | null): string {
  return (stage && STAGE_LABELS[stage]) || 'Starting';
}
