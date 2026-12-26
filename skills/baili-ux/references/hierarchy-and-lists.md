# 父子层级树收缩与长列表过载治理

> 目标：在信息增多时保持**低认知负荷与高空间利用率**。纯状态逻辑全部抽成框架无关的纯函数，方便单测并在 Vue / React / 原生 JS 中复用。

---

## 1. 模式 2：父子层级树收缩（TODO / 目录 / 评论 / 大纲）

### 1.1 视觉解剖与对齐纪律

- **按需显示开关**：只有拥有**可渲染直接子节点**的节点才渲染 `<button type="button" aria-expanded="...">` 折叠箭头；叶子节点渲染**等宽透明占位块**（spacer），确保同级标题左边缘严格垂直对齐。
- **旋转箭头**：展开态 `0deg`、折叠态 `-90deg`，过渡 `160ms cubic-bezier(0.16, 1, 0.3, 1)`。
- **折叠摘要胶囊**：收起后在父标题旁显示实时状态摘要（如 `3 项未完成` / `2 待办 · 1 已完成`），点击胶囊即可直接展开——省空间但不藏信息。
- **层级导引线**：子容器缩进（如 `margin-left: 26px; padding-left: 6px`）配 `border-left: 1px solid var(--c-border-soft)`。
- **二级已完成抽屉**：子项中的「已完成 / 已归档」自动折叠进父节点底部一行（如 `已完成 4 项`），不与在办子项混排争注意力。
- **头部总控按钮**：在列表工具条提供一键「收起子任务 / 展开子任务」，文案与时间分层按钮区分开，避免语义混淆。

```css
.ux-fold-chev {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
  color: var(--c-placeholder);
  transform: rotate(0deg);
  transition: transform 160ms cubic-bezier(0.16, 1, 0.3, 1), color 140ms ease;
}

.ux-fold-chev.is-folded {
  transform: rotate(-90deg);
}

.ux-tree-children {
  margin-left: 26px;
  padding-left: 6px;
  border-left: 1px solid var(--c-border-soft);
}
```

### 1.2 4 条核心状态不变量（纯函数层）

1. **安全持久化**：已收缩节点 ID 集合序列化至 `localStorage`；反序列化防脏数据、不抛错；每次刷新数据后清理已不存在的过期 ID（`pruneCollapsedIds`）。
2. **筛选期非破坏性自动展开**：搜索或按标签筛选时，**临时**强制展开「子树中含有命中项」的全部祖先节点；筛选期间用户的手动折叠/展开写入临时 `filterOverrides` 表，清除筛选后自动失效——**绝不污染持久化的折叠偏好**。
3. **动作触发自动展开**：在某父节点下「新增子项」或「拖入成为子项」时，自动展开该节点及整条祖先链，并将光标直接聚焦进新子项输入框。
4. **一键全收/全展判定**：基于当前视图实际可见的可收缩节点集合判定 `areAllCollapsed`。

```js
/** 安全解析本地持久化的折叠 ID 集合 */
export function parseCollapsedIds(raw) {
  const set = new Set()
  if (typeof raw !== 'string' || !raw.trim()) return set
  try {
    const parsed = JSON.parse(raw)
    if (!Array.isArray(parsed)) return set
    for (const item of parsed) {
      if (typeof item === 'number' && Number.isSafeInteger(item) && item > 0) set.add(item)
    }
  } catch {
    return new Set()
  }
  return set
}

/** 收集所有「子树包含命中节点」的祖先 ID，用于筛选期临时展开 */
export function collectAncestorIdsOfMatches(nodes, matchedIds) {
  const ancestors = new Set()
  if (!matchedIds?.size || !Array.isArray(nodes)) return ancestors
  const walk = (node) => {
    let hitInDescendant = false
    for (const child of node?.children ?? []) {
      if (walk(child)) hitInDescendant = true
    }
    if (hitInDescendant) ancestors.add(node.id)
    return matchedIds.has(node.id) || hitInDescendant
  }
  for (const root of nodes) walk(root)
  return ancestors
}

/** 查找目标节点从根到直接父级的祖先 ID 链（用于新增/拖入子项时自动展开） */
export function collectAncestorIdsOfId(nodes, targetId) {
  const path = []
  const walk = (arr) => {
    for (const node of arr ?? []) {
      if (node.id === targetId) return true
      path.push(node.id)
      if (walk(node.children)) return true
      path.pop()
    }
    return false
  }
  return walk(nodes) ? path : []
}

/** 判定节点是否收缩：临时筛选覆写 > 强制展开 > 持久化集合 */
export function isNodeCollapsed(id, collapsedSet, forcedExpandedSet, filterOverrides) {
  if (filterOverrides && id in filterOverrides) return Boolean(filterOverrides[id])
  if (forcedExpandedSet?.has(id)) return false
  return collapsedSet.has(id)
}
```

---

## 2. 模式 3：长列表过载治理（时间分层 + 过滤 + 标签）

**启用时机**：列表日常超过 `15–20` 条、或跨越多周沉淀时，单列平铺会制造强烈压迫感，应启用以下三件套。

