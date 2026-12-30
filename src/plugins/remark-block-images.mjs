/**
 * 参考稿里图片经常紧跟在正文换行之后、前后不空行：
 *
 *   回来就开始巡礼打卡
 *   ![地质大院](../picture/wuhan/地质大院.jpg "")
 *   小菊家楼下在进入小区……
 *
 * Markdown 会把它们都塞进同一个 <p>，图片于是变成行内元素。
 * 这里把处在行首 / 行尾（紧邻换行或硬换行）的图片拆成独立段落，
 * 后续 rehype-enhance 就能把它们变成 <figure> 并自动合并成画廊。
 */
function isWhitespaceText(node) {
  return node?.type === 'text' && !node.value.trim();
}

function trimBucketEnd(bucket) {
  while (bucket.length > 0) {
    const last = bucket[bucket.length - 1];
    if (last.type === 'break' || isWhitespaceText(last)) {
      bucket.pop();
      continue;
    }
    if (last.type === 'text') {
      last.value = last.value.replace(/\s+$/, '');
      if (!last.value) {
        bucket.pop();
        continue;
      }
    }
    break;
  }
}

function pushToBucket(bucket, node) {
  if (bucket.length === 0) {
    if (node.type === 'break' || isWhitespaceText(node)) return;
    if (node.type === 'text') {
      node = { ...node, value: node.value.replace(/^[ \t]*\n?/, '') };
      if (!node.value) return;
    }
  }
  bucket.push(node);
}

function splitParagraph(paragraph) {
  const children = paragraph.children ?? [];
  const out = [];
  let bucket = [];

  const flush = () => {
    trimBucketEnd(bucket);
    if (bucket.length > 0) {
      out.push({ ...paragraph, children: bucket });
    }
    bucket = [];
  };

  for (let i = 0; i < children.length; i++) {
    const node = children[i];
    let blockImage = false;

    if (node.type === 'image') {
      const prev = children[i - 1];
      const next = children[i + 1];
      const prevOk =
        !prev ||
        prev.type === 'break' ||
        (prev.type === 'text' && /\n[ \t]*$/.test(prev.value));
      const nextOk =
        !next ||
        next.type === 'break' ||
        (next.type === 'text' && /^[ \t]*\n/.test(next.value));
      blockImage = prevOk && nextOk;
    }

    if (blockImage) {
      flush();
      out.push({
        type: 'paragraph',
        data: { hName: 'p' },
        children: [node],
      });
    } else {
      pushToBucket(bucket, node);
    }
  }

  flush();
  return out;
}

export default function remarkBlockImages() {
  return (tree) => {
    const visit = (node) => {
      if (!Array.isArray(node.children)) return;
      node.children.forEach(visit);
      if (node.type === 'blockquote' || node.type === 'listItem') {
        // 引用和列表内部暂不拆分，保持原意
        return;
      }
      const next = [];
      for (const child of node.children) {
        if (child.type === 'paragraph') {
          const hasImage = (child.children ?? []).some((c) => c.type === 'image');
          if (hasImage) {
            next.push(...splitParagraph(child));
            continue;
          }
        }
        next.push(child);
      }
      node.children = next;
    };
    visit(tree);
  };
}
