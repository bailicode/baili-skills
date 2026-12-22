---
name: baili-done
description: >-
  Closes out a milestone or project safely: audits remaining TODOs, runs full final
  Proof verification, refreshes .baili/ archive docs so they stay accurate, outputs
  a 1-page delivery and handoff summary, and asks for explicit confirmation before
  any Git commit, push, or tag. Use when the user invokes /baili-done or wants to
  verify, wrap up, and hand off completed work ("阶段验收", "收尾", "交付", "总结交接",
  "wrap up milestone").
---

# `/baili-done` — 阶段验收、同步档案与安全收尾

收工前做最后一道把关：**确认全绿、文档不撒谎、交接一目了然、Git 操作绝不擅自越权**。

默认大白话中文；纯英文仓库自动跟随英文。

## 流程

### 1. 盘点 TODO 遗留项

读取 `.baili/TODO.md`：
- 列出已完成 `[x]`、仍待做 `[ ]`、进行中 `[~]`、阻塞 `[!]` 的数量。
- 若还有未完成的 `[~]` / `[!]` / `[ ]`，用数字序号请用户拍板（回复数字即可）：
  1. 将未完成项挂起为下阶段遗留，继续收尾 `(推荐)`
  2. 暂不收尾，先补完剩余任务（`/baili-do`）

### 2. 全量最终验收（Final Proof）

对照 [references/closure-checklist.md](./references/closure-checklist.md) 执行完整终验：
- **`strict` 档位**：跑通一键 `scripts/check`（0 error 0 warning）+ 真实构建产物 + 核心主链路端到端实测。
- **`light` 档位**：真实构建（如有）+ 完整跑通 `.baili/PROJECT.md` 的「核心闭环」取得最终 Proof。
- 若终验抓出新问题，**不带病收尾**——立即报告并建议切 `/baili-fix` 修复后再回来收尾。

### 3. 同步刷新 `.baili/` 档案（防止文档过期）

1. `.baili/MAP.md`：核对目录结构、入口、启动/构建/检查命令是否与当前代码完全一致。
2. `.baili/PROJECT.md`：确认护栏档位、术语词典和已完成范围准确。
3. `.baili/TODO.md`：标注本阶段收尾日期与遗留项说明。
4. `.baili/DECISIONS.md`：补充一条「阶段收尾快照」（如有新护栏遗漏一并补录）。

### 4. 输出 1 页交付与交接摘要

按 [references/closure-checklist.md](./references/closure-checklist.md) 交付简洁摘要（核心成果 + 最终 Proof + 新增永久护栏清单 + 遗留项与下次开工第一句建议）。

### 5. 安全 Git 收尾询问（铁律：未经明确确认禁止提交/推送）

- 若为 Git 仓库，只读执行 `git status --short` 与 `git diff --stat`。
- 检查是否误包含 `.env`、真实密钥、临时产物或超大二进制。
- 给出建议的 commit message，以数字序号请用户拍板（**提示回复数字即可**，无需复制命令）：
  1. 仅收尾验收，暂不提交
  2. 本地 `git add` + `git commit`（不推送）`(推荐)`
  3. 提交并 `git push` 当前分支
  4. 提交、打 `tag` 并推送（回复 `4 <版本号>`，如 `4 v0.2.0`）
- **绝不**在用户未明确同意前执行 `git commit`、`git push` 或 `git tag`。
- **追问优先与共识红线**：任何时候用户在收尾或 Git 确认时提出新问题或疑虑，**必须优先直接回答**并等双方达成完全一致的共识后再执行任何写盘或 Git 操作。

## 参考资料

- 终验清单、1 页交接模板与安全 Git 判定表：[references/closure-checklist.md](./references/closure-checklist.md)
