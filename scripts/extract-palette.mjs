#!/usr/bin/env node
/**
 * 从壁纸里取色，并用 Google 的 Material Color Utilities 生成
 * Material 3 Expressive 的明暗两套配色（支持多张壁纸轮换）。
 *
 * 输入：public/images/wallpapers/*.jpg（由 scripts/import-wallpapers.mjs 从 博客计划/壁纸/ 导入）
 *       壁纸清单来自 src/config/wallpaperSources.json（与前端 backgroundWallpaper.ts 共用）
 * 输出：
 *   - src/styles/palette.css：按 data-wallpaper + data-theme 切换的 CSS 变量
 *   - src/data/palette.json：每张壁纸的取色记录与完整配色
 *
 * 换壁纸后运行 `npm run wallpapers:import && npm run palette` 即可。
 */
import { mkdir, readFile, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import sharp from 'sharp';
import {
  Hct,
  QuantizerCelebi,
  SchemeExpressive,
  Score,
  hexFromArgb,
} from '@material/material-color-utilities';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const WALLPAPER_DIR = path.join(ROOT, 'public', 'images', 'wallpapers');
const OUT_CSS = path.join(ROOT, 'src', 'styles', 'palette.css');
const OUT_JSON = path.join(ROOT, 'src', 'data', 'palette.json');
const SEED = 20261216;

const SOURCES = path.join(ROOT, 'src', 'config', 'wallpaperSources.json');

/** QuantizerCelebi 内部用 Math.random 选初始聚类中心；固定种子让每次取色结果一致。 */
function withSeed(seed, fn) {
  let a = seed >>> 0;
  const random = () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
  const original = Math.random;
  Math.random = random;
  try {
    return fn();
  } finally {
    Math.random = original;
  }
}

const TOKENS = [
  'primary', 'onPrimary', 'primaryContainer', 'onPrimaryContainer',
  'secondary', 'onSecondary', 'secondaryContainer', 'onSecondaryContainer',
  'tertiary', 'onTertiary', 'tertiaryContainer', 'onTertiaryContainer',
  'error', 'onError', 'errorContainer', 'onErrorContainer',
  'surface', 'onSurface', 'surfaceDim', 'surfaceBright',
  'surfaceContainerLowest', 'surfaceContainerLow', 'surfaceContainer', 'surfaceContainerHigh', 'surfaceContainerHighest',
  'surfaceVariant', 'onSurfaceVariant', 'inverseSurface', 'inverseOnSurface',
  'outline', 'outlineVariant', 'shadow', 'scrim', 'surfaceTint',
  'primaryFixed', 'primaryFixedDim', 'onPrimaryFixed', 'onPrimaryFixedVariant', 'inversePrimary',
  'secondaryFixed', 'secondaryFixedDim', 'onSecondaryFixed', 'onSecondaryFixedVariant',
  'tertiaryFixed', 'tertiaryFixedDim', 'onTertiaryFixed', 'onTertiaryFixedVariant',
];

const kebab = (name) => name.replace(/([a-z0-9])([A-Z])/g, '$1-$2').toLowerCase();

function declarations(scheme) {
  return TOKENS.map((token) => `  --md-${kebab(token)}: ${hexFromArgb(scheme[token])};`).join('\n');
}

function extraDeclarations(sourceHex, name, light) {
  const swatches = [
    sourceHex,
    hexFromArgb(light.primary),
    hexFromArgb(light.secondary),
    hexFromArgb(light.tertiary),
    hexFromArgb(light.onSurface),
  ];
  return [
    ...swatches.map((hex, i) => `  --wp-swatch-${i + 1}: ${hex};`),
    `  --wp-name: '${name}';`,
    `  --wp-source: '${sourceHex}';`,
  ].join('\n');
}

async function extract(id) {
  const file = path.join(WALLPAPER_DIR, `${id}.jpg`);
  let image;
  try {
    image = await readFile(file);
  } catch {
    throw new Error(`找不到壁纸 ${file}，请先运行 npm run wallpapers:import`);
  }
  const { data, info } = await sharp(image)
    .resize(160, 100, { fit: 'inside' })
    .removeAlpha()
    .raw()
    .toBuffer({ resolveWithObject: true });

  const pixels = new Int32Array(info.width * info.height);
  for (let i = 0; i < pixels.length; i++) {
    pixels[i] = (255 << 24) | (data[i * 3] << 16) | (data[i * 3 + 1] << 8) | data[i * 3 + 2];
  }

  const quantized = withSeed(SEED, () => QuantizerCelebi.quantize(pixels, 128));
  const scored = Score.score(quantized, { desired: 8, filter: true });
  const sourceArgb = scored[0];
  const sourceHex = hexFromArgb(sourceArgb);
  const sourceHct = Hct.fromInt(sourceArgb);
  const light = new SchemeExpressive(sourceHct, false, 0.0);
  const dark = new SchemeExpressive(sourceHct, true, 0.0);

  return {
    sourceArgb,
    sourceHex,
    sourceHct,
    scored,
    light,
    dark,
  };
}

async function main() {
  const wallpaperSources = JSON.parse(await readFile(SOURCES, 'utf8'));
  const results = [];
  for (const wallpaper of wallpaperSources) {
    const data = await extract(wallpaper.id);
    results.push({ ...wallpaper, ...data });
  }

  const lightBlocks = [];
  const darkBlocks = [];
  for (const item of results) {
    lightBlocks.push(`:root[data-wallpaper='${item.id}'] {
  color-scheme: light;
${declarations(item.light)}
${extraDeclarations(item.sourceHex, item.name, item.light)}
}`);
    darkBlocks.push(`:root[data-theme='dark'][data-wallpaper='${item.id}'] {
  color-scheme: dark;
${declarations(item.dark)}
}`);
  }

  const first = results[0];
  const css = `/* ------------------------------------------------------------------
 * 由 scripts/extract-palette.mjs 自动生成，请勿手改。
 * 壁纸：${results.map((r) => `${r.id}(${r.name}) ${r.sourceHex}`).join(' / ')}
 * 配色方案：Material 3 · SchemeExpressive（每张壁纸各有亮 / 暗两套）
 * 换壁纸后运行 npm run wallpapers:import && npm run palette 重新生成。
 * ------------------------------------------------------------------ */

/* 默认（无 data-wallpaper 或首次访问）使用 ${first.id}（${first.name}） */
:root,
:root[data-wallpaper='${first.id}'] {
  color-scheme: light;
${declarations(first.light)}
${extraDeclarations(first.sourceHex, first.name, first.light)}
}

${lightBlocks.slice(1).join('\n\n')}

/* ---------- 暗色主题 ---------- */
:root[data-theme='dark'],
:root[data-theme='dark'][data-wallpaper='${first.id}'] {
  color-scheme: dark;
${declarations(first.dark)}
}

${darkBlocks.slice(1).join('\n\n')}

@media (prefers-color-scheme: dark) {
  :root:not([data-theme]) {
    color-scheme: dark;
${declarations(first.dark)}
  }
}
`;

  const wallpaperJson = results.map((item) => ({
    id: item.id,
    name: item.name,
    file: `/images/wallpapers/${item.id}.jpg`,
    source: {
      hex: item.sourceHex,
      hue: Number(item.sourceHct.hue.toFixed(1)),
      chroma: Number(item.sourceHct.chroma.toFixed(1)),
      tone: Number(item.sourceHct.tone.toFixed(1)),
    },
    candidates: item.scored.map((argb) => hexFromArgb(argb)),
    swatches: [
      { label: '取色源', hex: item.sourceHex },
      { label: '主色', hex: hexFromArgb(item.light.primary) },
      { label: '辅助色', hex: hexFromArgb(item.light.secondary) },
      { label: '强调色', hex: hexFromArgb(item.light.tertiary) },
      { label: '文字色', hex: hexFromArgb(item.light.onSurface) },
    ],
    light: Object.fromEntries(TOKENS.map((t) => [t, hexFromArgb(item.light[t])])),
    dark: Object.fromEntries(TOKENS.map((t) => [t, hexFromArgb(item.dark[t])])),
  }));

  const json = {
    generatedBy: 'scripts/extract-palette.mjs',
    algorithm: 'Material Color Utilities · QuantizerCelebi + Score + SchemeExpressive',
    seed: SEED,
    // 兼容旧结构：顶层仍指向第一张壁纸（garden）
    wallpaper: wallpaperJson[0].file,
    source: wallpaperJson[0].source,
    candidates: wallpaperJson[0].candidates,
    swatches: wallpaperJson[0].swatches,
    light: wallpaperJson[0].light,
    dark: wallpaperJson[0].dark,
    wallpapers: wallpaperJson,
  };

  await mkdir(path.dirname(OUT_CSS), { recursive: true });
  await mkdir(path.dirname(OUT_JSON), { recursive: true });
  await writeFile(OUT_CSS, css);
  await writeFile(OUT_JSON, JSON.stringify(json, null, 2) + '\n');

  console.log('✓ 壁纸取色完成：');
  for (const item of results) {
    console.log(
      `  ${item.id.padEnd(7)} ${item.name.padEnd(6)} 源色 ${item.sourceHex} → 亮色主色 ${hexFromArgb(item.light.primary)} / 暗色主色 ${hexFromArgb(item.dark.primary)}`,
    );
  }
  console.log('✓ 已写入 src/styles/palette.css 与 src/data/palette.json');
}

main().catch((err) => {
  console.error('[palette] 取色失败：', err);
  process.exit(1);
});
