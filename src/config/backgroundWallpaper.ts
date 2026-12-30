/**
 * 壁纸与首屏文案配置（参考 Firefly 的 src/config/backgroundWallpaper.ts）。
 *
 * 壁纸列表的 id / name / 原图来源统一记录在 wallpaperSources.json，
 * 供 scripts/import-wallpapers.mjs 与 scripts/extract-palette.mjs 读取，
 * 保证「图片导入、取色、前端轮换」三处始终一致。
 */
import wallpaperSources from './wallpaperSources.json';

export interface WallpaperItem {
  id: string;
  name: string;
  /** 站点实际加载的压缩后壁纸路径 */
  file: string;
  /** 博客计划/壁纸/ 里的原图文件名 */
  source: string;
}

export interface BackgroundWallpaperConfig {
  wallpapers: WallpaperItem[];
  rotation: {
    /** 是否开启「每次新进入博客自动轮换下一张」；关闭后固定第一张，页脚按钮仍可手动切换 */
    enable: boolean;
    /** 自动轮换顺序：填 wallpapers 里的 id */
    order: string[];
  };
  homeText: {
    /** 是否显示首屏大标题区 */
    enable: boolean;
    /** 大标题上方的小字（后面会自动接上 · 建站年份） */
    eyebrow: string;
    /** 首屏大标题：每一项一行；最后一行自动带渐变和手绘下划线 */
    title: string[];
    /** 标题下方的导语 */
    lead: string;
    /** 主按钮：href 填 'latest' 会自动指向最新文章，也可以写具体路径 */
    primaryAction: { label: string; href: string };
    /** 次按钮：icon 用 Icon.astro 中已注册的图标名 */
    secondaryAction: { label: string; icon: string; href: string };
    /** 右下角「最近更新」浮卡的标题前缀 */
    latestLabel: string;
    /** 右上角旋转刊头贴纸上的环形文字 */
    stamp: string;
  };
}

export const backgroundWallpaper: BackgroundWallpaperConfig = {
  wallpapers: wallpaperSources.map((item) => ({
    id: item.id,
    name: item.name,
    file: `/images/wallpapers/${item.id}.jpg`,
    source: item.source,
  })),
  rotation: {
    enable: true,
    order: wallpaperSources.map((item) => item.id),
  },
  homeText: {
    enable: true,
    eyebrow: 'Vol. 01 · 冬日刊',
    // 想换标题直接改这里：数组每一项一行，最后一行是渐变强调行
    title: ['我只想回到那个美丽世界里，', '找自己！'],
    lead: '技术笔记、生活随笔与读书笔记，一个普通人生活的痕迹。',
    primaryAction: { label: '读最新一篇', href: 'latest' },
    secondaryAction: { label: '关于我', icon: 'arrow_forward', href: '/about/' },
    latestLabel: '最近更新',
    stamp: 'huizzz10 · VOL.01 · WINTER 2026 ·',
  },
};
