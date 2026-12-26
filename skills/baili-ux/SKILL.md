---
name: baili-ux
description: >-
  Distills framework-agnostic frontend interaction patterns, semantic motion
  tokens, collapsible hierarchy trees, age-tiered list filtering, card hover
  micro-feedback, IME-safe keyboard navigation, touch accessibility, and
  performance guardrails. Use when designing, building, polishing, or auditing
  frontend interactions, theme switches, todo/tree lists, cards, filters, tags,
  or when the user invokes /baili-ux ("前端交互", "交互反馈", "体验优化",
  "页面动效", "交互走查").
---

# `/baili-ux` — 前端交互、响应与反馈工程规范

基于真实桌面/Web 工作台沉淀的**框架无关**交互体系（纯 CSS 语义令牌 + 原生 Web API + 纯 JS/TS 状态层），通吃 Vue、React、Next.js、Svelte 与原生 HTML，让页面具备克制、清晰、可预期的交互、响应与反馈。

## 7 大铁律

1. **一致性（Consistency）**：同类控件的外观、hover、点击、禁用样式与动效曲线一套规范，拒绝这里上浮、那里闪烁。
2. **可感知性（Perceivable）**：可点击有 hover/focus 反馈，禁用有禁用态，加载有加载态，文字与背景对比度达标（WCAG AA）。
3. **可操作性（Operable）**：不依赖纯 hover；支持 `Tab` 聚焦、`Enter`/`Space` 触发、`Esc` 关闭；移动端点击热区硬性 ≥ `44×44px`。
4. **可理解性（Understandable）**：操作含义直观，用户能预判后果；动效服务于状态衔接，不靠无意义动画干扰主线任务。
5. **稳健性（Robust）**：多尺寸、多浏览器、触屏与 `prefers-reduced-motion` 下不崩；hover 交互必配触屏回退态。
6. **就近与层级（Proximity / Hierarchy）**：高频操作紧贴目标对象，相关信息成组；重点内容通过字重、明暗、阴影建立明确层级。
7. **少即是多（Less is more）**：只给必要反馈，不堆砌过渡与花哨动效；静态列表保持干净克制。

## 沟通与独立性红线

- **独立可用**：不强依赖目标项目存在 `.baili/` 目录；默认大白话中文，纯英文仓库自动跟随英文。
- **共识优先**：遇到方案取舍、样式体系冲突或用户追问/评估时，先直接回答并给出 `(推荐)` 结论，达成完全一致共识后再改代码。
- **数字快选**：需要用户拍板方案或确认整改范围时，一律用 `1.` `2.` `3.` 数字序号列出并标 `(推荐)`，回复数字即可。

## 双模式工作流

### 模式 A：新建 / 改版前端页面（Design & Build）

1. **识别页面结构**：盘点是否涉及主题切换、层级树、长列表、卡片网格、表单输入或键盘快捷操作，以及项目既有设计令牌。
2. **对齐交互方案**：对照下方「场景 → 参考」给出精简方案（含目标令牌复用方式），有取舍时以数字序号确认。
3. **按需加载参考并实现**：只读取当前任务命中的 `references/*.md`，以纯 CSS 变量 + 原生 Web API + 可测纯函数状态层落地。
4. **交付前自检与截图 Proof**：逐项对照 7 原则自检清单复测（桌面/手机视口、`Tab` 遍历、明暗切换、中文 IME、减弱动效）；具备截图能力时，定稿后必须附关键视口/交互状态的最终态截图证明生效（无截图环境说明原因并附实测证据）。

### 模式 B：存量页面交互走查（Audit & Polish）

1. **只读扫描**：审查目标页面、样式与事件处理，不提前改代码。
2. **输出分级清单**：按 7 原则与 4 类核心场景列出缺口（**P0 阻断/不可用** → **P1 交互与反馈缺口** → **P2 精致微反馈**），每条附文件位置与最小修复方向。
3. **确认范围后分批落地与截图复验**：以数字序号确认修复批次（如全修 / 仅 P0+P1 / 逐项）；每批修复完成后，具备截图能力时以修后真实截图证明对应交互/视觉问题已修复（存产物/临时目录，不污染仓库）。
4. **沉淀防退化护栏**：建议 1~3 条可写入项目检查脚本/CI 的静态门禁（见护栏参考）。

## 场景 → 模式与按需参考

| 场景 / 问题 | 核心交互模式 | 按需读取 |
| :--- | :--- | :--- |
| 黑白主题切换、统一颜色/圆角/动效 | 45° 对角斜扫（View Transitions）、语义 Token 契约、动效标尺、首屏防闪烁 | [references/tokens-and-motion.md](./references/tokens-and-motion.md) |
| 父子任务/层级嵌套、长列表过载 | 层级树收缩（搜索不毁记忆）、时间分层与默认折旧、过滤滑动指示片、标签体系 | [references/hierarchy-and-lists.md](./references/hierarchy-and-lists.md) |
| 多卡片/列表悬停、点击反馈 | 悬停 2px 竖标、渐进显露操作簇、复制/勾选/收藏就地微回执、三段拖拽 | [references/cards-and-feedback.md](./references/cards-and-feedback.md) |
| 键盘/中文输入、触屏热区、性能与验收 | IME 守卫、原生 `<dialog>`/`[popover]`、≥44px 热区、7 原则自检与机器护栏 | [references/accessibility-and-guardrails.md](./references/accessibility-and-guardrails.md) |

## 5 条零容忍反模式

1. **禁**对密集数据行/表格加整行上浮跳动或滥用炫技动画；扫视列表时只动边框、底色与左侧细竖标。
2. **禁**把已激活状态（已收藏、进行中、已置顶）藏在 hover-only 父容器内导致常态不可读。
3. **禁**裸绑 `Enter` 提交或快捷键而忽略中文 IME 组合态（必须校验 `isComposing || keyCode === 229`）。
4. **禁**省略 `:focus-visible` 焦点环、`@media (hover: none)` 触屏显露回退或 `prefers-reduced-motion` 全局降级。
5. **禁**大面积 `backdrop-filter: blur(...)` 滚动面板，以及不配 `contain-intrinsic-size` 的 `content-visibility: auto`。
