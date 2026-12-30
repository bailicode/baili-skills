---
name: baili-scan
description: >-
  Performs a read-only architectural scan of an existing codebase for secondary
  development or onboarding. Maps directory responsibilities, core flows, run/test
  commands, fragile areas, and glossary terms into the local .baili/ archive without
  modifying legacy source code. Use when the user invokes /baili-scan or takes over
  an existing repo ("二开摸底", "分析项目结构", "接手老项目", "搞清楚当前项目", "scan repo").
---

# `/baili-scan` — 老项目二开摸底与结构建档

在不改动任何业务源码的前提下，快速把陌生/存量仓库变成普通人一眼看懂的 `.baili/` 结构地图。

默认大白话中文；纯英文仓库自动跟随英文。

## 流程

### 1. 只读全景扫描（绝不改动业务源码）

按 [references/scan-guide.md](./references/scan-guide.md) 一次性收集：
- 根级配置与依赖清单（`package.json`、`go.mod`、`pyproject.toml`、`Cargo.toml` 等）
- 目录结构（2~3 层，跳过 `node_modules`、`dist`、`build`、`.git` 等产物）
- 核心入口、路由/页面/API、数据层与外部集成点
- 现有运行/构建/测试/Lint 脚本与 CI 配置
- 近期 `git log -n 15 --oneline`（若为 Git 仓库）了解最近在改什么
- 现有文档（`README.md`、`CLAUDE.md`、`AGENTS.md`、已有 `.baili/`）

### 2. 输出人话鸟瞰简报

用通俗语言直接呈现 5 块信息（禁止甩一堆无解释的文件路径列表）：
1. **这是个什么项目**：一句话定位 + 主要技术栈。
2. **核心目录职责表**：每个目录管什么，改动该去哪找。
3. **1~2 条主业务链路**：从用户操作/请求入口一路串到数据/输出，并顺带提炼首批**用户视角验证路径（Feature Map）**，便于后续验证与快速定位。
4. **怎么跑起来与怎么验证**：启动、构建、测试命令；缺什么环境变量（`.env.example`）。
5. **隐形雷区与护栏体检**：
   - 指出最容易改崩的地方（耦合重、缺测试、全局状态、历史约定等）。
   - 做 **5 层防线定级**：标明约束停留在第 1~2 层机械检查还是仅靠第 3~5 层文档口头约定，区分“有护栏老项目”与“无护栏快速堆积的有机架构原型”（后者明确提醒先补门禁与边界再批量连跑）。
   - 给出护栏档位建议（`light` / `strict`）。若推荐 `strict` 但仓库缺少门禁，只记录建议，**不在 scan 阶段擅自改老代码或装依赖**。

### 3. 落盘或增量更新 `.baili/` + 无侵入挂载

向用户确认（无冲突时可直接落盘并汇报；若需确认覆盖或存在冲突，用数字序号提示回复数字即可：`1. 确认写入/增量更新 .baili/ (推荐)` / `2. 仅保留本次报告，暂不写盘`）：
- **用户追问优先**：若用户在确认前提出新问题或技术评估请求，**优先直接回答该问题**，待双方达成完全一致的共识后再落盘。
- `.baili/MAP.md`：完整写入目录表、核心链路、初始用户视角验证路径（Feature Map）、命令、雷区。
- `.baili/PROJECT.md`：写入项目定位、已确认的术语词典、护栏档位（若已有该文件，保留用户编辑，仅增量补充）。
- `.baili/DECISIONS.md`：追加一条「二开摸底基线」记录（含当前 git commit / 护栏建议）；不覆盖历史记录。
- `.baili/TODO.md`：若不存在，创建空看板模板；若已存在，**绝不覆盖**原有任务。
- **无侵入挂载规则**：
  - 已有 `CLAUDE.md` → 原地更新/追加 `## Baili Workflow` 块（不另建 `AGENTS.md`）；
  - 否则已有 `AGENTS.md` → 原地更新/追加；
  - 两者皆无 → 新建精简 `AGENTS.md`（< 30 行）；
  - 挂载块须含 `自动本地提交：关闭` 状态行；若原块已有此行，**原样保留用户的「开启」/「关闭」状态**。
- 若为 Git 仓库且 `/baili` 全局铁律「自动本地提交 Opt-in」开关已开启，对本次建档改动做 1 次本地 `git add <本次安全路径>` + `git commit -m "docs(baili): 生成二开结构地图与护栏基线"`（Conventional Commits 1.0.0 格式）并记入 `.baili/DECISIONS.md` 台账（默认关闭，严禁 `git add -A` / `git push`）。

### 4. 下一步引导（数字快选）

根据扫描结果标出 `(推荐)`，提示“回复数字即可，或直接描述你的需求”：
1. 加新功能/二开需求（`/baili-add`）
2. 修现有报错/Bug（`/baili-fix`）
3. 清理杂乱文档与冲突 AI 规则（`/baili-clean`，发现明显噪音时标 `(推荐)`）
4. 先补齐一键 `check` 门禁（`/baili-add`）

## 参考资料

- 分技术栈快速定位清单与 `MAP.md` 写作标准：[references/scan-guide.md](./references/scan-guide.md)
