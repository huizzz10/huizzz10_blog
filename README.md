# huizzz10 · 个人博客

> 我只想回到那个美丽世界里，找自己！

技术笔记 + 生活随笔 + 读书笔记。一个 **Material 3 Expressive** 风格的纯静态个人博客：用 Markdown / MDX 写作，主题配色由壁纸在构建前取色生成，不依赖任何后端服务。

![首页桌面端](docs/previews/home-desktop.jpg)

| 花园（默认） | 番茄与暖阳 | 金色麦田 |
| --- | --- | --- |
| ![花园](docs/previews/home-garden.jpg) | ![番茄与暖阳](docs/previews/home-tomato.jpg) | ![金色麦田](docs/previews/home-field.jpg) |

| 文章列表（主题色封面） | 关于页 | 文章正文与目录 |
| --- | --- | --- |
| ![文章列表](docs/previews/home-list.jpg) | ![关于页](docs/previews/about-desktop.jpg) | ![文章正文](docs/previews/post-body.jpg) |

| 文章归档（桌面端） | 标签筛选 + 搜索 | 手机归档页 |
| --- | --- | --- |
| ![文章归档](docs/previews/archive-desktop.jpg) | ![归档筛选](docs/previews/archive-filter.jpg) | ![手机归档页](docs/previews/archive-mobile.jpg) |

| 文章图片画廊 | 图片放大灯箱 |
| --- | --- |
| ![文章图片画廊](docs/previews/post-gallery.jpg) | ![图片放大灯箱](docs/previews/post-lightbox.jpg) |

| 手机首页 | 手机关于页 | 手机目录 Bottom Sheet |
| --- | --- | --- |
| ![手机首页](docs/previews/home-mobile.jpg) | ![手机关于页](docs/previews/about-mobile.jpg) | ![手机目录](docs/previews/post-mobile-toc.jpg) |

更多截图见 [`docs/previews/`](docs/previews/)（含暗色主题、三张壁纸的桌面/手机效果、关于页装备与联系方式、归档页空状态、文章图片灯箱等）。

---

## 当前进度

**第一阶段（项目骨架）** 已按 [`博客计划/博客计划书.md`](博客计划/博客计划书.md) 完成：首页 + 示例文章详情页、壁纸取色、Material 3 Expressive 明暗主题、本地预览与移动端适配。

**第二阶段（内容迁移）**：已从 `博客计划/迁移内容/` 迁入 **14 篇文章正文**、**`/about/` 关于页**，并把文章引用的 **87 张图片**压缩迁入 `public/images/posts/`（约 256.6 MB → 19.1 MB）。原始文件仍在 `博客计划/迁移内容/` 保持不动。

**壁纸轮换**：首屏壁纸会在每次新进入博客时按 **花园 → 番茄与暖阳 → 金色麦田** 自动轮换，每张壁纸都有独立的 Material 3 Expressive 明暗配色；页脚取色卡片上的刷新按钮也可以手动换下一张。

| 项目 | 状态 | 说明 |
| --- | --- | --- |
| 首页文章列表 | ✅ | 共 14 篇，俄罗斯方块式平铺：2×2 / 2×1 / 1×2 / 1×1 四种块，桌面 4 列刚好铺满 4×6 无空洞；手机 2 列、小块拉通整行 |
| 文章详情页 | ✅ | 14 篇全部生成 `/posts/<slug>/`，正文、目录、日期、标签、阅读进度、移动端 Bottom Sheet 目录齐全 |
| 文章归档页 | ✅ | `/posts/`：顶部归档 Hero + 统计，桌面左侧吸顶筛选卡、右侧按年份时间线；支持实时搜索、标签筛选（可组合）、空状态、`?q=&tag=` URL 同步与 `/`、`Esc` 快捷键 |
| 关于页 | ✅ | `/about/`：由 `src/content/pages/about.mdx` 驱动，包含个人介绍、关于本站、装备清单、联系方式 |
| 图片迁移与压缩 | ✅ | 87 张被引用的图片已压缩到 `public/images/posts/`（最长边 1600px，约 19.1 MB）；未被引用的 6 张留在原目录；文章页占位块数量为 0 |
| 壁纸轮换与动态取色 | ✅ | 三张壁纸各自生成亮/暗两套配色；新访问自动轮换，同一会话内跨页面保持；页脚按钮可手动切换 |
| 《心情不太好》 | ⏸ 暂不迁移 | 原稿带 `password` 字段，按约定先不公开；`2026?!!.mdx`、`年末总结.mdx` 两篇空稿也未迁入 |
| 评论 / RSS | ⬜ 后续阶段 | 计划书里属于后续功能，目前导航没有放死链；归档页与搜索已完成 |

| 第一阶段验收标准 | 状态 | 说明 |
| --- | --- | --- |
| 本地 `npm run dev` 能打开首页 | ✅ | 默认 `http://localhost:4321` |
| 首页能看到示例文章标题和日期 | ✅ | 卡片式文章列表，展示标题、日期、分类、标签、预计阅读时间 |
| 点击标题进入文章详情页并渲染 Markdown 正文 | ✅ | 整张卡片可点；正文、目录、发布日期、标签齐全 |
| 手机宽度下布局不崩 | ✅ | 实测 320 / 360 / 390 / 430 / 520 / 560 / 768 / 1024 / 1280 / 1440 / 1920px 均无横向溢出 |

