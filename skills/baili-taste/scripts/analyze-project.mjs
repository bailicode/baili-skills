#!/usr/bin/env node
/**
 * baili-taste — Read-Only Project Analyzer & Preset Theme Recommender
 * Zero external dependencies (Node 18+). Never modifies project files.
 *
 * Examples:
 *   node analyze-project.mjs .
 *   node analyze-project.mjs ./my-app --json
 */
import fs from 'node:fs';
import path from 'node:path';

const SKIP_DIRS = new Set([
  'node_modules',
  '.git',
  'dist',
  'build',
  '.next',
  '.nuxt',
  '.svelte-kit',
  '.impeccable',
  '.baili',
  'coverage',
  'vendor',
  '.cache',
  'out',
]);

const FORBIDDEN_AI_HEXES = ['#2563EB', '#3B82F6', '#6366F1', '#4F46E5', '#0F172A'];
const MAX_DEPTH = 3;
const MAX_HTML = 8;
const MAX_CSS = 20;
const MAX_CSS_BYTES = 64 * 1024;

/* ---------- 1. Canonical 8 Presets (matches generate-tokens.mjs 1–8) ---------- */

const PRESETS = [
  {
    index: 1,
    id: 'atelier',
    name: '花笺宣纸',
    en: 'Atelier Paper',
    mode: 'light',
    bg: '#FDF7F8',
    ink: '#2D2028',
    accent: '#A32B4F',
    vibe: '暖纸 · 梅子墨 · 酒红 · 深梅翻转',
    bestFor: '花艺 / 文创 / 消费品牌 / 内容社区',
    type: 'editorial',
    density: 'airy',
    archetype: '品牌叙事落地页',
    keywords: [
      'flower', 'bouquet', 'floral', 'gift', 'craft', 'boutique', 'beauty',
      'lifestyle', 'brand', 'community', 'handmade', 'wedding', 'stationery',
      '花艺', '文创', '礼物', '社区', '手作', '品牌', '美学', '鲜花',
    ],
  },
  {
    index: 2,
    id: 'darkroom',
    name: '暗房琥珀',
    en: 'Darkroom Amber',
    mode: 'dark',
    bg: '#17131B',
    ink: '#F5F0E8',
    accent: '#F0BC70',
    vibe: '暖茄黑 · 象牙白 · 琥珀 · 暖白翻转',
    bestFor: '影像工具 / AI 创作台 / 音频与设计软件',
    type: 'editorial',
    density: 'balanced',
    archetype: '创作工坊首屏',
    keywords: [
      'image', 'photo', 'video', 'studio', 'editor', 'camera', 'ai-gen',
      'prompt', 'creative', 'design-tool', 'render', 'canvas', 'generative',
      'filter', 'retouch', 'imaging', 'diffusion', 'gallery',
      '影像', '修图', '视频', '暗房', '剪辑', '创作台', '摄影', '生图', '图片编辑',
    ],
  },
  {
    index: 3,
    id: 'kiln',
    name: '陶土茶席',
    en: 'Kiln Matcha',
    mode: 'light',
    bg: '#F3EFE6',
    ink: '#232922',
    accent: '#A94B28',
    vibe: '原陶石 · 松烟墨 · 陶红 · 深林翻转',
    bestFor: '建筑空间 / 独立工作室 / 生活方式与饮食',
    type: 'editorial',
    density: 'airy',
    archetype: '品牌叙事落地页',
    keywords: [
      'architecture', 'tea', 'ceramic', 'pottery', 'portfolio', 'agency',
      'food', 'restaurant', 'dining', 'bakery', 'zen', 'organic',
      '建筑', '茶', '陶', '作品集', '工作室', '餐饮', '茶席', '空间',
    ],
  },
  {
    index: 4,
    id: 'foundry',
    name: '铸铁工坊',
    en: 'Swiss Foundry',
    mode: 'light',
    bg: '#EFECE6',
    ink: '#1C1B19',
    accent: '#B93E1D',
    vibe: '骨白灰 · 碳黑 · 朱红 · 铸铁翻转',
    bestFor: '开发者工具 / 专业 SaaS / 运营台账与硬件',
    type: 'studio',
    density: 'compact',
    archetype: '克制运营后台',
    keywords: [
      'cli', 'sdk', 'dev', 'developer', 'skill', 'workflow', 'agent',
      'saas', 'dashboard', 'admin', 'workbench', 'api', 'tool', 'tooling',
      'hardware', 'ops', 'devops', 'terminal', 'plugin', 'framework', 'code',
      'coding', 'installer', 'linter', 'testing', 'automation',
      '台账', '后台', '研发', '编程', '命令行', '套件', '工作流', '工具', '开发者', '自动化', '运维',
    ],
  },
  {
    index: 5,
    id: 'washi',
    name: '和纸松烟',
    en: 'Washi Sumi',
    mode: 'light',
    bg: '#F6F2E9',
    ink: '#222624',
    accent: '#2C5E5A',
    vibe: '和纸米 · 松烟墨 · 黛青 · 雪松翻转',
    bestFor: '知识库 / 长文阅读器 / 独立出版与设计笔记',
    type: 'cjk-print',
    density: 'balanced',
    archetype: '品牌叙事落地页',
    keywords: [
      'docs', 'documentation', 'blog', 'note', 'notes', 'knowledge', 'wiki',
      'markdown', 'reader', 'book', 'journal', 'writing', 'article', 'essay',
      'newsletter', 'publish', 'publishing', 'archive', 'notion', 'obsidian',
      '知识库', '笔记', '博客', '文档', '阅读', '出版', '专栏', '长文', '写作',
    ],
  },
  {
    index: 6,
    id: 'vinyl',
    name: '黑胶钨丝',
    en: 'Vinyl Tungsten',
    mode: 'dark',
    bg: '#1B1614',
    ink: '#F4EDE4',
    accent: '#E3A85B',
    vibe: '褐炭黑 · 奶油白 · 钨丝金 · 纸套翻转',
    bestFor: '播客官网 / 音乐应用 / 影视专题与夜读工具',
    type: 'editorial',
    density: 'balanced',
    archetype: '创作工坊首屏',
    keywords: [
      'music', 'podcast', 'audio', 'radio', 'film', 'cinema', 'player',
      'sound', 'vinyl', 'track', 'playlist', 'episode', 'album', 'movie',
      '播客', '音乐', '音频', '影视', '电台', '唱片', '黑胶', '播放器', '声音',
    ],
  },
  {
    index: 7,
    id: 'terracotta',
    name: '陶砖日光',
    en: 'Terracotta Sun',
    mode: 'light',
    bg: '#F6EFE7',
    ink: '#2C211B',
    accent: '#9E4427',
    vibe: '石灰石 · 褐墨 · 陶砖红 · 橄榄翻转',
    bestFor: '家居美学 / 咖啡烘焙 / 旅行杂志与独立电商',
    type: 'editorial',
    density: 'airy',
    archetype: '品牌叙事落地页',
    keywords: [
      'coffee', 'roast', 'cafe', 'shop', 'store', 'ecommerce', 'e-commerce',
      'checkout', 'cart', 'travel', 'home', 'interior', 'furniture', 'hotel',
      '咖啡', '电商', '商城', '旅行', '家居', '烘焙', '门店', '家具', '零售',
    ],
  },
  {
    index: 8,
    id: 'celadon',
    name: '青瓷天青',
    en: 'Celadon Mineral',
    mode: 'light',
    bg: '#EFF3F1',
    ink: '#1E2A2B',
    accent: '#1F5E63',
    vibe: '青瓷雾 · 矿墨 · 窑变青 · 釉黑翻转',
    bestFor: '金融数据 / 医疗健康 / 科研产品（无 AI 蓝冷调）',
    type: 'studio',
    density: 'compact',
    archetype: '克制运营后台',
    keywords: [
      'finance', 'fintech', 'bank', 'ledger', 'accounting', 'health',
      'healthcare', 'medical', 'clinic', 'patient', 'bio', 'science',
      'research', 'lab', 'data', 'analytics', 'chart', 'metrics', 'bi',
      'report', 'statistics', 'quant', 'trading',
      '金融', '医疗', '健康', '科研', '数据分析', '报表', '统计', '账务', '诊断', '财务',
    ],
  },
];

