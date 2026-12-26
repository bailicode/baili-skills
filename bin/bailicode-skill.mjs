#!/usr/bin/env node
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const VERSION = '0.2.0';
const HERE = path.dirname(fileURLToPath(import.meta.url));
const PACKAGE_ROOT = path.resolve(HERE, '..');
const DEFAULT_SKILLS_DIR = path.join(PACKAGE_ROOT, 'skills');

const CORE_SKILLS = [
  'baili',
  'baili-init',
  'baili-scan',
  'baili-add',
  'baili-do',
  'baili-dodo',
  'baili-fix',
  'baili-done',
  'baili-clean',
];

const OPTIONAL_SKILLS = [
  'baili-ux',
  'baili-taste',
];

const EXPECTED_SKILLS = [...CORE_SKILLS, ...OPTIONAL_SKILLS];
const OPTIONAL_SKILL_SET = new Set(OPTIONAL_SKILLS);

function skillTier(id) {
  return OPTIONAL_SKILL_SET.has(id) ? 'optional' : 'core';
}

const MAX_SKILL_LINES = 100;
const MAX_DESCRIPTION_LEN = 1024;
const BAILI_TYPO_RE = /\.baili\/(DECISION\.md|PROJ\.md|TODOS\.md|MAPS\.md|PROJECT_MAP\.md)\b/gi;

const EXCLUDED_TOP_LEVEL = new Set([
  'node_modules',
  '.git',
  '.DS_Store',
]);

function exists(target) {
  try {
    fs.accessSync(target);
    return true;
  } catch {
    return false;
  }
}

function home(...parts) {
  return path.join(os.homedir(), ...parts);
}

function fromEnv(name, fallback) {
  const value = process.env[name]?.trim();
  return value ? path.resolve(value) : fallback;
}

function xdgHome() {
  return fromEnv('XDG_CONFIG_HOME', home('.config'));
}

const DSH_HOME = fromEnv('DSH_HOME', home('.dsh'));
const WORKBUDDY_HOME = fromEnv('WORKBUDDY_HOME', home('.workbuddy'));

