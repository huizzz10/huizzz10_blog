import type { Post } from './posts';

export type CoverTone = 'primary' | 'secondary' | 'tertiary';

export type CoverPattern = 'flower' | 'burst' | 'rings' | 'waves' | 'dots' | 'blobs';

export type CoverSide = 'left' | 'right';

export interface CoverStyle {
  tone: CoverTone;
  pattern: CoverPattern;
  side: CoverSide;
  kicker: string;
}

// 三种 M3 容器色调循环，保持最初封面的柔和 tonal 感觉。
const TONES: CoverTone[] = ['primary', 'secondary', 'tertiary'];

// 几种简洁的 M3 Expressive 装饰图案；每次进入页面会由脚本重新随机。
const PATTERNS: CoverPattern[] = ['flower', 'burst', 'rings', 'waves', 'dots', 'blobs'];

export function coverForPost(post: Post, index: number): CoverStyle {
  return {
    tone: TONES[index % TONES.length],
    pattern: PATTERNS[index % PATTERNS.length],
    side: index % 2 === 1 ? 'right' : 'left',
    kicker: `huizzz10 · ${post.data.published.getUTCFullYear()}`,
  };
}
