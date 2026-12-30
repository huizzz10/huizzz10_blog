#!/usr/bin/env node
/**
 * 把「博客计划/迁移内容/posts」里的文章迁入内容集合（只处理正文，不动图片）。
 *
 * 处理内容：
 *   - 输出到 src/content/posts/<slug>.mdx（文件名按 slug 规范化为英文）
 *   - image: ../picture/** → /images/posts/**
 *   - image: api → 删除该字段（新站不为它生成封面；卡片会用主题色文字封面）
 *   - 标签里的中文逗号修正为英文逗号（[AI，教程] → [AI, 教程]）
 *   - 旧的 Bilibili <iframe> 包进响应式 .video-embed 容器
 *   - 独占一行的图片前后补空行，便于后续自动生成 figure / 画廊
 *   - 原始文件保持不动；图片不复制、不压缩
 *
 * 暂不迁移（见 SKIP_FILES）：
 *   - steam作业3.mdx  带 password 的《心情不太好》，先搁置
 *   - 2026?!!.mdx     只有空标题的占位稿
 *   - 年末总结.mdx     draft: true 的空稿
 */
import { mkdir, readFile, readdir, writeFile } from 'node:fs/promises';
import { existsSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import YAML from 'yaml';
import {
  normalizeImageBlocks,
  rewriteImagePaths,
} from './lib/markdown-normalize.mjs';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const SOURCE_DIR = path.join(ROOT, '博客计划', '迁移内容', 'posts');
const TARGET_DIR = path.join(ROOT, 'src', 'content', 'posts');
const PUBLIC_DIR = path.join(ROOT, 'public');

const SKIP_FILES = new Set([
  'steam作业3.mdx', // 带密码，先不迁移
  '2026?!!.mdx', // 空稿
  '年末总结.mdx', // draft 空稿
]);

/** 把旧的 Bilibili iframe 换成响应式包装。 */
function migrateIframes(body) {
  return body.replace(/<iframe\b[\s\S]*?<\/iframe>/gi, (block) => {
    const bvid = block.match(/bvid=([A-Za-z0-9]+)/i)?.[1];
    if (!bvid) return block;
    const page = block.match(/[?&]p=(\d+)/)?.[1] ?? '1';
    return [
      '',
      '',
      '<div className="video-embed">',
      '  <iframe',
      `    src="https://player.bilibili.com/player.html?bvid=${bvid}&p=${page}&autoplay=0"`,
      `    title="哔哩哔哩视频 ${bvid}"`,
      '    loading="lazy"',
      '    allowFullScreen="true"',
      '  />',
      '</div>',
      '',
      '',
    ].join('\n');
  });
}

/** 逐行改写 frontmatter，尽量保留原始写法与字段顺序。 */
function migrateFrontmatter(raw) {
  const out = [];
  for (const line of raw.split(/\r?\n/)) {
    if (/^image:\s*api\s*$/i.test(line)) continue;
    if (/^password:\s*/.test(line)) continue;
    if (/^image:\s*\.\.\/picture\//.test(line)) {
      out.push(line.replace('../picture/', '/images/posts/'));
      continue;
    }
    if (/^tags:\s*\[/.test(line)) {
      out.push(
        line.replace(/\[([^\]]*)\]/, (_m, inner) => {
          const tags = inner
            .split(/[，,]/)
            .map((tag) => tag.trim())
            .filter(Boolean);
          return `[${tags.join(', ')}]`;
        }),
      );
      continue;
    }
    out.push(line);
  }
  return out.join('\n').trimEnd();
}

function parseImageRefs(body) {
  const refs = [];
  for (const match of body.matchAll(/!\[([^\]]*)\]\(([^)\n]+)\)/g)) {
    const raw = match[2].trim();
    const url = raw
      .replace(/\s+("[^"]*"|'[^']*'|\([^)]*\))\s*$/, '')
      .trim();
    refs.push({ alt: match[1], url });
  }
  return refs;
}

function describeImages(refs) {
  let present = 0;
  let missing = 0;
  for (const { url } of refs) {
    if (/^https?:/.test(url)) {
      present++;
      continue;
    }
    const clean = decodeURIComponent(url.split(/[?#]/)[0]);
    if (existsSync(path.join(PUBLIC_DIR, clean))) present++;
    else missing++;
  }
  return { present, missing };
}

async function main() {
  await mkdir(TARGET_DIR, { recursive: true });
  const files = (await readdir(SOURCE_DIR))
    .filter((name) => /\.(md|mdx)$/i.test(name))
    .sort();

  const migrated = [];
  const skipped = [];

  for (const filename of files) {
    if (SKIP_FILES.has(filename)) {
      skipped.push({ filename, reason: '按约定暂不迁移' });
      continue;
    }

    const source = await readFile(path.join(SOURCE_DIR, filename), 'utf8');
    const match = source.match(/^---\r?\n([\s\S]*?)\r?\n---\r?\n?/);
    if (!match) {
      skipped.push({ filename, reason: '缺少 frontmatter' });
      continue;
    }

    const fmRaw = migrateFrontmatter(match[1]);
    const fm = YAML.parse(fmRaw);
    if (!fm.slug || !fm.title || !fm.published) {
      skipped.push({ filename, reason: '缺少 slug / title / published' });
      continue;
    }
    if (!Array.isArray(fm.tags)) fm.tags = [];
    if (fm.image && !fm.image.startsWith('/') && !/^https?:/.test(fm.image)) {
      throw new Error(`${filename}: image 仍是非法路径 ${fm.image}`);
    }

    let body = source.slice(match[0].length);
    body = rewriteImagePaths(body);
    body = migrateIframes(body);
    body = normalizeImageBlocks(body);
    body = body.replace(/^\n+/, '').trimEnd() + '\n';

    const refs = parseImageRefs(body);
    const stat = describeImages(refs);
    const output = `---\n${fmRaw}\n---\n\n${body}`;
    const targetName = `${fm.slug}.mdx`;
    await writeFile(path.join(TARGET_DIR, targetName), output);

    migrated.push({
      filename,
      targetName,
      title: fm.title,
      published: String(fm.published),
      images: refs.length,
      present: stat.present,
      missing: stat.missing,
      hasImageField: Boolean(fm.image),
    });
  }

  console.log(`\n✓ 已迁移 ${migrated.length} 篇文章 → src/content/posts/（图片未复制、未压缩）\n`);
  for (const item of migrated) {
    const cover = item.hasImageField ? '有封面' : '无封面';
    const img =
      item.images > 0 ? `图片 ${item.images}（已有 ${item.present} / 待补 ${item.missing}）` : '无图';
    console.log(
      `  ${item.published}  ${item.targetName.padEnd(28)} ${cover.padEnd(4)}  ${img}`,
    );
  }
  if (skipped.length) {
    console.log('\n暂不迁移：');
    for (const item of skipped) console.log(`  - ${item.filename}（${item.reason}）`);
  }
  console.log('');
}

main().catch((err) => {
  console.error('[migrate] 迁移失败：', err);
  process.exit(1);
});
