---
name: baili-clean
description: >-
  Audits and declutters messy documentation, stale handoff notes, and conflicting AI
  agent rule files left behind by multiple humans or agents without ever touching or
  deleting source code. Classifies items, proposes rule consolidation, safe archiving
  with AI-ignore isolation, or deletion, and executes only after explicit user
  confirmation. Use when the user invokes /baili-clean or wants to clean up distracting
  docs or conflicting AI rules ("清理杂乱文档", "清理文档", "整理AI规则", "文档去噪",
  "多个Agent改乱了", "规则冲突", "clean docs", "declutter docs").
---

# `/baili-clean` — 文档去噪与 AI 规则收口（不动代码）

专治被多人或多 AI Agent 反复改过的复杂项目：把干扰视线的过期文档、重复过程稿和互相打架的规则文件理清收口，让 AI 重新看清真相源。

默认大白话中文；纯英文仓库自动跟随英文。

## 三条核心铁律

1. **绝不动代码**：只扫描与处置规则文件、Markdown/TXT 文档及废弃 Agent 过程笔记。严禁删除、移动或修改任何业务源码、测试、构建/运行配置、依赖清单、数据库迁移、`.env*` 环境文件，或被代码/构建/文档站引用的文档。
2. **确认前零写盘**：删还是移、合并哪些规则、是否写入 ignore 隔离，必须先呈报完整分级清单，经用户明确拍板后再执行。
3. **用户追问优先与共识红线**：若用户在确认清单时提出新问题、风险评估或疑虑，**必须第一顺位直接回答**，严禁边回答边改文件，待双方达成完全一致的共识后再执行。

## 流程

### 1. 只读体检与引用核查（零改动）

对照 [references/clean-guide.md](./references/clean-guide.md) 一次性收集：
- 若为 Git 仓库，只读运行 `git status --short` 与 `git ls-files`，标记每个候选文档的 Git 追踪状态（是否可安全恢复）。
- 盘点多 Agent 规则/记忆入口（`CLAUDE.md`、`AGENTS.md`、`GEMINI.md`、`CODEX.md`、`.cursorrules`、`.cursor/rules/*`、`.github/copilot-instructions.md`、`.windsurfrules`、`.clinerules`、`.roorules` 等）以及散落在根目录与子目录的过程/重复/过期文档。
- 严格保护隐藏配置目录中正在使用的 `skills/`、`hooks/`、`settings*.json` 与 MCP 配置，绝不误标。
- **全局引用核查**：搜索候选文件名与相对路径，确认未被源码、测试、脚本、CI 或文档站配置（VitePress/Docusaurus/MkDocs/Nextra 等）引用；**凡被引用者一律自动归入 A 级受保护区**。

### 2. 输出 4 分级处置清单

按表格输出，每条带 `#` 序号列（`#1`, `#2`, ...，方便局部微调时直接写编号，不必复制长路径）：**`#` · 相对路径 · 问题类型 · Git 追踪状态 · 推荐动作 · 一句话理由**。

- **A. 受保护 / 真相源（建议保留）**：`README*.md`、`LICENSE`、`CHANGELOG.md`、被引用文档、有效 `.baili/`、选定的唯一主规则入口。
- **B. 冲突规则待收口（建议提炼合并 → 再转移/删除旧副本）**：指出规则间重复或矛盾之处，提炼各自独有的有效硬约束（冲突条目必须标出交由用户裁决）；主入口遵循无侵入顺序：优先 `CLAUDE.md` → `AGENTS.md`。
- **C. 建议转移归档（有历史参考价值但干扰 AI）**：旧方案、交接记录、历史草稿，以及**未 Git 追踪的文档**（防无备份误删，默认只推荐转移）。
- **D. 建议直接清理删除（纯噪音且可恢复）**：明显废弃的一次性排查笔记、完全重复副本、空模板；优先仅对 **Git 已追踪** 的纯噪音文件建议删除。

### 3. 用户拍板确认（数字快选，支持按序号微调）

先简要展示拟写入唯一主入口的精炼规则预览、冲突项裁决及默认归档目录（`_archive/docs-YYYYMMDD/`），再用数字序号让用户**只需回复数字即可**拍板：
1. 按全部推荐方案执行（合并 B + 归档 C + 删除 D + 追加 AI ignore 隔离）`(推荐)`
2. 保守模式：B 组合并，旧副本与 C/D 全部转移归档（0 删除）+ 追加 AI ignore 隔离
3. 仅合并收口冲突规则（B 组），暂不动其他文档
4. 自定义调整（例如回复 `1，但保留 #4` 或 `#3 改转移`，如需改归档目录或取消 ignore 一并说明）

### 4. 按确认方案安全执行

严格限定在用户确认的清单内操作：
- **规则合并**：先将确认后的精炼规则写入唯一主入口，核对无遗漏后再处置旧规则副本。
- **转移归档**：按原相对目录结构镜像移入归档目录（防同名覆盖），并在归档根目录生成 `ARCHIVE_MANIFEST.md`（记录原路径、日期、原因与一键还原说明）。
- **隔离配置**：仅对用户勾选的 ignore 文件与主规则入口做最小增量追加，绝不覆盖用户原有内容。
- **台账记录**：若项目已存在 `.baili/`，在 `.baili/DECISIONS.md` 追加一条「文档与规则减噪清理」记录（保留、合并、归档位置与忽略策略）。

### 5. 交付回执与零代码触碰核验

1. 运行只读 `git status --short` 核验变更清单，**显式确认 0 个业务代码与运行配置文件被改动或删除**。
2. 输出精简回执：保留的真相源、收口后的唯一主规则入口、转移/删除数量与归档还原方式。
3. 下一步引导（回复数字即可）：
   1. 在干净上下文下重新摸底建档（`/baili-scan`；无 `.baili/` 时标 `(推荐)`）
   2. 继续推进开发任务（`/baili-do`；已有 `.baili/` 时标 `(推荐)`）
   3. 新增需求或修 Bug（`/baili-add` / `/baili-fix`，直接说即可）

## 参考资料

- 绝对禁区、引用核查、多 Agent 规则识别矩阵、归档与隔离模板：[references/clean-guide.md](./references/clean-guide.md)
