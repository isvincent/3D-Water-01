// 第 1–6 站：高山、溪流、水庫、大壩、大漢溪、石門大圳
import { T, Kit, Screen, textPlane, FONT } from './kit.js';
import * as P from './props.js';
import { GEO, rnd } from './flora.js';
import { waterMat, ribbon, CURVES, LAKE, groundY } from './terrain.js';
const { C } = P, PI = Math.PI;
const tree = (k, type, x, y, z, s = 1, sy) => { const g = GEO[type](); g.scale(s, sy || s, s); g.translate(x, y, z); (k.b.m ||= []).push(g); };
export { tree };
const jar = (k, x, y, z) => { k.cyl(.32, .3, .8, '#d6ecef', x, y, z, { mat: 'g', open: 1 }); const m = new T.Mesh(new T.CylinderGeometry(.28, .27, 1, 16), new T.MeshStandardMaterial({ color: '#8fd0d8', transparent: true, opacity: .85, roughness: .1 })); m.position.set(x, y + .02, z); k.g.add(m); return h => { m.scale.y = Math.max(.02, h); m.position.y = y + .02 + h / 2; return m.material.color; }; };

export const A = {
  rain(S) {
    const k = S.k; S.gyClamp = 0;
    // 自動氣象站
    k.box(4.4, .14, 3.4, C.conc, -3, -.05, -3); k.cyl(.07, .09, 6, C.white, -4.2, 0, -3.8, { mat: 's' }); k.beam([-4.9, 5.4, -3.8], [-3.5, 5.4, -3.8], .06, C.white);
    const an = k.sub(-4.9, 5.75, -3.8); an.cyl(.04, .04, .3, C.dark, 0, -.35, 0); for (let i = 0; i < 3; i++) { const a = i * PI * 2 / 3; an.beam([0, 0, 0], [Math.cos(a) * .4, 0, Math.sin(a) * .4], .03, C.dark).sph(.11, C.dark, Math.cos(a) * .42, 0, Math.sin(a) * .42, { seg: 8 }); }
    const vane = k.sub(-3.5, 5.75, -3.8); vane.cyl(.03, .03, .3, C.dark, 0, -.35, 0).box(.05, .05, .9, C.dark, 0, 0, 0).box(.03, .28, .28, C.red, 0, -.1, -.45).cyl(0, .07, .2, C.red, 0, .02, .5, { rx: 1.57, ctr: 1 });
    for (let i = 0; i < 6; i++) k.cyl(.3, .34, .07, C.white, -4.2, 2 + i * .13, -3.4, { mat: 's' });
    k.box(1.1, .06, .75, '#1f3a5a', -4.2, 3.5, -3.3, { rx: .7, mat: 's' }).box(.6, .8, .35, C.white, -4.2, 1, -3.55, { mat: 's' });
    // 傾斗式雨量計（剖開）
    k.cyl(.35, .35, .5, C.steel, -1.9, .1, -2.6, { mat: 'k' }).cyl(.36, .36, .55, '#dfe9ea', -1.9, .6, -2.6, { mat: 'g', open: 1 }).cyl(.4, .08, .3, C.steel, -1.9, 1.15, -2.6, { mat: 'k', open: 1 }).cyl(.4, .4, .3, C.steel, -1.9, 1.42, -2.6, { mat: 'k', open: 1 });
    const tip = k.sub(-1.9, .82, -2.6); tip.box(.5, .03, .2, C.red, 0, 0, 0).box(.03, .16, .2, C.red, 0, 0, 0).box(.5, .1, .02, C.red, 0, 0, -.1).box(.5, .1, .02, C.red, 0, 0, .1);
    P.board(k, S, 4.2, .1, -5, -.25, 4.2, 2.3);
    // 土箱實驗：左森林、右裸地
    const tray = (x, forest) => { const q = k.sub(x, 0, 2.3); for (const [a, b] of [[-.95, -.8], [.95, -.8]]) q.box(.1, 1.5, .1, C.wood, a, 0, b); for (const a of [-.95, .95]) q.box(.1, .95, .1, C.wood, a, 0, .85); q.box(2.1, .1, 2, C.wood2, 0, 1.12, 0, { rx: .26 }).box(1.9, .3, 1.8, forest ? '#5b4328' : '#b06a42', 0, 1.2, 0, { rx: .26 }); q.box(.08, .45, 2, C.wood, -1, 1.15, 0, { rx: .26 }).box(.08, .45, 2, C.wood, 1, 1.15, 0, { rx: .26 }).box(2.1, .5, .08, C.wood, 0, 1.4, -.96); if (forest) for (let i = 0; i < 22; i++) { const a = rnd(-.85, .85), b = rnd(-.8, .75); tree(q, rnd() < .4 ? 'conifer' : 'bush', a, 1.5 - b * .26, b, rnd(.08, .13) * (1), undefined); } q.box(.5, .06, .5, C.steel, 0, .92, 1.15, { rx: .5, mat: 'k' }); q.sign(forest ? '有森林的土壤' : '裸露的土壤', 1.7, .3, 0, .55, 1.02, { bg: forest ? '#2f6b3f' : '#a0472a' }); return jar(q, 0, 0, 1.45); };
    const j1 = tray(-2.2, true), j2 = tray(1.2, false); let f1 = .1, f2 = .1;
    // 三角點、登山杖、步道
    k.box(.24, .55, .24, '#9d9a90', 6.2, 0, 1).box(.7, .12, .7, '#87847a', 6.2, -.02, 1); k.sign('三等\n三角點', .22, .4, 6.2, .3, 1.13, { bg: '#9d9a90', fg: '#8c2f1d' });
    for (let i = 0; i < 9; i++) k.box(1.5, .14, .26, C.wood2, -7.5 + i * .4, -.02 - i * .02, 5 + i * .75);
    k.sign('大漢溪源頭集水區', 2.8, .6, -6.4, 1.7, 3.6, { bg: '#5e3f25', ry: .4 }); k.box(.12, 1.9, .12, C.wood, -7.5, 0, 4).box(.12, 1.9, .12, C.wood, -5.2, 0, 3.05);
    [[-7, -6, 1.5], [-9, -1, 1.3], [8.5, -4, 1.4], [9.5, 3, 1.2], [1, -8.5, 1.5], [-10, 4, 1.1]].forEach(a => tree(k, 'conifer', a[0], S.gy(a[0], a[1]), a[1], a[2]));
    const cl = [P.cloud(k, -4, 25, -3, 1.7), P.cloud(k, 13, 28, -9, 1.4), P.cloud(k, -20, 23, 5, 1.2)], rain = new P.Rain(k, 2600, 24, 24); rain.m.position.y = 0;
    S.person(-1, -.3, { name: '林務員 阿山', shirt: '#4f7a52', pants: '#4b4a3c', hat: 'cap', hatC: '#3d6442', tool: 'clip', seed: 1, ry: .3 });
    S.person(3.4, .6, { name: '登山客 小琪', shirt: '#d98a3a', pants: '#40506a', hat: 'hood', hatC: '#e6b33a', pack: '#a33e2a', seed: 2, long: 1, pose: 'point', ry: -.6 });
    S.person(-3.2, -1.2, { name: '氣象員 文彬', shirt: '#3d7ba0', tool: 'tablet', seed: 3, pose: 'hold', ry: .6 });
    S.prop({ kind: 'rock', n: 5, size: .35, c: '#8f8b80', at: [4.5, 3.5], label: '山上的石頭' }); S.prop({ kind: 'box', n: 2, size: .45, c: '#a33e2a', at: [5.4, 2.6], label: '登山補給箱' });
    S.ticks.push((dt, t) => { const mm = S.s('mm', dt), f = Math.min(1, mm / 90); rain.tick(dt, f); const dk = 1 - .5 * f; cl.forEach((c, i) => { c.userData.m.color.setRGB(dk, dk, dk * 1.03); c.userData.m.emissive.setRGB(dk, dk, dk); c.position.x += Math.sin(t * .1 + i) * dt * .3; }); an.g.rotation.y = t * (3 + f * 5); vane.g.rotation.y = Math.sin(t * .4) * .5; const per = 60 / (6 + mm); tip.g.rotation.z = (Math.floor(t / Math.max(.4, per * .3)) % 2 ? 1 : -1) * .3;
      const R = S.reads(); f1 += ((S.v.forest ? .12 : .3) + f * .22 - f1) * dt; f2 += (.2 + f * .52 - f2) * dt; j1(f1).set('#a9dbe0'); j2(f2).set('#a86b3d'); });
  },

  stream(S) {
    const k = S.k, wy = (x, z) => S.wl(x, z);
    // 吊橋
    const a = [-3, 1.4, 13], b = [33, 1.4, 13], N = 30; const sag = t => 1.4 - Math.sin(t * PI) * 1.6; const pt = (t, dy = 0, dz = 0) => [a[0] + (b[0] - a[0]) * t, sag(t) + dy, a[2] + dz];
    for (const e of [a, b]) { const gy = Math.min(S.gy(e[0], e[2]), 1.4); for (const s of [-1.05, 1.05]) k.box(.4, 6.8 - gy, .4, '#b7533a', e[0], gy - .5, e[2] + s); k.box(.4, .4, 2.6, '#b7533a', e[0], 5.9, e[2]).box(3.4, 1.9 - gy, 3, C.conc2, e[0] + (e === a ? -1.6 : 1.6), gy - .5, e[2]); }
    for (let i = 0; i < N; i++) { const p = pt((i + .5) / N); k.box(1.24, .09, 1.6, i % 2 ? C.wood : '#8c603a', p[0], p[1], p[2]); }
    for (const s of [-.85, .85]) { const main = [], hand = []; for (let i = 0; i <= 12; i++) { const t = i / 12; main.push([a[0] + (b[0] - a[0]) * t, 6.2 - Math.sin(t * PI) * 4.6, a[2] + s]); hand.push(pt(t, 1.1, s)); } k.pipe(main, .07, C.steel, { n: 40, seg: 5 }).pipe(hand, .04, C.steel, { n: 40, seg: 5 }); for (let i = 1; i < 24; i++) { const t = i / 24; k.beam(pt(t, 0, s), [a[0] + (b[0] - a[0]) * t, 6.2 - Math.sin(t * PI) * 4.6, a[2] + s], .025, C.steel); } }
    // 階梯式低矮固床工與魚道（溪流中央）
    const up = CURVES.up; for (const u of [.57, .63, .69]) { const p = up.getPointAt(u), d = up.getTangentAt(u), ry = Math.atan2(d.x, d.z), q = k.sub(p.x - S.cx, p.y - S.by, p.z - S.cz, ry); for (let i = -5; i <= 5; i++) if (Math.abs(i - 2) > .1) q.geo(new T.DodecahedronGeometry(.75 + rnd(.35)), rnd() < .5 ? '#8a877c' : '#75736a', i * .95, -.05, rnd(-.3, .3), { ry: rnd(6), rx: rnd(3) }); }
    for (let i = 0; i < 46; i++) { const u = rnd(.12, .93), p = up.getPointAt(u), s = rnd(.4, 1.5), off = (rnd() < .5 ? -1 : 1) * rnd(1.5, 7); const d = up.getTangentAt(u), l = Math.hypot(d.x, d.z), x = p.x - d.z / l * off, z = p.z + d.x / l * off; k.geo(new T.DodecahedronGeometry(s, 0), ['#8f8c82', '#7c7a70', '#a09a8b'][i % 3], x - S.cx, Math.max(groundY(x, z), p.y - .4) - S.by, z - S.cz, { rx: rnd(3), ry: rnd(6), sy: .72 }); }
    // 水文觀測站
    const h = k.sub(1.5, 0, 2.5, .2); h.box(3, 2.4, 2.4, '#e3e0d2').box(3.5, .2, 3, C.deep, 0, 2.4, 0).box(.9, 1.8, .08, C.wood2, -.7, 0, 1.22).window(1, .8, .75, 1.1, 1.22); h.sign('秀巒—巴陵 水文觀測示意站', 2.7, .36, 0, 2.02, 1.25); h.cyl(.05, .05, 3.2, C.steel, 1.2, 2.5, -.6).box(1.1, .05, .8, '#1f3a5a', 1.2, 4.8, -.6, { rx: .7, mat: 's' });
    P.board(k, S, -5, .55, 1.5, .5, 4, 2.2);
    // 水尺
    { const p = up.getPointAt(.66), x = p.x - S.cx - 5.2, z = p.z - S.cz; const y0 = wy(p.x, p.z) - S.by; for (let i = 0; i < 10; i++) k.box(.32, .3, .06, i % 2 ? '#c23a28' : '#f5f5f0', x, y0 - .8 + i * .3, z + 1, { ry: .6 }); }
    // 植樹區
    for (let i = 0; i < 9; i++) { const x = -5.5 + (i % 3) * 1.4, z = 5 + Math.floor(i / 3) * 1.3, y = S.gy(x, z); k.cyl(.3, .34, .12, '#6a4a2f', x, y, z); tree(k, 'round', x, y, z, .32); k.beam([x + .25, y, z], [x + .25, y + 1, z], .04, C.wood); }
    [[-9, -4, 1.4], [-10, 3, 1.2], [-3, -7.5, .9]].forEach(p => tree(k, 'broad', p[0], S.gy(p[0], p[1]), p[1], p[2]));
    // 苦花魚群
    const fish = []; for (let i = 0; i < 7; i++) { const f = new Kit(k); f.sph(.13, '#7f8f86', 0, 0, 0, { sz: 2.7, sy: 1.25, mat: 's' }).box(.03, .24, .2, '#c9a24a', 0, -.12, -.42).sph(.1, '#e8ece2', 0, -.06, .05, { sz: 2.6 }); fish.push(f); }
    S.person(4.6, 1.2, { name: '水文員 雅婷', shirt: '#2d7fa3', pants: '#35505e', hat: 'cap', hatC: '#e2a92e', tool: 'tablet', pose: 'hold', long: 1, seed: 1, ry: 1.2 });
    S.person(-2.6, 5.2, { name: '泰雅族嚮導 尤命', shirt: '#a3352c', pants: '#3a3a40', vest: '#e9e4d6', seed: 2, ry: .4, pose: 'point' });
    S.person(-4.6, 7.6, { name: '植樹志工 阿芳', shirt: '#7aa04c', hat: 'cone', tool: 'hoe', pose: 'work', seed: 0, long: 1, ry: .9 });
    S.person(14, 13, { name: '過橋的旅人', shirt: '#d9a03e', pack: '#33566e', path: [[2, 1.05, 13], [14, -.1, 13]], seed: 3, speed: .7, abs: 1 });
    S.prop({ kind: 'rock', n: 7, size: .38, c: '#85827a', at: [5.5, -3], label: '溪床卵石' }); S.prop({ kind: 'log', n: 3, size: .2, c: '#7d5b3b', at: [3, 6], label: '漂流木' });
    S.ticks.push((dt, t) => { const st = S.s('storm', dt) / 100, g = S.v.guard ? .35 : 1; S.mud = Math.min(1, st * 1.25 * g); S.W.up.material.uniforms.mud.value += (S.mud - S.W.up.material.uniforms.mud.value) * dt * 1.5; S.W.up.material.uniforms.foam.value = .55 + st * .5; S.W.up.position.y = st * .5;
      fish.forEach((f, i) => { const u = .6 + ((t * .006 + i * .017) % .12), p = up.getPointAt(u), d = up.getTangentAt(u), q = (t * .5 + i * .41) % 2.2, j = q < .7 ? Math.sin(q / .7 * PI) * 1.2 : -.25; f.g.position.set(p.x - S.cx + Math.sin(i * 2.1) * 1.8, p.y - S.by + j, p.z - S.cz); f.g.rotation.set(q < .7 ? (q / .7 - .5) * 1.6 : 0, Math.atan2(-d.x, -d.z), 0, 'YXZ'); f.g.visible = S.mud < .75; }); });
  },

  lake(S) {
    const k = S.k, L = () => S.W.lake.position.y - S.by; const dockX = -24;
    // 環湖觀景台與遊客中心
    k.box(13, .25, 9, C.conc, 1, -.18, 0); for (let i = 0; i < 12; i++) k.box(1, .02, 8.9, i % 2 ? '#c5c1b3' : '#aeada3', -4.8 + i * 1.06, .07, 0);
    k.rail([[-5.5, .07, 1.8], [-5.5, .07, -4.4], [3, .07, -4.4]]);
    const v = k.sub(3.8, .07, -1.2, -.35); v.box(5.6, 2.9, 3.6, '#e9e4d6').box(6.6, .22, 4.8, C.deep, 0, 2.9, .3).gable(4.8, 1.2, 6.6, '#2b6d74', 0, 3.1, .3, { ry: PI / 2 }).box(3.6, 1.9, .08, '#8bb6bd', -.4, .5, 1.83, { mat: 'e' }).box(.9, 2, .08, C.wood2, 2, 0, 1.83); for (const x of [-2.9, 2.9]) v.cyl(.09, .09, 2.9, C.white, x, 0, 2.4); v.sign('石門水庫 水情教室', 4.2, .55, 0, 2.62, 2.72);
    // 即時水情顯示器
    { const s = new Screen(4.2, 2.5, (c, W, H, t) => S.live.draw(c, W, H, t)); const q = k.sub(-2.6, .07, -3.4, .1); q.box(4.6, 2.9, .2, C.dark, 0, 1, -.1).box(.2, 1.1, .2, C.steel, -1.8, 0, -.1).box(.2, 1.1, .2, C.steel, 1.8, 0, -.1); s.mesh.position.set(0, 2.45, .02); q.g.add(s.mesh); }
    P.bench(k, -3, .07, 2.6, 1.3); P.bench(k, .5, .07, 3.4, 2.7); P.lamp(k, -5.2, .07, 0, 4.5, 0); P.lamp(k, 7, .07, 4, 4.5, 2);
    // 水位尺塔（岸邊）
    k.cyl(.7, .9, 27, C.conc, -30, -24, 3, { seg: 18 }).cyl(1.6, 1.6, .25, C.conc2, -30, 3, 3); for (let i = 0; i < 38; i++) k.box(.5, .5, .06, i % 2 ? '#c23a28' : '#f7f7f2', -29.05, -17 + i * .5, 3, { ry: 1.57 }); k.box(24, .22, 1.7, C.wood, -17.6, .06, 3); for (let i = 0; i < 24; i++) k.box(.94, .04, 1.7, i % 2 ? '#a77a4e' : '#8f6540', -29.1 + i, .28, 3); for (const x of [-28, -22, -16]) for (const z of [2.3, 3.7]) k.cyl(.16, .16, 20, C.conc2, x, -19.9, z); k.rail([[-29, .3, 3.8], [-6, .3, 3.8]], 1).rail([[-21, .3, 2.2], [-6, .3, 2.2]], 1).ladder(-28.9, .3, 2.6, 2.8, 1.57); k.tor(1.5, .03, C.white, -30, 4.1, 3, { rx: 1.57 });
    // 浮動碼頭
    const dock = k.sub(dockX, 0, 0); dock.box(5, .28, 2.4, C.wood, 0, .1, 0); for (let i = 0; i < 10; i++) dock.box(.44, .05, 2.4, i % 2 ? '#a77a4e' : '#8f6540', -2.25 + i * .5, .37, 0); for (const x of [-2, 2]) for (const z of [-1, 1]) dock.cyl(.3, .3, .5, C.blue, x, -.25, z, { mat: 's' }); dock.rail([[-2.4, .4, -1.15], [2.4, .4, -1.15]], .9); dock.tor(.35, .09, '#e87a3b', -2.2, 1.1, -1.05);
    // 船
    const b1 = P.boat(k, '#eef2ef', C.blue, 8), b2 = P.boat(k, '#f3ead6', C.red, 6); const path = new T.CatmullRomCurve3([[-46, 14], [-34, 4], [-46, -10], [-60, -26], [-70, -30], [-56, -14], [-62, 0], [-66, 16], [-60, 24], [-50, 20]].map(p => new T.Vector3(p[0], 0, p[1])), true);
    // 抽泥船
    const dr = k.sub(-46, 0, 22, .5); dr.box(9, .8, 4.4, C.yel, 0, -.3, 0).box(2.6, 2, 2.4, C.white, -2.4, .5, 0).box(2.8, .15, 2.6, C.red, -2.4, 2.5, 0).window(.08, 1, -1.06, 1.2, 0).box(1.4, 1.1, 1.4, '#6b7376', 1, .5, 0); dr.beam([2, .5, -.6], [6.4, 3.6, -.6], .2, C.steel).beam([2, .5, .6], [6.4, 3.6, .6], .2, C.steel); dr.sign('水力抽泥', 1.9, .45, -2.4, 1.9, 1.24, { bg: C.yel, fg: '#222' }); const cut = dr.sub(6.4, 3.4, 0); cut.beam([0, 0, 0], [1.6, -6, 0], .3, '#6b5a44', { round: 1 }).sph(.65, '#565c5e', 1.7, -6.3, 0); const ppe = []; for (let i = 0; i < 12; i++) { const f = k.sub(0, 0, 0); f.cyl(.28, .28, 1.9, i % 3 ? '#c7cfce' : C.yel, 0, 0, 0, { rz: 1.57, ctr: 1, mat: 's' }); ppe.push(f); }
    // 攔污索與漂流木
    const boom = []; for (let i = 0; i < 18; i++) { const f = k.sub(0, 0, 0); f.sph(.42, '#e77a35', 0, .12, 0, { sx: 1.8 }); boom.push(f); } const wood = []; for (let i = 0; i < 16; i++) { const f = k.sub(0, 0, 0, rnd(3)); f.cyl(.13, .18, rnd(1.2, 2.6), i % 2 ? '#8a6a48' : '#6f5338', 0, 0, 0, { rz: 1.57, ctr: 1, seg: 6 }); wood.push([f, rnd(-58, -44), rnd(-42, -34)]); }
    [[8, 5.5, 1.1], [-4, 6.8, .9], [9.5, -4, 1.2]].forEach(p => tree(k, 'broad', p[0], S.gy(p[0], p[1]), p[1], p[2]));
    S.person(-.4, 1.2, { name: '解說員 佩珊', shirt: '#2d7fa3', skirt: '#24465a', long: 1, pose: 'point', seed: 1, ry: -1.2 });
    S.person(-3.6, .6, { name: '國小生 小宇', shirt: '#e2a92e', pants: '#3a5a78', scale: .74, hat: 'cap', hatC: '#2d7fa3', seed: 0, ry: -1.4 });
    S.person(2, 2.4, { name: '遊客 陳伯伯', shirt: '#8a5c42', hair: '#c9c6c0', seed: 2, ry: -.6 });
    const cap = S.person(0, 0, { name: '船長 阿水', shirt: '#f0f2ee', hat: 'cap', hatC: '#24465a', pose: 'hold', seed: 3, free: 1 }); b1.g.add(cap.r); cap.r.position.set(0, .55, 1.6);
    S.prop({ kind: 'ball', n: 3, size: .28, c: '#e87a3b', at: [-1, 3.4], label: '救生浮球' }); S.prop({ kind: 'box', n: 3, size: .5, c: '#9a6d43', at: [6.4, 2.6], label: '補給木箱' });
    let lv = LAKE; S.ticks.push((dt, t) => { const v = S.s('level', dt, 1.4); lv = 26 + v / 100 * 16; S.W.lake.position.y = lv; const y = L(); dock.g.position.y = y + .02 + Math.sin(t * 1.2) * .04; [[b1, 0, .009], [b2, .5, .007]].forEach(([b, o, s]) => { const u = (t * s + o) % 1, p = path.getPointAt(u), d = path.getTangentAt(u); b.g.position.set(p.x, y + .05 + Math.sin(t * 1.6 + o * 9) * .05, p.z); b.g.rotation.set(Math.sin(t * 1.3) * .02, Math.atan2(d.x, d.z), Math.sin(t * 1.1 + o) * .03); }); dr.g.position.y = y + .1; cut.g.rotation.z = Math.sin(t * .5) * .1; ppe.forEach((f, i) => { f.g.position.set(-51 - i * 1.75, y + .05 + Math.sin(t + i) * .05, 24 + Math.sin(i * .5) * 1.4); }); boom.forEach((f, i) => f.g.position.set(-66 + i * 1.7, y + Math.sin(t * 1.4 + i * .6) * .07, -32 + Math.sin(i / 17 * PI) * 3)); wood.forEach(([f, x, z], i) => f.g.position.set(x, y + .02 + Math.sin(t + i) * .04, z)); });
  },

  dam(S) {
    const k = S.k; // 原點 (0,20,-45)
    // 土石壩體：下游坡塊石
    const N = 46, M = 26, pos = [], col = [], idx = [], c = new T.Color(); for (let j = 0; j <= M; j++) for (let i = 0; i <= N; i++) { const v = j / M, x = -48 + i / N * 82.5, bench = v * 25, z = 4.2 + (1 - v) * 26 - (v > .5 ? .0 : -1.4), r = rnd(); pos.push(x + rnd(-.4, .4), bench - .4 + (j && j < M ? rnd(-.35, .35) : 0), z + (j && j < M ? rnd(-.35, .4) : 0)); c.set(['#a49f90', '#8f8b7f', '#b3ac9a', '#7f7d73'][Math.floor(r * 4)]); const g = Math.sin(x * .3 + j) > .6 ? .85 : 1; col.push(c.r * g, c.g * g, c.b * g); if (i < N && j < M) { const a = j * (N + 1) + i; idx.push(a, a + 1, a + N + 1, a + 1, a + N + 2, a + N + 1); } }
    const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.setAttribute('color', new T.Float32BufferAttribute(col, 3)); g.setIndex(idx); const ng = g.toNonIndexed(); ng.computeVertexNormals(); const dm = new T.Mesh(ng, new T.MeshStandardMaterial({ vertexColors: true, roughness: .97 })); dm.castShadow = dm.receiveShadow = true; k.g.add(dm);
    k.shape([[-14, 0], [-2.2, 24.6], [4.4, 24.6], [4.4, 0]], 82.5, '#8f8b7f', -48, 0, 0, { ry: PI / 2, sx: -1 }); k.shape([[2.2, 24.6], [14, 0], [-4, 0], [-4, 24.6]], 82.5, '#8f8b7f', -48, 0, 0, { ry: PI / 2 });
    for (const [y, z] of [[8.5, 22.6], [16.8, 13.4]]) { k.box(78, .35, 1.7, '#c2bba6', -7, y - .1, z); k.box(78, .5, .14, C.conc, -7, y + .2, z + .8); }
    // 壩頂道路
    k.box(100, .5, 7, C.conc, 0, 24.5, 1).box(100, .06, 5, C.asph, 0, 25, 1); for (let i = 0; i < 24; i++) k.box(1.8, .02, .12, '#eee9d0', -46 + i * 4, 25.06, 1); k.rail([[-46, 25, 4.3], [34, 25, 4.3]], 1, C.white, 2.4); k.box(80, .9, .3, C.conc, -6, 25, -2.3); for (let i = 0; i < 9; i++) P.lamp(k, -42 + i * 9.4, 25, 4, 4.2, PI / 2);
    k.sign('石  門  水  庫', 34, 5, -8, 13, 19.6, { rx: -.82, bg: null, fg: '#fffdf4', px: 30, lit: 1 });
    // 溢洪道：六座弧形閘門
    const gates = [], sheets = []; k.box(24, .8, 7, C.conc, 47, 14.4, 1); for (let i = 0; i <= 6; i++) { const x = 36 + i * 3.66; k.box(.6, 11.4, 6, C.conc, x, 14.6, .6).cyl(.3, .3, 11.4, C.conc, x, 14.6, -2.4); if (i < 6) { const G0 = k.sub(x + 1.83, 21, 3.4); G0.geo(new T.CylinderGeometry(4.6, 4.6, 3, 14, 1, true, PI * .74, PI * .47).rotateZ(PI / 2).rotateX(0), C.blue, 0, 0, 0, { mat: 's' }); for (const s of [-1.1, 1.1]) for (const a of [-.45, .3]) G0.beam([s, 0, 0], [s, Math.sin(a) * 4.5, -Math.cos(a) * 4.5], .18, '#23688a'); G0.box(2.9, .16, .3, '#e5ecec', 0, -.4, -4.62); gates.push(G0.g); k.box(1.3, 1, 1.2, '#dfe3dc', x + 1.83, 25.2, .2).cyl(.25, .25, 1.6, C.yel, x + 1.83, 26.1, .2, { rz: 1.57, ctr: 1, mat: 's' }); k.sign(String(i + 1), .8, .8, x + 1.83, 24.2, 4.06, { bg: '#f1f3ee', fg: C.deep }); } } k.box(26, .5, 6.4, C.conc2, 47, 24.7, 1).rail([[34.5, 25.2, 4], [59.5, 25.2, 4]], 1, C.white, 2);
    // 陡槽
    { const a = [4, 15], b = [41, -1.8], len = Math.hypot(b[0] - a[0], a[1] - b[1]), an = Math.atan2(a[1] - b[1], b[0] - a[0]), mz = (a[0] + b[0]) / 2, my = (a[1] + b[1]) / 2; k.box(23, .6, len, C.conc, 47, my - .5, mz, { rx: an, ctr: 1 }); for (const s of [-1, 1]) k.box(.7, 3.4, len, C.conc2, 47 + s * 11.6, my + .9, mz, { rx: an, ctr: 1 }); k.box(23, .9, 3.2, C.conc, 47, -1.9, 41.8, { rx: -.35, ctr: 1 });
      const cv = new T.CatmullRomCurve3([new T.Vector3(47, 15.75, 2.4), new T.Vector3(47, 15.35, 4.4), new T.Vector3(47, 9.55, 17), new T.Vector3(47, 3.65, 30), new T.Vector3(47, -1, 40.4), new T.Vector3(47, -.75, 43.4)]); const m = waterMat({ flow: 5, foam: 1, shallow: '#bfe6e3', deep: '#5fb0ae', alpha: .9 }); const sh = ribbon(cv, 10.9, m); k.g.add(sh); sheets.push(sh); }
    const spray = new P.Spray(k, 700, '#f2fbfb', 1.5, () => [47 + (Math.random() - .5) * 20, -.4, 43.4, (Math.random() - .5) * 2, 4 + Math.random() * 4.4, 4 + Math.random() * 3], { life: 1.3, op: .5, floor: -1.5 });
    // 發電廠（剖開立面）
    const h = k.sub(-26, 1.6, 31); h.box(16, .4, 9, C.conc2, 0, -.3, 0).box(16, 6, .4, '#ddd8c8', 0, 0, -4.2).box(.4, 6, 8.6, '#ddd8c8', -7.9, 0, 0).box(.4, 6, 8.6, '#ddd8c8', 7.9, 0, 0).box(16.6, .5, 9.4, '#6d8b8e', 0, 6, 0).box(15.6, 1, .3, '#ddd8c8', 0, 5, 4.2).box(15.4, 4.9, .06, '#cfe4e6', 0, .1, 4.2, { mat: 'g' }); h.sign('石門發電廠', 6, .8, 0, 5.5, 4.38); for (let i = 0; i < 5; i++) h.window(1.8, 1.2, -6 + i * 3, 3.6, -3.96);
    const rot = []; for (const x of [-4.6, 0]) { h.cyl(1.55, 1.75, 1.2, C.blue, x, .1, 0, { mat: 's', seg: 24 }).cyl(1.3, 1.3, .9, '#e8ecea', x, 1.3, 0, { mat: 's', seg: 24 }); const r = h.sub(x, 2.2, 0); r.cyl(.18, .18, 1, C.steel, 0, 0, 0, { mat: 'k' }).cyl(.75, .75, .16, C.yel, 0, .12, 0, { seg: 24, mat: 's' }); for (let i = 0; i < 6; i++) r.box(.12, .18, .7, C.red, Math.cos(i * 1.047) * .5, .14, Math.sin(i * 1.047) * .5, { ry: -i * 1.047 + 1.57 }); rot.push(r.g); h.tor(1.9, .05, C.yel, x, 1, 0, { rx: 1.57 }); h.pipe([[x, .5, -9], [x, .6, -5], [x, .5, -1.6]], .6, '#3f8fae', { seg: 14 }); h.sign(x ? '一號機' : '二號機', 1.3, .4, x, 1.75, 1.36, { bg: C.deep }); }
    { const s = new Screen(4, 2, (c, W, H, t) => P.drawDash(c, W, H, t, '發電與放流控制台', S.reads())); s.mesh.position.set(4.8, 3.2, -3.9); h.g.add(s.mesh); h.box(4.2, 2.2, .1, C.dark, 4.8, 2.1, -4); h.box(4, .9, .9, '#3d5a62', 4.8, 0, -2.2, { mat: 's' }).box(4, .08, 1, '#577b84', 4.8, .9, -2.1, { rx: .25, mat: 's' }); for (let i = 0; i < 12; i++) h.box(.14, .06, .14, [C.red, '#56c37a', C.yel][i % 3], 3.1 + (i % 6) * .62, 1.02 - (i > 5 ? .08 : 0), -2.3 + (i > 5 ? .35 : 0), { mat: 'l' }); }
    // 尾水與開關場
    const tail = new P.Spray(k, 160, '#e9f8f7', .9, () => [-32 + Math.random() * 7, .6, 36.6, 0, 1.2, 3 + Math.random() * 2], { life: .9, op: .5, floor: 0 }); for (let i = 0; i < 3; i++) { const x = -42 + i * 2.6; k.box(1.7, 1.9, 1.4, '#7d8f8c', x, 1.6, 25, { mat: 's' }); for (let j = 0; j < 3; j++) k.cyl(.07, .12, .8, '#a7552f', x - .5 + j * .5, 3.5, 25); k.beam([x - .5, 4.3, 25], [x - .5, 8, 22], .03, C.dark); } for (const x of [-44, -34]) { k.beam([x, 1.5, 22], [x, 9.5, 22], .25, C.steel); } k.beam([-44, 9, 22], [-34, 9, 22], .25, C.steel);
    // 後池堰
    k.box(1.4, 3.2, 17, C.conc, -45.5, -1.8, 33.5); for (let i = 0; i < 4; i++) k.box(1.8, 2.6, .5, C.conc2, -45.5, .4, 28 + i * 3.7); k.box(1.6, .25, 17, C.conc2, -45.5, 2.9, 33.5).rail([[-46.2, 3.1, 25.5], [-46.2, 3.1, 41.5]], .9);
    const cars = [P.car(k, '#c8463a'), P.car(k, '#eceeea'), P.truck(k, C.green, 'dump')];
    S.person(-21, 32.6, { name: '發電工程師 志明', shirt: '#4a6f8a', hat: 'helmet', vest: '#e2872e', tool: 'tablet', pose: 'hold', seed: 1, dy: 1.7, ry: .2, abs: 1 }); S.person(-27.5, 33.6, { name: '維護員 阿國', shirt: '#5d6f79', hat: 'helmet', hatC: C.yel, tool: 'wrench', pose: 'work', seed: 2, dy: 1.7, ry: 2.6, abs: 1 });
    S.person(30, 3.2, { name: '閘門操作員 淑惠', shirt: '#4a6f8a', hat: 'helmet', vest: '#e2872e', long: 1, pose: 'point', seed: 3, dy: 25, ry: .8, abs: 1 }); S.person(4, 3.3, { name: '散步的阿嬤', shirt: '#9b5a7c', hair: '#c9c6c0', path: [[-14, 25, 3.3], [12, 25, 3.3]], seed: 0, speed: .5, dy: 25, abs: 1 });
    S.prop({ kind: 'box', n: 4, size: .7, c: C.yel, at: [-12.5, 34], label: '工具箱', y: 2 });
    S.solids.push([-26, 1.4, 31, 16, .4, 9]);
    let w = 0; S.ticks.push((dt, t) => { const o = S.s('gate', dt, 1) / 100, tb = S.s('turb', dt, 1) / 100; gates.forEach(q => { q.rotation.x = -o * .62; }); sheets[0].visible = o > .015; sheets[0].material.uniforms.alpha.value = Math.min(.95, .35 + o); sheets[0].position.y = -.15 + o * .6; spray.rate = o; spray.tick(dt); w += dt * tb * 9; rot.forEach(r => r.rotation.y = w); tail.rate = tb; tail.tick(dt); S.W.pool.position.y = 20.02 + o * .4; S.W.down.material.uniforms.foam.value = .08 + o * .45;
      cars.forEach((c, i) => { const s = i % 2 ? -1 : 1, x = ((t * (3 + i * .6) * s + i * 31) % 92 + 92) % 92 - 46; c.g.position.set(x, 25.06, 1 + s * 1.25); c.g.rotation.y = s * PI / 2; c.wheels.forEach(q => q.rotation.x = t * 9); }); });
  },

  river(S) {
    const k = S.k; // (-150, 24, -16)；河面 17.6
    // 大溪橋：拱與巴洛克式橋塔
    const z0 = -20, z1 = 23, L = z1 - z0; k.box(5.4, .6, L + 6, C.conc, 0, -.1, (z0 + z1) / 2).box(4.6, .08, L + 6, '#b98d63', 0, .5, (z0 + z1) / 2); for (let i = 0; i < 24; i++) k.box(4.6, .02, .1, '#9a7350', 0, .58, z0 + i * L / 23);
    for (const s of [-2.5, 2.5]) { for (let a = 0; a < 3; a++) { const c0 = z0 + (a + .5) * L / 3, pts = []; for (let i = 0; i <= 10; i++) { const u = i / 10; pts.push([s, .3 + Math.sin(u * PI) * 3.2, c0 + (u - .5) * L / 3]); } k.pipe(pts, .2, '#cfd4cf', { n: 24, ten: .5 }); for (let i = 1; i < 10; i++) k.beam([s, .3, pts[i][2]], pts[i], .08, '#cfd4cf'); } k.rail([[s * .92, .55, z0], [s * .92, .55, z1]], 1, '#e4e6df', 2); }
    for (let a = 0; a < 4; a++) { const z = z0 + a * L / 3; const gy = Math.min(-.1, S.gy(0, z)); k.box(4.6, -gy + 1.5, 1.5, C.conc2, 0, gy - 1.6, z); }
    for (const z of [z0 - 1.6, z1 + 1.6]) for (const s of [-2.9, 2.9]) { k.box(1.3, 4.6, 1.3, '#d9c7a8', s, 0, z).box(1.6, .3, 1.6, '#b9a27e', s, 4.6, z).box(1.6, .3, 1.6, '#b9a27e', s, 3.1, z).box(1, 1, 1, '#d9c7a8', s, 4.9, z).sph(.5, '#a9533a', s, 6.2, z).box(.5, 1.6, 1.36, '#b9a27e', s, 1, z); } k.sign('大 溪 橋', 3, .7, 0, 5, z1 + 1.7, { bg: '#6e3b27', double: 1 }); k.beam([-2.9, 5.1, z1 + 1.6], [2.9, 5.1, z1 + 1.6], .2, '#b9a27e');
    // 大嵙崁時代的河運船
    const bt = k.sub(9, -6.4, 0, 1.4); bt.shape([[-.9, 0], [.9, 0], [1.25, .8], [-1.25, .8]], 6, '#8a4a2c', 0, -.2, -3).box(.12, 5, .12, C.wood, 0, .4, .4).box(3.1, 2.8, .06, '#d8c49a', 0, 2.2, .5).box(1.6, .9, 1.8, '#c7a263', 0, .5, -1.8); for (let i = 0; i < 4; i++) bt.box(3.2, .06, .1, C.wood2, 0, 2.3 + i * .85, .54);
    // 鳶山堰（下游 -78）
    const wx = -78, wq = k.sub(wx, -7.6, 9.5); wq.box(2, 2.8, 24, C.conc, 0, -1.6, 0); const wg = []; for (let i = 0; i <= 5; i++) { wq.box(3, 6, .8, C.conc2, 0, -1.5, -11 + i * 4.4); if (i < 5) { const q = wq.sub(.2, .9, -8.8 + i * 4.4); q.box(.3, 2, 3.5, C.blue, 0, 0, 0, { mat: 's' }).box(.4, .15, 3.5, '#dfe8e8', 0, 1, 0); wg.push(q.g); } } wq.box(3.2, .5, 24, C.conc, 0, 4.5, 0).rail([[1.4, 5, -11.6], [1.4, 5, 11.6]], 1); wq.box(3, 2.4, 3.4, '#e8e3d4', 0, 5, -8).gable(4, 1, 4, C.deep, 0, 7.4, -8); wq.sign('鳶山堰', 3, .8, 1.62, 3.7, 0, { ry: PI / 2 });
    // 中庄調整池：抽水站、聯通管、看板
    const p = k.sub(-46, -4.3 + .75, 27); p.box(6, 2.6, 4, '#e6e1d1', 0, 0, 0).box(6.8, .25, 4.8, C.deep, 0, 2.6, 0).box(2, 2, .1, '#4d6b73', -1.3, 0, 2.03).window(1.4, .9, 1.5, 1.1, 2.03); p.sign('中庄調整池 取水站', 4.4, .5, 0, 2.3, 2.08); const im = []; for (let i = 0; i < 3; i++) im.push(P.pump(p, -7 - i * 2.6, 0, 0, 1.57)); const gyp = z => S.gy(-52, z); p.pipe([[-7, .8, -1], [-7, .6, -6], [-5, .4, -14], [-4, -1.6, -24]], .38, C.blue, { n: 40 }).pipe([[-9.6, .8, 1], [-9.6, .7, 5], [-9.6, .1, 8.6]], .38, C.blue);
    P.board(k, S, 6.5, S.gy(6.5, 27), 27, -.5); P.bench(k, -6, S.gy(-6, 27), 27, .2); P.lamp(k, -4.6, 0, 25.5, 4.5, 0);
    [[8, 31, 1.1], [-9, 30, 1.2], [7, -25, 1.2], [-8, -24, 1]].forEach(q => tree(k, 'broad', q[0], S.gy(q[0], q[1]), q[1], q[2]));
    // 大溪老街意象
    [[14, 29, .1, '#b5674a'], [18.5, 29.4, .1, '#c78d63'], [23, 29.8, .1, '#a9533a']].forEach(([x, z, ry, c], i) => { const q = k.sub(x, S.gy(x, z) - .1, z, ry); q.box(4.3, 5.4, 5, c).box(4.5, .3, 5.2, '#d9c7a8', 0, 2.6, 0).box(4.5, .3, 5.2, '#d9c7a8', 0, 5.3, 0).shape([[-2.2, 0], [2.2, 0], [1.5, .9], [.8, 1], [0, 1.8], [-.8, 1], [-1.5, .9]], .4, '#d9c7a8', 0, 5.6, 2.2).cyl(.35, .35, .42, '#7c3b26', 0, 6.5, 2.4, { rx: 1.57, ctr: 1 }); for (const s of [-1.2, 1.2]) q.window(.8, 1.3, s, 3.4, 2.52).box(1, .14, .12, '#d9c7a8', s, 4.75, 2.52); q.box(3.2, 2.2, .1, '#4b3226', 0, 0, 2.52); q.sign(['豆干老店', '木器行', '茶行'][i], 2.4, .5, 0, 2.42, 2.66, { bg: '#3a2219', fg: '#f0c763' }); });
    const eg = [P.egret(k, 5, S.gy(5, 9.5) + .05, 9.5), P.egret(k, -8, S.gy(-8, 8), 8), P.egret(k, 12, 3, 4)]; const bikes = []; for (let i = 0; i < 2; i++) { const q = new Kit(k); for (const z of [-.5, .5]) q.tor(.32, .03, '#23282a', 0, .33, z, { ry: 1.57 }); q.beam([0, .33, -.5], [0, .75, -.1], .04, C.red).beam([0, .75, -.1], [0, .75, .35], .04, C.red).beam([0, .33, .5], [0, .95, .38], .04, C.red).box(.4, .03, .05, C.dark, 0, .95, .36).box(.13, .05, .24, C.dark, 0, .84, -.18); bikes.push(q); const r = S.person(0, 0, { name: i ? '單車客 大雄' : '單車客 美玲', shirt: i ? '#4b87b0' : '#d9583a', hat: 'helmet', hatC: i ? '#e2a92e' : '#fff', pose: 'sit', seed: i, free: 1 }); q.g.add(r.r); r.r.position.set(0, .1, -.12); }
    S.person(-1.2, 8, { name: '老船工 阿土伯', shirt: '#6d5a43', hair: '#d5d2cc', beard: 1, hat: 'cone', dy: .58, ry: 1.6, pose: 'point', seed: 2, abs: 1 }); S.person(1.4, 0, { name: '水質稽查員 育誠', shirt: '#2d7fa3', vest: '#e2872e', tool: 'bucket', dy: .58, ry: -1.4, seed: 1, abs: 1 }); S.person(-43, 30.6, { name: '調整池操作員 家豪', shirt: '#4a6f8a', hat: 'helmet', tool: 'clip', dy: -3.5, seed: 3, abs: 1 });
    S.prop({ kind: 'cyl', n: 4, size: .38, c: '#9a6d43', at: [6, 24], label: '木桶（昔日裝茶葉、樟腦）' });
    S.ticks.push((dt, t) => { const ty = S.v.typhoon ? 1 : 0, u = S.W.down.material.uniforms.mud; u.value += (ty * .95 - u.value) * dt * 1.2; const r = S.s('res', dt); S.W.ponds[8].position.y = 19.6 - 1.6 + r / 100 * 1.7; im.forEach((m, i) => m.rotation.x = t * (ty ? 12 : i ? 0 : 5)); wg.forEach((g, i) => g.position.y = .9 + (ty ? 1.6 : .15 * i)); bt.g.position.y = -6.35 + Math.sin(t) * .06; bt.g.rotation.z = Math.sin(t * .8) * .03; bikes.forEach((b, i) => { const s = i ? -1 : 1, z = z0 + ((t * 2.6 * s + i * 20) % L + L) % L; b.g.position.set(s * 1, .58, z); b.g.rotation.y = s > 0 ? 0 : PI; });
      const e = eg[2], a = t * .35; e.g.position.set(Math.cos(a) * 16, 5 + Math.sin(t * .7), 2 + Math.sin(a) * 11); e.g.rotation.y = -a; e.L.rotation.z = Math.sin(t * 7) * .6; e.R.rotation.z = -Math.sin(t * 7) * .6; });
  },

  shimen(S) {
    const k = S.k, cz = -12, wl = .05; // 渠道中心 z≈-12
    // 制水閘門
    const gx = 0; for (const z of [-3.6, 0, 3.6]) k.box(1.3, 6.4, .7, C.conc, gx, -2.6, cz + z); k.box(2.6, .4, 9.4, C.conc, gx, 3.8, cz).rail([[gx - 1.2, 4.2, cz - 4.6], [gx - 1.2, 4.2, cz + 4.6]]).rail([[gx + 1.2, 4.2, cz - 4.6], [gx + 1.2, 4.2, cz + 4.6]]); const gt = [], wh = []; for (const z of [-1.8, 1.8]) { const q = k.sub(gx, 0, cz + z); q.box(.22, 2.8, 2.9, C.blue, 0, 0, 0, { mat: 's' }); for (let i = 0; i < 4; i++) q.box(.34, .12, 2.9, '#22617f', 0, .3 + i * .7, 0); q.cyl(.07, .07, 4.6, C.steel, 0, 2.6, 0, { mat: 'k', seg: 8 }); gt.push(q.g); k.box(.7, .9, .7, C.yel, gx, 4.2, cz + z, { mat: 's' }); wh.push(P.valve(k, gx, 4.8, cz + z + .8, .34)); } k.ladder(gx + 1.35, 0, cz + 4.5, 4.1, 1.57); k.sign('石門大圳 制水閘', 5, .8, gx + 1.34, 3.3, cz, { ry: PI / 2 }); k.sign('石門大圳 制水閘', 5, .8, gx - 1.34, 3.3, cz, { ry: -PI / 2 });
    // 側向取水（支渠）
    k.box(3, 1.6, .5, C.conc, 8, -.4, cz + 3.3); const sg = k.sub(8, 0, cz + 3.55); sg.box(1.6, 1.4, .1, C.red, 0, -.2, 0, { mat: 's' }).cyl(.05, .05, 2, C.steel, 0, 1.2, 0); P.valve(k, 8, 2.2, cz + 4.2, .3); k.box(2.2, .2, .4, C.conc2, 8, 1.6, cz + 3.6).box(.2, 2.6, .3, C.conc2, 7, -.6, cz + 3.6).box(.2, 2.6, .3, C.conc2, 9, -.6, cz + 3.6);
    // 量水：巴歇爾水槽標尺
    for (const s of [-1, 1]) k.shape([[-3, 0], [-1, 1], [1, 1], [3, 0]], 1.4, C.conc2, -10, -.9, cz + s * 2.6, { rx: PI / 2, sz: 1, sy: s < 0 ? 1 : -1 }); for (let i = 0; i < 9; i++) k.box(.06, .2, .24, i % 2 ? '#c23a28' : '#f5f5f0', -10, -.9 + i * .2, cz + 2.9);
    // 測報機房
    const h = k.sub(-6, 0, -1, .25); h.box(3.6, 2.6, 2.8, '#e7e2d3').box(4.2, .22, 3.4, C.brick, 0, 2.6, 0).box(.9, 1.9, .08, C.wood2, -1, 0, 1.42).window(1.3, .9, .7, 1.1, 1.42); h.sign('水位自動測報站', 3, .42, 0, 2.3, 1.46); h.cyl(.05, .05, 2.6, C.steel, 1.4, 2.8, -.8).box(1.2, .05, .9, '#1f3a5a', 1.4, 4.6, -.8, { rx: .7, mat: 's' }).tor(.35, .03, C.white, 1.4, 5.5, -.8);
    P.board(k, S, 5.5, 0, -1.5, -.3); P.bench(k, .6, 0, 1.6, .1); [[-9.5, 4, 1], [9.5, 5, .9], [-1.5, 6.5, .8]].forEach(q => tree(k, 'round', q[0], S.gy(q[0], q[1]), q[1], q[2] * 1.3));
    // 維護道路與車
    k.box(64, .1, 2.6, '#8f8d82', 0, -.02, -6.6); for (let i = 0; i < 7; i++) P.lamp(k, -28 + i * 9, 0, -5.2, 3.8, PI / 2); const tr = P.truck(k, C.green, 'tank'), bk = [];
    // 水面漂過的葉子
    for (let i = 0; i < 8; i++) { const l = k.sub(0, 0, 0); l.box(.35, .02, .18, ['#c9a23e', '#7e9c3f', '#b5622f'][i % 3], 0, 0, 0); bk.push(l.g); }
    S.person(.9, cz + 1.4, { name: '閘門巡查員 阿榮', shirt: '#5d6f79', hat: 'helmet', vest: '#e2872e', pose: 'work', dy: 4.2, ry: -1.57, seed: 1, abs: 1 }); S.person(-2.8, .4, { name: '灌溉管理師 惠雯', shirt: '#4b8b57', long: 1, tool: 'tablet', pose: 'hold', seed: 2, ry: .3 }); S.person(2.6, -4.6, { name: '晨跑的老師', shirt: '#d9583a', pants: '#2c3b4c', hat: 'cap', path: [[-14, 0, -4.6], [14, 0, -4.6]], speed: 1.9, seed: 3 }); S.person(1.9, 2.9, { name: '客家阿婆 春妹', shirt: '#6a86b5', hat: 'cone', hair: '#cfccc6', seed: 0, ry: -.3 });
    S.prop({ kind: 'cone', n: 5, size: .3, c: '#e0662f', at: [4, 2.5], label: '交通錐' });
    const cv = CURVES.shi, cl = cv.getLength(); S.ticks.push((dt, t) => { const o = S.s('gate', dt, 1.2) / 100; gt.forEach((g, i) => g.position.y = -2.2 + o * 2.6); wh.forEach(w => w.rotation.z = o * 14); sg.g.position.y = o * .9; const u = S.W.shi.material.uniforms; u.flow.value = .15 + o * 1.7; S.W.shi.position.y = -.9 + o * .95; S.W.latC.visible = o > .05; bk.forEach((b, i) => { const w = ((t * (.2 + o * 1.7) * .012 + i / 8) % 1) * .5, p = cv.getPointAt(w); b.position.set(p.x - S.cx, p.y - S.by - .85 + o * .95, p.z - S.cz + Math.sin(i * 3) * 1.4); b.rotation.y = t * .3 + i; }); const x = ((t * 3) % 60) - 30; tr.g.position.set(x, .08, -6.6); tr.g.rotation.y = PI / 2; tr.wheels.forEach(w => w.rotation.x = t * 6); });
  },
};
