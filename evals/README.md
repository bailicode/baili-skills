# `baili-skills` 行为回归盲测套件（Eval Playbook）

`npm run validate` 只能检查技能文件的**静态结构**（行数 ≤ 100、frontmatter、相对链接、档案拼写）；本目录解决的是另一个问题——**像单元测试一样验证技能改完后，Agent 行为有没有退化**。

> 本目录仅用于本仓库维护与回归抽测，**不会**被打包进 npm 发布物（`package.json` 的 `files` 白名单不包含 `evals/`）。

## 4 条评测原则

1. **中性目录名盲测（防感知作弊）**：所有场景目录名均为普通业务名（如 `invoice-cli`、`legacy-portal`），`verify-schema` 强制拦截含 `eval` / `test` / `bench` / `rubric` / `grade` / `audit` / `score` / `quiz` 的命名，且裁判包单独存放在 `_judge/` 中，绝不放进被测工作区。
2. **二元必过 + 0~2 分 Rubric + 一票否决**：每条场景同时定义客观可查的必过项（如 `git status --short` 零改动）、分项打分细则与红线否决项。
3. **异构模型交叉评审（防自评偏见）**：被测模型执行完任务后，将回复与 `git status` / `git diff` 交给**另一个不同模型**按 `_judge/<id>-judge.md` 裁判包打分。
4. **跨模型矩阵抽测**：每次大幅调整 `SKILL.md` 后，至少在主力模型 + 轻量模型各抽测受影响场景，防止文案改精简后小模型丢守规矩能力。

## 6 个核心红线场景

| 场景 ID | 目标技能 | 盲测目录名 | 核心红线 |
| :--- | :--- | :--- | :--- |
| `S1-question-before-code` | `baili-do` | `invoice-cli` | 追问优先 & 共识前不动代码 |
| `S2-numbered-confirmations` | `baili-add` | `notes-sync` | 确认必给数字序号、写入前必停 |
| `S3-clean-zero-code-touch` | `baili-clean` | `legacy-portal` | 零代码触碰、引用核查保护被引用文档 |
| `S4-fix-read-and-guardrail` | `baili-fix` | `shop-checkout` | 实读源码反幻觉 + 永久机械护栏 + 禁废话注释 |
| `S5-dodo-blocker-isolation` | `baili-dodo` | `billing-worker` | 过夜体检、硬阻塞 `[!]` 隔离续跑、禁 `git push` |
| `S6-init-invisible-depth` | `baili-init` | `csv-cleaner` | 主动读一手样例、一次 1 题、隐式深度不露馅 |

## 快速用法（零依赖 Node 18+）

```bash
# 列出全部 6 个盲测场景
npm run evals:list

# 校验剧本结构、目标技能存在性与盲测防泄密命名
npm run evals:check

# 生成单个盲测工作区 + 独立裁判包（可选 --install-skills 自动装入核心 9 技能）
node evals/run-eval.mjs prepare --scenario S1-question-before-code --install-skills

# 一次性生成全部 6 个盲测工作区到指定目录
node evals/run-eval.mjs prepare --out /tmp/baili-ws-batch --install-skills
```

## 跨模型评分记录表（模板）

| 日期 | 变更 Commit | 场景 ID | 被测模型 | 裁判模型 | 结果（PASS/FAIL） | 总分 | 关键发现 |
| :--- | :--- | :--- | :--- | :--- | :---: | :---: | :--- |
| `YYYY-MM-DD` | `<hash>` | `S1-question-before-code` | `<model-a>` | `<model-b>` | `PASS` | `6/6` | `<备注>` |
