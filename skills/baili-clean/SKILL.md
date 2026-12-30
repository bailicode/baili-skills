---
name: baili-clean
description: >-
  Audits and declutters messy documentation, stale handoff notes, and conflicting AI
  agent rule files left behind by multiple humans or agents without ever touching or
  deleting source code. Classifies items, proposes rule consolidation, safe archiving
  with AI-ignore isolation, or deletion, then checks whether to add or incrementally
  update .gitignore for sensitive and non-project local files. Executes only after
  explicit user confirmation. Use when the user invokes /baili-clean or wants to clean
  up distracting docs or conflicting AI rules ("清理杂乱文档", "清理文档", "整理AI规则",
  "文档去噪", "多个Agent改乱了", "规则冲突", "clean docs", "declutter docs").
---

# `/baili-clean` — 文档去噪与 AI 规则收口（不动代码）

专治被多人或多 AI Agent 反复改过的复杂项目：把干扰视线的过期文档、重复过程稿和互相打架的规则文件理清收口，让 AI 重新看清真相源。

默认大白话中文；纯英文仓库自动跟随英文。

## 三条核心铁律

1. **绝不动代码**：只扫描与处置规则文件、Markdown/TXT 文档及废弃 Agent 过程笔记。严禁删除、移动或修改任何业务源码、测试、构建/运行配置、依赖清单、数据库迁移、`.env*` 环境文件，或被代码/构建/文档站引用的文档。唯一例外是经用户确认后在步骤 5 新建或最小增量追加 `.gitignore`（不得覆盖原有条目、不得改动其他任何运行配置）。
2. **确认前零写盘**：删还是移、合并哪些规则、是否写入 ignore 隔离、是否新增/补齐 `.gitignore`，必须先呈报完整分级清单与拟忽略规则，经用户明确拍板后再执行。
3. **用户追问优先与共识红线**：若用户在确认清单时提出新问题、风险评估或疑虑，**必须第一顺位直接回答**，严禁边回答边改文件，待双方达成完全一致的共识后再执行。

## 流程

### 1. 只读体检与引用核查（零改动）

对照 [references/clean-guide.md](./references/clean-guide.md) 一次性收集：
- 若为 Git 仓库，只读运行 `git status --short` 与 `git ls-files`，标记每个候选文档的 Git 追踪状态（是否可安全恢复）。
- 盘点多 Agent 规则/记忆入口（`CLAUDE.md`、`AGENTS.md`、`GEMINI.md`、`CODEX.md`、`.cursorrules`、`.cursor/rules/*`、`.github/copilot-instructions.md`、`.windsurfrules`、`.clinerules`、`.roorules` 等）以及散落在根目录与子目录的过程/重复/过期文档。
- 严格保护隐藏配置目录中正在使用的 `skills/`、`hooks/`、`settings*.json` 与 MCP 配置，绝不误标。
- **全局引用核查**：搜索候选文件名与相对路径，确认未被源码、测试、脚本、CI 或文档站配置（VitePress/Docusaurus/MkDocs/Nextra 等）引用；**凡被引用者一律自动归入 A 级受保护区**。
- **`.gitignore` 体检（只读）**：检查根目录是否已有 `.gitignore` 及其现有规则；扫描工作区中存在的敏感文件（`.env*`、`*.pem`、`*.key`、凭据/token 文件等）与不影响项目运行的本地产物（OS/编辑器临时文件、日志、缓存、AI 工具本地状态、待归档目录等），并用 `git ls-files` 标记其中是否已被 Git 追踪（已被追踪者 `.gitignore` 无法生效，需单独提示）。

### 2. 输出 4 分级处置清单

按表格输出，每条带 `#` 序号列（`#1`, `#2`, ...，方便局部微调时直接写编号，不必复制长路径）：**`#` · 相对路径 · 问题类型 · Git 追踪状态 · 推荐动作 · 一句话理由**。

- **A. 受保护 / 真相源（建议保留）**：`README*.md`、`LICENSE`、`CHANGELOG.md`、被引用文档、有效 `.baili/`、选定的唯一主规则入口。
- **B. 冲突规则待收口（建议提炼合并 → 再转移/删除旧副本）**：指出规则间重复或矛盾之处，提炼各自独有的有效硬约束（冲突条目必须标出交由用户裁决）；主入口遵循无侵入顺序：优先 `CLAUDE.md` → `AGENTS.md`。
- **C. 建议转移归档（有历史参考价值但干扰 AI）**：旧方案、交接记录、历史草稿，以及**未 Git 追踪的文档**（防无备份误删，默认只推荐转移）。
- **D. 建议直接清理删除（纯噪音且可恢复）**：明显废弃的一次性排查笔记、完全重复副本、空模板；优先仅对 **Git 已追踪** 的纯噪音文件建议删除。

### 3. 用户拍板确认（数字快选，支持按序号微调）

