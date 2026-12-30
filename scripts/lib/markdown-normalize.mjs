/**
 * 共享的 Markdown 规范化工具（迁移脚本与示例同步脚本都会用到）。
 */

export function rewriteImagePaths(text) {
  return text.replaceAll('../picture/', '/images/posts/');
}

/**
 * 给「独占一行的顶层图片」补上前后空行；连续的多张图片保持相邻。
 * frontmatter、代码块和引用块（> ![...]）内部保持原样。
 */
export function normalizeImageBlocks(text) {
  const lines = text.split('\n');
  const out = [];
  let inFrontmatter = lines[0]?.trim() === '---';
  let frontmatterDone = !inFrontmatter;
  let inFence = false;
  let prevKind = 'blank';
  const imageLine = /^!\[[^\]]*\]\([^)]*\)$/;

  for (let i = 0; i < lines.length; i++) {
    const line = lines[i];
    const trimmed = line.trim();

    if (inFrontmatter && !frontmatterDone) {
      out.push(line);
      if (i > 0 && trimmed === '---') {
        inFrontmatter = false;
        frontmatterDone = true;
        prevKind = 'blank';
      }
      continue;
    }

    if (/^```/.test(trimmed)) {
      if (prevKind === 'image' && trimmed !== '') out.push('');
      inFence = !inFence;
      out.push(line);
      prevKind = 'text';
      continue;
    }

    if (inFence) {
      out.push(line);
      prevKind = 'text';
      continue;
    }

    if (imageLine.test(trimmed)) {
      if (prevKind !== 'blank' && prevKind !== 'image') out.push('');
      out.push(trimmed);
      prevKind = 'image';
    } else if (trimmed === '') {
      out.push(line);
      prevKind = 'blank';
    } else {
      if (prevKind === 'image') out.push('');
      out.push(line);
      prevKind = 'text';
    }
  }
  return out.join('\n');
}
