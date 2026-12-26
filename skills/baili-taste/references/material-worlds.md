# 材质世界配方与设计令牌契约（Material Worlds）

高审美的起点不是「挑一个好看的蓝色」，而是**先确定一个真实的物理世界**，再从材质与光线里取出底色、墨色、主强调色与翻转幕布。

---

## 一、完整语义令牌契约

任何项目使用 `/baili-taste` 时，都统一收束到同一套 CSS 自定义属性。组件只引用语义令牌，不写死十六进制色号：

| 类别 | 令牌 | 职责与约束 |
| :--- | :--- | :--- |
| **基础底面** | `--bg` / `--surface` / `--raised` | 页面基底 / 卡片表层 / 表头与次级抬升区；禁用 `#000000` / `#ffffff` |
| **文字墨色** | `--ink` / `--muted` | 主正文（对 `--bg`/`--surface` ≥ `7.0:1`） / 次级说明（对 `--bg`/`--raised` ≥ `4.5:1`） |
| **主辅强调** | `--accent` / `--accent-ink` / `--secondary` | 唯一强焦点按钮与文字（≥ `4.5:1`）；辅助自然色（成功/植物/印记） |
| **语义状态** | `--warn` / `--danger` | 待复核 / 阻断告警（对 `--bg` 与自身 `-soft` 浅底均 ≥ `4.5:1`） |
| **极性翻转** | `--flip-bg` / `--flip-surface` / `--flip-ink` / `--flip-muted` / `--flip-accent` / `--flip-accent-ink` | 长页中段深浅翻转展柜/博物柜，制造杂志级明暗节奏 |
| **派生光学** | `--line` / `--line-strong` / `--accent-soft` / `--accent-line` / `--secondary-soft` / `--warn-soft` / `--danger-soft` / `--glass` / `--flip-line` / `--focus-ring` | **必须挂在 `:root, [data-world]` 上**，让嵌套主题容器也能正确重新计算 `color-mix()` |
| **阴影遮罩** | `--shadow-color` / `--shadow-sm` / `--shadow-md` / `--shadow-lg` / `--backdrop` | 浅色从 `--ink` 派生；**深色必须锚定深黑底色（防发白）** |
| **字体与节奏** | `--font-display` / `--font-sans` / `--font-mono` / `--body-leading` / `--display-tracking` / `--radius-*` / `--space-*` | 与材质世界正交解耦，可任意组合 |

---

## 二、8 套内置无 AI 蓝材质世界

前 4 套与 `Taste Atlas` Demo 逐字节对齐；后 4 套扩展了日式和纸、黑胶钨丝、陶砖日光与克制冷调青瓷。

| 预设 ID | 中文名 | 极性 | `--bg` | `--ink` | `--accent` | 翻转区 (`--flip-bg` / `--flip-accent`) | 适用场景 |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| `atelier` | 花笺宣纸 | light | `#FDF7F8` | `#2D2028` | `#A32B4F` | `#361F2D` / `#EBC795` | 花艺、文创、消费品牌、内容社区 |
| `darkroom` | 暗房琥珀 | dark | `#17131B` | `#F5F0E8` | `#F0BC70` | `#F4EFE6` / `#9A4A24` | 影像工具、AI 创作台、音频与设计软件 |
| `kiln` | 陶土茶席 | light | `#F3EFE6` | `#232922` | `#A94B28` | `#1E2820` / `#E2C08D` | 建筑空间、独立工作室、饮食与生活方式 |
| `foundry` | 铸铁工坊 | light | `#EFECE6` | `#1C1B19` | `#B93E1D` | `#191816` / `#EC6A45` | 开发者工具、专业 SaaS、运营后台与硬件 |
| `washi` | 和纸松烟 | light | `#F6F2E9` | `#222624` | `#2C5E5A` | `#1E2422` / `#DEC28F` | 知识库、长文阅读器、独立出版、设计笔记 |
| `vinyl` | 黑胶钨丝 | dark | `#1B1614` | `#F4EDE4` | `#E3A85B` | `#F3ECE2` / `#9C4A22` | 播客官网、音乐应用、影视专题、夜读工具 |
| `terracotta` | 陶砖日光 | light | `#F6EFE7` | `#2C211B` | `#9E4427` | `#261E19` / `#E8B87E` | 家居美学、咖啡烘焙、旅行杂志、独立电商 |
| `celadon` | 青瓷天青 | light | `#EFF3F1` | `#1E2A2B` | `#1F5E63` | `#182425` / `#E0C394` | 医疗健康、金融数据、科研产品（**演示冷调也能完全摆脱 AI 蓝**） |

