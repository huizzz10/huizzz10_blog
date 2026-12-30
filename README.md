# huizzz10 · 个人博客

> 我只想回到那个美丽世界里，找自己！

技术笔记、生活随笔与读书笔记。一个使用 **Astro** 构建的纯静态个人博客，Material 3 Expressive 风格；配色由壁纸自动取色生成，支持自动明暗模式，不依赖任何后端服务。

## 预览

| 亮色首页 | 文章图片画廊 | 亮色归档页 |
| --- | --- | --- |
| ![亮色首页](docs/previews/home-desktop.jpg) | ![文章图片画廊](docs/previews/post-gallery.jpg) | ![亮色归档页](docs/previews/archive-desktop.jpg) |

| 亮色关于页 | 深色首页 | 手机首页（亮色） |
| --- | --- | --- |
| ![亮色关于页](docs/previews/about-desktop.jpg) | ![深色首页](docs/previews/home-dark.jpg) | ![手机首页](docs/previews/home-mobile.jpg) |

更多截图在 [`docs/previews/`](docs/previews/)。

## 功能

- **首页**：三张壁纸每次进入自动轮换（花园 → 番茄与暖阳 → 金色麦田），页脚按钮可手动切换；文章卡片采用 4 列俄罗斯方块式平铺，无封面文章使用 M3 色调 + 6 种随机图案封面。
- **文章归档 `/posts/`**：按年份分组的时间线；支持标签筛选、实时搜索（标题 / 摘要 / 分类 / 标签 / 正文）、组合筛选、`?q=&tag=` URL 同步，以及 `/` 聚焦、`Esc` 清空快捷键。
- **文章页**：自动目录、阅读进度条、移动端 Bottom Sheet 目录、代码块明暗双主题、提示块、响应式视频；正文图片按原始比例排成「等高行」画廊，点击打开灯箱可切换原始尺寸、左右翻页、`Esc` 关闭。
- **关于页 `/about/`**：由 MDX 驱动，包含个人介绍、关于本站、装备清单与联系方式卡片；首屏使用圆形头像与渐变装饰。
- **明暗模式**：默认自动——浏览器为深色时始终深色，否则本地时间 19:00–次日 07:00 自动深色；顶部按钮可固定浅色 / 深色或切回自动。首屏前完成判断，不闪烁。
- **响应式与无障碍**：适配手机 / 平板 / 桌面；键盘可操作、焦点可见、尊重 `prefers-reduced-motion`。
- **纯静态**：构建产物可直接部署到 GitHub Pages / Cloudflare Pages。

## 技术栈

