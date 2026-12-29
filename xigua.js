var rule = {
    title: '西瓜卡通',
    host: 'https://cn.xgcartoon.com',
    homeUrl: '/classify',
    url: '/classify?type=fyclass&page=fypage',
    searchUrl: '',
    detailUrl: '/detail/fyid',

    class_name: '科幻&穿越&热血&电竞&战争&动作&惊悚&灾难&耽美&医疗&搞笑&奇幻',
    class_url: 'kehuan&chuanyue&rexue&dianjing&zhanzheng&dongzuo&jingsong&zainan&danmei&yiliao&gaoxiao&qihuan',

    searchable: 0,
    quickSearch: 0,
    filterable: 0,
    limit: 36,
    play_parse: true,
    play_json: [],

    headers: {
        'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0.0.0 Safari/537.36',
        'Referer': 'https://cn.xgcartoon.com/'
    },

    推荐: `js:
        var html = request(HOST + '/classify');
        var out = [];
        var seen = {};
        var blocks = html.split('topic-list-box');
        blocks.slice(1).forEach(function(b) {
            if (out.length >= 36) return;
            var sm = b.match(/href="\\/detail\\/([a-z0-9\\-]+)"/);
            if (!sm) return;
            var slug = sm[1];
            if (seen[slug]) return;
            seen[slug] = 1;

            var tm = b.match(/<div class="h3[^"]*"[^>]*>([^<]+)<\\/div>/);
            var name = tm ? tm[1].trim() : slug;
            var im = b.match(/src="(https:\\/\\/static-a\\.xgcartoon\\.com\\/cover\\/[^"?]+)/);

            out.push({
                title: String(name).replace(/&amp;/g, '&'),
                url: slug,
                img: im ? im[1] : '',
                desc: ''
            });
        });
        setResult(out);
    `,

    一级: `js:
        var cate = String(MY_CATE || 'kehuan');
        var page = Number(MY_PAGE || 1);
        var url = HOST + '/classify?type=' + cate;
        if (page > 1) url += '&page=' + page;

        var html = request(url);
        var out = [];
        var seen = {};
        var blocks = html.split('topic-list-box');
        blocks.slice(1).forEach(function(b) {
            var sm = b.match(/href="\\/detail\\/([a-z0-9\\-]+)"/);
            if (!sm) return;
            var slug = sm[1];
            if (seen[slug]) return;
            seen[slug] = 1;

            var tm = b.match(/<div class="h3[^"]*"[^>]*>([^<]+)<\\/div>/);
            var name = tm ? tm[1].trim() : slug;
            var im = b.match(/src="(https:\\/\\/static-a\\.xgcartoon\\.com\\/cover\\/[^"?]+)/);

            out.push({
                title: String(name).replace(/&amp;/g, '&'),
                url: slug,
                img: im ? im[1] : '',
                desc: ''
            });
        });
        setResult(out);
    `,

    二级: `js:
        var raw = String(input || '');
        var slug = raw.replace(/^https?:\\/\\/[^\\/]+\\//, '').replace(/[?#].*$/, '');
        slug = slug.replace(/^\\/+|\\/+$/g, '').replace(/^detail\\//, '');
        if (!slug) throw new Error('无法识别影片：' + raw);

        var html = request(HOST + '/detail/' + slug);

        var name = '';
        var t = html.match(/<title[^>]*>([^<]*)<\\/title>/);
        if (t) {
            var bk = String(t[1]).match(/《([^》]+)》/);
            name = bk ? bk[1] : String(t[1]).split(/[_|]/)[0].trim();
        }

        var pm = html.match(/https:\\/\\/static-a\\.xgcartoon\\.com\\/cover\\/[a-z0-9\\-_]+\\.jpg/);
        var pic = pm ? pm[0] : '';

        // 关键修复：每集地址必须带 https:// 前缀，避免 drpy2.min.js 的 playParse 对纯字母数字 chapter_id 误执行 base64Decode 导致乱码
        var eps = [];
        var seen2 = {};
        var re = /chapter_id=([A-Za-z0-9]{4,})/g;
        var m;
        var seq = 0;
        while ((m = re.exec(html)) !== null) {
            var cid = m[1];
            if (seen2[cid]) continue;
            seen2[cid] = 1;
            seq++;
            eps.push('第' + seq + '集$' + HOST + '/user/amp/content_pframe_url?chapter_id=' + cid + '&level=low&expires=3600');
        }

        if (!eps.length) throw new Error('未找到剧集');

        VOD = {
            vod_id: slug,
            vod_name: name,
            vod_pic: pic,
            vod_content: '',
            vod_remarks: eps.length > 1 ? ('共' + eps.length + '集') : '',
            vod_play_from: '西瓜卡通',
            vod_play_url: eps.join('#')
        };
    `,

    lazy: `js:
        var rawIn = String(input || '').trim();
        var cm = rawIn.match(/chapter_id=([A-Za-z0-9]+)/);
        var cid = cm ? cm[1] : rawIn;
        if (!cid) throw new Error('无法识别剧集');

        var H = {
            'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0.0.0 Safari/537.36',
            'Referer': HOST + '/'
        };

        var apiUrl = rawIn.indexOf('http') === 0
            ? rawIn
            : (HOST + '/user/amp/content_pframe_url?chapter_id=' + cid + '&level=low&expires=3600');
        var raw = request(apiUrl, {headers: H});

        var j = null;
        try { j = JSON.parse(raw); } catch (e) { j = null; }
        if (!j || !j.data) throw new Error('未取到播放参数');

        var vm = String(j.data).match(/vid=([A-Za-z0-9\\-]+)/);
        if (!vm) throw new Error('未解析到 vid');

        var base = 'https://xgct-video.vzcdn.net/' + vm[1] + '/';
        var masterUrl = base + 'playlist.m3u8';
        var playUrl = masterUrl;

        // 优先直接解析主清单，挑选 1080p/720p 或最高码率子清单，避免部分 TVBox 播放器默认落 240p 或解析主清单失败
        try {
            var m3 = request(masterUrl, {headers: H});
            if (m3 && m3.indexOf('#EXT-X-STREAM-INF') >= 0) {
                var lines = m3.split(/\\r?\\n/);
                var bestSub = '';
                var bestBw = -1;
                for (var i = 0; i < lines.length; i++) {
                    var ln = lines[i].trim();
                    if (ln.indexOf('#EXT-X-STREAM-INF') === 0) {
                        var bwm = ln.match(/BANDWIDTH=(\\d+)/);
                        var bw = bwm ? Number(bwm[1]) : 0;
                        var nextLn = (lines[i + 1] || '').trim();
                        if (nextLn && nextLn.charAt(0) !== '#') {
                            // 优先最高码率（1080p/720p）
                            if (bw >= bestBw) {
                                bestBw = bw;
                                bestSub = nextLn;
                            }
                        }
                    }
                }
                if (bestSub) {
                    playUrl = /^https?:/.test(bestSub) ? bestSub : (base + bestSub.replace(/^\\/+/, ''));
                }
            }
        } catch (e) {}

        input = {
            jx: 0,
            parse: 0,
            url: playUrl,
            header: {
                'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0.0.0 Safari/537.36',
                'Referer': HOST + '/'
            }
        };
    `
};
