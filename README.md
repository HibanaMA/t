# t

TVBox 自用源。`api` 指向 drpy2 引擎，`ext` 指向各站规则 js。

## 配置地址

```
https://hibanama.github.io/t/a.json
```

更短：`https://hibanama.github.io/t/`
引擎走上游：`https://hibanama.github.io/t/b.json`

## 站点

| key | 名称 | 状态 |
|---|---|---|
| `drpy_js_cycdm` | 次元城动画 | 可用（年份分类 2026→2015，JSON API，登录换直链） |
| `drpy_js_anime1` | Anime1 動畫 | 规则可用，源站曾整修 |
| `drpy_js_mifun` | MiFun | **已验证**（分类 5 个，播放 206 可取） |
| `drpy_js_anime1in` | Anime1.in | **已验证**（年份分类 2026→2015，播放 m3u8 已能解析） |

## MiFun 说明

- 站：`ios.mifun.org`，苹果CMS v10
- 分类：番剧 / 国创 / 剧场 / 美漫 / 特摄，分页 `/vodtype/{id}/{page}/`
- 播放：`/vodplay/{id}-{sid}-{nid}/` → `player_aaaa.url`（`video__` 加密）→ `data.m3u8.in/player/` 取 Sign → `api.php` 换真实地址
- 真实地址是抖音 CDN 的 mp4，**带站点 Referer 会 403，规则里已去掉 Referer**
- Range 验证：`bytes 0-1023/311095079` 206

## Anime1.in 说明

- 站：`anime1.in`，WordPress
- 年份分类 `/y-2026` ~ `/y-2015`，一个年份页就是整张表
- 详情 `/{slug}/`，集页 `/{slug}-{集号}`，播放页 iframe `/_player_x_/{id}` → `<source src="m3u8">`
- 播放源域名 `vv.jisuzyv.com` 在部分网络不可达（本机测试 000），规则解析无误

## 尚未完成

| 站 | 卡点 |
|---|---|
| `next.xifanacg.com` | Next.js RSC + 客户端播放器组件，HTML 里无视频地址，需抓 XHR |
| `ani.girigirilove.com` | SPA + SSO，主 bundle 无 API 路径 |
| `bainiaoshe.com` | 登录要滑块拼图 `captchaTicket`，需真人登录一次 |
| `agedm.io` | 源站 502 / 无响应，站点本身不可用 |

## 本地用

把 `drpy2.min.js`、`drpy-core-lite.min.js` 和要用的规则 js 放进盒子内部存储的 `TVBox` 文件夹，导入 `tvbox.json`。

## 说明

`drpy2.min.js`、`drpy-core-lite.min.js` 版权归原作者。源站内容版权归原站所有。
