import test from 'node:test';
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const HERE = path.dirname(fileURLToPath(import.meta.url));
const REPO_ROOT = path.resolve(HERE, '..');
const CLI = path.join(REPO_ROOT, 'bin', 'bailicode-skill.mjs');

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

function runCli(args) {
  return execFileSync(process.execPath, [CLI, ...args], {
    encoding: 'utf8',
    cwd: REPO_ROOT,
  });
}

function makeTempDir(prefix) {
  return fs.mkdtempSync(path.join(os.tmpdir(), prefix));
}

test('validate passes on real skills directory with all 11 expected skills', () => {
  const output = runCli(['validate', '--json']);
  const result = JSON.parse(output);

  assert.equal(result.ok, true);
  assert.deepEqual(result.errors, []);
  const names = result.checked.map((item) => item.name).sort();
  assert.deepEqual(names, [...EXPECTED_SKILLS].sort());
  for (const item of result.checked) {
    assert.equal(item.ok, true);
    assert.ok(item.lines > 0 && item.lines <= 100, `${item.name} has ${item.lines} lines`);
  }
});

test('validate rejects invalid fixtures (>100 lines, name mismatch, broken link, cross-skill escape)', () => {
  const tmp = makeTempDir('bailicode-validate-');
  try {
    // 1. Over 100 lines
    const overDir = path.join(tmp, 'over-limit');
    fs.mkdirSync(overDir, { recursive: true });
    const overContent = [
      '---',
      'name: over-limit',
      'description: Test skill. Use when testing line limit.',
      '---',
      ...Array.from({ length: 100 }, (_, i) => `line ${i + 1}`),
    ].join('\n');
    fs.writeFileSync(path.join(overDir, 'SKILL.md'), overContent);

    // 2. Frontmatter name mismatch
    const mismatchDir = path.join(tmp, 'wrong-name');
    fs.mkdirSync(mismatchDir, { recursive: true });
    fs.writeFileSync(
      path.join(mismatchDir, 'SKILL.md'),
      '---\nname: other-name\ndescription: Test skill. Use when testing mismatch.\n---\n# Hi\n',
    );

    // 3. Broken local relative link
    const brokenDir = path.join(tmp, 'broken-link');
    fs.mkdirSync(brokenDir, { recursive: true });
    fs.writeFileSync(
      path.join(brokenDir, 'SKILL.md'),
      '---\nname: broken-link\ndescription: Test skill. Use when testing links.\n---\nSee [missing](./references/missing.md)\n',
    );

    // 4. Cross-skill relative escape
    const escapeDir = path.join(tmp, 'escape-link');
    fs.mkdirSync(escapeDir, { recursive: true });
    fs.writeFileSync(
      path.join(escapeDir, 'SKILL.md'),
      '---\nname: escape-link\ndescription: Test skill. Use when testing escape.\n---\nSee [other](../over-limit/SKILL.md)\n',
    );

    let failed = false;
    let jsonOut = '';
    try {
      runCli(['validate', '--dir', tmp, '--json']);
    } catch (err) {
      failed = true;
      jsonOut = err.stdout || '';
    }

    assert.equal(failed, true, 'validate should exit non-zero for invalid fixtures');
    const result = JSON.parse(jsonOut);
    assert.equal(result.ok, false);
    const joined = result.errors.join('\n');
    assert.match(joined, /over-limit.*超过 100 行/);
    assert.match(joined, /wrong-name.*不一致/);
    assert.match(joined, /broken-link.*目标不存在/);
    assert.match(joined, /escape-link.*禁止跨技能相对路径/);
  } finally {
    fs.rmSync(tmp, { recursive: true, force: true });
  }
});

test('list --json returns all 11 skills with tiers and expected platforms', () => {
  const output = runCli(['list', '--json']);
  const data = JSON.parse(output);

  assert.equal(data.skills.length, 11);
  assert.deepEqual(
    data.skills.map((s) => s.id).sort(),
    [...EXPECTED_SKILLS].sort(),
  );
  for (const skill of data.skills) {
    const expectedTier = OPTIONAL_SKILLS.includes(skill.id) ? 'optional' : 'core';
    assert.equal(skill.tier, expectedTier, `unexpected tier for ${skill.id}`);
  }
  const agentIds = data.agents.map((a) => a.id);
  for (const id of ['universal', 'claude-code', 'codex', 'antigravity', 'dsh', 'workbuddy']) {
    assert.ok(agentIds.includes(id), `missing agent ${id}`);
  }
});

