// 白鸟社专用：读 cookie + 抓接口
const PORT = 9333;

async function targets() {
    const r = await fetch(`http://127.0.0.1:${PORT}/json/list`);
    return (await r.json()).filter(t => t.type === 'page');
}

function connect(url) {
    return new Promise((res, rej) => {
        const ws = new WebSocket(url);
        ws.onopen = () => res(ws);
        ws.onerror = rej;
    });
}

let seq = 0;
const pend = new Map();
function send(ws, method, params) {
    const id = ++seq;
    ws.send(JSON.stringify({ id, method, params: params || {} }));
    return new Promise(r => pend.set(id, r));
}

async function main() {
    const mode = process.argv[2] || 'cookies';
    const pages = await targets();
    const page = pages.find(p => p.url.includes('bainiaoshe')) || pages[pages.length - 1];
    if (!page) { console.log('no page'); return; }

    const ws = await connect(page.webSocketDebuggerUrl);
    const events = [];
    ws.onmessage = (ev) => {
        const m = JSON.parse(ev.data);
        if (m.id && pend.has(m.id)) { pend.get(m.id)(m.result || m.error); pend.delete(m.id); }
        else if (m.method === 'Network.requestWillBeSent') events.push(m.params);
    };

    await send(ws, 'Network.enable');
    await send(ws, 'Runtime.enable');

    if (mode === 'cookies') {
        const r = await send(ws, 'Network.getAllCookies');
        (r.cookies || []).forEach(c => console.log(`${c.name}=${c.value}  domain=${c.domain} httpOnly=${c.httpOnly}`));
        const ls = await send(ws, 'Runtime.evaluate', { expression: 'JSON.stringify(localStorage)', returnByValue: true });
        console.log('\nlocalStorage:', (ls.result && ls.result.value || '').slice(0, 600));
        ws.close();
        return;
    }

    if (mode === 'nav') {
        const url = process.argv[3];
        await send(ws, 'Page.enable');
        await send(ws, 'Page.navigate', { url });
        await new Promise(r => setTimeout(r, Number(process.argv[4] || 12000)));
        const seen = new Set();
        events.forEach(e => {
            const u = e.request.url;
            if (seen.has(u)) return;
            if (u.includes('bainiaoshe') && e.type !== 'Image' && e.type !== 'Stylesheet') {
                seen.add(u);
                console.log(`[${e.type}] ${e.request.method} ${u}${e.request.postData ? '  BODY=' + String(e.request.postData).slice(0, 220) : ''}`);
            }
        });
        ws.close();
    }
}

main().catch(e => console.error('ERR', e && e.message));