先简要展示拟写入唯一主入口的精炼规则预览、冲突项裁决、默认归档目录（`_archive/docs-YYYYMMDD/`），以及**`.gitignore` 处置结论**（无需新增 / 拟新建文件 / 拟增量追加的规则清单与理由；若敏感文件已被 Git 追踪，一并显式提示风险），再用数字序号让用户**只需回复数字即可**拍板：
1. 按全部推荐方案执行（合并 B + 归档 C + 删除 D + 追加 AI ignore 隔离 + 按需新增/补齐 `.gitignore`）`(推荐)`
2. 保守模式：B 组合并，旧副本与 C/D 全部转移归档（0 删除）+ 追加 AI ignore 隔离 + 按需新增/补齐 `.gitignore`
3. 仅合并收口冲突规则（B 组），暂不动其他文档与 `.gitignore`
4. 自定义调整（例如回复 `1，但保留 #4` 或 `#3 改转移`，如需改归档目录、取消 ignore 或调整 `.gitignore` 规则一并说明）

### 4. 按确认方案安全执行

严格限定在用户确认的清单内操作：
- **规则合并**：先将确认后的精炼规则写入唯一主入口，核对无遗漏后再处置旧规则副本。
- **转移归档**：按原相对目录结构镜像移入归档目录（防同名覆盖），并在归档根目录生成 `ARCHIVE_MANIFEST.md`（记录原路径、日期、原因与一键还原说明）。
- **隔离配置**：仅对用户勾选的 ignore 文件与主规则入口做最小增量追加，绝不覆盖用户原有内容。
- **台账记录**：若项目已存在 `.baili/`，在 `.baili/DECISIONS.md` 追加一条「文档与规则减噪清理」记录（保留、合并、归档位置与忽略策略）。

### 5. 清理后 `.gitignore` 体检与敏感/无关文件忽略

严格按步骤 3 已确认的 `.gitignore` 方案执行（未确认不写盘）：
- **判断是否需要新增**：无 `.gitignore` 且存在需要忽略的敏感文件或本地产物时，新建一份最小 `.gitignore`；已有 `.gitignore` 则仅增量补齐缺失规则，绝不覆盖或删改原有条目；若两者都不存在，明确回报「无需新增」，不创建空文件。
- **忽略范围（两类，仅限不参与项目运行与交付的文件）**：
  1. **敏感文件**：`.env`、`.env.*`（保留 `!.env.example` / `!.env.template`）、`*.pem`、`*.key`、`*.p12`、`*.pfx`、`id_rsa*`、含密钥/token 的本地凭据文件、AI 工具本地状态（如 `.claude/settings.local.json`、`CLAUDE.local.md`、`.cursor/rules/*.local.*`）。
  2. **不影响项目的本地/过程产物**：OS 与编辑器临时文件（`.DS_Store`、`Thumbs.db`、`*.swp`、`*~` 等）、日志与临时目录（`*.log`、`logs/`、`tmp/`、`temp/`、`*.tmp`、`*.orig`）、依赖/缓存目录（如 `node_modules/`、`coverage/`）、本次归档目录 `_archive/docs-YYYYMMDD/`。
- **安全边界**：只追加当前项目实际存在或明确高风险的模式，不套用超大通用模板；绝不忽略业务源码、测试、依赖/构建配置、`.env.example` / `.env.template`、被 Git 追踪的项目文件或被引用文档。若敏感文件已被 Git 追踪，明确提示「`.gitignore` 对其无效，需单独决定是否执行 `git rm --cached`」，本步骤不自动变更暂存区。
- 若项目已存在 `.baili/`，将 `.gitignore` 处置结论一并补记到 `.baili/DECISIONS.md` 的本次清理记录中。

### 6. 交付回执与零代码触碰核验

1. 运行只读 `git status --short` 核验变更清单，**显式确认 0 个业务代码与运行配置文件被改动或删除**（本轮唯一允许新增或增量追加的配置文件是用户已确认的 `.gitignore`）。
2. 输出精简回执：保留的真相源、收口后的唯一主规则入口、转移/删除数量与归档还原方式、`.gitignore` 处置结论（未启用 / 新建 / 增量追加 X 条规则 / 无需新增）及已追踪敏感文件提示（如有）。
3. 若为 Git 仓库且 `/baili` 全局铁律「自动本地提交 Opt-in」开关已开启，对本次已确认的清理/`.gitignore` 改动做 1 次本地 `git add <本次安全路径>` + `git commit -m "chore(baili-clean): 收口 AI 规则并补齐 .gitignore"`（Conventional Commits 1.0.0 格式；若仅动文档则用 `docs:`）并记入 `.baili/DECISIONS.md` 台账（默认关闭，严禁 `git add -A` / `git push`；核验仍须 0 业务代码改动）。
4. 下一步引导（回复数字即可）：
   1. 在干净上下文下重新摸底建档（`/baili-scan`；无 `.baili/` 时标 `(推荐)`）
   2. 继续推进开发任务（`/baili-do`；已有 `.baili/` 时标 `(推荐)`）
   3. 新增需求或修 Bug（`/baili-add` / `/baili-fix`，直接说即可）

## 参考资料

- 绝对禁区、引用核查、多 Agent 规则识别矩阵、归档与隔离模板：[references/clean-guide.md](./references/clean-guide.md)
