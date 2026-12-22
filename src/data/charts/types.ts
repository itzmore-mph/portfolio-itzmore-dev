/** Reviewed numbers for one chart. Calculations stay in the research repository. */
export interface ChartSource {
  label: string;
  /** Left out for a private repository, which readers cannot open. */
  url?: string;
  private?: boolean;
  /** Commit of the reviewed revision. */
  commit: string;
  reviewedOn: string;
}
