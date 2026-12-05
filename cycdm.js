/**
 * 次元城动画 —— TVBox 内置 JS 站点（JsSpider）
 * 环境依赖（TVBox 自带）：req(url,{headers,method,body}) -> {headers,content}
 */
var HOST = 'https://www.cycani.org';

var HDR = {
    'User-Agent': 'Mozilla/5.0',
    'Accept': 'application/json',
    'x-app-name': 'cyc_web',
    'x-app-version': 'cycweb',
    'x-time-zone': 'Europe/Berlin',
    'Referer': 'https://www.cycani.org/'
};

var USERNAME = 'masterallan1@163.com';
var PASSWORD = 'a12345678';

var loginToken = '';

// 不同版本客户端暴露的请求函数名不一样：req（net.js）或 http（Java 绑定）
var REQ = null;
try {
    if (typeof req === 'function') REQ = req;
} catch (e) {}
if (!REQ) {
    try {
        if (typeof http === 'function') REQ = http;
    } catch (e) {}
}

function text(url, headers, method, body) {
    if (!REQ) return '';
    var opt = { headers: headers || HDR };
    if (method) opt.method = method;
    if (body !== undefined && body !== null) opt.body = body;
    try {
        var r = REQ(url, opt);
        if (!r) return '';
        var c = r.content;
        if (c === undefined || c === null) return '';
        return String(c);
    } catch (e) {
        return '';
    }
}

function json(url, headers, method, body) {
    var t = text(url, headers, method, body);
    if (!t) return null;
    try {
        return JSON.parse(t);
    } catch (e) {
        return null;
    }
}

function login() {
    if (loginToken) return loginToken;
    var lh = {
        'User-Agent': 'Mozilla/5.0',
        'Accept': 'application/json',
        'Content-Type': 'application/json',
        'x-app-name': 'cyc_web',
        'x-app-version': 'cycweb',
        'x-time-zone': 'Europe/Berlin',
        'Origin': 'https://www.cycani.org',
        'Referer': 'https://www.cycani.org/'
    };
    var body = JSON.stringify({ username: USERNAME, password: PASSWORD });
    var r = json(HOST + '/api/auth/login', lh, 'POST', body);
    if (r && r.code === 0 && r.data && r.data.token) {
        var t = String(r.data.token);
        if (!/^Bearer\s+/i.test(t)) t = 'Bearer ' + t;
        loginToken = t;
        return t;
    }
    return '';
}

function pickItem(v) {
    return {
        vod_id: String(v.video_id || v.id || ''),
        vod_name: String(v.title || ''),
        vod_pic: String(v.cover_url || ''),
        vod_remarks: String(v.remarks || v.year || '')
    };
}

function listOf(data) {
    var out = [];
    if (data && data.code === 0 && data.data && data.data.list) {
        var arr = data.data.list;
        for (var i = 0; i < arr.length; i++) out.push(pickItem(arr[i]));
    }
    return out;
}

function totalOf(data) {
    if (data && data.data && data.data.pager && data.data.pager.total) {
        return Number(data.data.pager.total);
    }
    return 0;
}

