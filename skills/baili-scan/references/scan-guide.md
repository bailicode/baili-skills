# 老项目分技术栈扫描清单与地图规范

## 一、快速定位清单（按仓库类型）

| 技术栈 | 优先查看的配置 | 重点识别的入口/层级 | 运行与检查命令线索 |
| :--- | :--- | :--- | :--- |
| **Node / TS / Web** | `package.json`, `tsconfig.json`, `vite/next/nuxt.config.*` | `src/main.*`, `src/app/`, `pages/`, `routes/`, `api/`, `store/`, `components/` | `scripts.dev`, `build`, `test`, `lint`, `typecheck` |
| **Go** | `go.mod`, `Makefile`, `Dockerfile` | `cmd/*/main.go`, `internal/handler`, `internal/service`, `internal/repo`, `migrations/` | `go run`, `go build`, `go vet`, `go test ./...` |
| **Python** | `pyproject.toml`, `requirements*.txt`, `Makefile` | `main.py`, `app/`, `api/`, `models/`, `services/`, `tests/` | `pytest`, `ruff`, `mypy`, `uvicorn` / `flask` |
| **Rust** | `Cargo.toml` | `src/main.rs`, `src/lib.rs`, `crates/` | `cargo check`, `cargo test`, `cargo clippy` |
| **Monorepo / 全栈** | `pnpm-workspace.yaml`, `turbo.json`, `apps/`, `packages/` | 先画顶层子应用职责图，再分别标注各应用入口与共享包 | 根目录聚合脚本 + 各子包独立命令 |

## 二、常见隐形雷区检查项

扫描时顺手留意并写进 `.baili/MAP.md` 的「已知约束与雷区」：
1. **无测试 / 无 Lint / 无类型检查**：改完容易出现静默回归。
2. **超大文件或上帝模块**（如单文件上千行混合路由+SQL+UI）：改动前须先限定范围。
3. **环境变量与外部依赖**：检查 `.env.example`、`config.*`（**只记变量名，绝不读取或抄写 `.env` 里的真实密钥值**）。
4. **数据库迁移与状态文件**：本地 SQLite、ORM migration、持久化目录，避免误删数据。
5. **前后端/跨包共享契约**：共享 TypeScript 类型、OpenAPI、Protobuf、错误码约定。
6. **多包管理器混用**：同时存在 `package-lock.json`、`pnpm-lock.yaml` 或 `yarn.lock` 时标出真实主用工具。

## 三、`MAP.md` 写作 4 原则

1. **只写事实，不写猜测**：没验证过的启动命令注明“待实测”。
2. **面向人话，不堆噪音**：忽略 `node_modules`、`vendor`、`__pycache__`、`dist`、`.next` 等生成目录。
3. **保留定位线索**：每层点出 1~3 个关键文件路径，方便下次 `/baili-add` 或 `/baili-fix` 秒级定位。
4. **控制长度**：单份 `MAP.md` 保持在 80~150 行内，让人 1 分钟能扫完。
