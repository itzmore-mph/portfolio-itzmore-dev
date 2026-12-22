/** Reviewed numbers for one chart. Calculations stay in the research repository. */
export interface ChartSource {
  label: string;
  url: string;
  /** Commit of the reviewed revision. */
  commit: string;
  reviewedOn: string;
}