var spider = {
    init: function (cfg) {
        try {
            console.log('[cycdm] init  req=' + (typeof req) + '  http=' + (typeof http) +
                '  pdfh=' + (typeof pdfh) + '  REQ=' + (REQ ? 'ok' : 'missing'));
        } catch (e) {}
    },

    home: function (filter) {
        var years = ['2026', '2025', '2024', '2023', '2022', '2021', '2020', '2019', '2018', '2017', '2016', '2015'];
        var cls = [];
        for (var i = 0; i < years.length; i++) {
            cls.push({ type_id: years[i], type_name: years[i] + '年' });
        }
        return JSON.stringify({ class: cls, filters: {} });
    },

    homeVod: function () {
        var d = json(HOST + '/api/videos?page=1&page_size=24&zone_id=1&year=2026', HDR);
        return JSON.stringify({ list: listOf(d) });
    },

    category: function (tid, pg, filter, extend) {
        var year = String(tid || '2026');
        var page = parseInt(pg, 10) || 1;
        var url = HOST + '/api/videos?page=' + page +
            '&page_size=24&zone_id=1&year=' + encodeURIComponent(year);
        var d = json(url, HDR);
        var list = listOf(d);
        var total = totalOf(d);
        if (!total) total = list.length < 24 ? (page - 1) * 24 + list.length : page * 24;
        var pagecount = Math.ceil(total / 24) || page;
        return JSON.stringify({
            page: page,
            pagecount: pagecount,
            limit: 24,
            total: total,
            list: list
        });
    },

    detail: function (ids) {
        var raw = String(ids || '');
        var m = raw.match(/(\d+)/);
        var id = m ? m[1] : '';
        if (!id) return JSON.stringify({ list: [] });

        var d = json(HOST + '/api/videos/' + id, HDR);
        if (!d || d.code !== 0 || !d.data) return JSON.stringify({ list: [] });

        var v = d.data;
        var froms = [];
        var urls = [];
        var sources = v.play_from || [];

        for (var s = 0; s < sources.length; s++) {
            var source = sources[s];
            var eps = [];
            var page = 1;
            var total = 0;

            while (true) {
                var api = HOST + '/api/videos/' + id + '/sections?player_code=' +
                    encodeURIComponent(String(source.code)) +
                    '&page=' + page + '&page_size=48';
                var r = json(api, HDR);
                if (!r || r.code !== 0 || !r.data) break;

                var items = r.data.list || [];
                for (var i = 0; i < items.length; i++) {
                    var e = items[i];
                    var nm = String(e.title || e.id).replace(/[#$]/g, ' ');
                    eps.push(nm + '$' + e.id);
                }

                total = (r.data.pager && r.data.pager.total) ? Number(r.data.pager.total) : items.length;
                page++;
                if (eps.length >= total || page > 30 || total <= 0) break;
            }

            if (eps.length) {
                froms.push(String(source.title || source.code).replace(/[#$]/g, ' '));
                urls.push(eps.join('#'));
            }
        }

        var item = {
            vod_id: id,
            vod_name: String(v.title || ''),
            vod_pic: String(v.cover_url || ''),
            vod_year: String(v.year || ''),
            vod_area: String(v.area || ''),
            vod_actor: Array.isArray(v.actor) ? v.actor.join(', ') : String(v.actor || ''),
            vod_director: Array.isArray(v.director) ? v.director.join(', ') : String(v.director || ''),
            vod_content: String(v.description || ''),
            vod_remarks: String(v.remarks || (v.completed ? '已完结' : '')),
            vod_play_from: froms.join('$$$'),
            vod_play_url: urls.join('$$$')
        };

        return JSON.stringify({ list: [item] });
    },

    search: function (wd, quick, pg) {
        var page = parseInt(pg, 10) || 1;
        var url = HOST + '/api/videos/search?q=' + encodeURIComponent(String(wd || '')) +
            '&page=' + page + '&page_size=24';
        return JSON.stringify({ list: listOf(json(url, HDR)) });
    },

    play: function (flag, id, flags) {
        var raw = String(id || '');
        var m = raw.match(/(\d+)/);
        var sid = m ? m[1] : '';
        if (!sid) return JSON.stringify({ parse: 0, jx: 0, url: '' });

        var token = login();
        var video = '';

        for (var attempt = 0; attempt < 2; attempt++) {
            var h = {
                'User-Agent': 'Mozilla/5.0',
                'Accept': 'application/json',
                'x-app-name': 'cyc_web',
                'x-app-version': 'cycweb',
                'x-time-zone': 'Europe/Berlin',
                'Referer': 'https://www.cycani.org/'
            };
            if (token) h['Authorization'] = token;

            var r = json(HOST + '/api/v2/sections/' + sid + '/play-url', h);
            if (r && r.code === 0 && r.data && r.data.url) {
                video = String(r.data.url);
                break;
            }

            var msg = (r && r.msg) ? String(r.msg) : '';
            var unauth = r && (r.code === 401 || r.code === 40101 ||
                /unauthorized|token.*expir|登录失效|未登录/i.test(msg));

            if (unauth && attempt === 0) {
                loginToken = '';
                token = login();
                continue;
            }
            break;
        }

        return JSON.stringify({
            parse: 0,
            jx: 0,
            url: video,
            header: {
                'User-Agent': 'Mozilla/5.0',
                'Referer': 'https://www.cycani.org/'
            }
        });
    }
};

export default spider;
