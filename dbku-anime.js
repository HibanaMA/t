var rule = {
    title: '独播库动漫',
    host: 'https://www.dbku.tv',
    homeUrl: '/vodtype/4.html',
    url: '/vodshow/4---fyclass-----fypage---.html',
    searchUrl: '/vodsearch/-------------.html?wd=**',
    detailUrl: '/voddetail/fyid.html',

    class_name: '全部动漫&热血&奇幻&科幻&冒险&武侠&喜剧&动作&推理&恋爱',
    class_url: 'ALL&热血&奇幻&科幻&冒险&武侠&喜剧&动作&推理&恋爱',

    searchable: 2,
    quickSearch: 1,
    filterable: 0,
    limit: 36,
    play_parse: true,
    play_json: [],

    headers: {
        'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0.0.0 Safari/537.36',
        'Referer': 'https://www.dbku.tv/'
    },

    推荐: `js:
        var html = request(HOST + '/vodtype/4.html');
        var items = pdfa(html, '.myui-vodlist__box');
        var out = [];
        var seen = {};
        items.forEach(function(it) {
            var href = pdfh(it, 'a.myui-vodlist__thumb&&href') || pdfh(it, 'a&&href') || '';
            var id = (String(href).match(/\\/voddetail\\/(\\d+)/) || [])[1];
            if (!id || seen[id]) return;
            seen[id] = 1;
            var pic = pdfh(it, 'a.myui-vodlist__thumb&&data-original') || '';
            if (pic && pic.indexOf('//') === 0) pic = 'https:' + pic;
            else if (pic && pic.indexOf('/') === 0) pic = HOST + pic;
            out.push({
                title: (pdfh(it, 'a.myui-vodlist__thumb&&title') || pdfh(it, '.title a&&Text') || '').trim(),
                url: id,
                img: pic,
                desc: (pdfh(it, '.pic-text&&Text') || '').trim()
            });
        });
        setResult(out.slice(0, 36));
    `,

    一级: `js:
        var cate = String(MY_CATE || 'ALL');
        var page = Number(MY_PAGE || 1);
        var url = cate === 'ALL'
            ? (HOST + '/vodshow/4--------' + page + '---.html')
            : (HOST + '/vodshow/4---' + encodeURIComponent(cate) + '-----' + page + '---.html');
        var html = request(url);
        var items = pdfa(html, '.myui-vodlist__box');
        var out = [];
        var seen = {};
        items.forEach(function(it) {
            var href = pdfh(it, 'a.myui-vodlist__thumb&&href') || pdfh(it, 'a&&href') || '';
            var id = (String(href).match(/\\/voddetail\\/(\\d+)/) || [])[1];
            if (!id || seen[id]) return;
            seen[id] = 1;
            var pic = pdfh(it, 'a.myui-vodlist__thumb&&data-original') || '';
            if (pic && pic.indexOf('//') === 0) pic = 'https:' + pic;
            else if (pic && pic.indexOf('/') === 0) pic = HOST + pic;
            out.push({
                title: (pdfh(it, 'a.myui-vodlist__thumb&&title') || pdfh(it, '.title a&&Text') || '').trim(),
                url: id,
                img: pic,
                desc: (pdfh(it, '.pic-text&&Text') || '').trim()
            });
        });
        setResult(out);
    `,

    搜索: `js:
        var kw = String(KEY || '');
        var html = request(HOST + '/vodsearch/-------------.html?wd=' + encodeURIComponent(kw));
        var items = pdfa(html, 'ul.myui-vodlist__media li');
        if (!items.length) items = pdfa(html, '.myui-vodlist__box');
        var out = [];
        var seen = {};
        items.forEach(function(it) {
            var href = pdfh(it, 'a.myui-vodlist__thumb&&href') || pdfh(it, 'a&&href') || '';
            var id = (String(href).match(/\\/voddetail\\/(\\d+)/) || [])[1];
            if (!id || seen[id]) return;
            seen[id] = 1;
            var pic = pdfh(it, 'a.myui-vodlist__thumb&&data-original') || '';
            if (pic && pic.indexOf('//') === 0) pic = 'https:' + pic;
            else if (pic && pic.indexOf('/') === 0) pic = HOST + pic;
            out.push({
                title: (pdfh(it, 'a.myui-vodlist__thumb&&title') || pdfh(it, '.title a&&Text') || '').trim(),
                url: id,
                img: pic,
                desc: (pdfh(it, '.pic-text&&Text') || '').trim()
            });
        });
        setResult(out);
    `,

    二级: `js:
        var raw = String(input || '');
        var id = (raw.match(/\\/voddetail\\/(\\d+)/) || [])[1] || (raw.match(/^\\d+$/) ? raw : '');
        if (!id) throw new Error('无法识别影片ID：' + raw);

        var html = request(HOST + '/voddetail/' + id + '.html');
        var name = (pdfh(html, 'h1.title&&Text') || '').trim();
        if (!name) {
            var tm = html.match(/<title[^>]*>([^<]+)<\\/title>/);
            name = tm ? String(tm[1]).split('-')[0].split('_')[0].trim() : '';
        }
        var pic = pdfh(html, '.myui-content__thumb img&&data-original') || pdfh(html, '.myui-content__thumb img&&src') || '';
        if (pic && pic.indexOf('//') === 0) pic = 'https:' + pic;
        else if (pic && pic.indexOf('/') === 0) pic = HOST + pic;
        var content = (pdfh(html, '.myui-content__detail .desc&&Text') || pdfh(html, '.sketch&&Text') || '').trim();

        var froms = [];
        var urls = [];
        var lists = pdfa(html, 'ul.myui-content__list');
        lists.forEach(function(ul, idx) {
            var eps = [];
            var as = pdfa(ul, 'li a');
            as.forEach(function(a) {
                var href = pdfh(a, 'a&&href') || '';
                var pm = String(href).match(/\\/vodplay\\/([\\d\\-]+)\\.html/);
                if (!pm) return;
                var nm = (pdfh(a, 'a&&Text') || pm[1]).replace(/[#$]/g, ' ').trim();
                eps.push(nm + '$' + HOST + '/vodplay/' + pm[1] + '.html');
            });
            if (eps.length) {
                froms.push('独播库线路' + (idx + 1));
                urls.push(eps.join('#'));
            }
        });

        if (!froms.length) {
            var all = [];
            var seen = {};
            var re = /href="\\/vodplay\\/([\\d\\-]+)\\.html"[^>]*>([^<]+)<\\/a>/g;
            var m;
            while ((m = re.exec(html)) !== null) {
                if (seen[m[1]]) continue;
                seen[m[1]] = 1;
                all.push(String(m[2]).replace(/[#$]/g, ' ').trim() + '$' + HOST + '/vodplay/' + m[1] + '.html');
            }
            if (all.length) {
                froms.push('独播库');
                urls.push(all.join('#'));
            }
        }

        VOD = {
            vod_id: id,
            vod_name: name,
            vod_pic: pic,
            vod_remarks: (pdfh(html, '.pic-text&&Text') || '').trim(),
            vod_content: content,
            vod_play_from: froms.join('$$$'),
            vod_play_url: urls.join('$$$')
        };
    `,

    lazy: `js:
        function b64Decode(str) {
            var chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/=';
            var s = String(str || '').replace(/[^A-Za-z0-9+\\/=]/g, '');
            var out = '';
            var i = 0;
            while (i < s.length) {
                var e1 = chars.indexOf(s.charAt(i++));
                var e2 = chars.indexOf(s.charAt(i++));
                var e3 = chars.indexOf(s.charAt(i++));
                var e4 = chars.indexOf(s.charAt(i++));
                var c1 = (e1 << 2) | (e2 >> 4);
                var c2 = ((e2 & 15) << 4) | (e3 >> 2);
                var c3 = ((e3 & 3) << 6) | e4;
                out += String.fromCharCode(c1);
                if (e3 !== 64 && e3 >= 0) out += String.fromCharCode(c2);
                if (e4 !== 64 && e4 >= 0) out += String.fromCharCode(c3);
            }
            return out;
        }

        var pid = String(input || '').trim();
        var m = pid.match(/(\\d+-\\d+-\\d+)/);
        if (!m) throw new Error('无法识别播放ID：' + pid);

        var html = request(HOST + '/vodplay/' + m[1] + '.html', {headers: {'Referer': HOST + '/'}});
        var pm = html.match(/var\\s+player_(?:data|aaaa)\\s*=\\s*(\\{[\\s\\S]*?\\})\\s*;?\\s*<\\/script>/);
        if (!pm) throw new Error('未找到播放参数');

        var pj = JSON.parse(pm[1]);
        var u = String(pj.url || '');
        if (Number(pj.encrypt) === 1) {
            u = decodeURIComponent(u);
        } else if (Number(pj.encrypt) === 2) {
            u = decodeURIComponent(b64Decode(u));
        }
        if (!/^https?:/.test(u)) throw new Error('播放地址解析失败：' + u);

        input = {
            jx: 0,
            parse: 0,
            url: u,
            header: {
                'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0.0.0 Safari/537.36',
                'Referer': HOST + '/'
            }
        };
    `
};
