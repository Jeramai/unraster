const STAGES = ['palette', 'segmentation', 'smoothing', 'fitting'];

export type Progress = { stage: string; percent: number };

export function overallProgress(): (stage: string, stagePercent: number) => Progress | null {
  let stages: string[] | null = null;
  let last = -1;
  return (stage, stagePercent) => {
    // The engine restarts its percent per stage and runs the palette stage only for some images.
    stages ??= stage === 'palette' ? STAGES : STAGES.slice(1);
    const index = Math.max(0, stages.indexOf(stage));
    const percent = Math.floor(((index + stagePercent / 100) / stages.length) * 100);
    if (percent <= last) return null;
    last = percent;
    return { stage, percent };
  };
}