const AGENTS = {
  universal: {
    display: 'Universal (.agents)',
    project: ['.agents/skills'],
    global: [home('.agents', 'skills')],
    detect: [home('.agents')],
  },
  'claude-code': {
    display: 'Claude Code',
    project: ['.claude/skills'],
    global: [home('.claude', 'skills')],
    detect: [home('.claude')],
  },
  codex: {
    display: 'OpenAI Codex',
    project: ['.agents/skills'],
    global: [path.join(fromEnv('CODEX_HOME', home('.codex')), 'skills')],
    detect: [fromEnv('CODEX_HOME', home('.codex'))],
  },
  cursor: {
    display: 'Cursor',
    project: ['.agents/skills'],
    global: [home('.cursor', 'skills')],
    detect: [home('.cursor')],
  },
  'gemini-cli': {
    display: 'Gemini CLI',
    project: ['.agents/skills'],
    global: [home('.gemini', 'skills')],
    detect: [home('.gemini')],
  },
  'github-copilot': {
    display: 'GitHub Copilot',
    project: ['.agents/skills'],
    global: [home('.copilot', 'skills')],
    detect: [home('.copilot')],
  },
  opencode: {
    display: 'OpenCode',
    project: ['.agents/skills'],
    global: [path.join(xdgHome(), 'opencode', 'skills')],
    detect: [path.join(xdgHome(), 'opencode')],
  },
  cline: {
    display: 'Cline',
    project: ['.agents/skills'],
    global: [home('.agents', 'skills')],
    detect: [home('.cline')],
  },
  roo: {
    display: 'Roo Code',
    project: ['.roo/skills'],
    global: [home('.roo', 'skills')],
    detect: [home('.roo')],
  },
  windsurf: {
    display: 'Windsurf',
    project: ['.windsurf/skills'],
    global: [home('.codeium', 'windsurf', 'skills')],
    detect: [home('.codeium', 'windsurf')],
  },
  'qwen-code': {
    display: 'Qwen Code',
    project: ['.qwen/skills'],
    global: [home('.qwen', 'skills')],
    detect: [home('.qwen')],
  },
  lingma: {
    display: 'Lingma',
    project: ['.lingma/skills'],
    global: [home('.lingma', 'skills')],
    detect: [home('.lingma')],
  },
  'kimi-code-cli': {
    display: 'Kimi Code CLI',
    project: ['.agents/skills'],
    global: [home('.agents', 'skills')],
    detect: [home('.kimi')],
  },
  antigravity: {
    display: 'Antigravity',
    project: ['.agents/skills'],
    global: [home('.gemini', 'config', 'skills')],
    detect: [home('.gemini', 'config')],
  },
  trae: {
    display: 'Trae',
    project: ['.trae/skills'],
    global: [home('.trae', 'skills')],
    detect: [home('.trae')],
  },
  continue: {
    display: 'Continue',
    project: ['.continue/skills'],
    global: [home('.continue', 'skills')],
    detect: [home('.continue')],
  },
  augment: {
    display: 'Augment',
    project: ['.augment/skills'],
    global: [home('.augment', 'skills')],
    detect: [home('.augment')],
  },
  goose: {
    display: 'Goose',
    project: ['.goose/skills'],
    global: [path.join(xdgHome(), 'goose', 'skills')],
    detect: [path.join(xdgHome(), 'goose')],
  },
  junie: {
    display: 'Junie',
    project: ['.junie/skills'],
    global: [home('.junie', 'skills')],
    detect: [home('.junie')],
  },
  codebuddy: {
    display: 'CodeBuddy',
    project: ['.codebuddy/skills'],
    global: [home('.codebuddy', 'skills')],
    detect: [home('.codebuddy')],
  },
  dsh: {
    display: 'DeepSeek Harness (dsh)',
    project: ['.dsh/skills', '.agents/skills'],
    global: [path.join(DSH_HOME, 'skills'), home('.agents', 'skills')],
    detect: [DSH_HOME, home('.agents')],
  },
  workbuddy: {
    display: 'WorkBuddy',
    project: ['.workbuddy/skills', '.codebuddy/skills'],
    global: [path.join(WORKBUDDY_HOME, 'skills'), home('.codebuddy', 'skills')],
    detect: [WORKBUDDY_HOME, home('.codebuddy')],
  },
  'workbuddy-ai': {
    display: 'WorkBuddy AI',
    project: ['.workbuddy/skills', '.codebuddy/skills'],
    global: [path.join(WORKBUDDY_HOME, 'skills'), home('.codebuddy', 'skills')],
    detect: [WORKBUDDY_HOME, home('.codebuddy')],
  },
};

const ALIASES = {
  agents: 'universal',
  deepseek: 'dsh',
  'deepseek-harness': 'dsh',
  dshhome: 'dsh',
  wb: 'workbuddy',
  workbuddyai: 'workbuddy-ai',
  'wb-ai': 'workbuddy-ai',
};

function canonicalAgent(name) {
  const key = String(name).toLowerCase().trim();
  return ALIASES[key] || key;
}

function isDetected(key) {
  return (AGENTS[key].detect || []).some(exists);
}

function fail(message) {
  throw new Error(message);
}

function parseFrontmatter(rawText) {
  const normalized = rawText.replace(/\r\n/g, '\n');
  const match = normalized.match(/^---\n([\s\S]*?)\n---(?:\n|$)/);
  if (!match) return null;

  const lines = match[1].split('\n');
  const data = {};
  let i = 0;

  while (i < lines.length) {
    const line = lines[i];
    if (!line.trim() || line.trim().startsWith('#')) {
      i += 1;
      continue;
    }
    const kv = line.match(/^([A-Za-z0-9_-]+):\s*(.*)$/);
    if (!kv) {
      i += 1;
      continue;
    }
    const key = kv[1];
    const rest = kv[2].trim();

    if (/^[>|][+-]?$/.test(rest)) {
      const fold = rest.startsWith('>');
      const blockLines = [];
      i += 1;
      while (i < lines.length) {
        const nextLine = lines[i];
        if (/^\s+/.test(nextLine)) {
          blockLines.push(nextLine.trim());
          i += 1;
        } else if (!nextLine.trim()) {
          blockLines.push('');
          i += 1;
        } else {
          break;
        }
      }
      while (blockLines.length && blockLines[blockLines.length - 1] === '') {
        blockLines.pop();
      }
      data[key] = fold
        ? blockLines.join(' ').replace(/\s+/g, ' ').trim()
        : blockLines.join('\n').trim();
    } else {
      let value = rest;
      if (
        (value.startsWith('"') && value.endsWith('"')) ||
        (value.startsWith("'") && value.endsWith("'"))
      ) {
        value = value.slice(1, -1);
      }
      data[key] = value;
      i += 1;
    }
  }

  return data;
}

