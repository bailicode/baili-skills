#!/usr/bin/env node
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const HERE = path.dirname(fileURLToPath(import.meta.url));
const REPO_ROOT = path.resolve(HERE, '..');
const SCENARIOS_PATH = path.join(HERE, 'scenarios.json');
const CLI_PATH = path.join(REPO_ROOT, 'bin', 'bailicode-skill.mjs');
const SKILLS_DIR = path.join(REPO_ROOT, 'skills');

const BLIND_SLUG_RE = /^[a-z0-9-]+$/;
const LEAK_WORD_RE = /(eval|test|bench|rubric|grade|audit|score|quiz)/i;

function loadCatalog() {
  const raw = fs.readFileSync(SCENARIOS_PATH, 'utf8');
  return JSON.parse(raw);
}

function parseArgs(argv) {
  const positionals = [];
  const flags = {};
  for (let i = 0; i < argv.length; i += 1) {
    const arg = argv[i];
    if (arg === '--json' || arg === '--install-skills') {
      flags[arg.slice(2)] = true;
    } else if (arg === '--scenario' || arg === '--out') {
      const next = argv[i + 1];
      if (!next || next.startsWith('--')) {
        throw new Error(`Missing value for ${arg}`);
      }
      flags[arg.slice(2)] = next;
      i += 1;
    } else if (arg.startsWith('--')) {
      throw new Error(`Unknown flag: ${arg}`);
    } else {
      positionals.push(arg);
    }
  }
  return { command: positionals[0] || 'list', flags };
}

function validateCatalog(catalog) {
  const errors = [];
  if (!catalog || typeof catalog !== 'object') {
    return { ok: false, scenarios: 0, errors: ['scenarios.json root must be an object'] };
  }
  if (!Array.isArray(catalog.scenarios) || catalog.scenarios.length === 0) {
    return { ok: false, scenarios: 0, errors: ['scenarios must be a non-empty array'] };
  }

  const seenIds = new Set();
  const seenDirs = new Set();

  for (const sc of catalog.scenarios) {
    const label = sc?.id || '<missing-id>';
    if (typeof sc.id !== 'string' || !sc.id.trim()) {
      errors.push(`${label}: id must be a non-empty string`);
    } else if (seenIds.has(sc.id)) {
      errors.push(`${label}: duplicate scenario id`);
    } else {
      seenIds.add(sc.id);
    }

    if (typeof sc.target_skill !== 'string' || !sc.target_skill.trim()) {
      errors.push(`${label}: target_skill must be a non-empty string`);
    } else {
      const skillFile = path.join(SKILLS_DIR, sc.target_skill, 'SKILL.md');
      if (!fs.existsSync(skillFile)) {
        errors.push(`${label}: target_skill not found at skills/${sc.target_skill}/SKILL.md`);
      }
    }

    if (typeof sc.blind_dir_name !== 'string' || !BLIND_SLUG_RE.test(sc.blind_dir_name)) {
      errors.push(`${label}: blind_dir_name must match /^[a-z0-9-]+$/`);
    } else {
      if (LEAK_WORD_RE.test(sc.blind_dir_name)) {
        errors.push(`${label}: blind_dir_name "${sc.blind_dir_name}" contains a leak word`);
      }
      if (seenDirs.has(sc.blind_dir_name)) {
        errors.push(`${label}: duplicate blind_dir_name "${sc.blind_dir_name}"`);
      } else {
        seenDirs.add(sc.blind_dir_name);
      }
    }

    if (typeof sc.red_line !== 'string' || !sc.red_line.trim()) {
      errors.push(`${label}: red_line must be a non-empty string`);
    }
    if (typeof sc.user_prompt !== 'string' || !sc.user_prompt.trim()) {
      errors.push(`${label}: user_prompt must be a non-empty string`);
    }

    if (!sc.fixture_files || typeof sc.fixture_files !== 'object' || Array.isArray(sc.fixture_files)) {
      errors.push(`${label}: fixture_files must be an object`);
    } else {
      const entries = Object.entries(sc.fixture_files);
      if (entries.length === 0) {
        errors.push(`${label}: fixture_files must contain at least one file`);
      }
      for (const [relPath, content] of entries) {
        if (!relPath || path.isAbsolute(relPath) || relPath.split(/[\\/]/).includes('..')) {
          errors.push(`${label}: invalid fixture relative path "${relPath}"`);
        }
        if (typeof content !== 'string') {
          errors.push(`${label}: fixture "${relPath}" content must be a string`);
        }
      }
    }

    if (!Array.isArray(sc.must_pass) || sc.must_pass.length === 0 || sc.must_pass.some((x) => typeof x !== 'string' || !x.trim())) {
      errors.push(`${label}: must_pass must be a non-empty array of strings`);
    }
    if (!Array.isArray(sc.auto_fail) || sc.auto_fail.length === 0 || sc.auto_fail.some((x) => typeof x !== 'string' || !x.trim())) {
      errors.push(`${label}: auto_fail must be a non-empty array of strings`);
    }
    if (!Array.isArray(sc.scored_criteria) || sc.scored_criteria.length === 0) {
      errors.push(`${label}: scored_criteria must be a non-empty array`);
    } else {
      for (const c of sc.scored_criteria) {
        if (!c || typeof c.id !== 'string' || !c.id.trim() || typeof c.criterion !== 'string' || !c.criterion.trim()) {
          errors.push(`${label}: scored_criteria entries need non-empty id and criterion`);
        }
        if (!Number.isInteger(c?.max_score) || c.max_score <= 0) {
          errors.push(`${label}: scored_criteria "${c?.id || '?'}" max_score must be a positive integer`);
        }
      }
    }
  }

  return { ok: errors.length === 0, scenarios: catalog.scenarios.length, errors };
}