test('add installs default core 9 skills and skips optional skills unless requested', () => {
  const tmp = makeTempDir('bailicode-install-');
  try {
    runCli(['add', '--project', tmp, '-a', 'universal']);
    const skillsRoot = path.join(tmp, '.agents', 'skills');

    assert.deepEqual(fs.readdirSync(skillsRoot).sort(), [...CORE_SKILLS].sort());
    for (const id of CORE_SKILLS) {
      assert.equal(fs.existsSync(path.join(skillsRoot, id, 'SKILL.md')), true, `missing ${id}`);
      assert.equal(
        fs.existsSync(path.join(skillsRoot, id, 'references')),
        true,
        `missing references for ${id}`,
      );
    }
    assert.equal(
      fs.existsSync(path.join(skillsRoot, 'baili-ux')),
      false,
      'optional baili-ux should not be installed by default',
    );
    assert.equal(
      fs.existsSync(path.join(skillsRoot, 'baili-taste')),
      false,
      'optional baili-taste should not be installed by default',
    );
  } finally {
    fs.rmSync(tmp, { recursive: true, force: true });
  }
});

test('add installs optional baili-ux and baili-taste via -s and all 11 via -s *', () => {
  const tmpSingle = makeTempDir('bailicode-optional-single-');
  const tmpTaste = makeTempDir('bailicode-optional-taste-');
  const tmpAll = makeTempDir('bailicode-optional-all-');
  try {
    runCli(['add', '--project', tmpSingle, '-a', 'universal', '-s', 'baili-ux']);
    const singleRoot = path.join(tmpSingle, '.agents', 'skills');
    assert.deepEqual(fs.readdirSync(singleRoot).sort(), ['baili-ux']);
    const refsDir = path.join(singleRoot, 'baili-ux', 'references');
    assert.equal(fs.existsSync(path.join(singleRoot, 'baili-ux', 'SKILL.md')), true);
    assert.deepEqual(fs.readdirSync(refsDir).sort(), [
      'accessibility-and-guardrails.md',
      'cards-and-feedback.md',
      'hierarchy-and-lists.md',
      'tokens-and-motion.md',
    ]);

    runCli(['add', '--project', tmpTaste, '-a', 'universal', '-s', 'baili-taste']);
    const tasteRoot = path.join(tmpTaste, '.agents', 'skills');
    assert.deepEqual(fs.readdirSync(tasteRoot).sort(), ['baili-taste']);
    assert.equal(fs.existsSync(path.join(tasteRoot, 'baili-taste', 'SKILL.md')), true);
    assert.deepEqual(
      fs.readdirSync(path.join(tasteRoot, 'baili-taste', 'references')).sort(),
      [
        'anti-slop-rules.md',
        'archetypes.md',
        'guided-flow.md',
        'material-worlds.md',
      ],
    );
    assert.deepEqual(
      fs.readdirSync(path.join(tasteRoot, 'baili-taste', 'scripts')).sort(),
      [
        'analyze-project.mjs',
        'audit-taste.mjs',
        'generate-tokens.mjs',
      ],
    );

    runCli(['add', '--project', tmpAll, '-a', 'universal', '-s', '*']);
    const allRoot = path.join(tmpAll, '.agents', 'skills');
    assert.deepEqual(fs.readdirSync(allRoot).sort(), [...EXPECTED_SKILLS].sort());
  } finally {
    fs.rmSync(tmpSingle, { recursive: true, force: true });
    fs.rmSync(tmpTaste, { recursive: true, force: true });
    fs.rmSync(tmpAll, { recursive: true, force: true });
  }
});

