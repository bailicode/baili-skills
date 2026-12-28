<div align="center">

<h1>baili-skills</h1>

<p><strong>AI Development Workflows, Made Simple.</strong></p>

<p>ゼロから公開まで全工程カバー · 初心者でも迷わず使える 9 つの AI 開発コマンドセット（<code>baili-*</code>：主要 8 + 補助 1）＋ 2 つの任意拡張スキル</p>

<p>
  <a href="./README.md">中文</a> · <a href="./README.en.md">English</a> · <strong>日本語</strong>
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
  <img src="./assets/workflow-ja.jpg" alt="baili-skills AI 開発コマンドガイド" width="960" />
</p>

</div>

---

## baili-skills の特徴

- **シンプルで覚えやすい**：9 つの短いコマンド（主要 8 + 補助 1）で新規開発・既存改修・文書整理・仕様追加・バグ修正・夜間自動実行をカバー。迷ったら `/baili` を入力するだけで案内します。
- **ローカル完結・非破壊連携**：プロジェクトルートに `.baili/` の 4 つの Markdown ファイルを置くだけ。既存の `CLAUDE.md` / `AGENTS.md` を壊さず連携します。
- **ガードレール＋証跡（Proof）重視**：規模に応じて `light` / `strict` ガードレールを自動調整し、実実行の証跡提出（タスク完了・バグ修正後に UI／可視化結果が検証可能でスクリーンショット環境がある場合は最終状態のスクリーンショット添付を優先）と再発防止策の定着を徹底します。
- **合意形成を優先してから実装**：ユーザーが追加の質問や技術評価、懸念を示したときは、まずその質問に直接回答し、完全に合意してからコードを変更します；すべての確認・選択・次の操作は番号付きで提示され、数字を返すだけで決定できます（文章のコピーやコマンド手入力は不要）。
- **純粋な Markdown・外部依存ゼロ**：主要 9 スキルと `baili-ux` は 100% 純粋な Markdown・実行依存ゼロ（内蔵 CLI と `baili-taste` 補助スクリプトも外部依存ゼロの Node.js 18+）。言語や技術スタックを問わず、23+ の主要 AI コーディングエージェントですぐに使えます。

---

## 9 つのコマンド早見表（主要 8 + 補助 1）

**覚え方**：新規 `init → do → done`、既存改修 `scan → add → do → done`（文書・ルールが乱れていれば先に `clean`）、仕様追加 `add`、バグ修正 `fix`、夜間自動実行 `dodo`、**迷ったら `/baili`**。

| コマンド | 役割 | 実行リズム |
| :--- | :--- | :--- |
| `/baili` | **統合ナビ**：`.baili/` とコード状況を確認し、進捗表示と次のコマンドを案内 | 読取専用 / 自然言語ルーティング |
| `/baili-init` | **新規開発**：合意するまで 1 問ずつ徹底ヒアリング（質問数制限なし）→ 計画合意 → `.baili/` と TODO を作成 | 合意後に作成 |
| `/baili-scan` | **既存改修**：既存リポジトリを読取専用で分析し、構造マップ・コマンド・注意点を整理 | 既存コード非変更 |
| `/baili-clean` | **文書・ルール整理（補助）**：複数人・複数 Agent で散乱した文書と競合 AI ルールを分類し、統合・退避・削除を提案 | **コード非変更・確認後に実行** |
| `/baili-add` | **仕様追加**：進行中タスクと共有契約への影響を確認 → 軽い確認 → 安全に割り込み追加 | 既存 ID を保持 |
| `/baili-do` | **段階実装**：縦切りスライスを 1 件実装し、証跡（Proof）付き 30 秒ブリーフを提出 | **1 件ごとに確認待ち** |
| `/baili-dodo` | **夜間モード**：ガードレール点検 → DAG 順に自動実行 → `[!]` 隔離 → 朝レポート | **無人連続実行** |
| `/baili-fix` | **バグ修正**：再現 → 根本原因と合意形成 → 最小修正 → **恒久的な再発防止策を必ず追加** | 合意後に修正・機械的チェック |
| `/baili-done` | **完了検収**：最終証跡 → 文書同期 → 引き継ぎ要約 → **確認後に Git コミット** | 自動 commit/push しない |

> **`/baili-do` と `/baili-dodo` の使い分け**：日中に 1 件ずつ確認しながら進めるときは `/baili-do`、TODO が確定していてガードレールもある状態でまとめて進めるときは `/baili-dodo`。

