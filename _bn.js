// 白鸟社链路验证（带登录 cookie）
const HOST = 'https://bainiaoshe.com';
const CK = 'jms_session_v1=7qogDPi8a0JsLolQnsB4HwJF6DHD4nPz4Qjjmzdn-mU; jms_uid_v1=user_mxd9mn1g_186994; bns_known_v1=1';
const UA = 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/122.0.0.0 Safari/537.36';

async function api(path, opt = {}) {
    const r = await fetch(HOST + path, {
        method: opt.method || 'GET',
        headers: Object.assign({
            'User-Agent': UA,
            'Accept': 'application/json',
            'Cookie': CK,
            'Origin': HOST,
            'Referer': HOST + '/'
        }, opt.headers || {}),
        body: opt.body
    });
    const text = await r.text();
    let json = null;
    try { json = JSON.parse(text); } catch (e) { }
    return { status: r.status, text, json };
}

(async () => {
    const ov = await api('/api/media-catalog?action=overview');
    console.log('overview:', ov.status, '| code=', ov.json && ov.json.code, '| totals=', JSON.stringify(ov.json && ov.json.totals));
    const an = ov.json && ov.json.anime;
    const list = (an && (an.popular || an.latest || an.recent)) || [];
    console.log('anime 分组 keys:', an ? Object.keys(an) : null, '| 条数=', list.length);
    if (!list.length) { console.log('无数��'); return; }
    const w = list[0];
    console.log('样例:', w.id, w.title, w.year, '集数=', w.totalEpisodes);

    const d = await api('/api/media-catalog?action=detail&id=' + encodeURIComponent(w.id) + '&channel=anime&warmEp=0');
    console.log('detail:', d.status, '| code=', d.json && d.json.code);
    if (d.json && d.json.data) {
        const dd = d.json.data;
        console.log('  keys:', Object.keys(dd).join(','));
        console.log('  title=', dd.title, '| episodes=', (dd.episodes || []).length);
        if ((dd.episodes || []).length) console.log('  ep0=', JSON.stringify(dd.episodes[0]).slice(0, 260));
    }
})();
