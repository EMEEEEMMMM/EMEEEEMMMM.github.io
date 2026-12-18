# 博客统计、登录和评论

Hugo 继续发布到 GitHub Pages。Cloudflare Worker 读写 D1，Auth0 的托管登录页负责注册、密码和第三方授权。博客只接收登录结果。

日常发文时，把 `content/posts/<文章目录>/index.md` 和配图提交并推送到 `main` 即可。确认文章已到发布日期且不是草稿。GitHub Actions 会自动构建博客并更新文章索引，无需提交 `public/` 或重新部署 Worker。

## 在本机试用

在项目根目录使用 Node.js 22.19+（推荐 24）和 Hugo Extended 0.157.0。首次安装运行 `npm ci`。

| 命令 | 用途 |
| --- | --- |
| `npm run demo` | 打开独立 Chrome 窗口演示完整流程。用户名和 Google 模拟读者，GitHub 模拟博主。使用临时本地 D1 和测试签发的身份，关窗清空，不用输入任何密码。 |
| `npm run dev` | 启动 Hugo 和 Wrangler，浏览 `http://localhost:1313/`。数据存在本地 `community/.wrangler/`；默认可统计、读取评论，接入真实 Auth0 后开放互动。 |
| `npm run check`、`npm test` | 检查前后端类型，在本地 Workers 运行时验证迁移、计数、权限和审核。 |
| `npm run test:browser` | 用 Chromium 验证构建后的博客和真实 SDK；使用本地测试身份。首次缺浏览器时运行 `npx playwright install chromium`。 |
| `npm run build:api` | 打包 Worker 并检查绑定，不会发布。 |

演示默认使用已安装的 Chrome；只有 Edge 时可在 PowerShell 中先执行 `$env:BLOG_BROWSER = 'msedge'`。

## 上线

### 当前博客的登录配置

本博客已在 `bear-blog.jp.auth0.com` 建立 **Bear Blog**（SPA）、**Bear Blog Community**（API）和 **Bear-Blog-Readers**（用户名密码用户库）。已有这些资源时无需再次创建。`npm run dev` 使用本地 D1 和真实 Auth0，`npm run demo` 使用模拟身份。

