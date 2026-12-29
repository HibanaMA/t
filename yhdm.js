var rule = {
    title: '樱花动漫 (yhdm.one)',
    host: 'https://yhdm.one',
    homeUrl: '/',
    url: '/list/?fyclass&page=fypage',
    searchUrl: '/search?q=**',
    detailUrl: '/vod/fyid.html',

    class_name: '日本动漫&国产动漫&欧美动漫&2026新番&2025番剧&2024番剧&奇幻&冒险&科幻&动作&搞笑&爱情',
    class_url: 'country=jp&country=cn&country=us&year=2026&year=2025&year=2024&genre=qi-huan&genre=mao-xian&genre=ke-huan&genre=dong-zuo&genre=gao-xiao&genre=ai-qing',

    searchable: 2,
    quickSearch: 1,
    filterable: 0,
    limit: 48,
    play_parse: true,
    play_json: [],

    headers: {
        'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0.0.0 Safari/537.36',
        'Referer': 'https://yhdm.one/'
    },

    推荐: `js:
        var html = request(HOST + '/');
        var out = [];
        var seen = {};
        var blocks = html.split('<li class="col-');
        blocks.slice(1).forEach(function(b) {
            var m = b.match(/href=["']\\/vod\\/(\\d+)\\.html["']/);
            if (!m) return;
            var id = m[1];
            if (seen[id]) return;
            seen[id] = 1;
            var tm = b.match(/href=["']\\/vod\\/\\d+\\.html["'][^>]*title=["']([^"']+)["']/) || b.match(/<div class="small text-truncate"[^>]*>([^<]+)<\\/div>/);
            var title = tm ? String(tm[1]).trim() : id;
            var im = b.match(/(?:data-original|src)=["'](\\/cover[^"']+)["']/);
            var img = HOST + (im ? im[1] : ('/cover/' + id + '.jpg'));
            var rm = b.match(/<span>([^<]{1,20})<\\/span>/);
            out.push({
                title: title,
                url: id,
                img: img,
                desc: rm ? rm[1].trim() : ''
            });
        });
        setResult(out.slice(0, 48));
    `,

    一级: `js:
        var cate = String(MY_CATE || 'country=jp');
        var page = Number(MY_PAGE || 1);
        var html = request(HOST + '/list/?' + cate + '&page=' + page);
        var out = [];
        var seen = {};
        var blocks = html.split('<li style="min-height:');
        blocks.slice(1).forEach(function(b) {
            var m = b.match(/href=["']\\/vod\\/(\\d+)\\.html["']/);
            if (!m) return;
            var id = m[1];
            if (seen[id]) return;
            seen[id] = 1;
            var tm = b.match(/<h6[^>]*>([^<]+)<\\/h6>/) || b.match(/alt=["']([^"']+)["']/);
            var title = tm ? String(tm[1]).trim() : id;
            var im = b.match(/(?:data-original|src)=["'](\\/cover[^"']+)["']/);
            var img = HOST + (im ? im[1] : ('/cover/' + id + '.jpg'));
            var dm = b.match(/<div class="small">([\\s\\S]*?)<\\/div>/);
            var desc = dm ? String(dm[1]).replace(/<[^>]+>/g, '').replace(/\\s+/g, ' ').trim().slice(0, 32) : '';
            out.push({
                title: title,
                url: id,
                img: img,
                desc: desc
            });
        });
        setResult(out);
    `,

    搜索: `js:
        var kw = String(KEY || '');
        var html = request(HOST + '/search?q=' + encodeURIComponent(kw));
        var idx = html.indexOf('id="search_list"');
        var part = idx >= 0 ? html.slice(idx) : html;
        var out = [];
        var seen = {};
        var blocks = part.split('<li>');
        blocks.slice(1).forEach(function(b) {
            var m = b.match(/href=["']\\/vod\\/(\\d+)\\.html["']/);
            if (!m) return;
            var id = m[1];
            if (seen[id]) return;
            seen[id] = 1;
            var tm = b.match(/title=["']([^"']+)["']/) || b.match(/alt=["']([^"']+)["']/);
            var title = tm ? String(tm[1]).trim() : id;
            var im = b.match(/(?:data-original|src)=["'](\\/cover[^"']+)["']/);
            var img = HOST + (im ? im[1] : ('/cover/' + id + '.jpg'));
            out.push({
                title: title,
                url: id,
                img: img,
                desc: ''
            });
        });
        setResult(out);
    `,

    二级: `js:
        var raw = String(input || '');
        var id = (raw.match(/\\/vod\\/(\\d+)/) || [])[1] || (raw.match(/^\\d+$/) ? raw : '');
        if (!id) throw new Error('无法识别影片ID：' + raw);

        var html = request(HOST + '/vod/' + id + '.html');
        var name = '';
        var tm = html.match(/<title[^>]*>([^<]+)<\\/title>/);
        if (tm) name = String(tm[1]).split('-')[0].trim();

        var pic = HOST + '/cover/' + id + '.jpg';
        var pm = html.match(/(?:data-original|src)=["'](\\/cover[^"']+)["']/);
        if (pm) pic = HOST + pm[1];

        var eps = [];
        var seen = {};
        var re = /href=['"]\\/vod-play\\/(\\d+)\\/([^'"\\/]+)\\.html['"][^>]*>([^<]+)<\\/a>/g;
        var m;
        while ((m = re.exec(html)) !== null) {
            var epKey = m[1] + '/' + m[2];
            if (seen[epKey]) continue;
            seen[epKey] = 1;
            var epTxt = String(m[3]).replace(/[#$]/g, ' ').trim();
            eps.push(epTxt + '$' + HOST + '/vod-play/' + epKey + '.html');
        }
        if (eps.length > 1) eps.reverse();
        if (!eps.length) throw new Error('未找到剧集列表');

        VOD = {
            vod_id: id,
            vod_name: name,
            vod_pic: pic,
            vod_remarks: '共' + eps.length + '集',
            vod_content: '来源：樱花动漫 (yhdm.one)',
            vod_play_from: '樱花动漫',
            vod_play_url: eps.join('#')
        };
    `,

    lazy: `js:
        var rawIn = String(input || '').trim();
        var km = rawIn.match(/\\/vod-play\\/(\\d+\\/[^\\/.]+)/) || rawIn.match(/^(\\d+\\/[^\\/]+)$/);
        var epKey = km ? km[1] : '';
        if (!epKey) throw new Error('无法识别剧集：' + rawIn);

        var raw = request(HOST + '/_get_plays/' + epKey, {
            headers: {
                'Referer': HOST + '/vod-play/' + epKey + '.html',
                'Accept': 'application/json'
            }
        });
        var j = null;
        try { j = JSON.parse(raw); } catch (e) { j = null; }
        var plays = (j && j.video_plays) || [];
        if (!plays.length) throw new Error('未获取到播放线路');

        var prefer = ['mdzy', 'hnzy', 'jyzy', 'yhzy', 'ryzy', 'hyzy', 'bfzy'];
        var chosen = '';
        for (var i = 0; i < prefer.length; i++) {
            for (var k = 0; k < plays.length; k++) {
                if (plays[k].src_site === prefer[i] && /^https?:/.test(String(plays[k].play_data || ''))) {
                    chosen = String(plays[k].play_data);
                    break;
                }
            }
            if (chosen) break;
        }
        if (!chosen) {
            for (var k2 = 0; k2 < plays.length; k2++) {
                if (/^https?:/.test(String(plays[k2].play_data || ''))) {
                    chosen = String(plays[k2].play_data);
                    break;
                }
            }
        }
        if (!chosen) throw new Error('播放地址无效');

        input = {
            jx: 0,
            parse: 0,
            url: chosen,
            header: {
                'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0.0.0 Safari/537.36'
            }
        };
    `
};