/* ---------- 2. Safe Read-Only Directory Scan ---------- */

function walkProject(rootDir) {
  const htmlFiles = [];
  const cssFiles = [];
  const topEntries = [];
  let hasSkillsDir = false;

  function walk(dir, depth) {
    let entries;
    try {
      entries = fs.readdirSync(dir, { withFileTypes: true });
    } catch {
      return;
    }
    for (const ent of entries) {
      if (depth === 0) topEntries.push(ent.name);
      if (ent.isDirectory()) {
        if (SKIP_DIRS.has(ent.name)) continue;
        if (depth === 0 && ent.name === 'skills') hasSkillsDir = true;
        if (depth < MAX_DEPTH) {
          walk(path.join(dir, ent.name), depth + 1);
        }
      } else if (ent.isFile()) {
        const ext = path.extname(ent.name).toLowerCase();
        const full = path.join(dir, ent.name);
        if (ext === '.html' && htmlFiles.length < MAX_HTML) {
          htmlFiles.push(full);
        } else if (ext === '.css' && cssFiles.length < MAX_CSS) {
          cssFiles.push(full);
        }
      }
    }
  }

  walk(rootDir, 0);
  return { topEntries, htmlFiles, cssFiles, hasSkillsDir };
}

function readJsonSafe(filePath) {
  try {
    return JSON.parse(fs.readFileSync(filePath, 'utf8'));
  } catch {
    return null;
  }
}

