/**
 * 次元城 + Anime1 合体源（TVBox 内置 JsSpider）
 * 两个站点共用一个文件，靠 init(cfg).skey 分派：
 *   skey = "cycan"  -> 次元城动画
 *   skey = "anime1" -> Anime1 動畫
 * 引擎环境自带：req(url,{headers,method,body}) -> {headers,content}、pdfh、pdfa
 */

/* ==================== 公共 ==================== */

function pickText(url, headers, method, body) {
    var opt = { headers: headers || {} };
    if (method) opt.method = method;
    if (body !== undefined && body !== null) opt.body = body;
    var r = req(url, opt);
    if (!r) return '';
    var c = r.content;
    if (c === undefined || c === null) return '';
    return String(c);
}

function pickJson(url, headers, method, body) {
    var t = pickText(url, headers, method, body);
    if (!t) return null;
    try {
        return JSON.parse(t);
    } catch (e) {
        return null;
    }
}

/* ==================== 次元城动画 ==================== */

var CYC_HOST = 'https://www.cycani.org';

var CYC_HDR = {
    'User-Agent': 'Mozilla/5.0',
    'Accept': 'application/json',
    'x-app-name': 'cyc_web',
    'x-app-version': 'cycweb',
    'x-time-zone': 'Europe/Berlin',
    'Referer': 'https://www.cycani.org/'
};

var CYC_USER = 'masterallan1@163.com';
var CYC_PASS = 'a12345678';
var CYC_TOKEN = '';

function cycLogin() {
    if (CYC_TOKEN) return CYC_TOKEN;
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
    var r = pickJson(CYC_HOST + '/api/auth/login', lh, 'POST',
        JSON.stringify({ username: CYC_USER, password: CYC_PASS }));
    if (r && r.code === 0 && r.data && r.data.token) {
        var t = String(r.data.token);
        if (!/^Bearer\s+/i.test(t)) t = 'Bearer ' + t;
        CYC_TOKEN = t;
        return t;
    }
    return '';
}

function cycItem(v) {
    return {
        vod_id: String(v.video_id || v.id || ''),
        vod_name: String(v.title || ''),
        vod_pic: String(v.cover_url || ''),
        vod_remarks: String(v.remarks || v.year || '')
    };
}

function cycList(data) {
    var out = [];
    if (data && data.code === 0 && data.data && data.data.list) {
        var arr = data.data.list;
        for (var i = 0; i < arr.length; i++) out.push(cycItem(arr[i]));
    }
    return out;
}

