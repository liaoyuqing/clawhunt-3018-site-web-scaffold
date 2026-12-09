# reports/ · 验收证据与复现步骤

本目录是工单验收证据的落盘位置，全部由仓库内脚本生成，不是手工誊写。

## 一条命令复现全部

```bash
npm ci
node scripts/run-all-evidence.mjs    # 依次跑 AC1 构建/路由/截图、AC2 HAR、AC3 缺变量构建
```

输出：`ac1-build.log`、`ac1-routes.log`、`ac1-screenshots.log`、`ac2-capture.log`、`ac2-har-check.log`、
`ac3-build-without-env.log`、`summary.json`，以及 `screenshots/`、`har/` 两个目录。

## AC1 · 构建成功且 11 条路由可访问（附截图）

| 项 | 命令 | 产物 |
| --- | --- | --- |
| 生产构建 | `NEXT_PUBLIC_SITE_API_BASE=… npm run build` | `ac1-build.log` |
| 路由可访问 | `npm start` 后执行 `node scripts/verify-routes.mjs` | `ac1-routes.log` |
| 占位页截图 | `node scripts/screenshots.mjs` | `screenshots/*.png` 与 `screenshots/index.json` |

`verify-routes.mjs` 逐条打印 HTTP 状态、期望状态、页面 H1 与 `<title>`，最后给出 PASS/FAIL 结论。
`screenshots/index.json` 记录每张图的路径、视口 1360×900、字节数与当时的 H1，便于把截图与路由一一对应。

## AC2 · 打开占位页无境外域名请求（附 HAR）

| 项 | 命令 | 产物 |
| --- | --- | --- |
| 录制 HAR | `node scripts/capture-har.mjs` | `har/har-<route>.har`（12 个）与 `har/hosts-summary.json` |
| 校验 host | `node scripts/validate-har.mjs` | `har/har-check.json` |

录制方式：Playwright `context.recordHar`（`content: 'omit'`，保留请求/响应头与 URL，不内嵌响应体），
每个路由一个独立 context，`waitUntil: 'networkidle'` 后再等 200ms 关闭，确保客户端请求被完整记录。

校验规则（`validate-har.mjs`）：读取 `har/*.har`，把每条 `log.entries[].request.url` 解析成 URL，
host 必须属于 `{127.0.0.1, localhost}`，协议只允许 http/https/data/blob/about。任何一条越界即
以 `EXIT=1` 结束并在 stderr 逐条列出越界的文件与 URL。

为什么 HAR 里会出现 `127.0.0.1:3211`：`/events` 与 `/visit` 按需求在客户端请求站点接口，取证时用
`scripts/mock-site-api.mjs` 把 `content/mock/*.json` 暴露成本地接口桩，因此请求只落在本地回环地址。
这正是验收标准 2 要证明的：页面没有任何指向境外的请求。

## AC3 · 缺 NEXT_PUBLIC_SITE_API_BASE 时构建失败且报错含变量名

```bash
node scripts/check-build-fails-without-env.mjs
```

脚本先 `delete process.env.NEXT_PUBLIC_SITE_API_BASE`，再以子进程执行 `next build`，断言三件事：
退出码非 0、输出含 `NEXT_PUBLIC_SITE_API_BASE`、输出含标记「构建中止」。日志见
`ac3-build-without-env.log`（首行记录命令、退出码、耗时）。

## AC4 · CI 三个 job

`.github/workflows/ci.yml` 定义 `lint`（ESLint + typecheck）、`test`（Vitest）、`build`（next build 加
路由断言与缺变量断言）。真实 run 记录见仓库根目录 `CI-RUN.md`（含 Actions 运行链接与 `gh run view` 输出）。

## summary.json

`summary.json` 是 AC → 命令 → 退出码 → 日志文件的机器可读汇总，字段形如：

```json
{ "capturedAt": "ISO 时间", "node": "v20.x", 
  "criteria": [ { "ac": "AC1", "name": "npm run build", "exit": 0, "log": "reports/ac1-build.log" } ],
  "allPassed": true }
```
