var rule = {
    title: '次元城动画',
    host: 'https://www.cycani.org',
    homeUrl: '/',

    url: '/api/videos?page=fypage&page_size=24&zone_id=1&year=fyclass',
    searchUrl: '/api/videos/search?q=**&page=fypage&page_size=24',
    detailUrl: 'https://www.cycani.org/api/videos/fyid',

    class_name: '2026&2025&2024&2023&2022&2021&2020&2019&2018&2017&2016&2015',
    class_url: '2026&2025&2024&2023&2022&2021&2020&2019&2018&2017&2016&2015',

    searchable: 2,
    quickSearch: 1,
    filterable: 0,
    limit: 24,
    play_parse: true,
    play_json: [],
    // 次元城部分集的地址是 .mp3 后缀（内容其实是 mp4），
    // 不加这条客户端会把它当网页去嗅探，嗅探必失败
    isVideo: 'http.*\\.(m3u8|mp4|mp3|flv|avi|mkv|rm|wmv|m4a|ts)',

    headers: {
        'User-Agent': 'Mozilla/5.0',
        'Accept': 'application/json',
        'x-app-name': 'cyc_web',
        'x-app-version': 'cycweb',
        'x-time-zone': 'Europe/Berlin',
        'Referer': 'https://www.cycani.org/'
    },

    推荐: `js:
        var headers = {
            'Accept': 'application/json',
            'x-app-name': 'cyc_web',
            'x-app-version': 'cycweb',
            'x-time-zone': 'Europe/Berlin'
        };

        var url = HOST +
            '/api/videos?page=1&page_size=24&zone_id=1&year=2026';

        var data = JSON.parse(request(url, {
            headers: headers
        }));

        var out = [];

        if (data.code === 0 && data.data && data.data.list) {
            data.data.list.forEach(function(v) {
                out.push({
                    title: v.title || '',
                    url: String(v.video_id || v.id),
                    img: v.cover_url || '',
                    desc: v.remarks || String(v.year || '')
                });
            });
        }

        setResult(out);
    `,

    一级: `js:
        var headers = {
            'Accept': 'application/json',
            'x-app-name': 'cyc_web',
            'x-app-version': 'cycweb',
            'x-time-zone': 'Europe/Berlin',
            'Referer': 'https://www.cycani.org/'
        };

        var year = String(MY_CATE || '2026');
        var page = Number(MY_PAGE || 1);

        var url = HOST +
            '/api/videos?page=' + page +
            '&page_size=24' +
            '&zone_id=1' +
            '&year=' + encodeURIComponent(year);

        var data = JSON.parse(request(url, {
            headers: headers
        }));

        var out = [];

        if (data.code === 0 && data.data && data.data.list) {
            data.data.list.forEach(function(v) {
                out.push({
                    title: v.title || '',
                    url: String(v.video_id || v.id),
                    img: v.cover_url || '',
                    desc: v.remarks || String(v.year || '')
                });
            });
        }

        setResult(out);
    `,

    搜索: `js:
        var headers = {
            'Accept': 'application/json',
            'x-app-name': 'cyc_web',
            'x-app-version': 'cycweb',
            'x-time-zone': 'Europe/Berlin'
        };

        var page = Number(MY_PAGE || 1);
        var keyword = String(KEY || '');

        var url = HOST +
            '/api/videos/search?q=' +
            encodeURIComponent(keyword) +
            '&page=' + page +
            '&page_size=24';

        var data = JSON.parse(request(url, {
            headers: headers
        }));

        var out = [];

        if (data.code === 0 && data.data && data.data.list) {
            data.data.list.forEach(function(v) {
                out.push({
                    title: v.title || '',
                    url: String(v.video_id || v.id),
                    img: v.cover_url || '',
                    desc: v.remarks || String(v.year || '')
                });
            });
        }

        setResult(out);
    `,

    二级: `js:
        var headers = {
            'Accept': 'application/json',
            'x-app-name': 'cyc_web',
            'x-app-version': 'cycweb',
            'x-time-zone': 'Europe/Berlin'
        };

        var rawId = String(input || '');
        var match = rawId.match(/\\/videos\\/(\\d+)/);

        var id = match
            ? match[1]
            : (/^\\d+$/.test(rawId) ? rawId : '');

        if (!id) {
            throw new Error('无法识别番剧ID：' + rawId);
        }

        var detail = JSON.parse(
            request(HOST + '/api/videos/' + id, {
                headers: headers
            })
        );

        if (detail.code !== 0 || !detail.data) {
            throw new Error(
                '番剧详情获取失败：' +
                (detail.msg || '未知错误')
            );
        }

        var v = detail.data;
        var sources = v.play_from || [];
        var froms = [];
        var urls = [];

        sources.forEach(function(source) {
            var episodes = [];
            var page = 1;
            var total = 0;

            do {
                var api = HOST +
                    '/api/videos/' + id +
                    '/sections?player_code=' +
                    encodeURIComponent(source.code) +
                    '&page=' + page +
                    '&page_size=48';

                var response = JSON.parse(
                    request(api, {headers: headers})
                );

                if (response.code !== 0 || !response.data) {
                    break;
                }

                var items = response.data.list || [];

                items.forEach(function(e) {
                    var name = String(e.title || e.id)
                        .replace(/[#$]/g, ' ');

                    episodes.push(name + '$' + e.id);
                });

                total = response.data.pager
                    ? Number(response.data.pager.total || 0)
                    : items.length;

                page++;
            } while (
                episodes.length < total &&
                page <= 30 &&
                total > 0
            );

            if (episodes.length > 0) {
                froms.push(
                    String(source.title || source.code)
                        .replace(/[#$]/g, ' ')
                );

                urls.push(episodes.join('#'));
            }
        });

        VOD = {
            vod_id: id,
            vod_name: v.title || '',
            vod_pic: v.cover_url || '',
            vod_year: String(v.year || ''),
            vod_area: v.area || '',
            vod_actor: Array.isArray(v.actor)
                ? v.actor.join(', ')
                : String(v.actor || ''),
            vod_director: Array.isArray(v.director)
                ? v.director.join(', ')
                : String(v.director || ''),
            vod_content: v.description || '',
            vod_remarks: v.remarks ||
                (v.completed ? '已完结' : ''),
            vod_play_from: froms.join('$$$'),
            vod_play_url: urls.join('$$$')
        };
    `,

    lazy: `js:
        // 登录账号
        var username = 'masterallan1@163.com';
        var password = 'a12345678';

        var raw = String(input || '');
        var match = raw.match(/(\\d+)/);
        var id = match ? match[1] : '';

        if (!id) {
            throw new Error('无法识别剧集ID');
        }

        // ==========================
        // 1. 自动登录
        // ==========================
        var loginHeaders = {
            'User-Agent': 'Mozilla/5.0',
            'Accept': 'application/json',
            'Content-Type': 'application/json',
            'x-app-name': 'cyc_web',
            'x-app-version': 'cycweb',
            'x-time-zone': 'Europe/Berlin',
            'Origin': 'https://www.cycani.org',
            'Referer': 'https://www.cycani.org/'
        };

        function login() {
            var loginRaw = request(
                HOST + '/api/auth/login',
                {
                    method: 'POST',
                    headers: loginHeaders,
                    body: JSON.stringify({
                        username: username,
                        password: password
                    })
                }
            );

            var result = typeof loginRaw === 'string'
                ? JSON.parse(loginRaw)
                : loginRaw;

            if (
                !result ||
                result.code !== 0 ||
                !result.data ||
                !result.data.token
            ) {
                throw new Error(
                    '自动登录失败：' +
                    (result && result.msg
                        ? result.msg
                        : '未返回Token')
                );
            }

            var token = String(result.data.token);

            // 登录接口返回的Token可能已包含Bearer
            if (!/^Bearer\\s+/i.test(token)) {
                token = 'Bearer ' + token;
            }

            return token;
        }

        // ==========================
        // 2. 获取播放地址
        // ==========================
        function getPlayUrl(token) {
            var headers = {
                'User-Agent': 'Mozilla/5.0',
                'Accept': 'application/json',
                'x-app-name': 'cyc_web',
                'x-app-version': 'cycweb',
                'x-time-zone': 'Europe/Berlin',
                'Authorization': token,
                'Referer': 'https://www.cycani.org/'
            };

            var api = HOST +
                '/api/v2/sections/' + id + '/play-url';

            var responseRaw = request(api, {
                headers: headers
            });

            return typeof responseRaw === 'string'
                ? JSON.parse(responseRaw)
                : responseRaw;
        }

        // ==========================
        // 3. 登录并请求播放地址
        // ==========================
        var token = login();
        var response = getPlayUrl(token);

        // 授权失败时重登一次
        var msg = String(
            response && response.msg || ''
        );

        var unauthorized =
            response &&
            (
                response.code === 401 ||
                response.code === 40101 ||
                /unauthorized|token.*expir|登录失效|未登录/i.test(msg)
            );

        if (unauthorized) {
            token = login();
            response = getPlayUrl(token);
        }

        if (
            !response ||
            response.code !== 0 ||
            !response.data ||
            !response.data.url
        ) {
            throw new Error(
                '播放地址获取失败：' +
                (response && response.msg
                    ? response.msg
                    : '未知错误')
            );
        }

        // ==========================
        // 4. 交给播放器
        // ==========================
        var finalUrl = response.data.url;

        // 次元城部分集的地址是 .mp3 后缀（内容其实是 mp4 且 206 正常），
        // 客户端会把它当网页去嗅探，这里补一个 .mp4 尾巴让后缀判断通过
        if (!/\\.(mp4|m3u8)(\\?|$)/i.test(finalUrl)) {
            finalUrl = finalUrl + (finalUrl.indexOf('?') >= 0 ? '&' : '?') + '_=.mp4';
        }

        log('[cycdm-fix] lazy 出地址 -> ' + finalUrl);
        log('[cycdm-fix] 返回 jx=0 parse=0（客户端不该走嗅探）');

        input = {
            jx: 0,
            parse: 0,
            url: finalUrl,
            header: {
                'User-Agent': 'Mozilla/5.0',
                'Referer': 'https://www.cycani.org/'
            }
        };
    `
};
