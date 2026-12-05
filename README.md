# tvbox-source

TVBox 自用源：**次元城动画** + **Anime1 動畫**。

两个站点共用一个 `spider.js`，靠 `init(cfg).skey` 分派（`cycan` / `anime1`），不依赖 jar、不依赖第三方服务，只用 TVBox 内置的 QuickJS 引擎（`req` / `pdfh` / `pdfa`）。

## 配置地址（TVBox → 设置 → 配置地址，粘这条）

```
https://hibanama.github.io/tvbox-source/tvbox-online.json
```

访问不畅时按顺序换：

```
https://cdn.jsdelivr.net/gh/HibanaMA/tvbox-source@main/tvbox-online.json
https://raw.githubusercontent.com/HibanaMA/tvbox-source/main/tvbox-online.json
```

## 放本地用

仓库里的 `tvbox.json` 是本地版，两条 `api` 是 `clan://localhost/TVBox/spider.js`。
把 `spider.js` 放进盒子内部存储的 `TVBox` 文件夹，再导入 `tvbox.json`，路径不用改。

## 站点

| key | 名称 | 说明 |
|---|---|---|
| `cycan` | 次元城动画 | 年份分类 2026→2015；列表 / 搜索 / 详情走 JSON API；播放自动登录取 token 换直链 |
| `anime1` | Anime1 動畫 | 最新更新 / 全部動漫 / 1980→今年；分集取页面 `data-apireq`，播放 POST `v.anime1.me/api` 并拼 `e/h/p` Cookie |

> `anime1.me` 源站曾整修（Cloudflare 522/523），恢复后自动可用。

## 更新代码后为什么不生效

两层缓存，都要躲：

1. **客户端**：js 模块缓存 7 天。改完把文件名改掉（`spider2.js`）并同步改配置里的地址，或清一次 App 数据。
2. **Pages / jsDelivr**：Pages 每次 push 需几十秒重建；jsDelivr 对 `@main` 缓存更久（想立刻生效用 `@<commit-sha>`）。

最省事的做法还是给文件名带版本号。

## 说明

仅供自用学习，源站内容版权归原站所有。
