var rule = {
    title: 'Jable',
    host: 'https://jable.tv',
    homeUrl: '/',
    url: '/fyclass/?from=fypage',
    searchUrl: '/search/**/?from=fypage',

    searchable: 2,
    quickSearch: 0,
    filterable: 0,
    limit: 24,
    timeout: 15000,

    class_name: '最近更新&熱門&新作&中文字幕&絲襪&角色扮演&制服&多人&第一人稱',
    class_url: 'latest-updates&hot&new-release&categories/chinese-subtitle&tags/pantyhose&categories/roleplay&categories/uniform&tags/groupsex&categories/pov',

    headers: {
        'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36',
        'Referer': 'https://jable.tv/',
        'Accept-Language': 'zh-CN,zh;q=0.9,en;q=0.8'
    },

    play_parse: true,

    推荐: '.video-img-box;h6.title a&&Text;img&&data-src;.label&&Text;.img-box a&&href',

    一级: '.video-img-box;h6.title a&&Text;img&&data-src;.label&&Text;.img-box a&&href',

    搜索: '.video-img-box;h6.title a&&Text;img&&data-src;.label&&Text;.img-box a&&href',

    二级: `js:
        let html = request(input);
        let title = pdfh(html, '.video-info h4&&Text');
        let pic = pdfh(html, 'meta[property="og:image"]&&content');
        let desc = pdfh(html, 'meta[name="description"]&&content');

        VOD = {
            vod_id: input,
            vod_name: title || 'Jable 视频',
            vod_pic: pic,
            vod_content: desc,
            vod_play_from: 'Jable HLS',
            vod_play_url: '播放$' + input
        };
    `,

    lazy: `js:
        let url = input;

        if (url.indexOf('.m3u8') >= 0) {
            input = {
                parse: 0,
                url: url
            };
        } else {
            let html = request(url);

            let match = html.match(/hlsUrl\\s*=\\s*['"]([^'"]+)['"]/i);

            if (match) {
                let m3u8 = match[1].replace(/\\\\\\//g, '/');
                input = {
                    parse: 0,
                    url: m3u8
                };
            } else {
                input = {
                    parse: 1,
                    url: url
                };
            }
        }
    `
};
