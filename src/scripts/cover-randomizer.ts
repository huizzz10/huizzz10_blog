/**
 * 封面随机化：
 * 每次进入首页（刷新 / 新标签页 / 从文章返回）重新随机每张无图封面的色调和装饰图案。
 * 规则：每张封面都与渲染时不同；相邻卡片不重复色调与图案。
 */

const TONES = ['primary', 'secondary', 'tertiary'] as const;
const PATTERNS = ['flower', 'burst', 'rings', 'waves', 'dots', 'blobs'] as const;
const SIDES = ['left', 'right'] as const;

type Tone = (typeof TONES)[number];
type Pattern = (typeof PATTERNS)[number];

function pick<T>(items: readonly T[], avoid: readonly (T | undefined)[]): T {
  const pool = items.filter((item) => !avoid.includes(item));
  const source = pool.length > 0 ? pool : items;
  return source[Math.floor(Math.random() * source.length)];
}

function runRandomize(): void {
  const covers = [...document.querySelectorAll<HTMLElement>('.pc[data-cover]')];
  if (covers.length === 0) return;

  let prevTone: Tone | undefined;
  let prevPattern: Pattern | undefined;

  for (const cover of covers) {
    const card = cover.closest<HTMLElement>('.post-card');
    const currentTone = TONES.find((tone) => cover.classList.contains(`pc--tone-${tone}`));
    const currentPattern = PATTERNS.find((pattern) =>
      cover.classList.contains(`pc--pattern-${pattern}`),
    );
    const tone = pick(TONES, [currentTone, prevTone]);
    const pattern = pick(PATTERNS, [currentPattern, prevPattern]);
    // 左右位置独立随机（不强制交替），每次进入页面左右分布都会不一样
    const side = SIDES[Math.floor(Math.random() * SIDES.length)];

    for (const item of TONES) {
      cover.classList.remove(`pc--tone-${item}`);
      card?.classList.remove(`post-card--tone-${item}`);
    }
    cover.classList.add(`pc--tone-${tone}`);
    card?.classList.add(`post-card--tone-${tone}`);

    for (const item of PATTERNS) cover.classList.remove(`pc--pattern-${item}`);
    cover.classList.add(`pc--pattern-${pattern}`);

    for (const item of SIDES) cover.classList.remove(`pc--side-${item}`);
    cover.classList.add(`pc--side-${side}`);

    const use = cover.querySelector('use');
    if (use) use.setAttribute('href', `#pc-pattern-${pattern}`);

    prevTone = tone;
    prevPattern = pattern;
  }
}

let bound = false;

export function randomizeCovers(): void {
  runRandomize();

  if (bound) return;
  bound = true;
  // 浏览器前进 / 后退命中 bfcache 时也重新随机一次
  window.addEventListener('pageshow', (event) => {
    if (event.persisted) runRandomize();
  });
}
