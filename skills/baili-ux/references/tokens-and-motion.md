# 语义令牌契约、动效标尺与 45° 主题斜扫

> 目标：**视觉解耦、状态统一**。本文件只定义语义 Token 契约与动效规律，可直接映射到任意品牌色系统；文末附录提供中性亮暗参考值供无设计系统的项目起步。

---

## 1. 语义令牌契约（Semantic Token Contract）

将颜色、圆角、阴影收口为语义变量，杜绝在组件里散落硬编码色值。

### 1.1 必填语义层

| 层级 | 令牌名 | 职责 |
| :--- | :--- | :--- |
| 表面阶梯（5 级） | `--c-bg` / `--c-surface` / `--c-surface-2` / `--c-surface-3` / `--c-elevated` | 页面底 → 侧栏/区块 → 卡片 → 选中/次级容器 → 浮层/弹窗 |
| 边框（3 级） | `--c-border-soft` / `--c-border` / `--c-border-strong` | 弱分隔 → 默认描边 → 悬停/聚焦/浮层强调边 |
| 文本（5 级） | `--c-strong` / `--c-text` / `--c-secondary` / `--c-muted` / `--c-placeholder` | 标题/强调 → 正文 → 次级正文 → 元信息/标签 → 占位/弱提示 |
| 交互填充（3 级） | `--c-fill-faint` / `--c-fill` / `--c-hover` | 极淡底/斑马 → 胶囊/禁用底 → 统一 hover 底色 |
| 语义状态色 | `--c-danger` / `--c-success` / `--c-warning` | 错误/逾期 → 成功/完成 → 警告/临期 |
| 阴影（2 级） | `--c-shadow-card` / `--c-shadow-panel` | 卡片轻抬 → 浮层/菜单/弹窗 |
| 圆角（3 级） | `--r-sm` (`6px`) / `--r-md` (`10px`) / `--r-lg` (`12px`) | 控件/输入框 → 卡片/列表项 → 面板/弹窗 |
| 强调色三元组 | `--ac-brand-500: R G B`（以及 `300/400` 档） | **只存 RGB 数字**，方便跨明暗用 `rgb(var(--ac-brand-500) / 0.14)` 组合透明底 |

> **WCAG AA 对比度提示**：亮色底上的强调色应取**更深一档**（如暗底用亮琥珀，亮底用深琥珀），避免白底上文字发虚看不清。正文对比度 ≥ `4.5:1`，大字/UI 边框/焦点环 ≥ `3:1`。

---

## 2. 统一动效标尺（Motion Scale）

全站共享一条主缓动曲线与五档时长，避免不同页面节奏割裂。

- **主缓动曲线**：`cubic-bezier(0.16, 1, 0.3, 1)`（起步利落、收尾平缓、不乱回弹）
- **全屏斜扫曲线**：`cubic-bezier(0.65, 0, 0.35, 1)`（首尾对称加速减速，扫过更顺滑）
- **合成层优先**：动画尽量只动 `transform`、`opacity`、`clip-path`、`background-color`、`border-color`；禁止在长列表上动画化 `width`/`height`/`top`/`left`。

| 时长档 | 适用场景 | 示例 |
| :--- | :--- | :--- |
| `120ms` | 极轻反馈 | 标签页 hover、关闭按钮显隐、色变 |
| `140–160ms` | 控件状态切换 | 折叠箭头旋转、按钮 hover、原生 popover/dialog 开合 |
| `200–220ms` | 位移与强调 | 过滤滑动指示片、左侧 2px 竖标拉长、列表回流 |
| `300–360ms` | 错峰入场与微回执 | 卡片入场（仅前 10 项错峰：`min(var(--i, 0), 9) * 26ms`）、收藏星标轻弹、底边提交扫线 |
| `520–620ms` | 全局空间切换 | View Transitions 45° 主题斜扫 |

---

## 3. 模式 1：45° 对角斜扫主题切换（View Transitions API）

点击主题按钮时，新主题从**离按钮最近的视口角**以恒定 **45° 斜边**擦除旧主题，文字、卡片、图表随斜边同步替换，而不是整页闪烁。

### 3.1 首屏防闪烁（`<head>` 内联脚本）

在 `<body>` 绘制前同步读缓存并落 `html.dark`、`colorScheme` 与根底色：

