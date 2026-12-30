#!/usr/bin/env node
/**
 * 把文章里引用的图片从「博客计划/迁移内容/picture/」压缩迁入 public/images/posts/。
 *
 * - 只处理已迁移的 14 篇文章实际引用到的图片（未被引用的 6 张保持不动）
 * - 按 MDX 里的路径 /images/posts/<目录>/<文件名> 一一对应输出，文件名保持不变
 * - 照片（jpg/jpeg）：按 EXIF 自动旋转、最长边限制到 1600px、JPEG q82 渐进式压缩
 * - 截图（png）：保持 PNG，宽度限制到 1600px，最高压缩级别
 * - 已存在的同名占位图会被真实图片覆盖；重复运行会重新覆盖输出
 */
import { mkdir, readdir, readFile, stat, writeFile } from 'node:fs/promises';
import { existsSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import sharp from 'sharp';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const POSTS_DIR = path.join(ROOT, 'src', 'content', 'posts');
const SOURCE_DIR = path.join(ROOT, '博客计划', '迁移内容', 'picture');
const TARGET_DIR = path.join(ROOT, 'public', 'images', 'posts');

const MAX_EDGE = 1600;
const JPEG_QUALITY = 82;
const CONCURRENCY = 4;

function collectRefs(text) {
  const refs = new Set();
  const re = /\/images\/posts\/([^"'\s)]+?\.(?:jpe?g|png))/gi;
  let match;
  while ((match = re.exec(text))) {
    try {
      refs.add(decodeURIComponent(match[1]));
    } catch {
      refs.add(match[1]);
    }
  }
  return [...refs];
}

async function optimizeOne(relPath) {
  const source = path.join(SOURCE_DIR, relPath);
  const target = path.join(TARGET_DIR, relPath);
  if (!existsSync(source)) return { relPath, missing: true };
  await mkdir(path.dirname(target), { recursive: true });
  const input = await readFile(source);
  const ext = path.extname(relPath).toLowerCase();
  const before = (await stat(source)).size;

  if (ext === '.png') {
    const buffer = await sharp(input)
      .rotate()
      .resize({ width: MAX_EDGE, height: MAX_EDGE, fit: 'inside', withoutEnlargement: true })
      .png({ compressionLevel: 9, effort: 7 })
      .toBuffer();
    await writeFile(target, buffer);
    return { relPath, before, after: buffer.length };
  }

  const buffer = await sharp(input)
    .rotate()
    .resize({ width: MAX_EDGE, height: MAX_EDGE, fit: 'inside', withoutEnlargement: true })
    .jpeg({ quality: JPEG_QUALITY, mozjpeg: true, progressive: true })
    .toBuffer();
  await writeFile(target, buffer);
  return { relPath, before, after: buffer.length };
}

async function main() {
  const postFiles = (await readdir(POSTS_DIR)).filter((name) => /\.(md|mdx)$/i.test(name));
  const refs = new Set();
  for (const file of postFiles) {
    const text = await readFile(path.join(POSTS_DIR, file), 'utf8');
    for (const ref of collectRefs(text)) refs.add(ref);
  }
  const sorted = [...refs].sort();
  console.log(`发现 ${sorted.length} 个被引用的图片文件，开始压缩迁移…`);

  const results = [];
  let cursor = 0;
  async function worker() {
    while (cursor < sorted.length) {
      const rel = sorted[cursor++];
      results.push(await optimizeOne(rel));
    }
  }
  await Promise.all(Array.from({ length: CONCURRENCY }, worker));

  const byDir = new Map();
  let totalBefore = 0;
  let totalAfter = 0;
  const missing = [];
  for (const r of results) {
    if (r.missing) {
      missing.push(r.relPath);
      continue;
    }
    const dir = r.relPath.includes('/') ? r.relPath.split('/')[0] : '.';
    const agg = byDir.get(dir) ?? { count: 0, before: 0, after: 0 };
    agg.count++;
    agg.before += r.before;
    agg.after += r.after;
    byDir.set(dir, agg);
    totalBefore += r.before;
    totalAfter += r.after;
  }

  for (const [dir, agg] of [...byDir.entries()].sort()) {
    console.log(
      `  ${dir.padEnd(16)} ${String(agg.count).padStart(2)} 张  ${(agg.before / 1024 / 1024).toFixed(1).padStart(6)} MB → ${(agg.after / 1024 / 1024).toFixed(1).padStart(5)} MB`,
    );
  }
  console.log(
    `\n✓ 已迁入 ${results.length - missing.length} 张图片到 public/images/posts/，体积 ${(totalBefore / 1024 / 1024).toFixed(1)} MB → ${(totalAfter / 1024 / 1024).toFixed(1)} MB`,
  );
  if (missing.length) {
    console.error(`\n✗ 缺少 ${missing.length} 个源文件：`);
    for (const m of missing) console.error('  - ' + m);
    process.exitCode = 1;
  }
}

main().catch((err) => {
  console.error('[images] 迁移失败：', err);
  process.exit(1);
});