function countLines(rawText) {
  const normalized = rawText.replace(/\r\n/g, '\n');
  const withoutTrailingNewline = normalized.endsWith('\n')
    ? normalized.slice(0, -1)
    : normalized;
  return withoutTrailingNewline ? withoutTrailingNewline.split('\n').length : 0;
}

function stripCodeFromMarkdown(rawText) {
  const normalized = rawText.replace(/\r\n/g, '\n');
  // Remove fenced code blocks (``` or ~~~)
  const withoutFences = normalized.replace(/^(```|~~~)[^\n]*\n[\s\S]*?^\1[ \t]*$/gm, '');
  // Remove inline code spans
  return withoutFences.replace(/`[^`\n]+`/g, '');
}

function listMarkdownFiles(dir) {
  const results = [];
  if (!exists(dir)) return results;
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      results.push(...listMarkdownFiles(full));
    } else if (entry.isFile() && entry.name.toLowerCase().endsWith('.md')) {
      results.push(full);
    }
  }
  return results;
}

function isSameOrInside(child, parent) {
  const relative = path.relative(parent, child);
  if (!relative) return true;
  return !relative.startsWith('..') && !path.isAbsolute(relative);
}

function overlaps(a, b) {
  const normA = path.resolve(a).toLowerCase();
  const normB = path.resolve(b).toLowerCase();
  return isSameOrInside(normA, normB) || isSameOrInside(normB, normA);
}

function discoverSkills(skillsDir = DEFAULT_SKILLS_DIR) {
  if (!exists(skillsDir)) return [];
  const entries = fs
    .readdirSync(skillsDir, { withFileTypes: true })
    .filter((entry) => entry.isDirectory())
    .sort((a, b) => a.name.localeCompare(b.name));

  const skills = [];
  for (const entry of entries) {
    const dir = path.join(skillsDir, entry.name);
    const skillFile = path.join(dir, 'SKILL.md');
    if (!exists(skillFile)) continue;
    const raw = fs.readFileSync(skillFile, 'utf8');
    const fm = parseFrontmatter(raw);
    skills.push({
      id: entry.name,
      name: fm?.name || entry.name,
      tier: skillTier(entry.name),
      description: fm?.description || '',
      lines: countLines(raw),
      dir,
      skillFile,
    });
  }
  return skills;
}

