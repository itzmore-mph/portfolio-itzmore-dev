import type { CaseEntry } from './case-schema';

type CaseLink = CaseEntry['links'][number];

const kindLabel: Record<CaseLink['kind'], string> = {
  case: 'Case',
  report: 'Report',
  code: 'GitHub',
  video: 'Video',
  demo: 'Demo',
  site: 'Site',
};

/** Small destination tag after a link label, e.g. "GitHub ↗". Drops the word when the label already says it or is a domain. */
export function linkTag(link: CaseLink): string {
  const word = kindLabel[link.kind];
  const isDomain = /^[a-z0-9-]+(\.[a-z0-9-]+)+$/i.test(link.label);
  return isDomain || link.label.toLowerCase().includes(word.toLowerCase()) ? '↗' : `${word} ↗`;
}
