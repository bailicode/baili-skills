# 键盘与中文 IME、触屏无障碍、性能与机器护栏

> 目标：确保交互在**键盘党、中文输入法、手机触屏、弱动效偏好、长列表与低配设备**下全部稳健可用，并把易退化项固化为机器检查。

---

## 1. 键盘与中文 IME 底盘

### 1.1 中文/日文/韩文 IME 组合态守卫（强制）

在中文输入法拼写阶段按 `Enter` 确认候选词时，浏览器会上报 `isComposing === true` 或 `keyCode === 229`。所有自定义 `Enter` 提交、搜索跳转、标签录入与快捷键监听，**第一步必须过滤组合态**：

```js
export function isImeComposing(event) {
  if (!event) return false
  return Boolean(event.isComposing || event.keyCode === 229)
}

export function isPlainEnter(event) {
  if (!event || event.key !== 'Enter') return false
  if (event.shiftKey || event.ctrlKey || event.metaKey || event.altKey) return false
  return !isImeComposing(event)
}
```

### 1.2 全局快捷键与可编辑区豁免

- 单键快捷键（如 `/` 搜索、`n` 新建、`1~9` 切换）必须跳过 `INPUT`、`TEXTAREA`、`SELECT`、`BUTTON`、`A`、`isContentEditable` 与 `[role="button"]`。
- 组合键（如 `Ctrl/Cmd + K` 命令面板）需明确文档化哪些在输入框内仍生效，且同样受 `isImeComposing` 守卫。

### 1.3 列表 / 菜单 / 命令面板键盘导航

- `ArrowDown` / `ArrowUp` 循环切换高亮或焦点：`next = (idx + delta + len) % len`，并调用 `el?.scrollIntoView({ block: 'nearest' })`。
- `Enter` 触发当前项；`Esc` 依次清空搜索/关闭当前浮层；`Tab` 顺序与视觉顺序一致。

### 1.4 原生 Top-Layer 浮层（`<dialog>` 与 `[popover]`）

优先使用原生 `<dialog>`（`showModal()`）与 `[popover]` 替代自造 `z-index: 9999` 遮罩：
- 自带焦点陷阱与 `Esc` 关闭；配合 `overscroll-behavior: contain` 杜绝背景滚动穿透。
- 配合 `@starting-style` + `transition-behavior: allow-discrete` 实现原生进退场过渡。
- 对尚未支持 `<dialog closedby="any">` 的旧内核，补 `<= 16` 行 `pointerdown`/`pointerup` 坐标判外回退（防止在弹窗内选中文本拖到外部松开时误关弹窗）。

```css
dialog.ux-dialog:modal,
.ux-scroll-contain {
  overscroll-behavior: contain;
}

dialog.ux-dialog {
  opacity: 0;
  transition:
    opacity 160ms cubic-bezier(0.16, 1, 0.3, 1),
    transform 160ms cubic-bezier(0.16, 1, 0.3, 1),
    display 160ms allow-discrete,
    overlay 160ms allow-discrete;
}

dialog.ux-dialog[open] {
  opacity: 1;
}

@starting-style {
  dialog.ux-dialog[open] {
    opacity: 0;
  }
}

dialog.ux-dialog[open]::backdrop {
  background-color: rgba(0, 0, 0, 0.48);
}
```

---

## 2. 触屏与无障碍升维补强

### 2.1 点击热区 ≥ 44×44px（视觉紧凑 + 热区外扩）

桌面端小图标视觉尺寸可以保持精致（如 `18–24px`），但**交互热区不能窄到点不准**。用伪元素外扩或 `@media (pointer: coarse)` 保底，让移动端硬性达标 `44×44px`：

```css
.ux-icon-btn {
  position: relative;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 28px;
  height: 28px;
}

/* 桌面隐形外扩到约 36px，不挤占排版 */
.ux-icon-btn::after {
  content: '';
  position: absolute;
  inset: -4px;
}

/* 触屏/粗指针设备硬性保证 44×44px */
@media (pointer: coarse) {
  .ux-icon-btn {
    min-width: 44px;
    min-height: 44px;
  }
  .ux-icon-btn::after {
    inset: 0;
  }
}
```

### 2.2 焦点环、禁用态、加载态与触屏回退

- **焦点环**：全站统一 `:focus-visible { outline: 2px solid rgb(var(--ac-brand-500)); outline-offset: 2px; }`；**严禁**写 `outline: none` 而不提供可见替代样式。
- **禁用态**：明确 `:disabled`（`opacity: 0.4–0.5; cursor: not-allowed; pointer-events: auto;` 并通过 `:hover:not(:disabled)` 阻断 hover 假反馈）。
- **加载态**：按钮提交或列表拉取时有可见 loading/spinner/骨架态，同时禁用重复提交。
- **触屏回退**：任何只在 hover 时显现的操作或详情，必须配 `@media (hover: none)` 常显或改为点击展开；可点击元素补 `:active` 轻按压反馈（如 `transform: scale(0.97)` 或底色加深）。

