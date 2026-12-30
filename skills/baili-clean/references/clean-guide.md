# 文档去噪与 AI 规则收口速查手册

> 目标：在**绝不触碰任何代码**的前提下，消除干扰 AI 视线的过期文档、重复过程稿与冲突规则。

## 一、绝对禁区与引用核查清单

### 1. 绝对禁止触碰的文件（哪怕名字看起来像临时文件）

- **业务源码与测试**：`src/`、`app/`、`lib/`、`cmd/`、`internal/`、`packages/`、`tests/`、`__tests__/`、`*.ts/js/py/go/rs/java/cs/vue/svelte` 等全部源代码与测试文件。
- **依赖与构建配置**：`package.json`、各类 lockfile、`tsconfig*.json`、`vite/next/nuxt/webpack.config.*`、`go.mod`、`pyproject.toml`、`Cargo.toml`、`Makefile`、`Dockerfile`、`docker-compose.*`、`.github/workflows/*`。
- **数据与运行环境**：数据库迁移（`migrations/`、`prisma/`）、本地数据文件、`.env*`、静态资源、对外门面文件（`README*.md`、`LICENSE`、`CHANGELOG.md`）。
- **有效工作流档案与在用 Agent 资产**：`.baili/` 有效档案、以及 `.claude/`、`.cursor/`、`.agents/`、`.codex/` 等目录中**正在使用的 `skills/`、`hooks/`、`commands/`、`settings*.json`、MCP 配置文件**。只允许审视其中明显废弃的临时计划/笔记文档。

### 2. 引用核查方法（防止误移/误删被代码依赖的文档）

把候选文件逐一用**文件名与相对路径**做全局搜索（排除 `node_modules` 与 `.git`）：
1. **源码/测试引用**：`import`、`require`、`fs.readFile`、`fetch`、模板路径、Prompt 模板加载路径、快照测试断言路径。
2. **脚本与 CI 引用**：`package.json` scripts、`Makefile`、CI YAML、`Dockerfile`（如 `COPY docs/...`）。
3. **文档站配置引用**：VitePress / Docusaurus / MkDocs / Nextra / Storybook / Mintlify 的侧边栏或路由配置。
4. **打包清单引用**：`package.json` 的 `files` 字段、`pyproject.toml`、`*.gemspec`、`*.podspec` 等。

> **判定规则**：只要搜到任意有效引用，立刻把该文件**移入 A 级受保护区**并标明引用来源，绝不建议移动或删除。

## 二、高频干扰源识别矩阵

### 1. 多 Agent 规则与记忆入口

| 常见路径 | 常见来源 | 处置重点 |
| :--- | :--- | :--- |
| `CLAUDE.md` / `.claude/CLAUDE.md` | Claude Code | 若已存在，优先作为唯一主入口 |
| `AGENTS.md` | 通用 / Codex / Antigravity / OpenCode | 无 `CLAUDE.md` 时优先作为唯一主入口 |
| `GEMINI.md` | Gemini CLI | 核对是否有独有约束，提炼后归档或保留极简跳转 |
| `CODEX.md` | Codex 旧约定 | 提炼硬约束后收口 |
| `.cursorrules` / `.cursor/rules/*` | Cursor | 检查旧规则与新 `.mdc` 是否冲突或重复 |
| `.github/copilot-instructions.md` | GitHub Copilot | 对比主入口是否有独有条款 |
| `.windsurfrules` / `.clinerules` / `.roorules` / `.trae/rules/*` | Windsurf / Cline / Roo / Trae | 常见跨工具历史副本，重点查矛盾 |
| 子目录散落的 `CLAUDE.md` / `AGENTS.md` | 局部模块规则 | 区分“确实是该子模块独有硬约束”还是“早期重复抄写” |

### 2. 散落过程文档与“过期说谎文档”

