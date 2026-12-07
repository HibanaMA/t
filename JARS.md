# spider jar 转存对照表

三份配置的引擎 jar 都转存到这里了，md5 与原作者声明完全一致。
**作用**：原图床/网盘挂了的时候，把配置里 `spider` 那一行换成右边的地址即可，配置其余部分不用动。

| 配置 | 原 spider 地址 | 转存地址 | md5 | 大小 |
|---|---|---|---|---|
| 肥猫（`fm.json`） | `http://w.junce.dpdns.org/PandaQ261207c.png` | `https://hibanama.github.io/t/spider.png` | `5385def0705ac4c16cb7b5d4ea5b28ac` | 1.1 MB |
| 片单/饭太硬 | `https://xiuxiu-pro-new.meitudata.com/posters/59a0...jpg` | `https://hibanama.github.io/t/spider2.png` | `95f26899d1e3329c032aff66d595eed2` | 1.3 MB |
| 摸鱼/高仿全套 | `http://oss4liview.moji.com/thd_file/2026/12/08/a716...jpg` | `https://hibanama.github.io/t/spider3.png` | `c46facad4c413b8e959aeedb1413e1ba` | 1.0 MB |
| 工学院版 | `https://qiniu.gongxueyun.com/upload/.../905948676_2_1795953602223.jar` | `https://hibanama.github.io/t/spider4.jar` | `2060e2de432396fb0244d0f0f4f56702` | 3.9 MB |

## 用法

配置里的 `spider` 长这样：

```json
"spider": "原地址;md5;xxxx"
```

换成：

```json
"spider": "https://hibanama.github.io/t/spider2.png;md5;95f26899d1e3329c032aff66d595eed2"
```

**`;md5;` 那一段必须保留**，TVBox 靠它校验 jar 有没有被篡改，对不上会拒绝加载。

## 已装配好的配置

| 文件 | 内容 | jar |
|---|---|---|
| `fm.json` | 肥猫整包，41 站，含 14 条去广告规则、直播源 | spider.png |
| `ft.json` | 片单/饭太硬，44 站，含 6 个解析、5 个直播源 | spider2.png |

另外两份（摸鱼全套、工学院版）的配置内容我没有转存，你直接导入原地址即可；万一 `spider` 加载失败，照上表把那一行换掉。

## 为什么只转 jar 不转配置

jar 是二进制包，原作者放在各种图床/网盘上，链接说没就没；配置 JSON 是纯文本，原地址通常还能访问，且随时可能更新站点 ext，转存反而会过期。

**jar 转存 + 配置用原地址**，是最省事也最耐用的组合。
