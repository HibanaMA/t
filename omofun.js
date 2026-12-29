var rule = {
    title: 'OmoFun 动漫',
    host: 'https://omofun.in',
    homeUrl: '/vod/type/anime.html',
    url: '/vod/type/fyclass&page=fypage',
    searchUrl: '/vod/search.html?wd=**',
    detailUrl: '/vod/detail/fyid.html',

    class_name: '全部动漫&日本动漫&国产动漫&欧美动漫&动漫电影',
    class_url: 'anime.html?all=1&anime.html?country=jp&anime.html?country=cn&anime.html?country=us&movie.html?all=1',

    searchable: 2,
    quickSearch: 1,
    filterable: 0,
    limit: 48,
    play_parse: true,
    play_json: [],

    headers: {
        'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0.0.0 Safari/537.36',
        'Referer': 'https://omofun.in/'
    },

    推荐: `js:
        var html = request(HOST + '/vod/type/anime.html?country=jp');
        var items = pdfa(html, 'a.module-poster-item');
        var out = [];
        var seen = {};
        items.forEach(function(a) {
            var href = pdfh(a, 'a&&href') || '';
            var id = (String(href).match(/\\/vod\\/detail\\/(\\d+)\\.html/) || [])[1];
            if (!id || seen[id]) return;
            seen[id] = 1;
            var img = pdfh(a, 'img&&data-original') || pdfh(a, 'img&&src') || '';
            if (img && img.indexOf('/') === 0) img = HOST + img;
            out.push({
                title: (pdfh(a, 'a&&title') || pdfh(a, 'img&&alt') || '').trim(),
                url: id,
                img: img,
                desc: (pdfh(a, '.module-item-note&&Text') || '').trim()
            });
        });
        setResult(out.slice(0, 48));
    `,

    一级: `js:
        var cate = String(MY_CATE || 'anime.html?all=1');
        var page = Number(MY_PAGE || 1);
        var url = HOST + '/vod/type/' + cate + '&page=' + page;
        var html = request(url);
        var items = pdfa(html, 'a.module-poster-item');
        var out = [];
        var seen = {};
        items.forEach(function(a) {
            var href = pdfh(a, 'a&&href') || '';
            var id = (String(href).match(/\\/vod\\/detail\\/(\\d+)\\.html/) || [])[1];
            if (!id || seen[id]) return;
            seen[id] = 1;
            var img = pdfh(a, 'img&&data-original') || pdfh(a, 'img&&src') || '';
            if (img && img.indexOf('/') === 0) img = HOST + img;
            out.push({
                title: (pdfh(a, 'a&&title') || pdfh(a, 'img&&alt') || '').trim(),
                url: id,
                img: img,
                desc: (pdfh(a, '.module-item-note&&Text') || '').trim()
            });
        });
        setResult(out);
    `,

    搜索: `js:
        var kw = String(KEY || '');
        var html = request(HOST + '/vod/search.html?wd=' + encodeURIComponent(kw));
        var out = [];
        var seen = {};
        var cards = pdfa(html, '.module-card-item');
        if (!cards.length) cards = pdfa(html, 'a.module-poster-item');
        cards.forEach(function(c) {
            var href = pdfh(c, 'a&&href') || '';
            var id = (String(href).match(/\\/vod\\/detail\\/(\\d+)\\.html/) || [])[1];
            if (!id || seen[id]) return;
            seen[id] = 1;
            var img = pdfh(c, 'img&&data-original') || pdfh(c, 'img&&src') || '';
            if (img && img.indexOf('/') === 0) img = HOST + img;
            var title = (pdfh(c, '.module-card-item-title a&&Text') || pdfh(c, 'a&&title') || pdfh(c, 'img&&alt') || '').trim();
            out.push({
                title: title,
                url: id,
                img: img,
                desc: (pdfh(c, '.module-item-note&&Text') || '').trim()
            });
        });
        setResult(out);
    `,

    二级: `js:
        var raw = String(input || '');
        var id = (raw.match(/\\/vod\\/detail\\/(\\d+)/) || [])[1] || (raw.match(/^\\d+$/) ? raw : '');
        if (!id) throw new Error('无法识别影片ID：' + raw);

        var html = request(HOST + '/vod/detail/' + id + '.html');
        var name = (pdfh(html, 'h1&&Text') || '').trim();
        if (!name) {
            var tm = html.match(/<title[^>]*>([^<]+)<\\/title>/);
            name = tm ? String(tm[1]).split('详情介绍')[0].split('-')[0].trim() : '';
        }
        var pic = pdfh(html, '.module-item-pic img&&data-original') || pdfh(html, '.module-item-pic img&&src') || '';
        if (pic && pic.indexOf('/') === 0) pic = HOST + pic;
        var content = (pdfh(html, '.module-info-introduction-content&&Text') || '').trim();

        var eps = [];
        var seen = {};
        var re = /<a[^>]+href="\\/vod\\/play\\/(\\d+)\\/([^"\\/]+)\\.html"[^>]*>([\\s\\S]{1,120}?)<\\/a>/g;
        var m;
        while ((m = re.exec(html)) !== null) {
            var epKey = m[1] + '/' + m[2];
            var epTxt = String(m[3]).replace(/<[^>]+>/g, '').replace(/[#$]/g, ' ').trim();
            if (!epTxt || epTxt === '立即播放' || epTxt === '播放') continue;
            if (seen[epKey]) continue;
            seen[epKey] = 1;
            eps.push(epTxt + '$' + HOST + '/vod/play/' + epKey + '.html');
        }
        if (!eps.length) throw new Error('未找到剧集列表');

        VOD = {
            vod_id: id,
            vod_name: name,
            vod_pic: pic,
            vod_remarks: '共' + eps.length + '集',
            vod_content: content,
            vod_play_from: 'OmoFun多线',
            vod_play_url: eps.join('#')
        };
    `,

    lazy: `js:
        var rawIn = String(input || '').trim();
        var km = rawIn.match(/\\/vod\\/play\\/(\\d+\\/[^\\/.]+)/) || rawIn.match(/^(\\d+\\/[^\\/]+)$/);
        var epKey = km ? km[1] : '';
        if (!epKey) throw new Error('无法识别剧集：' + rawIn);

        var raw = request(HOST + '/_dyn_plays/' + epKey, {
            headers: {
                'Referer': HOST + '/vod/play/' + epKey + '.html',
                'Accept': 'application/json'
            }
        });
        var j = null;
        try { j = JSON.parse(raw); } catch (e) { j = null; }
        var plays = (j && j.video_plays) || [];
        if (!plays.length) throw new Error('未获取到播放线路');

        // 优先选择经过 206 验证的稳定线路
        var prefer = ['mdzy', 'hnzy', 'jyzy', 'yhzy', 'ryzy', 'hyzy', 'bfzy'];
        var chosen = '';
        for (var i = 0; i < prefer.length; i++) {
            for (var k = 0; k < plays.length; k++) {
                if (plays[k].src_site === prefer[i] && /^https?:/.test(String(plays[k].play_data || ''))) {
                    chosen = String(plays[k].play_data);
                    break;
                }
            }
            if (chosen) break;
        }
        if (!chosen) {
            for (var k2 = 0; k2 < plays.length; k2++) {
                if (/^https?:/.test(String(plays[k2].play_data || ''))) {
                    chosen = String(plays[k2].play_data);
                    break;
                }
            }
        }
        if (!chosen) throw new Error('播放地址无效');

        input = {
            jx: 0,
            parse: 0,
            url: chosen,
            header: {
                'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0.0.0 Safari/537.36'
            }
        };
    `
};
