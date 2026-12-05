# t

TVBox 自用源：**次元城动画** + **Anime1 動畫**。

结构与 `qist/tvbox` 那套一致：`api` 指向 drpy2 引擎，`ext` 指向规则 js。

## 配置地址

```
https://hibanama.github.io/t/a.json
```

更短：`https://hibanama.github.io/t/`

引擎换成上游原地址的版本（万一本站线路不通）：`https://hibanama.github.io/t/b.json`

## 站点条目

```json
{
  "key": "drpy_js_cycdm",
  "name": "次元城动画",
  "type": 3,
  "api": "https://hibanama.github.io/t/drpy2.min.js",
  "ext": "https://hibanama.github.io/t/cycdm.js",
  "searchable": 1,
  "quickSearch": 0,
  "filterable": 0
}
```

## 文件

| 文件 | 说明 |
|---|---|
| `drpy2.min.js` | drpy2 引擎（镜像自 [qist/tvbox](https://github.com/qist/tvbox) `lib/drpy2.min.js`，v3.9.52beta3） |
| `drpy-core-lite.min.js` | 引擎依赖模块，必须和 `drpy2.min.js` 同目录 |
| `cycdm.js` | 次元城动画规则（drpy 规则，`var rule = {...}`） |
| `anime1.js` | Anime1 動畫规则（同上） |
| `a.json` | 配置：引擎走本仓库 |
| `b.json` | 配置：引擎走上游 raw |
| `tvbox.json` | 本地版，引擎和规则都走 `127.0.0.1:9978/file/TVBox/` |

## 本地用

把 `drpy2.min.js`、`drpy-core-lite.min.js`、`cycdm.js`、`anime1.js` 四个文件放进盒子内部存储的 `TVBox` 文件夹，导入 `tvbox.json`。

## 站点说明

| key | 名称 | 说明 |
|---|---|---|
| `drpy_js_cycdm` | 次元城动画 | 年份分类 2026→2015；JSON API；播放自动登录取 token 换直链 |
| `drpy_js_anime1` | Anime1 動畫 | 最新更新 / 全部動漫 / 1980→今年；分集取 `data-apireq`，播放 POST `v.anime1.me/api` 拼 `e/h/p` Cookie |

> `anime1.me` 源站曾整修（Cloudflare 522/523），恢复后自动可用。

## 改了 js 不生效

客户端会缓存引擎和规则文件。改完后把 `ext` 地址加个 `?v=2`（如 `cycdm.js?v=2`），或清一次 App 数据。Pages 每次 push 需几十秒重建。

## 说明

`drpy2.min.js`、`drpy-core-lite.min.js` 版权归原作者所有，此处仅为自用镜像。源站内容版权归原站所有。
