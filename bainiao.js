var rule = {
    title: '白鸟社',
    host: 'https://bainiaoshe.com',
    homeUrl: '/',
    url: '',
    searchUrl: '/api/media-catalog?action=search&channel=all&limit=100&q=**',
    detailUrl: '/api/media-catalog?action=detail&id=fyid&channel=anime&warmEp=0',

    class_name: '热门&最新&热播&奇幻&恋爱&搞笑&动作&科幻',
    class_url: 'popular&recent&hot&fantasy&romance&comedy&action&scifi',

    searchable: 2,
    quickSearch: 1,
    filterable: 0,
    limit: 30,
    play_parse: true,
    play_json: [],

    headers: {
        'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/122.0.0.0 Safari/537.36',
        'Accept': 'application/json',
        'Referer': 'https://bainiaoshe.com/',
        'Origin': 'https://bainiaoshe.com',
        'Cookie': 'jms_session_v1=7qogDPi8a0JsLolQnsB4HwJF6DHD4nPz4Qjjmzdn-mU; jms_uid_v1=user_mxd9mn1g_186994; bns_known_v1=1'
    },

    推荐: `js:
        var H = {
            'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/122.0.0.0 Safari/537.36',
            'Accept': 'application/json',
            'Referer': HOST + '/',
            'Cookie': 'jms_session_v1=7qogDPi8a0JsLolQnsB4HwJF6DHD4nPz4Qjjmzdn-mU; jms_uid_v1=user_mxd9mn1g_186994; bns_known_v1=1'
        };

        var data = JSON.parse(request(HOST + '/api/media-catalog?action=overview', {headers: H}));
        var out = [];

        if (data && data.anime && data.anime.popular) {
            data.anime.popular.forEach(function(v) {
                out.push({
                    title: String(v.title || ''),
                    url: String(v.id || ''),
                    img: String(v.cover || ''),
                    desc: String(v.year || '') + (v.totalEpisodes ? ' · ' + v.totalEpisodes + '集' : '')
                });
            });
        }

        setResult(out.slice(0, 30));
    `,

    一级: `js:
        var H = {
            'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/122.0.0.0 Safari/537.36',
            'Accept': 'application/json',
            'Referer': HOST + '/',
            'Cookie': 'jms_session_v1=7qogDPi8a0JsLolQnsB4HwJF6DHD4nPz4Qjjmzdn-mU; jms_uid_v1=user_mxd9mn1g_186994; bns_known_v1=1'
        };

        var cate = String(MY_CATE || 'popular');
        var data = JSON.parse(request(HOST + '/api/media-catalog?action=overview', {headers: H}));
        var out = [];
        var group = data && data.anime ? data.anime[cate] : null;

        if (group) {
            group.forEach(function(v) {
                out.push({
                    title: String(v.title || ''),
                    url: String(v.id || ''),
                    img: String(v.cover || ''),
                    desc: String(v.year || '') + (v.totalEpisodes ? ' · ' + v.totalEpisodes + '集' : '')
                });
            });
        }

        setResult(out);
    `,

    搜索: `js:
        var H = {
            'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/122.0.0.0 Safari/537.36',
            'Accept': 'application/json',
            'Referer': HOST + '/',
            'Cookie': 'jms_session_v1=7qogDPi8a0JsLolQnsB4HwJF6DHD4nPz4Qjjmzdn-mU; jms_uid_v1=user_mxd9mn1g_186994; bns_known_v1=1'
        };

        var kw = String(KEY || '');
        var data = JSON.parse(request(
            HOST + '/api/media-catalog?action=search&channel=all&limit=100&q=' + encodeURIComponent(kw),
            {headers: H}
        ));

        var out = [];
        var list = (data && (data.list || (data.data && data.data.list))) || [];

        list.forEach(function(v) {
            if (v.mediaType && v.mediaType !== 'anime') return;
            out.push({
                title: String(v.title || ''),
                url: String(v.id || ''),
                img: String(v.cover || ''),
                desc: String(v.year || '')
            });
        });

        setResult(out.slice(0, 60));
    `,

    二级: `js:
        var H = {
            'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/122.0.0.0 Safari/537.36',
            'Accept': 'application/json',
            'Referer': HOST + '/',
            'Cookie': 'jms_session_v1=7qogDPi8a0JsLolQnsB4HwJF6DHD4nPz4Qjjmzdn-mU; jms_uid_v1=user_mxd9mn1g_186994; bns_known_v1=1'
        };

        var raw = String(input || '');
        var id = (raw.match(/(JMS_ANM_\\d+)/) || [])[1] || raw.trim();
        if (!id) throw new Error('无法识别作品：' + raw);

        var d = JSON.parse(request(
            HOST + '/api/media-catalog?action=detail&id=' + encodeURIComponent(id) + '&channel=anime&warmEp=0',
            {headers: H}
        ));

        if (!d || d.code !== 0 || !d.data) throw new Error('详情获取失败');

        var v = d.data;
        var eps = [];

        (v.episodes || []).forEach(function(e, i) {
            var nm = String(e.name || ('第' + (i + 1) + '集')).replace(/[#$]/g, ' ').trim();
            eps.push(nm + '$' + id + '|' + i + '|' + nm);
        });

        VOD = {
            vod_id: id,
            vod_name: String(v.title || ''),
            vod_pic: String(v.cover || ''),
            vod_year: String(v.year || ''),
            vod_area: '日本',
            vod_actor: (v.authors || []).join(', '),
            vod_content: String(v.description || ''),
            vod_remarks: String(v.status || ''),
            vod_play_from: '白鸟社',
            vod_play_url: eps.join('#')
        };
    `,

    lazy: `js:
        var raw = String(input || '');
        var m = raw.match(/^(JMS_ANM_\\d+)\\|(\\d+)\\|(.+)$/);
        if (!m) throw new Error('无法识别剧集：' + raw);

        var workId = m[1];
        var epIndex = Number(m[2]);
        var epName = m[3];
        var UA = 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/122.0.0.0 Safari/537.36';
        var CK = 'jms_session_v1=7qogDPi8a0JsLolQnsB4HwJF6DHD4nPz4Qjjmzdn-mU; jms_uid_v1=user_mxd9mn1g_186994; bns_known_v1=1';

        var body = JSON.stringify({
            action: 'online',
            kind: 'anime',
            count: 1,
            workId: workId,
            workTitle: '',
            epName: epName,
            epIndex: epIndex
        });

        var res = request(HOST + '/api/media-source', {
            method: 'POST',
            headers: {
                'User-Agent': UA,
                'Accept': 'application/json',
                'Content-Type': 'application/json',
                'Referer': HOST + '/',
                'Origin': HOST,
                'Cookie': CK
            },
            body: body
        });

        var j = null;
        try { j = JSON.parse(res); } catch (e) { j = null; }

        var ep = j && j.episode ? j.episode : null;
        var url = '';

        if (ep) {
            url = ep.video || '';
            if (!url && ep.backups && ep.backups.length) url = ep.backups[0];
        }

        if (!url) throw new Error('未取到播放地址：' + raw);

        input = {
            jx: 0,
            parse: 0,
            url: url,
            header: {
                'User-Agent': UA,
                'Referer': HOST + '/'
            }
        };
    `
};
