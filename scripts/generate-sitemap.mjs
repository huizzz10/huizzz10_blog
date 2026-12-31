#!/usr/bin/env node
/**
 * 构建后生成 sitemap.xml 与 robots.txt（纯静态，无额外依赖）。
 * 由 npm run build 自动执行：扫描 dist/ 下所有 index.html。
 */
import { readFile, readdir, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const DIST = path.join(ROOT, 'dist');

const siteSrc = await readFile(path.join(ROOT, 'src/config/siteConfig.ts'), 'utf8');
const siteUrl = siteSrc.match(/url:\s*['"]([^'"]+)['"]/)?.[1];
if (!siteUrl) {
  console.error('[sitemap] 无法从 src/config/siteConfig.ts 读取 url');
  process.exit(1);
}
const base = siteSrc.match(/base:\s*['"]([^'"]+)['"]/)?.[1] ?? '/';
const origin = siteUrl.replace(/\/+$/, '');
const basePath = base === '/' ? '' : '/' + base.replace(/^\/+|\/+$/g, '');

async function collect(dir, prefix = '') {
  let entries;
  try {
    entries = await readdir(dir, { withFileTypes: true });
  } catch {
    return [];
  }
  const urls = [];
  for (const entry of entries) {
    if (entry.isFile() && entry.name === 'index.html') {
      urls.push(`${basePath}${prefix || ''}/`.replace(/\/{2,}/g, '/'));
    } else if (entry.isDirectory() && entry.name !== '_astro' && !entry.name.startsWith('.')) {
      urls.push(...(await collect(path.join(dir, entry.name), `${prefix}/${entry.name}`)));
    }
  }
  return urls;
}

const paths = (await collect(DIST)).sort((a, b) => {
  if (a === '/') return -1;
  if (b === '/') return 1;
  return a.localeCompare(b);
});
const lastmod = new Date().toISOString().slice(0, 10);

const xml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${paths
  .map(
    (p) =>
      `  <url>\n    <loc>${origin}${p}</loc>\n    <lastmod>${lastmod}</lastmod>\n  </url>`,
  )
  .join('\n')}
</urlset>
`;

const robots = `User-agent: *
Allow: /

Sitemap: ${origin}${basePath}/sitemap.xml
`;

await writeFile(path.join(DIST, 'sitemap.xml'), xml);
await writeFile(path.join(DIST, 'robots.txt'), robots);
console.log(`[sitemap] 已生成 sitemap.xml（${paths.length} 个地址）与 robots.txt`);