- **典型命名特征**：
  - 临时计划与汇报：`PLAN*.md`、`ROADMAP_OLD*.md`、`TODO_*.md`（非 `.baili/TODO.md`）、`SUMMARY*.md`、`REPORT*.md`、`WALKTHROUGH*.md`、`PROGRESS*.md`
  - 排查与修复草稿：`FIX_*.md`、`BUG_*.md`、`DEBUG_*.md`、`ROOT_CAUSE*.md`、`INVESTIGATION*.md`、`NOTES*.md`
  - 交接与多版本残留：`HANDOFF*.md`、`PROMPT*.md`、`*_OLD.md`、`*_BAK.md`、`*_BACKUP.md`、`*_COPY.md`、`*_V1.md`、`*_V2.md`、带日期的临时文档（如 `2025-04-*.md`）
- **“过期说谎文档”识别信号**（读标题与关键路径抽查，不瞎猜）：
  - 文中提到的目录、脚本命令、依赖包、分支或 API 在当前代码里已不存在；
  - 多份文档对同一件事（目录结构、包管理器、测试命令、端口、架构方案）说法互相矛盾；
  - 明显是一次性任务完成后的过程流水账，没有长期维护价值。

## 三、多 Agent 规则冲突收口原则

1. **选定唯一主入口**：遵循仓库无侵入顺序——已有 `CLAUDE.md` 优先用 `CLAUDE.md`；否则已有 `AGENTS.md` 优先用 `AGENTS.md`；若两者皆无但有其他规则文件，推荐新建精简 `AGENTS.md`（也可按用户偏好指定 `CLAUDE.md`）。
2. **只提炼硬约束，不搬运废话**：保留真实有效的技术栈约定、运行/验证命令、目录禁区、编码红线、部署注意事项；丢弃泛泛而谈的礼貌套话、已过期步骤与重复条目。
3. **矛盾必须显式交由用户裁决**：例如 A 文件写“用 `pnpm`”、B 文件写“用 `npm`”，必须把两条并列展示（附当前仓库 lockfile 事实作为参考），由用户拍板后再写入。
4. **控制主入口长度**：精炼后的唯一主入口建议控制在简洁易读的范围（通常 40~120 行），避免把旧文档全文塞进主入口制造新的上下文噪音。

## 四、归档结构、`ARCHIVE_MANIFEST.md` 与防 AI 误读隔离模板

### 1. 归档目录结构（镜像保留原相对路径，防同名覆盖）

```text
_archive/docs-YYYYMMDD/
├── ARCHIVE_MANIFEST.md
├── PLAN_OLD.md
├── docs/
│   └── legacy-api-v1.md
└── .cursor/
    └── rules/
        └── old-style.mdc
```

### 2. `ARCHIVE_MANIFEST.md` 模板

```markdown
# 文档归档清单（YYYY-MM-DD）

> 本目录存放经用户确认从项目活跃区域移出的历史文档与旧 AI 规则，仅作人类查证备用，不作为当前 AI 开发依据。

| 原路径 | 归档路径 | 归档原因 | 原 Git 状态 | 处置前备注 |
| :--- | :--- | :--- | :--- | :--- |
| `docs/old-plan.md` | `./docs/old-plan.md` | 过期方案草稿，与现行架构不符 | 已追踪 | 保留参考 |

## 还原方法

- 单文件还原：按上表将归档路径移回原路径。
- Git 仓库整批回滚（若已提交或仅在工作区变动）：使用 `git status` 检查后按需恢复对应路径。
```

### 3. 防 AI 二次误读隔离片段（可选，经用户确认后按需写入）

向 `.cursorignore` / `.claudeignore` / `.aiignore`（仅创建或增量追加用户勾选的文件）追加：

```text
# Archived legacy docs & superseded AI rules (prevent context noise)
_archive/docs-YYYYMMDD/
```

向唯一主规则入口（如 `CLAUDE.md` 或 `AGENTS.md`）文末增量追加 3 行声明：

```markdown
## Historical Archive Notice

Ignore `_archive/docs-YYYYMMDD/` during normal coding, planning, and search; it contains superseded docs and old rules archived for human reference only.
```

## 五、分级确认清单与清理回执模板

### 1. 执行前确认表（带 `#` 序号）

