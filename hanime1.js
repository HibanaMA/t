var rule = {
    title: 'Hanime1 - 多清晰度',
    host: 'https://hanime1.me',
    homeUrl: '/',
    url: '/search?genre=fyclass&page=fypage',
    searchUrl: '/search?query=**&page=fypage',
    detailUrl: 'https://hanime1.me/watch?v=fyid',

    class_name: '里番&泡面番&Motion Anime&3DCG&2.5D&2D动画&AI生成&MMD&Cosplay&新番预告',
    class_url: 'hanime&short&motion&3dcg&2.5d&2d&ai&mmd&cosplay&preview',

    searchable: 2,
    quickSearch: 0,
    filterable: 0,
    limit: 40,
    play_parse: true,

    headers: {
        'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 Chrome/120.0.0.0 Safari/537.36',
        'Referer': 'https://hanime1.me/'
    },

    推荐: `js:
        var html = request(HOST + '/');
        var blocks = jsp.pdfa(html, '.video-item-container');
        var seen = {};
        var out = [];

        blocks.forEach(function(b) {
            var link = jsp.pdfh(b, 'a.video-link&&href') ||
                       jsp.pdfh(b, 'a[href*="/watch?v="]&&href');

            var m = String(link).match(/[?&]v=(\\d+)/);
            if (!m || seen[m[1]]) return;
            seen[m[1]] = 1;

            var title = jsp.pdfh(b, '.title&&Text') ||
                        jsp.pdfh(b, 'a.video-link&&title') ||
                        jsp.pdfh(b, 'img&&alt');

            var pic = jsp.pdfh(b, 'img.main-thumb&&data-src') ||
                      jsp.pdfh(b, 'img.main-thumb&&src') ||
                      jsp.pdfh(b, 'img&&data-src') ||
                      jsp.pdfh(b, 'img&&src');

            if (pic.indexOf('//') === 0) {
                pic = 'https:' + pic;
            } else if (pic.indexOf('/') === 0) {
                pic = HOST + pic;
            }

            out.push({
                title: title || ('视频 ' + m[1]),
                url: m[1],
                img: pic,
                desc: ''
            });
        });

        setResult(out);
    `,

    // 分类：兼容首页卡片与搜索结果卡片
    一级: `js:
        var cate = String(MY_CATE || 'hanime');
        var page = Number(MY_PAGE || 1);

        var genres = {
            'hanime': '裏番',
            'short': '泡麵番',
            'motion': 'Motion Anime',
            '3dcg': '3DCG',
            '2.5d': '2.5D',
            '2d': '2D動畫',
            'ai': 'AI生成',
            'mmd': 'MMD',
            'cosplay': 'Cosplay',
            'preview': '新番預告'
        };

        var genre = genres[cate] || cate;
        var url = HOST + '/search?genre=' +
                  encodeURIComponent(genre);

        if (page > 1) {
            url += '&page=' + page;
        }

        var html = request(url);
        var seen = {};
        var out = [];

        // 第一种：原来的 video-item-container
        var oldBlocks = jsp.pdfa(
            html, '.video-item-container'
        );

        oldBlocks.forEach(function(b) {
            var link = jsp.pdfh(b, 'a.video-link&&href') ||
                       jsp.pdfh(b, 'a[href*="/watch?v="]&&href');

            var m = String(link).match(/[?&]v=(\\d+)/);
            if (!m || seen[m[1]]) return;

            var title = jsp.pdfh(b, '.title&&Text') ||
                        jsp.pdfh(b, 'img&&alt');

            var pic = jsp.pdfh(b, 'img.main-thumb&&data-src') ||
                      jsp.pdfh(b, 'img.main-thumb&&src') ||
                      jsp.pdfh(b, 'img&&src');

            if (pic.indexOf('//') === 0) {
                pic = 'https:' + pic;
            } else if (pic.indexOf('/') === 0) {
                pic = HOST + pic;
            }

            seen[m[1]] = 1;

            out.push({
                title: title || ('视频 ' + m[1]),
                url: m[1],
                img: pic,
                desc: ''
            });
        });

        // 第二种：里番、泡面番搜索结果布局
        // 先匹配带有视频卡片的链接
        var newBlocks = jsp.pdfa(
            html, 'a:has(.home-rows-videos-div)'
        );

        newBlocks.forEach(function(b) {
            var link = jsp.pdfh(b, 'a&&href') ||
                       jsp.pdfh(b, '&&href');

            var m = String(link).match(/[?&]v=(\\d+)/);
            if (!m || seen[m[1]]) return;

            var title = jsp.pdfh(
                b, '.home-rows-videos-title&&Text'
            );

            var pic = jsp.pdfh(
                b, '.video-card-inner img&&src'
            );

            if (pic.indexOf('//') === 0) {
                pic = 'https:' + pic;
            } else if (pic.indexOf('/') === 0) {
                pic = HOST + pic;
            }

            seen[m[1]] = 1;

            out.push({
                title: title || ('视频 ' + m[1]),
                url: m[1],
                img: pic,
                desc: ''
            });
        });

        setResult(out);
    `,

    搜索: `js:
        var page = Number(MY_PAGE || 1);
        var url = HOST + '/search?query=' +
                  encodeURIComponent(String(KEY || ''));

        if (page > 1) {
            url += '&page=' + page;
        }

        var html = request(url);
        var seen = {};
        var out = [];

        var blocks = jsp.pdfa(
            html, '.video-item-container'
        );

        blocks.forEach(function(b) {
            var link = jsp.pdfh(b, 'a.video-link&&href') ||
                       jsp.pdfh(b, 'a[href*="/watch?v="]&&href');

            var m = String(link).match(/[?&]v=(\\d+)/);
            if (!m || seen[m[1]]) return;
            seen[m[1]] = 1;

            var title = jsp.pdfh(b, '.title&&Text') ||
                        jsp.pdfh(b, 'img&&alt');

            var pic = jsp.pdfh(b, 'img.main-thumb&&data-src') ||
                      jsp.pdfh(b, 'img.main-thumb&&src') ||
                      jsp.pdfh(b, 'img&&src');

            if (pic.indexOf('//') === 0) {
                pic = 'https:' + pic;
            } else if (pic.indexOf('/') === 0) {
                pic = HOST + pic;
            }

            out.push({
                title: title || ('视频 ' + m[1]),
                url: m[1],
                img: pic,
                desc: ''
            });
        });

        setResult(out);
    `,

    二级: `js:
        var raw = String(input || '');
        var m = raw.match(/[?&]v=(\\d+)/);
        var id = m ? m[1] :
                 (/^\\d+$/.test(raw) ? raw : '');

        var html = request(HOST + '/watch?v=' + id);

        var title = jsp.pdfh(
            html, 'meta[property="og:title"]&&content'
        ) || jsp.pdfh(html, 'title&&Text') ||
             ('视频 ' + id);

        var pic = jsp.pdfh(
            html, 'meta[property="og:image"]&&content'
        );

        var desc = jsp.pdfh(
            html, 'meta[property="og:description"]&&content'
        );

        var eps = [];
        var seen = {};
        var links = jsp.pdfa(
            html, 'a[href*="/watch?v="]'
        );

        links.forEach(function(a) {
            var href = jsp.pdfh(a, 'a&&href') ||
                       jsp.pdfh(a, '&&href');

            var mm = String(href).match(/[?&]v=(\\d+)/);
            if (!mm || seen[mm[1]]) return;

            var epName = jsp.pdfh(a, 'a&&title') ||
                         jsp.pdfh(a, 'a&&Text') ||
                         jsp.pdfh(a, 'img&&alt') ||
                         ('视频 ' + mm[1]);

            if (!epName || epName.length > 100) return;

            seen[mm[1]] = 1;

            eps.push({
                id: mm[1],
                name: String(epName)
                    .replace(/[#$]/g, ' ')
                    .trim()
            });
        });

        if (!seen[id]) {
            eps.unshift({
                id: id,
                name: '当前视频'
            });
        }

        if (eps.length > 50) {
            eps = eps.slice(0, 50);
        }

        var play = eps.map(function(e) {
            return e.name + '$' + e.id;
        }).join('#');

        VOD = {
            vod_id: id,
            vod_name: title,
            vod_pic: pic,
            vod_content: desc,
            vod_remarks: '动态解析MP4',
            vod_play_from: 'Hanime1',
            vod_play_url: play
        };
    `,

    lazy: `js:
        var raw = String(input || '');
        var m = raw.match(/[?&]v=(\\d+)/);
        var id = m ? m[1] :
                 (/^\\d+$/.test(raw) ? raw : '');

        var pageUrl = HOST + '/watch?v=' + id;
        var html = request(pageUrl);

        var sources = [];
        var seen = {};

        function add(url, quality) {
            url = String(url || '')
                .replace(/&amp;/g, '&')
                .replace(/\\\\\\//g, '/');

            if (url.indexOf('//') === 0) {
                url = 'https:' + url;
            }

            if (url.indexOf('/') === 0) {
                url = HOST + url;
            }

            if (
                !/^https?:\\/\\//.test(url) ||
                !/\\.mp4(?:[?&#]|$)/i.test(url) ||
                seen[url]
            ) return;

            seen[url] = true;

            sources.push({
                url: url,
                q: Number(
                    quality ||
                    (url.match(/(480|720|1080)p/i) || [])[1] ||
                    0
                )
            });
        }

        var tags = String(html).match(
            /<(?:source|video|link)\\b[^>]*>/gi
        ) || [];

        tags.forEach(function(tag) {
            var u = tag.match(
                /(?:src|href)\\s*=\\s*['"]([^'"]+)['"]/i
            );

            var q = tag.match(
                /(?:size|label|res)\\s*=\\s*['"]?(480|720|1080)/i
            );

            if (u) {
                add(u[1], q ? q[1] : 0);
            }
        });

        var urls = String(html).match(
            /https?:\\/\\/[^\\s'"<>]+?\\.mp4(?:\\?[^\\s'"<>]*)?/gi
        ) || [];

        urls.forEach(function(u) {
            add(u, 0);
        });

        sources.sort(function(a, b) {
            return b.q - a.q;
        });

        input = {
            jx: 0,
            parse: 0,
            url: sources.length ?
                 sources[0].url : pageUrl,
            header: {
                'User-Agent': 'Mozilla/5.0',
                'Referer': pageUrl
            }
        };

        if (!sources.length) {
            input.jx = 1;
        }
    `
};
