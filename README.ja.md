<p align="center">
  <img src="./assets/readme/hero-ja.svg" width="100%" alt="baili-skills · AI 開発ワークフローを、もっとシンプルに。" />
</p>
<p align="center">
  <a href="./README.md">中文</a> · <a href="./README.en.md">English</a> · <strong>日本語</strong>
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
  <img src="./assets/workflow-ja.jpg" alt="baili-skills AI 開発コマンドガイド" width="960" />
</p>

<p align="center">
  <video controls width="960" preload="metadata">
    <source src="./assets/baili-skills-promo.mp4" type="video/mp4" />
  </video>
</p>

<p align="center">
  ▶ <a href="./assets/baili-skills-promo.mp4">baili-skills 15 秒プロモ動画を見る / ダウンロード</a>
</p>

---

## 9 つのコマンド（主要 8 + 補助 1）

| コマンド | 役割 |
| :--- | :--- |
| `/baili` | 統合ナビ：進捗を即座に報告し、次の操作を提案 |
| `/baili-init` | ゼロから立ち上げ：1 問ずつ要件を掘り下げてプロジェクト台帳を作成 |
| `/baili-scan` | 既存コードベースを読取専用で調査し、構造マップと注意点を出力 |
| `/baili-clean` | 文書・AI ルールの整理（補助、コードには触れない） |
| `/baili-add` | 開発途中で仕様を安全に割り込み追加 |
| `/baili-do` | 縦切りスライスを 1 件ずつ実行し、証跡（Proof）を提出 |
| `/baili-dodo` | 夜間の無人連続実行、詰まりを隔離して朝レポートを提出 |
| `/baili-fix` | 根本原因を修正し、恒久的な再発防止ガードレールを必ず追加 |
| `/baili-done` | 最終検収・台帳同期・確認後のコミット |

任意拡張：`/baili-ux`（フロントエンド操作設計規約）、`/baili-taste`（フロントエンド視覚センス・AI っぽさ排除規約）。

## クイックスタート

おすすめ：AI エージェントにチャットで依頼してインストール

```text
このリポジトリのすべての skill をインストールしてください：https://github.com/bailicode/baili-skills
```

好きな Agent インストーラーを選択

```bash
npx -y skills add bailicode/baili-skills
```

汎用 Agent へインストール

```bash
npx -y github:bailicode/baili-skills add -a universal -g -f
```

## License

MIT © 2026 百里 (bailicode). 詳細は [LICENSE](./LICENSE) をご覧ください。
