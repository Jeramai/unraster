import type { Ui, UiKey } from '@/lib/i18n/ui/en';

const ERROR_MESSAGES: Record<string, UiKey> = {
  too_large: 'errorTooLarge',
  unsupported_image: 'errorUnsupported',
  timeout: 'errorTimeout',
  sample: 'errorSample',
};

export function errorMessage(code: string, ui: Ui): string {
  return ui[ERROR_MESSAGES[code] ?? 'errorGeneric'];
}

const STAGE_LABELS: Record<string, UiKey> = {
  palette: 'stagePalette',
  segmentation: 'stageSegmentation',
  smoothing: 'stageSmoothing',
  fitting: 'stageFitting',
};

export function stageLabel(stage: string | null, ui: Ui): string {
  return ui[(stage && STAGE_LABELS[stage]) || 'stageStarting'];
}
