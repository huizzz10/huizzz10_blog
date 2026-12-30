# 配置说明

参考 Firefly 的模块化配置方式，站点可调项都放在 `src/config/` 下，`index.ts` 统一导出。

```text
src/config/
├── index.ts               # 统一导出（import { siteConfig, profileConfig } from '../config'）
├── siteConfig.ts          # 站点基础信息：名称、标语、简介、建站年份、域名 url 与部署子路径 base
├── profileConfig.ts       # 个人资料：头像 avatar + name / role / bio + 关于页「联系我」卡片 links
├── backgroundWallpaper.ts # 壁纸轮换 + 首屏文案 homeText（标题、导语、按钮、刊头、浮卡）
├── navBarConfig.ts        # 顶部导航（名称、图标、链接、在哪种页面高亮；「文章」指向 /posts/ 归档页）
├── themeConfig.ts         # 明暗模式：默认模式 + 自动模式的夜间时间段（浏览器暗色优先）
├── topicsConfig.ts        # 首页三类主题卡片
├── wallpaperSources.json  # 三张壁纸的 id / 名称 / 原图文件名（前端与脚本共用）
└── README.md
```

## 常用修改

| 想改什么 | 改哪个文件 |
| --- | --- |
| 站点名、浏览器标题标语、简介、域名 `url` 与部署子路径 `base` | `siteConfig.ts` |
| 关于页首屏头像（网页图片 URL 或本地路径）、文章署名、关于页联系方式 | `profileConfig.ts` |
| 首屏大标题「悟已往之不谏，/ 知来者之可追」、导语、按钮、右上角刊头、最近更新浮卡 | `backgroundWallpaper.ts` 的 `homeText` |
| 壁纸轮换开关、顺序、壁纸列表 | `backgroundWallpaper.ts` 的 `rotation` / `wallpapers` |
| 顶部导航项（首页 / 文章归档 `/posts/` / 关于） | `navBarConfig.ts` |
| 明暗模式（浏览器优先 + 按时间自动切换、夜间时间段） | `themeConfig.ts` |
| 首页三张主题卡（技术笔记 / 生活随笔 / 读书笔记） | `topicsConfig.ts` |

## 示例

```ts
import { siteConfig, profileConfig, backgroundWallpaper } from '../config';
```

```ts
// backgroundWallpaper.ts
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

```ts
// themeConfig.ts
export const themeConfig = {
  defaultMode: 'auto', // auto：浏览器暗色优先，否则按时间；也可以固定 'light' / 'dark'
  time: { enable: true, darkStart: 19, darkEnd: 7 }, // 本地时间，支持跨午夜
};
```

## 注意

- `wallpaperSources.json` 的顺序就是壁纸导入、取色和轮换的默认顺序；增删壁纸时运行 `npm run wallpapers:import && npm run palette` 重新生成配色（`npm run build` 会自动跑取色）；
- 关于页的正文与装备清单仍在 `src/content/pages/about.mdx` 用 MDX 编辑，其中「联系我」卡片已改为读取 `profileConfig.links`；
- 归档页 `/posts/` 的文章、标签与搜索索引直接来自 `src/content/posts/` 的 frontmatter / 正文，不需要在配置里维护；`navBarConfig.ts` 的「文章」项 `href: '/posts/'`、`activeOn: 'post'` 同时控制归档页和文章详情页的导航高亮；
- 明暗模式自动规则：手动选择的模式 > 自动模式；自动模式里浏览器 `prefers-color-scheme: dark` > 按时间切换；顶部按钮按「自动 → 浅色 → 深色 → 自动」循环；
- 配色由壁纸自动取色生成（`src/styles/palette.css`），不需要手动写颜色。
