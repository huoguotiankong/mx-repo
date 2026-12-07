// MX FlClash V1.0.0 | 2026-12-08
// FlClash / Mihomo JavaScript 覆写脚本。无订阅地址、节点密码或第三方脚本依赖。
// 注意：替换原 rules，保留原始节点、代理组、provider、DNS 和其他配置。
function main(config) {
  // MX FlClash V1.0.0 — 修改此处即可添加个人规则。只填写域名，不带协议或路径。
  var options = {
    directDomains: [], // 例如 "example.com"
    proxyDomains: [],
    useGeoSiteCN: true,
    useGeoIPCN: true
  };
  if (!config || typeof config !== "object" || Array.isArray(config)) return config;
  var oldGroups = Array.isArray(config["proxy-groups"]) ? config["proxy-groups"] : [];
  var providers = config["proxy-providers"] && typeof config["proxy-providers"] === "object" ? Object.keys(config["proxy-providers"]) : [];
  var nodes = Array.isArray(config.proxies) ? config.proxies.filter(function(p) {
    return p && typeof p.name === "string" && p.name && !/^(DIRECT|REJECT|REJECT-DROP|PASS|COMPATIBLE|GLOBAL)$/i.test(p.name) && !/^(direct|reject|pass)$/i.test(p.type || "");
  }).map(function(p) { return p.name; }) : [];
  nodes = nodes.filter(function(n,i,a) {return a.indexOf(n) === i;});
  if (!nodes.length && !providers.length) return config;
  var labels = {
    pick:"🚀 节点选择",auto:"⚡ 自动测速",ai:"🤖 人工智能",github:"🐙 GitHub",google:"🔍 Google 服务",youtube:"📺 YouTube",media:"🎬 国外流媒体",telegram:"📲 Telegram",social:"🌐 国外社交",microsoft:"🪟 Microsoft",apple:"🍎 Apple 服务",game:"🎮 游戏平台",china:"🇨🇳 国内网站",custom:"🏠 自定义直连",final:"🐟 漏网之鱼"
  };
  var g = {};
  var existing = oldGroups.map(function(x){return x && x.name;});
  Object.keys(labels).forEach(function(k) {
    var name = "MX · " + labels[k];
    while (nodes.indexOf(name) >= 0 || existing.indexOf(name) >= 0) name += " +";
    g[k] = name;
  });
  var groups = [];
  var auto = {name:g.auto,type:"url-test",url:"https://www.gstatic.com/generate_204",interval:300,tolerance:50,lazy:true};
  if (nodes.length) auto.proxies = nodes.slice();
  if (providers.length) auto.use = providers.slice();
  var pick = {name:g.pick,type:"select",proxies:[g.auto].concat(nodes).concat(["DIRECT"])};
  if (providers.length) pick.use = providers.slice();
  groups.push(pick,auto);
  ["ai","github","google","youtube","media","telegram","social","microsoft","apple","game","china","custom","final"].forEach(function(k) {
    var direct = ["microsoft","apple","china","custom"].indexOf(k) >= 0;
    var group = {name:g[k],type:"select",proxies:(direct ? ["DIRECT",g.pick,g.auto] : [g.pick,g.auto,"DIRECT"]).concat(nodes)};
    if (providers.length) group.use = providers.slice();
    groups.push(group);
  });
  var rules = [];
  function domains(key, list) {
    list.forEach(function(d){
      if (typeof d === "string" && /^[a-z0-9.-]+$/i.test(d)) rules.push("DOMAIN-SUFFIX,"+d.toLowerCase()+","+g[key]);
    });
  }
  domains("custom",options.directDomains);
  domains("pick",options.proxyDomains);
  ["localhost","local","lan","home.arpa"].forEach(function(d){rules.push("DOMAIN-SUFFIX,"+d+",DIRECT");});
  ["0.0.0.0/8","10.0.0.0/8","100.64.0.0/10","127.0.0.0/8","169.254.0.0/16","172.16.0.0/12","192.168.0.0/16","224.0.0.0/4","255.255.255.255/32"].forEach(function(c){rules.push("IP-CIDR,"+c+",DIRECT,no-resolve");});
  ["::1/128","fc00::/7","fe80::/10","ff00::/8"].forEach(function(c){rules.push("IP-CIDR6,"+c+",DIRECT,no-resolve");});
  domains("ai",["openai.com","chatgpt.com","oaistatic.com","oaiusercontent.com","anthropic.com","claude.ai","claude.com","perplexity.ai","poe.com","x.ai","grok.com","aistudio.google.com","ai.google.dev","gemini.google.com","generativelanguage.googleapis.com","notebooklm.google.com","copilot.microsoft.com","copilot.com","githubcopilot.com","cursor.com","cursor.sh","windsurf.com","codeium.com","huggingface.co","hf.co","hf.space","chat.com"]);
  domains("github",["github.com","github.io","githubusercontent.com","githubassets.com","github.dev","githubapp.com","ghcr.io","githubstatus.com"]);
  domains("youtube",["youtube.com","youtu.be","youtube-nocookie.com","ytimg.com","googlevideo.com","youtubei.googleapis.com"]);
  domains("telegram",["telegram.org","telegram.me","t.me","telegra.ph","telegram.dog","telesco.pe"]);
  domains("media",["netflix.com","netflix.net","nflxvideo.net","nflximg.net","nflximg.com","nflxso.net","nflxext.com","disneyplus.com","disney-plus.net","bamgrid.com","dssott.com","hulu.com","huluim.com","max.com","hbomax.com","hbo.com","primevideo.com","amazonvideo.com","spotify.com","scdn.co","twitch.tv","ttvnw.net","jtvnw.net","crunchyroll.com","baha.com.tw","bahamut.com.tw","tiktok.com","tiktokcdn.com","tiktokv.com","musical.ly"]);
  domains("social",["x.com","twitter.com","twimg.com","facebook.com","fbcdn.net","instagram.com","cdninstagram.com","threads.net","threads.com","reddit.com","redd.it","redditmedia.com","redditstatic.com","discord.com","discord.gg","discordapp.com","discordapp.net","whatsapp.com","whatsapp.net","signal.org","snapchat.com","linkedin.com","licdn.com"]);
  domains("google",["google.com","googleapis.com","gstatic.com","googleusercontent.com","google.com.hk","google.co.jp","google.co.uk","gmail.com","googlemail.com","googleadservices.com","google-analytics.com","googletagmanager.com","ggpht.com","withgoogle.com","android.com","appspot.com","firebaseapp.com","firebaseio.com","google.cn"]);
  domains("microsoft",["microsoft.com","microsoftonline.com","live.com","outlook.com","office.com","office365.com","microsoft365.com","windows.com","windowsupdate.com","msn.com","msftconnecttest.com","msftncsi.com","onedrive.com","1drv.com","sharepoint.com","azure.com","visualstudio.com","vscode.dev","vsassets.io","bing.com"]);
  domains("apple",["apple.com","icloud.com","icloud-content.com","mzstatic.com","me.com","aaplimg.com","apple-cloudkit.com","apple-dns.net"]);
  domains("game",["steampowered.com","steamcommunity.com","steamstatic.com","steamcontent.com","steamserver.net","epicgames.com","epicgames.dev","playstation.com","playstation.net","xbox.com","xboxlive.com","nintendo.com","nintendo.net","battle.net","blizzard.com","ea.com","ubisoft.com","riotgames.com","riotcdn.net"]);
  domains("china",["cn","baidu.com","bdstatic.com","bdimg.com","qq.com","qpic.cn","gtimg.com","weixin.com","wechat.com","tencent.com","myqcloud.com","bilibili.com","bilivideo.com","hdslb.com","biliapi.net","douyin.com","douyinpic.com","douyinvod.com","bytedance.com","byteimg.com","toutiao.com","ixigua.com","taobao.com","tmall.com","alibaba.com","aliyun.com","alicdn.com","alipay.com","alipayobjects.com","jd.com","360buyimg.com","pinduoduo.com","yangkeduo.com","meituan.com","dianping.com","sina.com","weibo.com","weibocdn.com","xiaohongshu.com","xhscdn.com","zhihu.com","zhimg.com","163.com","126.com","netease.com","youku.com","iqiyi.com","qiyi.com","mgtv.com","douban.com","doubanio.com","amap.com","mi.com","miui.com","xiaomi.com","huawei.com","honor.com","vivo.com","oppo.com","12306.com","deepseek.com","moonshot.cn","kimi.com","zhipuai.cn","bigmodel.cn","volcengine.com","csdn.net","gitee.com","cnblogs.com","juejin.cn","qidian.com","qidianstatic.com","yuewen.com","fanqienovel.com"]);
  if (options.useGeoSiteCN) rules.push("GEOSITE,cn,"+g.china);
  if (options.useGeoIPCN) rules.push("GEOIP,CN,"+g.china);
  rules.push("MATCH,"+g.final);
  config["proxy-groups"] = groups.concat(oldGroups);
  config.rules = rules.filter(function(r,i,a){return a.indexOf(r) === i;});
  config.mode = "rule";
  return config;
}
