/**
 * Anime1 動畫 —— TVBox 内置 JS 站点（JsSpider）
 * 环境依赖（TVBox 自带）：req / pdfh / pdfa
 */
var HOST = 'https://anime1.me';

var HDR = {
    'User-Agent': 'Mozilla/5.0',
    'Referer': 'https://anime1.me/'
};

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

function catalog() {
    var t = text(HOST + '/animelist.json', HDR);
    if (!t) return [];
    try {
        var a = JSON.parse(t);
        return Array.isArray(a) ? a : [];
    } catch (e) {
        return [];
    }
}

function years() {
    var out = [];
    var now = new Date().getFullYear();
    for (var y = now; y >= 1980; y--) out.push(String(y));
    return out;
}

function toItem(x) {
    return {
        vod_id: String(x[0]),
        vod_name: String(x[1]),
        vod_pic: '',
        vod_remarks: String(x[3] || '') + ' · ' + String(x[2] || '')
    };
}

function yearOf(x) {
    var ys = String(x[3] || '').match(/(?:19|20)\d{2}/g);
    return ys ? ys : [];
}

// 把 Set-Cookie 的各种形态（字符串 / 数组 / 对象）摊平成文本，用于提取 e/h/p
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

var spider = {
    init: function (cfg) {
        try {
            console.log('[anime1] init  req=' + (typeof req) + '  http=' + (typeof http) +
                '  pdfh=' + (typeof pdfh) + '  REQ=' + (REQ ? 'ok' : 'missing'));
        } catch (e) {}
    },

    home: function (filter) {
        var cls = [
            { type_id: 'latest', type_name: '最新更新' },
            { type_id: 'all', type_name: '全部動漫' }
        ];
        var ys = years();
        for (var i = 0; i < ys.length; i++) {
            cls.push({ type_id: ys[i], type_name: ys[i] + '年' });
        }
        return JSON.stringify({ class: cls, filters: {} });
    },

    homeVod: function () {
        var a = catalog();
        var out = [];
        for (var i = 0; i < a.length && out.length < 60; i++) {
            var x = a[i];
            if (Array.isArray(x) && Number(x[0]) > 0) out.push(toItem(x));
        }
        return JSON.stringify({ list: out });
    },

    category: function (tid, pg, filter, extend) {
        var cate = String(tid || 'latest');
        var page = parseInt(pg, 10) || 1;
        var a = catalog();
        var list = [];

        for (var i = 0; i < a.length; i++) {
            var x = a[i];
            if (!Array.isArray(x) || Number(x[0]) <= 0) continue;
            if (cate === 'latest' || cate === 'all') {
                list.push(x);
            } else if (yearOf(x).indexOf(cate) >= 0) {
                list.push(x);
            }
        }

        var start = (page - 1) * 60;
        var slice = list.slice(start, start + 60);
        var out = [];
        for (var j = 0; j < slice.length; j++) out.push(toItem(slice[j]));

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

        var a = catalog();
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
            var pageUrl = HOST + '/?cat=' + id;
            if (p > 1) pageUrl += '&paged=' + p;

            var html = text(pageUrl, HDR);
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
        var a = catalog();
        var out = [];
        for (var i = 0; i < a.length && out.length < 100; i++) {
            var x = a[i];
            if (!Array.isArray(x) || Number(x[0]) <= 0) continue;
            if (String(x[1] || '').toLowerCase().indexOf(q) >= 0) out.push(toItem(x));
        }
        return JSON.stringify({ list: out });
    },

    play: function (flag, id, flags) {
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

export default spider;
