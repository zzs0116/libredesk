# OKAI LibreDesk 工作记录

## 2026-12-02

- 核实 Railway 生产公开资产与上游 `v2.9.2` 官方 Docker 镜像一致。将公开 Fork 克隆到本地，从上游 `dcd62c9c` 创建 `okai/customizations`，保留 `origin` 和 `upstream`。
- 将访客评分卡、未读通知和会话摘要接入同一翻译。内置系统账号按身份显示「系统」，保留客服姓名。会话时间按组件语言显示。
- 使用独立 PostgreSQL、Redis 和虚构会话，完成 Linux Go 测试、1,089 项前端测试及 30 项浏览器回归。帮助中心语言回退的一项断言在官方基线同样失败。另在普通浏览器中验证匿名访客评分及刷新后恢复。
- 在同一套测试数据上往返切换官方和定制镜像，验证健康检查和已提交评分。没有新增数据库迁移。
- 补充本地配置、备份和日志的忽略规则。Docker 构建上下文只包含构建二进制和示例配置。
- 增加部署版本的对应源码入口。通过 `okai-v*-r*` 标签构建镜像，镜像携带源码提交及镜像摘要，供 Railway 定点部署。

### 发布候选

- 源码提交 `b3a8381f` 已推送到公开 Fork。`okai-v2.9.2-r2` 镜像构建通过。
- 镜像为 `ghcr.io/zzs0116/libredesk@sha256:044a4463e85a84de592534bb7f606442f40738d6d6f359f7d41ef589f40af237`。已按摘要匿名拉取，并在隔离库上验证启动、健康检查、中文评分文案和对应源码入口。加上源码入口后，1,089 项前端测试及 11 项嵌入式聊天测试再次通过。

### 生产上线

- 按用户决定，这次跳过备份。切换前 Railway 未列出数据库卷和附件卷备份，现有 PostgreSQL 镜像也不支持 Railway 时间点恢复。本次发布没有新增数据库迁移。
- Railway 现有 LibreDesk 服务已切换至上述固定摘要，部署状态为 `SUCCESS`。原域名、PostgreSQL、Redis 和附件挂载卷继续使用。
- 生产 `/health` 返回成功。中文语言包中的评分提示和系统标签已核实。管理端 7 个静态资源、访客组件 8 个静态资源及组件加载器与发布镜像逐字节一致，对应源码入口指向固定提交。评分提交交互在隔离环境验证，生产通过公开资源进行只读验收。
- 如需回退应用，恢复上一成功部署，或重新使用已核验的官方 `v2.9.2` 镜像摘要 `sha256:1c5a234b113b6fa7b4170219a4e1063d8a9e4a396d4811b2ea03fdfcd02c63de`，继续使用现有数据卷。
- 按用户决定，移除访客聊天组件 `frontend/apps/widget/src/layouts/MainLayout.vue` 底部的对应源码入口（保留管理端入口），待构建并发布新镜像到 Railway 生效。（Gemini）

## 2026-12-03

### `okai-v2.9.2-r3` 发布与上线

- 清理本地构建产物后通过全量前端单元测试（67 个测试文件 / 1,089 项测试）与 `vite build --mode widget` 构建校验，将 `MainLayout.vue` 改动提交至 `okai/customizations`（提交 `74f28f77`）并推送标签 `okai-v2.9.2-r3` 至 `origin`（`zzs0116/libredesk`）。（Gemini）
- GitHub Actions（`OKAI release image`，Run `47062861537`）构建并推送 Linux 镜像成功，固定摘要为 `ghcr.io/zzs0116/libredesk@sha256:41b521da110f811822cc06b873722700e09c6fe3ca7298e986eca1c5e54b2e77`。（Gemini）
- 经用户确认后，将 Railway 生产 `libredesk` 服务（`support.ok-ai.im`）切换至上述 `r3` 固定摘要并触发部署（Deployment `a6b49424-d478-4de6-81d4-2f3b00bae8ad`，状态 `SUCCESS`）；原有域名、PostgreSQL、Redis 与附件挂载卷不变。（Gemini）
- 线上验收通过：`https://support.ok-ai.im/health` 返回 `{"status":"success","data":true}`；访客组件（`https://support.ok-ai.im/widget?inbox_id=bd10ef8b-1ea1-4bc7-bac6-fec4411c7fd8&lang=zh-CN`）及 `shop.ok-ai.im` 桌面端/移动端内嵌聊天窗底部均已移除「源代码」链接（DOM 无 GitHub 源码外链）。（Gemini）

