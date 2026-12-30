import { defineConfig } from 'astro/config';
import mdx from '@astrojs/mdx';
import { unified } from '@astrojs/markdown-remark';
import remarkCallouts from './src/plugins/remark-callouts.mjs';
import remarkBlockImages from './src/plugins/remark-block-images.mjs';
import rehypeEnhance from './src/plugins/rehype-enhance.mjs';
import { siteConfig } from './src/config/siteConfig';

// 站点地址在 src/config/siteConfig.ts：url 是域名，base 是部署子路径。
// 当前对应仓库 huizzz10/huizzz10_blog → https://huizzz10.github.io/huizzz10_blog/
// 如果换成用户页（huizzz10.github.io）或自定义域名，把 base 改成 '/'（域名填 url）。
export default defineConfig({
  site: siteConfig.url,
  base: siteConfig.base,
  output: 'static',
  devToolbar: { enabled: false },
  integrations: [mdx()],
  markdown: {
    processor: unified({
      remarkPlugins: [remarkBlockImages, remarkCallouts],
      rehypePlugins: [[rehypeEnhance, { base: siteConfig.base }]],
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
