/**
 * Builds src/assets/portrait-wide.webp for the homepage from the original in ../assets-source (outside the repository).
 * The original is only 1073 px high, less than a high-density screen needs. So it is enlarged once with a good filter
 * and lightly sharpened here, instead of being enlarged by the browser. No other retouching.
 * Usage: node scripts/portrait-wide.mjs
 */
import sharp from 'sharp';

await sharp('../assets-source/portrait.png')
  .removeAlpha()
  .extract({ left: 330, top: 0, width: 1583, height: 1073 })
  .resize(1920, null, { kernel: 'lanczos3' })
  .sharpen({ sigma: 1.6, m1: 0.45, m2: 2.2 })
  .webp({ quality: 94, smartSubsample: true })
  .toFile('src/assets/portrait-wide.webp');
