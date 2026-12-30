import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';

/**
 * 文章 frontmatter 字段与「博客计划/参考.mdx」保持一致：
 * title / published / description / image / tags / category / draft / slug
 * 另外预留了可选的 updated。
 */
const posts = defineCollection({
  loader: glob({ pattern: '**/*.{md,mdx}', base: './src/content/posts' }),
  schema: z.object({
    title: z.string(),
    published: z.coerce.date(),
    updated: z.coerce.date().optional(),
    description: z.string().default(''),
    image: z.string().optional(),
    tags: z.array(z.string()).default([]),
    category: z.string().optional(),
    draft: z.boolean().default(false),
    slug: z.string().optional(),
  }),
});

/**
 * 独立页面（目前是 /about/）：正文用 MDX 写，frontmatter 提供标题区的信息。
 */
const pages = defineCollection({
  loader: glob({ pattern: '**/*.{md,mdx}', base: './src/content/pages' }),
  schema: z.object({
    eyebrow: z.string().default('Page'),
    greeting: z.string().optional(),
    name: z.string().optional(),
    title: z.string().optional(),
    subtitle: z.string().default(''),
    intro: z.string().default(''),
    description: z.string().default(''),
    chips: z
      .array(
        z.object({
          label: z.string(),
          icon: z.string().default('favorite'),
          tone: z.enum(['primary', 'secondary', 'tertiary']).default('primary'),
        }),
      )
      .default([]),
  }),
});

export const collections = { posts, pages };