### オプション拡張スキル（任意導入・`.baili/` 非依存）

| コマンド | 役割 | 主な内容 |
| :--- | :--- | :--- |
| `/baili-ux` | **フロントエンド交互設計規約**：フレームワーク非依存の応答・フィードバック・監査ループ | 45° 対角テーマ切替、親子ツリーの折りたたみ、期間階層化＋スライドフィルタ＋タグ、カード／行ホバー縦ラインと即時マイクロフィードバック、IME 対応キーボード／タッチ（44px 以上）と 7 原則チェック |
| `/baili-taste` | **フロントエンド視覚審美＆脱 AI 感規約**：ゼロ記憶のテーマ推薦・素材トークン・自動視覚監査ゲート | プロジェクトを読み取り専用で分析し非 AI ブルー 8 プリセットから 1 つを推薦、OKLCH カスタム配色＋18 組 WCAG 検証生成器、ダークモード遮罩の白飛び防止、静的＋ヘッドレスブラウザ 1440/390/320 溢出・スクショ検証 |

---

## インストール

### 方法 1：おすすめ（AI エージェントに自然言語で依頼）

```text
このリポジトリのすべての skill をインストールしてください：https://github.com/bailicode/baili-skills
```

### 方法 2：npx 経由

```bash
npx -y skills add bailicode/baili-skills
# または GitHub から内蔵 CLI を直接実行（dsh / workbuddy を含む 23+ プラットフォーム対応）
npx -y github:bailicode/baili-skills add -a universal -g -f
```

### 方法 3：リポジトリをクローンして内蔵 CLI を使用（依存ゼロ、`dsh` / `workbuddy` を含む 23+ プラットフォーム対応）

```bash
git clone https://github.com/bailicode/baili-skills
cd baili-skills

# 検出されたプラットフォームとインストール先を確認
node bin/baili-skills.mjs list

# 主要 9 スキルをグローバルディレクトリ (~/.agents/skills/) にインストール
node bin/baili-skills.mjs add -a universal -g -f

# オプション拡張スキル baili-ux / baili-taste を追加導入（-s "*" で主要 + 拡張を全導入）
node bin/baili-skills.mjs add -a universal -g -f -s baili-ux
node bin/baili-skills.mjs add -a universal -g -f -s baili-taste
node bin/baili-skills.mjs add -a universal -g -f -s "*"

# 検出されたすべての Agent プラットフォームにインストール
node bin/baili-skills.mjs add --all -g -f

# 特定プロジェクトに一部のスキルのみインストール
node bin/baili-skills.mjs add -a universal -p ./my-project -s baili,baili-init,baili-dodo

# 本スイートのスキルのみ安全にアンインストール（他スキルには影響しません）
node bin/baili-skills.mjs remove -a universal -p ./my-project
```

> CLI 要件：Node.js 18+（外部依存ゼロ）。主要 9 スキルと `baili-ux` は純粋な Markdown で実行依存ゼロ、`baili-taste` は外部依存ゼロの Node.js 18+ スクリプトを同梱（ヘッドレスブラウザによるスクリーンショット監査時のみ任意で Playwright を使用）。

---

## 5 つのすぐ使えるシナリオカード

### シナリオ 1：新規プロジェクトをゼロから立ち上げる
```text
/baili-init シンプルなローカル家計簿ツールを作る
```
設計ツリーの分岐に沿って合意するまで 1 問ずつ徹底確認（質問数制限なし・各問に推奨案付き、「残りはベストプラクティスで」も可）、計画合意後に `/baili-do`（就寝前は `/baili-dodo`）。

### シナリオ 2：既存リポジトリを引き継ぐ
```text
/baili-scan
```
わかりやすい構造マップ、実行コマンド、注意点リストを取得したら、続けて `/baili-add <追加機能>`。

### シナリオ 3：開発途中で仕様を追加する
```text
/baili-add 月次 CSV エクスポート機能を追加
```
進行中タスクや共有契約への影響を確認し、追加方法（末尾追加 / 優先割り込み / Stage 0 契約先行）を合意して `TODO.md` に安全に追記します。

### シナリオ 4：夜間自動実行モード
```text
/baili-dodo
# 範囲指定も可能：
/baili-dodo T2-T6
```
事前にガードレールを確認し、非ブロッキングな判断は `.baili/DECISIONS.md` に記録して継続。要確認・高リスク項目のみ `[!]` に隔離し、翌朝 1 ページのレポートを提出します。

