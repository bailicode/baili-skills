---
name: baili-add
description: >-
  Safely inserts a new feature, requirement change, or module mid-project without
  disrupting in-progress TODOs. Evaluates impact on shared contracts and active tasks,
  runs brief 1-by-1 clarification, confirms insertion strategy, and updates .baili/
  docs cleanly. Use when the user invokes /baili-add or requests a mid-stream addition
  ("中途加需求", "临时加个功能", "新增模块", "插单", "add feature").
---

# `/baili-add` — 中途加需求与安全插单

开发进行到一半突然要加新功能/新模块时，**先评影响、再做澄清、最后安全插单**，绝不盲改代码或弄乱原有 TODO 进度。

默认大白话中文；纯英文仓库自动跟随英文。

## 流程

### 1. 读取现状（禁止盲插）

- 读取 `.baili/PROJECT.md`、`.baili/MAP.md`、`.baili/TODO.md`、`.baili/DECISIONS.md`。
- 若仓库已有源码但**没有** `.baili/` → 先执行一次快速只读摸底（或提示用户先 `/baili-scan` 建档），拿到最小结构认知后再继续插单。

### 2. 影响面评估（先说清代价，再谈怎么做）

对照 [references/change-templates.md](./references/change-templates.md) 用 2~4 句大白话告诉用户：
1. **对在途任务 `[~]` 的影响**：会不会和正在做的切片改同一批文件或冲突？
2. **对共享契约的影响**：会不会动到数据库表、公共类型、核心 API 或全局配置？
3. **与既有决策的关系**：是否与 `.baili/DECISIONS.md` 或 `PROJECT.md` 的「明确不做」冲突？（冲突必须显式提醒用户拍板）

### 3. 轻量逐题澄清（1~3 题，一次只问 1 题）

只问真正影响实现边界的问题，每题用 `1.` `2.` `3.` 数字序号列出选项并附 **`(推荐)`** 默认项（另附 `0. 剩下的全按推荐最佳实践定`），让用户只需回复数字即可；简单需求如果已经说得很清楚，可 0~1 题直接进入确认。
- **用户追问优先与共识红线**：若用户在答复澄清/确认时附带了新问题、技术评估或疑虑，**必须优先直接回答用户问题**（禁止先大段复述已确认参数），并等双方达成完全一致的共识后再写入 `.baili/` 或修改代码。

### 4. 提出插单方案（写入 TODO 前必确认）

给出纵向切片草案与插单位置（三选一）：
- **`紧急插队`**：下一轮立刻要做，置于待执行队首，明确标注原队首任务顺延。
- **`顺延追加`**（默认最安全）：排在现有未阻塞 TODO 之后，保留全部原编号不变。
- **`Stage 0 共享契约前置`**：若新需求会改变公共 Schema/类型/接口，先插 1 条极小的契约升级切片，再把业务切片排在其后。

每条新增切片写清：新 ID（延续现有最大编号 + 1）、状态 `[ ]`、类型（`自动` / `需确认`）、来源 **`插单`**、依赖、验收 Proof 标准。

展示草案后**必须用数字序号请用户确认**（严禁要求复制文字或命令）：
1. 确认写入 `.baili/` 并立即开工 `T<新ID>`（`/baili-do T<新ID>`）`(推荐)`
2. 仅写入 `.baili/`，暂不开工
3. 写入 `.baili/` 并批量连跑自动任务（`/baili-dodo`）
（文末提示：回复数字即可；如需调整插单策略或切片细节，直接说修改点。）

### 5. 增量写入 `.baili/`（不破坏历史）

用户确认后：
1. `.baili/TODO.md`：只追加/标注依赖，**绝不删除或重排已完成 `[x]` 与现有任务编号**。
2. `.baili/DECISIONS.md`：追加一条「插单变更」记录（影响面 + 插单方式 + 与既有决策冲突时的取舍）。
3. `.baili/PROJECT.md`：若引入了新核心概念或移除了某条“明确不做”，同步更新术语词典/范围。
4. 若为 Git 仓库且 `/baili` 全局铁律「自动本地提交 Opt-in」开关已开启，对本次插单档案改动做 1 次本地 `git add <本次安全路径>` + `git commit -m "docs(baili): 追加插单 T<N> 与影响面决策"`（Conventional Commits 1.0.0 格式）并记入 `.baili/DECISIONS.md` 台账（默认关闭，严禁 `git add -A` / `git push`）。

### 6. 下一步引导（若第 4 步选了“仅写入暂不开工”）

以数字序号列出（提示回复数字即可）：
1. 立即执行本单并验收（`/baili-do T<新ID>`）`(推荐)`
2. 排进队列无人值守批量推进（`/baili-dodo`）
3. 暂不开工，先停在这里

## 参考资料

- 影响评估检查表、三种插单策略与写入模板：[references/change-templates.md](./references/change-templates.md)
