/**
 * 文章正文的 rehype 增强：
 *   1. 标题层级整体下移一级（页面已有 h1，正文从 h2 开始，目录也按 h2/h3 生成）
 *   2. 独占一段的图片 → <figure> + <figcaption>，并加上懒加载
 *   3. 连续多张图片 → 包进 .post-gallery 做画廊排版
 *   4. 外部链接新窗口打开
 *   5. 表格外包一层可横向滚动的容器
 *   6. 还没迁入 public/ 的图片 → 渲染成「图片待迁移」占位块（图片挂起期间用）
 */
import { existsSync, readFileSync } from 'node:fs';
import path from 'node:path';

const HEADING_SHIFT = { h1: 'h2', h2: 'h3', h3: 'h4', h4: 'h5', h5: 'h6' };

let publicDir = path.resolve(process.cwd(), 'public');
let basePath = '';
const imageSizeCache = new Map();

function applyBase(src) {
  if (typeof src !== 'string' || !src.startsWith('/') || src.startsWith('//')) return src;
  if (!basePath) return src;
  if (src === basePath || src.startsWith(`${basePath}/`)) return src;
  return `${basePath}${src}`;
}

/** 读取本地图片的真实宽高（PNG / JPEG），用于 img 属性与画廊布局，避免加载时抖动。 */
function readLocalImageSize(src) {
  if (typeof src !== 'string' || !src.startsWith('/') || src.startsWith('//')) return null;
  const clean = safeDecode(src.split(/[?#]/)[0]);
  if (imageSizeCache.has(clean)) return imageSizeCache.get(clean);

  let size = null;
  try {
    const file = path.join(publicDir, clean);
    if (existsSync(file)) {
      const buf = readFileSync(file);
      // PNG：IHDR 里的宽高
      if (
        buf.length > 24 &&
        buf[0] === 0x89 &&
        buf[1] === 0x50 &&
        buf[2] === 0x4e &&
        buf[3] === 0x47
      ) {
        size = { width: buf.readUInt32BE(16), height: buf.readUInt32BE(20) };
      } else if (buf.length > 4 && buf[0] === 0xff && buf[1] === 0xd8) {
        // JPEG：扫描 SOF 段
        let offset = 2;
        while (offset + 9 < buf.length) {
          if (buf[offset] !== 0xff) {
            offset += 1;
            continue;
          }
          let marker = buf[offset + 1];
          while (marker === 0xff) {
            offset += 1;
            marker = buf[offset + 1];
          }
          if (
            marker >= 0xc0 &&
            marker <= 0xcf &&
            marker !== 0xc4 &&
            marker !== 0xc8 &&
            marker !== 0xcc
          ) {
            size = {
              width: buf.readUInt16BE(offset + 7),
              height: buf.readUInt16BE(offset + 5),
            };
            break;
          }
          const length = buf.readUInt16BE(offset + 2);
          if (length < 2) break;
          offset += 2 + length;
        }
      }
    }
  } catch {
    size = null;
  }

  if (size && size.width > 0 && size.height > 0) {
    imageSizeCache.set(clean, size);
    return size;
  }
  imageSizeCache.set(clean, null);
  return null;
}

function safeDecode(value) {
  try {
    return decodeURIComponent(value);
  } catch {
    return value;
  }
}

function imageFilename(src) {
  return safeDecode(src.split(/[?#]/)[0]).split('/').pop() || '图片';
}

/** public/ 下找不到对应文件的站内绝对路径图片，视为「尚未迁入」。 */
function isMissingLocalImage(src) {
  if (typeof src !== 'string' || !src.startsWith('/') || src.startsWith('//')) return false;
  const clean = safeDecode(src.split(/[?#]/)[0]);
  return !existsSync(path.join(publicDir, clean));
}

function makeImagePlaceholder(src, alt, inline = false) {
  const label = (typeof alt === 'string' && alt.trim()) || imageFilename(src);
  const children = [
    {
      type: 'element',
      tagName: 'span',
      properties: { className: ['post-image-placeholder__badge'] },
      children: [{ type: 'text', value: '图片待迁移' }],
    },
    {
      type: 'element',
      tagName: 'span',
      properties: { className: ['post-image-placeholder__alt'] },
      children: [{ type: 'text', value: label }],
    },
  ];
  if (!inline) {
    children.push({
      type: 'element',
      tagName: 'span',
      properties: { className: ['post-image-placeholder__file'] },
      children: [{ type: 'text', value: imageFilename(src) }],
    });
  }
  return {
    type: 'element',
    tagName: 'span',
    properties: {
      className: [
        'post-image-placeholder',
        ...(inline ? ['post-image-placeholder--inline'] : []),
      ],
      role: 'img',
      'aria-label': `${label}（图片待迁移）`,
    },
    children,
  };
}

function walk(node, parents = []) {
  if (node.children) {
    for (const child of node.children) {
      walk(child, [...parents, node]);
    }
  }
  return node;
}

function isWhitespaceText(node) {
  return node?.type === 'text' && !node.value.trim();
}

function externalizeLinks(tree) {
  walk(tree);
  const visit = (node) => {
    if (node.type === 'element' && node.tagName === 'a' && typeof node.properties?.href === 'string') {
      if (/^(https?:)?\/\//i.test(node.properties.href)) {
        node.properties.target = '_blank';
        node.properties.rel = ['noopener', 'noreferrer'];
      }
    }
    if (Array.isArray(node.children)) node.children.forEach(visit);
  };
  visit(tree);
}

function shiftHeadings(tree) {
  const visit = (node) => {
    if (node.type === 'element' && HEADING_SHIFT[node.tagName]) {
      node.tagName = HEADING_SHIFT[node.tagName];
    }
    if (Array.isArray(node.children)) node.children.forEach(visit);
  };
  visit(tree);
}

function wrapTables(tree) {
  const visit = (node) => {
    if (!Array.isArray(node.children)) return;
    node.children = node.children.map((child) => {
      visit(child);
      if (child.type === 'element' && child.tagName === 'table') {
        return {
          type: 'element',
          tagName: 'div',
          properties: { className: ['table-scroll'] },
          children: [child],
        };
      }
      return child;
    });
  };
  visit(tree);
}

function paragraphToFigure(paragraph) {
  const meaningful = paragraph.children.filter((child) => !isWhitespaceText(child));
  if (meaningful.length !== 1) return null;
  const node = meaningful[0];
  if (node.type !== 'element' || node.tagName !== 'img') return null;

  const props = (node.properties = node.properties ?? {});
  const alt = typeof props.alt === 'string' ? props.alt.trim() : '';
  const missing = isMissingLocalImage(props.src);

  if (missing) {
    const children = [makeImagePlaceholder(props.src, alt, false)];
    if (alt) {
      children.push({
        type: 'element',
        tagName: 'figcaption',
        properties: { className: ['post-figure__caption'] },
        children: [{ type: 'text', value: alt }],
      });
    }
    return {
      type: 'element',
      tagName: 'figure',
      properties: {
        className: ['post-figure', 'post-figure--placeholder'],
      },
      children,
    };
  }

  props.loading = 'lazy';
  props.decoding = 'async';
  const localSize = readLocalImageSize(props.src);
  props.width = localSize?.width ?? props.width ?? 1200;
  props.height = localSize?.height ?? props.height ?? 800;
  const ratio = (props.width / props.height).toFixed(4);

  const children = [
    {
      type: 'element',
      tagName: 'div',
      properties: {
        className: ['post-figure__frame'],
        style: `--ar: ${ratio}; --w: ${props.width}`,
      },
      children: [node],
    },
  ];
  if (alt) {
    children.push({
      type: 'element',
      tagName: 'figcaption',
      properties: { className: ['post-figure__caption'] },
      children: [{ type: 'text', value: alt }],
    });
  }
  return {
    type: 'element',
    tagName: 'figure',
    properties: { className: ['post-figure'] },
    children,
  };
}

function enhanceFigures(tree) {
  const rootChildren = tree.children ?? [];
  const out = [];
  let run = [];

  const flush = () => {
    if (run.length === 0) return;
    if (run.length === 1) {
      out.push(run[0]);
    } else {
      // 2 张 / 4 张用 2 列，其余 3 列（移动端由 CSS / 脚本按图片比例决定列数）
      const columns = run.length === 2 || run.length === 4 ? 2 : 3;
      out.push({
        type: 'element',
        tagName: 'div',
        properties: {
          className: ['post-gallery'],
          'data-count': String(columns),
        },
        children: run,
      });
    }
    run = [];
  };

  for (const child of rootChildren) {
    if (isWhitespaceText(child)) {
      if (run.length === 0) out.push(child);
      continue;
    }
    if (child.type === 'element' && child.tagName === 'p') {
      const figure = paragraphToFigure(child);
      if (figure) {
        run.push(figure);
        continue;
      }
    }
    flush();
    out.push(child);
  }
  flush();
  tree.children = out;
}

/** 句子中间、没被拆成 figure 的图片：缺失时替换为行内占位胶囊。 */
function replaceMissingInlineImages(node) {
  if (!Array.isArray(node.children)) return;
  node.children = node.children.map((child) => {
    if (
      child.type === 'element' &&
      child.tagName === 'img' &&
      isMissingLocalImage(child.properties?.src)
    ) {
      return makeImagePlaceholder(child.properties.src, child.properties?.alt, true);
    }
    replaceMissingInlineImages(child);
    return child;
  });
}

/** 给所有本地图片 src 加上部署 base（缺图占位在之前已经替换掉）。 */
function prefixLocalImages(node) {
  if (!Array.isArray(node.children)) return;
  for (const child of node.children) {
    if (
      child.type === 'element' &&
      child.tagName === 'img' &&
      typeof child.properties?.src === 'string'
    ) {
      child.properties.src = applyBase(child.properties.src);
    }
    prefixLocalImages(child);
  }
}

export default function rehypeEnhance(options = {}) {
  publicDir = options.publicDir ?? path.resolve(process.cwd(), 'public');
  const rawBase = typeof options.base === 'string' ? options.base : '';
  basePath = rawBase === '/' ? '' : rawBase.replace(/\/+$/, '');
  return (tree) => {
    shiftHeadings(tree);
    externalizeLinks(tree);
    wrapTables(tree);
    enhanceFigures(tree);
    replaceMissingInlineImages(tree);
    prefixLocalImages(tree);
  };
}
