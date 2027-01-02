// MX FlClash V2.6.0 | 2027-01-02
// 通用分流：MetaCubeX/meta-rules-dat（远程 .mrs 规则集）
// 全覆盖模式：订阅仅提供节点与节点提供器；代理组、流量分流规则由 MX 统一生成。
// 保留 DNS；只保留 DNS 仍引用的旧 rule-providers。
// 公开仓库请勿填入私人域名、订阅 URL 或节点凭据。
function main(config) {
  // ===== 个人规则：在这里添加，只写域名，不带协议、端口或路径 =====
  // exact 为精确域名，suffix 为域名及全部子域名。先列出的规则优先。
  var personal = [
    // Hanime1 及曾使用的镜像域名：优先匹配自定义直连。
    {type:"suffix", value:"hanime1.com", policy:"custom"},
    {type:"suffix", value:"hanime1.me", policy:"custom"},
    {type:"suffix", value:"hanimeone.me", policy:"custom"},
    {type:"suffix", value:"hanime2.sbs", policy:"custom"},
    // {type:"suffix", value:"example.com", policy:"custom"},
    // {type:"exact", value:"api.example.net", policy:"pick"},
  ];
  // policy: custom=自定义直连，pick=节点选择，也可用 ai/meta/github/google/youtube/media/telegram/social/microsoft/apple/game/china/final。
  // 规则下载默认走节点选择，避免 GitHub Raw 无法直连时更新失败。
  var settings = {downloadThroughProxy:true, updateInterval:86400};
  if (!config || typeof config !== "object" || Array.isArray(config)) return config;
  var oldGroups = Array.isArray(config["proxy-groups"]) ? config["proxy-groups"] : [];
  var providers = config["proxy-providers"] && typeof config["proxy-providers"] === "object" ? Object.keys(config["proxy-providers"]) : [];
  var junkPattern = "剩余流量|剩餘流量|套餐到期|到期时间|到期時間|过期时间|過期時間|距离下次重置|距離下次重置|流量重置|官网|官網|最新网址|最新網址|防失联|防失聯|群组|群組|客服|订阅地址|訂閱地址|Traffic|Expire";
  var junkRe = new RegExp(junkPattern, "i");
  var nodes = Array.isArray(config.proxies) ? config.proxies.filter(function(p) {
    return p && typeof p.name === "string" && p.name && !/^(DIRECT|REJECT|REJECT-DROP|PASS|COMPATIBLE|GLOBAL)$/i.test(p.name) && !/^(direct|reject|pass)$/i.test(p.type || "") && !junkRe.test(p.name);
  }).map(function(p){return p.name;}) : [];
  nodes = nodes.filter(function(n,i,a){return a.indexOf(n)===i;});
  if (!nodes.length && !providers.length) return config;
  var labels = {pick:"🚀 节点选择",auto:"⚡ 自动测速",aiFallback:"🛡️ AI 稳定节点",ai:"🤖 人工智能",meta:"♾️ Meta",pikpak:"☁️ PikPak",github:"🐙 GitHub",google:"🔍 Google 服务",youtube:"📺 YouTube",tiktok:"🎵 TikTok",bahamut:"🎞️ 巴哈姆特",bilibili:"📺 哔哩哔哩",netflix:"🍿 Netflix",disney:"🏰 Disney+",spotify:"🎧 Spotify",twitter:"𝕏 X",discord:"💬 Discord",steam:"🕹️ Steam",media:"🎬 国外流媒体",telegram:"📲 Telegram",social:"🌐 国外社交",microsoft:"🪟 Microsoft",apple:"🍎 Apple 服务",game:"🎮 游戏平台",china:"🇨🇳 国内网站",custom:"🏠 自定义直连",final:"🐟 漏网之鱼"};
  // 地区节点按名称自动筛选。短英文代码要求左右不是英文字母，防止误匹配。
  // 家宽仅依据节点名称标识，不代表真实出口 IP 已经过验证。
  var regions=[
    {key:"hk",label:"🇭🇰 香港节点",pattern:"香港|Hong[ _-]*Kong|🇭🇰|(^|[^a-z])HK([^a-z]|$)"},
    {key:"tw",label:"🇹🇼 台湾节点",pattern:"台湾|臺灣|台灣|台北|臺北|Taiwan|Taipei|🇹🇼|(^|[^a-z])TW([^a-z]|$)"},
    {key:"jp",label:"🇯🇵 日本节点",pattern:"日本|东京|東京|大阪|Japan|Tokyo|Osaka|🇯🇵|(^|[^a-z])JP([^a-z]|$)"},
    {key:"sg",label:"🇸🇬 新加坡节点",pattern:"新加坡|狮城|獅城|Singapore|🇸🇬|(^|[^a-z])SG([^a-z]|$)"},
    {key:"us",label:"🇺🇸 美国节点",pattern:"美国|美國|洛杉矶|洛杉磯|纽约|紐約|西雅图|西雅圖|硅谷|United[ _-]*States|America|Los[ _-]*Angeles|New[ _-]*York|Seattle|🇺🇸|(^|[^a-z])(US|USA)([^a-z]|$)"},
    {key:"kr",label:"🇰🇷 韩国节点",pattern:"韩国|韓國|首尔|首爾|Korea|Seoul|🇰🇷|(^|[^a-z])KR([^a-z]|$)"},
    {key:"uk",label:"🇬🇧 英国节点",pattern:"英国|英國|伦敦|倫敦|United[ _-]*Kingdom|London|Britain|🇬🇧|(^|[^a-z])(UK|GB)([^a-z]|$)"},
    {key:"de",label:"🇩🇪 德国节点",pattern:"德国|德國|法兰克福|法蘭克福|Germany|Frankfurt|🇩🇪|(^|[^a-z])DE([^a-z]|$)"},
    {key:"residential",label:"🏡 家宽节点",pattern:"家宽|家寬|家庭宽带|家庭寬頻|住宅|家用宽带|原生家宽|Residential|Home[ _-]*(Broadband|ISP)|(^|[^a-z])ISP([^a-z]|$)"}
  ];
  var activeRegions=regions.filter(function(r){
    r.nodes=nodes.filter(function(n){return new RegExp(r.pattern,"i").test(n);});
    return r.nodes.length>0 || providers.length>0;
  });
  activeRegions.forEach(function(r){labels[r.key]=r.label;});
  var g = {}, existing = oldGroups.map(function(x){return x && x.name;}).filter(Boolean);
  Object.keys(labels).forEach(function(k){
    var name=labels[k];
    while(nodes.indexOf(name)>=0) name+=" +";
    g[k]=name;
  });
  var auto={name:g.auto,type:"url-test",url:"https://www.gstatic.com/generate_204",interval:600,tolerance:120,timeout:5000,lazy:true};
  if(nodes.length) auto.proxies=nodes.slice();
  if(providers.length){ auto.use=providers.slice(); auto["exclude-filter"]="(?i)"+junkPattern; }
  var hkPattern=regions[0].pattern;
  var hkRe=new RegExp(hkPattern,"i");
  var nonHkNodes=nodes.filter(function(n){return !hkRe.test(n);});
  var hasAiFallback=nonHkNodes.length>0 || providers.length>0;
  var regionNames=activeRegions.map(function(r){return g[r.key];});
  var nonHkRegionNames=activeRegions.filter(function(r){return r.key!=="hk";}).map(function(r){return g[r.key];});
  var hkRegionNames=activeRegions.filter(function(r){return r.key==="hk";}).map(function(r){return g[r.key];});
  var pick={name:g.pick,type:"select",proxies:[g.auto].concat(regionNames,nodes,["DIRECT"])};
  if(providers.length){ pick.use=providers.slice(); pick["exclude-filter"]="(?i)"+junkPattern; }
  var groups=[pick,auto];
  if(hasAiFallback){
    // AI 稳定节点采用 fallback，仅在当前节点不可用时故障转移，避免延迟抖动打断 SSE 长流。
    var aiFallback={name:g.aiFallback,type:"fallback",url:auto.url,interval:600,timeout:5000,lazy:true};
    if(nonHkNodes.length) aiFallback.proxies=nonHkNodes.slice();
    if(providers.length){
      aiFallback.use=providers.slice();
      aiFallback["exclude-filter"]="(?i)"+junkPattern+"|"+hkPattern;
    }
    groups.push(aiFallback);
  }
  activeRegions.forEach(function(r){
    // 每个地区仅一个自动测速组；家宽为手动选择，避免自动切换出口。
    var group={name:g[r.key],type:r.key==="residential"?"select":"url-test","empty-fallback":"REJECT"};
    if(r.key!=="residential"){
      group.url=auto.url; group.interval=auto.interval; group.tolerance=auto.tolerance; group.timeout=auto.timeout; group.lazy=true;
    }
    if(r.nodes.length) group.proxies=r.nodes.slice();
    if(providers.length){
      group.use=providers.slice();
      group.filter="(?i)"+r.pattern;
      group["exclude-filter"]="(?i)"+junkPattern;
    }
    groups.push(group);
  });
  // AI 组开放单节点直选以锁定稳定节点；其余应用组仅引用上层策略组。
  ["ai","meta","pikpak","github","google","youtube","tiktok","bahamut","bilibili","netflix","disney","spotify","media","telegram","twitter","discord","social","microsoft","apple","steam","game","china","custom","final"].forEach(function(k){
    if(k==="ai"){
      var aiProxies=(hasAiFallback?[g.aiFallback]:[]).concat(nonHkRegionNames,[g.pick,g.auto],hkRegionNames,nodes,["DIRECT"]).filter(function(n,i,a){return a.indexOf(n)===i;});
      var aiGroup={name:g[k],type:"select",proxies:aiProxies};
      if(providers.length){
        aiGroup.use=providers.slice();
        aiGroup["exclude-filter"]="(?i)"+junkPattern;
      }
      groups.push(aiGroup);
      return;
    }
    var direct=["microsoft","apple","bilibili","china","custom"].indexOf(k)>=0;
    var group={name:g[k],type:"select",proxies:(direct?["DIRECT",g.pick,g.auto]:[g.pick,g.auto]).concat(regionNames,direct?[]:["DIRECT"])};
    groups.push(group);
  });
  // 移除原组前，处理配置中的旧组引用。
  function isOldGroup(name){return existing.indexOf(name)>=0 && nodes.indexOf(name)<0;}
  function resolveOld(name,seen){
    if(nodes.indexOf(name)>=0 || name==="DIRECT") return name;
    if(seen.indexOf(name)>=0) return null;
    var group=oldGroups.filter(function(x){return x && x.name===name;})[0];
    if(!group || (group.use && group.use.length) || !Array.isArray(group.proxies)) return null;
    var targets=group.proxies.map(function(n){return resolveOld(n,seen.concat([name]));});
    if(!targets.length || targets.some(function(n){return !n || n!==targets[0];})) return null;
    return targets[0];
  }
  function fixDialer(p){
    if(p && isOldGroup(p["dialer-proxy"])){
      var target=resolveOld(p["dialer-proxy"],[]);
      if(!target || target===p.name) throw new Error("MX: 链式代理依赖无法唯一解析的原策略组: "+p["dialer-proxy"]);
      p["dialer-proxy"]=target;
    }
  }
  if(Array.isArray(config.proxies)) config.proxies.forEach(fixDialer);
  providers.forEach(function(k){
    var p=config["proxy-providers"][k];
    if(!p) return;
    fixDialer(p.override);
    // 避免 provider 下载依赖包含自身的策略组。
    if(isOldGroup(p.proxy)) p.proxy=resolveOld(p.proxy,[]) || "DIRECT";
  });
  // DNS 中的 #策略组 / #proxy=策略组 替换为 MX 节点选择。
  function rewriteDNS(value){
    if(typeof value==="string"){
      var pos=value.indexOf("#");
      if(pos<0) return value;
      var parts=value.slice(pos+1).split("&");
      if(isOldGroup(parts[0])) parts[0]=g.pick;
      parts=parts.map(function(p){return p.indexOf("proxy=")===0 && isOldGroup(p.slice(6))?"proxy="+g.pick:p;});
      return value.slice(0,pos+1)+parts.join("&");
    }
    if(Array.isArray(value)) return value.map(rewriteDNS);
    if(value && typeof value==="object") Object.keys(value).forEach(function(k){value[k]=rewriteDNS(value[k]);});
    return value;
  }
  if(config.dns) rewriteDNS(config.dns);
  var rp = {};
  var oldRP = config["rule-providers"] || {};
  var dnsRefs=Object.create(null);
  function collectDNS(value){
    if(typeof value==="string" && value.indexOf("rule-set:")===0)
      value.slice(9).split(",").forEach(function(k){dnsRefs[k.trim()]=true;});
    else if(Array.isArray(value)) value.forEach(collectDNS);
    else if(value && typeof value==="object") Object.keys(value).forEach(function(k){collectDNS(k);collectDNS(value[k]);});
  }
  collectDNS(config.dns);
  Object.keys(oldRP).forEach(function(k){
    if(dnsRefs[k]){
      rp[k]=oldRP[k];
      if(rp[k] && isOldGroup(rp[k].proxy)) rp[k].proxy=g.pick;
    }
  });
  var usedPaths=Object.keys(rp).map(function(k){return rp[k] && rp[k].path;});
  var rules=[];
  var base="https://raw.githubusercontent.com/MetaCubeX/meta-rules-dat/meta/geo/";
  function add(id,url,behavior,format,target,noResolve){
    var key="mx-"+id;
    while(Object.prototype.hasOwnProperty.call(rp,key) || usedPaths.indexOf("./ruleset/"+key+"."+format)>=0) key+="-mx";
    var path="./ruleset/"+key+"."+format;
    usedPaths.push(path);
    rp[key]={type:"http",behavior:behavior,format:format,url:url,path:path,interval:settings.updateInterval,proxy:settings.downloadThroughProxy?g.pick:"DIRECT"};
    rules.push("RULE-SET,"+key+","+target+(noResolve?",no-resolve":""));
  }
  function site(name,target){add("site-"+name,base+"geosite/"+name+".mrs","domain","mrs",target,false);}
  function ip(name,target,noResolve){add("ip-"+name,base+"geoip/"+name+".mrs","ipcidr","mrs",target,noResolve);}
  function suffixes(target,items){items.forEach(function(d){rules.push("DOMAIN-SUFFIX,"+d+","+target);});}
  // 1. 个人规则优先。
  personal.forEach(function(r){
    if(r && Object.prototype.hasOwnProperty.call(g,r.policy) && /^(exact|suffix)$/.test(r.type) && typeof r.value==="string" && /^[a-z0-9.-]+$/i.test(r.value)){
      rules.push((r.type==="exact"?"DOMAIN":"DOMAIN-SUFFIX")+","+r.value.toLowerCase()+","+g[r.policy]);
    }
  });
  // 指定网站优先使用家宽；无家宽时拒绝连接，不自动改走普通节点或直连。
  // 域名后缀覆盖主域名及所有子域名；不将共享第三方 CDN 整体改路由。
  suffixes(g.residential || "REJECT",["javlibrary.com","javlib.com","r86m.com","f101w.com","c99i.com","e100k.com","supjav.com"]);
  // 2. 局域网：内置基础规则 + MetaCubeX。
  suffixes("DIRECT",["localhost","local","lan","home.arpa"]);
  ["0.0.0.0/8","10.0.0.0/8","100.64.0.0/10","127.0.0.0/8","169.254.0.0/16","172.16.0.0/12","192.168.0.0/16","224.0.0.0/4","255.255.255.255/32"].forEach(function(c){rules.push("IP-CIDR,"+c+",DIRECT,no-resolve");});
  ["::1/128","fc00::/7","fe80::/10","ff00::/8"].forEach(function(c){rules.push("IP-CIDR6,"+c+",DIRECT,no-resolve");});
  site("private","DIRECT");
  ip("private","DIRECT",true);
  // 3. 具体服务先于宽泛规则；少量常用域名作为首次下载失败时的基础兜底。
  // PikPak 专用域名优先，远程规则未加载时仍可匹配。
  suffixes(g.pikpak,["mypikpak.com","mypikpak.net","pickpackapp.com","pikpak.io","pikpak.me","pikpakdrive.com"]);
  site("pikpak",g.pikpak);
  // Meta 独立分流：Meta AI、Facebook、Instagram、Threads、WhatsApp、Messenger、Quest。
  // 先于人工智能、国外社交及其他大类；明确域名在远程规则未下载时也可匹配。
  suffixes(g.meta,["meta.ai","meta.com","metacdn.com","facebook.com","facebook.net","fb.com","fb.me","fbcdn.net","fbsbx.com","fb.watch","messenger.com","m.me","instagram.com","cdninstagram.com","ig.me","threads.net","threads.com","whatsapp.com","whatsapp.net","wa.me","oculus.com","oculuscdn.com","metaquest.com","workplace.com"]);
  site("meta",g.meta);
  site("facebook",g.meta);
  site("instagram",g.meta);
  // AI / Antigravity 专属域名必须先于 Google、Microsoft、GitHub 等宽泛规则。
  suffixes(g.ai,["antigravity.google","antigravity-pa.googleapis.com","cloudcode-pa.googleapis.com","daily-cloudcode-pa.googleapis.com","aiplatform.googleapis.com","gemini.google.com","gemini.google","bard.google.com","aistudio.google.com","ai.google.dev","generativelanguage.googleapis.com","alkalimakersuite-pa.clients6.google.com","deepmind.google","chatgpt.com","openai.com","oaistatic.com","oaiusercontent.com","claude.ai","claude.com","anthropic.com","githubcopilot.com","copilot.microsoft.com","x.ai","grok.com","perplexity.ai","cursor.com","windsurf.com","codeium.com","mistral.ai","openrouter.ai","huggingface.co"]);
  site("category-ai-!cn",g.ai);
  site("github",g.github);
  suffixes(g.github,["github.com","githubusercontent.com","githubassets.com","github.io","ghcr.io"]);
  site("youtube",g.youtube);
  suffixes(g.youtube,["youtube.com","youtu.be","googlevideo.com","ytimg.com"]);
  site("telegram",g.telegram);
  suffixes(g.telegram,["telegram.org","t.me","telegra.ph"]);
  // 独立应用优先于社交、流媒体、国内网站及游戏大类。
  site("twitter",g.twitter);
  suffixes(g.twitter,["x.com","twitter.com","t.co","twimg.com"]);
  site("discord",g.discord);
  suffixes(g.discord,["discord.com","discord.gg","discordapp.com","discordapp.net"]);
  site("reddit",g.social);
  site("tiktok",g.tiktok);
  suffixes(g.tiktok,["tiktok.com","tiktokcdn.com","tiktokv.com","tiktokcdn-us.com","musical.ly"]);
  site("bahamut",g.bahamut);
  suffixes(g.bahamut,["gamer.com.tw","bahamut.com.tw"]);
  // 海外版 B 站走国外流媒体，国内版 B 站保留默认直连。
  site("biliintl",g.media);
  suffixes(g.media,["bilibili.tv"]);
  site("bilibili",g.bilibili);
  suffixes(g.bilibili,["bilibili.com","biliapi.net","biliapi.com","bilivideo.com","bilivideo.cn","hdslb.com","b23.tv"]);
  site("netflix",g.netflix);
  suffixes(g.netflix,["netflix.com","nflxvideo.net","nflximg.net","nflxext.com"]);
  site("disney",g.disney);
  suffixes(g.disney,["disneyplus.com","disney-plus.net","bamgrid.com"]);
  site("spotify",g.spotify);
  suffixes(g.spotify,["spotify.com","scdn.co","spotifycdn.com"]);
  site("category-games@cn",g.china);
  // Steam 国内下载仍走国内网站；其他 Steam 业务独立分流。
  site("steam@cn",g.china);
  site("steam",g.steam);
  suffixes(g.steam,["steampowered.com","steamcommunity.com","steamstatic.com"]);
  site("category-games",g.game);
  site("google",g.google);
  suffixes(g.google,["google.com","googleapis.com","gstatic.com","gmail.com"]);
  site("microsoft",g.microsoft);
  site("apple",g.apple);
  // 统一使用 MetaCubeX 二进制 .mrs 娱乐/流媒体域名规则集。
  site("category-entertainment",g.media);
  // 4. 国内域名、国外域名与目的 IP。
  site("cn",g.china);
  suffixes(g.china,["cn","qq.com","baidu.com","taobao.com","jd.com","douyin.com","deepseek.com","aliyun.com","weibo.com"]);
  site("geolocation-!cn",g.final);
  ip("telegram",g.telegram,true);
  ip("google",g.google,true);
  ip("netflix",g.netflix,true);
  ip("twitter",g.twitter,true);
  ip("facebook",g.meta,true);
  ip("cn",g.china,false);
  // 5. 未匹配流量，默认代理；用户可在漏网之鱼切换。
  rules.push("MATCH,"+g.final);
  config["proxy-groups"]=groups;
  config["rule-providers"]=rp;
  config.rules=rules.filter(function(r,i,a){return a.indexOf(r)===i;});
  config.mode="rule";
  // TCP 长连接保活与并发建连，降低 AI 流式输出/长思考时中途断流概率。
  config["keep-alive-idle"]=15;
  config["keep-alive-interval"]=15;
  if(typeof config["tcp-concurrent"]!=="boolean") config["tcp-concurrent"]=true;
  return config;
}
// 生成器读取此版本标识。
main.version="2.6.0";
