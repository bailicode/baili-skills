# 全套件「自动本地提交」规则（Opt-in，共享手册）

> 由 `/baili` 全局铁律挂载，所有会写盘的命令共用此一份规则，避免多处规则漂移。
> 核心约束：**默认关闭 · 必须协商授权 · 仅本地 commit · 绝不 push/tag · commit message 遵循 Conventional Commits 1.0.0 · 每次提交留台账**。

## 一、开关读取与撤销

- **非 Git 仓库**：当前目录无 `.git` 时，整套规则静默跳过，不提示、不报错。
- **开关真相源**：根目录 `CLAUDE.md`（无则 `AGENTS.md`）的 `## Baili Workflow` 块中一行 `自动本地提交：开启` / `自动本地提交：关闭`。未出现该行视为**未定**（尚未与用户协商）。
- **授权记录**：用户同意或撤销后，在 `.baili/DECISIONS.md` 追加一条「自动本地提交授权」/「自动本地提交撤销」记录，写明范围（仅本地、不推送）；同时把挂载块那一行改为对应状态，保证跨会话零记忆生效。
- **随时撤销**：用户说「关闭自动本地提交」/「取消自动提交」时立即改回 `关闭` 并记账，无需新增命令。

## 二、首次协商（遵循「确认必给数字序号」铁律）

当开关**未定**且当前命令完成一次修复或切片收口（Proof 与护栏已落盘）时，主动询问一次；`/baili` 状态面板与 `/baili-fix` 第 6 步也可提前发起：

```text
检测到当前目录是 Git 仓库。是否开启「修复/切片完成后自动本地提交」（只本地 commit，绝不 push）？
1. 开启 (推荐) — 之后每次修复问题或完成切片，自动 git add 本次文件 + 按 Conventional Commits 1.0.0 格式本地 git commit，并在 .baili/DECISIONS.md 记台账
2. 暂不开启 — 维持现状，由 /baili-done 收尾时再确认提交
3. 仅本次提交一次
```

- 用户追问优先、共识前不动 Git：只要用户有未解答的问题或疑虑，**第一顺位回答并等共识**，不得顺手执行 `git add` / `git commit`。
- 回复 `1` 才写 `开启` 并记账；回复 `2` 写 `关闭`；回复 `3` 只提交当前一次、不改开关。

## 三、触发时机与提交单元

- **时机**：复验 Proof 全绿 + 永久护栏与 `.baili/` 台账回写之后、交付报告之前。严禁改完就提交或带病提交。
- **提交单元**：1 次问题修复 / 1 个 `[x]` 切片 / 1 次档案或清理收口 = 1 条本地原子 commit，便于逐条回滚。
- **空改动跳过**：若本次运行没有产生任何文件改动（`git status --short` 干净），不提交、不记台账。

## 四、提交前安全检查（缺一即停）

1. 只读执行 `git status --short` 与 `git diff --stat`，排查 `.env*`（保留 `.env.example`）、`*.pem` / `*.key`、凭证文件、临时验证截图、日志与超大二进制；命中即停下来提醒用户排除，**绝不盲提交**。
2. **只 `git add` 本次涉及且安全的具体路径**（`git add -- <path> ...`），**严禁 `git add -A` / `git add .`**；临时产物按 `/baili-done` 第 5 步的 `.gitignore` 分级规则处理，拿不准的 B 类项先问用户。
3. 只执行本地 `git commit -m "<message>"`；**严禁 `git push`、`git tag`、`git commit --amend` 或任何改写历史的操作**。
4. 读取真实 commit hash（如 `git rev-parse --short HEAD`），用于台账与交付报告。

## 五、commit message（遵循 Conventional Commits 1.0.0）与台账格式

- 规范来源：<https://www.conventionalcommits.org/en/v1.0.0/>；结构固定为：

```text
<type>[optional scope]: <description>

[optional body]

[optional footer(s)]
```

