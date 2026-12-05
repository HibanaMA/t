# t

TVBox 自用源：**次元城动画** + **Anime1 動畫**，各一个 drpy 规则 js，配置里由 `ext` 指向。

## 配置地址

```
https://hibanama.github.io/t/a.json
```

更短：`https://hibanama.github.io/t/`
备用（jsDelivr 线路）：`https://hibanama.github.io/t/b.json`

## 结构

| 文件 | 说明 |
|---|---|
| `cycdm.js` | 次元城动画规则（drpy 格式，`var rule = {...}`） |
| `anime1.js` | Anime1 動畫规则（drpy 格式） |
| `a.json` | 配置：`api: csp_DrpY` + `ext` 指向上面的 js（Pages 线路） |
| `b.json` | 同上，js 走 jsDelivr |
| `tvbox.json` | 本地版，`ext` 指向 `http://127.0.0.1:9978/file/TVBox/xxx.js` |

站点条目长这样：

```json
{
  "key": "cycdm",
  "name": "次元城动画",
  "type": 3,
  "api": "csp_DrpY",
  "searchable": 1,
  "quickSearch": 0,
  "filterable": 0,
  "ext": "https://hibanama.github.io/t/cycdm.js"
}
```

**`api` 那行用你客户端原来的值**。`csp_DrpY` 是 drpy 最常见的一版；如果你的端上原来是别的（比如 `csp_XYQ`、`csp_Js0`），把它换成你原来那个，`ext` 保持指向这里的 js 就行。

## 本地用

把 `cycdm.js`、`anime1.js` 放进盒子内部存储的 `TVBox` 文件夹，导入 `tvbox.json`。

## 站点说明

| key | 名称 | 说明 |
|---|---|---|
| `cycdm` | 次元城动画 | 年份分类 2026→2015；JSON API；播放自动登录取 token 换直链 |
| `anime1` | Anime1 動畫 | 最新更新 / 全部動漫 / 1980→今年；分集取 `data-apireq`，播放 POST `v.anime1.me/api` 拼 `e/h/p` Cookie |

> `anime1.me` 源站曾整修（Cloudflare 522/523），恢复后自动可用。

## 改了 js 不生效

客户端对规则文件有缓存。改完后把配置里 `ext` 的地址后面加个 `?v=2`（如 `cycdm.js?v=2`）强制取新内容，或清一次 App 数据。Pages 每次 push 也要几十秒重建。

## 说明

仅供自用学习，源站内容版权归原站所有。
