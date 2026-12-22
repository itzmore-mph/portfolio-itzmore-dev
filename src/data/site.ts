/**
 * Single source for identity, contact and CV access.
 * Open items (availability wording, approved CV) are tracked in ../OPEN-ITEMS.md, outside the build.
 */

export type CvConfig =
  | { mode: 'file'; href: '/cv.pdf'; label: string; note: string }
  | { mode: 'request'; href: string; label: string; note: string };

const email = 'itzmore.dev@gmail.com';

/**
 * Approved CV supplied by Moritz on 2026-12-22 at public/cv.pdf.
 * The build test `cv.spec.ts` fails if mode is 'file' and the file is missing.
 * Fallback if the file is withdrawn: mode 'request' with a mailto link labelled "Request CV".
 */
export const cv: CvConfig = {
  mode: 'file',
  href: '/cv.pdf',
  label: 'Download CV',
  note: 'One-page CV as PDF.',
};

export const site = {
  name: 'Moritz Philipp Haaf',
  role: 'Football Data Scientist',
  location: 'Vienna, Austria',
  url: 'https://itzmore.dev',
  email,
  linkedin: 'https://www.linkedin.com/in/moritz-philipp-haaf/',
  github: 'https://github.com/itzmore-mph',
  lede: 'I analyse how players move, press and control space using tracking data, event data and computer vision.',
  availability: 'Based in Vienna and open to remote roles with regular on-site time',
  description:
    'Moritz Philipp Haaf is a Football Data Scientist in Vienna. Projects on pressing, pitch control and player movement from tracking data, event data and computer vision.',
  cv,
} as const;

/** Shown once on the first screen. The About section carries the longer version. */
export const credentials = [
  'AWS World Sports Innovation Cup 2026 finalist',
  'Former VAR systems operator at Hawk-Eye',
] as const;

/**
 * Legal notice data, taken from the Impressum of the current itzmore.dev and confirmed as current by Moritz on 2026-12-22.
 * The phone number on the CV is deliberately not published here.
 */
export const legal = {
  name: site.name,
  street: 'Rupertgasse 3/9',
  postcode: '1140',
  cityDe: 'Wien',
  cityEn: 'Vienna',
  countryDe: 'Österreich',
  countryEn: 'Austria',
  email,
  activityDe: 'Dienstleistungen in der automatischen Datenverarbeitung und Informationstechnik',
  activityEn: 'Services in automated data processing and information technology',
  gisa: '38884122',
  authorityDe: 'Magistratisches Bezirksamt für den 13. und 14. Bezirk, Stadt Wien',
  authorityEn: 'Municipal District Office for the 13th and 14th districts, City of Vienna',
  regulation: 'Gewerbeordnung (GewO)',
  regulationUrl: 'https://www.ris.bka.gv.at',
  updated: '22 December 2026',
} as const;
