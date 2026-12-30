// Generated from landing.config.json — edit config and re-run init-landing.mjs.
export const SITE = {
  "name": "baili-skills",
  "slug": "bailicode/baili-skills",
  "tagline": "baili-skills · 让 AI 编程有章法，让全流程开发更简单",
  "description": "纯 Markdown、零运行依赖的 9 命令 AI 编程工作流套件与 2 个可选前端扩展技能，支持 23+ 主流 AI Coding Agent。",
  "repoUrl": "https://github.com/bailicode/baili-skills",
  "siteUrl": "https://bailicode.github.io/baili-skills/",
  "socials": {
    "github": "https://github.com/bailicode/baili-skills",
    "x": "https://x.com/bailicode"
  },
  "branch": "main",
  "outDir": "landing",
  "languages": [
    "zh-CN",
    "en",
    "ja"
  ],
  "defaultLanguage": "zh-CN",
  "theme": {
    "default": "light",
    "accent": ""
  },
  "features": {
    "nav": true,
    "progress": true,
    "backToTop": true,
    "themeToggle": true,
    "palette": true,
    "sectionRail": true,
    "langSwitch": true
  },
  "assets": {
    "logo": "",
    "hero": "./assets/hero-visual.webp",
    "favicon": "./favicon.svg"
  },
  "hero": {
    "promise": "把立项、开发、修 Bug 到验收串成一条有章法的路。纯 Markdown、零依赖，复制一句话发给 AI 就能开始。",
    "subtitle": "AI Development Workflows, Made Simple.",
    "lead": "百里专属开发技能套件 · 9 命令 AI 编程工作流（8 主流程 + 1 辅助）+ 2 个可选前端扩展技能",
    "highlights": [
      {
        "key": "9 命令",
        "label": "8 主流程 + 1 辅助"
      },
      {
        "key": "23+ Agent",
        "label": "主流 AI Coding Agent"
      },
      {
        "key": "纯 Markdown",
        "label": "零运行依赖 · MIT"
      }
    ],
    "primaryCta": "复制安装口令",
    "primaryCommand": "请安装这个仓库所有的 skill：https://github.com/bailicode/baili-skills",
    "secondaryCta": "两步上手 ↓",
    "secondaryHref": "#quickstart"
  },
  "sections": [
    {
      "id": "quickstart",
      "navLabel": "两步上手",
      "kind": "quickstart",
      "title": "两步开始，不用开终端",
      "lead": "把下面口令直接发给你的 AI 工具，或复制命令安装在本地。",
      "items": [
        {
          "label": "把口令交给 AI Agent",
          "note": "推荐 · 复制发到对话框",
          "command": "请安装这个仓库所有的 skill：https://github.com/bailicode/baili-skills"
        },
        {
          "label": "或用 npx 安装",
          "note": "覆盖 23+ 平台，Node.js 18+",
          "command": "npx -y skills add bailicode/baili-skills"
        },
        {
          "label": "忘了命令就敲 /baili",
          "note": "总控导航秒报进度并推荐下一步",
          "command": "/baili 帮我做个人网站"
        }
      ]
    },
    {
      "id": "commands",
      "navLabel": "全部命令",
      "kind": "cards",
      "title": "9 个命令覆盖全流程，2 个扩展按需选装",
      "lead": "零记忆口诀：新项目 init → do → done；老项目 scan → add → do → done；忘了命令敲 /baili。",
      "tabs": [
        "全部",
        "总控与立项",
        "执行与插单",
        "验收与维护",
        "可选扩展"
      ],
      "items": [
        {
          "id": "baili",
          "tab": "总控与立项",
          "badge": "总控",
          "title": "/baili",
          "summary": "自动看 .baili/ 与代码现状，秒报进度并推荐下一步。",
          "detail": "只读秒报 / 自然语言直达"
        },
        {
          "id": "baili-init",
          "tab": "总控与立项",
          "badge": "立项",
          "title": "/baili-init",
          "summary": "从 0 立项：不限题数逐题拷问聊透 → 方案与 TODO 拍板 → 建 .baili/ 档案。",
          "detail": "问完拍板后建档"
        },
        {
          "id": "baili-scan",
          "tab": "总控与立项",
          "badge": "摸底",
          "title": "/baili-scan",
          "summary": "二开摸底：只读扫老项目 → 输出人话结构地图、命令、雷区与术语。",
          "detail": "不改老代码，直接建档"
        },
        {
          "id": "baili-add",
          "tab": "执行与插单",
          "badge": "插单",
          "title": "/baili-add",
          "summary": "中途加需求：先评对在途任务与共享契约的影响 → 轻量澄清 → 安全插单。",
          "detail": "不打乱原有 TODO 编号"
        },
        {
          "id": "baili-do",
          "tab": "执行与插单",
          "badge": "执行",
          "title": "/baili-do",
          "summary": "单步执行：稳步推进 1 个端到端纵向切片，交付 30 秒主厨 Proof 简报。",
          "detail": "做完 1 项就等你确认"
        },
        {
          "id": "baili-dodo",
          "tab": "执行与插单",
          "badge": "过夜",
          "title": "/baili-dodo",
          "summary": "过夜模式：护栏体检 → DAG 连续推进自动切片 → 隔离 [!] → 交晨报。",
          "detail": "睡前无人值守连跑"
        },
        {
          "id": "baili-fix",
          "tab": "验收与维护",
          "badge": "修 Bug",
          "title": "/baili-fix",
          "summary": "修 Bug 固护栏：复现取证 → 根因与方案共识 → 最小修复 → 强制补永久防复发护栏。",
          "detail": "共识后修复、必留机械检查"
        },
        {
          "id": "baili-done",
          "tab": "验收与维护",
          "badge": "收尾",
          "title": "/baili-done",
          "summary": "阶段验收收尾：全量终验 → 同步档案 → 交接摘要 → 确认后再 Git 提交。",
          "detail": "绝不擅自 commit/push"
        },
        {
          "id": "baili-clean",
          "tab": "验收与维护",
          "badge": "辅助",
          "title": "/baili-clean",
          "summary": "文档规则去噪：盘点多人/多 Agent 遗留的杂乱文档与冲突 AI 规则 → 合并/归档/删除。",
          "detail": "不动代码，确认后执行"
        },
        {
          "id": "baili-ux",
          "tab": "可选扩展",
          "badge": "可选扩展",
          "title": "/baili-ux",
          "summary": "前端交互工程规范：框架无关的交互、响应、反馈与走查闭环。",
          "detail": "45° 斜扫、层级树收缩、时间分层与滑动过滤、中文 IME/键盘/触屏热区（≥44px）"
        },
        {
          "id": "baili-taste",
          "tab": "可选扩展",
          "badge": "可选扩展",
          "title": "/baili-taste",
          "summary": "前端视觉审美与去 AI 味规范：零记忆项目分析与材质令牌生成。",
          "detail": "8 套材质预设首推 1 套、OKLCH 色盘与 18 组 WCAG 校验、三视口溢出门禁"
        }
      ]
    },
    {
      "id": "scenarios",
      "navLabel": "场景卡",
      "kind": "steps",
      "title": "5 张复制即用场景卡",
      "lead": "挑一个场景，直接把命令发给 AI。",
      "items": [
        {
          "title": "从 0 启动一个新项目",
          "summary": "/baili-init 做一个极简本地记账工具 —— 逐题拷问聊透后拍板，再敲 /baili-do。"
        },
        {
          "title": "接手老项目做二次开发",
          "summary": "/baili-scan —— 拿到人话结构地图、运行命令和雷区清单，接着直接敲 /baili-add <你要加的功能>。"
        },
        {
          "title": "开发中途临时加需求",
          "summary": "/baili-add 增加按月份导出 CSV 功能 —— 自动检查是否撞车在途任务/共享契约，确认插单方式后安全写入 TODO.md。"
        },
        {
          "title": "睡前批量连跑（过夜模式）",
          "summary": "/baili-dodo 或 /baili-dodo T2-T6 —— 先确认护栏，遇非阻断细节记入 DECISIONS.md，遇卡点标 [!] 隔离，次日交晨报。"
        },
        {
          "title": "文档与 AI 规则杂乱降噪（辅助）",
          "summary": "/baili-clean —— 只读盘点与引用核查、输出 4 分级清单；绝不动代码，等你拍板后再合并或归档。"
        }
      ]
    },
    {
      "id": "archive",
      "navLabel": "本地档案",
      "kind": "cards",
      "title": "项目里只留 4 个本地 Markdown 文件",
      "lead": "不侵入既有规范：已有 CLAUDE.md 只更新 CLAUDE.md，已有 AGENTS.md 只更新 AGENTS.md，两者皆无才新建精简 AGENTS.md。",
      "tabs": [
        "全部",
        "定位与地图",
        "看板与决策"
      ],
      "items": [
        {
          "id": "project",
          "tab": "定位与地图",
          "badge": "PROJECT.md",
          "title": ".baili/PROJECT.md",
          "summary": "项目定位、核心闭环、明确不做（Out of Scope）、护栏档位、术语词典。",
          "detail": "纯本地 Markdown"
        },
        {
          "id": "map",
          "tab": "定位与地图",
          "badge": "MAP.md",
          "title": ".baili/MAP.md",
          "summary": "目录职责表、核心链路、用户视角验证路径（Feature Map）、启动/构建/检查命令、已知雷区。",
          "detail": "纯本地 Markdown"
        },
        {
          "id": "todo",
          "tab": "看板与决策",
          "badge": "TODO.md",
          "title": ".baili/TODO.md",
          "summary": "纵向切片任务看板：状态、类型、来源、依赖与 Proof 标准。",
          "detail": "纯本地 Markdown"
        },
        {
          "id": "decisions",
          "tab": "看板与决策",
          "badge": "DECISIONS.md",
          "title": ".baili/DECISIONS.md",
          "summary": "技术拍板、中途变更、过夜默认假设、修 Bug 沉淀的永久护栏。",
          "detail": "纯本地 Markdown"
        }
      ]
    },
    {
      "id": "guardrails",
      "navLabel": "护栏与验收",
      "kind": "cards",
      "title": "两档自适应护栏 + 30 秒主厨验收",
      "lead": "按项目体量自适应，交付真实运行 Proof，修 Bug 必留防复发永久检查。",
      "tabs": [
        "全部",
        "light",
        "strict",
        "30 秒验收"
      ],
      "items": [
        {
          "id": "light",
          "tab": "light",
          "badge": "light",
          "title": "light（轻量版）",
          "summary": "脚本 / 小工具 / 原型：不强迫搭测试框架，但必须真实运行或打开页面交可见 Proof。",
          "detail": "低门槛，仍要真实 Proof"
        },
        {
          "id": "strict",
          "tab": "strict",
          "badge": "strict",
          "title": "strict（完整护栏版）",
          "summary": "Web / 后端 / 多模块：首条 TODO 先建一键 scripts/check（类型 + Lint + 边界 + 核心测试）。",
          "detail": "0 error 0 warning + 实测 Proof"
        },
        {
          "id": "proof",
          "tab": "30 秒验收",
          "badge": "3 件事",
          "title": "30 秒主厨验收",
          "summary": "门禁/构建是不是全绿 → 有没有真实跑起来的 Proof → 修 Bug 有没有留下永久防复发护栏。",
          "detail": "过夜假设写入 .baili/DECISIONS.md"
        }
      ]
    },
    {
      "id": "install",
      "navLabel": "安装方式",
      "kind": "steps",
      "title": "三种安装方式，按需选",
      "lead": "核心 9 技能与 baili-ux 为纯 Markdown；自带 CLI 仅需 Node.js 18+，零第三方依赖。",
      "items": [
        {
          "title": "自然语言直接交给 AI Agent（推荐）",
          "summary": "把「请安装这个仓库所有的 skill：https://github.com/bailicode/baili-skills」发给 AI 即可。"
        },
        {
          "title": "通过 npx 安装",
          "summary": "npx -y skills add bailicode/baili-skills，或直接运行自带 CLI：npx -y github:bailicode/baili-skills add -a universal -g -f。"
        },
        {
          "title": "克隆仓库后使用自带 CLI",
          "summary": "git clone https://github.com/bailicode/baili-skills 后运行 node bin/baili-skills.mjs add -a universal -g -f；用 -s baili-ux 或 -s \"*\" 选装扩展。"
        }
      ]
    },
    {
      "id": "specs",
      "navLabel": "规格与致谢",
      "kind": "specs",
      "title": "v0.2.0 · MIT · 零第三方依赖",
      "lead": "设计借鉴 pstack/skills 与 mattpocock/skills，提炼收口为 9 个短命令与统一的 .baili/ 目录。",
      "items": [
        {
          "command": "npm run validate",
          "description": "校验 11 个技能 frontmatter、行数、链接与档案名"
        },
        {
          "command": "npm run evals:check",
          "description": "校验 6 个行为回归盲测剧本结构"
        },
        {
          "command": "npm test",
          "description": "运行零依赖 node:test 自动化测试"
        },
        {
          "command": "npm run skills:list",
          "description": "查看技能与本机 Agent 平台检测情况"
        }
      ]
    }
  ],
  "i18n": {
    "en": {
      "baili-skills · 让 AI 编程有章法，让全流程开发更简单": "baili-skills · AI Development Workflows, Made Simple",
      "纯 Markdown、零运行依赖的 9 命令 AI 编程工作流套件与 2 个可选前端扩展技能，支持 23+ 主流 AI Coding Agent。": "A 9-command AI coding workflow suite in pure Markdown with zero runtime dependencies, plus 2 optional frontend extension skills, supporting 23+ mainstream AI coding agents.",
      "把立项、开发、修 Bug 到验收串成一条有章法的路。纯 Markdown、零依赖，复制一句话发给 AI 就能开始。": "Turns ideation, development, bug fixing and sign-off into one structured path. Pure Markdown, zero dependencies — copy one sentence to AI and start.",
      "百里专属开发技能套件 · 9 命令 AI 编程工作流（8 主流程 + 1 辅助）+ 2 个可选前端扩展技能": "Baili's personal development skill suite · 9-command AI coding workflow (8 core + 1 helper) + 2 optional frontend extensions",
      "复制安装口令": "Copy install prompt",
      "两步上手 ↓": "Two-step quickstart ↓",
      "9 命令": "9 commands",
      "8 主流程 + 1 辅助": "8 core + 1 helper",
      "23+ Agent": "23+ agents",
      "主流 AI Coding Agent": "mainstream AI coding agents",
      "纯 Markdown": "Pure Markdown",
      "零运行依赖 · MIT": "zero runtime deps · MIT",
      "两步上手": "Quickstart",
      "两步开始，不用开终端": "Get started in two steps, no terminal needed",
      "把下面口令直接发给你的 AI 工具，或复制命令安装在本地。": "Send the prompt below straight to your AI tool, or copy a command to install locally.",
      "推荐 · 复制发到对话框": "Recommended · copy into your chat",
      "覆盖 23+ 平台，Node.js 18+": "23+ platforms, Node.js 18+",
      "总控导航秒报进度并推荐下一步": "Router reports progress and suggests the next step",
      "全部命令": "All commands",
      "9 个命令覆盖全流程，2 个扩展按需选装": "9 commands cover the full lifecycle, 2 extensions are opt-in",
      "零记忆口诀：新项目 init → do → done；老项目 scan → add → do → done；忘了命令敲 /baili。": "Zero-memory cheat sheet: new project init → do → done; existing project scan → add → do → done; forgot a command? Type /baili.",
      "全部": "All",
      "总控与立项": "Router & kickoff",
      "执行与插单": "Execution & changes",
      "验收与维护": "Sign-off & upkeep",
      "可选扩展": "Optional extension",
      "总控": "Router",
      "自动看 .baili/ 与代码现状，秒报进度并推荐下一步。": "Inspects .baili/ and the codebase, reports progress instantly and recommends the next step.",
      "只读秒报 / 自然语言直达": "Read-only instant status / natural-language routing",
      "立项": "Kickoff",
      "从 0 立项：不限题数逐题拷问聊透 → 方案与 TODO 拍板 → 建 .baili/ 档案。": "Start from scratch: relentless one-by-one clarification → confirm plan and TODOs → create .baili/ archive.",
      "问完拍板后建档": "Create files after approval",
      "摸底": "Scan",
      "二开摸底：只读扫老项目 → 输出人话结构地图、命令、雷区与术语。": "Read-only scan of an existing codebase → plain-language structure map, commands, pitfalls and glossary.",
      "不改老代码，直接建档": "No legacy code edits, direct archive",
      "插单": "Insert",
      "中途加需求：先评对在途任务与共享契约的影响 → 轻量澄清 → 安全插单。": "Add a requirement mid-project: assess impact on active tasks and shared contracts → brief clarification → safe insertion.",
      "不打乱原有 TODO 编号": "Keeps existing TODO numbering intact",
      "执行": "Execute",
      "单步执行：稳步推进 1 个端到端纵向切片，交付 30 秒主厨 Proof 简报。": "Single step: advance one end-to-end vertical slice and deliver a 30-second chef's Proof briefing.",
      "做完 1 项就等你确认": "One item at a time, waits for you",
      "过夜": "Overnight",
      "过夜模式：护栏体检 → DAG 连续推进自动切片 → 隔离 [!] → 交晨报。": "Overnight mode: guardrail check → continuous DAG execution of automatic slices → isolate [!] → morning brief.",
      "睡前无人值守连跑": "Unattended overnight run",
      "修 Bug": "Fix",
      "修 Bug 固护栏：复现取证 → 根因与方案共识 → 最小修复 → 强制补永久防复发护栏。": "Fix bugs and harden guardrails: reproduce → agree on root cause and plan → minimal fix → mandatory permanent regression guardrail.",
      "共识后修复、必留机械检查": "Fix after consensus, always leave a mechanical check",
      "收尾": "Close out",
      "阶段验收收尾：全量终验 → 同步档案 → 交接摘要 → 确认后再 Git 提交。": "Milestone closure: full final verification → sync archive → handoff summary → commit only after confirmation.",
      "绝不擅自 commit/push": "Never commit/push without confirmation",
      "辅助": "Helper",
      "文档规则去噪：盘点多人/多 Agent 遗留的杂乱文档与冲突 AI 规则 → 合并/归档/删除。": "Declutter docs and rules: inventory messy docs and conflicting AI rules left by multiple people/agents → merge, archive or delete.",
      "不动代码，确认后执行": "No code edits, executes after confirmation",
      "前端交互工程规范：框架无关的交互、响应、反馈与走查闭环。": "Framework-agnostic frontend interaction spec: motion, responsiveness, feedback and audit loop.",
      "45° 斜扫、层级树收缩、时间分层与滑动过滤、中文 IME/键盘/触屏热区（≥44px）": "45° diagonal wipe, collapsible hierarchy trees, age-tiered & sliding filters, CJK IME/keyboard/touch targets (≥44px)",
      "前端视觉审美与去 AI 味规范：零记忆项目分析与材质令牌生成。": "Frontend visual taste & anti-AI-look spec: zero-memory project analysis and material token generation.",
      "8 套材质预设首推 1 套、OKLCH 色盘与 18 组 WCAG 校验、三视口溢出门禁": "Top pick from 8 material presets, OKLCH palette with 18 WCAG checks, 3-viewport overflow gate",
      "场景卡": "Scenarios",
      "5 张复制即用场景卡": "5 copy-and-run scenario cards",
      "挑一个场景，直接把命令发给 AI。": "Pick a scenario and send the command straight to your AI.",
      "从 0 启动一个新项目": "Start a new project from scratch",
      "接手老项目做二次开发": "Take over an existing project",
      "开发中途临时加需求": "Add a requirement mid-development",
      "睡前批量连跑（过夜模式）": "Overnight autonomous batch run",
      "文档与 AI 规则杂乱降噪（辅助）": "Declutter docs and AI rules (helper)",
      "本地档案": "Local archive",
      "项目里只留 4 个本地 Markdown 文件": "Just 4 local Markdown files in your project",
      "不侵入既有规范：已有 CLAUDE.md 只更新 CLAUDE.md，已有 AGENTS.md 只更新 AGENTS.md，两者皆无才新建精简 AGENTS.md。": "Non-intrusive onboarding: update existing CLAUDE.md or AGENTS.md in place; create a minimal AGENTS.md only if neither exists.",
      "定位与地图": "Vision & map",
      "看板与决策": "Board & decisions",
      "项目定位、核心闭环、明确不做（Out of Scope）、护栏档位、术语词典。": "Project vision, core loop, explicit out-of-scope items, guardrail tier and glossary.",
      "纯本地 Markdown": "Local Markdown only",
      "目录职责表、核心链路、用户视角验证路径（Feature Map）、启动/构建/检查命令、已知雷区。": "Directory responsibilities, core flows, user-facing verification paths, run/build/check commands and known pitfalls.",
      "纵向切片任务看板：状态、类型、来源、依赖与 Proof 标准。": "Vertical-slice task board: status, type, source, dependencies and Proof criteria.",
      "技术拍板、中途变更、过夜默认假设、修 Bug 沉淀的永久护栏。": "Technical decisions, mid-project changes, overnight assumptions and permanent bug-fix guardrails.",
      "护栏与验收": "Guardrails & proof",
      "两档自适应护栏 + 30 秒主厨验收": "2 adaptive guardrail tiers + 30-second chef's check",
      "按项目体量自适应，交付真实运行 Proof，修 Bug 必留防复发永久检查。": "Adapts to project size, requires real runtime Proof, and every bug fix leaves a permanent regression check.",
      "30 秒验收": "30s check",
      "light（轻量版）": "light (lightweight)",
      "脚本 / 小工具 / 原型：不强迫搭测试框架，但必须真实运行或打开页面交可见 Proof。": "Scripts / small tools / prototypes: no test framework required, but real execution or a visible page Proof is mandatory.",
      "低门槛，仍要真实 Proof": "Low overhead, real Proof still required",
      "strict（完整护栏版）": "strict (full guardrails)",
      "Web / 后端 / 多模块：首条 TODO 先建一键 scripts/check（类型 + Lint + 边界 + 核心测试）。": "Web / backend / multi-module: first TODO sets up a one-command scripts/check (types + lint + boundaries + core tests).",
      "0 error 0 warning + 实测 Proof": "0 errors, 0 warnings + live Proof",
      "3 件事": "3 checks",
      "30 秒主厨验收": "30-second chef's check",
      "门禁/构建是不是全绿 → 有没有真实跑起来的 Proof → 修 Bug 有没有留下永久防复发护栏。": "Are gates/build all green → is there real runtime Proof → did the bug fix leave a permanent regression guardrail?",
      "过夜假设写入 .baili/DECISIONS.md": "Record overnight assumptions in .baili/DECISIONS.md",
      "安装方式": "Install",
      "三种安装方式，按需选": "Three ways to install, pick one",
      "核心 9 技能与 baili-ux 为纯 Markdown；自带 CLI 仅需 Node.js 18+，零第三方依赖。": "The core 9 skills and baili-ux are pure Markdown; the bundled CLI needs only Node.js 18+ with zero third-party dependencies.",
      "自然语言直接交给 AI Agent（推荐）": "Hand the natural-language prompt to your AI agent (recommended)",
      "把「请安装这个仓库所有的 skill：https://github.com/bailicode/baili-skills」发给 AI 即可。": "Just send \"请安装这个仓库所有的 skill：https://github.com/bailicode/baili-skills\" to your AI.",
      "通过 npx 安装": "Install via npx",
      "克隆仓库后使用自带 CLI": "Clone the repo and use the bundled CLI",
      "规格与致谢": "Specs & credits",
      "v0.2.0 · MIT · 零第三方依赖": "v0.2.0 · MIT · zero third-party dependencies",
      "设计借鉴 pstack/skills 与 mattpocock/skills，提炼收口为 9 个短命令与统一的 .baili/ 目录。": "Inspired by pstack/skills and mattpocock/skills, distilled into 9 short commands and one unified .baili/ directory.",
      "校验 11 个技能 frontmatter、行数、链接与档案名": "Validate frontmatter, line limits, links and archive names for all 11 skills",
      "校验 6 个行为回归盲测剧本结构": "Validate the schema of 6 blind behavioral regression scenarios",
      "运行零依赖 node:test 自动化测试": "Run zero-dependency node:test automated tests",
      "查看技能与本机 Agent 平台检测情况": "List skills and detected local agent platforms"
    },
    "ja": {
      "baili-skills · 让 AI 编程有章法，让全流程开发更简单": "baili-skills · AI 開発に秩序を、全流程をシンプルに",
      "纯 Markdown、零运行依赖的 9 命令 AI 编程工作流套件与 2 个可选前端扩展技能，支持 23+ 主流 AI Coding Agent。": "純 Markdown・実行時依存ゼロの 9 コマンド AI コーディングワークフロー套件と 2 つの任意フロントエンド拡張スキル。23 以上の主要 AI コーディングエージェントに対応。",
      "把立项、开发、修 Bug 到验收串成一条有章法的路。纯 Markdown、零依赖，复制一句话发给 AI 就能开始。": "企画・開発・バグ修正・検証を秩序ある一本の道に。純 Markdown・依存ゼロ、一言を AI に送るだけで始められます。",
      "百里专属开发技能套件 · 9 命令 AI 编程工作流（8 主流程 + 1 辅助）+ 2 个可选前端扩展技能": "百里専用の開発スキル套件 · 9 コマンド AI コーディングワークフロー（8 本流 + 1 補助）+ 2 つの任意フロントエンド拡張",
      "复制安装口令": "インストール用プロンプトをコピー",
      "两步上手 ↓": "2 ステップで始める ↓",
      "9 命令": "9 コマンド",
      "8 主流程 + 1 辅助": "8 本流 + 1 補助",
      "23+ Agent": "23+ Agent",
      "主流 AI Coding Agent": "主要 AI コーディングエージェント",
      "纯 Markdown": "純 Markdown",
      "零运行依赖 · MIT": "実行時依存ゼロ · MIT",
      "两步上手": "クイックスタート",
      "两步开始，不用开终端": "2 ステップで開始、ターミナル不要",
      "把下面口令直接发给你的 AI 工具，或复制命令安装在本地。": "下のプロンプトをそのまま AI ツールへ送るか、コマンドをコピーしてローカルにインストールします。",
      "推荐 · 复制发到对话框": "推奨 · チャットへ貼り付け",
      "覆盖 23+ 平台，Node.js 18+": "23 以上のプラットフォーム、Node.js 18+",
      "总控导航秒报进度并推荐下一步": "ルーターが進捗を即座に報告し、次の一手を提案",
      "全部命令": "全コマンド",
      "9 个命令覆盖全流程，2 个扩展按需选装": "9 コマンドで全工程をカバー、2 つの拡張は必要に応じて選択",
      "零记忆口诀：新项目 init → do → done；老项目 scan → add → do → done；忘了命令敲 /baili。": "覚えやすい合言葉：新規は init → do → done、既存は scan → add → do → done、コマンドを忘れたら /baili。",
      "全部": "すべて",
      "总控与立项": "ルーターと企画",
      "执行与插单": "実行と差し込み",
      "验收与维护": "検証と保守",
      "可选扩展": "任意拡張",
      "总控": "ルーター",
      "自动看 .baili/ 与代码现状，秒报进度并推荐下一步。": ".baili/ とコードの現状を確認し、進捗を即座に報告して次の一手を提案します。",
      "只读秒报 / 自然语言直达": "読み取り専用・即時報告 / 自然言語で直接実行",
      "立项": "企画",
      "从 0 立项：不限题数逐题拷问聊透 → 方案与 TODO 拍板 → 建 .baili/ 档案。": "ゼロから企画：回数無制限の 1 問ずつ確認 → 方針と TODO を確定 → .baili/ アーカイブを作成。",
      "问完拍板后建档": "確認・承認後に記録を作成",
      "摸底": "調査",
      "二开摸底：只读扫老项目 → 输出人话结构地图、命令、雷区与术语。": "既存プロジェクトを読み取り専用で走査 → 平易な構造マップ、コマンド、落とし穴、用語集を出力。",
      "不改老代码，直接建档": "既存コードを変更せず記録を作成",
      "插单": "差し込み",
      "中途加需求：先评对在途任务与共享契约的影响 → 轻量澄清 → 安全插单。": "途中で要件追加：進行中タスクと共通契約への影響を評価 → 最小限の確認 → 安全に差し込み。",
      "不打乱原有 TODO 编号": "既存 TODO 番号を維持",
      "执行": "実行",
      "单步执行：稳步推进 1 个端到端纵向切片，交付 30 秒主厨 Proof 简报。": "1 ステップ実行：端到端の縦切りスライスを 1 つ着実に進め、30 秒の Proof 簡報を提出。",
      "做完 1 项就等你确认": "1 件ごとに確認を待つ",
      "过夜": "夜間",
      "过夜模式：护栏体检 → DAG 连续推进自动切片 → 隔离 [!] → 交晨报。": "夜間モード：ガードレール点検 → DAG で自動スライスを連続実行 → [!] を隔離 → 朝レポートを提出。",
      "睡前无人值守连跑": "就寝中の無人連続実行",
      "修 Bug": "修正",
      "修 Bug 固护栏：复现取证 → 根因与方案共识 → 最小修复 → 强制补永久防复发护栏。": "バグ修正とガードレール強化：再現と証拠収集 → 根本原因と方針の合意 → 最小修正 → 再発防止の恒久ガードレールを必須追加。",
      "共识后修复、必留机械检查": "合意後に修正、機械的チェック必須",
      "收尾": "締めくくり",
      "阶段验收收尾：全量终验 → 同步档案 → 交接摘要 → 确认后再 Git 提交。": "マイルストーン収尾：最終検証 → アーカイブ同期 → 引継ぎ要約 → 確認後のみ Git コミット。",
      "绝不擅自 commit/push": "確認なしに commit/push しない",
      "辅助": "補助",
      "文档规则去噪：盘点多人/多 Agent 遗留的杂乱文档与冲突 AI 规则 → 合并/归档/删除。": "ドキュメントとルールの整理：複数人・複数エージェントが残した散乱文書と矛盾ルールを棚卸し → 統合・アーカイブ・削除。",
      "不动代码，确认后执行": "コードは触らず、確認後に実行",
      "前端交互工程规范：框架无关的交互、响应、反馈与走查闭环。": "フレームワーク非依存のフロントエンド相互作用規範：モーション、応答、フィードバック、走査の循環。",
      "45° 斜扫、层级树收缩、时间分层与滑动过滤、中文 IME/键盘/触屏热区（≥44px）": "45° 斜めワイプ、階層ツリーの折りたたみ、時間層別・スライド絞り込み、日本語 IME/キーボード/タッチ領域（≥44px）",
      "前端视觉审美与去 AI 味规范：零记忆项目分析与材质令牌生成。": "フロントエンドの視覚センスと AI 臭さ除去規範：ゼロメモリのプロジェクト分析とマテリアルトークン生成。",
      "8 套材质预设首推 1 套、OKLCH 色盘与 18 组 WCAG 校验、三视口溢出门禁": "8 種のマテリアルプリセットから最適 1 種を提案、OKLCH パレットと 18 組の WCAG 検証、3 ビューポート溢れゲート",
      "场景卡": "シナリオ",
      "5 张复制即用场景卡": "コピーして使える 5 つのシナリオカード",
      "挑一个场景，直接把命令发给 AI。": "シナリオを選び、コマンドをそのまま AI へ送ります。",
      "从 0 启动一个新项目": "新規プロジェクトをゼロから始める",
      "接手老项目做二次开发": "既存プロジェクトの二次開発を引き継ぐ",
      "开发中途临时加需求": "開発途中に要件を追加する",
      "睡前批量连跑（过夜模式）": "就寝前の一括連続実行（夜間モード）",
      "文档与 AI 规则杂乱降噪（辅助）": "ドキュメントと AI ルールの整理（補助）",
      "本地档案": "ローカル記録",
      "项目里只留 4 个本地 Markdown 文件": "プロジェクトに残るのは 4 つのローカル Markdown ファイルのみ",
      "不侵入既有规范：已有 CLAUDE.md 只更新 CLAUDE.md，已有 AGENTS.md 只更新 AGENTS.md，两者皆无才新建精简 AGENTS.md。": "既存規範に非侵襲：CLAUDE.md があればそれだけ、AGENTS.md があればそれだけを更新し、両方なければ最小の AGENTS.md を新規作成。",
      "定位与地图": "方針と地図",
      "看板与决策": "看板と意思決定",
      "项目定位、核心闭环、明确不做（Out of Scope）、护栏档位、术语词典。": "プロジェクトの位置づけ、中核ループ、対象外、ガードレール段階、用語集。",
      "纯本地 Markdown": "ローカル Markdown のみ",
      "目录职责表、核心链路、用户视角验证路径（Feature Map）、启动/构建/检查命令、已知雷区。": "ディレクトリ責務表、中核フロー、ユーザー視点の検証経路、起動/ビルド/検査コマンド、既知の落とし穴。",
      "纵向切片任务看板：状态、类型、来源、依赖与 Proof 标准。": "縦切りタスク看板：状態、種別、出典、依存関係、Proof 基準。",
      "技术拍板、中途变更、过夜默认假设、修 Bug 沉淀的永久护栏。": "技術決定、途中変更、夜間実行の既定仮定、バグ修正で蓄積した恒久ガードレール。",
      "护栏与验收": "ガードレールと検証",
      "两档自适应护栏 + 30 秒主厨验收": "2 段階の適応ガードレール + 30 秒の最終検証",
      "按项目体量自适应，交付真实运行 Proof，修 Bug 必留防复发永久检查。": "プロジェクト規模に応じて適応し、実実行の Proof を必須とし、バグ修正には恒久的な再発防止検査を残します。",
      "30 秒验收": "30 秒検証",
      "light（轻量版）": "light（軽量版）",
      "脚本 / 小工具 / 原型：不强迫搭测试框架，但必须真实运行或打开页面交可见 Proof。": "スクリプト／小規模ツール／試作：テストフレームワークは強制しませんが、実実行または画面表示の Proof は必須です。",
      "低门槛，仍要真实 Proof": "導入は軽く、実 Proof は必須",
      "strict（完整护栏版）": "strict（完全ガードレール版）",
      "Web / 后端 / 多模块：首条 TODO 先建一键 scripts/check（类型 + Lint + 边界 + 核心测试）。": "Web／バックエンド／複数モジュール：最初の TODO でワンコマンドの scripts/check（型 + Lint + 境界 + コアテスト）を整備。",
      "0 error 0 warning + 实测 Proof": "error 0・warning 0 + 実測 Proof",
      "3 件事": "3 点",
      "30 秒主厨验收": "30 秒の最終検証",
      "门禁/构建是不是全绿 → 有没有真实跑起来的 Proof → 修 Bug 有没有留下永久防复发护栏。": "ゲート／ビルドは全部緑か → 実実行の Proof があるか → 修正に再発防止の恒久ガードレールが残ったか？",
      "过夜假设写入 .baili/DECISIONS.md": "夜間実行の仮定は .baili/DECISIONS.md に記録",
      "安装方式": "インストール",
      "三种安装方式，按需选": "3 つの導入方法から選べます",
      "核心 9 技能与 baili-ux 为纯 Markdown；自带 CLI 仅需 Node.js 18+，零第三方依赖。": "コア 9 スキルと baili-ux は純 Markdown。同梱 CLI は Node.js 18+ のみで、サードパーティ依存はゼロです。",
      "自然语言直接交给 AI Agent（推荐）": "自然文のプロンプトを AI エージェントへ渡す（推奨）",
      "把「请安装这个仓库所有的 skill：https://github.com/bailicode/baili-skills」发给 AI 即可。": "「请安装这个仓库所有的 skill：https://github.com/bailicode/baili-skills」を AI に送るだけで完了します。",
      "通过 npx 安装": "npx でインストール",
      "克隆仓库后使用自带 CLI": "リポジトリをクローンして同梱 CLI を使う",
      "规格与致谢": "仕様と謝辞",
      "v0.2.0 · MIT · 零第三方依赖": "v0.2.0 · MIT · サードパーティ依存ゼロ",
      "设计借鉴 pstack/skills 与 mattpocock/skills，提炼收口为 9 个短命令与统一的 .baili/ 目录。": "pstack/skills と mattpocock/skills から着想を得て、9 つの短いコマンドと統一された .baili/ ディレクトリに集約しました。",
      "校验 11 个技能 frontmatter、行数、链接与档案名": "11 スキルの frontmatter・行数・リンク・アーカイブ名を検証",
      "校验 6 个行为回归盲测剧本结构": "6 つのブラインド行動回帰シナリオの構造を検証",
      "运行零依赖 node:test 自动化测试": "依存ゼロの node:test 自動テストを実行",
      "查看技能与本机 Agent 平台检测情况": "スキル一覧と検出されたローカル Agent プラットフォームを表示"
    }
  },
  "deploy": {
    "enablePages": true,
    "enablement": true,
    "customDomain": "",
    "workflowName": "pages.yml",
    "buildCommand": ""
  }
};
