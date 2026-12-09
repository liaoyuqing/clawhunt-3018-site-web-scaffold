# CI run 记录（真实执行）

工作流 `.github/workflows/ci.yml`，三个 job 并行，全部 `success`。

| 项 | 值 |
| --- | --- |
| 仓库 | https://github.com/liaoyuqing/clawhunt-3018-site-web-scaffold |
| run 页面 | https://github.com/liaoyuqing/clawhunt-3018-site-web-scaffold/actions/runs/48345420926 |
| run_id | 48345420926 |
| 触发 | push 到 main，commit `35013795975620b0b31053ee6ee18a5e0aab0e28` |
| 开始 / 结束 | 2026-12-09T16:09:29Z / 2026-12-09T16:10:18Z（49s） |
| 整体结论 | success |

## 三个 job

| job | 结论 | 耗时 | 步骤（全部 success） |
| --- | --- | --- | --- |
| lint | success | 43s | checkout → setup-node → install → eslint → typecheck |
| test | success | 40s | checkout → setup-node → install → vitest |
| build | success | 44s | checkout → setup-node → install → next build → 断言构建产物包含 11 条路由 → 断言缺失环境变量时构建失败 |

## 日志关键行（原始日志见 `reports/ci/`）

| job | 关键行 |
| --- | --- |
| lint | `✔ No ESLint warnings or errors` |
| test | `Test Files  5 passed (5)` / `Tests  29 passed (29)` |
| build | `✓ Compiled successfully` / `Generating static pages (0/18)` / `[assert-build] 结论 PASS：11 条路由全部出现在构建产物中` / `[ac3] EXIT=1`（缺变量步骤按预期使构建失败） |

## 复现

```bash
gh run list --repo liaoyuqing/clawhunt-3018-site-web-scaffold
gh run view 48345420926 --log
```

## 已知告警

run 页面有 3 条 annotation 级 warning：`actions/checkout@v4` 与 `actions/setup-node@v4` 声明的是 Node 20，
GitHub 托管 runner 已把它们强制跑在 Node 24 上并提示 Node 20 deprecated。这是 GitHub 对官方 action 版本
的迁移提示，不影响任何步骤结论（三个 job 仍全部 success），也不影响本项目自身使用的 Node 版本，
因为 `actions/setup-node` 的 `node-version: '20'` 仍然生效。
