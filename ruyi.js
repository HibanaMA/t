var rule = {
    title: '如意动漫',
    host: 'https://cj.rycjapi.com',
    homeUrl: '/api.php/provide/vod/?ac=detail&t=30&pg=1',
    url: '/api.php/provide/vod/?ac=detail&t=fyclass&pg=fypage',
    searchUrl: '/api.php/provide/vod/?ac=detail&wd=**&pg=fypage',
    detailUrl: '/api.php/provide/vod/?ac=detail&ids=fyid',

    class_name: '日韩动漫&国产动漫&欧美动漫&港台动漫&海外动漫&动画电影',
    class_url: '30&29&31&32&33&47',

    searchable: 2,
    quickSearch: 1,
    filterable: 0,
    limit: 20,
    play_parse: true,
    play_json: [],

    headers: {
        'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0.0.0 Safari/537.36',
        'Accept': 'application/json'
    },

    推荐: `js:
        var data = JSON.parse(request(HOST + '/api.php/provide/vod/?ac=detail&t=30&pg=1'));
        var out = [];
        (data && data.list || []).forEach(function(v) {
            out.push({
                title: String(v.vod_name || ''),
                url: String(v.vod_id || ''),
                img: String(v.vod_pic || ''),
                desc: String(v.vod_remarks || v.vod_year || '')
            });
        });
        setResult(out);
    `,

    一级: `js:
        var cate = String(MY_CATE || '30');
        var page = Number(MY_PAGE || 1);
        var data = JSON.parse(request(HOST + '/api.php/provide/vod/?ac=detail&t=' + encodeURIComponent(cate) + '&pg=' + page));
        var out = [];
        (data && data.list || []).forEach(function(v) {
            out.push({
                title: String(v.vod_name || ''),
                url: String(v.vod_id || ''),
                img: String(v.vod_pic || ''),
                desc: String(v.vod_remarks || v.vod_year || '')
            });
        });
        setResult(out);
    `,

    搜索: `js:
        var kw = String(KEY || '');
        var page = Number(MY_PAGE || 1);
        var data = JSON.parse(request(HOST + '/api.php/provide/vod/?ac=detail&wd=' + encodeURIComponent(kw) + '&pg=' + page));
        var out = [];
        (data && data.list || []).forEach(function(v) {
            out.push({
                title: String(v.vod_name || ''),
                url: String(v.vod_id || ''),
                img: String(v.vod_pic || ''),
                desc: String(v.vod_remarks || v.type_name || '')
            });
        });
        setResult(out);
    `,

    二级: `js:
        var raw = String(input || '');
        var id = (raw.match(/ids=(\\d+)/) || [])[1] || (raw.match(/(\\d+)(?!.*\\d)/) || [])[1] || '';
        if (!id) throw new Error('无法识别番剧ID：' + raw);

        var data = JSON.parse(request(HOST + '/api.php/provide/vod/?ac=detail&ids=' + id));
        var v = data && data.list && data.list[0];
        if (!v) throw new Error('详情获取失败');

        var froms = String(v.vod_play_from || '如意m3u8').split('$$$');
        var urls = String(v.vod_play_url || '').split('$$$');
        var outFroms = [];
        var outUrls = [];

        urls.forEach(function(seg, idx) {
            var eps = seg.split('#').filter(function(e) { return /\\.m3u8(\\?|$)/i.test(e); });
            if (eps.length) {
                outFroms.push(froms[idx] || ('线路' + (idx + 1)));
                outUrls.push(eps.join('#'));
            }
        });
        if (!outUrls.length && v.vod_play_url) {
            outFroms = froms;
            outUrls = urls;
        }

        VOD = {
            vod_id: String(v.vod_id || id),
            vod_name: String(v.vod_name || ''),
            vod_pic: String(v.vod_pic || ''),
            vod_year: String(v.vod_year || ''),
            vod_area: String(v.vod_area || ''),
            vod_actor: String(v.vod_actor || ''),
            vod_director: String(v.vod_director || ''),
            vod_remarks: String(v.vod_remarks || ''),
            vod_content: String(v.vod_content || v.vod_blurb || '').replace(/<[^>]+>/g, '').trim(),
            vod_play_from: outFroms.join('$$$'),
            vod_play_url: outUrls.join('$$$')
        };
    `,

    lazy: `js:
        var u = String(input || '').trim();
        if (!/^https?:/.test(u)) throw new Error('播放地址异常：' + u);
        input = {
            jx: 0,
            parse: 0,
            url: u,
            header: {
                'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0.0.0 Safari/537.36'
            }
        };
    `
};
