#!/usr/bin/env node
/**
 * 把构建好的 dist/ 发布到 gh-pages 分支（不依赖 GitHub Actions）。
 * 用法：npm run deploy（会先自动执行 npm run build）
 */
import { execFileSync } from 'node:child_process';
import { existsSync } from 'node:fs';
import { cp, mkdtemp, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const DIST = path.join(ROOT, 'dist');

if (!existsSync(DIST)) {
  console.error('[deploy] 找不到 dist/，请先运行 npm run build');
  process.exit(1);
}

const capture = (args, cwd = ROOT) =>
  execFileSync('git', args, { cwd, encoding: 'utf8' }).trim();
const run = (args, cwd) =>
  execFileSync('git', args, { cwd, stdio: 'inherit' });

const remote = capture(['config', '--get', 'remote.origin.url']);
if (!remote) {
  console.error('[deploy] 当前仓库没有配置 origin 远程地址');
  process.exit(1);
}

const tmp = await mkdtemp(path.join(tmpdir(), 'huizzz10-gh-pages-'));
try {
  console.log('[deploy] 复制 dist/ → 临时目录…');
  await cp(DIST, tmp, { recursive: true });
  await writeFile(path.join(tmp, '.nojekyll'), '');

  run(['init', '-b', 'gh-pages'], tmp);
  run(['add', '-A'], tmp);
  run(['commit', '-m', 'deploy: publish site'], tmp);
  run(['remote', 'add', 'origin', remote], tmp);
  console.log('[deploy] 推送到 origin gh-pages…');
  run(['push', '--force', 'origin', 'gh-pages'], tmp);
  console.log('✓ 已发布到 gh-pages 分支；在 GitHub 仓库 Settings → Pages 选择 Deploy from a branch → gh-pages / (root) 即可。');
} finally {
  await rm(tmp, { recursive: true, force: true });
}