## 2026-12-04

### 宿主主题实时联动（`setTheme`）

- 在 `static/widget.js`、`frontend/apps/widget/src/store/widget.js`、`main.js`、`App.vue` 仿照 `setLanguage` 增加 `theme` 初始配置参数与 `setTheme('light' | 'dark' | 'system')` 接口：宿主站点切换主题时实时更新启动器徽标/底色并通过 `SET_THEME` 消息同步切换 iframe 聊天窗深浅色（保留默认跟随收件箱配置行为）。补充 `widget.test.js` 主题联动单测，75 个测试文件 / 1,145 项测试通过。（Gemini）
- 提交 `c562f6ce` 并推送标签 `okai-v2.10.0-r2` 至 `origin`（`zzs0116/libredesk`），GitHub Actions（Run `47163299081`）构建成功，固定摘要为 `ghcr.io/zzs0116/libredesk@sha256:bd3ddab3363165c7a2fc8d05f635543a573d82ad89166dbac0e4340b2a696fa9`。（Gemini）
- 经用户确认后将 Railway 生产 `libredesk` 服务（`support.ok-ai.im`）切换至上述固定摘要（Deployment `f2653d36-fc0b-42b0-809d-21ff56bf2dd9`，状态 `SUCCESS`）；生产 `/health` 与 `/widget.js`（含 `SET_THEME`）核验通过。（Gemini）

### 主动消息与未读回复浮窗反色高对比适配

- 在 `static/widget.js` 新增原生深浅色反色色板（`PREVIEW_THEMES`）与 `isDarkTheme()` / `previewTheme()` / `applyPreviewTheme()`：浅色页面下主动消息弹窗与客服未读回复浮窗统一呈现深色卡片（`#131413` 黑底浅字 + 细边框），深色页面下呈现浅色卡片（`#fdfdfd` 白底黑字 + 细边框），与启动器保持一致的反差视觉；外侧「全部关闭」按钮独立按页面底色使用 `--page-muted` 保证可读性；宿主调用 `setTheme()` 或系统深浅色切换时原位更新浮窗样式而不重建 Shadow DOM、不重复触发弹跳入场动画。（Gemini）
- 同步调整管理后台实时预览组件 `frontend/apps/main/src/features/admin/inbox/LivechatWidgetPreview.vue` 的主动消息预览卡片为反色样式（`:class="isDark ? 'light' : 'dark'"`）。（Gemini）
- 在 `frontend/apps/widget/src/widget.test.js` 补充主动消息弹窗与未读回复浮窗反色渲染、原位切换及签名去重单测，重编 `static/widget.min.js`，全量前端测试 75 文件 / 1,146 项通过，`vite build --mode main`（7.99s）与 `vite build --mode widget`（2.30s）均构建通过。（Gemini）
- 提交 `a03c94c4` 并推送标签 `okai-v2.10.0-r3` 至 `origin`（`zzs0116/libredesk`），GitHub Actions（`OKAI release image`，Run `47304260627`，耗时 2m12s）构建并推送 Linux 镜像成功，固定摘要为 `ghcr.io/zzs0116/libredesk@sha256:52662c93f1ea18b9591e69b1a9a66d8c89c1e38c0872230e6cf8f844f1fd63ac`。（Gemini）
- 将 Railway 生产 `libredesk` 服务（`support.ok-ai.im`）切换至上述固定摘要并触发部署（Deployment `0cab55fb-4f6f-4c8d-995c-49536f33c67b`，状态 `SUCCESS`）；线上只读验收通过：`/health` 返回 `{"status":"success","data":true}`，`/widget.js` 已生效并包含 `applyPreviewTheme`、`--page-muted` 与反色深浅色板。如需回退，可切回上一版 `okai-v2.10.0-r2` 固定摘要 `sha256:bd3ddab3363165c7a2fc8d05f635543a573d82ad89166dbac0e4340b2a696fa9`。（Gemini）

