var rule = {
    title: 'GiriGiri 年份',
    host: 'https://m3u8.girigirilove.com',
    homeUrl: '/',
    url: '',
    searchUrl: '',
    detailUrl: '/detail/fyid',

    class_name: '2026&2025&2024&2023&2022&2021&2020&2019&2018&2017&2016&2015',
    class_url: '2026&2025&2024&2023&2022&2021&2020&2019&2018&2017&2016&2015',

    searchable: 0,
    quickSearch: 0,
    filterable: 0,
    limit: 24,
    play_parse: true,
    play_json: [],

    headers: {
        'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/122.0.0.0 Safari/537.36',
        'Accept': 'application/json',
        'Referer': 'https://ani1.girigirilove.com/',
        'Origin': 'https://ani1.girigirilove.com'
    },

    推荐: `js:
        var H = {
            'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 Chrome/122.0.0.0 Safari/537.36',
            'Accept': 'application/json',
            'Referer': 'https://ani1.girigirilove.com/'
        };
        var d = JSON.parse(request(HOST + '/api.php/Vod/get_list?type_id=2&vod_year=2026&offset=0&limit=24', {headers: H}));
        var out = [];
        var rows = (d && d.info && d.info.rows) || [];

        rows.forEach(function(v) {
            out.push({
                title: String(v.vod_name || ''),
                url: String(v.vod_id || ''),
                img: String(v.vod_pic || ''),
                desc: String(v.vod_remarks || '') + (v.vod_year ? ' · ' + v.vod_year : '')
            });
        });

        setResult(out);
    `,

    一级: `js:
        var H = {
            'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 Chrome/122.0.0.0 Safari/537.36',
            'Accept': 'application/json',
            'Referer': 'https://ani1.girigirilove.com/'
        };
        var cate = String(MY_CATE || '2026');
        var page = Number(MY_PAGE || 1);
        var size = 24;
        var offset = (page - 1) * size;

        var d = JSON.parse(request(
            HOST + '/api.php/Vod/get_list?type_id=2&vod_year=' + cate + '&offset=' + offset + '&limit=' + size,
            {headers: H}
        ));

        var out = [];
        var rows = (d && d.info && d.info.rows) || [];

        rows.forEach(function(v) {
            out.push({
                title: String(v.vod_name || ''),
                url: String(v.vod_id || ''),
                img: String(v.vod_pic || ''),
                desc: String(v.vod_remarks || '') + (v.vod_year ? ' · ' + v.vod_year : '')
            });
        });

        // 用接口返回的 total 实时算页数，写回 rule.pagecount（drpy 只认这个）
        try {
            if (typeof rule !== 'undefined' && rule) {
                var total = Number((d && d.info && d.info.total) || 0);
                var pages = total > 0 ? Math.ceil(total / size) : 1;
                if (!rule.pagecount || typeof rule.pagecount !== 'object') rule.pagecount = {};
                rule.pagecount[MY_CATE] = pages;
            }
        } catch (e) {}

        setResult(out);
    `,

    二级: `js:
        var H = {
            'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 Chrome/122.0.0.0 Safari/537.36',
            'Accept': 'application/json',
            'Referer': 'https://ani1.girigirilove.com/'
        };

        var raw = String(input || '');
        // input 可能是 27117、/detail/27117 或完整 URL，统一取纯数字
        // 取最后一个数字串（兼容 27117 / /detail/27117 / 完整URL，避免把 m3u8 里的 3、8 算进去）
        var vm = raw.match(/(\\d+)(?!.*\\d)/);
        var vid = vm ? vm[1] : '';
        if (!vid) throw new Error('无法识别番剧：' + raw);

        var d = JSON.parse(request(HOST + '/api.php/Vod/get_detail?vod_id=' + vid, {headers: H}));
        if (!d || d.code !== 1 || !d.info) throw new Error('详情获取失败');

        var v = d.info;

        // vod_play_from: "cht"   vod_play_url: "01$https://.../01/playlist.m3u8#02$..."
        var froms = String(v.vod_play_from || 'GiriGiri').split('$$$');
        var urlsRaw = String(v.vod_play_url || '').split('$$$');

        var outFroms = [];
        var outUrls = [];

        urlsRaw.forEach(function(seg, idx) {
            if (!seg) return;
            // 每集 名称$地址，名称里可能带 #，这里按 # 切分集
            var eps = seg.split('#').filter(Boolean).map(function(e) {
                var i = e.indexOf('$');
                var nm = i > 0 ? e.slice(0, i) : '';
                var u = i > 0 ? e.slice(i + 1) : e;
                nm = String(nm).replace(/[#]/g, ' ').trim() || ('第' + u.length + '集');
                return nm + '$' + u;
            });
            if (eps.length) {
                outFroms.push(froms[idx] || ('线路' + (idx + 1)));
                outUrls.push(eps.join('#'));
            }
        });

        VOD = {
            vod_id: vid,
            vod_name: String(v.vod_name || ''),
            vod_pic: String(v.vod_pic || ''),
            vod_year: String(v.vod_year || ''),
            vod_area: String(v.vod_area || ''),
            vod_actor: String(v.vod_actor || ''),
            vod_director: String(v.vod_director || ''),
            vod_content: String(v.vod_content || v.vod_blurb || ''),
            vod_remarks: String(v.vod_remarks || ''),
            vod_play_from: outFroms.join('$$$'),
            vod_play_url: outUrls.join('$$$')
        };
    `,

    lazy: `js:
        // 详情里已经是 m3u8 直链，直接播
        var u = String(input || '').trim();
        if (!/^https?:/.test(u)) throw new Error('播放地址异常');

        input = {
            jx: 0,
            parse: 0,
            url: u,
            header: {
                'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 Chrome/122.0.0.0 Safari/537.36',
                'Referer': 'https://ani1.girigirilove.com/'
            }
        };
    `
};
