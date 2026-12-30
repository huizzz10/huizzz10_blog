/**
 * GitHub 风格提示块：
 *
 *   > [!TIP] 记住
 *   > 网上青旅的照片看看就行，别当真
 *
 * 转换成：
 *
 *   <div class="callout callout--tip" data-callout="tip">
 *     <p class="callout__title">记住</p>
 *     <p>网上青旅的照片看看就行，别当真</p>
 *   </div>
 *
 * 支持 NOTE / TIP / IMPORTANT / WARNING / CAUTION。
 */
const TYPES = new Set(['note', 'tip', 'important', 'warning', 'caution']);
const LABELS = {
  note: '说明',
  tip: '提示',
  important: '重要',
  warning: '注意',
  caution: '小心',
};

function walk(node, fn) {
  fn(node);
  if (Array.isArray(node.children)) {
    for (const child of node.children) walk(child, fn);
  }
}

export default function remarkCallouts() {
  return (tree) => {
    walk(tree, (node) => {
      if (node.type !== 'blockquote' || !Array.isArray(node.children)) return;
      const first = node.children[0];
      if (!first || first.type !== 'paragraph' || !first.children?.length) return;
      const firstText = first.children[0];
      if (!firstText || firstText.type !== 'text') return;

      const match = /^\[!(note|tip|important|warning|caution)\][ \t]*([^\n]*)(?:\n|$)/i.exec(
        firstText.value,
      );
      if (!match) return;

      const type = match[1].toLowerCase();
      if (!TYPES.has(type)) return;
      const title = match[2].trim() || LABELS[type];
      firstText.value = firstText.value.slice(match[0].length);

      // 标记块本身变成一个 div，并带上类型 class
      node.data = node.data ?? {};
      node.data.hName = 'div';
      node.data.hProperties = {
        className: ['callout', `callout--${type}`],
        'data-callout': type,
      };

      const titleNode = {
        type: 'paragraph',
        data: {
          hProperties: { className: ['callout__title'] },
          hName: 'p',
        },
        children: [{ type: 'text', value: title }],
      };

      // 如果首段只剩正文，保留；否则移除空段
      if (!firstText.value.trim() && first.children.length === 1) {
        node.children.shift();
      } else if (!firstText.value.trim()) {
        first.children.shift();
      }
      node.children.unshift(titleNode);
    });
  };
}