### `okai-v2.9.2-r4` 全链路汉化发布与上线

- 语言包与门禁：新增 `scripts/check-i18n.mjs` 自动化校验门禁；将 `i18n/zh-CN.json` 从 1,089 条补齐并精校至 1,910 条（与 `i18n/en-US.json` 100% 键对齐，补齐 749 条缺失词条、3 个 Go 幽灵 key 及 70 条前后端新增提取 key），统一术语（`Snoozed` →「稍后处理」、`Conversation` →「会话」、`Tag` →「标签」等），删除废弃 key `admin.inbox.fromNameTemplate.variables`，修复复数与占位符问题，`node scripts/check-i18n.mjs` 0 缺失、0 异常。（Gemini 4 Hydrogen High）
- 前端本地化与硬编码清理：新增 `frontend/shared-ui/utils/locale.js`、`emojiPickerLocale.js` 与 `frontend/apps/main/src/utils/localizedDefaults.js`；改造 `datetime.js`、`sla.js`、`DaySeparator.vue`、`useBusinessHours.js`、管理端 11 处 `date-fns` 与 `OverviewView.vue` 数字格式接入中文 locale；为 4 处日历与 3 处表情选择器补齐中文配置；内置状态/优先级在工作台全链路实现展示层中文映射（底层英文值与 DB 保持不变）；同步设置 `document.documentElement.lang`；清理访客可见面（`PoweredBy.vue`、`widget/index.html`、`static/widget.js` 及重编 `static/widget.min.js`）的 `libredesk` 品牌残留并提取前端硬编码英文。（Gemini 4 Hydrogen High）
- 后端文案、邮件模板与存量模板清单：改造 `internal/conversation/message.go` 11 种会话活动灰条与 CSAT 摘要、13 处面向用户 API 错误提示、3 个系统认证邮件模板（`static/email-templates/{base,reset-password,welcome}.html`）及邮件主题接入 Go `i18n`，清理访客 Web 模板品牌残留；新建 `docs/email-templates-zh-cn.md` 交付生产库 8 条通知邮件模板中文对照清单（不新增破坏性 DB 迁移）。（Gemini 4 Hydrogen High）
- 本地验收：`node scripts/check-i18n.mjs` 通过（1910/1910）；前端 Vitest 70 文件 / 1,104 项单测全部通过（含新增中文行为单测）；`build:main`（9.39s）、`build:widget`（2.46s）、`build:widget-loader`（28.9kb）全部通过；Go `cmd`、`internal/inbox/channel/email`、`internal/conversation`、`internal/template`、`internal/user`、`internal/helpcenter` 全部通过（DB 集成测试在无本地 Postgres 127.0.0.1:5433 时按设计 SKIP）。（Gemini 4 Hydrogen High / Gemini 4 Neon High）
- 发布与上线：清理本地构建产物后提交至 `okai/customizations`（提交 `698c0523`）并推送标签 `okai-v2.9.2-r4` 至 `origin`（`zzs0116/libredesk`）；GitHub Actions（`OKAI release image`，Run `47110157538`）构建并推送 Linux 镜像成功，固定摘要为 `ghcr.io/zzs0116/libredesk@sha256:34dcf8132c7f4796d2ef1118acdf39bd0739763b5468b971aab69d89a5502432`。（Gemini 4 Neon High）
- 生产切换与验收：将 Railway 生产 `libredesk` 服务（`support.ok-ai.im`）切换至上述 `r4` 固定摘要并触发部署（Deployment `9fce2945-e764-4cfc-a2de-f6877f6190cf`，状态 `SUCCESS`）；原有域名、PostgreSQL、Redis 与附件挂载卷不变。线上验收通过：`/health` 返回 `{"status":"success","data":true}`；`/api/v1/lang/zh-CN` 返回 1,910 条完整中文词条（核实 `globals.terms.snoozed="稍后处理"`、`welcomeToLibredesk="欢迎使用 OKAI 客服"`、`conversation.activity.selfAssign`、`widget.searchArticles`、`email.resetPassword.subject` 均生效且废弃键已移除）；`/widget` 标题为「在线客服」，`/widget.js` 正常返回且无 `libredesk` 标题硬编码。如需回退，可切回上一版 `r3` 固定摘要 `sha256:41b521da110f811822cc06b873722700e09c6fe3ca7298e986eca1c5e54b2e77`。（Gemini 4 Neon High）

