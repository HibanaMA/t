const m = await import('./drpy-core-lite.min.js');
console.log('core 导出 keys:', Object.keys(m).slice(0, 15));
console.log('类型:', Object.keys(m).map(k => k + ':' + typeof m[k]).slice(0, 10).join(', '));
