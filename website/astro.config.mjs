import { defineConfig } from 'astro/config';
import tailwindcss from '@tailwindcss/vite';
import sitemap from '@astrojs/sitemap';
import { fileURLToPath } from 'node:url';

const repository = process.env.GITHUB_REPOSITORY || 'hard-rox/dotnet-rest-api';
const [owner, name] = repository.split('/');
const defaultUrl = `https://${owner}.github.io${name === `${owner}.github.io` ? '' : `/${name}`}`;
const url = new URL(process.env.SITE_URL || defaultUrl);
const basePath = url.pathname.replace(/\/+$/, '') || '/';

export default defineConfig({
  site: url.origin,
  base: process.argv.includes('dev') ? '/' : basePath,
  output: 'static',
  trailingSlash: 'ignore',
  integrations: [sitemap()],
  vite: {
    plugins: [tailwindcss()],
    server: {
      fs: { allow: [fileURLToPath(new URL('.', import.meta.url)), fileURLToPath(new URL('../docs', import.meta.url))] },
    },
  },
});
