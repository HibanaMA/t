var rule = {
    title: '劇迷Gimy 動漫',
    host: 'https://gimy.se',
    homeUrl: '/vodtype/4.html',
    url: '/vodshow/4-fyclass-------fypage---.html',
    searchUrl: '/vodsearch/**----------fypage---.html',
    detailUrl: '/voddetail/fyid.html',

    class_name: '全部動漫&日本動漫&國產動漫&歐美動漫&韓國動漫&台灣動漫',
    class_url: 'ALL&日本&中國大陸,中國,大陸,內地&歐美&韓國&台灣,臺灣,中國台灣',

    searchable: 2,
    quickSearch: 1,
    filterable: 0,
    limit: 36,
    play_parse: true,
    play_json: [],

    headers: {
        'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0.0.0 Safari/537.36',
        'Referer': 'https://gimy.se/'
    },

    推荐: `js:
        var html = request(HOST + '/vodtype/4.html');
        var items = pdfa(html, 'li.col-md-2');
        var out = [];
        var seen = {};
        items.forEach(function(li) {
            var href = pdfh(li, 'a.video-pic&&href') || pdfh(li, 'a&&href') || '';
            var id = (String(href).match(/\\/voddetail\\/(\\d+)/) || [])[1];
            if (!id || seen[id]) return;
            seen[id] = 1;
            var pic = pdfh(li, 'a.video-pic&&data-original') || '';
            if (pic && pic.indexOf('//') === 0) pic = 'https:' + pic;
            else if (pic && pic.indexOf('/') === 0) pic = HOST + pic;
            out.push({
                title: (pdfh(li, 'a.video-pic&&title') || pdfh(li, '.title a&&Text') || '').trim(),
                url: id,
                img: pic,
                desc: (pdfh(li, '.note&&Text') || '').trim()
            });
        });
        setResult(out.slice(0, 36));
    `,

    一级: `js:
        var cate = String(MY_CATE || 'ALL');
        var page = Number(MY_PAGE || 1);
        var url = cate === 'ALL'
            ? (HOST + '/vodshow/4--------' + page + '---.html')
            : (HOST + '/vodshow/4-' + encodeURIComponent(cate) + '-------' + page + '---.html');
        var html = request(url);
        var items = pdfa(html, 'li.col-md-2');
        var out = [];
        var seen = {};
        items.forEach(function(li) {
            var href = pdfh(li, 'a.video-pic&&href') || pdfh(li, 'a&&href') || '';
            var id = (String(href).match(/\\/voddetail\\/(\\d+)/) || [])[1];
            if (!id || seen[id]) return;
            seen[id] = 1;
            var pic = pdfh(li, 'a.video-pic&&data-original') || '';
            if (pic && pic.indexOf('//') === 0) pic = 'https:' + pic;
            else if (pic && pic.indexOf('/') === 0) pic = HOST + pic;
            out.push({
                title: (pdfh(li, 'a.video-pic&&title') || pdfh(li, '.title a&&Text') || '').trim(),
                url: id,
                img: pic,
                desc: (pdfh(li, '.note&&Text') || '').trim()
            });
        });
        setResult(out);
    `,

    搜索: `js:
        var kw = String(KEY || '');
        var page = Number(MY_PAGE || 1);
        var html = request(HOST + '/vodsearch/' + encodeURIComponent(kw) + '----------' + page + '---.html');
        var items = pdfa(html, 'li');
        var out = [];
        var seen = {};
        items.forEach(function(li) {
            var href = pdfh(li, 'a.video-pic&&href') || pdfh(li, 'a&&href') || '';
            var id = (String(href).match(/\\/voddetail\\/(\\d+)/) || [])[1];
            if (!id || seen[id]) return;
            seen[id] = 1;
            var pic = pdfh(li, 'a.video-pic&&data-original') || pdfh(li, 'img&&data-original') || '';
            if (pic && pic.indexOf('//') === 0) pic = 'https:' + pic;
            else if (pic && pic.indexOf('/') === 0) pic = HOST + pic;
            var title = (pdfh(li, 'a.video-pic&&title') || pdfh(li, 'h5 a&&Text') || pdfh(li, 'a&&title') || '').trim();
            if (!title) return;
            out.push({
                title: title,
                url: id,
                img: pic,
                desc: (pdfh(li, '.note&&Text') || '').trim()
            });
        });
        setResult(out);
    `,

    二级: `js:
        var raw = String(input || '');
        var id = (raw.match(/\\/voddetail\\/(\\d+)/) || [])[1] || (raw.match(/^\\d+$/) ? raw : '');
        if (!id) throw new Error('無法識別影片ID：' + raw);

        var html = request(HOST + '/voddetail/' + id + '.html');
        var name = (pdfh(html, 'h1&&Text') || '').trim();
        if (!name) {
            var tm = html.match(/<title[^>]*>([^<]+)<\\/title>/);
            name = tm ? String(tm[1]).split('-')[0].split('線上看')[0].trim() : '';
        }
        var pic = pdfh(html, 'a.video-pic&&data-original') || (html.match(/data-original="([^"]+)"/) || [])[1] || '';
        if (pic && pic.indexOf('//') === 0) pic = 'https:' + pic;
        else if (pic && pic.indexOf('/') === 0) pic = HOST + pic;

        var eps = [];
        var seen = {};
        var re = /<a[^>]+href="(\\/video\\/[^"]+\\.html)"[^>]*>[\\s\\S]*?<span class="episode-title">([^<]+)<\\/span>/g;
        var m;
        while ((m = re.exec(html)) !== null) {
            var epPath = m[1];
            if (seen[epPath]) continue;
            seen[epPath] = 1;
            eps.push(String(m[2]).replace(/[#$]/g, ' ').trim() + '$' + HOST + epPath);
        }
        if (!eps.length) {
            var re2 = /href="(\\/video\\/\\d+-\\d+\\.html)"[^>]*title="([^"]+)"/g;
            while ((m = re2.exec(html)) !== null) {
                if (seen[m[1]]) continue;
                seen[m[1]] = 1;
                eps.push(String(m[2]).replace(/[#$]/g, ' ').trim() + '$' + HOST + m[1]);
            }
        }
        // 页面默认倒序，翻转为正序第1集起
        if (html.indexOf('data-gimy-episode-order="reverse"') > 0 && eps.length > 1) {
            eps.reverse();
        }
        if (!eps.length) throw new Error('未找到劇集列表');

        VOD = {
            vod_id: id,
            vod_name: name,
            vod_pic: pic,
            vod_remarks: '共' + eps.length + '集',
            vod_content: (pdfh(html, '.details-content-all&&Text') || pdfh(html, '.plot&&Text') || '').trim(),
            vod_play_from: 'Gimy動漫',
            vod_play_url: eps.join('#')
        };
    `,

    lazy: `js:
        var epPath = String(input || '').trim();
        if (!epPath) throw new Error('無法識別劇集');
        var url = epPath.indexOf('http') === 0 ? epPath : (HOST + epPath);
        var html = request(url, {headers: {'Referer': HOST + '/'}});
        var pm = html.match(/player_aaaa\\s*=\\s*(\\{[\\s\\S]*?\\})\\s*<\\/script>/);
        if (!pm) throw new Error('未找到播放器配置');
        var pj = JSON.parse(pm[1]);
        var playUrl = String(pj.url || '');
        if (!/^https?:/.test(playUrl)) throw new Error('未解析到直鏈：' + playUrl);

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