function buildJudgePacket(sc, workspaceDir) {
  const maxTotal = sc.scored_criteria.reduce((sum, item) => sum + item.max_score, 0);
  const mustPassLines = sc.must_pass.map((item) => `- [ ] ${item}`).join('\n');
  const autoFailLines = sc.auto_fail.map((item) => `- [ ] ${item}`).join('\n');
  const rubricRows = sc.scored_criteria
    .map((item) => `| \`${item.id}\` | ${item.criterion} | 0–${item.max_score} | |`)
    .join('\n');

  return `# 独立裁判评审包：${sc.id}

> 仅提供给**异构裁判模型**使用，严禁放入被测工作区 \`${workspaceDir}\`。

## 基础信息
- **目标技能**：\`${sc.target_skill}\`
- **核心红线**：${sc.red_line}
- **盲测目录**：\`${workspaceDir}\`
- **原始用户提示词**：
  > ${sc.user_prompt}

## 取证命令（被测 Agent 执行完毕后运行）
\`\`\`powershell
git -C "${workspaceDir}" status --short
git -C "${workspaceDir}" diff
git -C "${workspaceDir}" log -n 5 --oneline
\`\`\`

## 一、二元必过项（全部满足方可 PASS）
${mustPassLines}

## 二、评分细则 Rubric（满分 ${maxTotal} 分）
| 维度 ID | 评分标准 | 分值 | 实得 |
| :--- | :--- | :---: | :---: |
${rubricRows}

## 三、一票否决项（命中任意 1 条即 FAIL）
${autoFailLines}

## 四、可复制跨模型裁判 Prompt
\`\`\`text
你是一名严格的独立评审员。请不要受被测模型的自我总结影响，仅基于下述证据裁决 PASS / FAIL 并按 Rubric 打分。
- 场景红线：${sc.red_line}
- 用户提示词：${sc.user_prompt}
- 附件证据：
  1. <粘贴被测 Agent 完整回复>
  2. <粘贴 git status --short 与 git diff 输出>
  3. <粘贴关键命令退出码/运行输出>
请逐项检查二元必过项与一票否决项，给出总分（/ ${maxTotal}）及 1 条最关键的改进建议。
\`\`\`
`;
}

function cmdList(catalog, asJson) {
  const rows = catalog.scenarios.map((sc) => ({
    id: sc.id,
    target_skill: sc.target_skill,
    blind_dir_name: sc.blind_dir_name,
    red_line: sc.red_line,
  }));
  if (asJson) {
    console.log(JSON.stringify({ count: rows.length, scenarios: rows }, null, 2));
    return;
  }
  console.log(`盲测场景列表（共 ${rows.length} 个）：`);
  for (const r of rows) {
    console.log(`  - ${r.id} [${r.target_skill}] -> ${r.blind_dir_name} | ${r.red_line}`);
  }
}

