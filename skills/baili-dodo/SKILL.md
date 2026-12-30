---
name: baili-dodo
description: >-
  Runs the overnight autonomous batch mode for .baili/TODO.md under an Overnight
  Contract. Checks guardrails first, resolves Stage 0 shared contracts, executes
  multiple unblocked automatic slices continuously, logs non-blocking assumptions in
  .baili/DECISIONS.md, isolates hard blockers as [!], and delivers a single Morning
  Head-Chef Briefing. Use when the user invokes /baili-dodo or asks for overnight,
  unattended, or batch execution ("过夜模式", "连跑全部", "睡前自动跑", "无人值守批量执行",
  "overnight mode").
---

# `/baili-dodo` — 过夜连跑模式（无人值守批量推进）

吸收 `poteto-engineering` 的 **Overnight Contract + DAG** 精髓：在**确认有护栏**的前提下，连续自动推进多个无阻塞 `自动` 切片，非阻断细节记台账不停摆，高危/需拍板项精准隔离为 `[!]`，完成后只交一份**次日主厨晨报**。

默认大白话中文；纯英文仓库自动跟随英文。

## 流程

### 1. 过夜前体检（无护栏不盲跑）

- 读取 `.baili/` 全部 4 个文件（若缺失，提示先跑 `/baili-init` 或 `/baili-scan`）。
- 确认至少存在一条可执行的验证命令/门禁（`strict` 需一键 `scripts/check` 可跑且基准态绿灯；`light` 需明确可执行的运行验证命令）。**若完全无验证手段，用数字选项确认先补骨架再开跑**（`1. 先补最小验证骨架再开跑 (推荐)` / `2. 取消，先手动处理`，回复数字即可）。
- **信任门槛预警（防跳级造垃圾）**：若当前为 `light` 档位且待跑切片 `> 3` 条（或缺少机械静态检查），用数字选项预警：`1. 先升级 strict 补齐一键门禁再连跑 (推荐)` / `2. 缩小范围仅试跑前 2~3 条` / `3. 仍按当前 light 范围继续`。
- **健康与隔离检查**：开跑前核对验证命令与被测构建/进程健康可用；若在 Worktree/并行环境下执行，必须隔离端口与临时数据目录，绝不静默连向主工作区默认开发端口。
- 锁定执行范围：用户指定区间（如 `/baili-dodo T2-T6`）则只跑该区间；未指定则默认为全部未完成且未阻塞的 **`自动`** 切片。
- **追问优先与共识红线**：开跑前或用户中途插话提出新问题/技术评估时，**立即暂停代码改动，优先直接回答用户问题**（禁止先冗长复述已确认项），待双方达成完全一致的共识后再启动或继续批量执行。

### 2. DAG 依赖与 Stage 0 共享契约前置

扫描本批目标切片，检查是否存在跨任务共享契约（数据库 Schema、公共类型、核心 API 格式、公共 UI 原语）：
- 若多条切片共同依赖某契约变更，**先在 Stage 0 单独完成并验证该契约**，再按依赖顺序推进下游切片；
- 明确每个切片的 **Job（最小范围）** 与 **Anti-Job（禁碰范围 / 禁绕门禁）**，详见 [references/overnight-contract.md](./references/overnight-contract.md)。

### 3. 连续自主内循环（遇非阻断不卡死，遇红线不越界）

按依赖顺序逐个推进切片（`[~]` → 实现 + 验证 → 修到全绿 → 实测 Proof → `[x]`）：
- **非阻断细节（绝不停下来问人）**：如文案微调、默认分页大小、按钮图标、局部命名等，选最合理默认值继续推进，并立即向 `.baili/DECISIONS.md` 追加 `[过夜默认决策]` 条目。
- **可截图切片自动留证**：涉及页面/UI/可视化结果的切片，若环境具备截图能力，在转绿定稿后自动截取最终态截图（存产物/系统临时目录，不污染仓库）汇总进晨报；若无 UI 或处于无头/无截图环境，**绝不因此卡停过夜任务**，记录原因并以自动化测试/CLI/HTTP 断言替代。
- **硬阻塞红线（立即隔离为 `[!]`，继续跑其他无关任务）**：仅当遇到以下 4 类情况时才挂起该切片，记清原因并跳过依赖它的下游切片，然后**继续推进其余独立的 `自动` 切片**：
  1. 标注为 **`需确认`** 的切片；
  2. 破坏性数据迁移、删库/删大量文件等不可逆操作；
  3. 缺少真实 API Key / 账号凭证 / 外部环境；
  4. 连续排查修复仍无法解决的外部故障或根本性契约冲突。

### 4. 批次收口与档案同步

- 若存在新增目录、入口或命令，统一刷新 `.baili/MAP.md`。
- 确认 `.baili/TODO.md` 中每条任务状态准确（`[x]` / `[!]` / `[ ]`）。
- 遵循 `/baili` 全局铁律第 5 条「自动本地提交 Opt-in」：默认不自动 `git commit`、**绝不自动 `git push`**，留给用户次日查看晨报后用 `/baili-done` 拍板；仅当全局开关已开启（或用户开跑前明确同意“每切片完成做一次本地原子提交，不推送”）时，才在每 `[x]` 切片 Proof 与护栏落盘后，排查 `.env*`/密钥/临时截图，做 1 次本地原子 `git add <本次安全路径>` + `git commit`（message 遵循 Conventional Commits 1.0.0 `<type>[scope]: <description>`，按切片实际性质选 `feat`/`fix`/`test`/`docs`/`chore`，`T<N>` 写 body 或 `Refs:` footer；严禁 `git add -A`），并记入 `.baili/DECISIONS.md` 台账，便于次日精确回滚。

### 5. 交付「次日主厨晨报」（隐藏噪音，只交干货）

按 [references/overnight-contract.md](./references/overnight-contract.md) 模板输出 1 页紧凑晨报（任务总览表 + 门禁与实测/截图 Proof 汇总 + 过夜自动拍板摘要 + 新增护栏与需人类处理的阻塞项 + 已开启时的本地 commit hash 清单），文末必须以数字序号列出「下一步快选」，让用户次日只需回复数字即可继续。

## 参考资料

- 完整过夜契约、硬阻塞 vs 非阻断判定矩阵、晨报模板：[references/overnight-contract.md](./references/overnight-contract.md)