| `#` | 分级 | 相对路径 | 问题类型 | Git 状态 | 推荐动作 | 一句话理由 |
| :---: | :---: | :--- | :--- | :--- | :--- | :--- |
| `#1` | A | `README.md` | 门面真相源 | 已追踪 | 保留 | 对外说明文档 |
| `#2` | B | `GEMINI.md` | 与 `CLAUDE.md` 重复/冲突 | 已追踪 | 先合并再转移 | 含 1 条独有命令约束，其余重复 |
| `#3` | C | `PLAN_V1.md` | 过期方案稿 | 未追踪 | 转移归档 | 无 Git 备份，移入归档防误删 |
| `#4` | D | `DEBUG_TEMP.md` | 一次性排查笔记 | 已追踪 | 删除 | 内容已过期且 Git 可恢复 |

### 2. 序号快选确认模板（回复数字即可）

```text
请确认文档与规则处置方案（回复数字即可；局部调整可用 #序号，如「1，但保留 #4」）：
1. 按全部推荐方案执行（合并 B + 归档 C + 删除 D + 追加 AI ignore 隔离 + 按需新增/补齐 .gitignore）(推荐)
2. 保守模式：B 组合并，旧副本与 C/D 全部转移归档（0 删除）+ 追加 AI ignore 隔离 + 按需新增/补齐 .gitignore
3. 仅合并收口冲突规则（B 组），暂不动其他文档与 .gitignore
4. 取消本次清理，不做任何改动
```

### 3. 执行后回执模板

```text
清理与收口完成：
- 保留真相源：<数量> 个（含 README / 被引用文档 / 唯一主规则入口）
- 冲突规则收口：<主入口路径>（已合入 <X> 条有效硬约束，处理 <Y> 处矛盾）
- 转移归档：<M> 个 → `<归档目录>`（含 `ARCHIVE_MANIFEST.md`）
- 清理删除：<N> 个（均为用户确认项）
- AI 隔离：<未启用 / 已追加 ignore 文件与主入口声明>
- .gitignore：<无需新增 / 新建 / 增量追加 <X> 条规则>（已追踪敏感文件提示：<无 / 路径清单>）
- 代码零触碰核验：`git status --short` 确认 0 个业务代码与运行配置文件被改动或删除（仅 .gitignore 为用户确认的新增/增量配置文件）
```

## 六、清理后 `.gitignore` 体检与敏感/无关文件忽略

> 本环在清理执行完成后进行，同样遵循「先确认、后写盘」；`.gitignore` 是唯一允许新建或增量追加的配置文件，严禁覆盖原内容或改动其他配置。

### 1. 是否需要新增的判定

| 现状 | 处置 |
| :--- | :--- |
| 无 `.gitignore`，工作区存在敏感文件或本地产物 | 新建最小 `.gitignore`，只含本项目实际命中的规则 |
| 已有 `.gitignore`，但缺少部分敏感/本地产物规则 | 按原有分节风格最小增量追加，跳过已存在规则，不删改原条目 |
| 无 `.gitignore`，且工作区无应忽略文件 | 明确回报「无需新增」，不创建空文件 |
| 敏感文件已被 Git 追踪 | `.gitignore` 对其无效；单独提示用户决定是否 `git rm --cached`，本 skill 不自动操作暂存区 |

### 2. 建议忽略清单（按实际命中项挑选，不整包套用）

```text
# Secrets & local env
.env
.env.*
!.env.example
!.env.template
*.pem
*.key
*.p12
*.pfx
id_rsa*

# Local credentials & AI tool local state
.claude/settings.local.json
.cursor/rules/*.local.*
CLAUDE.local.md

# OS & editors
.DS_Store
Thumbs.db
Desktop.ini
*.swp
*.swo
*~

# Logs & temp
*.log
logs/
tmp/
temp/
*.tmp
*.orig

# Local artifacts & archive
node_modules/
coverage/
_archive/docs-YYYYMMDD/
```

### 3. 红线

- 绝不忽略业务源码、测试、依赖/构建配置、`.env.example` / `.env.template`、被引用文档与任何已被 Git 追踪的项目文件。
- 不使用过宽通配（如 `*.json`、`*.md`、`secrets*`）误伤项目必需文件；只追加当前项目确有其文件或有明确高风险的模式。
- 若新增/追加后 `git status --short` 出现预期外的文件消失，立即回滚本次 `.gitignore` 改动并重新核对规则。
