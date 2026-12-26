# 多卡片/列表悬停交互与就地微回执

> 目标：反馈**克制、就近、可预期**。只动必要的视觉属性，让指针所在的每一次操作都有清晰的落点，而非满屏飘 Toast 或无意义抖动。

---

## 1. 模式 4：多卡片与多列表的悬停交互规范

### 1.1 按控件类型统一悬停语法

| 控件类型 | 允许的 hover 反馈 | 禁止的做法 |
| :--- | :--- | :--- |
| **密集列表行 / 数据行 / 信息瓦片**（TODO、榜单行、表格、摘要卡） | 底色抬一档（`--c-surface-2` / `--c-hover`）+ 边框微亮 + **左侧 2px 竖标由短拉长** | **禁**整行 `translateY` 上浮跳动（高速扫视时眼睛疲劳、边界闪动） |
| **图文封面卡 / 展示卡片**（相册、歌单、作品集） | 统一轻抬 `translateY(-2px)` + 内部封面 `scale(1.03)`（`320ms`）+ 边框强调 | **禁**同页部分卡上浮、部分卡放大或闪烁 |
| **流体卡片网格** | 使用 `grid-template-columns: repeat(auto-fit, minmax(290px, 1fr))` | **禁** `auto-fill` 导致仅有 1~2 张卡时挤在左侧截断 |

### 1.2 左侧 2px 悬停竖标（`rail`）

常态仅露一小段（`14–18px`，低透明度），hover 或键盘 `:focus-within` 时平滑拉满整行并染强调色；前三名或高优先级项常态就保留更明显的强调色以建立层级：

```css
.ux-row {
  position: relative;
  border: 1px solid var(--c-border-soft);
  border-radius: 10px;
  background: var(--c-surface);
  transition: border-color 180ms ease, background-color 180ms ease;
}

.ux-row:hover,
.ux-row:focus-within {
  border-color: var(--c-border);
  background: var(--c-surface-2);
}

.ux-rail {
  position: absolute;
  left: -1px;
  top: 50%;
  width: 2px;
  height: 16px;
  border-radius: 0 2px 2px 0;
  background: var(--c-border-strong);
  opacity: 0.5;
  transform: translateY(-50%);
  transition:
    height 220ms cubic-bezier(0.16, 1, 0.3, 1),
    opacity 220ms ease,
    background-color 220ms ease;
}

.ux-row:hover .ux-rail,
.ux-row:focus-within .ux-rail {
  height: calc(100% - 16px);
  background: rgb(var(--ac-brand-500) / 0.9);
  opacity: 1;
}
```

### 1.3 渐进显露操作簇（Progressive Disclosure）

遵循「就近原则 + 可感知性 + 稳健性」：
1. 高频次级图标（复制、加子项、外链、删除）紧贴目标标题组成紧凑一簇，统一图标网格与线重（如 `1.5px`）。
2. **禁止把父容器设 `opacity: 0`**：否则会把「已收藏」「进行中」「已置顶」这类**必须常显的状态**一起藏掉。正确做法是**每枚未激活按钮各自 `opacity: 0`**，已激活状态按钮始终 `opacity: 1`。
3. 必须同时挂在 `:hover` 与 `:focus-within` 下，保证纯键盘 `Tab` 聚焦同样唤醒。
4. 必须配 `@media (hover: none)` 触屏回退，保证手机/平板上不用悬停也能直接看见并点击。

```css
.ux-act {
  opacity: 0;
  transition: opacity 160ms ease, color 140ms ease, background-color 140ms ease;
}

.ux-row:hover .ux-act,
.ux-row:focus-within .ux-act,
.ux-act.is-active {
  opacity: 1;
}

@media (hover: none) {
  .ux-act {
    opacity: 1;
  }
}
```

---

## 2. 就地微回执（Inline Micro-Feedback）

把操作确认放在**用户视线与指针所在处**，而不是只靠角落飘一条全局提示。

