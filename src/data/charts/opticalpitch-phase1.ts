import type { ChartSource } from './types';

/**
 * OpticalPitch broadcast engine, Phase 1 (closed 2026-12-15). Read once on the SoccerNet GSR test split
 * (49 clips of three games) at commit 9cbbb64, every target set before the reading, pooled over the games.
 */
const commit = '91c74b3453b272d28c44545504ab7d04352ee5cc';

/** The research repository is private, so the source names the reviewed commit without a link. */
export const opticalPitchSource: ChartSource = {
  label: 'Research repository README, status and Phase 1 measurement',
  private: true,
  commit,
  reviewedOn: '2026-12-22',
};

export const phase1Sample = {
  clips: 49,
  games: 3,
  split: 'SoccerNet GSR test',
  frozenConfig: 'f6a8455',
  readAt: '9cbbb64',
  runtimeWindows: 10,
  runtimeCold: '1 h 28 min',
  runtimeWarm: '9 s',
  peakMemory: '2.1 GB',
} as const;

export interface Phase1Line {
  line: string;
  measured: string;
  target: string;
  met: boolean | null;
}

/** Copied from the README table. `met: null` marks a line that is reported without a target. */
export const phase1Lines: readonly Phase1Line[] = [
  { line: 'Player recall (IoU 0.5)', measured: '0.920', target: 'at least 0.90', met: true },
  { line: 'Person precision (IoU 0.5)', measured: '0.940', target: 'at least 0.90', met: true },
  { line: 'Ball within one diameter', measured: '0.729', target: 'at least 0.65', met: true },
  { line: 'Ball on a wrong object', measured: '0.099', target: 'at most 0.15', met: true },
  { line: 'Cross-team identity transfers per person-minute', measured: '2.46', target: 'at most 2.5', met: true },
  { line: 'Team purity, median', measured: '0.932', target: 'at least 0.92', met: true },
  { line: 'Camera shots with team purity under 0.8', measured: '0', target: 'at most 10%', met: true },
  { line: 'Calibration error, median', measured: '0.59 m', target: 'at most 1.0 m', met: true },
  { line: 'Calibration error, 90th percentile', measured: '1.47 m', target: 'at most 2.5 m', met: true },
  { line: 'Frames with a valid calibration', measured: '99.0%', target: 'at least 85%', met: true },
  { line: 'Valid frames off by more than 5 m', measured: '1.5%', target: 'at most 2%', met: true },
  { line: 'Identity F1 (IDF1)', measured: '0.640', target: 'reported only', met: null },
];