function readReadmeSummary(rootDir) {
  const candidates = ['README.md', 'readme.md', 'README.zh.md', 'README.zh-CN.md'];
  for (const name of candidates) {
    const full = path.join(rootDir, name);
    if (!fs.existsSync(full)) continue;
    try {
      const raw = fs.readFileSync(full, 'utf8');
      const head = raw.split(/\r?\n/).slice(0, 80).join('\n');
      const cleaned = head
        .replace(/<[^>]+>/g, ' ')
        .replace(/!\[[^\]]*\]\([^)]*\)/g, ' ')
        .replace(/https?:\/\/\S+/g, ' ')
        .replace(/[#>*_`~|[\]()-]+/g, ' ')
        .replace(/\s+/g, ' ')
        .trim();
      return { file: name, text: cleaned };
    } catch {
      return { file: name, text: '' };
    }
  }
  return { file: null, text: '' };
}

function detectStacks(rootDir, pkg, scan) {
  const stacks = [];
  const deps = { ...(pkg?.dependencies || {}), ...(pkg?.devDependencies || {}) };
  const has = (name) => Object.prototype.hasOwnProperty.call(deps, name);
  const exists = (rel) => fs.existsSync(path.join(rootDir, rel));

  if (has('next')) stacks.push('Next.js');
  if (has('react')) stacks.push('React');
  if (has('nuxt')) stacks.push('Nuxt');
  if (has('vue')) stacks.push('Vue');
  if (has('svelte') || has('@sveltejs/kit')) stacks.push('Svelte');
  if (has('astro')) stacks.push('Astro');
  if (has('vite')) stacks.push('Vite');
  if (has('tailwindcss')) stacks.push('Tailwind CSS');
  if (exists('go.mod')) stacks.push('Go');
  if (exists('wails.json')) stacks.push('Wails');
  if (exists('Cargo.toml')) stacks.push('Rust');
  if (exists('pyproject.toml') || exists('requirements.txt')) stacks.push('Python');
  if (pkg?.bin) stacks.push('Node CLI');
  if (scan.hasSkillsDir) stacks.push('Agent Skills');
  if (stacks.length === 0 && scan.htmlFiles.length > 0) stacks.push('Vanilla HTML/CSS');
  if (stacks.length === 0 && pkg) stacks.push('Node.js');
  if (stacks.length === 0) stacks.push('未检测到明确框架');
  return stacks;
}

