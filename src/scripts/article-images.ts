import closeIcon from '@material-symbols/svg-600/rounded/close.svg?raw';
import arrowBackIcon from '@material-symbols/svg-600/rounded/arrow_back.svg?raw';
import arrowForwardIcon from '@material-symbols/svg-600/rounded/arrow_forward.svg?raw';

/**
 * 文章图片增强：
 *   1. 画廊（.post-gallery）按真实比例排成「等高行」：
 *      同一行图片高度一致、宽度按比例分配并铺满整行，横图 + 竖图混排也能对齐；
 *      保持 DOM 阅读顺序，最后一行不会过度拉伸。
 *   2. 点击任意正文图片打开灯箱：支持放大 / 还原、上一张 / 下一张、Esc / 方向键。
 */

function iconSvg(raw: string): string {
  return raw.replace(
    '<svg ',
    '<svg class="icon" width="22" height="22" aria-hidden="true" focusable="false" ',
  );
}

interface FigureEntry {
  figure: HTMLElement;
  img: HTMLImageElement;
  caption: string;
}

function captionOf(figure: HTMLElement, img: HTMLImageElement): string {
  const caption = figure.querySelector('figcaption')?.textContent?.trim();
  return caption || img.alt?.trim() || '文章图片';
}

function initGalleryLayout(prose: HTMLElement): void {
  const galleries = [...prose.querySelectorAll<HTMLElement>('.post-gallery')];
  if (galleries.length === 0) return;

  const frames = new Map<HTMLElement, number>();
  type Diagram = { figure: HTMLElement; ratio: number };

  type PlannedRow = { items: Diagram[]; height: number; capped: boolean };

  const planRows = (items: Diagram[], width: number, gap: number, target: number): PlannedRow[] => {
    const count = items.length;
    const ratioOf = (row: Diagram[]) => row.reduce((total, item) => total + item.ratio, 0);
    const heightOf = (row: Diagram[]) => (width - gap * (row.length - 1)) / ratioOf(row);

    // 两张图始终排成一行（同高铺满，不会留下孤图）
    if (count === 2) {
      return [{ items, height: heightOf(items), capped: false }];
    }

    const lastMax = target * 1.8;
    const rowCost = (start: number, end: number, isLast: boolean): number => {
      const row = items.slice(start, end);
      const sum = ratioOf(row);
      const h = (width - gap * (row.length - 1)) / sum;

      // 多张图不能为了塞进一行被压得太小；单张图（比如超宽截图）可以独占一行
      if (row.length > 1 && h < target * 0.85) return Infinity;

      if (!isLast) {
        if (h > target * 1.8) return 12 + 20 * (h / target - 1.4);
        return ((h - target) / target) ** 2;
      }

      if (h <= lastMax) {
        return ((h - target) / target) ** 2 * 0.5;
      }

      // 最后一行如果只能靠拉得特别高才能铺满，就限制高度并居中，空出来的宽度计入惩罚
      const used = sum * lastMax + gap * (row.length - 1);
      const leftover = Math.max(0, (width - used) / width);
      return ((lastMax - target) / target) ** 2 * 0.5 + leftover * leftover * 40 + leftover * 5;
    };

    const dp: number[] = new Array(count + 1).fill(Infinity);
    const prev: number[] = new Array(count + 1).fill(-1);
    dp[0] = 0;
    for (let end = 1; end <= count; end += 1) {
      for (let start = 0; start < end; start += 1) {
        if (!Number.isFinite(dp[start])) continue;
        const cost = dp[start] + rowCost(start, end, end === count);
        if (cost < dp[end]) {
          dp[end] = cost;
          prev[end] = start;
        }
      }
    }

    const rows: PlannedRow[] = [];
    let end = count;
    while (end > 0) {
      const start = prev[end];
      const row = items.slice(start, end);
      let height = heightOf(row);
      const capped = end === count && height > lastMax;
      if (capped) height = lastMax;
      rows.unshift({ items: row, height, capped });
      end = start;
    }
    return rows;
  };

  const layout = (gallery: HTMLElement) => {
    const diagrams: Diagram[] = [
      ...gallery.querySelectorAll<HTMLElement>('figure.post-figure'),
    ].map((figure) => {
      const img = figure.querySelector<HTMLImageElement>('img');
      const width = Number(img?.getAttribute('width')) || img?.naturalWidth || 1200;
      const height = Number(img?.getAttribute('height')) || img?.naturalHeight || 800;
      return { figure, ratio: width / height };
    });
    if (diagrams.length === 0) return;

    const width = gallery.clientWidth;
    const minRatio = Math.min(...diagrams.map((item) => item.ratio));
    const mobile = width < 560;
    // 手机横图 / 方图给更高目标行高，让每张图独占一行；有竖图的照片流用更小的行高排多列
    const targetHeight = mobile ? (minRatio > 0.98 ? 230 : 150) : 220;
    const gap = parseFloat(getComputedStyle(gallery).columnGap) || 12;
    gallery.classList.add('is-justified');

    const rows = planRows(diagrams, width, gap, targetHeight);
    rows.forEach((row) => {
      const available = width - gap * (row.items.length - 1);
      let used = 0;
      row.items.forEach((item, index) => {
        const exact = row.height * item.ratio;
        const itemWidth = row.capped
          ? Math.floor(exact * 100) / 100
          : index === row.items.length - 1
            ? Math.max(0, available - used - 0.05)
            : Math.floor(Math.min(exact, available - used) * 100) / 100;
        used += itemWidth;
        item.figure.style.width = `${itemWidth}px`;
        item.figure.style.flex = '0 0 auto';
      });
    });
  };

  const schedule = (gallery: HTMLElement) => {
    const existing = frames.get(gallery);
    if (existing) cancelAnimationFrame(existing);
    const id = requestAnimationFrame(() => {
      frames.delete(gallery);
      layout(gallery);
    });
    frames.set(gallery, id);
  };

  const relayout = () => galleries.forEach(schedule);

  galleries.forEach((gallery) => layout(gallery));
  window.addEventListener('resize', relayout, { passive: true });
  document.fonts?.ready.then(relayout).catch(() => {});
  for (const img of prose.querySelectorAll<HTMLImageElement>('.post-gallery img')) {
    if (!img.complete) img.addEventListener('load', relayout, { once: true });
  }
}