function validateSkills(skillsDir = DEFAULT_SKILLS_DIR, options = {}) {
  const isDefaultDir =
    path.resolve(skillsDir).toLowerCase() === path.resolve(DEFAULT_SKILLS_DIR).toLowerCase();
  const requireSuite = options.requireSuite ?? isDefaultDir;
  const errors = [];
  const checkedSkills = [];

  if (!exists(skillsDir)) {
    return {
      ok: false,
      skillsDir,
      checked: [],
      errors: [`找不到 skills 目录: ${skillsDir}`],
    };
  }

  const dirs = fs
    .readdirSync(skillsDir, { withFileTypes: true })
    .filter((entry) => entry.isDirectory())
    .map((entry) => entry.name)
    .sort();

  if (requireSuite) {
    for (const expected of EXPECTED_SKILLS) {
      if (!dirs.includes(expected)) {
        errors.push(`[suite] 缺少必需技能目录: ${expected}`);
      }
    }
  }

  for (const dirName of dirs) {
    const skillDir = path.join(skillsDir, dirName);
    const skillFile = path.join(skillDir, 'SKILL.md');
    const skillErrors = [];

    if (!exists(skillFile)) {
      skillErrors.push(`缺少 SKILL.md`);
      errors.push(`[${dirName}] 缺少 SKILL.md`);
      checkedSkills.push({ name: dirName, ok: false, lines: 0, errors: skillErrors });
      continue;
    }

    const rawSkill = fs.readFileSync(skillFile, 'utf8');
    const lineCount = countLines(rawSkill);
    const fm = parseFrontmatter(rawSkill);

    if (!fm) {
      skillErrors.push(`SKILL.md 缺少合法 YAML frontmatter`);
    } else {
      if (fm.name !== dirName) {
        skillErrors.push(`frontmatter name "${fm.name || ''}" 与目录名 "${dirName}" 不一致`);
      }
      const desc = (fm.description || '').trim();
      if (!desc) {
        skillErrors.push(`frontmatter description 不能为空`);
      } else {
        if (desc.length > MAX_DESCRIPTION_LEN) {
          skillErrors.push(`frontmatter description 超过 ${MAX_DESCRIPTION_LEN} 字符 (${desc.length})`);
        }
        if (!(/use when/i.test(desc) || desc.includes('当') || desc.includes('用于'))) {
          skillErrors.push(`frontmatter description 缺少触发说明（如 "Use when..."）`);
        }
      }
    }

    if (lineCount > MAX_SKILL_LINES) {
      skillErrors.push(`SKILL.md 行数超过 ${MAX_SKILL_LINES} 行 (${lineCount} 行)`);
    }

    const mdFiles = listMarkdownFiles(skillDir);
    for (const mdFile of mdFiles) {
      const relMd = path.relative(skillDir, mdFile);
      const rawMd = fs.readFileSync(mdFile, 'utf8');
      const cleaned = stripCodeFromMarkdown(rawMd);

      // Check broken or escaping relative links
      const linkRe = /!?\[[^\]]*\]\(([^)]+)\)/g;
      let match;
      while ((match = linkRe.exec(cleaned)) !== null) {
        let target = match[1].trim();
        if (target.startsWith('<') && target.endsWith('>')) {
          target = target.slice(1, -1).trim();
        }
        // Strip optional title after whitespace
        target = target.split(/\s+/)[0];
        if (
          !target ||
          target.startsWith('#') ||
          /^(https?:|mailto:|file:|tel:)/i.test(target)
        ) {
          continue;
        }
        const withoutFragment = target.split('#')[0];
        if (!withoutFragment) continue;

        const resolved = path.resolve(path.dirname(mdFile), withoutFragment);
        if (!isSameOrInside(resolved, skillDir)) {
          skillErrors.push(`${relMd}: 禁止跨技能相对路径链接 "${target}"`);
          continue;
        }
        if (!exists(resolved)) {
          skillErrors.push(`${relMd}: 相对链接目标不存在 "${target}"`);
        }
      }

      // Check canonical .baili/ filename typos
      BAILI_TYPO_RE.lastIndex = 0;
      let typoMatch;
      while ((typoMatch = BAILI_TYPO_RE.exec(rawMd)) !== null) {
        skillErrors.push(`${relMd}: 非标准档案文件名 "${typoMatch[0]}"（应使用 PROJECT.md/MAP.md/TODO.md/DECISIONS.md）`);
      }
    }

    for (const msg of skillErrors) {
      errors.push(`[${dirName}] ${msg}`);
    }
    checkedSkills.push({
      name: dirName,
      ok: skillErrors.length === 0,
      lines: lineCount,
      errors: skillErrors,
    });
  }

  return {
    ok: errors.length === 0,
    skillsDir,
    checked: checkedSkills,
    errors,
  };
}

function copySkillDir(sourceDir, destDir, installDest) {
  const entries = fs.readdirSync(sourceDir, { withFileTypes: true }).filter((entry) => {
    if (EXCLUDED_TOP_LEVEL.has(entry.name)) return false;
    const source = path.join(sourceDir, entry.name);
    return !overlaps(source, installDest);
  });

  fs.mkdirSync(destDir, { recursive: true });
  for (const entry of entries) {
    const source = path.join(sourceDir, entry.name);
    const dest = path.join(destDir, entry.name);
    if (entry.isDirectory()) {
      copySkillDir(source, dest, installDest);
    } else {
      fs.copyFileSync(source, dest);
    }
  }
}

