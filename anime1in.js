var rule = {
    title: 'Anime1.in',
    host: 'https://anime1.in',
    homeUrl: '/',
    url: '/y-fyclass',
    searchUrl: '/?s=**',
    detailUrl: '/fyid/',

    class_name: '2026&2025&2024&2023&2022&2021&2020&2019&2018&2017&2016&2015',
    class_url: '2026&2025&2024&2023&2022&2021&2020&2019&2018&2017&2016&2015',

    searchable: 2,
    quickSearch: 1,
    filterable: 0,
    limit: 60,
    play_parse: true,
    play_json: [],

    headers: {
        'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/122.0.0.0 Safari/537.36',
        'Referer': 'https://anime1.in/'
    },

    推荐: `js:
        var html = request(HOST + '/y-2026');
        var rows = pdfa(html, 'tbody tr');
        var out = [];

        rows.forEach(function(tr) {
            var href = pdfh(tr, 'a&&href');
            var name = pdfh(tr, 'a&&Text');
            if (!href || !name) return;

            var slug = String(href).replace(/^\\/+|\\/+$/g, '');
            if (!slug) return;

            out.push({ title: String(name).trim(), url: slug, img: '', desc: '' });
        });

        setResult(out.slice(0, 60));
    `,

    一级: `js:
        var cate = String(MY_CATE || '2026');
        var page = Number(MY_PAGE || 1);
        var html = request(HOST + '/y-' + cate);
        var rows = pdfa(html, 'tbody tr');
        var out = [];

        rows.forEach(function(tr) {
            var href = pdfh(tr, 'a&&href');
            var name = pdfh(tr, 'a&&Text');
            if (!href || !name) return;

            var slug = String(href).replace(/^\\/+|\\/+$/g, '');
            if (!slug) return;

            out.push({ title: String(name).trim(), url: slug, img: '', desc: '' });
        });

        var start = (page - 1) * 60;
        setResult(out.slice(start, start + 60));
    `,

    搜索: `js:
        var kw = String(KEY || '');
        var html = request(HOST + '/?s=' + encodeURIComponent(kw));
        var rows = pdfa(html, 'tbody tr');
        var out = [];

        rows.forEach(function(tr) {
            var href = pdfh(tr, 'a&&href');
            var name = pdfh(tr, 'a&&Text');
            if (!href || !name) return;
            var slug = String(href).replace(/^\\/+|\\/+$/g, '');
            if (!slug) return;
            out.push({ title: String(name).trim(), url: slug, img: '', desc: '' });
        });

        if (!out.length) {
            var as = pdfa(html, 'article');
            as.forEach(function(art) {
                var href = pdfh(art, 'a&&href');
                var name = pdfh(art, '.entry-title&&Text') || pdfh(art, 'a&&Text');
                if (!href || !name) return;
                var slug = String(href).replace(/^https?:\\/\\/[^\\/]+\\//, '').replace(/^\\/+|\\/+$/g, '');
                if (!slug || slug.indexOf('?') >= 0) return;
                out.push({ title: String(name).trim(), url: slug, img: '', desc: '' });
            });
        }

        setResult(out.slice(0, 60));
    `,

    二级: `js:
        // drpy 的 input 是 detailUrl 拼出的 URL，形如 /2026-xxx/
        var raw = String(input || '');
        var slug = raw.replace(/^https?:\\/\\/[^\\/]+\\//, '')
                      .replace(/[?#].*$/, '')
                      .replace(/^\\/+|\\/+$/g, '');
        if (!slug) throw new Error('无法识别影片：' + raw);

        var html = request(HOST + '/' + slug + '/');

        var name = '';
        var t = html.match(/<title[^>]*>([^<]*)<\\/title>/);
        if (t) name = String(t[1]).split('&#8211;')[0].split('–')[0].trim();

        var eps = [];
        var seen = {};
        var as = pdfa(html, 'a');

        as.forEach(function(a) {
            var href = pdfh(a, 'a&&href') || '';
            var txt = pdfh(a, 'a&&Text') || '';

            // 必须是以本剧 slug 开头的集链接，避免混入同页的其他番剧
            var prefix = '/' + slug + '-';
            if (String(href).indexOf(prefix) !== 0) return;

            var m = String(href).match(/-(\\d{5,})\\/?$/);
            if (!m) return;

            var key = m[1];
            if (seen[key]) return;
            seen[key] = 1;

            // 链接文本是 "番剧名 [12]"，取方括号里的集数
            var num = (String(txt).match(/\\[(\\d+)\\]/) || [])[1];
            if (num === undefined) num = Math.floor(Number(key) / 1000) - 10000;
            if (!(num >= 0)) return;

            eps.push({ n: Number(num), s: '第' + Number(num) + '集$' + slug + '-' + key });
        });

        if (!eps.length) {
            var re = new RegExp('\\/' + slug + '-(\\\\d{5,})', 'g');
            var mm;
            while ((mm = re.exec(html)) !== null) {
                if (seen[mm[1]]) continue;
                seen[mm[1]] = 1;
                var n2 = Math.floor(Number(mm[1]) / 1000) - 10000;
                if (!(n2 >= 0)) continue;
                eps.push({ n: n2, s: '第' + n2 + '集$' + slug + '-' + mm[1] });
            }
        }

        eps.sort(function(x, y) { return x.n - y.n; });

        var playList = [];
        eps.forEach(function(x) { playList.push(x.s); });

        var lastEp = eps.length ? eps[eps.length - 1].n : 0;

        // 有些条目（特别篇/归档页）页面上没有集链接，给个兜底项，至少能打开原页面
        if (!playList.length) {
            playList.push('原页面$RAW:' + slug);
        }

        VOD = {
            vod_id: slug,
            vod_name: name,
            vod_pic: '',
            vod_remarks: lastEp ? ('更新至第' + lastEp + '集') : '',
            vod_content: '来源：anime1.in\\n集数：' + eps.length,
            vod_play_from: 'Anime1.in',
            vod_play_url: playList.join('#')
        };
    `,

    lazy: `js:
        var ep = String(input || '').replace(/^\\/+|\\/+$/g, '');
        if (!ep) throw new Error('无法识别剧集');

        if (ep.indexOf('RAW:') === 0) {
            input = {
                jx: 0,
                parse: 0,
                url: HOST + '/' + ep.slice(4) + '/',
                header: {
                    'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 Chrome/122.0.0.0 Safari/537.36',
                    'Referer': HOST + '/'
                }
            };
        } else {
        var html = request(HOST + '/' + ep);
        var frame = pdfh(html, 'iframe&&src') || '';

        if (!frame) throw new Error('未找到播放框架');

        if (frame.indexOf('//') === 0) frame = 'https:' + frame;
        else if (frame.indexOf('/') === 0) frame = HOST + frame;

        var ph = request(frame, {headers: {'Referer': HOST + '/'}});
        var src = '';

        var sm = ph.match(/<source[^>]+src="([^"]+)"/i);
        if (sm) src = sm[1];
        if (!src) {
            var sm2 = ph.match(/(https?:[^"'\\s<>\\\\]+\\.(?:m3u8|mp4)[^"'\\s<>\\\\]*)/i);
            if (sm2) src = sm2[1].replace(/\\\\\\//g, '/');
        }

        if (!src) throw new Error('未解析到播放地址');

        input = {
            jx: 0,
            parse: 0,
            url: src,
            header: {
                'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 Chrome/122.0.0.0 Safari/537.36',
                'Referer': HOST + '/'
            }
        };
        }
    `
};