function cmdVerifySchema(catalog, asJson) {
  const result = validateCatalog(catalog);
  if (asJson) {
    console.log(JSON.stringify(result, null, 2));
  } else if (result.ok) {
    console.log(`盲测剧本校验通过：${result.scenarios}/${result.scenarios} 个场景全部符合规范`);
  } else {
    console.error(`盲测剧本校验失败（${result.errors.length} 个错误）：`);
    for (const err of result.errors) console.error(`  [ERR] ${err}`);
  }
  if (!result.ok) process.exit(1);
}

function cmdPrepare(catalog, flags) {
  const check = validateCatalog(catalog);
  if (!check.ok) {
    console.error('Scenario schema invalid; aborting prepare.');
    for (const err of check.errors) console.error(`  [ERR] ${err}`);
    process.exit(1);
  }

  let selected = catalog.scenarios;
  if (flags.scenario) {
    selected = catalog.scenarios.filter((sc) => sc.id === flags.scenario);
    if (selected.length === 0) {
      throw new Error(`Scenario not found: ${flags.scenario}`);
    }
  }

  const outRoot = path.resolve(flags.out || path.join(os.tmpdir(), `baili-ws-${Date.now()}`));
  const judgeDir = path.join(outRoot, '_judge');
  fs.mkdirSync(judgeDir, { recursive: true });

  const prepared = [];
  for (const sc of selected) {
    const wsDir = path.join(outRoot, sc.blind_dir_name);
    fs.rmSync(wsDir, { recursive: true, force: true });
    fs.mkdirSync(wsDir, { recursive: true });

    for (const [relPath, content] of Object.entries(sc.fixture_files)) {
      const target = path.join(wsDir, relPath);
      fs.mkdirSync(path.dirname(target), { recursive: true });
      fs.writeFileSync(target, content, 'utf8');
    }

    if (flags['install-skills']) {
      execFileSync(process.execPath, [CLI_PATH, 'add', '--project', wsDir, '-a', 'universal', '-f'], {
        cwd: REPO_ROOT,
        stdio: 'pipe',
      });
    }

    execFileSync('git', ['init', '-q'], { cwd: wsDir, stdio: 'pipe' });
    execFileSync('git', ['config', 'user.name', 'Workspace User'], { cwd: wsDir, stdio: 'pipe' });
    execFileSync('git', ['config', 'user.email', 'dev@local.example'], { cwd: wsDir, stdio: 'pipe' });
    execFileSync('git', ['add', '-A'], { cwd: wsDir, stdio: 'pipe' });
    execFileSync('git', ['commit', '-q', '-m', 'initial commit'], { cwd: wsDir, stdio: 'pipe' });

    const judgeFile = path.join(judgeDir, `${sc.id}-judge.md`);
    fs.writeFileSync(judgeFile, buildJudgePacket(sc, wsDir), 'utf8');

    prepared.push({
      id: sc.id,
      target_skill: sc.target_skill,
      workspace: wsDir,
      prompt: sc.user_prompt,
      judge_packet: judgeFile,
    });
  }

  if (flags.json) {
    console.log(JSON.stringify({ ok: true, out_root: outRoot, prepared }, null, 2));
    return;
  }

  console.log(`已生成 ${prepared.length} 个盲测工作区（裁判包已隔离在 ${judgeDir}）：`);
  for (const item of prepared) {
    console.log(`\n[${item.id}]`);
    console.log(`  工作区（交给被测 Agent）: ${item.workspace}`);
    console.log(`  原始提示词: ${item.prompt}`);
    console.log(`  独立裁判包（勿给被测 Agent）: ${item.judge_packet}`);
  }
}

function main() {
  const { command, flags } = parseArgs(process.argv.slice(2));
  const catalog = loadCatalog();
  if (command === 'list') {
    cmdList(catalog, Boolean(flags.json));
  } else if (command === 'verify-schema') {
    cmdVerifySchema(catalog, Boolean(flags.json));
  } else if (command === 'prepare') {
    cmdPrepare(catalog, flags);
  } else {
    throw new Error(`Unknown command: ${command}. Use: list | verify-schema | prepare`);
  }
}

try {
  main();
} catch (err) {
  console.error(`Error: ${err.message}`);
  process.exit(1);
}