function printHelp() {
  console.log(`bailicode-skill v${VERSION}

用法:
  bailicode-skill add [options]            # 默认安装核心 9 个 baili-* 技能（-s baili-ux,baili-taste 或 -s "*" 安装扩展）
  bailicode-skill use [options]            # 等价于 add，并在结束后给出上手提示
  bailicode-skill remove [options]         # 安全卸载套件技能（核心 + 可选扩展，不误删其他无关技能）
  bailicode-skill list [--json]            # 分组列出核心/扩展技能与支持的 Agent 平台
  bailicode-skill agents [--json]          # list 的别名
  bailicode-skill validate [--dir <path>] [--json]

选项:
  -a, --agent <names>   目标平台，逗号分隔或重复传入，例如 universal,claude-code,dsh
      --all             操作本机检测到的所有平台
  -p, --project [dir]   工程级作用域，默认当前目录；可指定目录
  -g, --global          用户级作用域（跨工程可用）
  -s, --skill <names>   指定技能子集，逗号分隔（默认核心 9 个；"*" 表示核心 + 可选扩展全部）
      --link            使用软链接（Windows 下为 junction）
      --copy            使用文件复制（默认）
  -f, --force           覆盖已存在的同名技能目录
      --dry-run         只打印计划，不写入或删除文件
      --dir <path>      validate 时指定要校验的 skills 目录
  -y, --yes             跳过确认（当前版本无交互提示）
      --json            list / validate 输出 JSON
  -h, --help            显示帮助
  -v, --version         显示版本

示例:
  bailicode-skill validate
  bailicode-skill add -a universal -g -f
  bailicode-skill add -a universal -g -f -s baili-ux
  bailicode-skill add -a universal -g -f -s baili-taste
  bailicode-skill add -a universal -g -f -s "*"
  bailicode-skill add --all -g --dry-run
  bailicode-skill add -a universal -p ./my-app -s baili,baili-dodo
  bailicode-skill remove -a universal -p ./my-app
`);
}

function parseArgs(argv) {
  const opts = {
    command: null,
    agents: [],
    all: false,
    project: null,
    global: false,
    skills: [],
    link: false,
    force: false,
    dryRun: false,
    yes: false,
    json: false,
    help: false,
    version: false,
    dir: null,
  };

  let i = 0;
  if (argv[0] && !argv[0].startsWith('-')) {
    opts.command = argv[0].toLowerCase();
    i += 1;
  }

  const take = (flag) => {
    const value = argv[i + 1];
    if (value === undefined || value.startsWith('-')) fail(`${flag} 缺少参数`);
    i += 1;
    return value;
  };

  for (; i < argv.length; i += 1) {
    const arg = argv[i];
    switch (arg) {
      case '-a':
      case '--agent':
        opts.agents.push(
          ...take(arg)
            .split(',')
            .map((item) => item.trim())
            .filter(Boolean),
        );
        break;
      case '--all':
        opts.all = true;
        break;
      case '-p':
      case '--project': {
        const next = argv[i + 1];
        if (next && !next.startsWith('-')) {
          opts.project = path.resolve(next);
          i += 1;
        } else {
          opts.project = process.cwd();
        }
        break;
      }
      case '-g':
      case '--global':
        opts.global = true;
        break;
      case '-s':
      case '--skill':
        opts.skills.push(
          ...take(arg)
            .split(',')
            .map((item) => item.trim())
            .filter(Boolean),
        );
        break;
      case '--link':
        opts.link = true;
        break;
      case '--copy':
        opts.link = false;
        break;
      case '-f':
      case '--force':
        opts.force = true;
        break;
      case '--dry-run':
        opts.dryRun = true;
        break;
      case '--dir':
        opts.dir = path.resolve(take(arg));
        break;
      case '-y':
      case '--yes':
        opts.yes = true;
        break;
      case '--json':
        opts.json = true;
        break;
      case '-h':
      case '--help':
        opts.help = true;
        break;
      case '-v':
      case '--version':
        opts.version = true;
        break;
      default:
        if (arg.startsWith('-')) fail(`未知参数: ${arg}`);
        opts.agents.push(arg);
    }
  }

  if (!opts.command) opts.command = 'help';
  if (
    ['add', 'use', 'remove', 'uninstall'].includes(opts.command) &&
    !opts.global &&
    !opts.project
  ) {
    opts.project = process.cwd();
  }
  return opts;
}

function selectedAgents(opts) {
  let keys;
  if (opts.all) {
    keys = Object.keys(AGENTS).filter(isDetected);
    if (!keys.length) fail('未检测到任何已安装平台，请改用 --agent 明确指定');
  } else if (opts.agents.length) {
    keys = [...new Set(opts.agents.map(canonicalAgent))];
    const unknown = keys.filter((key) => !AGENTS[key]);
    if (unknown.length) {
      fail(`未知平台: ${unknown.join(', ')}。可运行 list 查看支持的 ID`);
    }
  } else {
    fail('缺少目标平台，请使用 --agent 或 --all；运行 help 查看用法');
  }
  return keys;
}