```html
<script>
  (function () {
    try {
      var m = localStorage.getItem('app-theme') || 'auto';
      if (m !== 'dark' && m !== 'light' && m !== 'auto') m = 'auto';
      var dark = m === 'auto'
        ? (window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches)
        : m === 'dark';
      var el = document.documentElement;
      el.classList.toggle('dark', dark);
      el.style.colorScheme = dark ? 'dark' : 'light';
      el.style.background = dark ? '#0c0d10' : '#f7f7f8';
      el.style.color = dark ? '#e4e6eb' : '#1f2329';
    } catch (e) {}
  })();
</script>
```

### 3.2 CSS 过渡层

```css
::view-transition-old(root),
::view-transition-new(root) {
  animation: none;
  mix-blend-mode: normal;
}

::view-transition-old(root) {
  z-index: 0;
}

::view-transition-new(root) {
  z-index: 1;
  animation: theme-wipe var(--wipe-ms, 620ms) cubic-bezier(0.65, 0, 0.35, 1) both;
}

@keyframes theme-wipe {
  from {
    clip-path: polygon(
      var(--wipe-x, 0px) var(--wipe-y, 0px),
      var(--wipe-x, 0px) var(--wipe-y, 0px),
      var(--wipe-x, 0px) var(--wipe-y, 0px)
    );
  }
  to {
    clip-path: polygon(
      var(--wipe-x, 0px) var(--wipe-y, 0px),
      calc(var(--wipe-x, 0px) + var(--wipe-ax, 100vmax))
        calc(var(--wipe-y, 0px) + var(--wipe-ay, 0px)),
      calc(var(--wipe-x, 0px) + var(--wipe-bx, 0px))
        calc(var(--wipe-y, 0px) + var(--wipe-by, 100vmax))
    );
  }
}

@media (prefers-reduced-motion: reduce) {
  ::view-transition-new(root) {
    animation: none;
  }
}
```

### 3.3 纯 TS 几何与竞态安全实现（`theme-wipe.ts`）

核心要点：
1. **避免无意义重扫**：仅在真实明暗翻转（`dark ↔ light`）时触发 `wipeTheme`；例如从「暗色」切到「自动（当前也是暗色）」时直接更新状态。
2. **45° 几何**：取被点按钮中心（`currentTarget.getBoundingClientRect()`，比 `clientX/Y` 更稳，避开图标偏移）；吸附到最近的视口角 `(x, y)`；两条直角腿长取 `(w + h) * 1.02`（留 2% 余量防对角顶点 1~2px 被裁切）。
3. **连点竞态安全**：用单调递增 `generation` 计数，只有最新一段过渡结束后才清理 `:root` 上的 `--wipe-*` 变量，避免旧过渡的 `finally` 把新过渡参数擦掉。
4. **降级兜底**：浏览器不支持 `startViewTransition`、用户开启 `prefers-reduced-motion: reduce`、或 API 抛错（如标签页不可见）时，直接执行同步更新回调。

```ts
export type ThemeOrigin = MouseEvent | Element | { x: number; y: number } | null | undefined

const WIPE_MS = 620
const VARS = [
  '--wipe-ms',
  '--wipe-x',
  '--wipe-y',
  '--wipe-ax',
  '--wipe-ay',
  '--wipe-bx',
  '--wipe-by',
] as const

let generation = 0

function centerOf(el: Element): { x: number; y: number } {
  const r = el.getBoundingClientRect()
  return { x: r.left + r.width / 2, y: r.top + r.height / 2 }
}

function originPoint(origin: ThemeOrigin): { x: number; y: number } {
  if (origin instanceof MouseEvent) {
    return origin.currentTarget instanceof Element
      ? centerOf(origin.currentTarget)
      : { x: origin.clientX, y: origin.clientY }
  }
  if (origin instanceof Element) return centerOf(origin)
  if (origin) return origin
  return { x: window.innerWidth, y: 0 }
}

function calcWipeGeometry(pt: { x: number; y: number }) {
  const w = window.innerWidth
  const h = window.innerHeight
  const x = pt.x < w / 2 ? 0 : w
  const y = pt.y < h / 2 ? 0 : h
  const leg = (w + h) * 1.02
  return {
    x,
    y,
    ax: x === 0 ? leg : -leg,
    ay: 0,
    bx: 0,
    by: y === 0 ? leg : -leg,
  }
}

export function wipeTheme(applySync: () => void, origin?: ThemeOrigin): void {
  const doc = document as Document & {
    startViewTransition?: (cb: () => void) => { finished: Promise<void> }
  }
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
  if (reduced || typeof doc.startViewTransition !== 'function') {
    applySync()
    return
  }

  const g = calcWipeGeometry(originPoint(origin))
  const root = document.documentElement
  root.style.setProperty('--wipe-ms', `${WIPE_MS}ms`)
  root.style.setProperty('--wipe-x', `${g.x}px`)
  root.style.setProperty('--wipe-y', `${g.y}px`)
  root.style.setProperty('--wipe-ax', `${g.ax}px`)
  root.style.setProperty('--wipe-ay', `${g.ay}px`)
  root.style.setProperty('--wipe-bx', `${g.bx}px`)
  root.style.setProperty('--wipe-by', `${g.by}px`)

  const clear = () => VARS.forEach((v) => root.style.removeProperty(v))
  const mine = ++generation

  try {
    const vt = doc.startViewTransition.call(document, applySync)
    void vt.finished
      .catch(() => { /* 连点中断属正常流程 */ })
      .finally(() => { if (mine === generation) clear() })
  } catch {
    clear()
    applySync()
  }
}
```

