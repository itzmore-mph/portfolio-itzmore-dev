import type { ChartSource } from './types';

/**
 * MSc thesis, pitch control from broadcast video. Values from the graded thesis (tag v1.0-thesis),
 * Table 10: clip-level paired validation against SoccerNet GSR reference positions.
 */
const commit = '8612380738623ed0ea1b50973d279b4d04af4349';
const repo = 'https://github.com/itzmore-mph/soccernet-setpiece-vision/blob';

export const thesisSource: ChartSource = {
  label: 'Graded thesis (tag v1.0-thesis), section 6.5 and Table 10',
  url: `${repo}/${commit}/report.md`,
  commit,
  reviewedOn: '2026-12-22',
};

/** Same tag: the published error map, as figure and as outputs/spatial_pc_error.parquet. */
export const thesisErrorMap: ChartSource = {
  label: 'Graded thesis (tag v1.0-thesis), per-cell error map',
  url: `${repo}/${commit}/outputs/figures/17_spatial_pc_error.png`,
  commit,
  reviewedOn: '2026-12-22',
};

export const thesisReadme: ChartSource = {
  label: 'Repository README, data and licensing',
  url: `${repo}/${commit}/README.md`,
  commit,
  reviewedOn: '2026-12-22',
};

export const pitchControlSample = {
  clipsProcessed: 33,
  clipsCalibrated: 33,
  clipsEvaluated: 21,
  framesEvaluated: 651,
  framesPaired: 639,
  /** Effective independent observations after within-clip correlation (ICC 0.89 to 0.93). */
  effectiveN: '22 to 24',
  iccRange: '0.89 to 0.93',
  grid: '60 × 40 cells on 105 × 68 m',
  framesPerClip: 31,
  unit: 'share of control, 0 to 1',
  rounding: 'Three decimals, as in Table 10',
} as const;

export interface ClipMetric {
  key: string;
  label: string;
  pipeline: number;
  reference: number;
  bias: number;
  ci: readonly [number, number];
  wilcoxonP: number;
}

/** Attacking team's pitch control, clip-level paired validation, n = 21 matched clips. Bias = pipeline minus reference. */
export const clipValidation: readonly ClipMetric[] = [
  { key: 'pc_at_ball', label: 'At the ball', pipeline: 0.954, reference: 0.983, bias: -0.029, ci: [-0.083, 0.016], wilcoxonP: 0.919 },
  { key: 'pc_mean', label: 'Whole pitch, mean', pipeline: 0.651, reference: 0.711, bias: -0.06, ci: [-0.197, 0.067], wilcoxonP: 0.785 },
  { key: 'pc_area_gt_0p5', label: 'Share of pitch above 0.5', pipeline: 0.66, reference: 0.727, bias: -0.067, ci: [-0.225, 0.076], wilcoxonP: 0.946 },
  { key: 'pc_in_third', label: 'Final third', pipeline: 0.55, reference: 0.504, bias: 0.046, ci: [-0.037, 0.128], wilcoxonP: 0.495 },
  { key: 'pc_in_box', label: 'Penalty box', pipeline: 0.486, reference: 0.282, bias: 0.204, ci: [0.097, 0.317], wilcoxonP: 0.004 },
];

export const pitchControlFacts = {
  /** Detected players per frame, pipeline against reference. */
  playersPipeline: 16.66,
  playersReference: 18.72,
  defendersPipeline: 8.06,
  defendersReference: 10.54,
  /** Frames where the pipeline gives attackers control of the box, against the reference. */
  boxAttackerFramesPipeline: 303,
  boxAttackerFramesReference: 27,
  boxAgreementPct: 48,
  /** Mean absolute frame-to-frame change of whole-pitch control. */
  jitterPipeline: 0.018,
  jitterReference: 0.003,
} as const;