运行以下命令查看实时完整列表：

```bash
node scripts/generate-tokens.mjs --list
```

---

## 三、深色模式最容易踩的 2 个工程坑

1. **阴影与遮罩发白发光（Milky-white fog bug）**
   - 错误写法：`--shadow-md: 0 14px 36px color-mix(in srgb, var(--ink) 18%, transparent);`、`--backdrop: color-mix(in srgb, var(--ink) 40%, transparent);`
   - 后果：深色模式下 `--ink` 是浅象牙白 `#F5F0E8`，弹窗背景会糊成一层奶白色雾气，卡片阴影会变成脏白光晕。
   - 正确写法：深色块内显式锚定深黑：
     ```css
     --shadow-sm: 0 2px 12px rgba(5, 2, 10, 0.36);
     --shadow-md: 0 18px 42px -14px rgba(4, 2, 8, 0.62);
     --shadow-lg: 0 30px 68px -20px rgba(3, 1, 7, 0.78);
     --backdrop: rgba(6, 3, 10, 0.62);
     ```
2. **嵌套 `[data-world]` 作用域失效**
   - 如果把 `--line`、`--accent-soft` 等 `color-mix()` 派生令牌只写在 `:root` 或单个世界块里，页面内局部挂载 `<div data-world="kiln">` 会继承外层已计算好的颜色值。
   - 正确写法：把所有派生 `color-mix()` 令牌统一放在 `:root, [data-world]` 选择器上。

---

## 四、如何生成任意自定义材质世界

### 1. 从品牌主色自动反推整套令牌
```bash
node scripts/generate-tokens.mjs \
  --accent "#8C3B4A" \
  --mode light \
  --ground-hue 25 \
  --name "Mulberry Paper" \
  --world mulberry \
  --out tokens.css
```
- 脚本使用 **OKLCH 色域安全映射 + 迭代亮度求解器**，自动生成底面、主/次墨、状态色与极性翻转区，并在输出前强校验全部 18 组 WCAG 色对（13 组核心 + 5 组 `color-mix()` 派生浅底）。
- 若传入 `#2563eb` 等典型 AI 蓝且未显式加 `--allow-brand-blue`，脚本会拒绝生成并给出 4 个材质替代色。若确系真实企业品牌蓝，可加 `--allow-brand-blue`，脚本会保留该品牌蓝同时强制配暖/矿感中性底，避开 `#0f172a`/`#ffffff`。

### 2. 从实物照片 / 参考网站提取色盘
1. **参考网站**：先查看线上真实的 `:root` CSS 变量、字体栈与明暗翻转节奏（如 `ezimageai.com` 从宇航员头盔暖光取琥珀金 `#ffce83`；`mybouquet.app` 用 `#fffcfc` + `#47283e` + `color-mix` 染色阴影）。
2. **实物/剧照**：只吸取 3 个角色——① 环境大面积底材色（降低彩度到 `C ≤ 0.02` 做 `--bg`）；② 阴影深处墨色（`L ≈ 0.22–0.28` 做 `--ink`）；③ 高光焦点色（作为 `--accent` 交给 `generate-tokens.mjs` 反推对比度安全的完整色盘）。

### 3. 导出为 AI 审美约束 Brief
```bash
node scripts/generate-tokens.mjs --preset darkroom --format prompt
```
直接粘贴到项目说明或对话开头，可在写第一行 UI 代码前锁死材质世界与防 AI 味底线。
