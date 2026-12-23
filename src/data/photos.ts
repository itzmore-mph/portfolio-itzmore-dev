import type { ImageMetadata } from 'astro';
import finalist from '../assets/aws-cup/aws-cup-finalist.webp';
import portrait from '../assets/portrait.jpg';
import wide from '../assets/portrait-wide.webp';

/** Photos on the site. Crops only (the homepage photo is also lightly sharpened), metadata including location removed. */
export interface Photo { image: ImageMetadata; alt: string; caption?: string }
const caption = 'AWS World Sports Innovation Cup 2026, DFB Campus, Frankfurt, June 2026';

/** Football Body Intelligence case. */
export const finalistPhoto: Photo = {
  image: finalist,
  alt: 'Moritz Philipp Haaf holding the finalist certificate of the AWS World Sports Innovation Cup 2026, next to a Bundesliga banner',
  caption,
};
/** About page. */
export const portraitPhoto: Photo = { image: portrait, alt: 'Portrait of Moritz Philipp Haaf' };
/** Homepage. The same photo in landscape, built from assets-source/portrait.png by scripts/portrait-wide.mjs. */
export const portraitWide: Photo = { image: wide, alt: 'Moritz Philipp Haaf, smiling, in a bright building with white railings' };
