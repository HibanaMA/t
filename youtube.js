var rule = {
    title: 'YouTube 电视台',
    host: 'https://api.piped.private.coffee',
    homeUrl: '',
    url: '',
    searchUrl: '',
    detailUrl: 'fyid',

    class_name: 'CCTV综合&CCTV纪录&CCTV电视剧&央视新闻&CCTV中文&湖南卫视&芒果剧场&浙江卫视&江苏卫视&东方卫视',
    class_url: 'UCcLK3j-XWdGBnt5bR9NJHaQ&UCAYkj2Fz9EvAe2fGJEGMXnQ&UC7Vl0YiY0rDlovqcCFN4yTA&UCobWorRUfFF00nUfx4Yag8Q&UCnAsZ46UTeFEgwOEwMezngQ&UC1pHFqCMAIHP8gr4lYGtNLA&UCTulSfEm1c14WWRbSN-CNAQ&UC52EYUUSlzcYqHj-qsx0RHg&UCZWO2OrUFQ0F6Ft_zO4LqQg&UCJ06BguWKS5GJsEue7u79PQ',

    searchable: 0,
    quickSearch: 0,
    filterable: 0,
    limit: 15,
    play_parse: true,
    play_json: [],

    headers: {
        'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/122.0.0.0 Safari/537.36',
        'Accept': 'application/xml,text/xml,*/*'
    },

    推荐: `js:
        setResult([]);
    `,

    一级: `js:
        var cate = String(MY_CATE || 'UCcLK3j-XWdGBnt5bR9HJHaQ');
        var xml = request('https://www.youtube.com/feeds/videos.xml?channel_id=' + cate);
        var out = [];

        var re = /<entry>([\\s\\S]*?)<\\/entry>/g;
        var m;

        while ((m = re.exec(xml)) !== null) {
            var e = m[1];

            var vid = (e.match(/<yt:videoId>([^<]+)</) || [])[1];
            var title = (e.match(/<title>([^<]*)</) || [])[1];
            var thumb = (e.match(/<media:thumbnail url="([^"]+)"/) || [])[1];
            var views = (e.match(/views="(\\d+)"/) || [])[1];
            var pub = (e.match(/<published>([^<]+)</) || [])[1];

            if (!vid) continue;

            out.push({
                title: String(title || vid),
                url: vid,
                img: String(thumb || ''),
                desc: (views ? Number(views).toLocaleString() + ' 播放 · ' : '') +
                      String(pub || '').slice(0, 10)
            });
        }

        setResult(out);
    `,

    二级: `js:
        var vid = String(input || '').trim();
        if (!vid) throw new Error('无法识别视频');
        if (vid.indexOf('v=') > 0) vid = vid.split('v=')[1].split('&')[0];

        // 视频本身就是单集，标题去详情页太慢，用 id 先兜上
        VOD = {
            vod_id: vid,
            vod_name: 'YouTube ' + vid,
            vod_pic: 'https://i3.ytimg.com/vi/' + vid + '/hqdefault.jpg',
            vod_content: 'https://www.youtube.com/watch?v=' + vid,
            vod_play_from: 'YouTube',
            vod_play_url: '正片$' + vid
        };
    `,

    lazy: `js:
        var vid = String(input || '').trim();
        if (!vid) throw new Error('无法识别视频');

        var raw = request(HOST + '/streams/' + vid);
        var j = null;
        try { j = JSON.parse(raw); } catch (e) { j = null; }

        var vs = (j && j.videoStreams) || [];
        var url = '';

        // 1) 优先取 HLS（LBRY 源，最高 1080p）
        for (var i = 0; i < vs.length; i++) {
            if (String(vs[i].mimeType || '').indexOf('mpegurl') >= 0 && vs[i].url) {
                url = vs[i].url;
                break;
            }
        }

        // 2) 退而求其次，取带音轨的 mp4
        if (!url) {
            for (var k = 0; k < vs.length; k++) {
                if (!vs[k].videoOnly && String(vs[k].mimeType || '').indexOf('mp4') >= 0 && vs[k].url) {
                    url = vs[k].url;
                    break;
                }
            }
        }

        if (!url) throw new Error('未取到播放地址：' + vid);

        input = {
            jx: 0,
            parse: 0,
            url: url,
            header: {
                'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 Chrome/122.0.0.0 Safari/537.36'
            }
        };
    `
};
