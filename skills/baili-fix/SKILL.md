---
name: baili-fix
description: >-
  Diagnoses and fixes bugs, errors, or UI regressions from root cause and enforces
  a mandatory permanent guardrail (regression test, type/schema check, lint rule, or
  global CSS constraint) so the same mistake cannot recur. Use when the user invokes
  /baili-fix or reports a bug, crash, or broken layout ("修Bug", "修复报错", "排查问题",
  "页面错位", "fix bug").
---

# `/baili-fix` — 修 Bug 并固化永久防复发护栏

核心铁律：
- **防复发铁律**：**修完 Bug 只是做了一半；把坑变成机器能永久拦住的护栏，才算真正修完**（Mistake → Permanent Guardrail）。
- **共识红线**：遇到方案取舍、参数确认或用户追问/技术评估时，**第一顺位先回答用户问题，达成完全一致的共识后再动手改代码**。

默认大白话中文；纯英文仓库自动跟随英文。

## 流程

### 1. 先复现取证（禁止盲猜）

- 读取报错日志、测试输出、截图或直接运行复现步骤，**拿到确切失败现象后再动手**。
- 如果仓库有 `.baili/MAP.md` 与 `.baili/DECISIONS.md`，先看一眼避免违反既有约束。
- 若信息不足无法复现，向用户要 1~2 个最关键的复现条件（命令 / 输入 / URL / 报错全文）。

### 2. 定位根因（治本不治标）

追踪到系统性根因（状态竞争、校验缺失、层级越界、CSS 特异性冲突、错误吞没等），而非只贴一层脆弱的临时补丁。

### 3. 方案确认与共识红线（未达成共识绝不动代码）

- 若修复涉及多种实现方案、关键参数设定、引入第三方依赖或行为取舍，**必须用 `1.` `2.` `3.` 数字序号列出方案**（最优项标 `(推荐)`），提示回复数字即可（无需复制方案名称），有疑问直接提问（仅对局部、单路径且无歧义的小缺陷可直接修复）。
- **用户追问优先**：只要用户在回复中提出了新问题、技术选型评估或疑虑（即使同时回答了你此前的确认参数），**第一顺位先直接回答用户的问题并给出评估与 `(推荐)` 结论**；**禁止**开头先长篇分析/复述已确认参数（已确认项最多一句话带过或文末一行汇总）。
- **共识前严禁改代码**：只要用户还有待回答的问题或未拍板的评估项，说明共识尚未达成——**严禁在回答问题的同一轮顺手修改源码或落盘**，必须停下来等用户明确确认、双方达成完全一致的共识后，再一起动手执行代码改动。

### 4. 最小改动修复

- 只修改解决问题必需的文件，不做无关重构。
- 严禁删测试、放宽断言、吞异常或加 `eslint-disable` / `@ts-ignore` 掩盖问题。

### 5. 强制固化永久护栏

对照 [references/guardrail-patterns.md](./references/guardrail-patterns.md) 至少落地 1 项机器检查：
- **`strict` 档位**：
  - 逻辑/状态/并发 Bug → 新增**修前必挂、修后必过**的自动化回归测试；
  - 跨层/API 误用 → 新增 Lint 规则、静态边界检查或强类型约束；
  - UI 溢出/遮挡 → 新增全局 CSS 约束或共享组件契约。
- **`light` 档位**：至少补充轻量校验脚本/断言、输入边界校验或全局样式约束。
- **严禁**只往文档里写一句“下次注意”敷衍了事。

### 6. 复验 Proof 与记录台账

1. 若项目有门禁命令（`scripts/check` 等），跑通至 0 error 0 warning。
2. 重新执行第 1 步的**原复现路径**，确认问题彻底消失。
3. 若 `.baili/` 存在，在 `.baili/DECISIONS.md` 追加一条「永久护栏」记录（根因 + 新增护栏位置）。
4. 交付精简 3 块报告：**根因与改动** + **复现转绿 Proof** + **新增永久护栏**；文末附数字快选下一步（回复数字即可）：`1. 继续原 TODO（/baili-do）(推荐)` / `2. 阶段验收收尾（/baili-done）` / `3. 暂停或继续排查其他问题`。

## 参考资料

- 常见缺陷类型到永久护栏的映射速查表：[references/guardrail-patterns.md](./references/guardrail-patterns.md)
