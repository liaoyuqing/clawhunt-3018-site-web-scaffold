# CI run 记录（真实执行）

工作流 `.github/workflows/ci.yml`，三个 job 并行。push / PR 到 main 即触发；本仓库历次 run 全部 `success`。

## 本目录文件对应关系

| 文件 | 内容 |
| --- | --- |
| `ci-job-lint.log` / `ci-job-test.log` / `ci-job-build.log` | run 48355849130 三个 job 的完整原始日志 |
| `ci-run-48358969760.png` | run 48358969760（commit `68f1593`）页面截图 |
| `ci-run-48350131421.png` | run 48350131421（commit `1ad2cd8`）页面截图 |
| `ci-run-48345420926.png` | run 48345420926（commit `3501379`）页面截图 |
| `ci-run-summary.log` | 脚本抓取的 run 元数据与 job 结论表 |

> 说明：每次 push 都会产生新的 run，因此「记录某次 run 的提交」必然晚于该 run 本身；本目录固定记录 run 48355849130 的 job 日志，并为另外三次 run 保存页面截图。之后任何 push 触发的仍是同一 workflow、同样的三个 job，可在 Actions 页面直接查看。

## run 48358969760（页面截图所对应，commit 68f1593）

| 项 | 值 |
| --- | --- |
| run 页面 | https://github.com/liaoyuqing/clawhunt-3018-site-web-scaffold/actions/runs/48358969760 |
| 触发 | push 到 main |
| 开始 / 结束 | 2026-12-09T17:13:33Z / 17:14:17Z（44s） |
| 整体结论 | success（lint 27s / test 23s / build 40s） |

## run 48355849130（job 日志所对应）

| job | 结论 | 步骤（全部 success） |
| --- | --- | --- |
| lint | success | checkout → setup-node → install → eslint → typecheck |
| test | success | checkout → setup-node → install → vitest |
| build | success | checkout → setup-node → install → next build → 断言产物含 11 条路由 → 断言缺变量时构建失败 |

日志关键行：

| job | 关键行 |
| --- | --- |
| lint | `✔ No ESLint warnings or errors` |
| test | `Test Files  5 passed (5)` / `Tests  29 passed (29)` |
| build | `✓ Compiled successfully`、`[assert-build] prerender 路由总数: 15`、`[assert-build] 结论 PASS：11 条路由全部出现在构建产物中`、`[ac3] EXIT=1` |

## 取证时点已确认的 run（截至 2026-12-09T17:15Z）

| run_id | commit | 耗时 | 结论 |
| --- | --- | --- | --- |
| 48345420926 | `3501379` | 49s | success |
| 48350131421 | `1ad2cd8` | 39s | success |
| 48355849130 | `b1040f7` | 48s | success |
| 48358969760 | `68f1593` | 44s | success |

## 复现

```bash
gh run list --repo liaoyuqing/clawhunt-3018-site-web-scaffold
gh run view 48358969760 --log
```

## 已知告警

每次 run 页面都有 3 条 annotation 级 warning：`actions/checkout@v4` 与 `actions/setup-node@v4` 声明 Node 20，
GitHub 托管 runner 已把它们强制跑在 Node 24 上并提示 Node 20 deprecated。这是 GitHub 对官方 action 版本的
迁移提示，不影响任何步骤结论（三 job 仍全 success）；项目自身 `node-version: '20'` 设置仍然生效。
