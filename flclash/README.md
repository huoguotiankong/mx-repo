# FlClash 多机场订阅聚合工具 V1.0.0

## 使用入口

- GitHub Pages（需要仓库管理员开启 Pages，来源 main / root）：https://huoguotiankong.github.io/mx-repo/flclash/
- 离线：下载 [index.html](./index.html)，在浏览器中打开，无须服务器。
- 分流脚本：https://raw.githubusercontent.com/huoguotiankong/mx-repo/main/flclash/MX-FlClash.js

## 使用步骤

1. 添加两个或多个机场的 Clash/Mihomo 兼容订阅链接。
2. 选择更新频率，建议开启机场前缀避免节点重名。
3. 完整分流模式（内置 V2.2.0）可直接导入；基础模式需要在 FlClash 应用远程分流脚本。
4. 生成并下载 YAML，在 FlClash 中导入本地配置，选择启用。
5. 检查节点提供器的下载结果。各机场独立更新，地区及家宽组自动按节点名称匹配。

## 隐私及限制

生成器不发起网络请求、不上传订阅链接、不使用本地存储；页面刷新会清除输入。生成的 YAML 与剪贴板含真实订阅链接，请勿公开分享。机场订阅由 Mihomo 客户端直接下载。若机场限制订阅格式或无法直连，需要调整对应节点提供器。家宽仅按名称识别，动态提供器的空地区组可能显示。完整模式内置脚本是版本快照，后续可通过远程脚本更新分流。

## 验证

已进行 JS 语法、两机场生成、重复链接检测、完整分流脚本集成及 YAML 字符串转义测试。未使用真实订阅或 FlClash 客户端实机验证。
