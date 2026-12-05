# tvbox-source

TVBox 自用源：**次元城动画** + **Anime1 動畫**。

两个站点共用一个 `spider.js`，靠 `init(cfg).skey` 分派（`cycan` / `anime1`），不依赖 jar、不依赖第三方服务，只用 TVBox 内置的 QuickJS 引擎（`req` / `pdfh` / `pdfa`）。

## 直接导入

配置地址填下面这个（TVBox → 设置 → 配置地址）：

```
https://cdn.jsdelivr.net/gh/HibanaMA/tvbox-source@main/tvbox-online.json
```

raw 直链（GitHub 不通时再用 jsDelivr）：

```
https://raw.githubusercontent.com/HibanaMA/tvbox-source/main/tvbox-online.json
```

## 放本地用

仓库里的 `tvbox.json` 是本地版，两条 `api` 是 `clan://localhost/TVBox/spider.js`。
把 `spider.js` 放进盒子内部存储的 `TVBox` 文件夹，再导入 `tvbox.json`，路径不用改。

## 站点

| key | 名称 | 说明 |
|---|---|---|
| `cycan` | 次元城动画 | 年份分类 2026→2015；列表/搜索/详情走 JSON API；播放自动登录取 token 换直链 |
| `anime1` | Anime1 動畫 | 最新更新/全部動漫/1980→今年；分集取页面 `data-apireq`，播放 POST `v.anime1.me/api` 并拼 `e/h/p` Cookie |

> `anime1.me` 源站曾出现 Cloudflare 522/523 整修，站点恢复即自动可用。

## 改完代码为什么没生效

客户端对 js 模块有 7 天本地缓存。改 `spider.js` 后把文件名改掉（如 `spider2.js`）并同步改配置里的地址，或清一次 App 数据。

## 说明

仅供自用学习，源站内容版权归原站所有。
