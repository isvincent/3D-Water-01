// 註冊 service worker；新版就緒時提示重新整理
if ('serviceWorker' in navigator && (location.protocol === 'https:' || new URLSearchParams(location.search).has('sw'))) addEventListener('load', async () => {
  try { const r = await navigator.serviceWorker.register('sw.js'); const ask = w => { if (navigator.serviceWorker.controller) window.__toast?.('網站有新版本', '更新', () => w.postMessage('skip')); }; if (r.waiting) ask(r.waiting); r.addEventListener('updatefound', () => { const w = r.installing; w.addEventListener('statechange', () => w.state === 'installed' && ask(w)); }); let c = navigator.serviceWorker.controller, once; navigator.serviceWorker.addEventListener('controllerchange', () => { if (c && !once) { once = 1; location.reload(); } c = 1; }); } catch (e) { console.warn('離線功能未啟用', e); }
});
