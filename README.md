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
| `drpy_js_xifan` | 稀饭动漫 | **已验证**（年份分类 2026→2015，播放走嗅探） |
| `drpy_js_bainiao` | 白鸟社 | **已验证**（需登录，8 个内容分类，播放 m3u8/mp4 均 206） |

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

## 白鸟社说明

- 站：`bainiaoshe.com`，要登录（账号已内置在规则里）
- **年份分类：没有**，用它的 8 个内容分组：热门 / 最新 / 热播 / 奇幻 / 恋爱 / 搞笑 / 动作 / 科幻
- 列表：`/api/media-catalog?action=overview`；详情：`?action=detail&id=JMS_ANM_xxx&channel=anime`
- 播放：POST `/api/media-source` `{action:'online',kind:'anime',workId,epIndex}` → `episode.video`(m3u8) 或 `episode.backups`(mp4)
- 配额实测 `dailyQuota=999999`，等于不限
- **cookie `jms_session_v1` 会过期**，过期后规则里那串要换新

## 稀饭动漫说明

- **年份分类：有**（`/browse/year/2026`），列表数据来自页面里的 `ld+json ItemList`
- 播放不是直链：mp4 会 302 到联通沃盘并带时效签名，所以 `lazy` 用 `parse:1` 嗅探
- 搜索页是客户端渲染，取不到数据，已设 `searchable: 0`

## 尚未完成

| 站 | 卡点 |
|---|---|
| `agedm.io` | 桌面/iPhone UA、模拟 iPhone 全部 403，判断为客户端特征放行，需抓 App 请求 |
| `502.girigirilove.com` | 桌面 UA / iPhone UA / Chrome 模拟 iPhone 均返回"暫不支持該地區訪問"，内容站只对 App 客户端放行 |



## 本地用

把 `drpy2.min.js`、`drpy-core-lite.min.js` 和要用的规则 js 放进盒子内部存储的 `TVBox` 文件夹，导入 `tvbox.json`。

## 说明

`drpy2.min.js`、`drpy-core-lite.min.js` 版权归原作者。源站内容版权归原站所有。
