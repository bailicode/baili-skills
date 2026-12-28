<div align="center">

<h1>baili-skills</h1>

<p><strong>AI Development Workflows, Made Simple.</strong></p>

<p>A beginner-friendly, full-lifecycle 9-command AI coding skill suite (<code>baili-*</code>: 8 core + 1 helper) + 2 optional frontend extension skills</p>

<p>
  <a href="./README.md">中文</a> · <strong>English</strong> · <a href="./README.ja.md">日本語</a>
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
  <img src="./assets/workflow-en.jpg" alt="baili-skills AI Coding Commands Guide" width="960" />
</p>

</div>

---

## Why baili-skills?

- **Simple & memorable**: 9 short commands (8 core + 1 helper) cover new projects, legacy onboarding, doc decluttering, mid-stream additions, bug fixes, and overnight runs — just type `/baili` whenever you forget.
- **Local & non-invasive**: keeps just 4 plain Markdown files in `.baili/` and hooks cleanly into your existing `CLAUDE.md` or `AGENTS.md`.
- **Adaptive guardrails & Proof-first reviews**: scales between `light` and `strict` guardrails, demands real runtime Proof (when a task or bug fix affects UI/visual output and screenshots are available, attaches a final-state screenshot proving it works or is fixed), and turns every bug fix into a permanent check.
- **Consensus before code**: whenever the user raises a follow-up question, evaluation request, or concern, answers it first and waits for full alignment before editing code; all confirmations, choices, and next steps are numbered so you only need to reply with a digit (no copying prompts or typing commands).
- **Pure Markdown, zero third-party deps**: the 9 core skills and `baili-ux` are 100% pure Markdown with zero runtime dependencies (the installer CLI and `baili-taste` scripts use zero-dep Node.js 18+); language-agnostic and works across 23+ AI coding agents out of the box.

---

## The 9-Command Suite at a Glance (8 Core + 1 Helper)

**Zero-memory route**: New project `init → do → done`, legacy codebase `scan → add → do → done` (run `clean` first if docs/rules are messy), mid-stream addition `add`, bug fix `fix`, overnight batch `dodo`, **or just type `/baili` whenever you forget**.

| Command | Purpose | Execution Rhythm |
| :--- | :--- | :--- |
| `/baili` | **Router & Status**: inspects `.baili/` and repo state, reports progress, routes natural-language intent | Read-only instant status |
| `/baili-init` | **New Project Kickoff**: relentless 1-by-1 grilling until aligned (no question cap) → plan confirmation → create `.baili/` & TODOs | Clarify & confirm first |
| `/baili-scan` | **Legacy Codebase Scan**: read-only map of structure, main flows, commands, pitfalls & glossary | Never edits legacy code |
| `/baili-clean` | **Doc & Rule Declutter (Helper)**: audits messy docs & conflicting AI rules from multiple humans/agents → consolidate, archive, or delete | **Never touches code; confirm first** |
| `/baili-add` | **Mid-Stream Addition**: impact check on active TODOs & shared contracts → brief clarify → safe insert | Preserves existing IDs |
| `/baili-do` | **Step-by-Step Execution**: implements 1 vertical slice, verifies Proof, delivers 30s Head-Chef brief | **Pauses after 1 slice** |
| `/baili-dodo` | **Overnight Mode**: guardrail check → Stage 0 & DAG autonomous loop → isolates `[!]` → Morning Brief | **Unattended batch run** |
| `/baili-fix` | **Bug Fix + Guardrail**: reproduce → root-cause & consensus → minimal fix → **mandatory permanent guardrail** | Align first, never prose-only |
| `/baili-done` | **Milestone Closure**: Final Proof → sync `.baili/` docs → 1-page handoff → **ask before Git commit/push** | Never auto-commits/pushes |

> **`/baili-do` vs `/baili-dodo`**: Use `/baili-do` when you want to steer step by step during the day; use `/baili-dodo` when TODOs are approved, guardrails are in place, and you want the agent to run autonomously until morning.

### Optional Extension Skills (On-Demand, Standalone from `.baili/`)

| Command | Purpose | Highlights |
| :--- | :--- | :--- |
| `/baili-ux` | **Frontend Interaction Skill**: framework-agnostic interaction, feedback & audit loop | 45° diagonal theme wipe, collapsible parent-child trees, age-tiered long lists with sliding filters & tags, card/row hover rails & inline micro-feedback, IME-safe keyboard/touch (≥44px) a11y & 7 UX principles |
| `/baili-taste` | **Frontend Visual Taste & Anti-Slop Skill**: zero-memory project analysis, material tokens & visual audit gate | Read-only project analyzer recommending 1 of 8 non-AI-blue material presets, OKLCH custom palette & 18-pair WCAG generator, dark-mode obsidian scrim safety, static + headless browser 1440/390/320 overflow & screenshot audit |

---

## Installation

### Option 1: Recommended (Ask Your AI Agent Directly)

```text
Please install all skills from this repository: https://github.com/bailicode/baili-skills
```

### Option 2: via npx

```bash
npx -y skills add bailicode/baili-skills
# or run the built-in CLI directly from GitHub (23+ platforms including dsh & workbuddy)
npx -y github:bailicode/baili-skills add -a universal -g -f
```

### Option 3: Clone & Use the Built-in Zero-Dependency CLI (23+ platforms including `dsh` & `workbuddy`)

