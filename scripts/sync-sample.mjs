#!/usr/bin/env node
/**
 * 把「博客计划/参考.mdx」同步为内容集合里的示例文章：
 *   - 原文件保持不动
 *   - 仅把 ../picture/wuhan/** 的图片路径改写到 public/images/posts/wuhan/**
 *   - 其余正文与 frontmatter 字段原样保留
 */
import { mkdir, readFile, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { normalizeImageBlocks } from './lib/markdown-normalize.mjs';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const SOURCE = path.join(ROOT, '博客计划', '参考.mdx');
const TARGET = path.join(ROOT, 'src', 'content', 'posts', 'tricolor-lovestory.mdx');

const source = await readFile(SOURCE, 'utf8');
const rewritten = source.replaceAll('../picture/wuhan/', '/images/posts/wuhan/');

const normalized = normalizeImageBlocks(rewritten);

await mkdir(path.dirname(TARGET), { recursive: true });
await writeFile(TARGET, normalized);
console.log(`✓ 已同步示例文章 → src/content/posts/tricolor-lovestory.mdx（${normalized.length} 字符）`);