---

## 附录：中性亮暗语义令牌参考值（可选默认基线）

> **仅作无品牌色项目时的可选默认值**；已有设计系统或品牌规范的项目，请映射为自身色板，不要覆盖原有品牌视觉。

```css
:root {
  color-scheme: light;
  --c-bg: #f7f7f8;
  --c-surface: #fbfbfc;
  --c-surface-2: #ffffff;
  --c-surface-3: #f1f2f5;
  --c-elevated: #ffffff;
  --c-border-soft: rgba(17, 24, 39, 0.065);
  --c-border: rgba(17, 24, 39, 0.10);
  --c-border-strong: rgba(17, 24, 39, 0.18);
  --c-strong: #0d1015;
  --c-text: #1f2329;
  --c-secondary: #47505e;
  --c-muted: #697385;
  --c-placeholder: #97a0b0;
  --c-fill-faint: rgba(17, 24, 39, 0.03);
  --c-fill: rgba(17, 24, 39, 0.055);
  --c-hover: rgba(17, 24, 39, 0.045);
  --c-danger: #dc2626;
  --c-success: #15803d;
  --c-warning: #c27803;
  --ac-brand-300: 180 83 9;
  --ac-brand-400: 194 120 3;
  --ac-brand-500: 217 119 6;
  --c-shadow-card: 0 1px 2px rgba(15, 23, 42, 0.04), 0 4px 14px -6px rgba(15, 23, 42, 0.07);
  --c-shadow-panel: 0 4px 12px rgba(15, 23, 42, 0.06), 0 20px 44px -16px rgba(15, 23, 42, 0.14);
}

html.dark {
  color-scheme: dark;
  --c-bg: #0c0d10;
  --c-surface: #111216;
  --c-surface-2: #16181d;
  --c-surface-3: #1c1f26;
  --c-elevated: #21252e;
  --c-border-soft: rgba(255, 255, 255, 0.06);
  --c-border: rgba(255, 255, 255, 0.09);
  --c-border-strong: rgba(255, 255, 255, 0.16);
  --c-strong: #f5f6f8;
  --c-text: #e4e6eb;
  --c-secondary: #b6bcc8;
  --c-muted: #828a99;
  --c-placeholder: #5c6370;
  --c-fill-faint: rgba(255, 255, 255, 0.035);
  --c-fill: rgba(255, 255, 255, 0.07);
  --c-hover: rgba(255, 255, 255, 0.055);
  --c-danger: #f0556b;
  --c-success: #22c55e;
  --c-warning: #f0a32a;
  --ac-brand-300: 247 185 92;
  --ac-brand-400: 242 171 58;
  --ac-brand-500: 240 163 42;
  --c-shadow-card: 0 1px 0 0 rgba(255, 255, 255, 0.03) inset, 0 8px 24px -16px rgba(0, 0, 0, 0.65);
  --c-shadow-panel: 0 1px 0 0 rgba(255, 255, 255, 0.05) inset, 0 20px 48px -20px rgba(0, 0, 0, 0.78);
}
```