### 2.3 `prefers-reduced-motion` 全局兜底

```css
@media (prefers-reduced-motion: reduce) {
  ::view-transition-new(root) {
    animation: none;
  }

  *,
  *::before,
  *::after {
    animation-duration: 0.01ms !important;
    animation-iteration-count: 1 !important;
    transition-duration: 0.01ms !important;
    scroll-behavior: auto !important;
  }
}
```

---

## 3. 交互级渲染性能护栏

- **长列表延迟渲染**：给列表行/卡片加 `content-visibility: auto`，并**强制配对** `contain-intrinsic-size: auto none auto 56px`（按行高估算），防止滚动条跳动。
- **禁重度毛玻璃**：大面积面板与滚动列表避免使用 `backdrop-filter: blur(...)`，改用语义化实色表面阶梯（`--c-surface` / `--c-elevated`）+ 1px 细边框，兼顾流畅帧率与低内存。
- **浮层销毁与监听回收**：重型弹窗/抽屉关闭时销毁子树（避免后台常驻 DOM/监听）；组件卸载时必须清理 `setTimeout`/`setInterval`、`ResizeObserver`、`requestAnimationFrame` 与全局事件监听。

---

## 4. 7 大原则交付自检清单

| 原则 | 必验项（全部勾选才算完成） |
| :--- | :--- |
| **1. 一致性** | 同类按钮/卡片/行共享同一套语义 Token、圆角、阴影、hover 逻辑与主缓动曲线，无风格混搭 |
| **2. 可感知性** | hover / active / disabled / loading / empty / error 六态齐备；已激活状态不依赖 hover；对比度达 WCAG AA |
| **3. 可操作性** | 全程只用 `Tab` + `Enter` + `Esc` + 方向键可走通主流程；`:focus-visible` 清晰可见；触屏热区 ≥ `44×44px` |
| **4. 可理解性** | 图标配 `title`/`aria-label`，危险动作有确认或可撤销；快捷输入有实时解析回显；动效表达状态去向而非炫技 |
| **5. 稳健性** | 桌面宽/窄屏与手机视口无溢出遮挡；`@media (hover: none)` 下操作可达；`prefers-reduced-motion` 下瞬切可用；中文 IME 选词不误提交 |
| **6. 就近与层级** | 高频操作紧贴目标标题；相关信息成组；字号/字重/明暗拉开 3 层视觉权重；长列表有时间分层或筛选入口 |
| **7. 少即是多** | 无多余弹窗、无持续闪烁装饰、无整行乱跳；未触达信息默认折叠，主屏一眼抓住核心任务 |

> **截图 Proof 要求**：完成前端新建/改版或修复交互/视觉缺陷后，只要环境具备截图能力，必须在最后一次代码改动定稿后截取最终运行态截图（按需覆盖桌面/手机关键视口、明暗态或修复前后对比）证明已生效/已修复。临时截图优先存 Agent 产物目录或系统临时目录，绝不污染项目 Git；无截图能力时明确注明原因并附实测证据。

---

## 5. 可固化的机器护栏建议（写入项目检查脚本 / CI）

1. **IME 护栏**：扫描自定义 `keydown` 中包含 `'Enter'` 的文件，拦截未调用 `isComposing` / `keyCode === 229` / `isPlainEnter` 的裸监听。
2. **焦点环护栏**：拦截全局样式或组件里的 `outline:\s*none` / `outline:\s*0`（除非同选择器或全局存在 `:focus-visible` 替代）。
3. **减弱动效护栏**：校验全局 CSS 必含 `@media (prefers-reduced-motion: reduce)`。
4. **触屏与渲染护栏**：拦截大面积 `backdrop-filter:\s*blur(`；拦截单独出现 `content-visibility:\s*auto` 却缺少 `contain-intrinsic-size` 的规则；检查含 hover 显隐（`opacity:\s*0`）的文件是否同时提供 `:focus-within` 与 `@media (hover: none)`。
5. **纯函数单测**：把树折叠、时间分层、快捷键/IME 判断抽成纯 JS/TS，纳入自动化测试覆盖边界值（空数组、脏 localStorage、深层嵌套、全部陈旧数据防空白）。

---

## 6. 存量页面走查输出模板

```markdown
### 交互走查报告：<页面/模块>

- **P0（阻断 / 不可用）**：[问题 + 文件位置 + 最小修复]
- **P1（核心交互 / 反馈缺口）**：[如缺 IME 守卫、缺折叠/分层、hover 藏激活态、缺触屏回退]
- **P2（精致微反馈与性能）**：[如缺 2px 竖标、复制无原地回执、缺 tabular-nums]
- **建议固化的永久护栏**：<1~3 条静态检查或单测>

请选择整改范围（回复数字即可）：
1. 修复全部 P0 + P1（推荐）
2. 一并落地 P0 + P1 + P2 全部优化
3. 仅修复 P0，其余暂缓
```
