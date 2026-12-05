# t

TVBox 自用源：**次元城动画** + **Anime1 動畫**。

两站共用 `s.js`，靠 `init(cfg).skey` 分派（`cycan` / `anime1`），只用 TVBox 内置的 QuickJS 引擎（`req` / `pdfh` / `pdfa`），不需要 jar。

## 配置地址

```
https://hibanama.github.io/t/a.json
```

更短（内容相同，文件名叫 index.html 但内容是纯 JSON）：

```
https://hibanama.github.io/t/
```

备用：

```
https://cdn.jsdelivr.net/gh/HibanaMA/t@main/a.json
https://raw.githubusercontent.com/HibanaMA/t/main/a.json
```

## 本地用

`tvbox.json` 是本地版，两条 `api` 是 `clan://localhost/TVBox/s.js`。
把 `s.js` 放进盒子内部存储的 `TVBox` 文件夹，导入 `tvbox.json`，路径不用改。

## 站点

| key | 名称 | 说明 |
|---|---|---|
| `cycan` | 次元城动画 | 年份分类 2026→2015；列表 / 搜索 / 详情走 JSON API；播放自动登录取 token 换直链 |
| `anime1` | Anime1 動畫 | 最新更新 / 全部動漫 / 1980→今年；分集取页面 `data-apireq`，播放 POST `v.anime1.me/api` 并拼 `e/h/p` Cookie |

> `anime1.me` 源站曾整修（Cloudflare 522/523），恢复后自动可用。

## 更新代码后为什么不生效

1. **客户端**：js 模块缓存 7 天。改完把文件名改掉（`s2.js`）并同步改 `a.json` 里的地址，或清一次 App 数据。
2. **Pages / jsDelivr**：Pages 每次 push 需几十秒重建；jsDelivr 对 `@main` 缓存更久（用 `@<commit-sha>` 可绕过）。

省事做法：文件名带版本号。

## 说明

仅供自用学习，源站内容版权归原站所有。
