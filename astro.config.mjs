// @ts-check
import { defineConfig } from 'astro/config';
import sitemap from '@astrojs/sitemap';

export default defineConfig({
  site: 'https://itzmore.dev',
  trailingSlash: 'always',
  build: { format: 'directory' },
  devToolbar: { enabled: false },
  // No code blocks on the site. Shiki would emit inline styles that the CSP blocks.
  markdown: { syntaxHighlight: false },
  // Hash-based CSP in a <meta> element. frame-ancestors and other header-only rules live in netlify.toml.
  security: {
    csp: {
      directives: [
        "default-src 'self'",
        "img-src 'self' data:",
        "font-src 'self'",
        "connect-src 'self'",
        "object-src 'none'",
        "base-uri 'self'",
        "form-action 'self' mailto:",
      ],
    },
  },
  integrations: [
    sitemap({ filter: (page) => !page.includes('/404') }),
  ],
});
