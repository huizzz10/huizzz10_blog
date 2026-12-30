const rawBase = import.meta.env.BASE_URL || '/';

/** 站点部署根路径（无尾斜杠），例如 GitHub 项目页为 '/huizzz10'，根路径为空串 */
export const basePath = rawBase === '/' ? '' : rawBase.replace(/\/+$/, '');

/**
 * 给站内绝对路径加上部署 base。
 * 外链、mailto、data、锚点和已经带 base 的路径保持原样。
 */
export function withBase(path = '/'): string {
  if (!path) return path;
  if (/^(?:[a-z][a-z0-9+.-]*:|\/\/|#)/i.test(path)) return path;
  const normalized = path.startsWith('/') ? path : `/${path}`;
  if (!basePath) return normalized;
  if (normalized === basePath || normalized.startsWith(`${basePath}/`)) return normalized;
  return `${basePath}${normalized}`;
}

/** 把站内路径拼成带域名的绝对地址（用于 canonical / OG / JSON-LD） */
export function absoluteUrl(path: string, origin: string | URL): string {
  return new URL(withBase(path), origin).href;
}