/* ---------- 3. Existing CSS Visual Health Check (Read-Only) ---------- */

function stripCommentsPreserveIgnore(css) {
  const lines = css.split(/\r?\n/);
  let inBlock = false;
  return lines.map((line) => {
    const ignored = /\/\*\s*taste-ignore\s*\*\//i.test(line);
    let out = '';
    let i = 0;
    while (i < line.length) {
      if (!inBlock && line[i] === '/' && line[i + 1] === '*') {
        inBlock = true;
        i += 2;
      } else if (inBlock && line[i] === '*' && line[i + 1] === '/') {
        inBlock = false;
        i += 2;
      } else {
        if (!inBlock) out += line[i];
        i += 1;
      }
    }
    return { text: out, ignored };
  });
}

function inspectCssFiles(rootDir, cssFiles) {
  let hasCustomTokens = false;
  let hasWorldAttr = false;
  let hasThemeAttr = false;
  const aiBlueHits = [];

  for (const full of cssFiles) {
    let raw;
    try {
      const stat = fs.statSync(full);
      const buf = fs.readFileSync(full);
      raw = (stat.size > MAX_CSS_BYTES ? buf.subarray(0, MAX_CSS_BYTES) : buf).toString('utf8');
    } catch {
      continue;
    }

    const lines = stripCommentsPreserveIgnore(raw);
    const clean = lines.map((l) => l.text).join('\n');
    if (/--[a-z][a-z0-9-]*\s*:/i.test(clean)) hasCustomTokens = true;
    if (/\[data-world\b/i.test(clean)) hasWorldAttr = true;
    if (/\[data-theme\b/i.test(clean)) hasThemeAttr = true;

    const counts = {};
    for (const { text, ignored } of lines) {
      if (ignored || !text.trim()) continue;
      const upper = text.toUpperCase();
      for (const hex of FORBIDDEN_AI_HEXES) {
        const re = new RegExp(`${hex}(?![0-9A-F])`, 'g');
        const matches = upper.match(re);
        if (matches) {
          counts[hex] = (counts[hex] || 0) + matches.length;
        }
      }
    }
    const total = Object.values(counts).reduce((a, b) => a + b, 0);
    if (total > 0) {
      aiBlueHits.push({
        file: path.relative(rootDir, full).replace(/\\/g, '/'),
        total,
        hexes: counts,
      });
    }
  }

  return { hasCustomTokens, hasWorldAttr, hasThemeAttr, aiBlueHits };
}

/* ---------- 4. Domain Keyword Scoring & Top Recommendation ---------- */

function matchKeyword(haystackLower, kw) {
  const k = kw.toLowerCase();
  if (/[^\x00-\x7f]/.test(k)) {
    return haystackLower.includes(k);
  }
  const escaped = k.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  return new RegExp(`(?<![a-z0-9])${escaped}(?![a-z0-9])`, 'i').test(haystackLower);
}

function scorePresets(rootDir, pkg, readme, scan, stacks) {
  // Primary corpus: project name, description, keywords, README head, top-level dir names
  // Intentionally excludes `demo/` contents so demo themes don't bias the parent repo identity
  const primaryParts = [
    path.basename(rootDir),
    pkg?.name || '',
    pkg?.description || '',
    Array.isArray(pkg?.keywords) ? pkg.keywords.join(' ') : '',
    readme.text || '',
    scan.topEntries.join(' '),
  ];
  const primaryText = primaryParts.join(' ').toLowerCase();
  const strongText = [
    pkg?.name || '',
    pkg?.description || '',
    Array.isArray(pkg?.keywords) ? pkg.keywords.join(' ') : '',
  ]
    .join(' ')
    .toLowerCase();

  const scored = PRESETS.map((p) => {
    let score = 0;
    const matched = [];
    for (const kw of p.keywords) {
      const hitPrimary = matchKeyword(primaryText, kw);
      if (!hitPrimary) continue;
      const hitStrong = matchKeyword(strongText, kw);
      score += hitStrong ? 3 : 1;
      if (!matched.includes(kw)) matched.push(kw);
    }
    return { preset: p, score, matched };
  });

  // Subtle stack-only tie-breaker (does not override strong domain signals)
  const isToolingRepo = Boolean(
    pkg?.bin ||
      scan.hasSkillsDir ||
      stacks.some((s) => ['Node CLI', 'Agent Skills', 'Go', 'Rust'].includes(s)),
  );
  if (isToolingRepo) {
    const foundryEntry = scored.find((s) => s.preset.id === 'foundry');
    if (foundryEntry) foundryEntry.score += 2;
  }

  scored.sort((a, b) => {
    if (b.score !== a.score) return b.score - a.score;
    return a.preset.index - b.preset.index;
  });

  const best = scored[0];
  let chosen = best.preset;
  let matchedTerms = best.matched.slice(0, 5);
  let fallbackUsed = false;

  if (best.score === 0) {
    fallbackUsed = true;
    chosen = isToolingRepo
      ? PRESETS.find((p) => p.id === 'foundry')
      : PRESETS.find((p) => p.id === 'atelier');
  }

  // Refine archetype slightly if it's a CLI/tooling repo without web app pages
  let archetype = chosen.archetype;
  if (isToolingRepo && scan.htmlFiles.length === 0) {
    archetype = '品牌叙事落地页 / 文档站';
  }

  const reason = fallbackUsed
    ? isToolingRepo
      ? '未命中特定垂直词，但检测到代码/工具型仓库特征，默认推荐克制耐看的「铸铁工坊」。'
      : '未命中明显行业词，默认推荐温暖通透、普适度最高的「花笺宣纸」。'
    : `命中项目特征词「${matchedTerms.join(' / ')}」，「${chosen.name}」（${chosen.mode === 'dark' ? '深色' : '浅色'}）最贴合该场景的阅读与品牌气质，且完全避开 AI 蓝。`;

  return {
    recommended: {
      index: chosen.index,
      id: chosen.id,
      name: chosen.name,
      en: chosen.en,
      mode: chosen.mode,
      type: chosen.type,
      density: chosen.density,
      archetype,
      score: best.score,
      matched: matchedTerms,
      reason,
      command: `node scripts/generate-tokens.mjs --preset ${chosen.id} --type ${chosen.type} --density ${chosen.density} --out tokens.css`,
    },
    ranking: scored.map((s) => ({
      index: s.preset.index,
      id: s.preset.id,
      name: s.preset.name,
      score: s.score,
      matched: s.matched.slice(0, 4),
    })),
  };
}

/* ---------- 5. Formatters ---------- */

function formatHumanReport(report) {
  const lines = [];
  const { project, styleHealth, recommended, presets } = report;

  lines.push('【项目分析】');
  lines.push(`- 项目名称：${project.name}${project.description ? ` — ${project.description}` : ''}`);
  lines.push(`- 技术栈特征：${project.stacks.join(' / ')}`);
  lines.push(
    `- 现有前端文件：HTML ${project.htmlFiles.length} 个` +
      (project.htmlFiles.length ? `（${project.htmlFiles.slice(0, 3).join(', ')}）` : '') +
      ` · CSS ${project.cssFiles.length} 个` +
      (project.cssFiles.length ? `（${project.cssFiles.slice(0, 3).join(', ')}）` : ''),
  );

  const tokenStatus = styleHealth.hasWorldAttr
    ? '已具备 [data-world] 多世界令牌'
    : styleHealth.hasThemeAttr
      ? '已具备 [data-theme] 变量体系'
      : styleHealth.hasCustomTokens
        ? '已使用 CSS 自定义变量'
        : '暂未检测到设计令牌文件';
  const blueStatus =
    styleHealth.aiBlueHits.length === 0
      ? 'CSS 中未检出 AI 蓝/冷黑硬编码'
      : `CSS 检出 ${styleHealth.aiBlueHits.length} 个文件含 AI 蓝/冷黑：${styleHealth.aiBlueHits
          .map((h) => `${h.file}(${h.total}处)`)
          .join('、')}`;
  lines.push(`- 视觉健康度：${tokenStatus} · ${blueStatus}`);
  lines.push('');

  lines.push('【全部 8 套预设主题（均避开 AI 蓝、18 组 WCAG AA/AAA 校验）】');
  for (const p of presets) {
    const star = p.id === recommended.id ? ' ★推荐' : '';
    const modeZh = p.mode === 'dark' ? '深色' : '浅色';
    lines.push(
      `${p.index}. ${p.name}（${p.id} · ${modeZh}${star}） | 底 ${p.bg} / 墨 ${p.ink} / 主色 ${p.accent}`,
    );
    lines.push(`   ${p.vibe} · 适合：${p.bestFor}`);
  }
  lines.push('9. 自定义风格（发 1 个品牌主色 / 参考截图 / 参考网站 / 一句话材质词）');
  lines.push('');

  lines.push('【首推组合】');
  lines.push(
    `- 推荐：${recommended.index}. ${recommended.name}（${recommended.id}） · 字体性格 ${recommended.type} · 密度 ${recommended.density} · 母版「${recommended.archetype}」`,
  );
  lines.push(`- 理由：${recommended.reason}`);
  lines.push(`- 快捷生成：${recommended.command}`);
  lines.push('');

  lines.push('【下一步怎么选（零记忆）】');
  lines.push('直接回复数字 1~8 即可套用对应主题（回复 9 进入自定义风格），也可以顺手说一句偏好，例如「换深色」或「只要首屏」。');

  return lines.join('\n');
}

/* ---------- 6. CLI Entrypoint ---------- */

function printHelp() {
  console.log(`Usage: node analyze-project.mjs [dir] [options]

Options:
  --dir <path>    Project directory to analyze read-only (default: current directory)
  --json          Output structured JSON report
  --help          Show this help message`);
}

function parseArgs(argv) {
  let dir = process.cwd();
  let json = false;
  let help = false;
  for (let i = 0; i < argv.length; i += 1) {
    const a = argv[i];
    if (a === '--help' || a === '-h') help = true;
    else if (a === '--json') json = true;
    else if (a === '--dir') dir = argv[++i];
    else if (!a.startsWith('-')) dir = a;
    else throw new Error(`Unknown option: ${a} (use --help for usage)`);
  }
  return { dir: path.resolve(dir), json, help };
}

function main() {
  const opts = parseArgs(process.argv.slice(2));
  if (opts.help) {
    printHelp();
    return;
  }
  if (!fs.existsSync(opts.dir) || !fs.statSync(opts.dir).isDirectory()) {
    throw new Error(`Directory not found: ${opts.dir}`);
  }

  const scan = walkProject(opts.dir);
  const pkg = readJsonSafe(path.join(opts.dir, 'package.json'));
  const readme = readReadmeSummary(opts.dir);
  const stacks = detectStacks(opts.dir, pkg, scan);
  const styleHealth = inspectCssFiles(opts.dir, scan.cssFiles);
  const { recommended, ranking } = scorePresets(opts.dir, pkg, readme, scan, stacks);

  const report = {
    project: {
      root: opts.dir,
      name: pkg?.name || path.basename(opts.dir),
      description: pkg?.description || '',
      readmeFile: readme.file,
      stacks,
      htmlFiles: scan.htmlFiles.map((f) => path.relative(opts.dir, f).replace(/\\/g, '/')),
      cssFiles: scan.cssFiles.map((f) => path.relative(opts.dir, f).replace(/\\/g, '/')),
    },
    styleHealth,
    presets: PRESETS.map(({ keywords, ...rest }) => rest),
    recommended,
    ranking,
  };

  if (opts.json) {
    console.log(JSON.stringify(report, null, 2));
  } else {
    console.log(formatHumanReport(report));
  }
}

try {
  main();
} catch (err) {
  console.error(`Error: ${err.message}`);
  process.exit(1);
}
