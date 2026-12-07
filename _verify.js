// 按 drpy2 真实调用约定验证：detail 的 input = detailUrl 拼好的 URL，play 的 input = play_url 第二段
const fs = require('fs');
const { runRule } = require('./_drpytest.js');

const cases = [
    { file: 'mifun.js', id: '19913', ep: '19913-1-1' },
    { file: 'cycdm.js', id: '3938', ep: '52400' },
    { file: 'anime1in.js', id: '2026-zhang-yu-jian-de-mo-jian-tan', ep: '2026-zhang-yu-jian-de-mo-jian-tan-10012000' },
    { file: 'xifan.js', id: '3441', ep: '3441|203869|xfxf1' },
    { file: 'bainiao.js', id: 'JMS_ANM_4871', ep: 'JMS_ANM_4871|1|第02集' }
];

for (const c of cases) {
    if (!fs.existsSync(c.file)) { console.log(c.file, '不存在'); continue; }
    const src = fs.readFileSync(c.file, 'utf8');
    let rule;
    try { rule = new Function(src + ';return rule;')(); } catch (e) { console.log(c.file, '规则解析失败:', e.message); continue; }

    const HOST = rule.host;
    const detailUrl = rule.detailUrl || '';
    const inputAsUrl = detailUrl.replace(/fyid/g, c.id);

    console.log('=== ' + c.file + ' (' + rule.title + ') ===');
    console.log('  detailUrl 模板:', detailUrl || '(空!)');
    console.log('  二级 input  :', inputAsUrl || '(空!)');

    let vod = null;
    try {
        const r = runRule(rule.二级, { HOST, input: inputAsUrl });
        vod = r.VOD || {};
        const eps = String(vod.vod_play_url || '').split('#').filter(Boolean);
        console.log('  二级结果   :', vod.vod_name || '(空)', '| 集数', eps.length);
        if (!eps.length) console.log('  ⚠ 二级没解析出剧集');
    } catch (e) {
        console.log('  二级 ERROR :', e.message);
    }

    if (vod && vod.vod_play_url) {
        const first = String(vod.vod_play_url).split('#')[0].split('$')[1];
        try {
            const r = runRule(rule.lazy, { HOST, input: first });
            const o = r.input;
            const parse = o && typeof o === 'object' ? o.parse : '?';
            const url = o && typeof o === 'object' ? o.url : String(o);
            console.log('  lazy       : parse=' + parse + ' | ' + String(url).slice(0, 80));
            if (parse === 1 && !/xifan/.test(c.file)) console.log('  ⚠ parse=1（直链应设 play_json: [] 保 parse=0）');
        } catch (e) {
            console.log('  lazy ERROR :', e.message);
        }
    }
    console.log('');
}
