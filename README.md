<p align="center">
  <img src="./assets/readme/hero.svg" width="100%" alt="baili-skills · 让 AI 开发工作流更简单。" />
</p>
<p align="center">
  <strong>中文</strong> · <a href="./README.en.md">English</a> · <a href="./README.ja.md">日本語</a>
</p>

<p align="center">
  <img alt="Version" src="https://img.shields.io/badge/version-v0.2.0-2563eb?style=flat-square" />
  <img alt="Commands" src="https://img.shields.io/badge/skills-9%20core%20%2B%202%20optional-0d9488?style=flat-square" />
  <img alt="AI Agents" src="https://img.shields.io/badge/agents-23%2B%20supported-7c3aed?style=flat-square" />
  <img alt="Runtime" src="https://img.shields.io/badge/skills-Pure%20Markdown%20%C2%B7%20Zero%20Deps-16a34a?style=flat-square" />
  <img alt="Node" src="https://img.shields.io/badge/node-%3E%3D%2018-65a30d?style=flat-square&logo=node.js&logoColor=white" />
  <a href="./LICENSE"><img alt="License" src="https://img.shields.io/badge/license-MIT-ea580c?style=flat-square" /></a>
</p>

<p align="center">
  <img src="./assets/workflow-zh.jpg" alt="baili-skills AI 编程命令导航图" width="960" />
</p>

<p align="center">
  <video controls width="960" preload="metadata">
    <source src="./assets/baili-skills-promo.mp4" type="video/mp4" />
  </video>
</p>

<p align="center">
  ▶ <a href="./assets/baili-skills-promo.mp4">观看 / 下载 baili-skills 15 秒宣传视频</a>
</p>

</div>

---

## 9 个命令（8 主流程 + 1 辅助）

| 命令 | 职责 |
| :--- | :--- |
| `/baili` | 总控导航，秒报进度并推荐下一步 |
| `/baili-init` | 从 0 立项，逐题拷问后建档 |
| `/baili-scan` | 只读二开摸底，输出结构地图与雷区 |
| `/baili-clean` | 文档/AI 规则去噪（辅助，不动代码） |
| `/baili-add` | 中途安全插单 |
| `/baili-do` | 单步执行 1 个纵向切片，交 Proof |
| `/baili-dodo` | 过夜无人值守连跑，隔离卡点交晨报 |
| `/baili-fix` | 根因修复并强制补永久防复发护栏 |
| `/baili-done` | 终验、同步档案、确认后提交 |

可选扩展：`/baili-ux`（前端交互规范）、`/baili-taste`（前端视觉与去 AI 味规范）。

## 快速开始

推荐 agent 聊天安装

```text
请安装这个仓库所有的 skill：https://github.com/bailicode/baili-skills
```

选择一个你喜欢的 Agent 安装

```bash
npx -y skills add bailicode/baili-skills
```

给通用 Agent 安装

```bash
npx -y github:bailicode/baili-skills add -a universal -g -f
```


## License

MIT © 2026 百里 (bailicode). 详见 [LICENSE](./LICENSE)。
