// 開發用自我檢查：逐站走過所有分頁、控制、細節與人物，回報錯誤（只在 localhost 有 window.__drop）
window.selftest = async () => {
  const D = window.__drop, err = [], out = {}, wait = ms => new Promise(r => setTimeout(r, ms)), $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
  const on = e => err.push(String(e.message || e.reason)); addEventListener('error', on); addEventListener('unhandledrejection', on);
  const cw = console.warn; console.warn = (...a) => { if (a[0] === 'physics') err.push('physics ' + a[1]); cw(...a); }; const v = D.snd.voice.on; D.snd.voice.on = false; $('#intro').classList.add('off');
  for (let i = 0; i < 13; i++) {
    const S = D.ST[i]; await D.open(i, { quick: true }); await wait(120); let ctl = 0;
    const need = (c, m) => { if (!c) err.push(S.id + '：' + m); };
    for (const t of ['know', 'belief', 'act', 'ops', 'look']) { D.tab(t); need($('#pbody').textContent.length > 20, t + ' 空白'); need($('#pbody').scrollWidth <= $('#pbody').clientWidth + 1, t + ' 橫向溢出'); if (t === 'know') need($$('.opt').length >= 2, '無測驗'); if (t === 'belief') need($$('#pbody .hl button').length > 0, '無人物'); if (t === 'act') need($$('.chk').length > 0, '無行動'); }
    D.tab('ops'); const read = () => S.reads().map(r => r.v); for (const c of $$('#pbody input[type=range]')) { const o = c.value, seen = []; for (const x of [c.min, c.max]) { c.value = x; c.oninput(); for (let q = 0; q < 40; q++) D.tick(.05); const r = read(); need(r.every(z => typeof z !== 'number' || isFinite(z)), c.id + ' 讀數非數值'); seen.push(JSON.stringify(r)); } need(seen[0] !== seen[1] || c.id === 'c-hour', c.id + ' 無反應'); c.value = o; c.oninput(); ctl++; }
    for (const g of $$('#pbody .seg')) { const b = [...g.children], a = b.find(x => x.getAttribute('aria-pressed') === 'true'); need(a, '開關無預設'); b.forEach(x => { x.click(); for (let q = 0; q < 12; q++) D.tick(.05); }); a?.click(); ctl++; }
    need(ctl > 0, '無控制'); D.tab('look'); const n = $$('#pbody .hl button').length; for (let h = 0; h < n; h++) { $$('#pbody .hl button')[h].click(); await wait(10); need($('#pbody .hl p'), '細節無文字'); }
    let talk = 0; for (const p of S.people) if (S.meta.say[p.name]) { D.say(p); talk++; } await wait(300);
    out[S.id] = `人${S.people.length}/話${talk} 控${ctl} 細${n} 物${D.phy.bodiesInfo().length}`;
  }
  for (let r = 0; r < 26; r++) { D.open(r * 5 % 13, { quick: true }); D.tab('ops'); for (let q = 0; q < 8; q++) D.tick(.05); if (r % 6 === 5) { D.home(); for (let q = 0; q < 8; q++) D.tick(.05); } await wait(r % 3 * 20); } if (!D.phy.phys.tag) err.push('快速換站後物理未就緒');
  D.home(); for (let q = 0; q < 8; q++) D.tick(.05); D.setTime('day'); D.snd.voice.on = v; removeEventListener('error', on); console.warn = cw; return { err, out };
};
