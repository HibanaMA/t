var rule = {
    title: 'MiFun',
    host: 'https://ios.mifun.org',
    homeUrl: '/',
    url: '/vodtype/fyclass/fypage/',
    searchUrl: '/vodsearch/**----------fypage---.html',
    detailUrl: '/voddetail/fyid/',

    class_name: '番剧&国创&剧场&美漫&特摄',
    class_url: '1&2&3&4&5',

    searchable: 2,
    quickSearch: 0,
    filterable: 0,
    limit: 36,
    play_parse: true,
    play_json: [],

    headers: {
        'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/122.0.0.0 Safari/537.36',
        'Referer': 'https://ios.mifun.org/'
    },

    推荐: `js:
        var html = request(HOST + '/');
        var items = pdfa(html, 'li.hl-list-item');
        var out = [];

        items.slice(0, 36).forEach(function(it) {
            var href = pdfh(it, 'a.hl-item-thumb&&href') || pdfh(it, 'a&&href');
            var id = (String(href).match(/\\/voddetail\\/(\\d+)/) || [])[1];
            if (!id) return;

            out.push({
                title: pdfh(it, 'a.hl-item-thumb&&title') || pdfh(it, '.hl-item-title a&&Text'),
                url: id,
                img: pdfh(it, 'a.hl-item-thumb&&data-original'),
                desc: pdfh(it, '.remarks&&Text')
            });
        });

        setResult(out);
    `,

    一级: `js:
        var cate = String(MY_CATE || '1');
        var page = Number(MY_PAGE || 1);
        // 第1页 /vodtype/1/   之后 /vodtype/1/page/2/
        var listUrl = page > 1
            ? HOST + '/vodtype/' + cate + '/page/' + page + '/'
            : HOST + '/vodtype/' + cate + '/';
        var html = request(listUrl);
        var items = pdfa(html, 'li.hl-list-item');
        var out = [];

        items.forEach(function(it) {
            var href = pdfh(it, 'a.hl-item-thumb&&href') || pdfh(it, 'a&&href');
            var id = (String(href).match(/\\/voddetail\\/(\\d+)/) || [])[1];
            if (!id) return;

            out.push({
                title: pdfh(it, 'a.hl-item-thumb&&title') || pdfh(it, '.hl-item-title a&&Text'),
                url: id,
                img: pdfh(it, 'a.hl-item-thumb&&data-original'),
                desc: pdfh(it, '.remarks&&Text')
            });
        });

        setResult(out);
    `,

    搜索: `js:
        var kw = String(KEY || '');
        var page = Number(MY_PAGE || 1);
        var html = request(HOST + '/vodsearch/' + encodeURIComponent(kw) + '----------' + page + '---.html');
        var items = pdfa(html, 'li.hl-list-item');
        var out = [];

        items.forEach(function(it) {
            var href = pdfh(it, 'a.hl-item-thumb&&href') || pdfh(it, 'a&&href');
            var id = (String(href).match(/\\/voddetail\\/(\\d+)/) || [])[1];
            if (!id) return;

            out.push({
                title: pdfh(it, 'a.hl-item-thumb&&title') || pdfh(it, '.hl-item-title a&&Text'),
                url: id,
                img: pdfh(it, 'a.hl-item-thumb&&data-original'),
                desc: pdfh(it, '.remarks&&Text')
            });
        });

        setResult(out);
    `,

    二级: `js:
        var raw = String(input || '');
        var id = (raw.match(/\\/voddetail\\/(\\d+)/) || [])[1] || (raw.match(/^\\d+$/) ? raw : '');
        if (!id) throw new Error('无法识别影片ID：' + raw);

        var html = request(HOST + '/voddetail/' + id + '/');

        var name = '';
        var bookName = html.match(/《([^》]+)》/);
        if (bookName) {
            name = bookName[1];
        } else {
            var t = html.match(/<title[^>]*>([^<]*)<\\/title>/);
            name = t ? String(t[1]).split('_')[0].replace(/^《|》.*$/g, '').trim() : '';
        }

        var pic = pdfh(html, '.hl-item-pic .hl-item-thumb&&data-original') ||
                  pdfh(html, '.hl-item-pic img&&src') || '';
        if (pic.indexOf('//') === 0) pic = 'https:' + pic;

        var content = pdfh(html, '.hl-content-text&&Text') || pdfh(html, '.hl-full-box .hl-content&&Text') || '';

        // 剧集：ul#hl-plays-list 里每个 a 指向 /vodplay/{id}-{sid}-{nid}/
        var froms = [];
        var urls = [];

        var lists = pdfa(html, 'ul.hl-plays-list');
        lists.forEach(function(ul, idx) {
            var eps = [];
            var as = pdfa(ul, 'li a');
            as.forEach(function(a) {
                var href = pdfh(a, 'a&&href') || '';
                var nm = pdfh(a, 'a&&Text') || '';
                var pid = (String(href).match(/\\/vodplay\\/([\\d\\-]+)/) || [])[1];
                if (!pid) return;
                eps.push(String(nm).replace(/[#$]/g, ' ').trim() + '$' + pid);
            });
            if (eps.length) {
                var nm2 = '线路' + (idx + 1);
                froms.push(nm2);
                urls.push(eps.join('#'));
            }
        });

        // 兜底：所有 vodplay 链接
        if (!froms.length) {
            var all = [];
            var as = pdfa(html, 'a');
            as.forEach(function(a) {
                var href = pdfh(a, 'a&&href') || '';
                var pid = (String(href).match(/\\/vodplay\\/([\\d\\-]+)/) || [])[1];
                if (!pid) return;
                var nm = pdfh(a, 'a&&Text') || pid;
                all.push(String(nm).replace(/[#$]/g, ' ').trim() + '$' + pid);
            });
            if (all.length) {
                froms.push('MiFun');
                urls.push(all.join('#'));
            }
        }

        VOD = {
            vod_id: id,
            vod_name: name,
            vod_pic: pic,
            vod_remarks: pdfh(html, '.hl-pic-text&&Text') || '',
            vod_content: content,
            vod_play_from: froms.join('$$$'),
            vod_play_url: urls.join('$$$')
        };
    `,

    lazy: `js:
        var pid = String(input || '');
        var m = pid.match(/(\\d+)-(\\d+)-(\\d+)/);
        var vid = m ? m[1] : (pid.match(/^\\d+$/) ? pid : '');
        if (!vid) throw new Error('无法识别播放ID：' + pid);

        var playUrl = HOST + '/vodplay/' + (m ? m[1] + '-' + m[2] + '-' + m[3] : vid) + '/';
        var html = request(playUrl, {headers: {'Referer': HOST + '/'}});

        // player_aaaa 里带播放参数
        var pm = html.match(/player_aaaa\\s*=\\s*(\\{[\\s\\S]*?\\})\\s*<\\/script>/);
        var finalUrl = '';

        if (pm) {
            var pj = null;
            try { pj = JSON.parse(pm[1]); } catch (e) { pj = null; }

            if (pj && pj.url) {
                var u = String(pj.url);

                if (u.indexOf('http') === 0) {
                    finalUrl = u;
                } else {
                    // 加密地址：经 data.m3u8.in 解析
                    var mid = 'https://data.m3u8.in/player/?url=' + encodeURIComponent(u);
                    var midHtml = request(mid, {headers: {'Referer': HOST + '/'}});
                    var sm = midHtml.match(/Sign\\s*=\\s*["']([0-9a-f]{32})["']/i);

                    if (sm) {
                        var api = 'https://data.m3u8.in/player/api.php?url=' + encodeURIComponent(u) + '&sign=' + sm[1];
                        var res = request(api, {headers: {'Referer': mid}});
                        var rj = null;
                        try { rj = JSON.parse(res); } catch (e) { rj = null; }
                        if (rj && (rj.code === 200 || rj.code === '200') && rj.url) {
                            finalUrl = String(rj.url);
                        }
                    }
                }
            }
        }

        if (!finalUrl) throw new Error('未取到播放地址：' + pid);

        input = {
            jx: 0,
            parse: 0,
            url: finalUrl,
            header: {
                // 注意：抖音 CDN 带站点 Referer 会 403，这里不能加 Referer
                'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 Chrome/122.0.0.0 Safari/537.36'
            }
        };
    `
};
