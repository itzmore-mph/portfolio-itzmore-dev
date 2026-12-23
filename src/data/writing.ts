/**
 * Writing. Each entry names its authorship and how the link was checked.
 * World Cup of Data: listed without per-article links or co-author names (decided by Moritz, 2026-12-22),
 * because the analyses sit behind a free registration and their bylines cannot be checked publicly.
 */
export interface WritingItem {
  title: string;
  kind: string;
  where: string;
  href: string;
  authorship: string;
  /** Publication date where the source states one, ISO format with a readable label. */
  date?: { iso: string; label: string };
  topic: string;
  summary: string;
  note?: string;
  related?: { href: string; label: string };
}

export const writing: readonly WritingItem[] = [
  {
    title: 'Beyond Player Detection: Can We Trust Football Data Extracted from Video?',
    kind: 'Article',
    where: 'Medium',
    href: 'https://medium.com/@itzmore.dev/beyond-player-detection-can-we-trust-football-data-extracted-from-video-9741ab6d1caf',
    authorship: 'Sole author',
    date: { iso: '2026-12-15', label: '15 December 2026' },
    topic: 'Computer vision',
    summary: 'Player detection is only the first step. The article asks what else has to hold before data from broadcast video can support analysis.',
  },
  {
    title: 'Pitch Control from Broadcast Video',
    kind: 'MSc thesis',
    where: 'GitHub',
    href: 'https://github.com/itzmore-mph/soccernet-setpiece-vision/blob/main/report.md',
    authorship: 'Sole author',
    date: { iso: '2026-09-24', label: 'September 2026' },
    topic: 'Pitch control',
    summary: 'A computer vision pipeline for set pieces, evaluated against SoccerNet reference positions. Graded 100 of 100 points.',
    related: { href: '/projects/pitch-control/', label: 'View case study' },
  },
  {
    title: 'World Cup of Data: match analyses from the 2026 FIFA World Cup',
    kind: 'Co-authored analyses',
    where: 'Sports Data Campus',
    href: 'https://worldcup2026.sportsdatacampus.com/',
    authorship: 'Co-author',
    topic: 'Match analysis',
    summary: 'Mexico vs South Africa, Canada vs Qatar and Group G, written for the Sports Data Campus series.',
    note: 'The analyses require a free registration on the project site.',
  },
];
