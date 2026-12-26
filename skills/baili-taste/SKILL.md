---
name: baili-taste
description: >-
  Distills material-first frontend visual taste, zero-memory project theme
  recommendation, OKLCH token generation, editorial typography, polarity-shift
  layout rhythm, and automated anti-AI-slop visual auditing (zero generic AI
  blue/purple gradients, pure B/W, or cookie-cutter card trios). Use when
  analyzing a project's visual style, picking or recommending a preset theme,
  designing, restyling, or auditing web interfaces, generating custom
  color/type token systems, or when the user invokes /baili-taste ("前端审美",
  "去AI味", "避开AI蓝", "推荐主题", "选配色", "设计令牌", "页面风格", "质感配色").
---

# `/baili-taste` — 材质驱动的前端审美与去 AI 味规范

与 `/baili-ux` 互补的姊妹技能：`/baili-taste` 负责**皮相与气质**（物理材质色盘、字体反差、版式节奏、极性翻转、去 AI 蓝与自动化审美门禁）；`/baili-ux` 负责**筋骨与手感**（交互反馈、动效曲线、中文 IME、触屏热区）。

## 零记忆开场引导（默认入口）

用户无需记住任何预设名、色号或命令参数。未指定完整方案时，一律先走下面 3 步（严禁提前改代码）：

1. **只读分析项目**：运行 `node scripts/analyze-project.mjs .` 自动识别项目定位、技术栈、现有 HTML/CSS 与 AI 蓝硬编码情况。
2. **编号列出全部预设 + 首推 1 项**：一屏展示 `1.`–`8.` 全部预设主题（含明暗、主色、画面感与适用场景）+ `9. 自定义风格`，标出 1 个 **`(推荐)`** 组合（材质 + 字体 + 密度 + 页面母版）与项目理由。
3. **回复数字即执行**：用户回 `1`–`8` 进入生成/改造与验收，回 `9` 进入单轮轻量自定义（详见 [references/guided-flow.md](./references/guided-flow.md)）。

## 7 条底层审美铁律

1. **色彩从材质取色**：弃用 `#000`/`#fff` 与 `#2563eb`/`#6366f1` AI 蓝；浅色边线与阴影用 `color-mix(in srgb, var(--ink) ...)` 派生，深色阴影与 `--backdrop` 锚定深黑底色（`rgba(4,2,8,0.62)`）防发白发光。
2. **字体反差与中英双轨**：高反差衬线做标题、克制无衬线做 UI、`lining-nums tabular-nums` 管数字；中文必配 `Songti SC`/`PingFang SC` 与 `1.7–1.8` 行高。
3. **首屏 3 秒即真舞台**：把可交互画布、实景样本或核心工具搬到首屏，控制项紧贴结果，砍掉空话口号。
4. **极性翻转与尺度变化**：长页中段安排一次深浅翻转幕布（如白纸→深梅柜、暗房→暖白印样），交替拱门、满出血与紧凑台账。
5. **真实图像与物理微质感**：用光影一致的实拍静物和实体隐喻（对比拉帘、纸胶带样片、刻度）取代假发光、Emoji 图标与左彩条三联卡。
6. **直白文案与可验证分母**：按钮写清「动作 + 对象」，统计带分母/来源（如 `5 / 8 已通过`），拒绝空泛赋能口号。
7. **双轴解耦 + 实机门禁**：结构/对比度/无障碍骨架固定，材质世界/字体性格/空间密度收束到 CSS 属性切换；交付前必跑 `audit-taste.mjs`。

## 双模式工作流

### 模式 A：新建 / 改版前端页面（Design & Build）

1. **引导定调**：按「零记忆开场引导」确认材质世界、字体性格、密度与母版（自定义支持：一句话材质感 / 参考站 URL / 实物截图 / 品牌主色 `#RRGGBB`）。
2. **脚本生成令牌**：运行 `generate-tokens.mjs` 输出通过 WCAG AA/AAA 校验的 `tokens.css`（13 核心 + 5 派生浅底色对全过）。
3. **按需实现**：只读取命中的 `references/*.md`，以语义 CSS 变量 + `flex/grid + gap` 落地响应式结构。
4. **门禁验收与截图 Proof**：运行 `audit-taste.mjs` 复检静态令牌、对比度、暗色遮罩与 `1440×900 / 390×844 / 320×640` 溢出并附截图证据。

### 模式 B：存量去 AI 味诊断与改造（Audit & Restyle）

1. **只读诊断**：跑 `analyze-project.mjs .` 与 `audit-taste.mjs --css <file> --html <file>` 定位 AI 蓝、纯黑白、低对比度、发白暗色遮罩、左彩条卡与溢出。
2. **分级确认范围**：对照 `anti-slop-rules.md` 列出 P0（对比度/遮罩/溢出）→ P1（AI 蓝/三联卡/字体）→ P2（极性翻转/微质感），确认后再改代码。
3. **替换令牌与骨架并复验**：先换 `tokens.css`，再重构视觉层级与文案，最后重跑 `audit-taste.mjs` 对比前后结果。

## 快速命令（零依赖 Node 18+）

```bash
node scripts/analyze-project.mjs .                                   # 只读分析项目 + 列 8 套预设 + 推荐 1 套
node scripts/generate-tokens.mjs --list                              # 查看编号 1–8 预设表
node scripts/generate-tokens.mjs --preset foundry --out tokens.css   # 生成经 18 组 WCAG 校验的令牌
node scripts/generate-tokens.mjs --accent "#8C3B4A" --mode light --out tokens.css
node scripts/audit-taste.mjs --css tokens.css --html index.html --shots ./shots
```

## 按需参考与工具

| 需求 | 资源 |
| :--- | :--- |
| 零记忆引导流程与数字选择输出模板 | [references/guided-flow.md](./references/guided-flow.md) |
| 令牌契约、8 套材质配方、暗色防坑与自定义派生 | [references/material-worlds.md](./references/material-worlds.md) |
| 4 大通用页面母版、字体性格、中英混排与响应式 | [references/archetypes.md](./references/archetypes.md) |
| AI 味黑名单、材质自洽边界与人话文案 | [references/anti-slop-rules.md](./references/anti-slop-rules.md) |
| 只读项目分析与预设主题推荐器 | [scripts/analyze-project.mjs](./scripts/analyze-project.mjs) |
| OKLCH 材质色盘与 Prompt 自动生成器 | [scripts/generate-tokens.mjs](./scripts/generate-tokens.mjs) |
| 静态令牌 + WCAG + 暗色安全 + 浏览器溢出门禁 | [scripts/audit-taste.mjs](./scripts/audit-taste.mjs) |

## 5 条零容忍红线

1. **禁** 默认使用 `#2563eb` / `#3b82f6` / `#6366f1` / `#4f46e5` / `#0f172a` AI 蓝紫渐变与冷黑底（真实企业品牌蓝须显式 `--allow-brand-blue` 并配暖/矿感中性底）。
2. **禁** 在语义令牌中直接使用刺眼纯黑 `#000000` 或纯白 `#ffffff`。
3. **禁** 在深色模式下用浅色 `--ink` 派生 `--shadow-*` 或弹窗 `--backdrop`（必致发白发光）。
4. **禁** 跳过 WCAG 对比度校验（正文与按钮硬性 `≥ 4.5:1`，主墨 `≥ 7.0:1`）。
5. **禁** 未通过 `1440px / 390px / 320px` 零横向溢出与图片/字体加载检查即交付。
