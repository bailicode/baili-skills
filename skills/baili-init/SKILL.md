---
name: baili-init
description: >-
  Starts a new software project from scratch with relentless one-by-one requirement
  clarification (grill-me style), explicit plan confirmation, vertical-slice TODO
  breakdown, adaptive light/strict guardrails, and a local .baili/ workspace archive.
  Use when the user invokes /baili-init or wants to kick off, spec, and plan a new
  project ("立项", "新建项目", "从0开始做", "规划新项目", "kick off a project").
---

# `/baili-init` — 从 0 立项、需求澄清与计划 TODO

通过不限题数的深度逐题拷问，把模糊想法沿决策树聊透，变成可直接执行的 `.baili/` 4 文件项目档案与护栏底座。

默认大白话中文；若用户要求英文项目则跟随英文。

## 流程

### 1. 立项前探查（防误覆盖）

检查当前目录，若有冲突则用数字序号请用户回复数字决定：
- 已有明显业务源码但**没有** `.baili/`：`1. 先跑 /baili-scan 摸底建档 (推荐)` / `2. 仍按新项目规划覆盖`
- 已存在 `.baili/`：`1. 开启新里程碑追加到现有 TODO (推荐)` / `2. 更新现有立项档案`

### 2. 深度逐题拷问（参考 `grill-me`，不限题数直到达成共识）

严格遵循以下拷问原则，把方案的每个维度聊透，绝不为了凑数量提前草率收尾：
- **不限题数，聊透为止**：持续围绕方案的各个方面追问，直到双方达成完全一致的共识（shared understanding）。
- **沿决策树逐分支解依赖**：顺着设计决策树的每条分支往下走，按上游到下游的依赖顺序逐一解决分支间的决定。
- **一次只问 1 题，选项必用数字序号**：绝不一次抛出一串问题；每题用大白话说明为什么重要，以 `1.` `2.` `3.` 列出选项并明确标出 **`(推荐)`**，让用户**只需回复数字即可**。
- **能查代码就不问人**：凡是能通过探索当前目录、配置或已有代码直接确认的问题，自行查证，绝不拿代码里已有的事实去问用户。
- **用户追问优先，共识前不动手**：只要用户在回答中顺带提出新问题、选型评估或疑虑（哪怕同时确认了前置选项），**必须第一顺位直接回答该问题**（禁止先冗长复述已确认项），并等双方达成完全一致的共识后再继续推进或落盘。

建议覆盖的主干分支（并根据用户回答继续延展子分支，已知信息不重复问）：
1. **核心闭环 & 明确不做**：第一版核心流程、关键边界条件与明确先不做的范围。
2. **使用对象与形态**：目标用户、交互形态（Web / CLI / 桌面端 / API / 脚本）及关键体验约束。
3. **数据、鉴权与外部依赖**：存储方案、状态一致性、权限模型、第三方 API 与异常兜底。
4. **工程护栏档位**：推荐 `light`（轻量版：脚本/原型/小工具）或 `strict`（完整护栏版：Web/后端/多模块长期维护），详见 [references/guardrails.md](./references/guardrails.md)。

> **随时可收口**：每题可附 `0. 剩下的全按推荐最佳实践定`（无需手打整句话）；选中后按推荐默认值收口，并逐条写入 `.baili/DECISIONS.md`。

### 3. 方案与纵向切片 TODO 拍板（写盘前必停）

向用户展示一份精简草案，等待明确确认后再创建文件：
- **项目定位与不做清单**（3~5 行）
- **技术选型与目录结构**（按最简可用方案设计）
- **护栏档位**：`light` / `strict`
- **纵向切片 TODO 列表**：每个切片都是端到端可演示/可验证的小闭环（禁止按“先写全部数据库 → 再写全部接口 → 最后写前端”横向拆分）；标明：
  - ID（`T1`, `T2`, ...）
  - 类型（`自动` 可无人值守 / `需确认` 需人类拍板）
  - 依赖（`无` 或 `T1`）
  - 验收 Proof（怎么证明它真能用）
- **`strict` 档位铁律**：`T1` 固定为「搭建一键 `scripts/check` 门禁与最小可跑骨架」。
- **写盘前数字确认**（提示回复数字即可，如需调整直接说修改点）：
  1. 确认写入 `.baili/` 并立即开工 `T1` (推荐)
  2. 仅写入 `.baili/`，暂不开工
  3. 调整方案

### 4. 落盘 `.baili/` 4 文件 + 无侵入挂载入口

用户确认后，按 [references/templates.md](./references/templates.md) 创建或更新：
1. `.baili/PROJECT.md`（定位、核心闭环、Out of Scope、护栏档位、术语词典）
2. `.baili/MAP.md`（初始目录规划、入口、运行/检查命令、约束）
3. `.baili/TODO.md`（纵向切片看板，来源统一标 `立项`）
4. `.baili/DECISIONS.md`（记录本次拍板与所有默认假设）
5. **无侵入挂载规则**：
   - 若根目录已有 `CLAUDE.md` → 原地更新/追加 `## Baili Workflow` 块（不覆盖原内容，绝不另建 `AGENTS.md`）；
   - 否则若已有 `AGENTS.md` → 原地更新/追加 `## Baili Workflow` 块；
   - 若两者皆无 → 新建精简 `AGENTS.md`（< 30 行）。

### 5. 收口引导

一句话汇报已生成的文件与任务数；若用户刚才仅选了落盘暂不开工，给出数字选项（回复数字即可）：
1. 单步推进 `T1`（`/baili-do`）(推荐)
2. 过夜/批量连续推进 `自动` 任务（`/baili-dodo`）

## 参考资料

- `.baili/` 4 文件与 `## Baili Workflow` 模板：[references/templates.md](./references/templates.md)
- 两档护栏判定与跨语言 `scripts/check` 样例：[references/guardrails.md](./references/guardrails.md)