- **type（必填，小写名词）**：
  - `feat`：新增用户可见功能（**必须**用 `feat`）；
  - `fix`：修复 Bug（**必须**用 `fix`）；
  - 其余按实际性质选 `build:` / `chore:` / `ci:` / `docs:` / `style:` / `refactor:` / `perf:` / `test:` / `revert:` 等；一个提交同时含多种性质时，尽量按「一修复/一切片一提交」拆开，而非混成一个提交。
- **scope（可选）**：括号包裹的、描述代码库区段的名词（如 `fix(csv):`、`feat(api):`）；**不把任务编号 `T3` 当 scope**，任务编号写进 body 或 `Refs: T3` footer。
- **description（必填）**：紧跟 `<type>[scope]: `（冒号后必须有空格），简短说明改动，建议 ≤ 72 字符；语言跟随仓库主体语言，英文时小写开头、句末不加句号。
- **body（可选）**：与 description 隔一个空行，自由多行，适合写根因、新增永久护栏位置、Proof 摘要、所属 `T<N>` 切片。
- **footer（可选）**：与 body 隔一个空行，采用 git trailer 格式 `<token>: <value>` 或 `<token> #<value>`，token 用 `-` 代替空格（如 `Refs: T3`、`Guardrail: tests/foo.test.ts`）；`BREAKING CHANGE:` 为例外，必须全大写。
- **破坏性变更**：在 `<type>[scope]` 后、冒号前加 `!`（如 `feat(api)!: ...`），或用 footer `BREAKING CHANGE: <描述>`，二者可同时出现；出现时须在交付报告与台账中显式标出（对应 SemVer MAJOR）。除 `BREAKING CHANGE` 外大小写不敏感，但本套件统一使用小写 type。
- **本套件典型示例**：
  - `/baili-fix`：`fix(csv): reject unescaped quotes before export` + body 写根因与新增回归测试位置 + `Refs: T4`
  - `/baili-do`：`feat(auth): support token refresh on expiry` + body 写 `T5` 切片与 Proof
  - `/baili-init` / `/baili-scan` / `/baili-add` 档案：`docs(baili): add T7 slice and impact decision`
  - `/baili-clean`：`chore(baili-clean): consolidate AI rules and update .gitignore`
- **台账写进 `.baili/DECISIONS.md`**（不新增第 5 个 `.baili/` 档案文件）：

```markdown
### [YYYY-MM-DD] 本地自动提交（<触发命令>）
- **提交对象**：<Bug 简述 / T<N> 切片标题 / 收尾档案>
- **commit**：`<短 hash> <完整 Conventional Commits message>`
- **涉及文件**：<相对路径列表>
- **护栏**：<新增回归测试 / Lint / 校验位置，或「沿用现有护栏」>
```

- 交付报告、`/baili-dodo` 晨报与 `/baili-done` 交接摘要均附本次 commit hash 列表，方便精确回滚。

## 六、各命令接线一览

| 命令 | 接线位置 | 行为 |
| :--- | :--- | :--- |
| `/baili` | 全局铁律第 5 条 + 状态面板 | 定规矩、读状态、首次协商入口，自身只读不提交 |
| `/baili-fix` | 第 6 步台账之后 | 每次修复一个问题后提交一次，附根因与护栏 |
| `/baili-do` | 第 4 步回写档案之后 | 每个 `[x]` 切片提交一次 |
| `/baili-dodo` | 第 4 步批次收口 | 按每 `[x]` 切片原子提交，晨报列 hash 清单；仍绝不 push |
| `/baili-add` | 第 5 步写入档案之后 | 仅当用户已授权且有改动时提交插单档案 |
| `/baili-init` / `/baili-scan` | 落盘建档之后 | 仅当用户已授权时提交建档改动；顺带挂载开关行 |
| `/baili-clean` | 第 6 步核验之后 | 仅当用户已授权且有确认改动时提交清理结果 |
| `/baili-done` | 第 6 步 | 展示已产生的本地 commit hash；仅补未提交改动，`push` / `tag` 仍须逐次明确确认 |
