/**
 * 个人资料配置（参考 Firefly 的 src/config/profileConfig.ts）。
 * - avatar：关于页首屏卡片右侧的头像，支持网页图片 URL 或 public/ 下的本地路径
 * - name / role：文章署名、页脚、关于页兜底
 * - links：关于页「联系我」卡片（顺序即显示顺序）
 */
export interface ProfileLink {
  /** 显示名称，如 GitHub / Email */
  name: string;
  /** 显示在名称下方的内容，如用户名 / 邮箱 / @账号 */
  value: string;
  /** 点击跳转地址：网页或 mailto: */
  url: string;
  /** 图标名，需在 src/components/Icon.astro 中已注册（如 github / mail / telegram / smart_display / sports_esports） */
  icon: string;
  /** 卡片配色：primary / secondary / tertiary */
  tone: 'primary' | 'secondary' | 'tertiary';
  /** 是否新窗口打开（网页类链接设为 true；mailto 不设） */
  external?: boolean;
}

export interface ProfileConfig {
  /** 头像地址：网页图片 URL（如 https://avatars.githubusercontent.com/u/204807209?v=4）或 "/images/..." 本地路径；留空则显示花朵装饰 */
  avatar: string;
  name: string;
  role: string;
  bio: string;
  links: ProfileLink[];
}

export const profileConfig: ProfileConfig = {
  avatar: 'https://avatars.githubusercontent.com/u/204807209?v=4',
  name: 'huizzz10',
  role: '未来的科学教师 · 喜欢折腾',
  bio: '你好！我是 huizzz10，一个未来的科学教师，喜欢计算机、跑步、游戏和番剧。',
  links: [
    {
      name: 'Bilibili',
      value: '空间主页',
      url: 'https://space.bilibili.com/513245485',
      icon: 'smart_display',
      tone: 'primary',
      external: true,
    },
    {
      name: 'Steam',
      value: 'huizzz10',
      url: 'https://steamcommunity.com/id/huizzz10',
      icon: 'sports_esports',
      tone: 'secondary',
      external: true,
    },
    {
      name: 'GitHub',
      value: 'huizzz10',
      url: 'https://github.com/huizzz10',
      icon: 'github',
      tone: 'tertiary',
      external: true,
    },
    {
      name: 'Email',
      value: 'dinghuiliao4@gmail.com',
      url: 'mailto:dinghuiliao4@gmail.com',
      icon: 'mail',
      tone: 'primary',
    },
    {
      name: 'Telegram',
      value: '@huizzz01',
      url: 'https://t.me/huizzz01',
      icon: 'telegram',
      tone: 'secondary',
      external: true,
    },
  ],
};
