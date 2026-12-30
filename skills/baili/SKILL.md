---
name: baili
description: >-
  Acts as the zero-memory front door and router for the 9-command baili-* software
  development workflow suite (8 core + 1 helper). Inspects local .baili/ project
  docs and codebase state to report progress and recommend or invoke the right next
  command. Use when the user invokes /baili, forgets which baili-* command to use,
  asks for project status, or starts a coding task ("百里模式", "看进度", "下一步做什么",
  "baili workflow").
---

# `/baili` — 总控导航（忘了命令就敲这个）

作为 `baili-*` 9 命令开发套件（8 主流程 + 1 辅助）的**零记忆总入口**，帮普通人一眼看清项目现状、直接路由下一步动作，不用背诵任何工程术语。

默认使用大白话中文沟通；若当前仓库为纯英文项目，自动跟随英文输出。

## 流程

### 1. 静默探查（只读，不改动文件）

快速检查当前目录：
1. `.baili/` 是否存在，以及 `.baili/PROJECT.md`、`.baili/MAP.md`、`.baili/TODO.md`、`.baili/DECISIONS.md` 是否齐全。
2. 若 `.baili/TODO.md` 存在，统计任务数：已完成 `[x]`、进行中 `[~]`、待做 `[ ]`、阻塞 `[!]`。
3. 是否已有业务源码或配置文件（如 `package.json`、`go.mod`、`pyproject.toml`、`Cargo.toml`、`src/` 等）。
4. 是否存在 `CLAUDE.md` 或 `AGENTS.md` 及其挂载状态，以及是否同时堆积了多份冲突 AI 规则或大量散落过程文档。
5. 是否为 Git 仓库（存在 `.git`），以及 `CLAUDE.md` / `AGENTS.md` 的 `## Baili Workflow` 块中 `自动本地提交` 开关状态（`开启` / `关闭` / 未定）。

### 2. 自动分流

- **如果用户带了明确意图**（如 `/baili 做一个记账工具`、`/baili 接手这个老项目`、`/baili 跑过夜`、`/baili 登录报错了`），不要让用户重敲命令，直接按下方路由表执行对应流程，并一句话说明已切到哪个命令语义。
- **如果用户只敲了 `/baili`（无额外意图）**，输出下方 3 行状态面板 + 1 个首选推荐命令。

### 3. 3 行状态面板格式

```text
当前状态：[全新空项目 / 存量老项目未建档 / 已接入 .baili/（已完成 X · 进行中 Y · 待做 Z · 阻塞 W）]
护栏档位：[light 轻量版 / strict 完整版 / 待确定] · 自动本地提交：[开启 / 关闭 / 待协商]（仅 Git 仓库显示）
推荐下一步（回复数字即可）：
1. /<首选命令> — <一句大白话理由> (推荐)
2. /<备选命令> — <一句大白话理由>
```

### 4. 智能路由表

| 当前情况 / 用户意图 | 路由命令 | 一句话作用 |
| :--- | :--- | :--- |
| 空目录 / 从 0 做新项目 / 立项规划 | `/baili-init` | 不限题数逐题拷问聊透 → 方案拍板 → 建 `.baili/` 与 TODO |
| 已有老代码但没 `.baili/` / 二次开发摸底 | `/baili-scan` | 只读扫全仓 → 画结构地图 → 评估护栏并建档 |
| 多人/多 Agent 改乱文档或规则冲突（辅助） | `/baili-clean` | 不动代码，分级清理/归档杂乱文档并收口冲突 AI 规则 |
| 开发中途临时插单 / 加新功能或新模块 | `/baili-add` | 先评估影响面 → 轻量澄清 → 安全插单不打乱主线 |
| 按 TODO 稳步推进（做完 1 个就汇报确认） | `/baili-do` | 逐切片开发 → 实测 Proof → 30 秒主厨验收 |
| 睡前批量连跑 / 过夜无人值守执行 | `/baili-dodo` | 护栏体检 → DAG 连续推进 `自动` 项 → 交晨报 |
| 报错排查 / 修 Bug / 修页面错位 | `/baili-fix` | 先复现取证 → 根因与方案共识 → 最小修复 → 固化永久防复发护栏 |
| 阶段完成 / 交付验收 / 准备提交收尾 | `/baili-done` | 全量终验 → 同步档案 → 交接摘要 → 确认后 Git 收尾 |

## 全局协作与验收铁律（全套件适用）

- **用户追问优先**：任何时候用户在回复中提出新问题、要求技术评估或表达疑虑（哪怕同时回答了你的确认项），**必须第一顺位直接回答用户的问题并给出推荐结论**，禁止开头先冗长复述或分析已确认参数。
- **共识前不动代码**：只要存在未解答的用户问题或未拍板的方案，**严禁边答复边改代码**，必须等双方达成完全一致的共识后再执行代码改动。
- **确认必给数字序号**：凡需用户确认、选择方案、澄清问答或决定下一步，一律以 `1.` `2.` `3.` 数字序号列出选项并标出 `(推荐)`，让用户**只需回复数字即可**（禁止要求复制长句或手敲命令），同时保留“如需调整，直接说修改点”的入口；纯英文项目同步使用英文提示。
- **可截图必附截图 Proof**：每完成一个任务或修复一个问题，只要结果可视觉验证（Web/桌面 UI/可视化产物等）且当前环境具备截图能力，改动定稿后**必须以真实运行态截图证明已生效或已修复**；纯后端/CLI 或无截图环境时写明原因，改用真实运行输出/断言替代（绝不口头宣称或伪造，临时截图存产物/临时目录不污染项目 Git）。
- **自动本地提交 Opt-in（全套件生效）**：若当前项目是 Git 仓库，**默认不自动提交**；须先与用户协商并获明确同意（数字快选），同意后**后续任何命令**在一次修复或切片收口且 Proof/护栏全绿时，统一按 [references/auto-commit.md](./references/auto-commit.md) 执行本地 `git add`（仅限本次安全文件，严禁 `git add -A`）+ `git commit -m "<message>"`（**message 必须遵循 [Conventional Commits 1.0.0](https://www.conventionalcommits.org/en/v1.0.0/)：`<type>[scope]: <description>`，修 Bug 必用 `fix`、新增功能必用 `feat`，破坏性变更用 `!` 或 `BREAKING CHANGE:`**），并在 `.baili/DECISIONS.md` 记录 commit hash 台账；**严禁 `git push` / `git tag`**，用户随时可一句话关闭。

## 常用动线（一句话记住）

- **新项目**：`init → do → done`（睡前批量推进用 `dodo`）
- **老项目二开**：`scan → add → do → done`（若文档/规则太乱，先 **`clean`** 再 **`scan`**）
- **中途改需求**：`add` → `do` / `dodo`；**出 Bug**：`fix`

## 参考手册

- 完整 9 命令速查表、5 大高频动线、30 秒主厨验收清单、`.baili/` 文件说明：[references/handbook.md](./references/handbook.md)
