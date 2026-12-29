var rule = {
    title: 'AcFun 番剧',
    host: 'https://www.acfun.cn',
    homeUrl: '/bangumilist',
    url: '/bangumilist?filters=fyclass&pageNum=fypage&quickViewId=bangumiList&reqID=1&ajaxpipe=1',
    searchUrl: '/rest/pc-direct/search/bgm?keyword=**&pCursor=fypage',
    detailUrl: '/bangumi/aa/fyid',

    class_name: '全部免费&番剧&漫剧&连载中&已完结&恋爱&校园&战斗&热血&奇幻&搞笑&冒险',
    class_url: '11,20,30,40,50,805306368&11,20,30,40,50,61,805306368&11,20,30,40,50,64,805306368&11,21,30,40,50,805306368&11,22,30,40,50,805306368&11,20,30,40,50,805306375&11,20,30,40,50,805306369&11,20,30,40,50,805306371&11,20,30,40,50,805306373&11,20,30,40,50,805306372&11,20,30,40,50,805306374&11,20,30,40,50,805306370',

    searchable: 2,
    quickSearch: 1,
    filterable: 0,
    limit: 42,
    play_parse: true,
    play_json: [],

    headers: {
        'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0.0.0 Safari/537.36',
        'Referer': 'https://www.acfun.cn/'
    },

    推荐: `js:
        var H = {
            'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0.0.0 Safari/537.36',
            'Referer': HOST + '/bangumilist'
        };
        var raw = request(HOST + '/bangumilist?filters=11,20,30,40,50,805306368&pageNum=1&quickViewId=bangumiList&reqID=1&ajaxpipe=1', {headers: H});
        var html = raw;
        var s = raw.indexOf('{');
        var e = raw.lastIndexOf('}');
        if (s >= 0 && e > s) {
            try {
                var j = JSON.parse(raw.slice(s, e + 1));
                if (j && j.html) html = j.html;
            } catch (err) {}
        }
        var out = [];
        var items = pdfa(html, 'li.ac-mod-li');
        items.forEach(function(li) {
            // 仅保留免费可播番剧，跳过付费项
            if (li.indexOf('pay-toast') >= 0) return;
            var aid = pdfh(li, 'li&&data-aid') || '';
            var href = pdfh(li, 'a.ac-mod-link&&href') || '';
            if (!aid) {
                var m = String(href).match(/aa(\\d+)/);
                aid = m ? m[1] : '';
            }
            if (!aid) return;
            var title = (pdfh(li, '.ac-mod-title&&title') || pdfh(li, '.ac-mod-title&&Text') || '').trim();
            var img = pdfh(li, 'img&&src') || '';
            var desc = (pdfh(li, '.ac-mod-cover-stats&&Text') || pdfh(li, '.ac-mod-status&&Text') || '').trim();
            out.push({
                title: title,
                url: aid,
                img: img,
                desc: desc
            });
        });
        setResult(out);
    `,

    一级: `js:
        var H = {
            'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0.0.0 Safari/537.36',
            'Referer': HOST + '/bangumilist'
        };
        var cate = String(MY_CATE || '11,20,30,40,50,805306368');
        var page = Number(MY_PAGE || 1);
        var url = HOST + '/bangumilist?filters=' + cate + '&pageNum=' + page + '&quickViewId=bangumiList&reqID=1&ajaxpipe=1';
        var raw = request(url, {headers: H});
        var html = raw;
        var s = raw.indexOf('{');
        var e = raw.lastIndexOf('}');
        if (s >= 0 && e > s) {
            try {
                var j = JSON.parse(raw.slice(s, e + 1));
                if (j && j.html) html = j.html;
            } catch (err) {}
        }
        var out = [];
        var items = pdfa(html, 'li.ac-mod-li');
        items.forEach(function(li) {
            if (li.indexOf('pay-toast') >= 0) return;
            var aid = pdfh(li, 'li&&data-aid') || '';
            var href = pdfh(li, 'a.ac-mod-link&&href') || '';
            if (!aid) {
                var m = String(href).match(/aa(\\d+)/);
                aid = m ? m[1] : '';
            }
            if (!aid) return;
            var title = (pdfh(li, '.ac-mod-title&&title') || pdfh(li, '.ac-mod-title&&Text') || '').trim();
            var img = pdfh(li, 'img&&src') || '';
            var desc = (pdfh(li, '.ac-mod-cover-stats&&Text') || pdfh(li, '.ac-mod-status&&Text') || '').trim();
            out.push({
                title: title,
                url: aid,
                img: img,
                desc: desc
            });
        });
        setResult(out);
    `,

    搜索: `js:
        var H = {
            'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0.0.0 Safari/537.36',
            'Referer': HOST + '/'
        };
        var kw = String(KEY || '');
        var page = Number(MY_PAGE || 1);
        var raw = request(HOST + '/rest/pc-direct/search/bgm?keyword=' + encodeURIComponent(kw) + '&pCursor=' + page, {headers: H});
        var j = null;
        try { j = JSON.parse(raw); } catch (e) { j = null; }
        var out = [];
        var list = (j && j.bgmList) || [];
        list.forEach(function(v) {
            var id = String(v.bgmId || v.id || '');
            if (!id) return;
            var title = String(v.bgmTitle || v.emTitle || '').replace(/<[^>]+>/g, '').trim();
            out.push({
                title: title,
                url: id,
                img: String(v.coverImageV || v.coverImageH || ''),
                desc: String(v.lastVideoName || v.areaShow || '')
            });
        });
        setResult(out);
    `,

    二级: `js:
        var H = {
            'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0.0.0 Safari/537.36',
            'Referer': HOST + '/bangumilist'
        };
        var raw = String(input || '');
        var m = raw.match(/aa(\\d+)/) || raw.match(/(\\d+)(?!.*\\d)/);
        var aid = m ? m[1] : '';
        if (!aid) throw new Error('无法识别番剧ID：' + raw);

        var html = request(HOST + '/bangumi/aa' + aid, {headers: H});
        var bdMatch = html.match(/window\\.bangumiData\\s*=\\s*(\\{[^\\r\\n]+?\\});/);
        var blMatch = html.match(/window\\.bangumiList\\s*=\\s*(\\{[^\\r\\n]+?\\});/);

        var bd = null;
        var bl = null;
        try { if (bdMatch) bd = JSON.parse(bdMatch[1]); } catch (e) {}
        try { if (blMatch) bl = JSON.parse(blMatch[1]); } catch (e) {}

        var name = (bd && bd.bangumiTitle) || '';
        if (!name) {
            var tm = html.match(/<title[^>]*>([^<]+)<\\/title>/);
            name = tm ? String(tm[1]).split('-')[0].trim() : ('AcFun_' + aid);
        }
        var pic = (bd && (bd.bangumiCoverImageV || bd.bangumiCoverImageH || bd.coverImageV || bd.coverImageH)) || '';
        if (!pic && bl && bl.items && bl.items[0] && bl.items[0].belongResource) {
            pic = bl.items[0].belongResource.coverImageV || '';
        }
        var intro = (bd && (bd.bangumiIntro || bd.introduction)) || '';
        var remarks = (bd && bd.episodeName) ? ('最新：' + bd.episodeName) : '';

        var eps = [];
        var items = (bl && bl.items) || [];
        items.forEach(function(ep, idx) {
            if (ep.needPay) return;
            var epName = String(ep.episodeName || ('第' + (idx + 1) + '集')).replace(/[#$]/g, ' ').trim();
            if (ep.title && ep.title.length <= 24) {
                epName = epName + ' ' + String(ep.title).replace(/[#$]/g, ' ').trim();
            }
            var eid = ep.itemId ? ('aa' + aid + '_36188_' + ep.itemId) : ('aa' + aid);
            eps.push(epName + '$' + eid);
        });
        if (!eps.length) {
            eps.push('第1集$aa' + aid);
        }

        VOD = {
            vod_id: aid,
            vod_name: name,
            vod_pic: pic,
            vod_remarks: remarks,
            vod_content: intro,
            vod_play_from: 'AcFun正版',
            vod_play_url: eps.join('#')
        };
    `,

    lazy: `js:
        var H = {
            'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0.0.0 Safari/537.36',
            'Referer': HOST + '/bangumilist'
        };
        var epId = String(input || '').trim();
        if (!epId) throw new Error('无法识别剧集');
        var pageUrl = epId.indexOf('http') === 0 ? epId : (HOST + '/bangumi/' + epId);
        var html = request(pageUrl, {headers: H});

        var bdMatch = html.match(/window\\.bangumiData\\s*=\\s*(\\{[^\\r\\n]+?\\});/);
        if (!bdMatch) throw new Error('未找到 AcFun 播放数据');
        var bd = JSON.parse(bdMatch[1]);
        var ksRaw = bd && bd.currentVideoInfo && bd.currentVideoInfo.ksPlayJson;
        if (!ksRaw) throw new Error('该剧集需要会员或暂无播放流');

        var ks = typeof ksRaw === 'string' ? JSON.parse(ksRaw) : ksRaw;
        var reps = (ks && ks.adaptationSet && ks.adaptationSet[0] && ks.adaptationSet[0].representation) || [];
        if (!reps.length) throw new Error('未解析到视频流');

        reps.sort(function(a, b) { return Number(b.avgBitrate || 0) - Number(a.avgBitrate || 0); });
        var playUrl = String(reps[0].url || (reps[0].backupUrl && reps[0].backupUrl[0]) || '');
        if (!playUrl) throw new Error('播放地址为空');

        input = {
            jx: 0,
            parse: 0,
            url: playUrl,
            header: {
                'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0.0.0 Safari/537.36',
                'Referer': HOST + '/'
            }
        };
    `
};
