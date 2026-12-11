// drpy 规则本地验证器：模拟 request/pdfa/pdfh/setResult/VOD/input
const { execFileSync } = require('child_process');
const fs = require('fs');

const UA = 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/122.0.0.0 Safari/537.36';

function request(url, opt) {
    opt = opt || {};
    const args = ['-sS', '-L', '--max-time', '40', '--compressed'];
    const h = Object.assign({ 'User-Agent': UA }, opt.headers || {});
    for (const k of Object.keys(h)) args.push('-H', k + ': ' + h[k]);
    if ((opt.method || 'get').toLowerCase() === 'post') args.push('-X', 'POST');
    if (opt.body != null) args.push('--data-raw', String(opt.body));
    args.push(url);
    try {
        return execFileSync('curl', args, { maxBuffer: 64 * 1024 * 1024 }).toString('utf8');
    } catch (e) {
        return '';
    }
}

function esc(s) { return String(s).replace(/[.*+?^${}()|[\]\\]/g, '\\$&'); }

// 简化版 pdfa：支持 'tag.cls' / 'tag' / 'tag a'
function pdfa(html, sel) {
    const parts = String(sel).trim().split(/\s+/);
    let scope = html;
    for (let i = 0; i < parts.length; i++) {
        const p = parts[i];
        const m = p.match(/^([a-zA-Z0-9]+)?([.#][\w-]+)?/);
        const tag = (m && m[1]) || '\\w+';
        const cls = m && m[2] ? m[2].slice(1) : null;
        const re = new RegExp('<' + tag + '\\b[^>]*' + (cls ? '(?=[^>]*class="[^"]*\\b' + esc(cls) + '\\b)' : '') + '[^>]*>[\\s\\S]*?<\\/' + tag + '>', 'gi');
        const found = scope.match(re) || [];
        if (i === parts.length - 1) return found;
        scope = found.join('');
        if (!scope) return [];
    }
    return [];
}

function inner(html, tag) {
    const re = new RegExp('<' + tag + '\\b[^>]*>([\\s\\S]*?)<\\/' + tag + '>', 'i');
    const m = html.match(re);
    return m ? m[1] : '';
}

function attrOf(html, tag, cls, attr) {
    const re = new RegExp('<' + tag + '\\b[^>]*' + (cls ? '(?=[^>]*class="[^"]*\\b' + esc(cls) + '\\b)' : '') + '[^>]*\\b' + attr + '="([^"]*)"', 'i');
    const m = html.match(re);
    return m ? m[1] : '';
}

function textOf(html, tag, cls) {
    const re = new RegExp('<' + tag + '\\b[^>]*' + (cls ? '(?=[^>]*class="[^"]*\\b' + esc(cls) + '\\b)' : '') + '[^>]*>([\\s\\S]*?)<\\/' + tag + '>', 'i');
    const m = html.match(re);
    if (!m) return '';
    return m[1].replace(/<[^>]+>/g, '').replace(/\s+/g, ' ').trim();
}

function pdfh(html, rule) {
    const [selRaw, attrRaw] = String(rule).split('&&');
    const attr = (attrRaw || '').trim();
    const sel = selRaw.trim();
    const m = sel.match(/^([a-zA-Z0-9]+)?(?:\.([\w-]+))?$/);
    if (!m) {
        // .class 形式
        if (sel.startsWith('.')) {
            const cls = sel.slice(1);
            if (attr === 'Text') return textOf(html, '\\w+', cls);
            return attrOf(html, '\\w+', cls, attr || 'href');
        }
        return '';
    }
    const tag = m[1] || '\\w+';
    const cls = m[2] || null;
    if (!attr || attr === 'Text') return textOf(html, tag, cls);
    return attrOf(html, tag, cls, attr);
}

function runRule(ruleCode, ctx) {
    const body = String(ruleCode).replace(/^\s*js:\s*/, '');
    const holder = { VOD: null, result: null, input: ctx.input || '' };
    const fn = new Function('request', 'pdfa', 'pdfh', 'HOST', 'MY_CATE', 'MY_PAGE', 'KEY', 'setResult', 'holder', 'rule',
        'var VOD = null; var input = holder.input;\n' + body + '\n;holder.VOD = VOD; holder.input = input;');
    fn(request, pdfa, pdfh, ctx.HOST, ctx.MY_CATE, ctx.MY_PAGE, ctx.KEY,
        (l) => { holder.result = l; }, holder, ctx.rule || {});
    return holder;
}

global.log = (...a) => console.log('[log]', ...a);
global.print = (...a) => console.log('[print]', ...a);

module.exports = { request, pdfa, pdfh, runRule };

if (require.main === module) {
    const file = process.argv[2];
    const mode = process.argv[3] || 'all';
    const src = fs.readFileSync(file, 'utf8');
    const rule = new Function(src + ';return rule;')();
    console.log('规则:', rule.title, '| 分类:', String(rule.class_name).split('&').length);

    const HOST = rule.host;

    if (mode === 'all' || mode === 'home') {
        const r = runRule(rule.推荐, { HOST });
        console.log('[推荐] 条数 =', (r.result || []).length, '| 首条 =', JSON.stringify((r.result || [])[0]));
    }
    if (mode === 'all' || mode === 'list') {
        const r = runRule(rule.一级, { HOST, MY_CATE: String(rule.class_url).split('&')[0], MY_PAGE: 1 });
        console.log('[一级] 条数 =', (r.result || []).length, '| 首条 =', JSON.stringify((r.result || [])[0]));
    }
    if (mode === 'all' || mode === 'search') {
        const r = runRule(rule.搜索, { HOST, KEY: '进击', MY_PAGE: 1 });
        console.log('[搜索] 条数 =', (r.result || []).length, '| 首条 =', JSON.stringify((r.result || [])[0]));
    }
    if (mode === 'all' || mode === 'detail') {
        const id = process.argv[4] || '19913';
        const r = runRule(rule.二级, { HOST, input: id });
        const v = r.VOD || {};
        console.log('[二级]', v.vod_name, '|', v.vod_play_from, '| 集数 =', String(v.vod_play_url || '').split('#').length);
        console.log('      播放串 =', String(v.vod_play_url || '').slice(0, 120));
    }
    if (mode === 'play') {
        const pid = process.argv[4];
        const r = runRule(rule.lazy, { HOST, input: pid });
        console.log('[lazy]', JSON.stringify(r.input));
    }
}