---

## 快速开始

环境要求：Node.js ≥ 22.23.4（Astro 7 的要求；开发时使用 24.24.0），npm ≥ 9.6.5。

```bash
npm install
npm run dev       # 开发预览 → http://localhost:4321
npm run build     # 先取色，再静态构建到 dist/
npm run preview   # 预览构建产物
npm run check     # Astro / TypeScript 类型检查
```

> 正常执行 `npm install` 即可；请确保 devDependencies 也被安装（`npm run check` 需要 `@astrojs/check`、`typescript`），站点构建所需的依赖都已在 `dependencies` 中。

## 技术栈

- **Astro 7**（`output: 'static'`）+ **`@astrojs/mdx`**：Markdown / MDX 内容集合；静态产物可直接部署到 GitHub Pages、Cloudflare Pages。
- **unified**（`@astrojs/markdown-remark`）：用 remark / rehype 插件处理提示块、图片画廊、外链与标题层级。
- **本地字体**：`@fontsource-variable/noto-sans-sc` + `@fontsource-variable/roboto-flex`，不依赖 Google Fonts CDN。
- **图标**：`@material-symbols/svg-600`，构建时内联为 SVG，无图标字体体积。
- **配色**：`@material/material-color-utilities` + `sharp`，构建前从壁纸取色，生成 Material 3 `SchemeExpressive` 明暗两套令牌。
- **零 UI 框架、零后端**：交互全部是原生 CSS / 少量 TypeScript 脚本。

## 配置文件（参考 Firefly）