1. 在 `http://localhost:1313/` 点击 **Sign in → Create account**，注册自己的博客账号。Auth0 控制台账号和博客读者账号是分开的。核对 **User Management → Users** 中该账号的 User ID，填写到本地 `community/.dev.vars` 和 `community/wrangler.production.jsonc` 的 `ADMIN_SUB`，重启本地服务验证博主权限。
2. [GitHub OAuth App](https://github.com/settings/applications/new)：名称填 `Bear Blog`，Homepage URL 填 `https://emeeeemmmm.github.io/`，Authorization callback URL 填 `https://bear-blog.jp.auth0.com/login/callback`。
3. [Google Auth Platform](https://console.cloud.google.com/auth/clients)：创建 **Web application** 类型的客户端，Authorized JavaScript origins 填 `https://bear-blog.jp.auth0.com`，Authorized redirect URIs 填 `https://bear-blog.jp.auth0.com/login/callback`。
4. 在 [Auth0 控制台](https://manage.auth0.com/) → **Authentication → Social** 分别打开 `github` 和 `google-oauth2`，将对应平台的 Client ID 和 Client Secret 直接填入相应连接并保存。确认 **Applications** 中启用了 **Bear Blog**。这些是第三方连接的配置，不是 Worker 的 SPA Client ID。
5. 在本地验证两个第三方账号都能返回原文。正式发布前使用自己的 OAuth 客户端替换 Auth0 测试配置，随后按第 2、3 节更新 Worker 和 GitHub Pages。

### 1. 设置 Auth0

可以先跳到第 2 步发布统计。之后再填写生产配置里的 `AUTH0_DOMAIN`、`AUTH0_CLIENT_ID` 和 `ADMIN_SUB`，重新部署 Worker。

1. 在 [Auth0 Dashboard](https://manage.auth0.com/) 创建 **Single Page Application**，使用 **Universal Login**。记下 Domain（如 `example.us.auth0.com`）和公开的 Client ID。SPA 使用 Authorization Code + PKCE，Token Endpoint Authentication Method 选 `None`。
2. 在应用设置里填写下表。回调和登出地址末尾的 `/` 要保留。如需本地联调，在同一配置项里用逗号追加本机地址。

   | 配置项 | 线上 | 本地（可选） |
   | --- | --- | --- |
   | Allowed Callback URLs | `https://emeeeemmmm.github.io/` | `http://localhost:1313/` |
   | Allowed Logout URLs | `https://emeeeemmmm.github.io/` | `http://localhost:1313/` |
   | Allowed Web Origins | `https://emeeeemmmm.github.io` | `http://localhost:1313` |
   | Allowed Origins (CORS) | `https://emeeeemmmm.github.io` | `http://localhost:1313` |

3. 在 **Applications → APIs** 创建自定义 API，Identifier 精确填 `https://emeeeemmmm.github.io/community`，签名算法选 **RS256**。使用 Auth0 默认令牌配置，为这个 SPA 开放该 API 的用户访问。Identifier 是令牌的受众标识，和 Worker 地址可以不同。
4. 在 **Authentication → Database** 给此应用启用一个密码数据库，打开 [Flexible Identifiers → Attributes](https://auth0.com/docs/authenticate/database-connections/activate-and-configure-attributes-for-flexible-identifiers)。只打开旧版 Require Username 仍可能要求邮箱。
   - **Username**：用作登录标识，Allow Signup 为 **Required**，Require on user profile 开启。
   - **Email**：Allow Signup 为 **Optional**，Require on user profile 关闭。不设置必须通过邮箱验证才能登录的规则。注册时留空邮箱也应能完成。
   - 启用密码和公开注册。在托管页测试一次空邮箱注册。邮箱找回需要账户有可用邮箱并配置[正式发信服务](https://auth0.com/docs/customize/email/smtp-email-providers)。
5. 在 **Authentication → Social** 分别连接 [Google](https://auth0.com/docs/authenticate/identity-providers/social-identity-providers/google) 和 [GitHub](https://auth0.com/docs/authenticate/identity-providers/social-identity-providers/github)，保留默认连接名 `google-oauth2`、`github`，都要在 Applications 中启用该 SPA。两个平台的回调填 **`https://你的Auth0域名/login/callback`**。Google 面向外部读者时需发布到生产状态。两个平台的 Client Secret 只填在 Auth0 控制台。
6. 在 **User Management → Users** 找到自己的 **User ID**（如 `github|…` 或 `auth0|…`），用于指定博主。可以先用下面的本地配置登录一次，再复制 ID。博主权限由 Worker 校验，和注册顺序、昵称、邮箱无关。

本地使用真实账号时，在 `community/.dev.vars` 配置以下值，再运行 `npm run dev`。这个文件不进 Git。

```dotenv
AUTH0_DOMAIN="你的Auth0域名"
AUTH0_CLIENT_ID="你的SPA公开ClientID"
ADMIN_SUB="你的Auth0用户ID"
MODERATE_COMMENTS="false"
```

### 2. 创建 D1 并部署 Worker

本博客已创建 `myblog-community` 数据库和同名 Worker。本机已有 `community/wrangler.production.jsonc` 时，修改其中的 Auth0 配置后直接运行 `npm run deploy:api`。切勿将生产配置提交到 Git。

全新环境从根目录执行：

```powershell
npx wrangler login
npx wrangler d1 create myblog-community --no-update-config
npm run setup:api
npm run deploy:api
```

- 已有数据库时跳过创建，使用 `npx wrangler d1 list` 查询对应 UUID。`setup:api` 询问 D1 的 `database_id` 和上一步的公开标识，生成本机的 `community/wrangler.production.jsonc`。再次配置直接编辑该文件。不要填写账号密码、API Token 或 Client Secret。
- `deploy:api` 先应用远程迁移，再部署 Worker。记录输出的根地址，例如 `https://myblog-community.<子域>.workers.dev`。以后更新后端也用此命令。
- `MODERATE_COMMENTS` 为字符串 `"true"` 时，普通读者的新评论需经博主发布才公开。请先配好 `ADMIN_SUB` 再开启。

### 3. 接入 GitHub Pages

1. 原仓库 `EMEEEEMMMM/EMEEEEMMMM.github.io` 的发布工作流默认使用 `https://myblog-community.emeeeemmmm.workers.dev`。更换地址时，在仓库 **Settings → Secrets and variables → Actions → Variables** 设置 `COMMUNITY_API_URL` 为 Worker 的 HTTPS 根地址，不加 `/v1`。其他仓库没有设置变量时生成纯静态博客。
2. 将本次源码、`package.json` 和 `package-lock.json` 一起发布到 `main`。若代码已推送，手动重新运行 **Deploy Hugo site to GitHub Pages**。工作流会在干净目录构建，避免把 `public/` 里的预览和旧草稿上传。
3. 部署完成后运行 `npm run check:site`，只读核对首页、文章索引、统计接口、评论读取和已配置的 Auth0 发现地址。`npm run check:site -- http://localhost:1313/` 可以检查本地环境。
4. 在正式域名分别验证用户名无邮箱注册、Google、GitHub、登录后返回原文，以及博主的 **Your account → Manage community**。登录出现回调地址错误时，先核对上述两类回调：博客返回地址在 Auth0 配，Auth0 返回地址在 Google/GitHub 配。

## 统计口径和账号行为

- 全站每次打开可见的 HTML 页面记一次浏览，文章页同时给当前文章记一次。列表只读取文章计数；草稿、404、登录回跳和接口刷新不重复计数。重新构建不会重置数据库。数据从接入时累积。
- 单篇读者数和页脚访客数默认隐藏，后台仍会去重统计。在 `config/_default/params.toml` 的 `[community]` 下，`showReaders` 控制单篇读者数，`showVisitors` 控制全站访客数。将对应开关改为 `true` 并重新构建即可显示。
- 访客数、单篇读者数按浏览器生成的随机标识分别去重，D1 只保存按路径计算的摘要。清缓存或换设备可能重复计数；浏览器不允许保存标识时只增加浏览量。统计是估算值。启用主题的 Cookie 同意设置后，统计和账户分别遵守 analytics、functional 选项。
- 文章以 Hugo `.RelPermalink` 为键。改标题不影响路径时能保留数据；迁移 URL 前应固定 `slug`。`community-posts.json` 随站点生成，Worker 短暂缓存。文章头部设 `comments: false` 可关闭评论，点赞独立可用。
- 游客只读；每个博客账号对每篇文章最多一个赞。读者能更新公开昵称、删除自己的评论。回复引用原文片段，删除原文保留回复。博主可以发布、隐藏、删除评论并限制或恢复读者的互动权限。
- 读者用主账号登录后，可在 **Your account** 连接尚未独立注册博客账号的 Google/GitHub 身份。绑定后共用一份点赞和评论；不会按同名或同邮箱自动合并两个既有账号。博主使用指定的主身份。
- 在同一浏览器中重新打开博客时，Auth0 SDK 会复用仍有效的登录缓存。凭证即将过期时，博客会尝试通过 Auth0 会话静默续期；会话失效或浏览器阻止续期时，需要重新登录。主动退出会同步到其他博客标签页。
- 主账号使用 Auth0 的 `localStorage` 缓存；浏览器不允许持久存储时退回当前标签页。登录跳转、评论草稿和绑定其他账号时的临时身份不会跨标签页保存。密码由 Auth0 处理，博客不保存密码，也不申请离线刷新令牌。

按目前的 [Auth0 Free](https://auth0.com/pricing)、[Workers Free](https://developers.cloudflare.com/workers/platform/pricing/) 和 [D1 Free](https://developers.cloudflare.com/d1/platform/pricing/) 额度，小流量博客的核心功能可零月费运行。超出免费额度会影响可用性；生产邮件服务单独计算。
