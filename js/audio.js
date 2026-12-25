// 旁白（Web Speech）與環境音樂（Tone.js，第一次開啟時才載入）
export const voice = { on: true, rate: 1, name: '', cur: 0, list: [] };
const syn = window.speechSynthesis; const load = () => { if (!syn) return; const a = syn.getVoices(); voice.list = a.filter(v => /^zh[-_](TW|Hant)/i.test(v.lang)).concat(a.filter(v => /^zh/i.test(v.lang) && !/^zh[-_](TW|Hant|HK)/i.test(v.lang))); }; load(); syn?.addEventListener?.('voiceschanged', load);
const pick = () => voice.list.find(v => v.name === voice.name) || voice.list.find(v => /Natural|Online|Google/i.test(v.name)) || voice.list[0];
export function stop() { voice.cur++; try { syn?.cancel(); } catch { } }
export const est = t => (900 + t.length * 215) / voice.rate;
// 逐句朗讀；引擎若沒有真正發聲（立即回報結束），仍依字數停留，讓字幕可讀。
export async function say(text, onLine, o = {}) {
  stop(); const id = voice.cur, L = text.match(/[^。！？]+[。！？]?/g) || [text];
  for (let i = 0; i < L.length; i++) { if (id !== voice.cur) return false; onLine?.(L[i], i, L.length); await one(L[i], id, o); while (voice.hold && id === voice.cur) await wait(120); }
  return id === voice.cur;
}
const wait = ms => new Promise(r => setTimeout(r, ms));
async function one(t, id, o) {
  const need = est(t), t0 = performance.now(); const v = pick(); let spoke = false;
  if (voice.on && syn && v) await new Promise(res => { const u = new SpeechSynthesisUtterance(t); u.voice = v; u.lang = v.lang; u.rate = voice.rate * .98; u.pitch = o.pitch || 1.12; let done = false; const f = () => { if (!done) { done = true; clearInterval(k); res(); } }; u.onend = () => { spoke = performance.now() - t0 > need * .3; f(); }; u.onerror = f; const k = setInterval(() => { if (id !== voice.cur || performance.now() - t0 > need * 3.2) f(); }, 200); voice.u = u; syn.speak(u); });
  if (!spoke) while (performance.now() - t0 < need && id === voice.cur) await wait(80); else await wait(140);
}
let Tn, bus, water, wf, rain, pluck, pad, loop, on = false, root = 0; const SC = [0, 2, 4, 7, 9];
const script = s => new Promise((r, j) => { const e = document.createElement('script'); e.src = s; e.onload = r; e.onerror = j; document.head.append(e); });
export async function music(v) {
  if (v && !Tn) { await script('lib/Tone.js'); Tn = window.Tone; await Tn.start(); bus = new Tn.Gain(0).toDestination(); const rv = new Tn.Reverb({ decay: 5, wet: .45 }).connect(bus); wf = new Tn.Filter(620, 'bandpass', -12).connect(bus); water = new Tn.Noise('pink').connect(wf); water.volume.value = -19; new Tn.LFO(.13, 380, 900).connect(wf.frequency).start(); water.start(); const rf = new Tn.Filter(3400, 'highpass').connect(bus); rain = new Tn.Noise('white').connect(rf); rain.volume.value = -60; rain.start();
    pluck = new Tn.PolySynth(Tn.Synth, { oscillator: { type: 'triangle' }, envelope: { attack: .005, decay: .7, sustain: 0, release: 1.2 }, volume: -19 }).connect(rv); pad = new Tn.PolySynth(Tn.Synth, { oscillator: { type: 'sine' }, envelope: { attack: 2.4, decay: 1, sustain: .5, release: 4 }, volume: -28 }).connect(rv); Tn.Transport.bpm.value = 66; let n = 0;
    loop = new Tn.Loop(t => { n++; const f = d => Tn.Frequency(60 + root + d, 'midi').toFrequency(); if (n % 16 === 1) pad.triggerAttackRelease([f(-12), f(-5), f(SC[n / 16 % 3 | 0] )], '1m', t); if (Math.random() < .5) pluck.triggerAttackRelease(f(SC[Math.random() * 5 | 0] + (Math.random() < .4 ? 12 : 0)), '8n', t, .25 + Math.random() * .4); if (Math.random() < .03) for (let i = 0; i < 3; i++) pluck.triggerAttackRelease(2400 + Math.random() * 900, .04, t + i * .09, .12); }, '8n').start(0); }
  on = v; if (!Tn) return; if (v) Tn.Transport.start(); else Tn.Transport.pause(); bus.gain.rampTo(v ? .8 : 0, .6);
}
export const setRoot = r => root = r; export const setRain = f => { if (rain) rain.volume.rampTo(f > .02 ? -44 + f * 18 : -60, .4); };
export const duck = d => { if (on && bus) bus.gain.rampTo(d ? .3 : .8, .4); };
export const blip = (n = 0) => { if (on && pluck) pluck.triggerAttackRelease(523 * Math.pow(2, SC[n % 5] / 12), .1); };
