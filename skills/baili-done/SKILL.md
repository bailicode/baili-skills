---
name: baili-done
description: >-
  Closes out a milestone or project safely: audits remaining TODOs, runs full final
  Proof verification, refreshes .baili/ archive docs so they stay accurate, audits
  .gitignore and confirms uncertain ignore candidates with the user, outputs a
  1-page delivery and handoff summary, and asks for explicit confirmation before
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
- **截图留证**：若项目包含页面/UI/可视化界面且环境具备截图能力，终验时截取核心主链路（及关键已修问题）的最终态截图附入交接摘要（存产物/系统临时目录，不污染仓库 Git）；纯后端/CLI 或无截图环境则注明原因。
- 若终验抓出新问题，**不带病收尾**——立即报告并建议切 `/baili-fix` 修复后再回来收尾。

### 3. 同步刷新 `.baili/` 档案（防止文档过期）

1. `.baili/MAP.md`：核对目录结构、入口、启动/构建/检查命令及用户视角验证路径（Feature Map）是否与当前代码完全一致。
2. `.baili/PROJECT.md`：确认护栏档位、术语词典和已完成范围准确。
3. `.baili/TODO.md`：标注本阶段收尾日期与遗留项说明。
4. `.baili/DECISIONS.md`：补充一条「阶段收尾快照」（如有新护栏遗漏一并补录）。

### 4. 输出 1 页交付与交接摘要

按 [references/closure-checklist.md](./references/closure-checklist.md) 交付简洁摘要（核心成果 + 最终 Proof + 新增永久护栏清单 + 遗留项与下次开工第一句建议）。

### 5. `.gitignore` 体检与忽略项确认（Git 仓库）

- 检查仓库根目录是否已创建 `.gitignore`；读取现有规则（若有）并结合当前目录结构、技术栈与 `git status --short` 扫描未忽略项。
- 对照 [references/closure-checklist.md](./references/closure-checklist.md) 做双分级判断：
  - **A 类（明确可忽略）**：依赖与虚拟环境、构建/缓存产物、`.env*` 真实凭证（保留 `.env.example`）、系统/编辑器垃圾、临时目录与过程验证截图。
  - **B 类（拿不准，必须询问用户定夺）**：本地数据/数据库文件、可能是交付产物的生成目录、团队协作配置（如 `.vscode/`、锁文件、`.baili/`）、自定义或用途不明的目录/大文件，以及**已被 Git 追踪**但疑似应忽略的文件。
- 若 `.gitignore` 已存在且无新增 A/B 候选项，一句话汇报「`.gitignore` 已就绪」直接进入第 6 步。
- 凡需新建/补充 `.gitignore` 或存在任意 B 类拿不准项时，按 `#1` `#2` 编号说明“忽略 vs 保留”的影响，用 `1.` `2.` `3.` 数字快选请用户定夺（支持 `1，但保留 #1` 等微调），**绝不擅自替用户决定 B 类项，也绝不擅自执行 `git rm --cached`**；确认后再创建或增量追加（不覆盖原有规则）。

### 6. 安全 Git 收尾询问（铁律：未经明确确认禁止提交/推送）

- 第 5 步 `.gitignore` 处理完成后，若为 Git 仓库，只读执行 `git status --short`、`git diff --stat` 与 `git log -n 10 --oneline`。
- 若 `/baili` 全局铁律「自动本地提交 Opt-in」开关已开启，先汇总本阶段已产生的本地 commit hash 附入交接摘要；仅对尚未提交的残余改动按下方安全清单排查后补 1 次本地 `git add <本次安全路径>` + `git commit`（message 遵循 Conventional Commits 1.0.0 `<type>[scope]: <description>`，按残余改动实际性质选 `feat`/`fix`/`docs`/`chore` 等），并记入 `.baili/DECISIONS.md` 台账（严禁 `git add -A`），**`git push` / `tag` 仍必须逐次明确确认**。
- 检查是否误包含 `.env`、真实密钥、临时产物、未清理的临时验证截图或超大二进制。
- 给出建议的 commit message，以数字序号请用户拍板（**提示回复数字即可**，无需复制命令）：
  1. 仅收尾验收，暂不提交
  2. 本地 `git add` + `git commit`（不推送）`(推荐)`
  3. 提交并 `git push` 当前分支
  4. 提交、打 `tag` 并推送（回复 `4 <版本号>`，如 `4 v0.2.0`）
- **绝不**在用户未明确同意前执行 `git commit`、`git push` 或 `git tag`。
- **追问优先与共识红线**：任何时候用户在收尾或 Git 确认时提出新问题或疑虑，**必须优先直接回答**并等双方达成完全一致的共识后再执行任何写盘或 Git 操作。

## 参考资料

- 终验清单、1 页交接模板、`.gitignore` 体检分级表与安全 Git 判定表：[references/closure-checklist.md](./references/closure-checklist.md)
