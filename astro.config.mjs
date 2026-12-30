import { defineConfig } from 'astro/config';
import mdx from '@astrojs/mdx';
import { unified } from '@astrojs/markdown-remark';
import remarkCallouts from './src/plugins/remark-callouts.mjs';
import remarkBlockImages from './src/plugins/remark-block-images.mjs';
import rehypeEnhance from './src/plugins/rehype-enhance.mjs';
import { siteConfig } from './src/config/siteConfig';

// 站点地址在 src/config/siteConfig.ts 的 url 里（当前默认 https://huizzz10.github.io，对应仓库 huizzz10.github.io）。
// 如果使用项目页（https://<user>.github.io/<repo>/）或自定义域名，改 siteConfig.url——项目页还需要设置 base 并处理站内绝对路径。
export default defineConfig({
  site: siteConfig.url,
  output: 'static',
  devToolbar: { enabled: false },
  integrations: [mdx()],
  markdown: {
    processor: unified({
      remarkPlugins: [remarkBlockImages, remarkCallouts],
      rehypePlugins: [rehypeEnhance],
    }),
    shikiConfig: {
      themes: {
        light: 'github-light',
        dark: 'github-dark',
      },
      wrap: true,
    },
  },
});