```bash
git clone https://github.com/bailicode/baili-skills
cd baili-skills

# List core & optional skills and detected local agent platforms
node bin/baili-skills.mjs list

# Install the 9 core skills globally into ~/.agents/skills/
node bin/baili-skills.mjs add -a universal -g -f

# Install optional extensions baili-ux / baili-taste (or use -s "*" for core + optional)
node bin/baili-skills.mjs add -a universal -g -f -s baili-ux
node bin/baili-skills.mjs add -a universal -g -f -s baili-taste
node bin/baili-skills.mjs add -a universal -g -f -s "*"

# Install to all detected platforms on this machine
node bin/baili-skills.mjs add --all -g -f

# Install a subset into a specific project
node bin/baili-skills.mjs add -a universal -p ./my-project -s baili,baili-init,baili-dodo

# Safely uninstall only baili-skills entries (leaves unrelated skills intact)
node bin/baili-skills.mjs remove -a universal -p ./my-project
```

> CLI requirement: Node.js 18+ (zero third-party dependencies). Core 9 skills and `baili-ux` are pure Markdown with zero runtime deps; `baili-taste` includes zero-dependency Node.js 18+ token/audit scripts (optional Playwright for headless viewport screenshot audits).

---

## 5 Quick-Start Scenario Cards

### Scenario 1: Start a new project from zero
```text
/baili-init Build a minimal local expense tracker
```
Walk down each branch of the design tree one question at a time until aligned (no question cap, each with a recommended answer; say "use best defaults for the rest" anytime), approve the plan, then run `/baili-do` (or `/baili-dodo` overnight).

### Scenario 2: Take over an existing repository
```text
/baili-scan
```
Get a plain-language architecture map, run commands, and pitfalls list, then run `/baili-add <your feature>`.

### Scenario 3: Add a requirement mid-project
```text
/baili-add Add monthly CSV export
```
Checks impact against active tasks and shared contracts, confirms insertion strategy (append / urgent front-of-queue / Stage 0 contract), and updates `TODO.md` safely.

### Scenario 4: Run autonomously overnight
```text
/baili-dodo
# Or target a specific range:
/baili-dodo T2-T6
```
Verifies guardrails first, logs non-blocking assumptions in `.baili/DECISIONS.md`, isolates `需确认`/high-risk blockers as `[!]` while skipping downstream dependents, and delivers a 1-page Morning Report.

### Scenario 5: Declutter messy docs & conflicting AI rules (Helper)
```text
/baili-clean
```
Performs a read-only audit and reference check across docs and multi-agent rule files, proposes a 4-tier plan without touching any code, and only consolidates, archives (with optional AI-ignore isolation), or deletes items after your explicit confirmation.

---

## Unified Workspace Archive: `.baili/`

Every project using this suite keeps 4 plain local Markdown files in `.baili/`:

| File | What it stores |
| :--- | :--- |
| `.baili/PROJECT.md` | Vision, core v1 loop, Out of Scope, guardrail tier (`light` / `strict`), glossary |
| `.baili/MAP.md` | Directory responsibilities, core flows, user-facing verification paths (Feature Map), run/build/check commands, known pitfalls |
| `.baili/TODO.md` | Vertical-slice task board (`[ ]`/`[~]`/`[x]`/`[!]`, `自动`/`需确认`, source, deps, Proof criteria) |
| `.baili/DECISIONS.md` | Technical decisions, mid-stream changes, overnight default assumptions, permanent guardrails |

Entry-doc hook is non-invasive: updates existing `CLAUDE.md` in-place, else existing `AGENTS.md`, else creates a slim `AGENTS.md`.

---

## Adaptive Guardrails & 30-Second Acceptance

- **`light`**: Scripts, small tools, prototypes. No forced heavy test framework, but real execution Proof is required.
- **`strict`**: Web, backend, multi-module repos. T1 builds a single-command `scripts/check` gate (types + lint + boundary + core tests), requiring 0 errors, 0 warnings, and live runtime Proof.

Review outcomes without reading every line of code — check 3 things:
1. Are the gate/build checks green?
2. Is there concrete runtime Proof (after completing a task or fix, a final-state screenshot is preferred whenever UI/visual output is verifiable and screenshots are available; otherwise real outputs/assertions with the reason noted)?
3. Did bug fixes leave a permanent guardrail, and are overnight assumptions recorded in `.baili/DECISIONS.md`?

---

## Validation & Tests

```bash
npm run validate    # Check all 11 skills (9 core + 2 optional): frontmatter, <=100 lines, local links, .baili/ names
npm run evals:check # Validate the 6 blind behavioral eval scenarios and neutral dir naming
npm test            # Run zero-dependency node:test suite
npm run skills:list # Inspect skills and detected agents
```

## Inspirations & Acknowledgements

This suite draws heavily from two outstanding open-source skill collections — sincere thanks to their authors:

- **[`cursor/plugins` — `pstack/skills`](https://github.com/cursor/plugins/tree/main/pstack/skills)** (Lauren Tan / `@poteto`): inspired the "go deep first" guardrail philosophy, verification-first reviews (*Review Proof, Not Code*), turning recurring mistakes into structural checks via types/lint/tests (such as `/correct`), architecture-first tracing (`/architect`, `/how`), and the Overnight Contract workflow.
- **[`mattpocock/skills`](https://github.com/mattpocock/skills)** (Matt Pocock): inspired one-by-one requirement grilling (`grill-me` / `grill-with-docs`), non-invasive `CLAUDE.md` / `AGENTS.md` setup (`setup-matt-pocock-skills`), domain glossaries & lightweight ADRs, thin vertical-slice task breakdown (`to-issues`), and `zoom-out` codebase maps.

`baili-skills` distills these ideas into 9 easy-to-remember commands (8 core + 1 helper) and a single local `.baili/` directory so beginners and everyday developers can adopt them with zero friction.

## License

MIT © 2026 百里 (bailicode). See [LICENSE](./LICENSE).
