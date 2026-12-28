<div align="center">

<h1>baili-skills</h1>

<p><strong>AI Development Workflows, Made Simple. · 让 AI 编程有章法，让全流程开发更简单。</strong></p>

<p>百里专属开发技能套件 · 面向全流程开发、普通人也能零门槛上手的 9 命令 AI 编程工作流（8 主流程 + 1 辅助）+ 2 个可选前端扩展技能</p>

<p>
  <strong>中文</strong> · <a href="./README.en.md">English</a> · <a href="./README.ja.md">日本語</a>
</p>

<p>
  <img alt="Version" src="https://img.shields.io/badge/version-v0.2.0-2563eb?style=flat-square" />
  <img alt="Commands" src="https://img.shields.io/badge/skills-9%20core%20%2B%202%20optional-0d9488?style=flat-square" />
  <img alt="AI Agents" src="https://img.shields.io/badge/agents-23%2B%20supported-7c3aed?style=flat-square" />
  <img alt="Runtime" src="https://img.shields.io/badge/skills-Pure%20Markdown%20%C2%B7%20Zero%20Deps-16a34a?style=flat-square" />
  <img alt="Node" src="https://img.shields.io/badge/node-%3E%3D%2018-65a30d?style=flat-square&logo=node.js&logoColor=white" />
  <a href="./LICENSE"><img alt="License" src="https://img.shields.io/badge/license-MIT-ea580c?style=flat-square" /></a>
</p>

<p align="center">
  <img src="./assets/workflow-zh.jpg" alt="baili-skills AI 编程命令导航图" width="960" />
</p>

</div>

---

## 为什么用 baili-skills？

- **极简好记**：9 个短命令（8 主流程 + 1 辅助）覆盖新项目、老项目二开、文档去噪、中途插单、修 Bug 与过夜连跑，忘了命令直接敲 `/baili`。
- **纯本地零侵入**：只在项目根目录维护 `.baili/` 4 个 Markdown 文件，自动无侵入挂载到 `CLAUDE.md` / `AGENTS.md`。
- **护栏 + 看 Proof 验收**：按项目体量自适应 `light` / `strict` 护栏，交付真实运行 Proof（完成任务或修复问题后，凡涉及 UI/可视化且环境具备截图能力，优先附最终态截图证明已生效/已修复），修 Bug 必留防复发永久检查。
- **共识优先不动代码**：用户在回复中提出追问、选型评估或疑虑时，优先直接回答并达成完全一致共识后再执行代码改动；所有确认、选型与下一步均以数字序号呈现，回复数字即可拍板（无需复制文字或手敲命令）。
- **纯 Markdown、零三方依赖**：核心 9 技能与 `baili-ux` 100% 纯 Markdown、零运行依赖（`baili-taste` 与安装 CLI 仅使用零依赖 Node.js 18+），不绑定编程语言，支持 23+ 主流 AI Coding Agent，装完即用。

---

## 30 秒看懂 9 个命令（8 主流程 + 1 辅助）

**零记忆口诀**：新项目走 `init → do → done`，老项目二开走 `scan → add → do → done`（文档/规则杂乱先 `clean`），中途改需求用 `add`，出 Bug 用 `fix`，睡前连跑用 `dodo`，**忘了命令直接敲 `/baili`**。

| 命令 | 一句话职责 | 执行节奏 |
| :--- | :--- | :--- |
| `/baili` | **总控导航**：自动看 `.baili/` 与代码现状，秒报进度并推荐下一步 | 只读秒报 / 自然语言直达 |
| `/baili-init` | **从 0 立项**：不限题数逐题拷问聊透 → 方案与 TODO 拍板 → 建 `.baili/` 档案 | 问完拍板后建档 |
| `/baili-scan` | **二开摸底**：只读扫老项目 → 输出人话结构地图、命令、雷区与术语 | 不改老代码，直接建档 |
| `/baili-clean` | **文档规则去噪（辅助）**：盘点多人/多 Agent 遗留的杂乱文档与冲突 AI 规则 → 合并/归档/删除 | **不动代码，确认后执行** |
| `/baili-add` | **中途加需求**：先评对在途任务与共享契约的影响 → 轻量澄清 → 安全插单 | 不打乱原有 TODO 编号 |
| `/baili-do` | **单步执行**：稳步推进 1 个端到端纵向切片，交付 30 秒主厨 Proof 简报 | **做完 1 项就等你确认** |
| `/baili-dodo` | **过夜模式**：护栏体检 → DAG 连续推进 `自动` 切片 → 隔离 `[!]` → 交晨报 | **睡前无人值守连跑** |
| `/baili-fix` | **修 Bug 固护栏**：先复现取证 → 根因与方案共识 → 最小修复 → **强制补永久防复发护栏** | 共识后修复、必留机械检查 |
| `/baili-done` | **阶段验收收尾**：全量终验 → 同步档案 → 交接摘要 → **确认后再 Git 提交** | 绝不擅自 commit/push |

