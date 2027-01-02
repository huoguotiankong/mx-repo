# FlClash 多机场订阅聚合工具 V1.1.0

## 使用入口

- GitHub Pages（需要仓库管理员开启 Pages，来源 main / root）：https://huoguotiankong.github.io/mx-repo/flclash/
- 离线：下载 [index.html](./index.html)，在浏览器中打开，无须服务器。
- 分流脚本：https://raw.githubusercontent.com/huoguotiankong/mx-repo/main/flclash/MX-FlClash.js

## 使用步骤

1. 添加两个或多个机场的 Clash/Mihomo 兼容订阅链接。
2. 选择更新频率，建议开启机场前缀避免节点重名。
3. 完整分流模式（当前 V2.6.0）在线读取同仓库最新脚本，离线使用内置备用脚本，可直接导入；基础模式需要在 FlClash 应用远程分流脚本。
4. 生成并下载 YAML，在 FlClash 中导入本地配置，选择启用。
5. 检查节点提供器的下载结果。各机场独立更新，地区及家宽组自动按节点名称匹配。

## 隐私及限制

生成器在线只请求同仓库的公共 JS 分流脚本（不传输订阅链接），离线不发起网络请求；不上传订阅链接、不使用本地存储；页面刷新会清除输入。生成的 YAML 与剪贴板含真实订阅链接，请勿公开分享。机场订阅由 Mihomo 客户端直接下载。若机场限制订阅格式或无法直连，需要调整对应节点提供器。家宽仅按名称识别，动态提供器的空地区组可能显示。在线完整模式每次打开页面加载同目录的最新公共脚本，失败时显示并使用内置版本；已下载 YAML 不会自动更新。基础模式可直接在客户端更新远程脚本并重新应用。

## 验证

已进行 JS 语法、两机场生成、重复链接检测、完整分流脚本集成及 YAML 字符串转义测试。未使用真实订阅或 FlClash 客户端实机验证。

## V2.6.0 分流更新

- 补全 Antigravity 及主流 AI 开发域名（`antigravity.google`、`antigravity-pa.googleapis.com`、`cloudcode-pa.googleapis.com`、`daily-cloudcode-pa.googleapis.com`、`aiplatform.googleapis.com`、`claude.com`、`windsurf.com`、`codeium.com`、`mistral.ai`、`openrouter.ai`、`huggingface.co`），优先于 Google / GitHub / Microsoft。
- 新增 `🛡️ AI 稳定节点`（`fallback` 故障转移，自动排除香港与假信息节点），并开放 `🤖 人工智能` 组单节点直选以便锁定稳定出口，降低 SSE 长流被切节点打断的风险。
- 开启 TCP Keep-Alive 保活（`keep-alive-idle: 15`、`keep-alive-interval: 15`）及默认 `tcp-concurrent: true`，缓解长思考/流式输出断连。
- 测速参数调优（`interval: 600`、`tolerance: 120`、`timeout: 5000`），并自动过滤机场信息/到期/官网等假节点。
- 5 条海外 GEOIP 规则补齐 `no-resolve`（保留 `cn` IP 兜底），减少不必要本地 DNS 解析与泄漏风险。
- 分离海外版 B 站（`biliintl` / `bilibili.tv`）至 `🎬 国外流媒体`，清理 `🇨🇳 国内网站` 中重复的 `bilibili.com` 兜底，并移除误归入 `♾️ Meta` 的 `muse.ai`。
- 全量统一为 MetaCubeX 二进制 `.mrs` 规则集（以 `geosite/category-entertainment.mrs` 替代原 YAML 规则集）。

## V2.5.0 分流更新

新增 ☁️ PikPak，默认跟随 🚀 节点选择。内置六个专用域名及其子域名，另加载 MetaCubeX 的 PikPak 规则集。第三方共享域名按原规则处理。

## V2.3.0 分流更新

应用组仅引用节点选择、自动测速、地区组、家宽及 DIRECT，不直接列出原始节点或节点提供器。新增 TikTok、巴哈姆特、哔哩哔哩（默认直连）、Netflix、Disney+、Spotify、X、Discord、Steam；Steam 国内下载仍走国内组。Gemini 专属域名优先走人工智能，通用 Google 登录和资源可能走 Google 服务。修复完整配置的 YAML 对象数组序列化。
