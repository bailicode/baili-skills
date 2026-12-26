#!/usr/bin/env node
/**
 * baili-taste — OKLCH Material Token & Anti-Slop Prompt Generator
 * Zero external dependencies (Node 18+).
 *
 * Examples:
 *   node generate-tokens.mjs --list
 *   node generate-tokens.mjs --preset atelier --out tokens.css
 *   node generate-tokens.mjs --accent "#8C3B4A" --mode light --ground-hue 25 --world mulberry --out tokens.css
 *   node generate-tokens.mjs --preset vinyl --format prompt
 *   node generate-tokens.mjs --preset celadon --format json
 */
import fs from 'node:fs';
import path from 'node:path';

/* ---------- 1. Exact Color Math (sRGB <-> Linear <-> OKLab <-> OKLCH) ---------- */

function clamp(v, min, max) {
  return Math.max(min, Math.min(max, v));
}

function normalizeHex(raw) {
  if (!raw || typeof raw !== 'string') return null;
  let h = raw.trim().replace(/^#/, '');
  if (/^[0-9a-fA-F]{3}$/.test(h)) {
    h = h[0] + h[0] + h[1] + h[1] + h[2] + h[2];
  }
  if (!/^[0-9a-fA-F]{6}$/.test(h)) return null;
  return `#${h.toUpperCase()}`;
}

function hexToRgb(hex) {
  const h = normalizeHex(hex).slice(1);
  return [
    parseInt(h.slice(0, 2), 16),
    parseInt(h.slice(2, 4), 16),
    parseInt(h.slice(4, 6), 16),
  ];
}

function rgbToHex([r, g, b]) {
  return (
    '#' +
    [r, g, b]
      .map((v) => clamp(Math.round(v), 0, 255).toString(16).padStart(2, '0'))
      .join('')
      .toUpperCase()
  );
}

function srgbToLinear(c) {
  const s = c / 255;
  return s <= 0.04045 ? s / 12.92 : Math.pow((s + 0.055) / 1.055, 2.4);
}

function linearToSrgb(c) {
  const v = c <= 0.0031308 ? 12.92 * c : 1.055 * Math.pow(Math.max(0, c), 1 / 2.4) - 0.055;
  return v * 255;
}

function relLuminance(hex) {
  const [r, g, b] = hexToRgb(hex);
  const rl = srgbToLinear(r);
  const gl = srgbToLinear(g);
  const bl = srgbToLinear(b);
  return 0.2126 * rl + 0.7152 * gl + 0.0722 * bl;
}

function contrastRatio(fg, bg) {
  const l1 = relLuminance(fg);
  const l2 = relLuminance(bg);
  return (Math.max(l1, l2) + 0.05) / (Math.min(l1, l2) + 0.05);
}

function mixHex(c1, c2, ratioC1) {
  const [r1, g1, b1] = hexToRgb(c1);
  const [r2, g2, b2] = hexToRgb(c2);
  const t = clamp(ratioC1, 0, 1);
  return rgbToHex([
    r1 * t + r2 * (1 - t),
    g1 * t + g2 * (1 - t),
    b1 * t + b2 * (1 - t),
  ]);
}

function rgbToOklab(hex) {
  const [r, g, b] = hexToRgb(hex).map(srgbToLinear);
  const l = 0.4122214708 * r + 0.5363325363 * g + 0.0514459929 * b;
  const m = 0.2119034982 * r + 0.6806995451 * g + 0.1073969566 * b;
  const s = 0.0883024619 * r + 0.2817188376 * g + 0.6299787005 * b;

  const l_ = Math.cbrt(l);
  const m_ = Math.cbrt(m);
  const s_ = Math.cbrt(s);

  return {
    L: 0.2104542553 * l_ + 0.793617785 * m_ - 0.0040720468 * s_,
    a: 1.9779984951 * l_ - 2.428592205 * m_ + 0.4505937099 * s_,
    b: 0.0259040371 * l_ + 0.7827717662 * m_ - 0.808675766 * s_,
  };
}

function oklabToLinearRgb({ L, a, b }) {
  const l_ = L + 0.3963377774 * a + 0.2158037573 * b;
  const m_ = L - 0.1055613458 * a - 0.0638541728 * b;
  const s_ = L - 0.0894841775 * a - 1.291485548 * b;

  const l = l_ * l_ * l_;
  const m = m_ * m_ * m_;
  const s = s_ * s_ * s_;

  return [
    +4.0767416621 * l - 3.3077115913 * m + 0.2309699292 * s,
    -1.2684380046 * l + 2.6097574011 * m - 0.3413193965 * s,
    -0.0041960863 * l - 0.7034186147 * m + 1.707614701 * s,
  ];
}

function hexToOklch(hex) {
  const { L, a, b } = rgbToOklab(hex);
  const C = Math.hypot(a, b);
  let H = (Math.atan2(b, a) * 180) / Math.PI;
  if (H < 0) H += 360;
  return { L, C, H };
}

function oklchToLinearRgb({ L, C, H }) {
  const rad = (H * Math.PI) / 180;
  return oklabToLinearRgb({
    L,
    a: C * Math.cos(rad),
    b: C * Math.sin(rad),
  });
}

function inGamut(linRgb) {
  return linRgb.every((v) => v >= -0.0005 && v <= 1.0005);
}

function oklchToHexGamutSafe({ L, C, H }) {
  const safeL = clamp(L, 0.02, 0.99);
  const safeH = ((H % 360) + 360) % 360;
  let rgb = oklchToLinearRgb({ L: safeL, C, H: safeH });
  if (!inGamut(rgb)) {
    let lo = 0;
    let hi = C;
    for (let i = 0; i < 18; i += 1) {
      const mid = (lo + hi) / 2;
      const test = oklchToLinearRgb({ L: safeL, C: mid, H: safeH });
      if (inGamut(test)) lo = mid;
      else hi = mid;
    }
    rgb = oklchToLinearRgb({ L: safeL, C: lo, H: safeH });
  }
  const hex = rgbToHex(rgb.map(linearToSrgb));
  // Avoid stark pure black / pure white
  if (hex === '#000000') return '#080709';
  if (hex === '#FFFFFF') return '#FDFCFB';
  return hex;
}

/**
 * Adjusts OKLCH lightness monotonically until contrastRatio >= minRatio.
 * Clamps strictly away from pure #000000 and #FFFFFF.
 */
function solveContrastOklch(base, againstHex, minRatio, preferDirection = 'auto') {
  let { L, C, H } = base;
  const candidate = oklchToHexGamutSafe({ L, C, H });
  if (contrastRatio(candidate, againstHex) >= minRatio) {
    return candidate;
  }

  let dir = preferDirection;
  if (dir === 'auto') {
    dir = relLuminance(againstHex) > 0.35 ? 'darker' : 'lighter';
  }

  const step = dir === 'darker' ? -0.008 : 0.008;
  const limit = dir === 'darker' ? 0.14 : 0.975;

  let curL = L;
  while ((dir === 'darker' ? curL > limit : curL < limit)) {
    curL += step;
    const hex = oklchToHexGamutSafe({ L: curL, C, H });
    if (contrastRatio(hex, againstHex) >= minRatio) {
      return hex;
    }
  }
  return oklchToHexGamutSafe({ L: limit, C: Math.min(C, 0.04), H });
}

/* ---------- 2. Generic AI-Blue Detector ---------- */

const FORBIDDEN_SLOP_HEXES = new Set([
  '#2563EB',
  '#3B82F6',
  '#6366F1',
  '#4F46E5',
  '#1D4ED8',
  '#7C3AED',
]);

function isGenericAiBlue(hex) {
  const norm = normalizeHex(hex);
  if (!norm) return false;
  if (FORBIDDEN_SLOP_HEXES.has(norm)) return true;
  const { C, H } = hexToOklch(norm);
  // High-chroma cobalt / royal blue / indigo-violet band
  return H >= 242 && H <= 292 && C >= 0.135;
}

/* ---------- 3. Curated Material Worlds (8 Presets) ---------- */

const PRESETS = {
  atelier: {
    id: 'atelier',
    name: '花笺宣纸',
    en: 'Atelier Paper',
    colorScheme: 'light',
    note: '暖纸 · 梅子墨 · 酒红 · 深梅翻转',
    fitFor: '花艺 / 文创 / 消费品牌 / 内容社区',
    tokens: {
      bg: '#FDF7F8',
      surface: '#FFFCFD',
      raised: '#F5ECEF',
      ink: '#2D2028',
      muted: '#695761',
      accent: '#A32B4F',
      accentInk: '#FFFCFD',
      secondary: '#2B5E46',
      warn: '#8C5B1A',
      danger: '#9E2A3B',
      flipBg: '#361F2D',
      flipSurface: '#442939',
      flipInk: '#FAF3EC',
      flipMuted: '#D7C5CE',
      flipAccent: '#EBC795',
      flipAccentInk: '#24141D',
    },
  },
  darkroom: {
    id: 'darkroom',
    name: '暗房琥珀',
    en: 'Darkroom Amber',
    colorScheme: 'dark',
    note: '暖茄黑 · 象牙白 · 琥珀 · 暖白翻转',
    fitFor: '影像工具 / AI 创作台 / 音频与设计软件',
    tokens: {
      bg: '#17131B',
      surface: '#211B27',
      raised: '#2B2333',
      ink: '#F5F0E8',
      muted: '#B5AAC0',
      accent: '#F0BC70',
      accentInk: '#1B141E',
      secondary: '#7EB89A',
      warn: '#E5A852',
      danger: '#EA847B',
      flipBg: '#F4EFE6',
      flipSurface: '#FFFBF4',
      flipInk: '#1D1722',
      flipMuted: '#5C5264',
      flipAccent: '#9A4A24',
      flipAccentInk: '#FFFBF5',
    },
  },
  kiln: {
    id: 'kiln',
    name: '陶土茶席',
    en: 'Kiln Matcha',
    colorScheme: 'light',
    note: '原陶石 · 松烟墨 · 陶红 · 深林翻转',
    fitFor: '建筑空间 / 独立工作室 / 生活方式与饮食',
    tokens: {
      bg: '#F3EFE6',
      surface: '#FAF7F1',
      raised: '#E8E0D1',
      ink: '#232922',
      muted: '#596157',
      accent: '#A94B28',
      accentInk: '#FAF7F1',
      secondary: '#325A40',
      warn: '#865B19',
      danger: '#9C322A',
      flipBg: '#1E2820',
      flipSurface: '#28352B',
      flipInk: '#F3EFE6',
      flipMuted: '#C5CDC4',
      flipAccent: '#E2C08D',
      flipAccentInk: '#18211A',
    },
  },
  foundry: {
    id: 'foundry',
    name: '铸铁工坊',
    en: 'Swiss Foundry',
    colorScheme: 'light',
    note: '骨白灰 · 碳黑 · 朱红 · 铸铁翻转',
    fitFor: '开发者工具 / 专业 SaaS / 运营台账与硬件',
    tokens: {
      bg: '#EFECE6',
      surface: '#F9F7F3',
      raised: '#E3DED5',
      ink: '#1C1B19',
      muted: '#595650',
      accent: '#B93E1D',
      accentInk: '#F9F7F3',
      secondary: '#26584C',
      warn: '#855814',
      danger: '#A62D24',
      flipBg: '#191816',
      flipSurface: '#24221F',
      flipInk: '#F2EFE9',
      flipMuted: '#BEB9B0',
      flipAccent: '#EC6A45',
      flipAccentInk: '#191816',
    },
  },
  washi: {
    id: 'washi',
    name: '和纸松烟',
    en: 'Washi Sumi',
    colorScheme: 'light',
    note: '和纸米 · 松烟墨 · 黛青 · 雪松翻转',
    fitFor: '知识库 / 长文阅读器 / 独立出版与设计笔记',
    tokens: {
      bg: '#F6F2E9',
      surface: '#FCF9F2',
      raised: '#EAE4D7',
      ink: '#222624',
      muted: '#565E59',
      accent: '#2C5E5A',
      accentInk: '#FCF9F2',
      secondary: '#3A5E42',
      warn: '#855918',
      danger: '#9A312C',
      flipBg: '#1E2422',
      flipSurface: '#28312E',
      flipInk: '#F4EFE5',
      flipMuted: '#C3CBC6',
      flipAccent: '#DEC28F',
      flipAccentInk: '#19201D',
    },
  },
  vinyl: {
    id: 'vinyl',
    name: '黑胶钨丝',
    en: 'Vinyl Tungsten',
    colorScheme: 'dark',
    note: '褐炭黑 · 奶油白 · 钨丝金 · 纸套翻转',
    fitFor: '播客官网 / 音乐应用 / 影视专题与夜读工具',
    tokens: {
      bg: '#1B1614',
      surface: '#251F1C',
      raised: '#312925',
      ink: '#F4EDE4',
      muted: '#C0B4A7',
      accent: '#E3A85B',
      accentInk: '#1E1611',
      secondary: '#86B898',
      warn: '#E2AC55',
      danger: '#E88578',
      flipBg: '#F3ECE2',
      flipSurface: '#FCF8F2',
      flipInk: '#201915',
      flipMuted: '#61544A',
      flipAccent: '#9C4A22',
      flipAccentInk: '#FCF8F2',
    },
  },
  terracotta: {
    id: 'terracotta',
    name: '陶砖日光',
    en: 'Terracotta Sun',
    colorScheme: 'light',
    note: '石灰石 · 褐墨 · 陶砖红 · 橄榄翻转',
    fitFor: '家居美学 / 咖啡烘焙 / 旅行杂志与独立电商',
    tokens: {
      bg: '#F6EFE7',
      surface: '#FCF7F1',
      raised: '#EAE0D4',
      ink: '#2C211B',
      muted: '#64544A',
      accent: '#9E4427',
      accentInk: '#FCF7F1',
      secondary: '#2E5B45',
      warn: '#855816',
      danger: '#9B2E2B',
      flipBg: '#261E19',
      flipSurface: '#322822',
      flipInk: '#F6EFE6',
      flipMuted: '#CEC1B6',
      flipAccent: '#E8B87E',
      flipAccentInk: '#211914',
    },
  },
  celadon: {
    id: 'celadon',
    name: '青瓷天青',
    en: 'Celadon Mineral',
    colorScheme: 'light',
    note: '青瓷雾 · 矿墨 · 窑变青 · 釉黑翻转',
    fitFor: '金融数据 / 医疗健康 / 科研产品（无 AI 蓝冷调）',
    tokens: {
      bg: '#EFF3F1',
      surface: '#F7FAF8',
      raised: '#E1E9E5',
      ink: '#1E2A2B',
      muted: '#4E5F60',
      accent: '#1F5E63',
      accentInk: '#F7FAF8',
      secondary: '#2E5F47',
      warn: '#825718',
      danger: '#9A2F32',
      flipBg: '#182425',
      flipSurface: '#223132',
      flipInk: '#EFF4F2',
      flipMuted: '#BDCCCB',
      flipAccent: '#E0C394',
      flipAccentInk: '#152021',
    },
  },
};

/* ---------- 4. Custom OKLCH Material World Derivation ---------- */

function defaultGroundHue(accentHue, mode) {
  // Subtle warm paper or darkroom tint instead of harsh neutral/cold slate
  if (mode === 'dark') {
    // Keep cool/neutral blues from turning into #0f172a cold slate
    if (accentHue >= 200 && accentHue <= 290) return 305; // warm plum-charcoal darkroom
    return (accentHue + 340) % 360;
  }
  if (accentHue >= 200 && accentHue <= 290) return 75; // warm bone/limestone paper
  return (accentHue + 20) % 360;
}

function buildCustomWorld({ accentHex, mode, groundHue, groundChroma, name, worldId }) {
  const accentNorm = normalizeHex(accentHex);
  const accentLch = hexToOklch(accentNorm);
  const gHue = groundHue !== null ? ((groundHue % 360) + 360) % 360 : defaultGroundHue(accentLch.H, mode);
  const gChroma = groundChroma !== null ? clamp(groundChroma, 0, 0.04) : mode === 'dark' ? 0.018 : 0.012;

  let bg, surface, raised, ink, muted, accent, accentInk;
  let secondary, warn, danger;
  let flipBg, flipSurface, flipInk, flipMuted, flipAccent, flipAccentInk;

  if (mode === 'light') {
    bg = oklchToHexGamutSafe({ L: 0.962, C: gChroma, H: gHue });
    surface = oklchToHexGamutSafe({ L: 0.986, C: gChroma * 0.55, H: gHue });
    raised = oklchToHexGamutSafe({ L: 0.916, C: gChroma * 1.4, H: gHue });

    ink = solveContrastOklch({ L: 0.24, C: Math.max(0.012, gChroma * 1.6), H: gHue }, bg, 11.5, 'darker');
    muted = solveContrastOklch({ L: 0.45, C: Math.max(0.01, gChroma * 1.2), H: gHue }, raised, 5.2, 'darker');

    // Keep accent true to input hue/chroma, darken only as needed to pass WCAG >= 4.5 on bg & soft surface
    const targetAccentBase = {
      L: Math.min(accentLch.L, 0.52),
      C: Math.min(accentLch.C, 0.19),
      H: accentLch.H,
    };
    accent = solveContrastOklch(targetAccentBase, bg, 4.9, 'darker');
    accentInk = solveContrastOklch({ L: 0.985, C: 0.008, H: gHue }, accent, 4.8, 'lighter');
    if (contrastRatio(accentInk, accent) < 4.8) {
      // Very bright accent (e.g. gold/amber): darken accent or switch to dark ink
      const darkCandidate = solveContrastOklch({ L: 0.2, C: 0.02, H: gHue }, accent, 5.0, 'darker');
      if (contrastRatio(darkCandidate, accent) > contrastRatio(accentInk, accent)) {
        accentInk = darkCandidate;
      }
    }
    // Re-check accent on accent-soft (10% accent mixed onto surface)
    const accentSoft = mixHex(accent, surface, 0.1);
    if (contrastRatio(accent, accentSoft) < 4.5) {
      accent = solveContrastOklch(hexToOklch(accent), accentSoft, 4.7, 'darker');
    }

    secondary = solveContrastOklch({ L: 0.43, C: 0.082, H: 152 }, bg, 5.2, 'darker');
    warn = solveContrastOklch({ L: 0.49, C: 0.11, H: 74 }, bg, 5.2, 'darker');
    danger = solveContrastOklch({ L: 0.46, C: 0.138, H: 24 }, bg, 5.2, 'darker');

    // Mid-page dark polarity-flip showcase band
    flipBg = oklchToHexGamutSafe({ L: 0.22, C: Math.min(0.028, gChroma * 2.2), H: gHue });
    flipSurface = oklchToHexGamutSafe({ L: 0.275, C: Math.min(0.03, gChroma * 2.2), H: gHue });
    flipInk = solveContrastOklch({ L: 0.955, C: 0.012, H: 75 }, flipBg, 11.0, 'lighter');
    flipMuted = solveContrastOklch({ L: 0.8, C: 0.018, H: gHue }, flipBg, 6.2, 'lighter');
    const flipAccentHue = (accentLch.H + 35) % 360;
    flipAccent = solveContrastOklch(
      { L: 0.82, C: 0.095, H: flipAccentHue > 220 && flipAccentHue < 300 ? 74 : flipAccentHue },
      flipBg,
      6.5,
      'lighter',
    );
    flipAccentInk = solveContrastOklch({ L: 0.19, C: 0.02, H: gHue }, flipAccent, 6.0, 'darker');
  } else {
    bg = oklchToHexGamutSafe({ L: 0.185, C: gChroma, H: gHue });
    surface = oklchToHexGamutSafe({ L: 0.228, C: gChroma * 1.15, H: gHue });
    raised = oklchToHexGamutSafe({ L: 0.275, C: gChroma * 1.25, H: gHue });

    ink = solveContrastOklch({ L: 0.95, C: 0.014, H: 78 }, bg, 12.0, 'lighter');
    muted = solveContrastOklch({ L: 0.76, C: Math.max(0.018, gChroma * 1.2), H: gHue }, raised, 5.2, 'lighter');

    // Dark-mode accent needs high lightness (0.76-0.85) so BOTH accent/bg AND dark ink/accent clear WCAG comfortably
    const accentTargetL = clamp(accentLch.L < 0.74 ? 0.79 : accentLch.L, 0.75, 0.86);
    const accentTargetC = Math.min(Math.max(accentLch.C, 0.085), 0.145);
    accent = solveContrastOklch({ L: accentTargetL, C: accentTargetC, H: accentLch.H }, bg, 6.0, 'lighter');
    accentInk = solveContrastOklch({ L: 0.185, C: 0.02, H: gHue }, accent, 6.0, 'darker');
    const accentSoft = mixHex(accent, surface, 0.13);
    if (contrastRatio(accent, accentSoft) < 4.5) {
      accent = solveContrastOklch(hexToOklch(accent), accentSoft, 4.8, 'lighter');
    }

    secondary = solveContrastOklch({ L: 0.76, C: 0.075, H: 155 }, bg, 6.0, 'lighter');
    warn = solveContrastOklch({ L: 0.78, C: 0.115, H: 78 }, bg, 6.0, 'lighter');
    danger = solveContrastOklch({ L: 0.74, C: 0.125, H: 25 }, bg, 5.5, 'lighter');

    // Dark-mode polarity flip reverses to warm archival proof paper
    flipBg = oklchToHexGamutSafe({ L: 0.95, C: 0.014, H: 78 });
    flipSurface = oklchToHexGamutSafe({ L: 0.985, C: 0.009, H: 78 });
    flipInk = solveContrastOklch({ L: 0.22, C: 0.02, H: gHue }, flipBg, 11.5, 'darker');
    flipMuted = solveContrastOklch({ L: 0.44, C: 0.02, H: gHue }, flipBg, 5.5, 'darker');
    flipAccent = solveContrastOklch(
      { L: 0.45, C: Math.min(0.14, Math.max(0.1, accentLch.C)), H: accentLch.H },
      flipBg,
      5.0,
      'darker',
    );
    flipAccentInk = solveContrastOklch({ L: 0.98, C: 0.008, H: 78 }, flipAccent, 5.0, 'lighter');
  }

  return {
    id: worldId || 'custom',
    name: name || '自定义材质',
    en: name || 'Custom Material',
    colorScheme: mode,
    note: `OKLCH derived from ${accentNorm} (${mode})`,
    fitFor: '自定义品牌 / 特定题材界面',
    tokens: {
      bg,
      surface,
      raised,
      ink,
      muted,
      accent,
      accentInk,
      secondary,
      warn,
      danger,
      flipBg,
      flipSurface,
      flipInk,
      flipMuted,
      flipAccent,
      flipAccentInk,
    },
  };
}

/* ---------- 5. Internal WCAG Self-Verification (18 Pairs) ---------- */

function verifyWorldContrast(world) {
  const t = world.tokens;
  const isDark = world.colorScheme === 'dark';
  const accentSoft = mixHex(t.accent, t.surface, isDark ? 0.13 : 0.1);
  const secondarySoft = mixHex(t.secondary, t.surface, isDark ? 0.14 : 0.11);
  const warnSoft = mixHex(t.warn, t.surface, isDark ? 0.14 : 0.11);
  const dangerSoft = mixHex(t.danger, t.surface, isDark ? 0.14 : 0.11);

  const checks = [
    ['ink / bg', t.ink, t.bg, 7.0],
    ['ink / surface', t.ink, t.surface, 7.0],
    ['muted / bg', t.muted, t.bg, 4.5],
    ['muted / raised', t.muted, t.raised, 4.5],
    ['accent / bg', t.accent, t.bg, 4.5],
    ['accent-ink / accent', t.accentInk, t.accent, 4.5],
    ['secondary / bg', t.secondary, t.bg, 4.5],
    ['warn / bg', t.warn, t.bg, 4.5],
    ['danger / bg', t.danger, t.bg, 4.5],
    ['flip-ink / flip-bg', t.flipInk, t.flipBg, 7.0],
    ['flip-muted / flip-bg', t.flipMuted, t.flipBg, 4.5],
    ['flip-accent / flip-bg', t.flipAccent, t.flipBg, 4.5],
    ['flip-accent-ink / flip-accent', t.flipAccentInk, t.flipAccent, 4.5],
    // 5 derived color-mix() soft-surface checks
    ['accent / accent-soft', t.accent, accentSoft, 4.5],
    ['secondary / secondary-soft', t.secondary, secondarySoft, 4.5],
    ['warn / warn-soft', t.warn, warnSoft, 4.5],
    ['danger / danger-soft', t.danger, dangerSoft, 4.5],
    ['ink / raised', t.ink, t.raised, 7.0],
  ];

  const results = [];
  for (const [label, fg, bg, min] of checks) {
    const ratio = contrastRatio(fg, bg);
    if (ratio < min) {
      throw new Error(
        `Contrast verification failed for "${world.id}" [${label}]: ${fg} on ${bg} = ${ratio.toFixed(2)}:1 (< ${min}:1)`,
      );
    }
    results.push({ label, fg, bg, ratio: Number(ratio.toFixed(2)), min });
  }
  return results;
}

/* ---------- 6. Formatters (CSS, Prompt, JSON) ---------- */

const TYPE_PRESETS = {
  editorial: {
    display:
      '"Cormorant Garamond", "Newsreader", "Songti SC", "STSong", "Noto Serif SC", "SimSun", Georgia, serif',
    sans:
      '"Familjen Grotesk", -apple-system, "SF Pro Text", "PingFang SC", "Noto Sans SC", "Microsoft YaHei", sans-serif',
    tracking: '-0.025em',
    label: '编辑部衬线（Cormorant Garamond / Newsreader + Songti SC）',
  },
  studio: {
    display:
      '"Familjen Grotesk", -apple-system, "PingFang SC", "Noto Sans SC", "Microsoft YaHei", sans-serif',
    sans:
      '"Familjen Grotesk", -apple-system, "SF Pro Text", "PingFang SC", "Noto Sans SC", "Microsoft YaHei", sans-serif',
    tracking: '-0.04em',
    label: '现代无衬线（Familjen Grotesk + tabular-nums）',
  },
  'cjk-print': {
    display:
      '"Songti SC", "STSong", "Noto Serif SC", "Newsreader", "SimSun", Georgia, serif',
    sans:
      '"PingFang SC", "Familjen Grotesk", "Noto Sans SC", "Microsoft YaHei", sans-serif',
    tracking: '-0.01em',
    label: '中文宋体刊（Songti SC / Noto Serif SC + PingFang SC）',
  },
};

const DENSITY_PRESETS = {
  airy: { rSm: '10px', rMd: '18px', rLg: '28px', sec: 'clamp(4.2rem, 7vw, 6.8rem)', card: 'clamp(1.5rem, 2.8vw, 2.25rem)', label: '舒展展厅' },
  balanced: { rSm: '8px', rMd: '14px', rLg: '22px', sec: 'clamp(3.4rem, 5.5vw, 5.2rem)', card: 'clamp(1.2rem, 2.1vw, 1.75rem)', label: '平衡工坊' },
  compact: { rSm: '4px', rMd: '8px', rLg: '12px', sec: 'clamp(2.4rem, 4vw, 3.6rem)', card: 'clamp(0.95rem, 1.5vw, 1.3rem)', label: '紧凑后台' },
};

function formatCss(world, results, { worldSlug, typeKey, densityKey }) {
  const t = world.tokens;
  const isDark = world.colorScheme === 'dark';
  const tp = TYPE_PRESETS[typeKey];
  const dp = DENSITY_PRESETS[densityKey];
  const proof = results
    .filter((r) => ['ink / bg', 'accent-ink / accent', 'flip-ink / flip-bg'].includes(r.label))
    .map((r) => `${r.label} ${r.ratio.toFixed(2)}:1`)
    .join(' · ');

  const selector = worldSlug ? `[data-world="${worldSlug}"]` : ':root';
  const derivedSelector = worldSlug ? `${selector}, [data-world]` : ':root, [data-world]';

  const lineAlpha = isDark ? '13%' : '12%';
  const lineStrongAlpha = isDark ? '26%' : '24%';
  const softAlpha = isDark ? '13%' : '10%';
  const stateAlpha = isDark ? '14%' : '11%';

  const opticalBlock = isDark
    ? `  /* Dark-mode shadows & scrim anchor to deep obsidian (NEVER light --ink) */
  --shadow-color: rgba(6, 3, 10, 0.55);
  --shadow-sm: 0 2px 12px rgba(5, 2, 10, 0.36);
  --shadow-md: 0 18px 42px -14px rgba(4, 2, 8, 0.62);
  --shadow-lg: 0 30px 68px -20px rgba(3, 1, 7, 0.78);
  --backdrop: rgba(6, 3, 10, 0.62);`
    : `  /* Tinted shadows & scrim derived from own ink (zero dead gray) */
  --shadow-color: color-mix(in srgb, var(--ink) 12%, transparent);
  --shadow-sm: 0 2px 10px color-mix(in srgb, var(--ink) 7%, transparent);
  --shadow-md: 0 14px 36px -14px color-mix(in srgb, var(--ink) 18%, transparent);
  --shadow-lg: 0 28px 60px -22px color-mix(in srgb, var(--ink) 24%, transparent);
  --backdrop: color-mix(in srgb, var(--ink) 40%, transparent);`;

  return `/* baili-taste generated — ${world.name} (${world.en}) | ${proof} */
${selector} {
  --world-name: "${world.en}";
  --world-label: "${world.name}";
  --color-scheme: ${world.colorScheme};
  color-scheme: ${world.colorScheme};

  /* Core material grounds */
  --bg: ${t.bg};
  --surface: ${t.surface};
  --raised: ${t.raised};

  /* Tinted inks (never #000000 or #FFFFFF) */
  --ink: ${t.ink};
  --muted: ${t.muted};

  /* Material accents & semantic states */
  --accent: ${t.accent};
  --accent-ink: ${t.accentInk};
  --secondary: ${t.secondary};
  --warn: ${t.warn};
  --danger: ${t.danger};

  /* Mid-page polarity-flip showcase band */
  --flip-bg: ${t.flipBg};
  --flip-surface: ${t.flipSurface};
  --flip-ink: ${t.flipInk};
  --flip-muted: ${t.flipMuted};
  --flip-accent: ${t.flipAccent};
  --flip-accent-ink: ${t.flipAccentInk};

  /* Typography & rhythm */
  --font-display: ${tp.display};
  --font-sans: ${tp.sans};
  --font-mono: ui-monospace, "SFMono-Regular", Menlo, Consolas, "Liberation Mono", monospace;
  --body-leading: 1.72;
  --display-tracking: ${tp.tracking};
  --radius-sm: ${dp.rSm};
  --radius-md: ${dp.rMd};
  --radius-lg: ${dp.rLg};
  --radius-pill: 999px;
  --space-section: ${dp.sec};
  --space-card: ${dp.card};
  --ease-out: cubic-bezier(0.22, 1, 0.36, 1);
}

/* Derived optical tokens re-evaluate cleanly on root or nested [data-world] subtrees */
${derivedSelector} {
  --line: color-mix(in srgb, var(--ink) ${lineAlpha}, transparent);
  --line-strong: color-mix(in srgb, var(--ink) ${lineStrongAlpha}, transparent);
  --accent-soft: color-mix(in srgb, var(--accent) ${softAlpha}, var(--surface));
  --accent-line: color-mix(in srgb, var(--accent) ${isDark ? '34%' : '30%'}, transparent);
  --secondary-soft: color-mix(in srgb, var(--secondary) ${stateAlpha}, var(--surface));
  --warn-soft: color-mix(in srgb, var(--warn) ${stateAlpha}, var(--surface));
  --danger-soft: color-mix(in srgb, var(--danger) ${stateAlpha}, var(--surface));
  --glass: color-mix(in srgb, var(--surface) 84%, transparent);
  --flip-line: color-mix(in srgb, var(--flip-ink) 15%, transparent);
  --focus-ring: color-mix(in srgb, var(--accent) 52%, transparent);
${opticalBlock}
}
`;
}

function formatPrompt(world, results, { typeKey, densityKey }) {
  const t = world.tokens;
  const isDark = world.colorScheme === 'dark';
  const inkRatio = results.find((r) => r.label === 'ink / bg').ratio.toFixed(2);
  const btnRatio = results.find((r) => r.label === 'accent-ink / accent').ratio.toFixed(2);
  const flipRatio = results.find((r) => r.label === 'flip-ink / flip-bg').ratio.toFixed(2);

  const shadowGuide = isDark
    ? '1px 边线用 color-mix(in srgb, var(--ink) 13%, transparent) 派生；深色阴影与 --backdrop 遮罩必须锚定深黑 rgba(4, 2, 8, 0.62) / rgba(6, 3, 10, 0.62)，禁止用浅墨色派生导致发白发光。'
    : '阴影、1px 边线与 --backdrop 遮罩一律通过 color-mix(in srgb, var(--ink) ...) 派生，零死灰 rgba(0, 0, 0, 0.1)。';

  return `# 前端审美约束 Brief（/baili-taste）

## 1. 材质世界观：${world.name}（${world.en}）
- 适用场景：${world.fitFor}
- 极性：color-scheme: ${world.colorScheme}
- 主底色 / 卡片 / 抬升底：${t.bg} / ${t.surface} / ${t.raised}
- 主墨 / 次级墨：${t.ink} / ${t.muted}（禁止纯 #000000 与 #FFFFFF）
- 主强调 / 按钮字：${t.accent} / ${t.accentInk}（实测对比度 ${btnRatio}:1）
- 状态色（辅助 / 待复核 / 阻断）：${t.secondary} / ${t.warn} / ${t.danger}
- 中段极性翻转区：底 ${t.flipBg} / 字 ${t.flipInk}（${flipRatio}:1）/ 焦点 ${t.flipAccent}
- 主墨对比度：${inkRatio}:1（全部 18 组 WCAG 色对已通过校验）
- 边线与阴影：${shadowGuide}

## 2. 字体与密度
- 字体性格：${TYPE_PRESETS[typeKey].label}
- 中文行高：1.72，数字强制 font-variant-numeric: lining-nums tabular-nums
- 空间节奏：${DENSITY_PRESETS[densityKey].label}

## 3. 防 AI 味铁律
- 禁用 #2563eb / #3b82f6 / #6366f1 / #4f46e5 蓝紫渐变与 #0f172a 冷黑底。
- 禁用首屏 3 列均分左彩条图标卡、霓虹发光徽章、Emoji 图标与假统计数字。
- 首屏 3 秒呈现真实可交互舞台或核心样本；中段安排一次深浅极性翻转。
- 交付前必须通过 1440px / 390px / 320px 零横向溢出与 WCAG AA/AAA 校验。
`;
}

/* ---------- 7. CLI Argument Parser & Entrypoint ---------- */

function printHelp() {
  console.log(`Usage: node generate-tokens.mjs [options]

Options:
  --preset <name>         Built-in material world (default: atelier)
  --accent <#RRGGBB>      Derive a custom material world from a brand/photo accent hex
  --mode <light|dark>     Polarity override (works with --accent or --preset)
  --ground-hue <0-360>    Subtle tint hue for grounds & inks (custom mode)
  --ground-chroma <0-0.04> Tint saturation for paper/obsidian (default: 0.012 light / 0.018 dark)
  --name <label>          Display name for generated custom world
  --world <slug>          Emit [data-world="<slug>"] selector instead of :root
  --type <editorial|studio|cjk-print>  Typography temperament (default: editorial)
  --density <airy|balanced|compact>    Spacing & radius preset (default: balanced)
  --format <css|prompt|json>           Output format (default: css)
  --out <file>            Write output to file (creates parent directories)
  --allow-brand-blue      Opt-in override for real corporate brand blue accents
  --list                  List all 8 built-in material world presets
  --help                  Show this help message`);
}

function parseArgs(argv) {
  const opts = {
    preset: null,
    accent: null,
    mode: null,
    groundHue: null,
    groundChroma: null,
    name: null,
    world: null,
    type: 'editorial',
    density: 'balanced',
    format: 'css',
    out: null,
    allowBrandBlue: false,
    list: false,
    help: false,
  };
  for (let i = 0; i < argv.length; i += 1) {
    const a = argv[i];
    if (a === '--help' || a === '-h') opts.help = true;
    else if (a === '--list') opts.list = true;
    else if (a === '--allow-brand-blue') opts.allowBrandBlue = true;
    else if (a === '--preset') opts.preset = argv[++i];
    else if (a === '--accent') opts.accent = argv[++i];
    else if (a === '--mode') opts.mode = argv[++i];
    else if (a === '--ground-hue') opts.groundHue = Number(argv[++i]);
    else if (a === '--ground-chroma') opts.groundChroma = Number(argv[++i]);
    else if (a === '--name') opts.name = argv[++i];
    else if (a === '--world') opts.world = argv[++i];
    else if (a === '--type') opts.type = argv[++i];
    else if (a === '--density') opts.density = argv[++i];
    else if (a === '--format') opts.format = argv[++i];
    else if (a === '--out') opts.out = argv[++i];
    else {
      throw new Error(`Unknown option: ${a} (use --help for usage)`);
    }
  }
  return opts;
}

function printPresetsList() {
  console.log('#  | ID          | Name     | Mode  | bg      | ink     | accent  | flip-bg | Best For');
  console.log('---|-------------|----------|-------|---------|---------|---------|---------|--------------------------------------');
  Object.values(PRESETS).forEach((w, idx) => {
    const t = w.tokens;
    const num = `${idx + 1}.`.padEnd(2);
    console.log(
      `${num} | ${w.id.padEnd(11)} | ${w.name.padEnd(6)} | ${w.colorScheme.padEnd(5)} | ${t.bg} | ${t.ink} | ${t.accent} | ${t.flipBg} | ${w.fitFor}`,
    );
  });
}

function main() {
  const opts = parseArgs(process.argv.slice(2));
  if (opts.help) {
    printHelp();
    return;
  }
  if (opts.list) {
    printPresetsList();
    return;
  }
  if (!TYPE_PRESETS[opts.type]) {
    throw new Error(`Invalid --type "${opts.type}". Expected: editorial | studio | cjk-print`);
  }
  if (!DENSITY_PRESETS[opts.density]) {
    throw new Error(`Invalid --density "${opts.density}". Expected: airy | balanced | compact`);
  }
  if (!['css', 'prompt', 'json'].includes(opts.format)) {
    throw new Error(`Invalid --format "${opts.format}". Expected: css | prompt | json`);
  }
  if (opts.mode && !['light', 'dark'].includes(opts.mode)) {
    throw new Error(`Invalid --mode "${opts.mode}". Expected: light | dark`);
  }
  if (opts.groundHue !== null && Number.isNaN(opts.groundHue)) {
    throw new Error('--ground-hue must be a number (0-360)');
  }
  if (opts.groundChroma !== null && Number.isNaN(opts.groundChroma)) {
    throw new Error('--ground-chroma must be a number (0-0.04)');
  }

  let world;
  if (opts.accent) {
    const normAccent = normalizeHex(opts.accent);
    if (!normAccent) {
      throw new Error(`Invalid --accent hex "${opts.accent}". Expected #RRGGBB or #RGB.`);
    }
    if (isGenericAiBlue(normAccent) && !opts.allowBrandBlue) {
      console.error(
        `Rejected generic AI-blue/indigo accent "${normAccent}".\n` +
          'Consider material alternatives instead:\n' +
          '  - Wine carmine (花笺酒红):   #A32B4F\n' +
          '  - Terracotta (陶土红):       #A94B28\n' +
          '  - Amber gold (暗房琥珀):     #F0BC70 (dark mode)\n' +
          '  - Mineral teal (青瓷天青):   #1F5E63 (cool without AI blue)\n' +
          'If this is a real corporate brand blue, re-run with --allow-brand-blue.',
      );
      process.exit(1);
    }
    const mode = opts.mode || 'light';
    world = buildCustomWorld({
      accentHex: normAccent,
      mode,
      groundHue: opts.groundHue,
      groundChroma: opts.groundChroma,
      name: opts.name,
      worldId: opts.world,
    });
  } else {
    const presetKey = opts.preset || 'atelier';
    const preset = PRESETS[presetKey];
    if (!preset) {
      throw new Error(
        `Unknown --preset "${presetKey}". Available: ${Object.keys(PRESETS).join(', ')}`,
      );
    }
    if (opts.mode && opts.mode !== preset.colorScheme) {
      world = buildCustomWorld({
        accentHex: preset.tokens.accent,
        mode: opts.mode,
        groundHue: opts.groundHue,
        groundChroma: opts.groundChroma,
        name: opts.name || `${preset.name} (${opts.mode})`,
        worldId: opts.world || preset.id,
      });
    } else {
      world = { ...preset, id: opts.world || preset.id, name: opts.name || preset.name };
    }
  }

  const contrastResults = verifyWorldContrast(world);

  let output;
  if (opts.format === 'css') {
    output = formatCss(world, contrastResults, {
      worldSlug: opts.world,
      typeKey: opts.type,
      densityKey: opts.density,
    });
  } else if (opts.format === 'prompt') {
    output = formatPrompt(world, contrastResults, {
      typeKey: opts.type,
      densityKey: opts.density,
    });
  } else {
    output = JSON.stringify(
      {
        world,
        type: opts.type,
        density: opts.density,
        contrastChecksPassed: `${contrastResults.length}/${contrastResults.length}`,
        contrast: contrastResults,
      },
      null,
      2,
    );
  }

  if (opts.out) {
    const outPath = path.resolve(opts.out);
    fs.mkdirSync(path.dirname(outPath), { recursive: true });
    fs.writeFileSync(outPath, output, 'utf8');
    console.log(
      `Generated ${outPath} — ${world.name} (${world.colorScheme}), ${contrastResults.length}/${contrastResults.length} WCAG AA/AAA checks passed.`,
    );
  } else {
    process.stdout.write(output.endsWith('\n') ? output : output + '\n');
  }
}

try {
  main();
} catch (err) {
  console.error(`Error: ${err.message}`);
  process.exit(1);
}