> **`/baili-do` 和 `/baili-dodo` 的区别**：白天盯盘、边做边调 → 用 `/baili-do`；TODO 已确认且有验证护栏、想离开电脑让 AI 一路推完 → 用 `/baili-dodo`。

### 可选扩展技能（按需安装，独立于 `.baili/`）

| 命令 | 一句话职责 | 核心能力 |
| :--- | :--- | :--- |
| `/baili-ux` | **前端交互工程规范**：框架无关的交互、响应、反馈与走查闭环 | 45° 对角主题斜扫、父子层级树收缩、长列表时间分层/滑动过滤/标签、卡片与列表悬停竖标及就地微回执、中文 IME/键盘/触屏热区（≥44px）与 7 大交互原则自检 |
| `/baili-taste` | **前端视觉审美与去 AI 味规范**：零记忆项目分析推荐、材质令牌与自动化视觉门禁 | 只读分析当前项目并从 8 套无 AI 蓝材质预设首推 1 套、OKLCH 自定义色盘与 18 组 WCAG 校验生成器、暗色遮罩防发白、静态 + 无头浏览器 1440/390/320 三视口溢出与截图门禁 |

---

## 一键安装

### 方式 1：推荐安装（自然语言直接交给 AI Agent）

```text
请安装这个仓库所有的 skill：https://github.com/bailicode/baili-skills
```

### 方式 2：通过 npx 安装

```bash
npx -y skills add bailicode/baili-skills
# 或直接运行本仓库自带 CLI（覆盖 23+ 平台，含 dsh / workbuddy）
npx -y github:bailicode/baili-skills add -a universal -g -f
```

### 方式 3：克隆仓库后使用自带 CLI（覆盖 23+ 平台，含 `dsh` / `workbuddy`）

```bash
git clone https://github.com/bailicode/baili-skills
cd baili-skills

# 预览本机检测到的平台与安装路径
node bin/baili-skills.mjs list

# 安装核心 9 个技能到通用全局目录 (~/.agents/skills/)
node bin/baili-skills.mjs add -a universal -g -f

# 按需安装可选扩展技能 baili-ux / baili-taste（或用 -s "*" 安装核心 + 扩展全部）
node bin/baili-skills.mjs add -a universal -g -f -s baili-ux
node bin/baili-skills.mjs add -a universal -g -f -s baili-taste
node bin/baili-skills.mjs add -a universal -g -f -s "*"

# 安装到本机检测到的所有 Agent 平台
node bin/baili-skills.mjs add --all -g -f

# 仅安装部分技能到某个项目
node bin/baili-skills.mjs add -a universal -p ./my-project -s baili,baili-init,baili-dodo

# 安全卸载套件（不会误删其他无关技能）
node bin/baili-skills.mjs remove -a universal -p ./my-project
```

> CLI 环境要求：Node.js 18+（零第三方依赖）。核心 9 技能与 `baili-ux` 为纯 Markdown、无运行依赖；`baili-taste` 附带零依赖 Node.js 18+ 配色/审计脚本（无头浏览器截图门禁需本机可选 Playwright）。

---

## 5 张复制即用场景卡

### 场景 1：从 0 启动一个新项目
```text
/baili-init 做一个极简本地记账工具
```
沿决策树逐题拷问聊透（不限题数，每题附推荐答案，能查代码绝不乱问；随时可说“剩下的按最佳实践定”），拍板后敲 `/baili-do`（或睡前 `/baili-dodo`）。

### 场景 2：接手老项目做二次开发
```text
/baili-scan
```
拿到人话结构地图、运行命令和雷区清单，接着直接敲 `/baili-add <你要加的功能>`。

### 场景 3：开发中途临时加需求
```text
/baili-add 增加按月份导出 CSV 功能
```
自动检查是否撞车在途任务/共享契约，确认插单方式（顺延追加 / 紧急插队 / Stage 0 契约前置）后安全写入 `TODO.md`。

