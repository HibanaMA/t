// 通过 CDP 控制本机 Chrome（127.0.0.1:9333）
const PORT = 9333;

async function listTargets() {
    const r = await fetch(`http://127.0.0.1:${PORT}/json/list`);
    return await r.json();
}

function connect(wsUrl) {
    return new Promise((resolve, reject) => {
        const ws = new WebSocket(wsUrl);
        ws.onopen = () => resolve(ws);
        ws.onerror = (e) => reject(e);
    });
}

let seq = 0;
const pending = new Map();

function send(ws, method, params) {
    const id = ++seq;
    ws.send(JSON.stringify({ id, method, params: params || {} }));
    return new Promise((res) => pending.set(id, res));
}

function wire(ws, onEvent) {
    ws.onmessage = (ev) => {
        const msg = JSON.parse(ev.data);
        if (msg.id && pending.has(msg.id)) {
            const res = pending.get(msg.id);
            pending.delete(msg.id);
            res(msg.result || msg.error);
        } else if (msg.method && onEvent) {
            onEvent(msg);
        }
    };
}

async function pickPage(match) {
    const ts = await listTargets();
    const pages = ts.filter(t => t.type === 'page');
    if (match) {
        const hit = pages.find(p => (p.url + ' ' + p.title).indexOf(match) >= 0);
        if (hit) return hit;
    }
    return pages[pages.length - 1];
}

async function main() {
    const mode = process.argv[2];
    const at = (process.argv.find(a => a.indexOf('--at=') === 0) || '').slice(5);
    let page = await pickPage(at);
    if (!page) { console.log('没有可用的页面目标'); return; }

    if (mode === 'list') {
        const ts = await listTargets();
        ts.filter(t => t.type === 'page').forEach(t => console.log(t.title, '|', t.url));
        return;
    }

    // 新开空白标签抓包，不动用户正在操作的页面
    if (mode === 'new' || mode === 'navnew') {
        const r = await fetch(`http://127.0.0.1:${PORT}/json/new?about:blank`, { method: 'PUT' });
        page = await r.json();
    }

    const ws = await connect(page.webSocketDebuggerUrl);

    if (mode === 'eval') {
        const expr = process.argv.find(a => a.indexOf('--at=') !== 0 && /^[^\-]/.test(a) && process.argv.indexOf(a) > 2) || process.argv[3];
        wire(ws, null);
        await send(ws, 'Runtime.enable');
        const r = await send(ws, 'Runtime.evaluate', { expression: expr, returnByValue: true, awaitPromise: true });
        console.log(JSON.stringify(r.result ? r.result.value : r, null, 1));
        ws.close();
        return;
    }

    if (mode === 'nav' || mode === 'navnew') {
        const url = process.argv[3];
        const waitMs = Number(process.argv[4] || 12000);
        const seen = [];
        wire(ws, (msg) => {
            if (msg.method === 'Network.requestWillBeSent') {
                const r = msg.params.request;
                if (msg.params.type !== 'Image' && msg.params.type !== 'Stylesheet') {
                    seen.push({ t: msg.params.type, m: r.method, u: r.url, post: (r.postData || '').slice(0, 200) });
                }
            }
        });
        await send(ws, 'Network.enable');
        await send(ws, 'Page.enable');
        await send(ws, 'Page.navigate', { url });
        await new Promise(r => setTimeout(r, waitMs));
        const uniq = [];
        const seenUrl = new Set();
        for (const s of seen) {
            if (seenUrl.has(s.u)) continue;
            seenUrl.add(s.u);
            uniq.push(s);
        }
        console.log('捕获请求数:', uniq.length);
        uniq.forEach(s => console.log(`[${s.t}] ${s.m} ${s.u}${s.post ? '  BODY=' + s.post : ''}`));
        ws.close();
    }
}

main().catch(e => console.error('ERR', e && e.message));