## 2026-12-04

### `okai-v2.10.0-r1` 安全更新发布与上线

- 无损合并上游 `v2.10.0` 到 `okai/customizations`（提交 `c91ee51a`）：完整合入帮助中心自定义代码会话隔离（PR #792）、OIDC 邮箱验证默认强制校验（PR #789）、禁用客服阻断分配与通知（PR #825）、离开/重分配禁止配置（PR #705）、Webhook 自动重试（PR #760）、客户端真实 IP 头适配 Railway（PR #810）、基础镜像升级 `alpine:3.24`（PR #857）、`go-jose/v4@4.1.6`、`follow-redirects@1.16.2`、`prosemirror-view@1.42.9` CJK IME 重复输入修复、PDF 会话导出、系统主题及 `v2.10.0-rc.1~rc.3` 三个官方数据库迁移；同时 100% 保留全部 OKAI 二开与本地化改动（修复了 `DateFilterValue.vue`、`useConversationCommands.js`、`ComboBox.vue` 冲突与 `cmd/init_test.go` 签名适配）。（Gemini 4 Hydrogen High）
- 语言包对齐与增量汉化：`i18n/en-US.json` 与 `i18n/zh-CN.json` 合并后均为 1,929 条（以 `v2.10.0` 为基线叠加全部 76 条 OKAI 自定义 key 与 2 条历史缺漏静态 key，以 OKAI 精校中文为底板补齐 `v2.10.0` 新增 19 条中文译文并移除 2 条零引用废弃 key）。（Gemini 4 Hydrogen High）
- 本地验收：`node scripts/check-i18n.mjs` 退出码 0（1,929/1,929，全仓 1,742 个静态引用 0 缺失）；前端 Vitest 75 文件 / 1,144 项测试全绿；`vite build --mode main`（8.74s）、`vite build --mode widget`（2.65s）、`esbuild widget-loader`（28.9kb）全绿；`go build -buildvcs=false ./...` 与 Go 核心/安全/端口包（`cmd`、`internal/auth`、`internal/webhook`、`internal/ai`、`internal/aiagent`、`internal/ratelimit`、`internal/whatsapp`、`internal/ws` 及 31 个非 DB 包）全绿。（Gemini 4 Hydrogen High / Gemini 4 Neon High）
- 构建与上线：推送标签 `okai-v2.10.0-r1` 至 `origin`（`zzs0116/libredesk`），GitHub Actions（`OKAI release image`，Run `47149400360`，耗时 2m0s）构建并推送 Linux 镜像成功，固定摘要为 `ghcr.io/zzs0116/libredesk@sha256:6f0050d3bd66f36b831d4b7921afb9b9e4c3d6c26e5ebf3e772d38a63e0d2dfb`。（Gemini 4 Neon High）
- 生产切换与验收：将 Railway 生产 `libredesk` 服务（`support.ok-ai.im`）切换至上述固定摘要并触发部署（Deployment `46229865-89cd-4c78-ad33-171815ddd819`，状态 `SUCCESS`）。启动日志确认 `v2.10.0-rc.1`、`v2.10.0-rc.2`、`v2.10.0-rc.3` 三个迁移顺利执行完成（`upgrade complete`）并加载 `zh-CN` 语言包。线上验收通过：`/health` 返回 `{"status":"success","data":true}`；`/api/v1/lang/zh-CN` 返回 1,929 条完整中文词条（核实 `globals.terms.snoozed="稍后处理"`、`welcomeToLibredesk="欢迎使用 OKAI 客服"`、`conversation.activity.selfAssign` 及 `v2.10.0` 新增的 `auth.oidcEmailNotVerified`、`admin.general.blockAssignAwayReassigning`、`admin.team.skipOfflineAgents`、`command.switchToSystemTheme` 均已生效）；`/widget` 标题为「在线客服」且无 GitHub 源码外链，`/widget.js` 正常返回。（Gemini 4 Neon High）
