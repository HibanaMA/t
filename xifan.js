var rule = {
    title: '稀饭动漫',
    host: 'https://next.xifanacg.com',
    homeUrl: '/',
    detailUrl: '/anime/fyid',
    url: '/browse/year/fyclass?page=fypage',
    searchUrl: '/search?q=**',


    class_name: '2026&2025&2024&2023&2022&2021&2020&2019&2018&2017&2016&2015',
    class_url: '2026&2025&2024&2023&2022&2021&2020&2019&2018&2017&2016&2015',

    searchable: 0,
    quickSearch: 0,
    filterable: 0,
    limit: 24,
    play_parse: true,
    play_json: [],
    sniffer: true,

    headers: {
        'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/122.0.0.0 Safari/537.36',
        'Referer': 'https://next.xifanacg.com/'
    },

    推荐: `js:
        var html = request(HOST + '/browse/year/2026');
        var out = [];
        var blocks = html.match(/<script type="application\\/ld\\+json">([\\s\\S]*?)<\\/script>/g) || [];

        blocks.forEach(function(b) {
            var body = b.replace(/^<script[^>]*>/, '').replace(/<\\/script>$/, '');
            var j = null;
            try { j = JSON.parse(body); } catch (e) { j = null; }
            if (!j || j['@type'] !== 'ItemList' || !j.itemListElement) return;

            j.itemListElement.forEach(function(el) {
                var it = el.item || {};
                var id = (String(it.url || '').match(/\\/anime\\/(\\d+)/) || [])[1];
                if (!id) return;
                out.push({
                    title: String(it.name || ''),
                    url: id,
                    img: String(it.image || ''),
                    desc: String(it.datePublished || '')
                });
            });
        });

        setResult(out.slice(0, 24));
    `,

    一级: `js:
        var cate = String(MY_CATE || '2026');
        var page = Number(MY_PAGE || 1);
        var html = request(HOST + '/browse/year/' + cate + '?page=' + page);
        var out = [];
        var blocks = html.match(/<script type="application\\/ld\\+json">([\\s\\S]*?)<\\/script>/g) || [];

        blocks.forEach(function(b) {
            var body = b.replace(/^<script[^>]*>/, '').replace(/<\\/script>$/, '');
            var j = null;
            try { j = JSON.parse(body); } catch (e) { j = null; }
            if (!j || j['@type'] !== 'ItemList' || !j.itemListElement) return;

            j.itemListElement.forEach(function(el) {
                var it = el.item || {};
                var id = (String(it.url || '').match(/\\/anime\\/(\\d+)/) || [])[1];
                if (!id) return;
                out.push({
                    title: String(it.name || ''),
                    url: id,
                    img: String(it.image || ''),
                    desc: String(it.datePublished || '')
                });
            });
        });

        setResult(out);
    `,

    二级: `js:
        var raw = String(input || '');
        var id = (raw.match(/\\/anime\\/(\\d+)/) || [])[1] || (raw.match(/^\\d+$/) ? raw : '');
        if (!id) throw new Error('无法识别番剧ID：' + raw);

        var html = request(HOST + '/anime/' + id);

        var name = '';
        var tm = html.match(/<title[^>]*>([^<]*)<\\/title>/);
        if (tm) {
            name = String(tm[1]).split('·')[0].replace(/&amp;/g, '&').trim();
        }

        var pic = (html.match(/<meta[^>]+property="og:image"[^>]+content="([^"]+)"/) || [])[1] || '';

        // 集链接形如 /anime/{id}/play/{ep}?source=xxx
        var eps = [];
        var seen = {};
        var seq = 0;
        var re = new RegExp('/anime/' + id + '/play/(\\\\d+)\\\\?source=([a-z0-9]+)', 'g');
        var m;
        while ((m = re.exec(html)) !== null) {
            if (seen[m[1]]) continue;
            seen[m[1]] = 1;
            seq = seq + 1;
            eps.push('第' + seq + '集$' + id + '|' + m[1] + '|' + m[2]);
        }

        VOD = {
            vod_id: id,
            vod_name: name,
            vod_pic: pic,
            vod_content: '来源：稀饭动漫',
            vod_play_from: '稀饭',
            vod_play_url: eps.join('#')
        };
    `,

    lazy: `js:
        var raw = String(input || '');
        var m = raw.match(/^(\\d+)\\|(\\d+)\\|([a-z0-9]+)$/);
        var playUrl = '';

        if (m) {
            playUrl = HOST + '/anime/' + m[1] + '/play/' + m[2] + '?source=' + m[3];
        } else if (/^https?:/.test(raw)) {
            playUrl = raw;
        } else {
            throw new Error('无法识别剧集：' + raw);
        }

        input = {
            jx: 0,
            parse: 0,
            url: playUrl,
            header: {
                'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 Chrome/122.0.0.0 Safari/537.36',
                'Referer': HOST + '/'
            }
        };
    `
};
