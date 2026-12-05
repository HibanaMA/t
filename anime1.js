var animeYears = [];
for (var y = new Date().getFullYear(); y >= 1980; y--) {
    animeYears.push(String(y));
}

var rule = {
    title: 'Anime1 動畫 - 自動授權',
    host: 'https://anime1.me',
    homeUrl: '/',
    url: '/?cat=fyclass',
    detailUrl: 'https://anime1.me/?cat=fyid',
    searchUrl: '/?s=**',

    class_name: '最新更新&全部動漫&' +
        animeYears.map(function(y) {
            return y + '年';
        }).join('&'),

    class_url: 'latest&all&' + animeYears.join('&'),

    searchable: 2,
    quickSearch: 0,
    filterable: 0,
    limit: 60,
    play_parse: true,

    headers: {
        'User-Agent': 'Mozilla/5.0',
        'Referer': 'https://anime1.me/'
    },

    // ==========================
    // 播放：自动请求 API + Cookie
    // ==========================
    lazy: `js:
        var raw = String(input || '');
        var video = '';
        var cookie = '';
        var diagnostic = '';

        var hd = {
            'User-Agent': 'Mozilla/5.0',
            'Referer': 'https://anime1.me/'
        };

        try {
            var response = request(
                'https://v.anime1.me/api',
                {
                    method: 'POST',
                    withHeaders: true,
                    headers: {
                        'Referer': 'https://anime1.me/',
                        'Origin': 'https://anime1.me',
                        'Content-Type': 'application/x-www-form-urlencoded',
                        'User-Agent': 'Mozilla/5.0'
                    },
                    body: 'd=' + raw
                }
            );

            var envelope = response;

            if (typeof envelope === 'string') {
                envelope = JSON.parse(envelope);
            }

            var payload = envelope;
            var responseHeaders = null;

            if (envelope && typeof envelope === 'object') {
                responseHeaders =
                    envelope.headers ||
                    envelope.header ||
                    envelope.responseHeaders ||
                    envelope.response_headers ||
                    null;

                if (envelope.body !== undefined) {
                    payload = envelope.body;
                } else if (envelope.content !== undefined) {
                    payload = envelope.content;
                } else if (
                    envelope.data !== undefined &&
                    !envelope.s
                ) {
                    payload = envelope.data;
                }
            }

            if (typeof payload === 'string') {
                payload = JSON.parse(payload);
            }

            // 获取视频地址
            if (payload && payload.s && payload.s.length) {
                video = String(payload.s[0].src || '');
            }

            if (video.indexOf('//') === 0) {
                video = 'https:' + video;
            }

            // 收集 Set-Cookie 响应头
            var cookieText = [];

            function scanHeaders(h) {
                if (!h) return;

                if (typeof h === 'string') {
                    cookieText.push(h);

                    try {
                        var obj = JSON.parse(h);
                        if (obj && typeof obj === 'object') {
                            scanHeaders(obj);
                        }
                    } catch (e) {}

                } else if (Array.isArray(h)) {
                    h.forEach(scanHeaders);

                } else if (typeof h === 'object') {
                    Object.keys(h).forEach(function(k) {
                        if (
                            k.toLowerCase() === 'set-cookie' ||
                            k.toLowerCase() === 'set_cookie'
                        ) {
                            scanHeaders(h[k]);
                        }
                    });
                }
            }

            scanHeaders(responseHeaders);

            if (envelope && typeof envelope === 'object') {
                scanHeaders(envelope['Set-Cookie']);
                scanHeaders(envelope['set-cookie']);
                scanHeaders(envelope.cookies);
            }

            // 分别提取 e / h / p
            var found = {};
            var all = cookieText.join('\\n');

            ['e', 'h', 'p'].forEach(function(name) {
                var re = new RegExp(
                    '(?:^|[,\\\\n]\\\\s*|set-cookie\\\\s*:\\\\s*)' +
                    name +
                    '=([^;,\\\\s]+)',
                    'i'
                );

                var match = re.exec(all);

                if (match) {
                    found[name] = match[1];
                }
            });

            if (found.e && found.h && found.p) {
                cookie =
                    'e=' + found.e +
                    '; h=' + found.h +
                    '; p=' + found.p;
            }

            if (!cookie) {
                diagnostic =
                    'API视频=' + !!video +
                    '，响应头=' + !!responseHeaders +
                    '，Cookie=' + Object.keys(found).join('/');
            }

        } catch (err) {
            diagnostic = '请求异常: ' + String(err);
        }

        if (cookie) {
            hd.Cookie = cookie;
        }

        if (diagnostic && typeof log === 'function') {
            log('Anime1自动授权: ' + diagnostic);
        }

        input = {
            jx: 0,
            parse: 0,
            url: video ||
                'https://example.com/anime1_no_video.mp4',
            header: hd
        };
    `,

    // ==========================
    // 首页推荐
    // ==========================
    推荐: `js:
        var a = JSON.parse(
            request(HOST + '/animelist.json')
        );

        setResult(
            a.filter(function(x) {
                return Array.isArray(x) &&
                    Number(x[0]) > 0;
            })
            .slice(0, 60)
            .map(function(x) {
                return {
                    title: String(x[1]),
                    url: String(x[0]),
                    desc: String(x[3]) + ' · ' + String(x[2]),
                    img: ''
                };
            })
        );
    `,

    // ==========================
    // 年份分类与分页
    // ==========================
    一级: `js:
        var a = JSON.parse(
            request(HOST + '/animelist.json')
        );

        var cate = String(MY_CATE || 'latest');
        var page = Number(MY_PAGE || 1);

        var list = a.filter(function(x) {
            if (!Array.isArray(x) || Number(x[0]) <= 0) {
                return false;
            }

            if (cate === 'latest' || cate === 'all') {
                return true;
            }

            var ys = String(x[3]).match(
                /(?:19|20)\\d{2}/g
            ) || [];

            return ys.indexOf(cate) >= 0;
        });

        var start = (page - 1) * 60;

        setResult(
            list.slice(start, start + 60)
                .map(function(x) {
                    return {
                        title: String(x[1]),
                        url: String(x[0]),
                        desc: String(x[3]) +
                            ' · ' + String(x[2]),
                        img: ''
                    };
                })
        );
    `,

    // ==========================
    // 动画详情与全部剧集
    // ==========================
    二级: `js:
        var raw = String(input || '');
        var m = raw.match(/[?&]cat=(\\d+)/);

        var id = m
            ? m[1]
            : (/^\\d+$/.test(raw) ? raw : '');

        var name = 'Anime1 動畫';
        var status = '';
        var year = '';
        var season = '';
        var group = '';

        var catalog = JSON.parse(
            request(HOST + '/animelist.json')
        );

        catalog.forEach(function(x) {
            if (
                Array.isArray(x) &&
                String(x[0]) === id
            ) {
                name = String(x[1] || name);
                status = String(x[2] || '');
                year = String(x[3] || '');
                season = String(x[4] || '');
                group = String(x[5] || '');
            }
        });

        var episodes = [];
        var seen = {};

        // 最多读取 30 页
        for (var p = 1; p <= 30; p++) {
            var pageUrl = HOST + '/?cat=' + id;

            if (p > 1) {
                pageUrl += '&paged=' + p;
            }

            var html = request(pageUrl);

            var blocks = jsp.pdfa(
                html,
                'article.result.result-default.category-general'
            );

            if (!blocks.length) {
                blocks = jsp.pdfa(html, 'article');
            }

            if (!blocks.length) break;

            var added = 0;

            blocks.forEach(function(block) {
                var title =
                    jsp.pdfh(
                        block,
                        '.article_container > h1&&Text'
                    ) ||
                    jsp.pdfh(
                        block,
                        '.entry-title&&Text'
                    ) ||
                    jsp.pdfh(
                        block,
                        'h1&&Text'
                    );

                var req = jsp.pdfh(
                    block,
                    '[data-apireq]&&data-apireq'
                );

                if (!req || seen[req]) return;

                seen[req] = true;

                var epMatch = String(title).match(
                    /\\[([^\\]]+)\\]/
                );

                var epName = (
                    epMatch
                        ? epMatch[1]
                        : String(title || episodes.length + 1)
                ).replace(/[#$]/g, ' ');

                episodes.push({
                    name: epName,
                    url: req
                });

                added++;
            });

            if (!added) break;
        }

        episodes.reverse();

        var playList = episodes.map(function(ep) {
            return ep.name + '$' + ep.url;
        });

        VOD = {
            vod_id: id,
            vod_name: name,
            vod_pic: '',
            vod_year: year,
            vod_remarks: status,
            vod_actor: group,
            vod_content:
                '年份：' + year +
                '\\n状态：' + status +
                '\\n剧集数：' + episodes.length +
                '\\n播放方式：API自动获取授权Cookie',
            vod_play_from: 'Anime1-自动授權',
            vod_play_url: playList.join('#')
        };
    `,

    // ==========================
    // 搜索
    // ==========================
    搜索: `js:
        var a = JSON.parse(
            request(HOST + '/animelist.json')
        );

        var q = String(KEY || '').toLowerCase();

        setResult(
            a.filter(function(x) {
                return Array.isArray(x) &&
                    Number(x[0]) > 0 &&
                    String(x[1])
                        .toLowerCase()
                        .indexOf(q) >= 0;
            })
            .slice(0, 100)
            .map(function(x) {
                return {
                    title: String(x[1]),
                    url: String(x[0]),
                    desc: String(x[3]) +
                        ' · ' + String(x[2]),
                    img: ''
                };
            })
        );
    `
};