function selectedSkills(opts, availableSkills, options = {}) {
  const byId = new Map(availableSkills.map((s) => [s.id, s]));
  const includeOptionalByDefault = options.includeOptionalByDefault ?? false;
  if (opts.skills.includes('*')) {
    return availableSkills;
  }
  if (!opts.skills.length) {
    if (includeOptionalByDefault) {
      return availableSkills;
    }
    const core = availableSkills.filter((s) => !OPTIONAL_SKILL_SET.has(s.id));
    return core.length ? core : availableSkills;
  }
  const unique = [...new Set(opts.skills)];
  const unknown = unique.filter((id) => !byId.has(id));
  if (unknown.length) {
    fail(
      `未知技能: ${unknown.join(', ')}。可用技能: ${availableSkills.map((s) => s.id).join(', ')}`,
    );
  }
  return unique.map((id) => byId.get(id));
}

function targetDirs(key, opts) {
  const spec = AGENTS[key];
  if (opts.project) {
    return spec.project.map((relative) => path.resolve(opts.project, ...relative.split('/')));
  }
  return spec.global;
}

function collectDestinations(keys, skills, opts) {
  const baseDirs = [];
  const seenBase = new Set();

  for (const key of keys) {
    for (const dir of targetDirs(key, opts)) {
      const norm = path.resolve(dir).toLowerCase();
      if (!seenBase.has(norm)) {
        seenBase.add(norm);
        baseDirs.push({ key, dir });
      }
    }
  }

  const destinations = [];
  for (const { key, dir } of baseDirs) {
    for (const skill of skills) {
      destinations.push({
        key,
        skill,
        dest: path.join(dir, skill.id),
      });
    }
  }
  return destinations;
}

function install(opts) {
  if (opts.project && opts.global) fail('--project 和 --global 不能同时使用');
  const available = discoverSkills(DEFAULT_SKILLS_DIR);
  if (!available.length) fail(`找不到任何技能: ${DEFAULT_SKILLS_DIR}`);

  const skills = selectedSkills(opts, available, { includeOptionalByDefault: false });
  const keys = selectedAgents(opts);
  const destinations = collectDestinations(keys, skills, opts);
  const scope = opts.project ? 'project' : 'global';

  let changed = 0;
  let skipped = 0;

  console.log(`技能数量: ${skills.length} (${skills.map((s) => s.id).join(', ')})`);
  console.log(`作用域: ${scope}`);
  console.log(`模式: ${opts.link ? 'link' : 'copy'}`);
  console.log('');

  for (const { key, skill, dest } of destinations) {
    const alreadyExists = exists(dest);
    console.log(`[${key}] ${skill.id} -> ${dest}${alreadyExists ? '  (已存在)' : ''}`);
    if (opts.dryRun) continue;

    if (alreadyExists && !opts.force) {
      skipped += 1;
      console.log('  跳过：如需覆盖请加 --force');
      continue;
    }

    fs.mkdirSync(path.dirname(dest), { recursive: true });
    if (alreadyExists) fs.rmSync(dest, { recursive: true, force: true });

    if (opts.link) {
      fs.symlinkSync(skill.dir, dest, process.platform === 'win32' ? 'junction' : 'dir');
      console.log('  已链接');
    } else {
      copySkillDir(skill.dir, dest, dest);
      console.log('  已复制');
    }
    changed += 1;
  }

  console.log('');
  if (opts.dryRun) {
    console.log(`预演完成：共 ${destinations.length} 个目标，未写入文件。`);
  } else {
    console.log(`完成：${changed} 个目标已安装，${skipped} 个目标已跳过。`);
  }
  if (!opts.skills.length && OPTIONAL_SKILLS.length > 0) {
    console.log(
      `提示：另有可选扩展技能 (${OPTIONAL_SKILLS.join(', ')})，可按需使用 -s ${OPTIONAL_SKILLS.join(',')} 或 -s "*" 安装。`,
    );
  }
}