### 2.1 复制成功：原地变对勾弹跳

- 点击复制后图标原地切换为对勾（带 `scale(0.55 → 1)` `260ms` 回弹）并变成功绿，保持 `1400ms` 后复原。
- 阻止冒泡（`stopPropagation()`），避免顺带触发整行的打开/跳转行为。
- 卸载时必须 `clearTimeout` 清理定时器。

### 2.2 勾选完成：描边画勾 + 划线生长 + 落位轻闪

- SVG 对勾路径用 `stroke-dasharray: 18; stroke-dashoffset: 18 → 0`（`180ms`）“画”出来。
- 勾选框外圈散一圈 `420ms` 脉冲光环，同时标题删除线由左向右长出（`width: 0 → 100%`）。
- 项移入「已完成/归档」区时，给目标入口或新行一次短暂高亮闪光（`900–1600ms`），帮用户看清“刚才那条去哪了”。
- **区分语义**：放弃/取消项也加删除线，但用更淡的透明度与中性色，不与「完成」的成功绿混淆。

```css
.ux-check svg path {
  stroke-dasharray: 18;
  stroke-dashoffset: 18;
  transition: stroke-dashoffset 180ms cubic-bezier(0.16, 1, 0.3, 1);
}
.ux-check.is-done svg path {
  stroke-dashoffset: 0;
}

.ux-title {
  position: relative;
}
.ux-title::after {
  content: '';
  position: absolute;
  left: 0;
  top: 55%;
  height: 1px;
  width: 0;
  background: currentColor;
  transition: width 180ms cubic-bezier(0.16, 1, 0.3, 1);
}
.ux-title.is-done::after {
  width: 100%;
}
```

### 2.3 双态图标同几何 morph（如收藏星标）

- 未激活（空心描边）与激活（实心填充）共用**完全同一套 SVG 路径与视口**（线重统一 `1.5`），切换时不跳像素、不错位。
- `false → true`：实心层从 `scale(0.55)` 涨到 `1` + 轻弹 `300ms` + 外散 `340ms` 光晕；`true → false` 平静退回，不播庆祝动画。
- **后台标签防卡帧**：用 `setTimeout` 而非 `requestAnimationFrame` 复位动效 class（标签页隐藏时 `rAF` 会暂停）。

### 2.4 所见即所得快速输入 + 底边提交扫线

- 支持快捷语法（如 `#标签`、日期词、优先级）的输入框，在打字时**实时回显解析结果胶囊**，让用户提交前就知道系统怎么理解这句话（拒绝黑盒提交）。
- 高频提交动作（如回车连加任务）不弹吵闹的 Toast，改在输入框底边扫过一条 `1px` 强调色细线（`scaleX(0 → 1)`，`340ms`）作为轻量确认。

### 2.5 等宽数字与后台安全补间计数

- 所有实时计数、倒计时、榜单数字、百分比**必须加** `font-variant-numeric: tabular-nums`，杜绝数字跳动导致整行左右抖动。
- 数字变化需要平滑滚动时，用 `easeOutQuart`（`1 - Math.pow(1 - t, 4)`）做 `320–480ms` 补间，并把 `t` 夹紧在 `[0, 1]`、同时附带 `setTimeout(duration + 80)` 终值兜底，确保后台掉帧时不会卡在中间值。

### 2.6 树形三段拖拽落点与防自嵌套

- 将目标行高度按比例切三段：`ratio < 0.28` → 插在前面（上沿 `2px` 指示线带圆点）；`ratio > 0.72` → 插在后面（下沿指示线）；中间 `44%` → 成为子项（虚线框 + 文字角标如「成为子项」）。
- 落盘前必须校验 `containsId(draggedNode, targetId)`，阻止把父节点拖进自己的子孙节点。
- 列表项离场动画设为 `position: absolute; pointer-events: none;`，让兄弟项立即平滑补间上移，避免整列僵等后再突变跳一下。
