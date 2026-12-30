/**
 * 站点基础配置（参考 Firefly 的 src/config/siteConfig.ts）。
 * 只放站点本身的信息；作者资料、壁纸、导航分别在 profileConfig /
 * backgroundWallpaper / navBarConfig 中维护。
 */
export interface SiteConfig {
  /** 站点名 */
  name: string;
  /** 站点英文名 / 副标 */
  nameEn: string;
  /** 站点标语：用于浏览器标签页标题与页脚 */
  tagline: string;
  /** 站点简介：用于首页 / 关于页的 meta description 和页脚 */
  description: string;
  /** 建站年份：用于「Vol. 01 · 冬日刊 · 2026」「EST. 2026」等 */
  since: number;
  /** 站点地址：部署前改成自己的域名；astro.config.mjs 会读取它 */
  url: string;
  /** 部署根路径：GitHub 项目页填 '/仓库名'，用户页或自定义域名填 '/'（astro.config.mjs 会读取 base） */
  base: string;
}

export const siteConfig: SiteConfig = {
  name: 'huizzz10',
  nameEn: 'NOTES',
  tagline: 'huizzz10的博客',
  description: '技术笔记、生活随笔与读书笔记。一个慢慢写、不赶稿的个人角落。',
  since: 2026,
  url: 'https://huizzz10.github.io',
  base: '/huizzz10_blog',
};