- [Astro](https://astro.build/) 7（`output: 'static'`）+ `@astrojs/mdx`
- `@astrojs/markdown-remark`（unified）自定义 remark / rehype 插件
- `@material/material-color-utilities` + `sharp`：构建前从壁纸取色，生成 Material 3 Expressive 明暗两套配色
- 本地字体 `@fontsource-variable/noto-sans-sc` + `@fontsource-variable/roboto-flex`
- Material Symbols 图标（内联 SVG），无 UI 框架、无运行时依赖

## 快速开始

环境要求：Node.js ≥ 22.23.4，npm ≥ 9.6.5。

```bash
npm install
npm run dev       # 开发服务器 → http://localhost:4321
npm run build     # 取色 + 静态构建到 dist/
npm run preview   # 预览构建产物
npm run check     # Astro / TypeScript 检查
```

## 写文章

在 `src/content/posts/` 新建 `.mdx` 或 `.md` 文件，文件名即 slug（也可用 frontmatter 的 `slug` 覆盖）。

```yaml
---
title: 文章标题
published: 2026-12-16
description: 出现在列表与摘要里的一句话
category: 技术
tags: [教程, Astro]
image: /images/posts/example/cover.jpg   # 可选封面
draft: false
---
```

| 字段 | 类型 | 说明 |
| --- | --- | --- |
| `title` | string | 文章标题 |
| `published` | date | 发布日期，列表按它倒序排列 |
| `updated` | date | 可选更新日期 |
| `description` | string | 摘要 / SEO 描述 |
| `image` | string | 可选封面图，放在 `public/images/` 下 |
| `tags` | string[] | 标签，用于归档筛选与首页卡片 |
| `category` | string | 分类，显示在卡片与文章头部 |
| `draft` | boolean | `true` 时不参与构建与展示 |
| `slug` | string | 可选，自定义 URL |

正文增强：

- 独占一行的图片自动生成 `<figure>`，`alt` 作为图注；连续图片自动组成画廊；
- 图片放在 `public/images/posts/<目录>/`，构建时读取真实宽高并预留比例，加载不抖动；图片缺失时会显示占位提示；
- `> [!TIP]` / `NOTE` / `IMPORTANT` / `WARNING` / `CAUTION` 渲染为 M3 色调提示卡片；
- 正文标题自动降级为 `h2` / `h3` 并生成目录锚点；
- 外部链接新窗口打开；表格带横向滚动容器，手机上不撑破页面。

## 关于页

关于页内容在 [`src/content/pages/about.mdx`](src/content/pages/about.mdx)，可以直接用 Markdown 编辑，也提供三个 MDX 组件：

- `<SitePanel>`：深色「关于本站」面板，标签之间可写 Markdown；
- `<GearSection>`：彩色装备卡片，支持分组与 `retired: true` 退役标记；
- `<ContactSection>`：联系卡，数据来自 `src/config/profileConfig.ts` 的 `links`。

顶部标题区的 `eyebrow` / `greeting` / `name` / `subtitle` / `intro` / `description` / `chips` 在 `about.mdx` 的 frontmatter 中修改。头像与联系方式在 `src/config/profileConfig.ts` 里维护。

## 配置

可调项都在 `src/config/` 下，由 `index.ts` 统一导出；详细说明见 [`src/config/README.md`](src/config/README.md)。

| 文件 | 作用 |
| --- | --- |
| `siteConfig.ts` | 站点名、浏览器标题标语、简介、域名 `url` 与部署子路径 `base` |
| `profileConfig.ts` | 头像 `avatar`、作者 `name` / `role` / `bio`、联系卡 `links` |
| `backgroundWallpaper.ts` | 首屏文案 `homeText`、壁纸列表与轮换 `rotation` |
| `navBarConfig.ts` | 顶部导航项 |
| `themeConfig.ts` | 默认明暗模式与夜间时间段 |
| `topicsConfig.ts` | 首页三张主题卡片 |
| `wallpaperSources.json` | 壁纸 id / 名称 / 原图文件名（前端与取色脚本共用） |

```ts
// src/config/themeConfig.ts —— 自动明暗规则
export const themeConfig = {
  defaultMode: 'auto', // auto | light | dark
  time: { enable: true, darkStart: 19, darkEnd: 7 }, // 本地时间，可跨午夜
};
```

自动模式下优先级：**浏览器暗色 > 按时间切换**；顶部按钮按「自动 → 固定浅色 → 固定深色 → 自动」循环，手动选择保存在 `localStorage`，优先于自动规则。

## 壁纸与取色

三张壁纸位于 `public/images/wallpapers/{garden,tomato,field}.jpg`。`scripts/extract-palette.mjs` 读取壁纸和 `wallpaperSources.json`，用 `QuantizerCelebi + Score + SchemeExpressive` 生成亮 / 暗两套 Material 3 配色，输出：

- `src/styles/palette.css`：按 `data-wallpaper` / `data-theme` 切换的 CSS 变量
- `src/data/palette.json`：取色记录与完整配色（也用在前端 `theme-color` 等）

`npm run build` 会自动先执行 `npm run palette`。替换现有壁纸时直接覆盖同名文件后运行 `npm run palette`；新增壁纸则需要同时在 `home.css` / `global.css` 里补充对应背景规则。

## 目录结构

```text
.
├─ docs/previews/                # README 预览截图
├─ public/
│  ├─ favicon.svg / .nojekyll
│  └─ images/
│     ├─ wallpapers/             # 三张壁纸
│     └─ posts/<目录>/           # 文章图片
├─ scripts/
│  ├─ extract-palette.mjs        # 壁纸取色 → palette.css / palette.json
│  └─ deploy-pages.mjs           # 把 dist/ 发布到 gh-pages 分支
├─ src/
│  ├─ config/                    # 模块化配置 + README.md
│  ├─ content.config.ts          # 内容集合 schema
│  ├─ content/
│  │  ├─ posts/                  # 文章 MDX
│  │  └─ pages/about.mdx         # 关于页内容
│  ├─ data/palette.json          # 取色结果（自动生成）
│  ├─ layouts/BaseLayout.astro   # head、主题/壁纸初始化脚本
│  ├─ components/                # Header / Footer / Icon / Flower / ThemeToggle / PostCover / CoverSprite / about 组件
│  ├─ pages/
│  │  ├─ index.astro             # 首页
│  │  ├─ about.astro             # 关于页
│  │  └─ posts/
│  │     ├─ index.astro          # 归档页（时间线 + 标签筛选 + 搜索）
│  │     └─ [slug].astro         # 文章详情页
│  ├─ lib/                       # posts.ts / covers.ts / paths.ts
│  ├─ plugins/                   # remark / rehype 增强插件
│  ├─ scripts/                   # 封面随机化、文章图片灯箱
│  └─ styles/                    # palette / global / home / article / about / archive / cover
├─ astro.config.mjs
├─ package.json / package-lock.json / tsconfig.json
```

## 部署

### GitHub Pages

站点对应仓库 [huizzz10/huizzz10_blog](https://github.com/huizzz10/huizzz10_blog)，访问地址为 `https://huizzz10.github.io/huizzz10_blog/`。采用 **`gh-pages` 分支部署**，不依赖 GitHub Actions：

1. 本地改完后运行 `npm run deploy`：先构建 `dist/`，再由 `scripts/deploy-pages.mjs` 把它推送到 `origin` 的 `gh-pages` 分支；
2. 在仓库 **Settings → Pages** 把 Build and deployment 的 Source 选为 **Deploy from a branch**；
3. Branch 选择 `gh-pages`，目录选 `/ (root)` 并保存；
4. 等一分钟左右即可访问 `https://huizzz10.github.io/huizzz10_blog/`。

站点地址与子路径在 `src/config/siteConfig.ts`：

```ts
url: 'https://huizzz10.github.io',
base: '/huizzz10_blog',
```

`astro.config.mjs` 会自动读取 `site` 和 `base`；站内链接、图片、favicon、CSS 背景以及 canonical / OG / JSON-LD 都已通过 `src/lib/paths.ts` 的 `withBase()`、`rehype-enhance.mjs` 和 Vite 自动适配子路径。如果换成用户页 `huizzz10.github.io` 或绑定自定义域名，把 `base` 改成 `'/'`、`url` 改成对应域名即可。

### Cloudflare Pages

- Framework preset：Astro（或 None）
- Build command：`npm run build`
- Build output directory：`dist`
- Node 版本：`24`（或 ≥ 22.23.4）
- 若部署在根路径，把 `siteConfig.base` 改为 `'/'` 并设置对应的 `url`

## 常用脚本

| 命令 | 作用 |
| --- | --- |
| `npm run dev` | 启动 Astro 开发服务器 |
| `npm run build` | 取色 + 构建静态站点到 `dist/` |
| `npm run preview` | 预览 `dist/` |
| `npm run deploy` | 构建并推送 `dist/` 到 `gh-pages` 分支 |
| `npm run check` | Astro / TypeScript 检查 |
| `npm run palette` | 仅重新从壁纸取色并生成 `palette.css` / `palette.json` |

## 说明

- 部署前请确认 `src/config/siteConfig.ts` 的 `url` 和 `base` 与实际部署地址一致；
- 文章文字与照片版权归作者所有；项目使用的第三方开源依赖遵循各自许可证（Astro、Material Color Utilities、Material Symbols、Fontsource 等）。
