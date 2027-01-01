import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const output = resolve(root, 'dist');
const baseHtml = await readFile(resolve(output, 'index.html'), 'utf8');
const pages = [
  {
    path: 'forecast',
    title: '7-Day Weather Forecast — SkyCast',
    description: 'Explore the next seven days of weather, including daily temperatures, rain chances, wind, and forecast trends.',
    url: 'https://weatherapp-skycast.shyamkishorsah43.workers.dev/forecast',
  },
  {
    path: 'about',
    title: 'About SkyCast — Weather, made clear',
    description: 'Learn about SkyCast and its live Open-Meteo forecast experience.',
    url: 'https://weatherapp-skycast.shyamkishorsah43.workers.dev/about',
  },
];

const escapeHtml = (value) => value.replaceAll('&', '&amp;').replaceAll('"', '&quot;').replaceAll('<', '&lt;').replaceAll('>', '&gt;');
const replaceRequired = (html, pattern, replacement, label) => {
  if (!pattern.test(html)) throw new Error(`Could not create route metadata: missing ${label} in dist/index.html`);
  return html.replace(pattern, replacement);
};

for (const page of pages) {
  const title = escapeHtml(page.title);
  const description = escapeHtml(page.description);
  let html = baseHtml;
  html = replaceRequired(html, /<title>[\s\S]*?<\/title>/i, `<title>${title}</title>`, 'title');
  html = replaceRequired(html, /<meta data-rh="true" name="description"[^>]*>/i, `<meta data-rh="true" name="description" content="${description}" />`, 'description');
  html = replaceRequired(html, /<meta data-rh="true" property="og:title"[^>]*>/i, `<meta data-rh="true" property="og:title" content="${title}" />`, 'Open Graph title');
  html = replaceRequired(html, /<meta data-rh="true" property="og:description"[^>]*>/i, `<meta data-rh="true" property="og:description" content="${description}" />`, 'Open Graph description');
  html = replaceRequired(html, /<meta data-rh="true" property="og:url"[^>]*>/i, `<meta data-rh="true" property="og:url" content="${page.url}" />`, 'Open Graph URL');
  html = replaceRequired(html, /<meta data-rh="true" name="twitter:title"[^>]*>/i, `<meta data-rh="true" name="twitter:title" content="${title}" />`, 'Twitter title');
  html = replaceRequired(html, /<meta data-rh="true" name="twitter:description"[^>]*>/i, `<meta data-rh="true" name="twitter:description" content="${description}" />`, 'Twitter description');
  html = replaceRequired(html, /<link data-rh="true" rel="canonical"[^>]*>/i, `<link data-rh="true" rel="canonical" href="${page.url}" />`, 'canonical URL');
  const destination = resolve(output, page.path, 'index.html');
  await mkdir(dirname(destination), { recursive: true });
  await writeFile(destination, html, 'utf8');
}