### 2.1 时间分层 / 新鲜度分流（Age Stratification）

- **分层桶设计**：
  - 待办/行动类：`< 3 天`（主战场）/ `3–7 天`（冷却）/ `7–30 天`（待复盘）/ `≥ 30 天`（久置积压）。
  - 笔记/动态类：`今天` / `近 7 天` / `近 30 天` / `更早`。
- **子树活跃度口径（关键防误判）**：对层级项，活跃时间戳取「节点自身 + 整棵子树」最新活动时刻（创建/开始/子项更新/子项完成）的最大值；**正在计时/处理中的项**始终钉在主战场层，不因创建早而被划为久置。
- **防焦虑默认折叠 + 防空白兜底**：
  - 最老一层（如 `≥ 30 天`）默认折叠，并用虚线框弱化存在感、附温和提示与可选「一键归档/冻结」清理入口。
  - **空屏兜底**：若全部数据都落在最老一层（更新层计数为 `0`），自动展开它，避免用户打开看到空白页。
- **新鲜度比例微条**：在导航轨放一条 `4px` 高的多段比例条（各段宽度 `max(percent, 5%)`），一眼感知积压结构。
- **宽屏双栏自适应**：宽屏时左侧放近期活跃主战场、右侧放久置沉淀栏；**无沉淀数据时自动收起右栏、让出 100% 宽度**；窄屏自动退化为纵向堆叠分层。

```js
/** 计算含子树在内的最新活跃秒数（避免活跃老任务被误判为久置） */
export function subtreeActivitySec(node) {
  let latest = Math.max(Number(node.createdAt) || 0, Number(node.updatedAt) || 0, Number(node.startedAt) || 0)
  for (const child of node.children ?? []) {
    latest = Math.max(latest, subtreeActivitySec(child))
  }
  return latest
}

/** 最老一层默认折叠，但全部数据都陈旧时自动展开防止空白 */
export function defaultTierExpanded(tierKey, counts) {
  if (tierKey !== 'm1') return true
  const fresher = (counts.recent || 0) + (counts.d3 || 0) + (counts.d7 || 0)
  return fresher === 0
}
```

### 2.2 过滤栏、滑动指示片与搜索卫生

- **滑动指示片（Segmented Sliding Indicator）**：
  - 选中态不是突变按钮底色，而是一块绝对定位的指示片在选项之间平滑滑动（`transform` + `width`，`200ms cubic-bezier(0.16, 1, 0.3, 1)`）。
  - 位置与宽度通过真实 DOM（`el.offsetLeft` / `el.offsetWidth`）+ `ResizeObserver` 测量，多语言文案或数字计数变化绝不错位。
  - **首帧禁飞入**：挂载时先定位，下一帧 `requestAnimationFrame` 再开启 `transition` 类，防止进页时指示片从左侧飞过来。
- **再点一次重置**：点击已激活的具体时间层或标签，直接切回「全部」，省去来回找重置按钮的成本。
- **搜索防抖与防乱序**：远程/重查询防抖 `150–250ms` + 单调递增 `seq` 丢弃过期响应；`Esc` 一键清空关键词；过滤树形结构时**保留命中节点的祖先链**防止断层。
- **有限错峰入场**：切换筛选后可给列表前 10 项做轻错峰入场（`animation-delay: calc(min(var(--i, 0), 9) * 26ms)`），第 10 项之后同时落位，避免长列表拖沓。

```js
// 滑动指示片核心逻辑（框架无关）
export function attachSlidingIndicator(container, indicator, getActiveEl) {
  let ready = false
  const measure = () => {
    const active = getActiveEl()
    if (!active) return
    indicator.style.transform = `translateX(${active.offsetLeft}px)`
    indicator.style.width = `${active.offsetWidth}px`
  }
  measure()
  requestAnimationFrame(() => {
    ready = true
    indicator.classList.add('is-ready') // CSS 仅在 .is-ready 时加 transition
  })
  const ro = new ResizeObserver(measure)
  ro.observe(container)
  return { update: measure, isReady: () => ready, destroy: () => ro.disconnect() }
}
```

### 2.3 标签体系（Semantic Chips & 内联编辑）

- **确定性低饱和分色**：用标签名简单哈希映射到 `5` 组低饱和语义色（`amber / sky / emerald / violet / rose`），同标签处处同色，不依赖用户手动配色。
- **快筛栏**：展示「全部」+ 带计数的标签胶囊，当前选中项配清晰描边 + 轻微底色，并提供一键清除入口。
- **内联标签编辑器**（替代死板的逗号分隔表单输入框）：
  1. 点 `+ 添加标签` 原地变输入框并自动聚焦；
  2. `Enter` 或 `,` / `，` 提交标签（必须加 IME 组合态守卫）；
  3. 实时弹出已有标签补全建议，选项按钮用 `mousedown` + `preventDefault` 抢在输入框 `blur` 前完成添加；
  4. 输入框为空时按 `Backspace` 删除最后一个标签；`Esc` 取消输入。
