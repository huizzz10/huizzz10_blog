#!/usr/bin/env node
/**
 * 生成「拾光」的视觉素材：
 *   1. 首页壁纸          design/wallpaper.svg  -> public/images/wallpaper.jpg
 *   2. 示例文章封面      design/cover.svg      -> public/images/posts/wuhan/墨小菊.jpg
 *   3. 参考稿缺失配图的占位插画（public/images/posts/wuhan/*.jpg）
 *
 * 说明：占位图带「影像待补」标记，仅用于让示例文章在没有原图时也完整可看。
 * 之后把真实照片以同名文件放进 public/images/posts/wuhan/ 覆盖即可，
 * 不需要修改 MDX。再次运行本脚本会重新生成占位图，请先备份真实照片。
 */
import { mkdir, readFile, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import sharp from 'sharp';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const REFERENCE = path.join(ROOT, '博客计划', '参考.mdx');
const OUT_IMAGES = path.join(ROOT, 'public', 'images');
const OUT_POST = path.join(OUT_IMAGES, 'posts', 'wuhan');
const DESIGN = path.join(ROOT, 'design');

const FONT = `'Noto Sans SC', 'Noto Sans CJK SC', 'Microsoft YaHei', 'PingFang SC', sans-serif`;

const esc = (s) =>
  String(s)
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;');

const sparkPath = (x, y, s) =>
  `M${x} ${y - s} Q${x} ${y} ${x + s} ${y} Q${x} ${y} ${x} ${y + s} Q${x} ${y} ${x - s} ${y} Q${x} ${y} ${x} ${y - s}Z`;

const grainOverlay = (id) => `
  <filter id="${id}" x="0" y="0" width="100%" height="100%">
    <feTurbulence type="fractalNoise" baseFrequency="0.82" numOctaves="2" stitchTiles="stitch" result="noise"/>
    <feColorMatrix in="noise" type="saturate" values="0"/>
    <feComponentTransfer><feFuncA type="linear" slope="0.22"/></feComponentTransfer>
  </filter>
  <rect width="100%" height="100%" filter="url(#${id})" opacity="0.34" style="mix-blend-mode:overlay"/>`;

/* ------------------------------------------------------------------ */
/* 壁纸：冬暮 · 江城                                                    */
/* ------------------------------------------------------------------ */
function wallpaperSvg() {
  const stars = [
    [90, 130, 2.4, 0.8], [210, 250, 1.8, 0.6], [330, 110, 2.2, 0.75], [470, 200, 1.6, 0.5],
    [590, 80, 2.6, 0.8], [680, 300, 1.5, 0.45], [760, 150, 1.9, 0.65], [910, 90, 2.3, 0.75],
    [1030, 240, 1.6, 0.5], [1120, 140, 2.0, 0.6], [1260, 60, 1.7, 0.5], [1420, 120, 2.1, 0.55],
    [1560, 230, 1.5, 0.45], [1700, 90, 2.4, 0.7], [1810, 210, 1.8, 0.55], [1860, 330, 1.4, 0.4],
    [140, 360, 1.4, 0.35], [820, 360, 1.3, 0.3], [1620, 360, 1.5, 0.35], [60, 60, 1.6, 0.5],
  ];
  const sparkles = [
    [250, 170, 12, 0.55], [700, 130, 8, 0.45], [985, 205, 10, 0.5],
    [1520, 140, 9, 0.5], [1770, 290, 7, 0.4],
  ];

  return `<svg xmlns="http://www.w3.org/2000/svg" width="1920" height="1200" viewBox="0 0 1920 1200">
  <defs>
    <linearGradient id="sky" x1="0" y1="0" x2="0.25" y2="1">
      <stop offset="0" stop-color="#221544"/>
      <stop offset="0.24" stop-color="#522B70"/>
      <stop offset="0.46" stop-color="#A5447C"/>
      <stop offset="0.64" stop-color="#E4636F"/>
      <stop offset="0.79" stop-color="#FF9870"/>
      <stop offset="1" stop-color="#FFC786"/>
    </linearGradient>
    <radialGradient id="glow" cx="0.5" cy="0.5" r="0.5">
      <stop offset="0" stop-color="#FFD596" stop-opacity="0.72"/>
      <stop offset="0.45" stop-color="#FFB07E" stop-opacity="0.32"/>
      <stop offset="1" stop-color="#FFB07E" stop-opacity="0"/>
    </radialGradient>
    <radialGradient id="sun" cx="0.42" cy="0.3" r="0.85">
      <stop offset="0" stop-color="#FFF4CE"/>
      <stop offset="0.5" stop-color="#FFC36E"/>
      <stop offset="1" stop-color="#FF7556"/>
    </radialGradient>
    <linearGradient id="hillFar" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="#8C4384"/>
      <stop offset="1" stop-color="#5A2E70"/>
    </linearGradient>
    <linearGradient id="hillMid" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="#6E367C"/>
      <stop offset="1" stop-color="#3C215D"/>
    </linearGradient>
    <linearGradient id="water" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="#5B2E72"/>
      <stop offset="0.35" stop-color="#31316C"/>
      <stop offset="0.7" stop-color="#1B526F"/>
      <stop offset="1" stop-color="#0F2549"/>
    </linearGradient>
    <linearGradient id="shimmer" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="#FFD08C" stop-opacity="0.85"/>
      <stop offset="1" stop-color="#FF7C62" stop-opacity="0"/>
    </linearGradient>
    <linearGradient id="vignette" x1="0" y1="0" x2="1" y2="0">
      <stop offset="0" stop-color="#0A0620" stop-opacity="0.5"/>
      <stop offset="0.5" stop-color="#0A0620" stop-opacity="0"/>
      <stop offset="1" stop-color="#0A0620" stop-opacity="0.16"/>
    </linearGradient>
    ${grainOverlay('grainW')}
  </defs>

  <rect width="1920" height="1200" fill="url(#sky)"/>

  <!-- stars -->
  ${stars.map(([x, y, r, o]) => `<circle cx="${x}" cy="${y}" r="${r}" fill="#FFF3DC" opacity="${o}"/>`).join('')}
  ${sparkles.map(([x, y, s, o]) => `<path d="${sparkPath(x, y, s)}" fill="#FFF1D8" opacity="${o}"/>`).join('')}

  <!-- sun -->
  <circle cx="1330" cy="470" r="440" fill="url(#glow)"/>
  <circle cx="1330" cy="470" r="200" fill="url(#sun)"/>

  <!-- clouds -->
  <g fill="#FFD2B8" opacity="0.5">
    <rect x="1010" y="388" width="360" height="34" rx="17"/>
    <rect x="1100" y="352" width="190" height="30" rx="15"/>
    <rect x="1480" y="548" width="300" height="28" rx="14"/>
  </g>
  <g fill="#FFB0BE" opacity="0.4">
    <rect x="880" y="300" width="250" height="24" rx="12"/>
    <rect x="1560" y="330" width="220" height="22" rx="11"/>
    <rect x="240" y="470" width="320" height="26" rx="13"/>
  </g>
  <g fill="#C282C6" opacity="0.28">
    <rect x="520" y="250" width="280" height="24" rx="12"/>
    <rect x="1300" y="180" width="250" height="22" rx="11"/>
  </g>

  <!-- birds -->
  <g fill="none" stroke="#3A1C4E" stroke-width="5" stroke-linecap="round" opacity="0.72">
    <path d="M1000 520 q 16 -16 32 0 q 16 -16 32 0"/>
    <path d="M1084 478 q 12 -12 24 0 q 12 -12 24 0"/>
    <path d="M948 472 q 10 -10 20 0 q 10 -10 20 0"/>
    <path d="M1612 430 q 12 -12 24 0 q 12 -12 24 0"/>
  </g>

  <!-- far hills with Yellow Crane Tower -->
  <path d="M0 704 C 150 656 260 604 390 636 C 520 668 640 696 770 648 C 900 600 1010 606 1130 652 C 1250 698 1380 664 1500 628 C 1620 592 1780 604 1920 646 L1920 1200 L0 1200 Z" fill="url(#hillFar)" opacity="0.92"/>
  <g transform="translate(1578 646) scale(0.9)">
    <g fill="#2E1A52">
      <rect x="-62" y="-14" width="124" height="14" rx="5"/>
      <rect x="-44" y="-72" width="88" height="62" rx="5"/>
      <path d="M-84 -60 Q-60 -62 -52 -78 L52 -78 Q60 -62 84 -60 Q56 -56 45 -50 L-45 -50 Q-56 -56 -84 -60Z"/>
      <rect x="-34" y="-124" width="68" height="48" rx="5"/>
      <path d="M-70 -112 Q-50 -114 -43 -128 L43 -128 Q50 -114 70 -112 Q48 -108 38 -103 L-38 -103 Q-48 -108 -70 -112Z"/>
      <rect x="-26" y="-170" width="52" height="44" rx="5"/>
      <path d="M-58 -160 Q-40 -162 -34 -174 L34 -174 Q40 -162 58 -160 Q40 -156 31 -151 L-31 -151 Q-40 -156 -58 -160Z"/>
      <rect x="-19" y="-212" width="38" height="40" rx="5"/>
      <path d="M-47 -203 Q-32 -205 -27 -216 L27 -216 Q32 -205 47 -203 Q32 -199 25 -195 L-25 -195 Q-32 -199 -47 -203Z"/>
      <rect x="-13" y="-250" width="26" height="36" rx="5"/>
      <path d="M-36 -242 Q-24 -243 -20 -252 L20 -252 Q24 -243 36 -242 Q24 -238 19 -234 L-19 -234 Q-24 -238 -36 -242Z"/>
      <path d="M-3 -252 L-2 -296 L2 -296 L3 -252Z"/>
      <circle cx="0" cy="-300" r="5"/>
      <circle cx="0" cy="-312" r="2.6"/>
    </g>
    <g fill="#FFC77D" opacity="0.86">
      <rect x="-12" y="-60" width="9" height="20" rx="3"/><rect x="4" y="-60" width="9" height="20" rx="3"/>
      <rect x="-10" y="-114" width="8" height="17" rx="3"/><rect x="3" y="-114" width="8" height="17" rx="3"/>
      <rect x="-8" y="-161" width="7" height="14" rx="3"/><rect x="2" y="-161" width="7" height="14" rx="3"/>
      <rect x="-6" y="-203" width="6" height="12" rx="3"/><rect x="1" y="-203" width="6" height="12" rx="3"/>
    </g>
  </g>

  <!-- middle hills -->
  <path d="M0 806 C 190 760 340 772 520 792 C 720 814 880 760 1080 762 C 1300 764 1420 806 1600 778 C 1740 758 1840 768 1920 760 L1920 1200 L0 1200 Z" fill="url(#hillMid)"/>
  <path d="M0 852 C 220 806 430 840 650 824 C 900 806 1040 858 1240 842 C 1450 826 1600 800 1920 828 L1920 1200 L0 1200 Z" fill="#2E1A55"/>

  <!-- water -->
  <rect x="0" y="862" width="1920" height="338" fill="url(#water)"/>
  <path d="M0 884 C 220 862 420 898 640 884 C 880 868 1030 880 1240 892 C 1450 904 1680 894 1920 872 L1920 1200 L0 1200 Z" fill="#3A2A6C" opacity="0.85"/>
  <path d="M0 932 C 250 904 470 946 730 926 C 990 906 1180 904 1450 926 C 1660 942 1800 938 1920 920 L1920 1200 L0 1200 Z" fill="#254B7C" opacity="0.82"/>
  <path d="M0 992 C 270 960 520 1002 800 980 C 1080 958 1320 952 1600 980 C 1760 996 1860 994 1920 978 L1920 1200 L0 1200 Z" fill="#1B6F83" opacity="0.82"/>
  <path d="M0 1058 C 300 1022 580 1062 880 1040 C 1180 1018 1360 1012 1640 1040 C 1790 1056 1870 1052 1920 1042 L1920 1200 L0 1200 Z" fill="#143E68" opacity="0.9"/>
  <path d="M0 1122 C 340 1090 640 1126 960 1104 C 1260 1084 1430 1090 1700 1106 C 1800 1112 1880 1110 1920 1104 L1920 1200 L0 1200 Z" fill="#0D2145"/>

  <!-- sun reflection -->
  <g>
    <ellipse cx="1330" cy="900" rx="150" ry="10" fill="#FFC87F" opacity="0.55"/>
    <ellipse cx="1332" cy="938" rx="108" ry="9" fill="#FF9E72" opacity="0.55"/>
    <ellipse cx="1316" cy="978" rx="132" ry="10" fill="#FFB37A" opacity="0.44"/>
    <ellipse cx="1346" cy="1018" rx="88" ry="8" fill="#FFD08C" opacity="0.5"/>
    <ellipse cx="1322" cy="1058" rx="68" ry="7" fill="#FF8C6C" opacity="0.42"/>
    <ellipse cx="1340" cy="1096" rx="44" ry="5" fill="#FFD08C" opacity="0.34"/>
  </g>
  <rect x="1230" y="888" width="200" height="200" fill="url(#shimmer)" opacity="0.22"/>

  <!-- ripples -->
  <g fill="none" stroke-linecap="round">
    <path d="M180 936 q 70 -12 140 0" stroke="#8FE3D6" stroke-width="4" opacity="0.32"/>
    <path d="M360 1004 q 90 -14 180 0" stroke="#FFD2B0" stroke-width="4" opacity="0.24"/>
    <path d="M820 1012 q 80 -12 160 0" stroke="#FFD2B0" stroke-width="4" opacity="0.24"/>
    <path d="M1500 960 q 80 -12 160 0" stroke="#8FE3D6" stroke-width="4" opacity="0.3"/>
    <path d="M1640 1032 q 70 -10 140 0" stroke="#FFD2B0" stroke-width="4" opacity="0.2"/>
    <path d="M600 1078 q 90 -12 180 0" stroke="#8FE3D6" stroke-width="5" opacity="0.22"/>
  </g>

  <!-- foreground reeds -->
  <g>
    <g fill="none" stroke="#180E36" stroke-linecap="round">
      <path d="M82 1200 C 96 1088 70 1010 116 922" stroke-width="9"/>
      <path d="M138 1200 C 150 1112 140 1042 186 966" stroke-width="7"/>
      <path d="M34 1200 C 40 1118 22 1060 44 994" stroke-width="6"/>
      <path d="M188 1200 C 200 1130 196 1082 232 1022" stroke-width="6"/>
    </g>
    <g fill="#180E36">
      <path d="M96 1000 C 60 984 42 956 36 930 C 72 942 94 964 96 1000Z"/>
      <path d="M100 976 C 130 950 144 924 148 896 C 116 914 100 940 100 976Z"/>
      <path d="M154 1040 C 124 1020 108 994 104 968 C 136 982 156 1004 154 1040Z"/>
      <path d="M166 1012 C 192 990 206 966 210 940 C 180 954 166 980 166 1012Z"/>
      <path d="M214 1086 C 244 1070 264 1046 272 1018 C 240 1028 218 1052 214 1086Z"/>
    </g>
    <g fill="#3A2566">
      <path d="M52 1052 C 24 1040 8 1022 0 1002 C 30 1008 48 1026 52 1052Z"/>
      <path d="M200 1128 C 228 1116 248 1098 258 1074 C 228 1082 208 1102 200 1128Z"/>
    </g>
  </g>

  <!-- foreground silhouettes -->
  <path d="M0 1150 C 220 1116 420 1146 660 1162 C 940 1180 1180 1162 1440 1150 C 1660 1140 1820 1152 1920 1140 L1920 1200 L0 1200 Z" fill="#0A1630" opacity="0.9"/>
  <path d="M0 1180 C 260 1160 520 1184 820 1180 C 1160 1176 1540 1160 1920 1176 L1920 1200 L0 1200 Z" fill="#070F22" opacity="0.92"/>

  <!-- snow / floating light -->
  <g fill="#FFF4E2">
    <circle cx="612" cy="570" r="4" opacity="0.6"/><circle cx="744" cy="430" r="3" opacity="0.5"/>
    <circle cx="862" cy="640" r="3.5" opacity="0.45"/><circle cx="1180" cy="650" r="3" opacity="0.4"/>
    <circle cx="1740" cy="600" r="4" opacity="0.45"/><circle cx="486" cy="380" r="3" opacity="0.4"/>
    <circle cx="1320" cy="720" r="3" opacity="0.4"/><circle cx="1580" cy="780" r="3.5" opacity="0.35"/>
    <circle cx="284" cy="640" r="3" opacity="0.35"/><circle cx="1064" cy="760" r="3" opacity="0.3"/>
  </g>

  <rect width="1920" height="1200" fill="url(#vignette)"/>
</svg>`;
}

/* ------------------------------------------------------------------ */
/* 示例文章封面：暮色里的一眼                                               */
/* ------------------------------------------------------------------ */
function coverSvg() {
  const blossoms = [
    [96, 86, 26, -18, 0], [206, 148, 20, 12, 1], [306, 92, 24, 24, 2],
    [388, 164, 18, -8, 1], [468, 208, 22, 30, 0], [136, 206, 17, 16, 2],
    [545, 148, 15, 4, 1], [36, 196, 16, 20, 0],
  ];
  const petalColors = ['#FFD2DE', '#FFB3CB', '#FFE6EE'];
  const flower = ([x, y, r, rot, c]) => `
    <g transform="translate(${x} ${y}) rotate(${rot})">
      ${[0, 72, 144, 216, 288].map((a) => `<ellipse cx="0" cy="${-r * 0.62}" rx="${r * 0.42}" ry="${r * 0.62}" fill="${petalColors[c]}" transform="rotate(${a})" opacity="0.95"/>`).join('')}
      <circle r="${r * 0.23}" fill="#FFD27D"/>
      <circle r="${r * 0.1}" fill="#F58A66"/>
    </g>`;

  return `<svg xmlns="http://www.w3.org/2000/svg" width="1600" height="1000" viewBox="0 0 1600 1000">
  <defs>
    <linearGradient id="sky" x1="0" y1="0" x2="0.12" y2="1">
      <stop offset="0" stop-color="#2C1954"/>
      <stop offset="0.28" stop-color="#6A3479"/>
      <stop offset="0.52" stop-color="#C1547E"/>
      <stop offset="0.72" stop-color="#F27B72"/>
      <stop offset="0.9" stop-color="#FFB27A"/>
      <stop offset="1" stop-color="#FFD08F"/>
    </linearGradient>
    <radialGradient id="glow" cx="0.5" cy="0.5" r="0.5">
      <stop offset="0" stop-color="#FFD596" stop-opacity="0.75"/>
      <stop offset="0.5" stop-color="#FFAE80" stop-opacity="0.28"/>
      <stop offset="1" stop-color="#FFAE80" stop-opacity="0"/>
    </radialGradient>
    <radialGradient id="sun" cx="0.42" cy="0.3" r="0.85">
      <stop offset="0" stop-color="#FFF5D4"/>
      <stop offset="0.5" stop-color="#FFC36E"/>
      <stop offset="1" stop-color="#FF7256"/>
    </radialGradient>
    <linearGradient id="hillFar" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="#8A4282"/>
      <stop offset="1" stop-color="#562C6E"/>
    </linearGradient>
    <linearGradient id="water" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="#6A3479"/>
      <stop offset="0.4" stop-color="#36326E"/>
      <stop offset="0.75" stop-color="#1C5572"/>
      <stop offset="1" stop-color="#0F274C"/>
    </linearGradient>
    ${grainOverlay('grainC')}
  </defs>

  <rect width="1600" height="1000" fill="url(#sky)"/>

  ${[[180, 130, 2.4, 0.7], [420, 80, 2, 0.6], [700, 150, 1.8, 0.5], [1250, 100, 2.4, 0.65], [1470, 190, 1.8, 0.55], [860, 60, 2, 0.55], [1050, 170, 1.6, 0.4], [560, 230, 1.6, 0.4]]
    .map(([x, y, r, o]) => `<circle cx="${x}" cy="${y}" r="${r}" fill="#FFF3DC" opacity="${o}"/>`).join('')}
  ${[[740, 110, 10, 0.5], [1340, 130, 9, 0.5], [480, 190, 7, 0.4], [1520, 80, 8, 0.45]]
    .map(([x, y, s, o]) => `<path d="${sparkPath(x, y, s)}" fill="#FFF1D8" opacity="${o}"/>`).join('')}

  <circle cx="1010" cy="430" r="450" fill="url(#glow)"/>
  <circle cx="1010" cy="430" r="220" fill="url(#sun)"/>

  <g fill="#FFD2B8" opacity="0.46">
    <rect x="650" y="348" width="360" height="34" rx="17"/>
    <rect x="760" y="312" width="190" height="30" rx="15"/>
  </g>
  <g fill="#FFB0BE" opacity="0.36">
    <rect x="1180" y="548" width="300" height="28" rx="14"/>
    <rect x="480" y="470" width="270" height="24" rx="12"/>
    <rect x="1260" y="250" width="240" height="24" rx="12"/>
  </g>

  <g fill="none" stroke="#3A1C4E" stroke-width="5" stroke-linecap="round" opacity="0.72">
    <path d="M690 500 q 18 -18 36 0 q 18 -18 36 0"/>
    <path d="M790 452 q 13 -13 26 0 q 13 -13 26 0"/>
    <path d="M1180 380 q 15 -15 30 0 q 15 -15 30 0"/>
    <path d="M1280 440 q 10 -10 20 0 q 10 -10 20 0"/>
    <path d="M560 420 q 9 -9 18 0 q 9 -9 18 0"/>
  </g>

  <!-- far hills + tower -->
  <path d="M0 700 C 140 650 260 610 400 640 C 540 670 660 700 800 660 C 950 618 1080 620 1220 662 C 1350 700 1480 668 1600 640 L1600 1000 L0 1000 Z" fill="url(#hillFar)" opacity="0.94"/>
  <g transform="translate(330 654) scale(1.08)">
    <g fill="#2C1950">
      <rect x="-62" y="-14" width="124" height="14" rx="5"/>
      <rect x="-44" y="-72" width="88" height="62" rx="5"/>
      <path d="M-84 -60 Q-60 -62 -52 -78 L52 -78 Q60 -62 84 -60 Q56 -56 45 -50 L-45 -50 Q-56 -56 -84 -60Z"/>
      <rect x="-34" y="-124" width="68" height="48" rx="5"/>
      <path d="M-70 -112 Q-50 -114 -43 -128 L43 -128 Q50 -114 70 -112 Q48 -108 38 -103 L-38 -103 Q-48 -108 -70 -112Z"/>
      <rect x="-26" y="-170" width="52" height="44" rx="5"/>
      <path d="M-58 -160 Q-40 -162 -34 -174 L34 -174 Q40 -162 58 -160 Q40 -156 31 -151 L-31 -151 Q-40 -156 -58 -160Z"/>
      <rect x="-19" y="-212" width="38" height="40" rx="5"/>
      <path d="M-47 -203 Q-32 -205 -27 -216 L27 -216 Q32 -205 47 -203 Q32 -199 25 -195 L-25 -195 Q-32 -199 -47 -203Z"/>
      <rect x="-13" y="-250" width="26" height="36" rx="5"/>
      <path d="M-36 -242 Q-24 -243 -20 -252 L20 -252 Q24 -243 36 -242 Q24 -238 19 -234 L-19 -234 Q-24 -238 -36 -242Z"/>
      <path d="M-3 -252 L-2 -296 L2 -296 L3 -252Z"/>
      <circle cx="0" cy="-300" r="5"/>
      <circle cx="0" cy="-312" r="2.6"/>
    </g>
    <g fill="#FFC77D" opacity="0.9">
      <rect x="-12" y="-60" width="9" height="20" rx="3"/><rect x="4" y="-60" width="9" height="20" rx="3"/>
      <rect x="-10" y="-114" width="8" height="17" rx="3"/><rect x="3" y="-114" width="8" height="17" rx="3"/>
      <rect x="-8" y="-161" width="7" height="14" rx="3"/><rect x="2" y="-161" width="7" height="14" rx="3"/>
      <rect x="-6" y="-203" width="6" height="12" rx="3"/><rect x="1" y="-203" width="6" height="12" rx="3"/>
    </g>
  </g>

  <path d="M0 790 C 190 748 360 756 540 780 C 740 806 900 760 1100 764 C 1300 768 1440 798 1600 768 L1600 1000 L0 1000 Z" fill="#3B215C"/>

  <!-- water -->
  <rect x="0" y="822" width="1600" height="178" fill="url(#water)"/>
  <path d="M0 846 C 200 826 380 858 600 846 C 840 832 980 844 1200 856 C 1380 866 1500 852 1600 838 L1600 1000 L0 1000 Z" fill="#3A2A6C" opacity="0.86"/>
  <path d="M0 890 C 220 864 440 900 700 882 C 960 864 1120 868 1360 886 C 1480 894 1560 892 1600 884 L1600 1000 L0 1000 Z" fill="#23507E" opacity="0.82"/>
  <path d="M0 942 C 280 910 540 948 820 928 C 1080 910 1320 914 1600 940 L1600 1000 L0 1000 Z" fill="#175F79" opacity="0.85"/>
  <path d="M0 978 C 320 954 620 984 940 968 C 1200 956 1420 962 1600 976 L1600 1000 L0 1000 Z" fill="#0E2B52" opacity="0.94"/>

  <!-- reflection -->
  <g>
    <ellipse cx="1010" cy="858" rx="150" ry="9" fill="#FFC87F" opacity="0.55"/>
    <ellipse cx="1012" cy="890" rx="110" ry="8" fill="#FF9E72" opacity="0.55"/>
    <ellipse cx="1000" cy="922" rx="128" ry="9" fill="#FFB37A" opacity="0.45"/>
    <ellipse cx="1018" cy="954" rx="84" ry="7" fill="#FFD08C" opacity="0.48"/>
    <ellipse cx="1004" cy="980" rx="60" ry="6" fill="#FF8C6C" opacity="0.4"/>
  </g>
  <g fill="none" stroke-linecap="round">
    <path d="M220 886 q 70 -11 140 0" stroke="#8FE3D6" stroke-width="4" opacity="0.3"/>
    <path d="M480 934 q 84 -12 168 0" stroke="#FFD2B0" stroke-width="4" opacity="0.24"/>
    <path d="M1260 904 q 80 -12 160 0" stroke="#8FE3D6" stroke-width="4" opacity="0.28"/>
    <path d="M720 962 q 70 -10 140 0" stroke="#FFD2B0" stroke-width="4" opacity="0.22"/>
    <path d="M1320 958 q 70 -10 140 0" stroke="#FFD2B0" stroke-width="4" opacity="0.2"/>
  </g>

  <!-- plum blossom branch -->
  <g fill="none" stroke="#2A1745" stroke-linecap="round">
    <path d="M-40 36 C 120 40 220 120 340 118 C 440 116 500 170 590 176" stroke-width="13"/>
    <path d="M150 72 C 180 120 190 160 170 210" stroke-width="7"/>
    <path d="M300 112 C 310 70 350 50 400 44" stroke-width="7"/>
    <path d="M430 140 C 480 120 520 96 560 96" stroke-width="6"/>
  </g>
  ${blossoms.map(flower).join('')}

  <!-- foreground -->
  <path d="M0 952 C 240 924 470 948 760 962 C 1020 974 1320 956 1600 946 L1600 1000 L0 1000 Z" fill="#0A1833" opacity="0.92"/>

  <!-- snow -->
  <g fill="#FFF4E2">
    <circle cx="620" cy="600" r="4" opacity="0.55"/><circle cx="760" cy="700" r="3" opacity="0.45"/>
    <circle cx="1240" cy="640" r="4" opacity="0.45"/><circle cx="1420" cy="560" r="3" opacity="0.4"/>
    <circle cx="1080" cy="740" r="3" opacity="0.4"/><circle cx="900" cy="560" r="3" opacity="0.4"/>
    <circle cx="1440" cy="720" r="3.5" opacity="0.35"/><circle cx="560" cy="640" r="3" opacity="0.35"/>
  </g>

  <rect width="1600" height="1000" fill="url(#shimmer)"/>
</svg>`.replace('fill="url(#shimmer)"', 'fill="#FFD08C" opacity="0.0"');
}

/* ------------------------------------------------------------------ */
/* 占位插画                                                             */
/* ------------------------------------------------------------------ */
const VARIANTS = [
  { name: 'sunset', a: '#FFB376', b: '#EF6F6C', c: '#6A3A7E' },
  { name: 'river', a: '#2A7F8C', b: '#3AA6A5', c: '#FFD39B' },
  { name: 'plum', a: '#3C2365', b: '#7C448A', c: '#F08E8A' },
  { name: 'gold', a: '#F2B36B', b: '#E27A5D', c: '#7A3A6B' },
  { name: 'rose', a: '#FBC1B0', b: '#E48196', c: '#7A4A94' },
  { name: 'teal', a: '#143F55', b: '#1E7A84', c: '#72CBBE' },
];

function placeholderArt(v, i) {
  const shift = (i * 37) % 220 - 110;
  switch (v) {
    case 0:
      return `
        <circle cx="${860 + shift * 0.4}" cy="280" r="140" fill="#FFE1A6" opacity="0.92"/>
        <path d="M0 560 C 180 500 320 560 500 520 C 700 476 840 560 1020 540 C 1120 528 1200 520 1200 520 L1200 800 L0 800Z" fill="#5E3478" opacity="0.85"/>
        <path d="M0 640 C 220 590 420 650 660 620 C 880 592 1040 640 1200 610 L1200 800 L0 800Z" fill="#3A215C" opacity="0.92"/>
        <g fill="#FFD08C" opacity="0.55"><rect x="760" y="600" width="200" height="12" rx="6"/><rect x="800" y="634" width="140" height="10" rx="5"/><rect x="840" y="666" width="86" height="8" rx="4"/></g>
        <g fill="none" stroke="#FFE6CC" stroke-width="4" stroke-linecap="round" opacity="0.7"><path d="M620 300q14-14 28 0q14-14 28 0"/><path d="M690 260q10-10 20 0q10-10 20 0"/></g>`;
    case 1:
      return `
        <circle cx="${920 - shift * 0.3}" cy="250" r="96" fill="#FFF0C8" opacity="0.9"/>
        <path d="M0 420 C 240 360 430 430 660 400 C 880 372 1020 420 1200 390 L1200 800 L0 800Z" fill="#1F6478" opacity="0.8"/>
        <g fill="none" stroke="#FFE2BC" stroke-width="12" opacity="0.72" stroke-linecap="round">
          <path d="M120 560 C 280 400 620 400 780 560"/><path d="M240 600 C 380 470 640 470 760 600"/>
        </g>
        <g fill="none" stroke="#FFE2BC" stroke-width="7" opacity="0.5"><path d="M280 630 C 390 540 560 540 660 630"/></g>
        <path d="M0 640 C 260 600 480 668 740 640 C 960 616 1080 652 1200 630 L1200 800 L0 800Z" fill="#9AD9CF" opacity="0.4"/>
        <g fill="#FFE9CE" opacity="0.5"><rect x="140" y="700" width="220" height="12" rx="6"/><rect x="820" y="686" width="180" height="10" rx="5"/></g>`;
    case 2:
      return `
        <circle cx="${880 - shift * 0.3}" cy="250" r="112" fill="#FFE8C2" opacity="0.92"/>
        <circle cx="842" cy="222" r="18" fill="#E3C29B" opacity="0.4"/>
        <circle cx="910" cy="290" r="10" fill="#E3C29B" opacity="0.35"/>
        <g fill="#FFF3DC" opacity="0.75"><circle cx="160" cy="160" r="3"/><circle cx="360" cy="110" r="2.4"/><circle cx="520" cy="220" r="3.2"/><circle cx="680" cy="120" r="2.6"/><circle cx="1080" cy="150" r="3"/><circle cx="1120" cy="330" r="2.4"/></g>
        <g fill="none" stroke="#2A1745" stroke-width="9" stroke-linecap="round"><path d="M0 360 C 160 330 280 400 420 380"/><path d="M180 360 C 220 320 260 310 320 300"/></g>
        ${[[120, 300, 24], [220, 350, 18], [330, 300, 21], [420, 386, 17], [100, 420, 16]].map(([x, y, r]) => `<g transform="translate(${x} ${y})">${[0, 72, 144, 216, 288].map((a) => `<ellipse cx="0" cy="${-r * 0.6}" rx="${r * 0.4}" ry="${r * 0.6}" fill="#FFD2DE" transform="rotate(${a})" opacity="0.92"/>`).join('')}<circle r="${r * 0.22}" fill="#FFD27D"/></g>`).join('')}
        <path d="M0 620 C 240 570 460 640 720 600 C 940 566 1080 620 1200 590 L1200 800 L0 800Z" fill="#2A1745" opacity="0.85"/>`;
    case 3:
      return `
        <circle cx="${230 + shift * 0.3}" cy="260" r="120" fill="#FFE5A8" opacity="0.9"/>
        <g fill="#7A3A6B" opacity="0.86">
          <path d="M520 560 L520 400 A 130 130 0 0 1 780 400 L780 560 Z"/>
          <path d="M850 560 L850 430 A 95 95 0 0 1 1040 430 L1040 560 Z"/>
        </g>
        <g fill="#FFD7B0" opacity="0.72"><circle cx="650" cy="420" r="42"/><circle cx="945" cy="450" r="30"/></g>
        <g fill="#5C2B64" opacity="0.88"><path d="M0 600 C 200 560 380 610 580 590 C 820 566 1000 610 1200 580 L1200 800 L0 800Z"/></g>
        <g fill="#FFE3BC" opacity="0.5"><circle cx="1080" cy="180" r="7"/><circle cx="1130" cy="240" r="4"/><circle cx="420" cy="150" r="5"/></g>`;
    case 4:
      return `
        <g fill="#FFEFE3" opacity="0.55">
          <rect x="120" y="260" width="280" height="36" rx="18"/><rect x="180" y="226" width="160" height="32" rx="16"/>
          <rect x="760" y="200" width="250" height="32" rx="16"/><rect x="820" y="170" width="130" height="28" rx="14"/>
        </g>
        <circle cx="${900 + shift * 0.2}" cy="320" r="100" fill="#FFF2D6" opacity="0.9"/>
        <g fill="#FFF2DE" opacity="0.6">
          ${[[180, 420, 22, 30], [360, 360, 16, -20], [520, 460, 20, 40], [660, 340, 14, 10], [1080, 500, 18, 36]].map(([x, y, r, rot]) => `<ellipse cx="${x}" cy="${y}" rx="${r * 0.55}" ry="${r}" transform="rotate(${rot} ${x} ${y})"/>`).join('')}
        </g>
        <path d="M0 590 C 200 550 420 620 640 590 C 880 558 1040 610 1200 580 L1200 800 L0 800Z" fill="#6E4189" opacity="0.82"/>
        <path d="M0 660 C 240 620 480 680 760 650 C 960 630 1100 656 1200 640 L1200 800 L0 800Z" fill="#4B2A6B" opacity="0.9"/>`;
    default:
      return `
        <circle cx="${930 - shift * 0.2}" cy="240" r="90" fill="#FFE2B0" opacity="0.9"/>
        <path d="M0 470 C 220 420 420 480 640 450 C 860 420 1020 470 1200 440 L1200 800 L0 800Z" fill="#0F3D58" opacity="0.75"/>
        <g fill="none" stroke="#A8E6DA" stroke-width="8" opacity="0.55" stroke-linecap="round">
          <path d="M100 560 C 260 500 420 500 580 560"/><path d="M160 620 C 300 570 440 570 580 620"/>
          <path d="M640 580 C 780 520 960 520 1100 580"/><path d="M700 640 C 820 598 950 598 1060 640"/>
        </g>
        <g fill="none" stroke="#0D3149" stroke-width="10" stroke-linecap="round"><path d="M980 800 C 980 680 1000 600 1080 520"/><path d="M1000 620 C 960 580 930 560 900 556"/></g>
        <g fill="#1C6B78"><ellipse cx="900" cy="550" rx="62" ry="22" transform="rotate(-28 900 550)"/><ellipse cx="1110" cy="500" rx="58" ry="20" transform="rotate(24 1110 500)"/></g>`;
  }
}

function placeholderSvg({ caption, filename, index }) {
  const v = index % VARIANTS.length;
  const p = VARIANTS[v];
  return `<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="800" viewBox="0 0 1200 800">
  <defs>
    <linearGradient id="bg" x1="0" y1="0" x2="0.25" y2="1">
      <stop offset="0" stop-color="${p.a}"/>
      <stop offset="0.55" stop-color="${p.b}"/>
      <stop offset="1" stop-color="${p.c}"/>
    </linearGradient>
    <linearGradient id="shade" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0.45" stop-color="#120A2A" stop-opacity="0"/>
      <stop offset="1" stop-color="#120A2A" stop-opacity="0.78"/>
    </linearGradient>
  </defs>
  <rect width="1200" height="800" fill="url(#bg)"/>
  ${placeholderArt(v, index)}
  <rect width="1200" height="800" fill="url(#shade)"/>

  <g transform="translate(56 52)">
    <rect x="0" y="0" width="252" height="46" rx="23" fill="#FFFFFF" fill-opacity="0.16" stroke="#FFFFFF" stroke-opacity="0.4" stroke-width="1.5"/>
    <g transform="translate(28 23)" fill="#FFF8EF">
      ${[0, 60, 120, 180, 240, 300].map((a) => `<ellipse cx="0" cy="-9" rx="3.8" ry="7" transform="rotate(${a})" opacity="0.9"/>`).join('')}
      <circle r="3.2" fill="${p.b}"/>
    </g>
    <text x="52" y="30" font-family="${FONT}" font-size="20" font-weight="600" letter-spacing="2" fill="#FFF8EF">拾光 · 影像待补</text>
  </g>

  <text x="60" y="704" font-family="${FONT}" font-size="${caption.length > 8 ? 60 : 66}" font-weight="800" letter-spacing="1" fill="#FFF8EF">${esc(caption)}</text>
  <text x="62" y="748" font-family="'Roboto Flex', ${FONT}" font-size="21" font-weight="500" letter-spacing="2.5" fill="#FFF8EF" opacity="0.74">PLACEHOLDER · 武汉 / ${esc(filename)}</text>
</svg>`;
}

/* ------------------------------------------------------------------ */
async function renderJpg(svg, outPath, { width, height, quality = 82 }) {
  await mkdir(path.dirname(outPath), { recursive: true });
  const buf = await sharp(Buffer.from(svg), { density: 144 })
    .resize(width, height, { fit: 'cover' })
    .jpeg({ quality, mozjpeg: true, chromaSubsampling: '4:2:0' })
    .toBuffer();
  await writeFile(outPath, buf);
  return buf.length;
}

async function main() {
  const only = new Set(process.argv.slice(2));

  if (only.size === 0 || only.has('wallpaper')) {
    await mkdir(DESIGN, { recursive: true });
    const svg = wallpaperSvg();
    await writeFile(path.join(DESIGN, 'wallpaper.svg'), svg);
    const bytes = await renderJpg(svg, path.join(OUT_IMAGES, 'wallpaper.jpg'), { width: 1920, height: 1200, quality: 86 });
    console.log(`✓ wallpaper.jpg (${(bytes / 1024).toFixed(0)} KB)`);
  }

  if (only.size === 0 || only.has('cover')) {
    const svg = coverSvg();
    await writeFile(path.join(DESIGN, 'cover.svg'), svg);
    const bytes = await renderJpg(svg, path.join(OUT_POST, '墨小菊.jpg'), { width: 1600, height: 1000, quality: 86 });
    console.log(`✓ 墨小菊.jpg 封面 (${(bytes / 1024).toFixed(0)} KB)`);
  }

  if (only.size === 0 || only.has('placeholders')) {
    const ref = await readFile(REFERENCE, 'utf8');
    const seen = new Map();
    const re = /!\[([^\]]*)\]\(\.\.\/picture\/wuhan\/([^)]+?\.jpg)(?:\s+"[^"]*")?\)/g;
    let m;
    while ((m = re.exec(ref))) {
      const [, caption, filename] = m;
      if (filename === '墨小菊.jpg') continue; // 使用专门绘制的封面
      if (!seen.has(filename)) seen.set(filename, caption);
    }
    let total = 0;
    let i = 0;
    for (const [filename, caption] of seen) {
      const svg = placeholderSvg({ caption, filename, index: i++ });
      total += await renderJpg(svg, path.join(OUT_POST, filename), { width: 1200, height: 800, quality: 78 });
    }
    console.log(`✓ ${seen.size} 张占位插画 (${(total / 1024 / 1024).toFixed(2)} MB)`);
  }
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
