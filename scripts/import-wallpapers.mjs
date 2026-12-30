#!/usr/bin/env node
/**
 * 把「博客计划/壁纸/」里的原图压缩成站点用的壁纸：
 *   public/images/wallpapers/garden.jpg  ← GxlWhWbbQAAeTFZ.jpeg
 *   public/images/wallpapers/tomato.jpg  ← HM8J8kkbYAAuCj9.jpeg
 *   public/images/wallpapers/field.jpg   ← G4bGkO-aIAE6rgO.jpeg
 * 另外把 garden 复制为 public/images/wallpaper.jpg 作为兜底 / OG 图。
 *
 * 壁纸列表（id / 名称 / 原图文件名）统一来自 src/config/wallpaperSources.json，
 * extract-palette.mjs 与前端 backgroundWallpaper.ts 读取同一份清单。
 */
import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { existsSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import sharp from 'sharp';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const SRC_DIR = path.join(ROOT, '博客计划', '壁纸');
const OUT_DIR = path.join(ROOT, 'public', 'images', 'wallpapers');
const SOURCES = path.join(ROOT, 'src', 'config', 'wallpaperSources.json');

async function main() {
  await mkdir(OUT_DIR, { recursive: true });
  const wallpapers = JSON.parse(await readFile(SOURCES, 'utf8'));
  for (const wallpaper of wallpapers) {
    const input = path.join(SRC_DIR, wallpaper.source);
    if (!existsSync(input)) {
      throw new Error(`找不到壁纸原图：${input}`);
    }
    const out = path.join(OUT_DIR, `${wallpaper.id}.jpg`);
    const buffer = await sharp(await readFile(input))
      .rotate()
      .resize({ width: 1920, height: 1080, fit: 'inside', withoutEnlargement: true })
      .jpeg({ quality: 84, mozjpeg: true, progressive: true })
      .toBuffer();
    await writeFile(out, buffer);
    console.log(
      `✓ ${wallpaper.id.padEnd(7)} ${wallpaper.name.padEnd(6)} → public/images/wallpapers/${wallpaper.id}.jpg  ${(buffer.length / 1024).toFixed(0)} KB`,
    );
  }
  // 兜底：旧路径 public/images/wallpaper.jpg 指向默认壁纸（花园）
  const garden = await readFile(path.join(OUT_DIR, 'garden.jpg'));
  await writeFile(path.join(ROOT, 'public', 'images', 'wallpaper.jpg'), garden);
  console.log('✓ 已同步默认兜底图 public/images/wallpaper.jpg（garden）');
}

main().catch((err) => {
  console.error('[wallpapers] 导入失败：', err);
  process.exit(1);
});
