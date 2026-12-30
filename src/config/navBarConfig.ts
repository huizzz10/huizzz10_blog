/**
 * 顶部导航配置（参考 Firefly 的 src/config/navBarConfig.ts）。
 * activeOn：在哪种页面上高亮；activeHref：激活时使用的锚点（可选）；
 * homeHref：在首页点击时使用的同页锚点（可选）。
 */
export interface NavLink {
  name: string;
  icon: string;
  href: string;
  activeOn?: 'home' | 'post' | 'about';
  activeHref?: string;
  homeHref?: string;
}

export interface NavBarConfig {
  links: NavLink[];
}

export const navBarConfig: NavBarConfig = {
  links: [
    { name: '首页', icon: 'home', href: '/', activeOn: 'home' },
    {
      name: '文章',
      icon: 'auto_stories',
      href: '/posts/',
      activeOn: 'post',
    },
    { name: '关于', icon: 'person', href: '/about/', activeOn: 'about' },
  ],
};
