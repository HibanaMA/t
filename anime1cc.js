var rule = {
    title: 'Anime1.cc',
    host: 'https://anime1.cc',
    homeUrl: '/category/2026/',
    url: '/category/fyclass/',
    searchUrl: '/search?q=**',
    detailUrl: '/fyid/',

    class_name: '2026&2025&2024&2023&2022&2021&2020&2019&2018',
    class_url: '2026&2025&2024&2023&2022&2021&2020&2019&2018',

    searchable: 2,
    quickSearch: 1,
    filterable: 0,
    limit: 60,
    play_parse: true,
    play_json: [],

    headers: {
        'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0.0.0 Safari/537.36',
        'Referer': 'https://anime1.cc/'
    },

    推荐: `js:
        var html = request(HOST + '/category/2026/');
        var out = [];
        var seen = {};
        var re = /<a[^>]+href="\\/(\\d{6,})(?:-[\\d\\-]+|\\/)?"[^>]*>([^<]{1,80})<\\/a>/g;
        var m;
        while ((m = re.exec(html)) !== null) {
            var sid = m[1];
            if (seen[sid]) continue;
            var txt = String(m[2]).replace(/\\s+/g, ' ').trim();
            if (!txt) continue;
            seen[sid] = 1;
            var ep = (txt.match(/\\[(\\d+)\\]/) || [])[1] || '';
            var name = txt.replace(/\\s*\\[\\d+\\]\\s*$/, '').replace(/\\s*\\(\\d+\\)\\s*$/, '').trim();
            out.push({
                title: name || txt,
                url: sid,
                img: '',
                desc: ep ? ('更新至第' + ep + '集') : ''
            });
            if (out.length >= 60) break;
        }
        setResult(out);
    `,

    一级: `js:
        var cate = String(MY_CATE || '2026');
        var page = Number(MY_PAGE || 1);
        var html = request(HOST + '/category/' + cate + '/');
        var out = [];
        var seen = {};
        var re = /<a[^>]+href="\\/(\\d{6,})(?:-[\\d\\-]+|\\/)?"[^>]*>([^<]{1,80})<\\/a>/g;
        var m;
        while ((m = re.exec(html)) !== null) {
            var sid = m[1];
            if (seen[sid]) continue;
            var txt = String(m[2]).replace(/\\s+/g, ' ').trim();
            if (!txt) continue;
            seen[sid] = 1;
            var ep = (txt.match(/\\[(\\d+)\\]/) || [])[1] || '';
            var name = txt.replace(/\\s*\\[\\d+\\]\\s*$/, '').replace(/\\s*\\(\\d+\\)\\s*$/, '').trim();
            out.push({
                title: name || txt,
                url: sid,
                img: '',
                desc: ep ? ('更新至第' + ep + '集') : ''
            });
        }
        var start = (page - 1) * 60;
        setResult(out.slice(start, start + 60));
    `,

    搜索: `js:
        var kw = String(KEY || '');
        var html = request(HOST + '/search?q=' + encodeURIComponent(kw));
        var out = [];
        var seen = {};
        var re = /<a[^>]+href="\\/(\\d{6,})\\/"[^>]*>([\\s\\S]{1,200}?)<\\/a>/g;
        var m;
        while ((m = re.exec(html)) !== null) {
            var sid = m[1];
            if (seen[sid]) continue;
            var txt = String(m[2]).replace(/<[^>]+>/g, '').replace(/\\s+/g, ' ').trim();
            if (!txt) continue;
            seen[sid] = 1;
            out.push({
                title: txt,
                url: sid,
                img: '',
                desc: ''
            });
        }
        setResult(out.slice(0, 60));
    `,

    二级: `js:
        var raw = String(input || '');
        var sid = (raw.match(/(\\d{6,})/) || [])[1];
        if (!sid) throw new Error('無法識別番劇ID：' + raw);

        var html = request(HOST + '/' + sid + '/');
        var name = '';
        var tm = html.match(/<title[^>]*>([^<]+)<\\/title>/);
        if (tm) name = String(tm[1]).split(' - ')[0].trim();

        var eps = [];
        var seen = {};
        var re = new RegExp('href="(\\\\/' + sid + '-\\\\d+-(\\\\d+))"', 'g');
        var m;
        while ((m = re.exec(html)) !== null) {
            var path = m[1];
            if (seen[path]) continue;
            seen[path] = 1;
            var epNum = parseInt(m[2], 10);
            eps.push({
                n: isNaN(epNum) ? 0 : epNum,
                s: '第' + (isNaN(epNum) ? m[2] : epNum) + '集$' + path
            });
        }
        eps.sort(function(a, b) { return a.n - b.n; });
        var playList = eps.map(function(x) { return x.s; });
        if (!playList.length) throw new Error('未找到劇集列表');

        VOD = {
            vod_id: sid,
            vod_name: name || ('Anime1_' + sid),
            vod_pic: '',
            vod_remarks: '共' + playList.length + '集',
            vod_content: '來源：Anime1.cc',
            vod_play_from: 'Anime1.cc',
            vod_play_url: playList.join('#')
        };
    `,

    lazy: `js:
        var path = String(input || '').trim();
        if (!path) throw new Error('無法識別劇集');
        var url = path.indexOf('http') === 0 ? path : (HOST + path);
        var html = request(url, {headers: {'Referer': HOST + '/'}});

        var playUrl = '';
        var im = html.match(/<iframe[^>]+src="([^"]+)"/i);
        if (im) {
            var src = im[1].replace(/&amp;/g, '&');
            var um = src.match(/[?&]url=([^&]+)/);
            if (um) playUrl = decodeURIComponent(um[1]);
        }
        if (!playUrl) {
            var sm = html.match(/(https?:\\/\\/[^"'\\s<>\\\\]+\\.(?:m3u8|mp4)[^"'\\s<>\\\\]*)/i);
            if (sm) playUrl = sm[1];
        }
        if (!/^https?:/.test(playUrl)) throw new Error('未解析到直鏈');

        input = {
            jx: 0,
            parse: 0,
            url: playUrl,
            header: {
                'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0.0.0 Safari/537.36'
            }
        };
    `
};