var CYC = {
    home: function () {
        var years = ['2026', '2025', '2024', '2023', '2022', '2021', '2020', '2019', '2018', '2017', '2016', '2015'];
        var cls = [];
        for (var i = 0; i < years.length; i++) {
            cls.push({ type_id: years[i], type_name: years[i] + '年' });
        }
        return JSON.stringify({ class: cls, filters: {} });
    },

    homeVod: function () {
        var d = pickJson(CYC_HOST + '/api/videos?page=1&page_size=24&zone_id=1&year=2026', CYC_HDR);
        return JSON.stringify({ list: cycList(d) });
    },

    category: function (tid, pg) {
        var year = String(tid || '2026');
        var page = parseInt(pg, 10) || 1;
        var url = CYC_HOST + '/api/videos?page=' + page +
            '&page_size=24&zone_id=1&year=' + encodeURIComponent(year);
        var d = pickJson(url, CYC_HDR);
        var list = cycList(d);
        var total = (d && d.data && d.data.pager && d.data.pager.total) ? Number(d.data.pager.total) : 0;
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

        var d = pickJson(CYC_HOST + '/api/videos/' + id, CYC_HDR);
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
                var api = CYC_HOST + '/api/videos/' + id + '/sections?player_code=' +
                    encodeURIComponent(String(source.code)) +
                    '&page=' + page + '&page_size=48';
                var r = pickJson(api, CYC_HDR);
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
        var url = CYC_HOST + '/api/videos/search?q=' + encodeURIComponent(String(wd || '')) +
            '&page=' + page + '&page_size=24';
        return JSON.stringify({ list: cycList(pickJson(url, CYC_HDR)) });
    },

    play: function (flag, id) {
        var raw = String(id || '');
        var m = raw.match(/(\d+)/);
        var sid = m ? m[1] : '';
        if (!sid) return JSON.stringify({ parse: 0, jx: 0, url: '' });

        var token = cycLogin();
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

            var r = pickJson(CYC_HOST + '/api/v2/sections/' + sid + '/play-url', h);
            if (r && r.code === 0 && r.data && r.data.url) {
                video = String(r.data.url);
                break;
            }

            var msg = (r && r.msg) ? String(r.msg) : '';
            var unauth = r && (r.code === 401 || r.code === 40101 ||
                /unauthorized|token.*expir|登录失效|未登录/i.test(msg));

            if (unauth && attempt === 0) {
                CYC_TOKEN = '';
                token = cycLogin();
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

/* ==================== Anime1 動畫 ==================== */

var ANI_HOST = 'https://anime1.me';

var ANI_HDR = {
    'User-Agent': 'Mozilla/5.0',
    'Referer': 'https://anime1.me/'
};

function aniCatalog() {
    var t = pickText(ANI_HOST + '/animelist.json', ANI_HDR);
    if (!t) return [];
    try {
        var a = JSON.parse(t);
        return Array.isArray(a) ? a : [];
    } catch (e) {
        return [];
    }
}

function aniYears() {
    var out = [];
    var now = new Date().getFullYear();
    for (var y = now; y >= 1980; y--) out.push(String(y));
    return out;
}

function aniItem(x) {
    return {
        vod_id: String(x[0]),
        vod_name: String(x[1]),
        vod_pic: '',
        vod_remarks: String(x[3] || '') + ' · ' + String(x[2] || '')
    };
}

function aniYearOf(x) {
    var ys = String(x[3] || '').match(/(?:19|20)\d{2}/g);
    return ys ? ys : [];
}

function collectText(node, out, depth) {
    if (node === null || node === undefined || depth > 5) return;
    var t = typeof node;
    if (t === 'string') {
        out.push(node);
        return;
    }
    if (t === 'number' || t === 'boolean') return;
    if (t === 'object') {
        var ks = [];
        try {
            ks = Object.keys(node);
        } catch (e) {
            ks = [];
        }
        if (ks.length) {
            for (var i = 0; i < ks.length; i++) collectText(node[ks[i]], out, depth + 1);
        } else if (node.length) {
            for (var j = 0; j < node.length; j++) collectText(node[j], out, depth + 1);
        }
    }
}

var ANI = {
    home: function () {
        var cls = [
            { type_id: 'latest', type_name: '最新更新' },
            { type_id: 'all', type_name: '全部動漫' }
        ];
        var ys = aniYears();
        for (var i = 0; i < ys.length; i++) {
            cls.push({ type_id: ys[i], type_name: ys[i] + '年' });
        }
        return JSON.stringify({ class: cls, filters: {} });
    },

    homeVod: function () {
        var a = aniCatalog();
        var out = [];
        for (var i = 0; i < a.length && out.length < 60; i++) {
            var x = a[i];
            if (Array.isArray(x) && Number(x[0]) > 0) out.push(aniItem(x));
        }
        return JSON.stringify({ list: out });
    },

    category: function (tid, pg) {
        var cate = String(tid || 'latest');
        var page = parseInt(pg, 10) || 1;
        var a = aniCatalog();
        var list = [];

        for (var i = 0; i < a.length; i++) {
            var x = a[i];
            if (!Array.isArray(x) || Number(x[0]) <= 0) continue;
            if (cate === 'latest' || cate === 'all') {
                list.push(x);
            } else if (aniYearOf(x).indexOf(cate) >= 0) {
                list.push(x);
            }
        }

        var start = (page - 1) * 60;
        var slice = list.slice(start, start + 60);
        var out = [];
        for (var j = 0; j < slice.length; j++) out.push(aniItem(slice[j]));

        return JSON.stringify({
            page: page,
            pagecount: Math.ceil(list.length / 60) || 1,
            limit: 60,
            total: list.length,
            list: out
        });
    },

    detail: function (ids) {
        var raw = String(ids || '');
        var m = raw.match(/[?&]cat=(\d+)/);
        var id = m ? m[1] : (/^\d+$/.test(raw) ? raw : '');
        if (!id) return JSON.stringify({ list: [] });

        var name = 'Anime1 動畫';
        var status = '';
        var year = '';
        var group = '';

        var a = aniCatalog();
        for (var i = 0; i < a.length; i++) {
            var x = a[i];
            if (Array.isArray(x) && String(x[0]) === id) {
                name = String(x[1] || name);
                status = String(x[2] || '');
                year = String(x[3] || '');
                group = String(x[5] || '');
            }
        }

        var episodes = [];
        var seen = {};

        for (var p = 1; p <= 30; p++) {
            var pageUrl = ANI_HOST + '/?cat=' + id;
            if (p > 1) pageUrl += '&paged=' + p;

            var html = pickText(pageUrl, ANI_HDR);
            if (!html) break;

            var blocks = [];
            try {
                blocks = pdfa(html, 'article.result.result-default.category-general');
                if (!blocks || !blocks.length) blocks = pdfa(html, 'article');
            } catch (e) {
                blocks = [];
            }
            if (!blocks || !blocks.length) break;

            var added = 0;
            for (var b = 0; b < blocks.length; b++) {
                var block = blocks[b];

                var title = '';
                try {
                    title = pdfh(block, '.article_container > h1&&Text') ||
                        pdfh(block, '.entry-title&&Text') ||
                        pdfh(block, 'h1&&Text');
                } catch (e) {
                    title = '';
                }

                var apireq = '';
                try {
                    apireq = pdfh(block, '[data-apireq]&&data-apireq');
                } catch (e) {
                    apireq = '';
                }

                if (!apireq || seen[apireq]) continue;
                seen[apireq] = true;

                var epMatch = String(title).match(/\[([^\]]+)\]/);
                var epName = (epMatch ? epMatch[1] : String(title || (episodes.length + 1)))
                    .replace(/[#$]/g, ' ');

                episodes.push({ name: epName, url: apireq });
                added++;
            }

            if (!added) break;
        }

        episodes.reverse();

        var playList = [];
        for (var k = 0; k < episodes.length; k++) {
            playList.push(episodes[k].name + '$' + episodes[k].url);
        }

        var item = {
            vod_id: id,
            vod_name: name,
            vod_pic: '',
            vod_year: year,
            vod_remarks: status,
            vod_actor: group,
            vod_content: '年份：' + year + '\n状态：' + status +
                '\n剧集数：' + episodes.length + '\n播放方式：API自动获取授权Cookie',
            vod_play_from: 'Anime1-自动授權',
            vod_play_url: playList.join('#')
        };

        return JSON.stringify({ list: [item] });
    },

    search: function (wd, quick, pg) {
        var q = String(wd || '').toLowerCase();
        var a = aniCatalog();
        var out = [];
        for (var i = 0; i < a.length && out.length < 100; i++) {
            var x = a[i];
            if (!Array.isArray(x) || Number(x[0]) <= 0) continue;
            if (String(x[1] || '').toLowerCase().indexOf(q) >= 0) out.push(aniItem(x));
        }
        return JSON.stringify({ list: out });
    },

    play: function (flag, id) {
        var raw = String(id || '');
        var video = '';
        var cookie = '';

        var hd = {
            'User-Agent': 'Mozilla/5.0',
            'Referer': 'https://anime1.me/'
        };

        try {
            var env = req('https://v.anime1.me/api', {
                method: 'post',
                headers: {
                    'Referer': 'https://anime1.me/',
                    'Origin': 'https://anime1.me',
                    'Content-Type': 'application/x-www-form-urlencoded',
                    'User-Agent': 'Mozilla/5.0'
                },
                body: 'd=' + raw
            });

            var payload = null;
            var headerText = '';

            if (env) {
                if (env.content !== undefined && env.content !== null) {
                    try {
                        payload = JSON.parse(String(env.content));
                    } catch (e) {
                        payload = null;
                    }
                }
                var hs = env.headers;
                if (hs) {
                    var picked = null;
                    try {
                        picked = hs['set-cookie'] || hs['Set-Cookie'] || hs['SET-COOKIE'];
                    } catch (e) {
                        picked = null;
                    }
                    var bucket = [];
                    collectText(picked ? picked : hs, bucket, 0);
                    headerText = bucket.join('\n');
                }
            }

            if (payload && payload.s && payload.s.length) {
                video = String(payload.s[0].src || '');
            }
            if (video.indexOf('//') === 0) video = 'https:' + video;

            var found = {};
            var names = ['e', 'h', 'p'];
            for (var i = 0; i < names.length; i++) {
                var n = names[i];
                var re = new RegExp('(?:^|[,\\n]\\s*|set-cookie\\s*:\\s*)' + n + '=([^;,\\s]+)', 'i');
                var mm = re.exec(headerText);
                if (mm) found[n] = mm[1];
            }
            if (found.e && found.h && found.p) {
                cookie = 'e=' + found.e + '; h=' + found.h + '; p=' + found.p;
            }
        } catch (err) {
            video = '';
        }

        if (cookie) hd.Cookie = cookie;

        return JSON.stringify({
            parse: 0,
            jx: 0,
            url: video,
            header: hd
        });
    }
};

/* ==================== 分派 ==================== */

var active = null;

var spider = {
    init: function (cfg) {
        var sk = '';
        try {
            sk = String((cfg && cfg.skey) ? cfg.skey : '');
        } catch (e) {
            sk = '';
        }
        sk = sk.toLowerCase();
        if (sk.indexOf('anime1') >= 0 || sk === 'ani') active = ANI;
        else if (sk.indexOf('cyc') >= 0 || sk.indexOf('cici') >= 0) active = CYC;
        else active = CYC;
    },

    home: function (filter) {
        return (active || CYC).home(filter);
    },

    homeVod: function () {
        return (active || CYC).homeVod();
    },

    category: function (tid, pg, filter, extend) {
        return (active || CYC).category(tid, pg, filter, extend);
    },

    detail: function (ids) {
        return (active || CYC).detail(ids);
    },

    search: function (wd, quick, pg) {
        return (active || CYC).search(wd, quick, pg);
    },

    play: function (flag, id, flags) {
        return (active || CYC).play(flag, id, flags);
    }
};

export default spider;
