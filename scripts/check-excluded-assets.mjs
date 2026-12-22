// Fails if any Hawk-Eye photograph or derivative could be part of the site (CLAUDE.md, BUILD-BRIEF.md).
// Text mentions of Hawk-Eye in copy are allowed; image files, image references and alt text are not.
import { readdirSync, readFileSync, statSync, existsSync } from 'node:fs';
import { join, extname } from 'node:path';

const roots = ['src', 'public', 'dist'].filter((d) => existsSync(d));
const banned = /hawk-?eye|var-?room|selfie|\.hei[cf]$/i;
const imageExt = new Set(['.png', '.jpg', '.jpeg', '.webp', '.avif', '.gif', '.heic', '.heif', '.tif', '.tiff', '.bmp']);
const textExt = new Set(['.astro', '.md', '.mdx', '.html', '.ts', '.css', '.svg', '.json', '.xml']);
const imageRef = /<(?:img|image|source)\b[^>]*>|url\([^)]*\)|og:image[^>]*>/gi;
const problems = [];

const walk = (dir) => {
  for (const name of readdirSync(dir)) {
    const path = join(dir, name);
    if (statSync(path).isDirectory()) { walk(path); continue; }
    const ext = extname(name).toLowerCase();
    if (banned.test(path)) problems.push(`file name: ${path}`);
    if (imageExt.has(ext) && /hawk|var|stadium|selfie/i.test(name)) problems.push(`suspicious image: ${path}`);
    if (textExt.has(ext)) {
      const text = readFileSync(path, 'utf8');
      for (const tag of text.match(imageRef) ?? []) {
        if (/hawk-?eye|var-?room|selfie/i.test(tag)) problems.push(`image reference in ${path}: ${tag.slice(0, 120)}`);
      }
    }
  }
};
roots.forEach(walk);

if (problems.length) {
  console.error('Excluded imagery found:\n' + problems.map((p) => `  ${p}`).join('\n'));
  process.exit(1);
}
console.log(`No excluded imagery in ${roots.join(', ')}.`);
