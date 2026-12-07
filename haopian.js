var rule = {
    title: '好片严选',
    host: 'https://haopianwang.com',
    homeUrl: '/',
    url: '/vodshow/fyclass/page/fypage.html',
    searchUrl: '',
    detailUrl: '/voddetail/fyid.html',

    class_name: '电影&剧集&综艺&动漫',
    class_url: '1&2&3&4',

    searchable: 0,
    quickSearch: 0,
    filterable: 0,
    limit: 36,
    play_parse: true,
    play_json: [],

    headers: {
        'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/122.0.0.0 Safari/537.36',
        'Referer': 'https://haopianwang.com/'
    },

    推荐: `js:
        var html = request(HOST + '/vodshow/1/page/1.html');
        var cards = pdfa(html, 'div.hp-card');
        var out = [];

        cards.forEach(function(it) {
            var href = pdfh(it, 'a.hp-card-poster&&href') || '';
            var id = (String(href).match(/\\/voddetail\\/(\\d+)\\.html/) || [])[1];
            if (!id) return;

            var img = pdfh(it, 'img.hp-card-img&&data-fallback') ||
                      pdfh(it, 'img.hp-card-img&&src') || '';

            out.push({
                title: pdfh(it, 'a.hp-card-poster&&title') || '',
                url: id,
                img: String(img),
                desc: ''
            });
        });

        setResult(out.slice(0, 36));
    `,

    一级: `js:
        var cate = String(MY_CATE || '1');
        var page = Number(MY_PAGE || 1);
        var html = request(HOST + '/vodshow/' + cate + '/page/' + page + '.html');
        var cards = pdfa(html, 'div.hp-card');
        var out = [];

        cards.forEach(function(it) {
            var href = pdfh(it, 'a.hp-card-poster&&href') || '';
            var id = (String(href).match(/\\/voddetail\\/(\\d+)\\.html/) || [])[1];
            if (!id) return;

            var img = pdfh(it, 'img.hp-card-img&&data-fallback') ||
                      pdfh(it, 'img.hp-card-img&&src') || '';

            out.push({
                title: pdfh(it, 'a.hp-card-poster&&title') || '',
                url: id,
                img: String(img),
                desc: ''
            });
        });

        setResult(out);
    `,

    二级: `js:
        var raw = String(input || '');
        var id = (raw.match(/(\\d+)/) || [])[1];
        if (!id) throw new Error('无法识别影片：' + raw);

        var html = request(HOST + '/voddetail/' + id + '.html');

        var name = '';
        var t = html.match(/<title[^>]*>([^<]*)<\\/title>/);
        if (t) {
            name = String(t[1]).trim();
            // 形如 《可能的爱/假如爱有如果(台)》(2026)HD在线观看
            var bk = name.match(/《([^》]+)》/);
            if (bk) {
                name = bk[1].split('/')[0];
            } else {
                name = name.split(/[-|_]/)[0];
            }
            name = name.replace(/\\(\\d{4}\\)|HD|在线观看|線上看/g, '').trim();
        }

        var pic = pdfh(html, 'img.hp-detail-img&&data-fallback') ||
                  pdfh(html, 'img.hp-detail-img&&src') ||
                  pdfh(html, 'meta&&content') || '';

        // 播放链接：/vodplay/{id}-{sid}-{nid}.html
        var bySid = {};
        var seen = {};
        var as = pdfa(html, 'a');

        as.forEach(function(a) {
            var href = pdfh(a, 'a&&href') || '';
            var txt = pdfh(a, 'a&&Text') || '';
            var m = String(href).match(/\\/vodplay\\/(\\d+)-(\\d+)-(\\d+)\\.html/);
            if (!m || m[1] !== id) return;
            var sid = m[2];
            var key = sid + '-' + m[3];
            if (seen[key]) return;
            seen[key] = 1;
            if (!bySid[sid]) bySid[sid] = [];
            var nm = String(txt).replace(/[#$]/g, ' ').trim();
            if (!nm) nm = '第' + (bySid[sid].length + 1) + '集';
            bySid[sid].push(nm + '$' + m[1] + '-' + sid + '-' + m[3]);
        });

        var froms = [];
        var urls = [];
        var sids = Object.keys(bySid).sort();

        sids.forEach(function(sid, i) {
            if (!bySid[sid].length) return;
            froms.push('线路' + (i + 1));
            urls.push(bySid[sid].join('#'));
        });

        VOD = {
            vod_id: id,
            vod_name: name,
            vod_pic: String(pic),
            vod_content: '',
            vod_play_from: froms.join('$$$'),
            vod_play_url: urls.join('$$$')
        };
    `,

    lazy: `js:
        // input 形如 55306-1-1
        var pid = String(input || '');
        var m = pid.match(/^(\\d+)-(\\d+)-(\\d+)$/);
        if (!m) throw new Error('无法识别剧集：' + pid);

        var ref = HOST + '/vodplay/' + pid + '.html';
        var playPage = request(HOST + '/Player/ec?episode=' + pid, {headers: {'Referer': ref}});

        var all = [];
        var re = /(https?:[^"'\\s<>\\\\]+\\.(?:m3u8|mp4)[^"'\\s<>\\\\]*)/g;
        var mm;
        while ((mm = re.exec(playPage)) !== null) {
            var u = mm[1].replace(/\\\\\\//g, '/');
            if (all.indexOf(u) < 0) all.push(u);
        }

        if (!all.length) throw new Error('未解析到播放地址');

        // 多个 CDN 备源，优先取实测可用的 bfvvs，其次 bfzy，最后第一个
        var picked = '';
        var i;
        for (i = 0; i < all.length; i++) {
            if (all[i].indexOf('bfvvs') >= 0) { picked = all[i]; break; }
        }
        if (!picked) {
            for (i = 0; i < all.length; i++) {
                if (all[i].indexOf('bfzy') >= 0) { picked = all[i]; break; }
            }
        }
        if (!picked) picked = all[0];

        input = {
            jx: 0,
            parse: 0,
            url: picked,
            header: {
                'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 Chrome/122.0.0.0 Safari/537.36',
                'Referer': HOST + '/'
            }
        };
    `
};
