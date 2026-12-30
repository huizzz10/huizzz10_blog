/**
 * 主题（明暗模式）配置。
 *
 * 自动模式（defaultMode: 'auto'）下的优先级：
 *   1. 浏览器 / 系统 prefers-color-scheme: dark → 深色（浏览器优先）；
 *   2. 浏览器不是深色 → 按本地时间：在 [darkStart, darkEnd) 之间用深色，其余时间浅色；
 *   3. 顶部按钮可以手动切换「自动 → 浅色 → 深色 → 自动」，手动选择会写入 localStorage 并优先于自动规则。
 */
export interface ThemeTimeConfig {
  /** 是否启用按时间切换（仅在自动模式、且浏览器不是深色时生效） */
  enable: boolean;
  /** 深色开始时间（本地时间，0–23，支持小数如 18.5 = 18:30） */
  darkStart: number;
  /** 深色结束时间（本地时间，0–24；可小于 darkStart 表示跨午夜，如 19 → 7） */
  darkEnd: number;
}

export interface ThemeConfig {
  /** 没有手动选择时的默认模式：auto / light / dark */
  defaultMode: 'auto' | 'light' | 'dark';
  time: ThemeTimeConfig;
}

export const themeConfig: ThemeConfig = {
  defaultMode: 'auto',
  time: {
    enable: true,
    darkStart: 19,
    darkEnd: 7,
  },
};
