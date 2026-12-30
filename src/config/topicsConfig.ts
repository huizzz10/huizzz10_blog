/**
 * 首页三类主题卡片配置（技术笔记 / 生活随笔 / 读书笔记）。
 */
export interface TopicConfig {
  key: string;
  title: string;
  hint: string;
  /** Icon.astro 中已注册的图标名 */
  icon: string;
  /** 卡片配色：primary / secondary / tertiary */
  tone: 'primary' | 'secondary' | 'tertiary';
}

export const topicsConfig: TopicConfig[] = [
  {
    key: 'tech',
    title: '技术笔记',
    hint: '折腾、踩坑与想明白的瞬间',
    icon: 'code',
    tone: 'primary',
  },
  {
    key: 'life',
    title: '生活随笔',
    hint: '日常、远行和突然的感慨',
    icon: 'flight_takeoff',
    tone: 'secondary',
  },
  {
    key: 'reading',
    title: '读书笔记',
    hint: '看过的世界与留下来的句子',
    icon: 'menu_book',
    tone: 'tertiary',
  },
];
