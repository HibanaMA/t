var rule = {
    title: '独播库',
    host: 'https://www.dbku.tv',
    homeUrl: '/',
    url: '/vodshow/fyclass--------fypage---.html',
    searchUrl: '/vodsearch/----------fypage---.html',
    detailUrl: '/voddetail/fyid.html',

    class_name: '电影&连续剧&综艺&动漫&短剧',
    class_url: '1&2&3&4&21',

    searchable: 0,
    quickSearch: 0,
    filterable: 0,
    limit: 36,
    play_parse: true,
    play_json: [],

    headers: {
        'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/122.0.0.0 Safari/537.36',
        'Referer': 'https://www.dbku.tv/'
    },

    推荐: `js:
        var html = request(HOST + '/vodtype/1.html');
        var items = pdfa(html, '.myui-vodlist__box');
        var out = [];

        items.forEach(function(it) {
            var href = pdfh(it, 'a.myui-vodlist__thumb&&href') || '';
            var id = (String(href).match(/\\/voddetail\\/(\\d+)\\.html/) || [])[1];
            if (!id) return;
            out.push({
                title: pdfh(it, 'a.myui-vodlist__thumb&&title') || pdfh(it, '.title&&Text'),
                url: id,
                img: pdfh(it, 'a.myui-vodlist__thumb&&data-original'),
                desc: pdfh(it, '.pic-text&&Text')
            });
        });

        setResult(out.slice(0, 36));
    `,

    一级: `js:
        var cate = String(MY_CATE || '1');
        var page = Number(MY_PAGE || 1);
        // 1 电影 2 连续剧 3 综艺 4 动漫 21 短剧
        var html = request(HOST + '/vodshow/' + cate + '--------' + page + '---.html');
        var items = pdfa(html, '.myui-vodlist__box');
        var out = [];

        items.forEach(function(it) {
            var href = pdfh(it, 'a.myui-vodlist__thumb&&href') || '';
            var id = (String(href).match(/\\/voddetail\\/(\\d+)\\.html/) || [])[1];
            if (!id) return;
            out.push({
                title: pdfh(it, 'a.myui-vodlist__thumb&&title') || pdfh(it, '.title&&Text'),
                url: id,
                img: pdfh(it, 'a.myui-vodlist__thumb&&data-original'),
                desc: pdfh(it, '.pic-text&&Text')
            });
        });

        setResult(out);
    `,

    二级: `js:
        var raw = String(input || '');
        var id = (raw.match(/(\\d+)/) || [])[1];
        if (!id) throw new Error('无法识别影片：' + raw);

        var html = request(HOST + '/voddetail/' + id + '.html');

        var name = '';
        var t = html.match(/<title[^>]*>([^<]*)<\\/title>/);
        if (t) name = String(t[1]).split('线上看')[0].trim();

        var pic = pdfh(html, '.myui-content__thumb&&data-original') ||
                  pdfh(html, '.myui-content__thumb img&&src') || '';
        if (pic.indexOf('//') === 0) pic = 'https:' + pic;

        // 播放源：/vodplay/{id}-{sid}-{nid}.html
        var froms = [];
        var urls = [];
        var seen = {};

        var tabs = pdfa(html, '.myui-panel__head');
        var as = pdfa(html, 'a');
        var bySid = {};

        as.forEach(function(a) {
            var href = pdfh(a, 'a&&href') || '';
            var txt = pdfh(a, 'a&&Text') || '';
            var m = String(href).match(/\\/vodplay\\/(\\d+)-(\\d+)-(\\d+)\\.html/);
            if (!m) return;
            if (m[1] !== id) return;
            var sid = m[2];
            var key = sid + '-' + m[3];
            if (seen[key]) return;
            seen[key] = 1;
            if (!bySid[sid]) bySid[sid] = [];
            var nm = String(txt).replace(/[#$]/g, ' ').trim();
            if (!nm) nm = '第' + (bySid[sid].length + 1) + '集';
            bySid[sid].push(nm + '$' + m[1] + '-' + sid + '-' + m[3]);
        });

        var sids = Object.keys(bySid).sort();
        sids.forEach(function(sid, i) {
            if (!bySid[sid].length) return;
            froms.push('线路' + (i + 1));
            urls.push(bySid[sid].join('#'));
        });

        VOD = {
            vod_id: id,
            vod_name: name,
            vod_pic: pic,
            vod_content: pdfh(html, '.myui-content__desc&&Text') || '',
            vod_remarks: pdfh(html, '.myui-text&&Text') || '',
            vod_play_from: froms.join('$$$'),
            vod_play_url: urls.join('$$$')
        };
    `,

    lazy: `js:
        // input 形如 152259-1-1
        var pid = String(input || '');
        var m = pid.match(/^(\\d+)-(\\d+)-(\\d+)$/);
        if (!m) throw new Error('无法识别剧集：' + pid);

        var url = HOST + '/vodplay/' + m[1] + '-' + m[2] + '-' + m[3] + '.html';
        var html = request(url, {headers: {'Referer': HOST + '/'}});

        // maccms 的 player_aaaa，encrypt:2 表示 url 是 base64
        var pm = html.match(/"url":"([^"]+)"/);
        if (!pm) throw new Error('未找到播放参数');

        var b64 = pm[1];
        var dec = '';

        // drpy 环境有 base64Decode，没有就用纯 JS
        try {
            dec = base64Decode(b64);
        } catch (e) {
            dec = '';
        }

        if (!dec) {
            var chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/';
            var out = '';
            var i = 0;
            var clean = b64.replace(/[^A-Za-z0-9+/=]/g, '');
            while (i < clean.length) {
                var c1 = chars.indexOf(clean.charAt(i++));
                var c2 = chars.indexOf(clean.charAt(i++));
                var c3 = chars.indexOf(clean.charAt(i++));
                var c4 = chars.indexOf(clean.charAt(i++));
                out += String.fromCharCode((c1 << 2) | (c2 >> 4));
                if (c3 !== -1 && c3 !== 64) out += String.fromCharCode(((c2 & 15) << 4) | (c3 >> 2));
                if (c4 !== -1 && c4 !== 64) out += String.fromCharCode(((c3 & 3) << 6) | c4);
            }
            dec = out;
        }

        var real = dec;
        try { real = decodeURIComponent(dec); } catch (e) {}

        if (!/^https?:/.test(real)) throw new Error('解析地址失败：' + dec);

        input = {
            jx: 0,
            parse: 0,
            url: real,
            header: {
                'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 Chrome/122.0.0.0 Safari/537.36',
                'Referer': HOST + '/'
            }
        };
    `
};
