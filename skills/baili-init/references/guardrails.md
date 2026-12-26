# 两档自适应护栏（`light` / `strict`）与门禁样例

核心原则：**把规则压到机器能自动检查的底层，不靠长篇文字提醒模型“下次注意”**。

## 一、档位选择标准

| 判断维度 | 推荐 `light`（轻量版） | 推荐 `strict`（完整护栏版） |
| :--- | :--- | :--- |
| 项目类型 | 一次性脚本、小工具、Demo 原型、纯静态展示页 | Web 应用、后端 API、全栈项目、多人或长期维护仓库 |
| 核心风险 | 跑不对一眼可见、易重做 | 涉及资金/数据持久化/权限并发/跨层模块耦合 |
| 门禁要求 | 不强行装测试框架，沿用现有运行/构建命令 | `T1` 先搭一键 `scripts/check`（类型 + Lint + 边界 + 测试） |
| 验收 Proof | 真实运行输出 / 页面截图（涉及 UI/可视化且环境支持时优先附最终运行态截图），确认核心流程走通 | `check` 0 error 0 warning + 真实运行时/浏览器/HTTP 断言（涉及 UI/可视化且环境支持时优先附最终运行态截图） |
| 修 Bug 护栏 | 至少补输入校验、复现断言脚本或全局样式约束 | 强制补自动化回归测试 / Lint 规则 / 强类型契约 |

> **平滑升级**：在 `light` 项目中，用户随时说“升级为完整护栏版”，即可更新 `.baili/PROJECT.md` 的档位字段、新增一键 `scripts/check` 并记录到 `.baili/DECISIONS.md`。

---

## 二、`strict` 一键门禁样例（按语言选用）

### 1. Node.js / TypeScript (`scripts/check.ps1` 或 `scripts/check.sh`)

```powershell
$ErrorActionPreference = "Stop"
Write-Host "==> [1/3] Typecheck" -ForegroundColor Cyan
npm run typecheck; if ($LASTEXITCODE -ne 0) { throw "typecheck failed" }
Write-Host "==> [2/3] Lint" -ForegroundColor Cyan
npm run lint; if ($LASTEXITCODE -ne 0) { throw "lint failed" }
Write-Host "==> [3/3] Tests" -ForegroundColor Cyan
npm test; if ($LASTEXITCODE -ne 0) { throw "tests failed" }
Write-Host "ALL CHECKS PASSED" -ForegroundColor Green
```

### 2. Go (`scripts/check.sh`)

```bash
#!/usr/bin/env bash
set -euo pipefail
echo "==> [1/3] Boundary check"
if grep -rn 'gorm\.io/gorm' internal/handler/ 2>/dev/null; then
  echo "ERROR: handler must not import gorm directly"; exit 1
fi
echo "==> [2/3] go vet"
go vet ./...
echo "==> [3/3] go test"
go test -race -count=1 ./...
echo "ALL CHECKS PASSED"
```

### 3. Python (`scripts/check.sh`)

```bash
#!/usr/bin/env bash
set -euo pipefail
echo "==> [1/2] Lint / Static check"
ruff check .
echo "==> [2/2] Tests"
pytest -q
echo "ALL CHECKS PASSED"
```

## 三、门禁铁律

1. 任何情况下**禁止**为了跑通门禁而删除已有测试、吞掉异常、或随意添加 `eslint-disable` / `@ts-ignore` / `# noqa`。
2. `strict` 项目在启动 `/baili-dodo` 过夜连跑前，必须确认一键 `check` 命令可用且当前基准态可通过。