参考 [Firefly](https://github.com/CuteLeaf/Firefly) 的模块化配置方式，站点可调项拆到 `src/config/` 下，由 `index.ts` 统一导出；详细说明见 [`src/config/README.md`](src/config/README.md)。

| 文件 | 负责内容 |
| --- | --- |
| `siteConfig.ts` | 站点名、浏览器标签页标语、简介、建站年份、站点域名 `url` 与部署子路径 `base`（`astro.config.mjs` 自动读取） |
| `profileConfig.ts` | 作者头像 `avatar`、`name` / `role` / `bio`，以及关于页「联系我」卡片 `links`（Bilibili / Steam / GitHub / Email / Telegram） |
| `backgroundWallpaper.ts` | 首屏文案 `homeText`（标题、导语、按钮、刊头、最近更新浮卡）+ 壁纸列表与轮换 `rotation` |
| `navBarConfig.ts` | 顶部导航项（名称、图标、链接、高亮规则） |
| `themeConfig.ts` | 明暗模式：默认模式、自动模式下的夜间时间段（浏览器暗色优先） |
| `topicsConfig.ts` | 首页三张主题卡（技术笔记 / 生活随笔 / 读书笔记） |
| `wallpaperSources.json` | 三张壁纸的 id / 名称 / 原图文件名；前端、导入脚本、取色脚本共用这一份清单 |

首屏文案现在写在 `backgroundWallpaper.ts` 的 `homeText` 里：

```ts
homeText: {
  enable: true,
  eyebrow: 'Vol. 01 · 冬日刊',
  title: ['我只想回到那个美丽世界里，', '找自己！'], // 每项一行，最后一行带渐变和下划线
  lead: '技术笔记、生活随笔与读书笔记，一个普通人生活的痕迹。',
  primaryAction: { label: '读最新一篇', href: 'latest' },
  secondaryAction: { label: '关于我', icon: 'arrow_forward', href: '/about/' },
  latestLabel: '最近更新',
  stamp: 'huizzz10 · VOL.01 · WINTER 2026 ·',
},
```

## 目录结构

```text
myblog/
├─ 博客计划/                    # 原始需求与参考稿（保持不动）
│  ├─ 博客计划书.md
│  ├─ 参考.mdx
│  ├─ 壁纸/                     # 新壁纸原图（garden / tomato / field）
│  └─ 迁移内容/                 # 旧博客内容（posts / spec / picture，原始文件保持不动）
├─ public/
│  ├─ favicon.svg / .nojekyll
│  └─ images/
│     ├─ wallpapers/           # 站点壁纸：garden.jpg / tomato.jpg / field.jpg
│     ├─ wallpaper.jpg         # 默认壁纸兜底（= garden）与 OG 图
│     └─ posts/<目录>/          # 已迁移的 87 张文章图片（wuhan / moondrop / openwrt_1st ...）
├─ design/                     # 壁纸、封面的 SVG 源文件（由脚本生成）
├─ docs/previews/              # README 用截图
├─ scripts/
│  ├─ import-wallpapers.mjs    # 压缩 博客计划/壁纸/ 原图 → public/images/wallpapers/
│  ├─ extract-palette.mjs      # 三张壁纸取色 → palette.css / palette.json
│  ├─ migrate-images.mjs       # 压缩并迁入文章引用的 87 张图片
│  ├─ migrate-content.mjs      # 迁移 14 篇文章（正文 / frontmatter / 图片路径）
│  ├─ generate-assets.mjs      # 旧版占位素材与封面生成脚本（保留备查）
│  ├─ sync-sample.mjs          # 同步参考稿 → 内容集合（保留的旧脚本）
│  └─ lib/markdown-normalize.mjs
├─ src/
│  ├─ config/                  # 模块化配置（参考 Firefly 的 src/config）
│  │  ├─ index.ts              # 统一导出：import { siteConfig, profileConfig } from '../config'
│  │  ├─ siteConfig.ts         # 站点名 / 浏览器标题标语 / 简介 / 域名 url + 部署子路径 base
│  │  ├─ profileConfig.ts      # 个人资料（name / role / bio）+ 联系卡 links
│  │  ├─ backgroundWallpaper.ts# 首屏文案 homeText + 壁纸轮换 rotation
│  │  ├─ navBarConfig.ts       # 顶部导航
│  │  ├─ themeConfig.ts        # 明暗模式：浏览器优先 + 按时间自动切换
│  │  ├─ topicsConfig.ts       # 首页三类主题卡片
│  │  ├─ wallpaperSources.json # 三张壁纸的 id / 名称 / 原图（前端与脚本共用）
│  │  └─ README.md             # 配置说明
│  ├─ content.config.ts        # 文章集合与 frontmatter schema
│  ├─ content/posts/           # 已迁移的 14 篇 MDX（文件名 = slug）
│  ├─ content/pages/about.mdx  # 关于页内容（MDX，可自由编辑）
│  ├─ data/palette.json        # 三张壁纸的取色记录与完整配色（自动生成）
│  ├─ layouts/BaseLayout.astro # <head>、主题初始化、主题切换脚本
│  ├─ components/              # Header / Footer / Icon / Flower / ThemeToggle / PostCover / CoverSprite
│  │  └─ about/                # 关于页的 MDX 组件：SitePanel / GearSection / ContactSection
│  ├─ scripts/
│  │  ├─ cover-randomizer.ts   # 无图封面每次进入首页时随机换色调与图案
│  │  └─ article-images.ts     # 文章图片等高行画廊 + 点击放大灯箱
│  ├─ pages/
│  │  ├─ index.astro           # 首页
│  │  ├─ about.astro           # 关于页版式（渲染 pages/about.mdx）
│  │  └─ posts/
│  │     ├─ index.astro        # 文章归档页：时间线 + 标签筛选 + 搜索
│  │     └─ [slug].astro       # 文章详情页 + 目录 + 移动端交互
│  ├─ plugins/
│  │  ├─ remark-block-images.mjs   # 行首/行尾图片拆成独立段落
│  │  ├─ remark-callouts.mjs       # > [!TIP] 提示块
│  │  └─ rehype-enhance.mjs        # 标题降级、图片 figure/画廊、缺图占位、外链、表格
│  ├─ lib/
│  │  ├─ posts.ts              # 文章查询、日期、阅读时间
│  │  ├─ paths.ts              # withBase / absoluteUrl：部署子路径适配
│  │  └─ covers.ts             # 无图封面的色调 / 图案选择
│  └─ styles/
│     ├─ palette.css           # 自动生成：三张壁纸 × 明暗两套 M3 颜色令牌
│     ├─ global.css            # 设计令牌、基础样式、顶栏/页脚/按钮
│     ├─ home.css              # 首页
│     ├─ cover.css             # 无图文章封面（M3 色调 + 几何图案）
│     ├─ article.css           # 文章详情页
│     ├─ about.css             # 关于页
│     └─ archive.css           # 文章归档页（时间线 + 搜索 + 标签筛选）
└─ astro.config.mjs / package.json / tsconfig.json
```

---

## 写文章

把 `.md` 或 `.mdx` 文件放进 `src/content/posts/`，frontmatter 与参考稿保持一致：

```yaml
---
title: 在武汉的第一场雪前去见了墨小菊
published: 2026-12-16
description: 《三色绘恋》圣地巡礼
image: /images/posts/wuhan/墨小菊.jpg
tags: [旅行日记]
category: 游记
draft: false
slug: tricolor-lovestory
---
```

| 字段 | 类型 | 说明 |
| --- | --- | --- |
| `title` | string | 必填，文章标题 |
| `published` | date | 必填，发布日期，显示为「2026年12月16日」 |
| `description` | string | 摘要，首页卡片与详情页导语使用 |
| `image` | string | 封面图路径（`public/` 下的绝对路径，如 `/images/...`） |
| `tags` | string[] | 标签 |
| `category` | string | 分类，如「游记」「技术」 |
| `draft` | boolean | `true` 时不进入首页与构建 |
| `slug` | string | 可选，文章 URL 片段；不写则用文件名。详情页地址为 `/posts/<slug>/` |
| `updated` | date | 可选，预留的更新日期 |

正文支持 GFM 和这些增强：

- **提示块**：`> [!TIP] 标题`、`NOTE` / `IMPORTANT` / `WARNING` / `CAUTION`，渲染成 M3 色调卡片。
- **图片**：
  - 独占一行的图片 → `<figure>`，`alt` 作为图注；
  - 构建时读取本地图片真实宽高，写进 `width` / `height` 与 `--ar`，图片加载前就按比例占好位置，不会抖动；
  - 连续多张独占一行的图片 → 自动合并成 `.post-gallery` 画廊：按「等高行」排版，同一行图片高度一致、宽度按各自比例分配并铺满整行，横图与竖图混排也能对齐图注；自动用动态规划分行，避免最后一行出现孤图；手机端全是横图 / 方图时单图占满一行，照片流自动多列；
  - 点击任意正文图片打开灯箱：支持点击图片放大到原始尺寸 / 还原、左右切换、`Esc` 关闭、方向键翻页、键盘焦点管理与焦点归还；
  - 夹在句子中间的图片保持行内，不会拆散段落。
- **标题**：正文里的 `#`、`##` 会降级为 `h2`、`h3`（全页只有一个 `h1`），并自动生成目录锚点。
- **外链**：`http(s)` 链接自动新窗口打开，并带外链小图标。
- **代码 / 表格**：代码块用 Shiki 明暗双主题；表格外包横向滚动容器，手机上不撑破页面。

## 内容迁移与文章图片

`npm run content:migrate` 会把 `博客计划/迁移内容/posts/` 里的文章迁入 `src/content/posts/`，**原始文件保持不动**。当前共迁入 **14 篇**：

| 日期 | 文件（= slug） | 文章 | 图片情况 |
| --- | --- | --- | --- |
| 2026-12-16 | `tricolor-lovestory.mdx` | 在武汉的第一场雪前去见了墨小菊 | 45 张，已迁入 |
| 2026-11-13 | `my-fish.mdx` | 养大肥鱼教程 | 2 张，已迁入 |
| 2026-10-29 / 10-27 / 10-25 | `26-10` / `audio-store` / `11th-robot` | 月度总结、探店、机器人比赛 | 0 / 19 / 3 张 |
| 2026-09-29 / 09-11 | `26-09` / `arduino-code-manual` | 月度总结、Arduino 手册 | 无图 |
| 2026-08-08 / 08-07 / 08-06 | `aosp-build` / `openwrt-2nd` / `fix-conflict` | 类原生编译、N1 盒子、Git 分支冲突 | 无图 |
| 2026-07-18 / 06-23 / 06-07 / 05-10 | `sing-box-proxy` / `university-2years` / `openwrt-1st` / `how-to-build-firefly` | 代理搭建、大学反思、OpenWrt、博客搭建 | 3 / 0 / 14 / 1 张 |

迁移时做了这些处理：

1. 文件名按 slug 规范化为英文；frontmatter 字段保持原样；
2. 图片路径从 `../picture/**` 改写为 `/images/posts/**`，保留 alt 与 title；
3. `image: api`（旧站无效封面）字段被删除，首页卡片和文章页改用主题色文字封面 / 无封面布局；
4. `tags: [AI，教程]` 的中文逗号修正为 `[AI, 教程]`；
5. 旧的 Bilibili `<iframe>` 包进响应式 16:9 的 `.video-embed` 容器（共 3 篇：`openwrt-1st`、`openwrt-2nd`、`how-to-build-firefly`）；
6. 独占一行的图片前后补空行，便于自动生成 figure / 画廊。

**暂不迁移：**

- `steam作业3.mdx`（《心情不太好》）：带 `password` 的私密随笔，先搁置；
- `2026?!!.mdx`：只有空标题的占位稿；
- `年末总结.mdx`：`draft: true` 的空稿。

### 文章图片：已迁入 87 张

`npm run images:migrate` 会扫描 14 篇文章里实际引用的 `/images/posts/**` 路径，从 `博客计划/迁移内容/picture/` 读取原图并输出到 `public/images/posts/<目录>/<原文件名>`：

- 照片（jpg / jpeg）：按 EXIF 自动旋转，最长边限制到 1600px，JPEG q82 渐进式压缩；
- 截图（png）：保持 PNG，宽度限制到 1600px，最高压缩级别；
- 本次共 87 张（`wuhan` 45、`moondrop` 19、`openwrt_1st` 14、`change2sing-box` 3、`robot` 3、`my_fish` 2、`blogbuild` 1），体积约 **256.6 MB → 19.1 MB**；
- 未被引用的 6 张（`moondrop/blessing3.jpeg`、`wuhan/中心百货.jpg`、`wuhan/公园一角2.jpg`、`wuhan/店内一角0.jpg`、`wuhan/店内一角1.jpg`、`wuhan/汉口火车站.jpg`）没有迁入，仍留在原目录；
- 图片 `alt` 作为图注；同一段连续图片自动组画廊，采用**按真实比例排的等高行（justified rows）**：同一行图片等高、按比例分配宽度并铺满整行，横图 / 竖图混排时图注也对齐，竖图 / 方图不会被裁掉；最后一行自动避开孤图（必要时居中并限高），手机全横图截图单图占满一行；单张图片按宽高比限高 640px（手机 540px），窄图 / 长截图按原尺寸显示不会被拉糊；
- 所有正文图片都可以点击打开灯箱放大查看（`src/scripts/article-images.ts`）：长条截图、小字终端截图可以切到原始像素尺寸滚动查看，支持左右键切换、`Esc` 关闭与键盘聚焦；
- 封面：`tricolor-lovestory` 使用真实的 `墨小菊.jpg`（文章页封面改为 16:9 框），其余文章继续不设封面，由首页的主题色砖块 / 文字卡片承接。

`rehype-enhance.mjs` 仍保留「缺图占位」兜底：以后新增文章如果图片还没放进 `public/images/posts/...`，会自动渲染「图片待迁移」块而不是坏图标；把图片放进去后占位块自动变成真实图片，不需要改 MDX。

> ⚠️ `npm run content:migrate` 会重新覆盖 14 篇迁移生成的 MDX，手动改过文章再运行前请先备份；`npm run images:migrate` 会重新压缩并覆盖 `public/images/posts/` 下对应的 87 张图；`npm run assets` 是旧版占位素材生成脚本（会重新生成 `wuhan` 占位图），现在一般不需要再运行。

`关于页` 的内容参考 `迁移内容/spec/about.md` 整理到了 [`src/content/pages/about.mdx`](src/content/pages/about.mdx)：保留了自我介绍、设备清单（分组展示，退役设备用删除线标注）；联系方式（Bilibili / Steam / GitHub / Email / Telegram）统一在 `src/config/profileConfig.ts` 的 `links` 里维护，由关于页的 `<ContactSection items={profileConfig.links} />` 渲染。旧模板 Firefly / Fuwari 的推广段落与残留的合并冲突标记没有搬过来，「关于本站」改成了现在这套 Astro + Material 3 Expressive 博客的说明。

关于页首屏卡片右侧的头像来自 `src/config/profileConfig.ts` 的 `avatar`，默认用 GitHub 头像网页地址 `https://avatars.githubusercontent.com/u/204807209?v=4`；也可以换成 `public/` 下的本地图片路径（如 `/images/avatar.jpg`），留空则回退成原来的花朵装饰。

## 编辑关于页（MDX）

关于页 = **`src/content/pages/about.mdx`（内容）** + `src/pages/about.astro`（只负责版式）。深色「关于本站」面板、彩色装备卡、联系卡的效果都保留，内容全部在 MDX 里编辑，保存后热更新。

### frontmatter：顶部标题区

| 字段 | 说明 |
| --- | --- |
| `eyebrow` | 标题上方的小字，如 `About · 关于我` |
| `greeting` + `name` | 大标题分两行显示（`greeting` 普通色，`name` 渐变色）；也可以只写 `title` 显示单行标题 |
| `subtitle` | 大标题下的一句简介 |
| `intro` | 简介下方的一小段正文 |
| `description` | 页面 `<meta description>`，用于 SEO / 分享 |
| `chips` | 简介下方的兴趣标签，每项 `{ label, icon, tone }`；`tone` 可选 `primary` / `secondary` / `tertiary`，`icon` 用 `Icon.astro` 里已有的图标名 |

### 正文：三个 MDX 组件 + Markdown

文件开头已经导入了 `components/about/` 下的三个组件：

```mdx
import SitePanel from '../../components/about/SitePanel.astro';
import GearSection from '../../components/about/GearSection.astro';
import ContactSection from '../../components/about/ContactSection.astro';
import { profileConfig } from '../../config';
```

**1. `<SitePanel>`：深色「关于本站」面板**

- 属性：`eyebrow`、`title`、`panelTitle`、`sign`、`facts`；
- **组件标签之间可以写普通 Markdown 段落**（支持 `**粗体**`、`[链接](https://...)`），会显示在面板左侧；
- `facts` 是右侧的三张说明卡片：`{ icon, title, text }`。

**2. `<GearSection>`：彩色装备卡片**

- `groups` 里每一项是一张卡片：`{ title, icon, tone, wide?, items }`；
- `items` 可以直接写字符串，或写 `{ name: '设备名', retired: true }` 表示已退役（自动变灰、加删除线和「退役」标签）；
- `tone` 可选 `primary` / `secondary` / `tertiary`；`wide: true` 让该卡片占满整行（比如现在的「音频」卡）；
- `icon` 用 `Icon.astro` 里已有的图标名，如 `computer`、`mobile_2`、`router`、`watch`、`headphones`（另有 `github`、`telegram`、`mail` 等品牌 / 联系图标）。

例如在「手机」里加一台设备、或把旧设备标成退役：

```mdx
{
  title: '手机',
  icon: 'mobile_2',
  tone: 'secondary',
  items: [
    'HONOR Magic6Pro',
    'OnePlus 6 (uwuAOSP)',
    '新设备名称',
    { name: 'HUAWEI nova7', retired: true },
  ],
},
```

**3. `<ContactSection>`：联系方式卡片**

- 卡片数据来自 `src/config/profileConfig.ts` 的 `links`，MDX 里写成 `items={profileConfig.links}` 即可；
- 每一项是 `{ name, value, url, icon, tone, external? }`（也兼容 `{ label, value, href, ... }` 写法）；
- `external: true` 会在新窗口打开（Bilibili / Steam / GitHub / Telegram），`mailto:` 邮箱不用设；
- **组件标签之间可以写 Markdown 引导语**，显示在卡片上方；卡片数量变化时会自动排成 3 列 / 2 列居中。

想改联系方式或增删社交链接，编辑 `src/config/profileConfig.ts` 的 `links`：

```ts
{
  name: 'GitHub',
  value: 'huizzz10',
  url: 'https://github.com/huizzz10',
  icon: 'github',
  tone: 'tertiary',
  external: true,
},
```

### 编辑小贴士

- 只改文案：直接改 frontmatter、组件标签之间的 Markdown、或数组里的字符串；
- 组件标签之间的 Markdown 段落**上下各留一个空行**（MDX 语法要求），否则可能被当成普通文本；
- 想加 / 删一整块内容：复制或删除对应的 `<SitePanel>` / `<GearSection>` / `<ContactSection>` 标签即可（联系卡列表在 `profileConfig.ts` 里增删）；
- 想改外观才需要动 `src/styles/about.css` 和 `src/components/about/*.astro`；`src/pages/about.astro` 只负责整页骨架（标题区、正文插槽、结尾卡片）；
- `博客计划/迁移内容/spec/about.md` 只是迁移来源参考，改它不会影响页面；`npm run content:migrate` 只重写文章，也不会覆盖 `about.mdx`。

## 壁纸轮换与取色

站点内置三张壁纸，**每次新进入博客时自动轮换到下一张**（花园 → 番茄与暖阳 → 金色麦田 → 花园），每张壁纸都有独立的 Material 3 Expressive 明暗配色：

| id | 名称 | 取色源 | 亮色主色 | 暗色主色 |
| --- | --- | --- | --- | --- |
| `garden` | 花园（默认 / 兜底） | `#949b10` | `#8e4767` | `#ffb0d0` |
| `tomato` | 番茄与暖阳 | `#bd691a` | `#635497` | `#ccbdff` |
| `field` | 金色麦田 | `#a78245` | `#774e8b` | `#e6b5fa` |

### 轮换逻辑

- 首屏前内联脚本同时设置 `data-theme` 和 `data-wallpaper`，不会出现壁纸或配色的闪烁；
- **同一次访问**（同一标签页会话）里，浏览首页、关于页、文章页都保持同一张壁纸（`sessionStorage`）；
- **每次新进入博客**（新标签页 / 重新打开），按 `localStorage` 里的轮换下标切到下一张；
- 页脚「配色取自这张壁纸」卡片右上角的刷新按钮可以**手动换下一张**，会同步更新首屏背景、全站配色、页脚缩略图、色板和当前壁纸名 / 源色；
- 所有切换都只是改 `<html>` 上的 `data-wallpaper` / `data-theme`，由 CSS 变量和 CSS 背景图完成，不需要在浏览器重新计算颜色。

### 取色流程

1. `npm run wallpapers:import`：把 `博客计划/壁纸/` 里的原图压缩导入到 `public/images/wallpapers/{garden,tomato,field}.jpg`，并把 `garden.jpg` 复制为 `public/images/wallpaper.jpg` 作为兜底 / OG 图；
2. `npm run palette`（`npm run build` 会自动先跑）：`scripts/extract-palette.mjs` 逐张用 `sharp` 缩到 160×100、`QuantizerCelebi` 量化 + `Score` 打分（固定随机种子）、`SchemeExpressive` 生成亮 / 暗两套配色，写入 `src/styles/palette.css`（按 `data-wallpaper`、`data-theme` 分块）和 `src/data/palette.json`；
3. 全站所有组件都只引用 `--md-*` 变量，所以换壁纸后主色、容器色、表面色、描边色、按钮、目录高亮、关于页卡片都会一起变。

### 换 / 加壁纸

1. 把新壁纸放进 `博客计划/壁纸/`，在 `src/config/wallpaperSources.json` 里加一行（`id`、`name`、`source`，顺序就是轮换顺序；导入脚本、取色脚本和前端共用这份清单）；
2. 运行 `npm run wallpapers:import && npm run palette`（开发模式下需要再刷新页面）；
3. 首屏构图：`花园` 人物在右侧，文字在左；`番茄与暖阳`、`金色麦田` 人物在左侧，文字改到右侧并镜像遮罩、把刊头贴纸和「最近更新」浮卡移到左边，相关规则在 `src/styles/home.css` 的 `[data-wallpaper='tomato']` / `[data-wallpaper='field']` 块里；如果新壁纸人物位置不同，按同样方式补一组规则即可。壁纸上的米白按钮、珊瑚色圆点等固定色在 `global.css` 的 `--wall-*` 中，可按需微调。

### 明暗模式

- **默认自动模式**（`src/config/themeConfig.ts` 的 `defaultMode: 'auto'`），规则按优先级：
  1. **浏览器优先**：`prefers-color-scheme: dark` 时始终使用深色，不受时间影响；
  2. **按时间切换**：浏览器不是深色时，本地时间处于 `time.darkStart`–`time.darkEnd`（默认 **19:00 → 次日 07:00**）之间用深色，其余时间浅色；
  3. 页面会监听系统主题变化，并每 30 秒 / 从其他标签页回来 / bfcache 恢复时重新检查时间边界，自动切换无需刷新；
- **顶部圆形按钮**按「自动 → 固定浅色 → 固定深色 → 自动」循环，手动选择写入 `localStorage`（`huizzz10-theme-mode`）并跨页面生效，优先于自动规则；自动模式下按钮右下角有一个小圆点提示；
- 首屏前内联脚本就确定并设置好 `data-theme`，不会闪白、不会先亮后暗；没有 JS 时仍有 `prefers-color-scheme` 的 CSS 兜底；
- 配置示例：
  ```ts
  // src/config/themeConfig.ts
  export const themeConfig = {
    defaultMode: 'auto',           // auto | light | dark
    time: { enable: true, darkStart: 19, darkEnd: 7 }, // 本地时间；跨午夜自动处理
  };
  ```
- 颜色令牌全部来自 Material Color Utilities 的 `SchemeExpressive`，包括 `primary`、`secondary`、`tertiary`、`surfaceContainer*`、`inverseSurface` 等。

## 文章页交互

- 顶部 **阅读进度条** + 目录内进度百分比；
- 桌面端右侧 **吸顶目录**（按 `h2` / `h3` 缩进），滚动时高亮当前章节并自动把当前项滚进可视区；
- 手机 / 平板（≤1100px）底部居中 **悬浮胶囊工具条**：目录 + 回到顶部；目录打开为带遮罩、焦点管理、`Esc` 关闭的 Bottom Sheet；
- 点击目录项会精确滚动到悬浮顶栏下方（`scroll-padding-top: 96px`，当前章节与点击项保持一致）；
- 尊重 `prefers-reduced-motion`：关闭入场动画、平滑滚动与旋转贴纸。

## 文章归档页（`/posts/`）

顶栏「文章」现在指向独立归档页 `/posts/`（`src/pages/posts/index.astro` + `src/styles/archive.css`），文章详情页的返回按钮也改为「全部文章 /posts/」。

- **顶部归档 Hero**：标题「写过的，都在这里。」+ 统计胶囊（文章数 / 标签数 / 年份范围）+ 花瓣贴纸；沿用关于页的 tonal 渐变与大圆角。
- **桌面两栏**：左侧吸顶筛选卡（搜索框、全部标签 + 数量、结果计数、清除筛选），右侧按年份分组的时间线；每个年份显示当年篇数，每篇卡片含日期、分类 chip、阅读时间、标题、摘要、标签按钮与箭头。
- **标签分类**：点击任意标签（侧栏或卡片里的标签都可以）筛选出包含该标签的文章；再点一次已选中的标签取消，选另一个则直接切换。
- **实时搜索**：纯前端过滤，构建时把文章标题、摘要、分类、标签和去 Markdown 的正文纯文本写进卡片的 `data-search` 属性，输入即筛；多个关键词用空格分隔（AND），大小写不敏感。不需要后端，也不维护额外索引文件。
- **组合与空状态**：搜索与标签同时生效（AND）；没有结果时隐藏年份分组并显示空状态卡片，提示当前关键词 / 标签，附「清除筛选」按钮。
- **URL 同步**：筛选条件会写进地址栏 `?q=关键词&tag=标签`（`history.replaceState`），刷新、分享链接或直接打开都能恢复；未知标签会被忽略。
- **快捷键**：按 `/` 聚焦搜索框并全选，`Esc` 清空搜索与标签筛选；搜索框右侧有清空按钮。
- **响应式**：≤980px 筛选卡移到时间线上方，≤640px 日期改为卡片上方的小横排；卡片整张可点（标题链接伪元素拉伸覆盖卡片，标签按钮浮在上层，不会嵌套交互元素）。

改归档页外观：调 `src/styles/archive.css`；改文章内容 / 标签 / 摘要：改对应 `src/content/posts/*.mdx` 的 frontmatter，归档页与搜索会自动同步；顶栏链接与高亮在 `src/config/navBarConfig.ts`（「文章」项 `activeOn: 'post'`）。

## 无图文章封面

除《在武汉的第一场雪前去见了墨小菊》使用真实照片外，其余文章没有封面图，首页砖块使用与最初一致的 **Material 3 Expressive 色调封面**：`primary / secondary / tertiary` 三套容器渐变 + 右上角大尺寸装饰图案 + 左下角柔和圆形 + 左下角类别字与 `huizzz10 · 年份` 小字。

- **6 种装饰图案**：12 瓣花（最初的花朵）、8 瓣胖花、同心圆环、波浪、圆点阵列、圆润色块；图案定义在 `src/components/CoverSprite.astro`，用 `currentColor`（当前色调的 accent）与 `--pc-core`（surface 色）绘制；
- **每次进入都不同**：静态构建会按顺序渲染一套兜底封面（无 JS 也正常显示），页面加载后 `src/scripts/cover-randomizer.ts` 会重新随机每张封面的色调、图案，以及图案在左上 / 右上的位置（左侧为镜像摆放，1×1 卡片的左侧图案会降低透明度避让文字），并保证单张卡片与上次不同、相邻卡片不重复；刷新、从文章返回、浏览器前进后退（bfcache）都会重新随机；
- **尺寸适配**：2×2 大块的装饰最大，2×1 / 1×2 适当缩小，1×1 紧凑块把封面铺满整张卡片、文字直接叠在封面上；手机端按原比例缩小装饰，不换行挤压标题；
- 想改图案或增减种类：编辑 `src/components/CoverSprite.astro` 的 `<g id="pc-pattern-*">`，并在 `src/lib/covers.ts`、`src/scripts/cover-randomizer.ts` 的 `PATTERNS` 里同步名称；想换色调搭配：改 `src/styles/cover.css` 的 `.pc--tone-*`。

## 设计与样式

- 颜色：`palette.css` 自动生成，其余在 `global.css` 里扩展形状、阴影、动效令牌；
- 形状：28–52px 大圆角卡片、全圆角胶囊按钮 / 顶栏 / 标签、花瓣爆发形 Logo 与贴纸；
- 字体：标题用 `Roboto Flex Variable` + `Noto Sans SC Variable` 900 字重，正文 17.5px / 1.95 行高；
- 动效：M3 expressive 的弹簧曲线（`cubic-bezier(0.34, 1.56, 0.64, 1)`）、卡片抬升、封面缓推、旋转刊头贴纸与花瓣装饰；
- 首页文章区：4 列俄罗斯方块式平铺（`a` 2×2、`b` 2×1、`c` 1×2、`d` 1×1），有封面用封面，无封面用主题色文字封面（6 种 M3 图案每次进入随机切换），带封面的首篇用全幅叠字；文章页与首页都不再重复放「关于」区块，统一收进 `/about/`；
- 内容配色：分类 / 标签使用 primary / secondary / tertiary 色调容器；文章页末尾是 primary-container 的「感谢阅读」卡片。

改站点名 / 标语 / 简介 / 域名与部署路径：编辑 `src/config/siteConfig.ts`（`url` + `base`，`astro.config.mjs` 自动读取）；作者头像、资料与联系卡：编辑 `profileConfig.ts`；首屏标题文案与壁纸轮换：编辑 `backgroundWallpaper.ts`；顶部导航：编辑 `navBarConfig.ts`；首页三类主题卡：编辑 `topicsConfig.ts`；关于页正文与装备清单仍在 `src/content/pages/about.mdx`。

---

## 部署

`npm run build` 产出纯静态的 `dist/`（构建前会自动执行取色）。

### Cloudflare Pages（最省事，站点在根路径）

- Framework preset：**Astro**（或 None）
- Build command：`npm run build`
- Build output directory：`dist`
- Node 版本：在环境变量里设置 `NODE_VERSION=24`（或 ≥ 22.23.4）

### GitHub Pages

- 已内置 GitHub Actions 工作流 [`.github/workflows/deploy.yml`](.github/workflows/deploy.yml)：push 到 `main` 会自动 `npm ci` → `npm run build` → 部署到 GitHub Pages。
- 当前对应仓库 **`huizzz10/huizzz10`**，站点地址为 `https://huizzz10.github.io/huizzz10/`：`src/config/siteConfig.ts` 里 `url: 'https://huizzz10.github.io'`、`base: '/huizzz10'`，`astro.config.mjs` 的 `site` / `base` 自动读取这两个字段。
- 站内链接和资源已经统一适配部署子路径：Astro 组件与页面使用 `src/lib/paths.ts` 的 `withBase()`；Markdown 正文图片由 `rehype-enhance.mjs` 自动加 base；CSS 里的壁纸 `url()` 由 Vite 按 `base` 自动改写；canonical / OG / JSON-LD 由 `absoluteUrl()` 拼成绝对地址。
- 在仓库 Settings → Pages 把 Source 设为 **GitHub Actions**，push 到 `main` 即可部署；如果之后换成用户页（`huizzz10.github.io`）或绑定自定义域名，把 `siteConfig.base` 改成 `'/'`、`url` 改成对应域名即可。
- 仓库已带 `public/.nojekyll`，不会忽略 `_astro/` 目录；Node 版本在 workflow 里固定为 24（满足 `engines` 的 ≥22.23.4）。

---

## 后续路线（本期之外）

- **评论**：优先 Giscus（基于 GitHub Discussions，无后端）；在 `[slug].astro` 文末加入挂载点即可；
- **RSS / sitemap**：`@astrojs/rss` + `@astrojs/sitemap`；
- **搜索增强（可选）**：目前是纯前端子串匹配 + 空格分词，文章多了以后可以接 Pagefind 或增加拼音 / 模糊匹配；
- **上一篇 / 下一篇**、分享卡片与自动生成 OG 图；
- **《心情不太好》**：决定是否去掉密码公开，或做纯前端密码遮罩（不是真正加密）；
- **Cloudflare Pages 部署**：已带 GitHub Pages 工作流，Cloudflare Pages 可在后台关联仓库后按上面步骤配置。

## 常用脚本

| 命令 | 作用 |
| --- | --- |
| `npm run dev` | 启动 Astro 开发服务器（已关闭 Astro Dev Toolbar，界面更干净） |
| `npm run build` | 取色 + 构建静态站点到 `dist/` |
| `npm run preview` | 预览 `dist/` |
| `npm run check` | Astro / TypeScript 检查 |
| `npm run wallpapers:import` | 压缩 `博客计划/壁纸/` 三张原图到 `public/images/wallpapers/` |
| `npm run palette` | 重新为三张壁纸取色并写 `palette.css` / `palette.json` |
| `npm run images:migrate` | 压缩并迁入文章引用的 87 张图片到 `public/images/posts/` |
| `npm run content:migrate` | 从 `博客计划/迁移内容/posts/` 迁移 14 篇文章（不复制图片） |
| `npm run assets` | 旧版占位素材生成脚本（保留备查，一般不再运行） |
| `npm run content:sync` | 旧脚本：从 `博客计划/参考.mdx` 重新同步 `tricolor-lovestory.mdx` |
