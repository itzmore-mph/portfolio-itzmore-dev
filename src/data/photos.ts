import type { ImageMetadata } from 'astro';
import finalist from '../assets/aws-cup/aws-cup-finalist.webp';
import welcome from '../assets/aws-cup/aws-cup-presentation.webp';
import portrait from '../assets/portrait.jpg';

/** Photos on the site. Crops only, metadata including location removed. */
export interface Photo { image: ImageMetadata; alt: string; caption?: string }
const caption = 'AWS World Sports Innovation Cup 2026, DFB Campus, Frankfurt, June 2026';

/** Homepage. */
export const finalistPhoto: Photo = {
  image: finalist,
  alt: 'Moritz Philipp Haaf holding the finalist certificate of the AWS World Sports Innovation Cup 2026, next to a Bundesliga banner',
  caption,
};
/** About page. */
export const portraitPhoto: Photo = { image: portrait, alt: 'Portrait of Moritz Philipp Haaf' };
/** Football Body Intelligence case. Shows the room, not our presentation. */
export const eventPhoto: Photo = {
  image: welcome,
  alt: 'Projector screen at the DFB Campus reading “Welcome to the AWS World Sports Innovation Cup 2026”, with a lectern and laptop in front',
  caption,
};
