# t

TVBox 自用源：**次元城动画** + **Anime1 動畫**，两个站点各自独立一个 js。

只用 TVBox 内置的 QuickJS 引擎（`req` / `pdfh` / `pdfa`），不需要 jar，也不需要第三方服务。

## 配置地址

```
https://hibanama.github.io/t/a.json
```

更短（内容相同）：

```
https://hibanama.github.io/t/
```

## 文件

| 文件 | 站点 | key |
|---|---|---|
| `cycdm.js` | 次元城动画 | `cycan` |
| `anime1.js` | Anime1 動畫 | `anime1` |
| `a.json` / `index.html` | 配置（两条 api 分别指向上面的 js） | |
| `tvbox.json` | 本地版配置（`clan://localhost/TVBox/`） | |

## 本地用

把 `cycdm.js`、`anime1.js` 一起放进盒子内部存储的 `TVBox` 文件夹，再导入 `tvbox.json`，路径不用改：

```
clan://localhost/TVBox/cycdm.js
clan://localhost/TVBox/anime1.js
```

## 站点说明

| key | 名称 | 说明 |
|---|---|---|
| `cycan` | 次元城动画 | 年份分类 2026→2015；列表 / 搜索 / 详情走 JSON API；播放自动登录取 token 换直链 |
| `anime1` | Anime1 動畫 | 最新更新 / 全部動漫 / 1980→今年；分集取页面 `data-apireq`，播放 POST `v.anime1.me/api` 并拼 `e/h/p` Cookie |

> `anime1.me` 源站曾整修（Cloudflare 522/523），恢复后自动可用。

## 更新代码后为什么不生效

1. **客户端**：js 模块缓存 7 天。改完把文件名改掉（`cycdm2.js`）并同步改 `a.json` 里对应的 `api`，或清一次 App 数据。
2. **Pages**：每次 push 需几十秒重建。

省事做法：文件名带版本号。

## 说明

仅供自用学习，源站内容版权归原站所有。
