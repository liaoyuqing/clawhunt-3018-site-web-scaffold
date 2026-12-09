# CI run 记录（真实执行）

工作流 `.github/workflows/ci.yml`，三个 job 并行，全部 `success`。下面两次 run 都是真实执行、都由本仓库 push 触发。

## 主 run（当前 HEAD）

| 项 | 值 |
| --- | --- |
| 仓库 | https://github.com/liaoyuqing/clawhunt-3018-site-web-scaffold |
| run 页面 | https://github.com/liaoyuqing/clawhunt-3018-site-web-scaffold/actions/runs/48350131421 |
| run_id | 48350131421 |
| 触发 | push 到 main，commit `1ad2cd864f7cd5d345e3a34617e4cf60d081db8f` |
| 开始 / 结束 | 2026-12-09T16:31:32Z / 2026-12-09T16:32:11Z（39s） |
| 整体结论 | success |

| job | 结论 | 步骤（全部 success） |
| --- | --- | --- |
| lint | success | checkout → setup-node → install → eslint → typecheck |
| test | success | checkout → setup-node → install → vitest |
| build | success | checkout → setup-node → install → next build → 断言构建产物含 11 条路由 → 断言缺失环境变量时构建失败 |

日志关键行（原始日志见 `reports/ci/`）：

| job | 关键行 |
| --- | --- |
| lint | `✔ No ESLint warnings or errors` |
| test | `Test Files  5 passed (5)` |
| build | `✓ Compiled successfully` / `Generating static pages (0/18)` / `[ac3] EXIT=1`（缺变量步骤按预期使构建失败即视为通过） |

## 首次 run（初始导入）

| 项 | 值 |
| --- | --- |
| run 页面 | https://github.com/liaoyuqing/clawhunt-3018-site-web-scaffold/actions/runs/48345420926 |
| run_id | 48345420926 |
| 触发 | push 到 main，commit `35013795975620b0b31053ee6ee18a5e0aab0e28` |
| 耗时 | 49s，整体 success（lint 43s / test 40s / build 44s） |

该次 run 的页面截图与三 job 原始日志同样保存在 `reports/ci/`（`ci-run.png`、`ci-job-*.log`）。

## 复现

```bash
gh run list --repo liaoyuqing/clawhunt-3018-site-web-scaffold
gh run view 48350131421 --log
```

## 已知告警

run 页面有 annotation 级 warning：`actions/checkout@v4` 与 `actions/setup-node@v4` 声明 Node 20，
GitHub 托管 runner 已把它们强制跑在 Node 24 上并提示 Node 20 deprecated。这是 GitHub 对官方 action 版本的
迁移提示，不影响任何步骤结论（三个 job 仍全部 success）；项目自身 `node-version: '20'` 的设置仍然生效。
