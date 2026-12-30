// 配置索引文件 - 统一导出所有配置（参考 Firefly 的 src/config/index.ts）
// 组件里可以这样导入：
//   import { siteConfig, profileConfig, backgroundWallpaper } from '../config';

export { backgroundWallpaper } from './backgroundWallpaper';
export type { BackgroundWallpaperConfig, WallpaperItem } from './backgroundWallpaper';
export { navBarConfig } from './navBarConfig';
export type { NavBarConfig, NavLink } from './navBarConfig';
export { profileConfig } from './profileConfig';
export type { ProfileConfig, ProfileLink } from './profileConfig';
export { siteConfig } from './siteConfig';
export type { SiteConfig } from './siteConfig';
export { themeConfig } from './themeConfig';
export type { ThemeConfig, ThemeTimeConfig } from './themeConfig';
export { topicsConfig } from './topicsConfig';
export type { TopicConfig } from './topicsConfig';
