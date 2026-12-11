var rule = {
    title: '西瓜卡通',
    host: 'https://cn.xgcartoon.com',
    homeUrl: '/',
    url: '',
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
        'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/122.0.0.0 Safari/537.36',
        'Referer': 'https://cn.xgcartoon.com/'
    },

    推荐: `js:
        var html = request(HOST + '/classify');
        var out = [];
        var seen = {};

        // 按卡片容器分块，块内分别取 slug / 标题 / 封面
        var blocks = html.split('topic-list-box');
        blocks.forEach(function(b) {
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
        blocks.forEach(function(b) {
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

        // 名称
        var name = '';
        var t = html.match(/<title[^>]*>([^<]*)<\\/title>/);
        if (t) {
            var bk = String(t[1]).match(/《([^》]+)》/);
            name = bk ? bk[1] : String(t[1]).split(/[_|]/)[0].trim();
        }

        // 封面
        var pm = html.match(/https:\\/\\/static-a\\.xgcartoon\\.com\\/cover\\/[a-z0-9\\-_]+\\.jpg/);
        var pic = pm ? pm[0] : '';

        // 章节：chapter_id=XXX
        var eps = [];
        var seen2 = {};
        var re = /chapter_id=([A-Za-z0-9]+)/g;
        var m;
        var seq = 0;
        while ((m = re.exec(html)) !== null) {
            var cid = m[1];
            if (seen2[cid]) continue;
            seen2[cid] = 1;
            seq++;
            eps.push('第' + seq + '集$' + cid);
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
        var cid = String(input || '').trim();
        if (!cid) throw new Error('无法识别剧集');

        var H = {
            'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 Chrome/122.0.0.0 Safari/537.36',
            'Referer': HOST + '/'
        };

        var raw = request(HOST + '/user/amp/content_pframe_url?chapter_id=' + cid + '&level=low&expires=3600', {headers: H});

        var j = null;
        try { j = JSON.parse(raw); } catch (e) { j = null; }
        if (!j || !j.data) throw new Error('未取到播放参数');

        var vm = String(j.data).match(/vid=([A-Za-z0-9\\-]+)/);
        if (!vm) throw new Error('未解析到 vid');

        // 该站 m3u8 由 vid 直接拼接
        var m3u8 = 'https://xgct-video.vzcdn.net/' + vm[1] + '/playlist.m3u8';

        input = {
            jx: 0,
            parse: 0,
            url: m3u8,
            header: {
                'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 Chrome/122.0.0.0 Safari/537.36',
                'Referer': HOST + '/'
            }
        };
    `
};