function initLightbox(prose: HTMLElement): void {
  const entries: FigureEntry[] = [...prose.querySelectorAll<HTMLElement>('figure.post-figure')]
    .map((figure) => {
      const img = figure.querySelector<HTMLImageElement>('img');
      return img ? { figure, img, caption: captionOf(figure, img) } : null;
    })
    .filter((entry): entry is FigureEntry => Boolean(entry));

  if (entries.length === 0) return;

  const overlay = document.createElement('div');
  overlay.className = 'image-lightbox';
  overlay.hidden = true;
  overlay.setAttribute('role', 'dialog');
  overlay.setAttribute('aria-modal', 'true');
  overlay.setAttribute('aria-label', '图片查看器');
  overlay.innerHTML = `
    <div class="image-lightbox__bar">
      <span class="image-lightbox__counter"></span>
      <span class="image-lightbox__hint">点击图片放大 / 还原 · Esc 关闭</span>
      <button type="button" class="image-lightbox__btn image-lightbox__close" aria-label="关闭图片查看器">${iconSvg(closeIcon)}</button>
    </div>
    <div class="image-lightbox__stage">
      <button type="button" class="image-lightbox__btn image-lightbox__nav image-lightbox__prev" aria-label="上一张">${iconSvg(arrowBackIcon)}</button>
      <div class="image-lightbox__canvas">
        <img
          class="image-lightbox__img"
          alt=""
          draggable="false"
          tabindex="0"
          role="button"
          aria-label="放大或还原图片"
        />
      </div>
      <button type="button" class="image-lightbox__btn image-lightbox__nav image-lightbox__next" aria-label="下一张">${iconSvg(arrowForwardIcon)}</button>
    </div>
    <div class="image-lightbox__foot">
      <p class="image-lightbox__caption"></p>
    </div>
  `;
  document.body.appendChild(overlay);

  const counterEl = overlay.querySelector<HTMLElement>('.image-lightbox__counter')!;
  const captionEl = overlay.querySelector<HTMLElement>('.image-lightbox__caption')!;
  const imgEl = overlay.querySelector<HTMLImageElement>('.image-lightbox__img')!;
  const closeBtn = overlay.querySelector<HTMLButtonElement>('.image-lightbox__close')!;
  const prevBtn = overlay.querySelector<HTMLButtonElement>('.image-lightbox__prev')!;
  const nextBtn = overlay.querySelector<HTMLButtonElement>('.image-lightbox__next')!;
  const canvasEl = overlay.querySelector<HTMLElement>('.image-lightbox__canvas')!;
  const stageEl = overlay.querySelector<HTMLElement>('.image-lightbox__stage')!;

  let activeIndex = -1;
  let lastFocused: HTMLElement | null = null;
  const inerted: HTMLElement[] = [];

  const render = (index: number) => {
    activeIndex = (index + entries.length) % entries.length;
    const entry = entries[activeIndex];
    imgEl.src = entry.img.currentSrc || entry.img.src;
    imgEl.alt = entry.caption;
    captionEl.textContent = entry.caption;
    counterEl.textContent = entries.length > 1 ? `${activeIndex + 1} / ${entries.length}` : '';
    const multiple = entries.length > 1;
    prevBtn.hidden = !multiple;
    nextBtn.hidden = !multiple;
    imgEl.classList.remove('is-zoomed');
    canvasEl.scrollTo({ top: 0, left: 0 });
  };

  const open = (index: number, trigger?: HTMLElement) => {
    lastFocused = trigger ?? (document.activeElement as HTMLElement | null);
    for (const child of Array.from(document.body.children)) {
      if (child === overlay || !(child instanceof HTMLElement)) continue;
      if (!child.inert) {
        child.inert = true;
        inerted.push(child);
      }
    }
    overlay.hidden = false;
    document.documentElement.classList.add('lightbox-open');
    render(index);
    closeBtn.focus({ preventScroll: true });
  };

  const close = () => {
    if (overlay.hidden) return;
    overlay.hidden = true;
    document.documentElement.classList.remove('lightbox-open');
    for (const el of inerted) el.inert = false;
    inerted.length = 0;
    imgEl.removeAttribute('src');
    activeIndex = -1;
    lastFocused?.focus?.({ preventScroll: true });
  };

  entries.forEach((entry, index) => {
    const { img } = entry;
    img.tabIndex = 0;
    img.setAttribute('role', 'button');
    img.setAttribute('aria-label', `查看大图：${entry.caption}`);
    img.addEventListener('click', () => open(index, img));
    img.addEventListener('keydown', (event) => {
      if (event.key === 'Enter' || event.key === ' ') {
        event.preventDefault();
        open(index, img);
      }
    });
  });

  closeBtn.addEventListener('click', close);
  prevBtn.addEventListener('click', () => render(activeIndex - 1));
  nextBtn.addEventListener('click', () => render(activeIndex + 1));

  const toggleZoom = () => {
    const zoomed = imgEl.classList.toggle('is-zoomed');
    if (!zoomed) canvasEl.scrollTo({ top: 0, left: 0 });
  };

  imgEl.addEventListener('click', (event) => {
    event.stopPropagation();
    toggleZoom();
  });

  imgEl.addEventListener('keydown', (event) => {
    if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault();
      toggleZoom();
    }
  });

  const maybeClose = (event: MouseEvent) => {
    const target = event.target;
    if (target === overlay || target === stageEl || target === canvasEl) close();
  };
  overlay.addEventListener('click', maybeClose);
  stageEl.addEventListener('click', maybeClose);
  canvasEl.addEventListener('click', maybeClose);

  document.addEventListener('keydown', (event) => {
    if (overlay.hidden) return;
    if (event.key === 'Escape') {
      event.preventDefault();
      close();
      return;
    }
    if (event.key === 'ArrowLeft' && entries.length > 1) {
      event.preventDefault();
      render(activeIndex - 1);
      return;
    }
    if (event.key === 'ArrowRight' && entries.length > 1) {
      event.preventDefault();
      render(activeIndex + 1);
      return;
    }
    if (event.key === 'Tab') {
      const focusables = [
        ...overlay.querySelectorAll<HTMLElement>(
          'button:not([hidden]), .image-lightbox__img[tabindex]',
        ),
      ].filter((el) => el.offsetParent !== null);
      if (focusables.length === 0) return;
      const first = focusables[0];
      const last = focusables[focusables.length - 1];
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    }
  });
}

let initialized = false;

export function initArticleImages(): void {
  if (initialized) return;
  initialized = true;
  const prose = document.querySelector<HTMLElement>('.prose[data-prose]');
  if (!prose) return;
  initGalleryLayout(prose);
  initLightbox(prose);
}
