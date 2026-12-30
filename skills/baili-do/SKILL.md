---
name: baili-do
description: >-
  Executes the next unblocked vertical-slice TODO from .baili/TODO.md one step at a
  time, verifies it under the project's light or strict guardrail tier, updates .baili/
  docs, and returns a concise 30-second Head-Chef Proof briefing before pausing for
  confirmation. Use when the user invokes /baili-do or wants step-by-step TODO
  execution ("按计划执行", "做下一个TODO", "开始开发", "execute next task").
---

# `/baili-do` — 按 TODO 单步切片执行并交 Proof

默认**稳步推进 1 个端到端纵向切片**，做完就交「30 秒主厨验收简报」等你点头，方便随时纠偏；如果想睡前无人值守连跑多个任务，请直接用 **`/baili-dodo`**。

默认大白话中文；纯英文仓库自动跟随英文。

## 流程

### 1. 读取档案并锁定本次切片

- 读取 `.baili/PROJECT.md`、`.baili/MAP.md`、`.baili/TODO.md`、`.baili/DECISIONS.md`。
- 若缺少 `.baili/`，用数字选项提示（回复数字即可）：`1. 新项目立项（/baili-init）` / `2. 老项目二开摸底（/baili-scan）`。
- 选取规则：
  - 用户指定编号（如 `/baili-do T3`）→ 校验依赖是否满足，若未满足列出阻塞项并用数字选项提示：`1. 先推进前置依赖 T<X> (推荐)` / `2. 取消本次操作`；
  - 未指定 → 优先继续 `[~]` 进行中切片，否则选首个依赖已满足的 `[ ]` 切片（标有“紧急插队”者优先）。
  - 若用户说“跑全部 / 过夜连跑 / 无人值守” → 立即切换到 `/baili-dodo` 语义（或按其要求执行指定区间）。

### 2. 标记开工 & 锁定最小范围

将目标切片在 `.baili/TODO.md` 中改为 `[~]`，心里明确本次 3 件事：
- 只改哪些文件（零无关重构、零顺手优化）；
- 当前护栏档位（`light` / `strict`）；
- 本次必须交付的具体 **Proof**。
- **追问优先与共识红线**：任何时候用户在开工前或推进中提出新问题、技术选型评估或疑虑（即使同时确认了其他参数），**必须优先直接回答用户问题**（禁止先冗长复述已确认项），并暂停代码改动，待双方达成完全一致的共识后再执行。

### 3. 内循环执行与真实验证

按 [references/execution-rules.md](./references/execution-rules.md) 执行：
- **`strict` 档位**：核心不变量/验收测试先行 → 最小实现 → 跑通一键 `scripts/check`（0 error 0 warning） → 真实运行/浏览器/HTTP 实测 Proof。
- **`light` 档位**：最小实现 → 真实运行命令或打开页面验证核心流程，取得真实 Proof。
- **验证前置与路径覆盖**：运行验证前先做 3 秒环境健康确认（确保构建/进程为最新、端口未串台），并按 `.baili/MAP.md` 的用户视角验证路径（Feature Map）覆盖对应入口与变体；不可达路径须显式写明跳过原因，绝不只验最省事单路径即宣称全通。
- 若实测发现问题，立即修根因并重验转绿，**绝不带病交卷**。
- **截图 Proof 优先**：涉及页面、UI、交互或可视化产物且环境具备截图能力时，改动定稿后**必须截取真实运行态截图**证明本切片已生效；纯后端/CLI 或无截图能力时写明原因并附真实运行输出/断言（临时截图存产物/系统临时目录，不污染仓库 Git）。
- 严禁删测试、吞报错或加 `eslint-disable` / `@ts-ignore` 绕过检查。

### 4. 回写档案

1. `.baili/TODO.md`：将本切片改为 `[x]`。
2. `.baili/MAP.md`：如果新增或变更了目录、入口、命令或用户视角验证路径（Feature Map），顺手同步刷新。
3. `.baili/DECISIONS.md`：若过程中做了关键实现假设或补了永久护栏，简洁追加记录。
4. **本地自动提交（Opt-in，遵循 `/baili` 全局铁律第 5 条）**：若为 Git 仓库，在 Proof 与档案回写后，先排查 `.env*`/密钥/临时截图，再对本 `[x]` 切片做 1 次本地原子 `git add <本次安全路径>` + `git commit -m "feat(<代码区段名词>): <切片用户可见行为>"`（message 遵循 Conventional Commits 1.0.0：新增功能必用 `feat`，其余按实际性质选 `fix`/`test`/`docs`/`chore` 等；`T<N>` 写进 body 或 `Refs: T<N>` footer，不充当 scope），并在 `.baili/DECISIONS.md` 追加含 hash 的「本地自动提交」台账（开关未定则先数字快选协商；默认关闭，严禁 `git add -A` / `git push`）。

### 5. 交付「30 秒主厨验收简报」并暂停

严格只输出 3 块内容（不倾倒冗长调试日志）：
1. **做了什么**：改动摘要 + 可点击关键文件链接。
2. **真实 Proof**：门禁结果 + 真机/CLI/页面实测证据（可截图场景须附最终运行态截图与一句话验证说明）。
3. **进度与下一步**：`已完成 X / 共 Y`，列出下一个待做切片，用数字序号给出快选（回复数字即可，无需复制命令）：
   1. 继续下一项 `T<N+1>`（`/baili-do`）`(推荐)`（若全部完成则将「阶段验收收尾 `/baili-done`」置为 `1.`）
   2. 连续跑完剩余 `自动` 任务（`/baili-dodo`）
   3. 阶段验收收尾（`/baili-done`）
   4. 暂停，或补充新需求/修问题（直接说即可）

## 参考资料

- 两档验证闭环、主厨简报模板与反 Slop 铁律：[references/execution-rules.md](./references/execution-rules.md)