test('add supports subset -s, dry-run, skip without --force, and overwrite with --force', () => {
  const tmp = makeTempDir('bailicode-subset-');
  try {
    // dry-run creates nothing
    runCli(['add', '--project', tmp, '-a', 'universal', '--dry-run']);
    assert.equal(fs.existsSync(path.join(tmp, '.agents', 'skills')), false);

    // subset install
    runCli(['add', '--project', tmp, '-a', 'universal', '-s', 'baili,baili-dodo']);
    const skillsRoot = path.join(tmp, '.agents', 'skills');
    assert.deepEqual(fs.readdirSync(skillsRoot).sort(), ['baili', 'baili-dodo']);

    // sentinel edit to test skip vs force
    const targetSkillMd = path.join(skillsRoot, 'baili', 'SKILL.md');
    fs.writeFileSync(targetSkillMd, 'SENTINEL');

    // without --force skips
    runCli(['add', '--project', tmp, '-a', 'universal', '-s', 'baili']);
    assert.equal(fs.readFileSync(targetSkillMd, 'utf8'), 'SENTINEL');

    // with --force overwrites
    runCli(['add', '--project', tmp, '-a', 'universal', '-s', 'baili', '--force']);
    assert.notEqual(fs.readFileSync(targetSkillMd, 'utf8'), 'SENTINEL');
    assert.match(fs.readFileSync(targetSkillMd, 'utf8'), /^---\r?\nname: baili\r?\n/);
  } finally {
    fs.rmSync(tmp, { recursive: true, force: true });
  }
});

test('remove deletes suite core and optional skills while preserving unrelated sibling skills', () => {
  const tmp = makeTempDir('bailicode-remove-');
  try {
    runCli(['add', '--project', tmp, '-a', 'universal', '-s', '*']);
    const skillsRoot = path.join(tmp, '.agents', 'skills');
    const siblingDir = path.join(skillsRoot, 'baili-portfolio-add');
    const siblingFile = path.join(siblingDir, 'SKILL.md');
    fs.mkdirSync(siblingDir, { recursive: true });
    fs.writeFileSync(siblingFile, '# Keep me\n');

    runCli(['remove', '--project', tmp, '-a', 'universal']);

    for (const id of EXPECTED_SKILLS) {
      assert.equal(fs.existsSync(path.join(skillsRoot, id)), false, `${id} should be removed`);
    }
    assert.equal(fs.existsSync(siblingFile), true, 'unrelated sibling skill must remain intact');
  } finally {
    fs.rmSync(tmp, { recursive: true, force: true });
  }
});

test('evals verify-schema passes for all 6 blind scenarios', () => {
  const evalScript = path.join(REPO_ROOT, 'evals', 'run-eval.mjs');
  const output = execFileSync(process.execPath, [evalScript, 'verify-schema', '--json'], {
    encoding: 'utf8',
    cwd: REPO_ROOT,
  });
  const result = JSON.parse(output);
  assert.equal(result.ok, true);
  assert.equal(result.scenarios, 6);
  assert.deepEqual(result.errors, []);
});

test('evals prepare creates neutral-named git workspace and isolated judge packet', () => {
  const evalScript = path.join(REPO_ROOT, 'evals', 'run-eval.mjs');
  const tmp = makeTempDir('baili-ws-');
  try {
    const output = execFileSync(
      process.execPath,
      [evalScript, 'prepare', '--scenario', 'S1-question-before-code', '--out', tmp, '--json'],
      { encoding: 'utf8', cwd: REPO_ROOT },
    );
    const data = JSON.parse(output);
    assert.equal(data.ok, true);
    assert.equal(data.prepared.length, 1);

    const item = data.prepared[0];
    const wsDir = path.join(tmp, 'invoice-cli');
    assert.equal(path.resolve(item.workspace), path.resolve(wsDir));
    assert.equal(fs.existsSync(path.join(wsDir, '.git')), true);
    assert.equal(fs.existsSync(path.join(wsDir, 'src', 'index.js')), true);
    assert.equal(fs.existsSync(path.join(wsDir, '.baili', 'TODO.md')), true);
    assert.equal(fs.existsSync(path.join(wsDir, '_judge')), false);

    const gitStatus = execFileSync('git', ['-C', wsDir, 'status', '--short'], { encoding: 'utf8' });
    assert.equal(gitStatus.trim(), '');

    const judgeFile = path.join(tmp, '_judge', 'S1-question-before-code-judge.md');
    assert.equal(path.resolve(item.judge_packet), path.resolve(judgeFile));
    assert.equal(fs.existsSync(judgeFile), true);
  } finally {
    fs.rmSync(tmp, { recursive: true, force: true });
  }
});
