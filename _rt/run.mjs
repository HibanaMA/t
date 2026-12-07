import { execFileSync } from 'node:child_process';
import * as core from './drpy-core-lite.min.js';

const cheerio = core.cheerio;
const UA = 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/122.0.0.0 Safari/537.36';

function request(url, opt = {}) {
    const args = ['-sS', '-L', '--max-time', '40', '--compressed'];
    const h = Object.assign({ 'User-Agent': UA }, opt.headers || {});
    for (const k of Object.keys(h)) args.push('-H', k + ': ' + h[k]);
    if ((opt.method || 'get').toLowerCase() === 'post') args.push('-X', 'POST');
    if (opt.body != null) args.push('--data-raw', String(opt.body));
    args.push(url);
    try {
        return execFileSync('curl', args, { maxBuffer: 64 * 1024 * 1024 }).toString('utf8');
    } catch (e) { return ''; }
}

function load(html) {
    try { return cheerio.load(html || ''); } catch (e) { return cheerio.load(''); }
}

function pdfa(html, rule) {
    try {
        const $ = load(html);
        return $(rule).toArray().map(el => $.html(el));
    } catch (e) { return []; }
}

function pdfh(html, rule) {
    try {
        const parts = String(rule).split('&&');
        const sel = parts[0];
        const attr = (parts[1] || 'Text').trim();
        const $ = load(html);
        const el = $(sel).first();
        if (!el || !el.length) return '';
        if (attr === 'Text') return el.text().trim();
        if (attr === 'Html') return el.html() || '';
        return el.attr(attr) || '';
    } catch (e) { return ''; }
}

function pd(html, rule, addUrl) {
    const u = pdfh(html, rule);
    if (!u) return '';
    if (/^https?:/.test(u)) return u;
    try { return new URL(u, addUrl || 'https://x/').toString(); } catch (e) { return u; }
}

const G = globalThis;
G.pdfh = pdfh;
G.pdfa = pdfa;
G.pd = pd;
G.pdfl = pdfa;
G.pdfh2 = pdfh;
G.pdfa2 = pdfa;
G.print = (...a) => console.log('[print]', ...a);
G.log = (...a) => console.log('[log]', ...a);
G.localstorage = { getItem: () => null, setItem: () => { }, removeItem: () => { }, clear: () => { } };
G.local = { get: () => null, set: () => { }, delete: () => { } };
G.req = (u, o) => request(u, o);
G.http = (u, o) => request(u, o);
G.joinUrl = (a, b) => { try { return new URL(b, a).toString(); } catch (e) { return b; } };
G.base64Encode = (s) => Buffer.from(String(s)).toString('base64');
G.base64Decode = (s) => Buffer.from(String(s), 'base64').toString('utf8');
G.md5X = () => '';
G.setTimeout = setTimeout;
G.clearTimeout = clearTimeout;

const mod = await import('./drpy2.min.js');
const drpy = mod.default;

const ext = process.argv[2];
const mode = process.argv[3] || 'all';
const arg = process.argv[4];

await drpy.init(ext);
console.log('init OK  ext=' + ext);

function safe(label, fn) {
    try {
        const r = fn();
        console.log(label + ':', String(r).slice(0, 500));
        return r;
    } catch (e) {
        console.log(label + ' ERROR:', e && e.message);
        return null;
    }
}

if (mode === 'all' || mode === 'home') { safe('home', () => drpy.home(true)); safe('homeVod', () => drpy.homeVod()); }
if (mode === 'all' || mode === 'cat') safe('category', () => drpy.category(arg || '1', '1', false, {}));
if (mode === 'all' || mode === 'detail') safe('detail', () => drpy.detail(arg || '19913'));
if (mode === 'play') safe('play', () => drpy.play('', arg, []));
if (mode === 'search') safe('search', () => drpy.search(arg || '进击', false, '1'));