### 场景 4：睡前批量连跑（过夜模式）
```text
/baili-dodo
# 或指定区间：
/baili-dodo T2-T6
```
先确认有验证护栏再开跑；遇非阻断细节记入 `.baili/DECISIONS.md` 不停摆，遇高危或 `需确认` 项标 `[!]` 并跳过下游依赖，继续推进其他独立任务，次日交付 1 页晨报。

### 场景 5：复杂老项目文档/AI 规则杂乱降噪（辅助）
```text
/baili-clean
```
多人或多 Agent 改乱后，先只读盘点与引用核查、输出 4 分级清单；绝不动代码，等你拍板后再合并冲突规则、转移归档（可选 AI 忽略隔离）或清理纯噪音。

---

## 项目里的统一档案：`.baili/`（纯本地 4 文件）

每个接入本套件的业务项目，只在根目录维护 `.baili/`（推荐纳入 Git 管理）：

| 文件 | 存什么 |
| :--- | :--- |
| `.baili/PROJECT.md` | 项目定位、核心闭环、明确不做（Out of Scope）、护栏档位、术语词典 |
| `.baili/MAP.md` | 目录职责表、核心链路、用户视角验证路径（Feature Map）、启动/构建/检查命令、已知雷区 |
| `.baili/TODO.md` | 纵向切片任务看板（状态 `[ ]`/`[~]`/`[x]`/`[!]`、类型 `自动`/`需确认`、来源、依赖、Proof 标准） |
| `.baili/DECISIONS.md` | 技术拍板、中途变更、过夜默认假设、修 Bug 沉淀的永久护栏 |

入口挂载遵循**无侵入原则**：已有 `CLAUDE.md` 只更新 `CLAUDE.md`，已有 `AGENTS.md` 只更新 `AGENTS.md`，两者皆无才新建精简 `AGENTS.md`。

---

## 两档自适应护栏 + 30 秒主厨验收

- **`light`（轻量版）**：脚本/小工具/原型。不强迫搭测试框架，但必须真实运行/打开页面交可见 Proof。
- **`strict`（完整护栏版）**：Web/后端/多模块。首条 TODO 先建一键 `scripts/check`（类型 + Lint + 边界 + 核心测试），0 error 0 warning + 实测 Proof。随时说“升级为完整护栏版”即可切换。

每次验收**不用逐行读代码**，只盯 3 件事：
1. 门禁/构建是不是全绿？
2. 有没有真实跑起来的 Proof（完成任务或修复问题后，凡涉及 UI/可视化且环境具备截图能力，优先附最终态截图证明已生效/已修复；无 UI 或无截图能力时附真实输出/断言并说明原因）？
3. 修 Bug 有没有留下永久防复发护栏？过夜假设有没有写进 `.baili/DECISIONS.md`？

---

## 开发与校验

```bash
npm run validate    # 校验全部 11 个技能（核心 9 + 扩展 2）frontmatter、<=100 行、相对链接与档案名
npm run evals:check # 校验 6 个行为回归盲测剧本结构与防泄密命名
npm test            # 运行零依赖 node:test 自动化测试套件
npm run skills:list # 查看技能与本机 Agent 平台检测情况
```

## 借鉴与致谢

本套件在设计与工程理念上重点借鉴了以下两个优秀的开源项目，特此致谢：

- **[`cursor/plugins` — `pstack/skills`](https://github.com/cursor/plugins/tree/main/pstack/skills)**（Lauren Tan / `@poteto`）：借鉴了其“先深后快”的工程护栏思想、验证优先（Review Proof, Not Code）、将反复犯错沉淀为类型 / Lint / 测试等结构性护栏（如 `/correct`）、架构先行（`/architect`、`/how`）以及过夜契约（Overnight Contract）实践。
- **[`mattpocock/skills`](https://github.com/mattpocock/skills)**（Matt Pocock）：借鉴了逐题需求拷问澄清（`grill-me` / `grill-with-docs`）、无侵入 `CLAUDE.md` / `AGENTS.md` 接入方式（`setup-matt-pocock-skills`）、领域术语词典与轻量 ADR、纵向切片任务拆解（`to-issues`）以及老项目鸟瞰梳理（`zoom-out`）。

`baili-skills` 将上述实践提炼收口为 9 个好记的短命令（8 主流程 + 1 辅助）与统一的本地 `.baili/` 目录，让普通开发者和新手也能零门槛用上这套工程化工作流。

## License

MIT © 2026 百里 (bailicode). 详见 [LICENSE](./LICENSE)。