function uninstall(opts) {
  if (opts.project && opts.global) fail('--project 和 --global 不能同时使用');
  const suiteIds = EXPECTED_SKILLS.map((id) => ({ id }));
  const skills = selectedSkills(opts, suiteIds, { includeOptionalByDefault: true });
  const keys = selectedAgents(opts);
  const destinations = collectDestinations(keys, skills, opts);
  const scope = opts.project ? 'project' : 'global';

  let removed = 0;
  let missing = 0;

  console.log(`卸载技能: ${skills.map((s) => s.id).join(', ')}`);
  console.log(`作用域: ${scope}`);
  console.log('');

  for (const { key, skill, dest } of destinations) {
    const alreadyExists = exists(dest);
    if (!alreadyExists) {
      missing += 1;
      console.log(`[${key}] ${skill.id} -> ${dest}  (未安装，跳过)`);
      continue;
    }
    console.log(`[${key}] ${skill.id} -> ${dest}`);
    if (opts.dryRun) continue;

    fs.rmSync(dest, { recursive: true, force: true });
    console.log('  已移除');
    removed += 1;
  }

  console.log('');
  if (opts.dryRun) {
    console.log(`预演完成：共检查 ${destinations.length} 个目标，未删除文件。`);
  } else {
    console.log(`完成：${removed} 个目标已卸载，${missing} 个目标本就不存在。`);
  }
}

function printList(opts) {
  const skills = discoverSkills(DEFAULT_SKILLS_DIR).map((s) => ({
    id: s.id,
    name: s.name,
    tier: s.tier,
    lines: s.lines,
    description: s.description,
  }));

  const agents = Object.keys(AGENTS).map((key) => {
    const spec = AGENTS[key];
    return {
      id: key,
      name: spec.display,
      detected: isDetected(key),
      project: spec.project,
      global: spec.global,
    };
  });

  if (opts.json) {
    console.log(JSON.stringify({ version: VERSION, skills, agents }, null, 2));
    return;
  }

  const coreSkills = skills.filter((s) => s.tier === 'core');
  const optionalSkills = skills.filter((s) => s.tier === 'optional');

  console.log(`bailicode-skill 核心工作流（共 ${coreSkills.length} 个技能，add 默认安装）:`);
  for (const skill of coreSkills) {
    console.log(`  /${skill.id.padEnd(14)} (${skill.lines} 行)`);
  }

  if (optionalSkills.length) {
    console.log(
      `\n可选扩展技能（共 ${optionalSkills.length} 个，按需用 -s <name> 或 -s "*" 安装）:`,
    );
    for (const skill of optionalSkills) {
      console.log(`  /${skill.id.padEnd(14)} (${skill.lines} 行)`);
    }
  }

  console.log('\n支持的 Agent 平台:');
  console.log('平台 ID'.padEnd(22) + '名称'.padEnd(28) + '本机检测');
  for (const row of agents) {
    console.log(row.id.padEnd(22) + row.name.padEnd(28) + (row.detected ? '已检测到' : '-'));
  }
}

function printValidate(opts) {
  const targetDir = opts.dir || DEFAULT_SKILLS_DIR;
  const result = validateSkills(targetDir);

  if (opts.json) {
    console.log(JSON.stringify(result, null, 2));
  } else if (result.ok) {
    console.log(`校验通过：${result.checked.length}/${result.checked.length} 个技能全部符合规范`);
    for (const item of result.checked) {
      console.log(`  [OK] ${item.name.padEnd(14)} (${item.lines} 行)`);
    }
  } else {
    console.error(`校验失败：发现 ${result.errors.length} 个问题`);
    for (const err of result.errors) {
      console.error(`  [ERR] ${err}`);
    }
  }

  if (!result.ok) {
    process.exitCode = 1;
  }
}

function main() {
  const opts = parseArgs(process.argv.slice(2));
  if (opts.help) {
    printHelp();
    return;
  }
  if (opts.version) {
    console.log(VERSION);
    return;
  }
  switch (opts.command) {
    case 'help':
      printHelp();
      return;
    case 'list':
    case 'agents':
      printList(opts);
      return;
    case 'validate':
      printValidate(opts);
      return;
    case 'add':
    case 'use':
      install(opts);
      if (opts.command === 'use') {
        console.log('\n刷新或新开 Agent 会话后，输入 /baili 即可开始使用。');
      }
      return;
    case 'remove':
    case 'uninstall':
      uninstall(opts);
      return;
    default:
      fail(`未知命令: ${opts.command}。运行 help 查看用法`);
  }
}

try {
  main();
} catch (error) {
  console.error(`错误: ${error.message}`);
  process.exitCode = 1;
}