### シナリオ 5：散乱した文書・競合 AI ルールの整理（補助）
```text
/baili-clean
```
複数人・複数 Agent の編集で乱れたリポジトリを読取専用で点検・参照チェックし、4 段階の整理案を提示します。コードには一切触れず、合意後にルール統合・退避アーカイブ（AI 誤読防止の ignore 設定も選択可）・削除を実行します。

---

## 統一プロジェクトアーカイブ：`.baili/`（ローカル 4 ファイル）

本スイートを使う各プロジェクトは、ルートに `.baili/` ディレクトリを置きます：

| ファイル | 内容 |
| :--- | :--- |
| `.baili/PROJECT.md` | 目的、コアフロー、対象外（Out of Scope）、ガードレール段階（`light` / `strict`）、用語集 |
| `.baili/MAP.md` | ディレクトリ責務表、主要フロー、ユーザー視点の検証経路（Feature Map）、起動・ビルド・チェックコマンド、既知の注意点 |
| `.baili/TODO.md` | 縦切りタスクボード（`[ ]`/`[~]`/`[x]`/`[!]`、`自動`/`需确认`、出典、依存、Proof 基準） |
| `.baili/DECISIONS.md` | 技術決定、途中変更、夜間実行時の仮決定、バグ修正で追加した恒久ガードレール |

エントリ連携は非破壊方式です：既存の `CLAUDE.md` を優先して原地更新し、なければ既存の `AGENTS.md`、どちらもない場合のみ軽量な `AGENTS.md` を作成します。

---

## 2 段階ガードレールと 30 秒検収

- **`light`**：スクリプト・小規模ツール・プロトタイプ向け。重いテスト基盤は強制せず、実実行の証跡（Proof）提出を必須化。
- **`strict`**：Web・バックエンド・複数モジュール向け。T1 で単一コマンド `scripts/check` を構築し、0 error / 0 warning と実機証跡を必須化。

コードを全行読まなくても、確認するのは 3 点だけです：
1. ゲート／ビルドがグリーンか？
2. 実際に動かした証跡（タスク完了・修正後に UI／可視化結果が検証可能でスクリーンショット環境がある場合は最終状態のスクリーンショット添付を優先し、不可時は理由と実出力／アサーションを提示）があるか？
3. バグ修正後に再発防止策が残り、夜間の仮決定が `.baili/DECISIONS.md` に記録されているか？

---

## 検証・テスト

```bash
npm run validate    # 全 11 スキル（主要 9 + 拡張 2）の frontmatter・100 行以下・相対リンク・.baili/ 名を検証
npm run evals:check # 6 つの盲測振る舞い評価シナリオ構造と中性ディレクトリ名を検証
npm test            # 依存ゼロの node:test スイートを実行
npm run skills:list # スキルと検出済み Agent を表示
```

## 参考・謝辞

本スイートの設計・ワークフローは、以下の 2 つの優れたオープンソースプロジェクトから大きな着想を得ています。作者の皆さまに深く感謝いたします：

- **[`cursor/plugins` — `pstack/skills`](https://github.com/cursor/plugins/tree/main/pstack/skills)**（Lauren Tan / `@poteto`）：「まず深く設計してから速く進む」ガードレール思想、検証優先のレビュー（*Review Proof, Not Code*）、繰り返すミスを型・Lint・テストなどの構造的チェックへ昇華する仕組み（`/correct` など）、アーキテクチャ先行（`/architect`、`/how`）、および夜間契約（Overnight Contract）の考え方。
- **[`mattpocock/skills`](https://github.com/mattpocock/skills)**（Matt Pocock）：1 問ずつ要件を掘り下げるヒアリング（`grill-me` / `grill-with-docs`）、非破壊な `CLAUDE.md` / `AGENTS.md` セットアップ（`setup-matt-pocock-skills`）、ドメイン用語集と軽量 ADR、縦切りスライスでのタスク分割（`to-issues`）、および既存コードベースの俯瞰マップ（`zoom-out`）。

`baili-skills` は、これらのエッセンスを 9 つの覚えやすいコマンド（主要 8 + 補助 1）とローカルの `.baili/` ディレクトリに統合し、初心者から日常の開発者まで迷わず導入できるようにまとめたものです。

## License

MIT © 2026 百里 (bailicode). 詳細は [LICENSE](./LICENSE) をご覧ください。
