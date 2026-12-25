// 建模工具：把靜態零件依材質合併成少量網格，會動的零件另開子群組。
import * as T from '../lib/three.bundle.js';

export const env = { night: { value: 0 }, time: { value: 0 } };

const grain = (m, amp = .16, scale = .9) => {
  m.onBeforeCompile = s => {
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vGp;')
      .replace('#include <begin_vertex>', '#include <begin_vertex>\nvGp=position;');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>
varying vec3 vGp;
float gh(vec3 p){p=fract(p*.3183+.1);p*=17.;return fract(p.x*p.y*p.z*(p.x+p.y+p.z));}
float gn(vec3 x){vec3 i=floor(x),f=fract(x);f=f*f*(3.-2.*f);return mix(mix(mix(gh(i),gh(i+vec3(1,0,0)),f.x),mix(gh(i+vec3(0,1,0)),gh(i+vec3(1,1,0)),f.x),f.y),mix(mix(gh(i+vec3(0,0,1)),gh(i+vec3(1,0,1)),f.x),mix(gh(i+vec3(0,1,1)),gh(i+vec3(1,1,1)),f.x),f.y),f.z);}`)
      .replace('#include <color_fragment>', `#include <color_fragment>
diffuseColor.rgb*=1.-${amp.toFixed(3)}*(.5*gn(vGp*${scale.toFixed(2)})+.35*gn(vGp*${(scale * 4.3).toFixed(2)})+.25*gn(vGp*vec3(6.,.7,6.)))+${(amp * .45).toFixed(3)};`);
  };
  return m;
};
export const MAT = {
  m: grain(new T.MeshStandardMaterial({ vertexColors: true, roughness: .92 })),
  s: grain(new T.MeshStandardMaterial({ vertexColors: true, roughness: .45, metalness: .05 }), .08),
  k: grain(new T.MeshStandardMaterial({ vertexColors: true, roughness: .38, metalness: .65 }), .1),
  g: new T.MeshStandardMaterial({ vertexColors: true, roughness: .08, metalness: .1, transparent: true, opacity: .2, side: T.DoubleSide, depthWrite: false }),
  e: new T.MeshStandardMaterial({ vertexColors: true, roughness: .25, metalness: .2, emissive: 0xffc56b, emissiveIntensity: 0 }), // 窗：夜晚發光
  l: new T.MeshBasicMaterial({ vertexColors: true }), // 指示燈
};

const G = {};
const cached = (k, f) => G[k] || (G[k] = (() => { let g = f(); if (g.index) g = g.toNonIndexed(); g.deleteAttribute('uv'); return g; })());
const _m = new T.Matrix4(), _q = new T.Quaternion(), _e = new T.Euler(), _p = new T.Vector3(), _s = new T.Vector3(), _c = new T.Color();

export class Kit {
  constructor(parent, x = 0, y = 0, z = 0, ry = 0) {
    this.g = new T.Group(); this.g.position.set(x, y, z); this.g.rotation.y = ry;
    if (parent) (parent.g || parent).add(this.g);
    this.b = {}; this.subs = []; if (parent instanceof Kit) parent.subs.push(this);
  }
  sub(x, y, z, ry) { return new Kit(this, x, y, z, ry); }
  geo(geo, c, x, y, z, o = {}) {
    let g = geo; if (g.index) g = g.toNonIndexed(); else g = g.clone();
    if (g.attributes.uv) g.deleteAttribute('uv');
    _e.set(o.rx || 0, o.ry || 0, o.rz || 0, 'YXZ'); _q.setFromEuler(_e);
    if (o.q) _q.copy(o.q);
    _m.compose(_p.set(x, y, z), _q, _s.set(o.sx ?? 1, o.sy ?? 1, o.sz ?? 1)); g.applyMatrix4(_m);
    const n = g.attributes.position.count, a = new Float32Array(n * 3); _c.set(c);
    for (let i = 0; i < n; i++) { a[i * 3] = _c.r; a[i * 3 + 1] = _c.g; a[i * 3 + 2] = _c.b; }
    g.setAttribute('color', new T.BufferAttribute(a, 3));
    (this.b[o.mat || 'm'] ||= []).push(g); return this;
  }
  // y 一律是底面高度
  box(w, h, d, c, x = 0, y = 0, z = 0, o = {}) { return this.geo(cached('box', () => new T.BoxGeometry(1, 1, 1)), c, x, y + (o.ctr ? 0 : h / 2), z, { ...o, sx: w, sy: h, sz: d }); }
  cyl(rt, rb, h, c, x = 0, y = 0, z = 0, o = {}) {
    const n = o.seg || 14, r = Math.max(rt, rb), k = `c${(rt / r).toFixed(3)}_${(rb / r).toFixed(3)}_${n}_${o.open ? 1 : 0}`;
    return this.geo(cached(k, () => new T.CylinderGeometry(rt / r, rb / r, 1, n, 1, !!o.open)), c, x, y + (o.ctr ? 0 : h / 2), z, { ...o, sx: r, sy: h, sz: r * (o.flat ?? 1) });
  }
  sph(r, c, x = 0, y = 0, z = 0, o = {}) { return this.geo(cached('s' + (o.seg || 12), () => new T.SphereGeometry(1, o.seg || 12, Math.round((o.seg || 12) * .7))), c, x, y, z, { ...o, sx: r * (o.sx ?? 1), sy: r * (o.sy ?? 1), sz: r * (o.sz ?? 1) }); }
  tor(r, t, c, x = 0, y = 0, z = 0, o = {}) { return this.geo(cached(`t${(t / r).toFixed(3)}_${o.arc || 0}`, () => new T.TorusGeometry(1, t / r, 6, 24, o.arc || Math.PI * 2)), c, x, y, z, { ...o, sx: r, sy: r, sz: r }); }
  gable(w, h, d, c, x = 0, y = 0, z = 0, o = {}) { // 山形屋頂，屋脊沿 z
    return this.geo(cached('gable', () => { const s = new T.Shape([new T.Vector2(-.5, 0), new T.Vector2(.5, 0), new T.Vector2(0, 1)]); const g = new T.ExtrudeGeometry(s, { depth: 1, bevelEnabled: false }); g.translate(0, 0, -.5); return g; }), c, x, y, z, { ...o, sx: w, sy: h, sz: d });
  }
  shape(pts, depth, c, x = 0, y = 0, z = 0, o = {}) { const g = new T.ExtrudeGeometry(new T.Shape(pts.map(p => new T.Vector2(p[0], p[1]))), { depth, bevelEnabled: false }); return this.geo(g, c, x, y, z, o); }
  beam(a, b, t, c, o = {}) {
    const A = new T.Vector3(...a), B = new T.Vector3(...b), L = A.distanceTo(B), q = new T.Quaternion().setFromUnitVectors(new T.Vector3(0, 1, 0), B.clone().sub(A).normalize());
    const M = A.add(B).multiplyScalar(.5);
    return o.round ? this.cyl(t, t, L, c, M.x, M.y, M.z, { ...o, q, ctr: 1, seg: o.seg || 8 }) : this.box(t, L, t, c, M.x, M.y, M.z, { ...o, q, ctr: 1 });
  }
  pipe(pts, r, c, o = {}) { const v = pts.map(p => new T.Vector3(...p)), cv = new T.CatmullRomCurve3(v, false, 'catmullrom', o.ten ?? .15); return this.geo(new T.TubeGeometry(cv, o.n || pts.length * 8, r, o.seg || 9), c, 0, 0, 0, { mat: 's', ...o }); }
  rail(pts, h = 1.05, c = '#d9dfdd', step = 2) { // 欄杆
    for (let i = 0; i < pts.length - 1; i++) {
      const a = pts[i], b = pts[i + 1], L = Math.hypot(b[0] - a[0], b[2] - a[2], b[1] - a[1]), n = Math.max(1, Math.round(L / step));
      this.beam([a[0], a[1] + h, a[2]], [b[0], b[1] + h, b[2]], .08, c, { mat: 's' }); this.beam([a[0], a[1] + h * .55, a[2]], [b[0], b[1] + h * .55, b[2]], .05, c, { mat: 's' });
      for (let j = 0; j <= n; j++) { const t = j / n; this.box(.08, h, .08, c, a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t, { mat: 's' }); }
    } return this;
  }
  window(w, h, x, y, z, ry = 0) { return this.box(w, h, .08, '#7fa5b0', x, y, z, { ry, mat: 'e' }); }
  ladder(x, y, z, h, ry = 0, c = '#c9b04a') { const k = Math.cos(ry) * .22, s = -Math.sin(ry) * .22; this.beam([x - k, y, z - s], [x - k, y + h, z - s], .05, c); this.beam([x + k, y, z + s], [x + k, y + h, z + s], .05, c); for (let i = .3; i < h; i += .4) this.beam([x - k, y + i, z - s], [x + k, y + i, z + s], .04, c); return this; }
  sign(text, w, h, x, y, z, o = {}) { const m = textPlane(text, w, h, o); m.position.set(x, y, z); m.rotation.set(o.rx || 0, o.ry || 0, 0); this.g.add(m); return m; }
  add(obj, x = 0, y = 0, z = 0) { obj.position.set(x, y, z); this.g.add(obj); return obj; }
  done(shadow = true) {
    for (const k in this.b) {
      if (!this.b[k].length) continue;
      const m = new T.Mesh(T.mergeGeometries(this.b[k]), MAT[k]); m.castShadow = shadow && k !== 'g' && k !== 'l'; m.receiveShadow = k !== 'l'; m.geometry.computeBoundingSphere();
      this.g.add(m); this.b[k] = [];
    }
    this.subs.forEach(s => s.done(shadow)); return this;
  }
}

export const FONT = '"Huninn TW","Noto Sans TC","PingFang TC","Microsoft JhengHei",sans-serif';
export function textPlane(text, w, h, o = {}) {
  const px = o.px || 64, c = document.createElement('canvas'); c.width = Math.min(1024, Math.round(w * px)); c.height = Math.round(c.width * h / w);
  const x = c.getContext('2d'), L = String(text).split('\n');
  if (o.bg !== null) { x.fillStyle = o.bg || '#0e4a53'; x.fillRect(0, 0, c.width, c.height); }
  if (o.line) { x.strokeStyle = o.line; x.lineWidth = c.height * .05; const p = c.height * .07; x.strokeRect(p, p, c.width - 2 * p, c.height - 2 * p); }
  x.fillStyle = o.fg || '#f3f8f5'; x.textAlign = 'center'; x.textBaseline = 'middle';
  let fs = c.height * .72 / L.length; x.font = `${fs}px ${FONT}`; const mw = Math.max(...L.map(l => x.measureText(l).width)); if (mw > c.width * .88) { fs *= c.width * .88 / mw; } x.font = `${fs}px ${FONT}`;
  L.forEach((l, i) => x.fillText(l, c.width / 2, c.height / 2 + (i - (L.length - 1) / 2) * fs * 1.22));
  const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 4;
  return new T.Mesh(new T.PlaneGeometry(w, h), o.lit ? new T.MeshBasicMaterial({ map: t, transparent: o.bg === null, toneMapped: false }) : new T.MeshStandardMaterial({ map: t, roughness: .6, transparent: o.bg === null, side: o.double ? T.DoubleSide : T.FrontSide }));
}

// 會更新的顯示器
export class Screen {
  constructor(w, h, draw, px = 512) {
    this.c = document.createElement('canvas'); this.c.width = px; this.c.height = Math.round(px * h / w); this.x = this.c.getContext('2d'); this.draw = draw; this.last = -1;
    this.t = new T.CanvasTexture(this.c); this.t.colorSpace = T.SRGBColorSpace; this.t.anisotropy = 4;
    this.mesh = new T.Mesh(new T.PlaneGeometry(w, h), new T.MeshBasicMaterial({ map: this.t, toneMapped: false }));
    this.mesh.onBeforeRender = () => { const n = performance.now(); if (n - this.last > 260) { this.last = n; this.draw(this.x, this.c.width, this.c.height, n / 1000); this.t.needsUpdate = true; } };
    this.draw(this.x, this.c.width, this.c.height, 0);
  }
}

const SKIN = ['#e8b792', '#d9a077', '#c98d63', '#f0c7a4'];
// 人物：頭、軀幹、四肢可動。o: shirt pants hat hatC hair vest skirt long scale tool pose seed
export function person(o = {}) {
  const r = new T.Group(), sk = SKIN[(o.seed || 0) % 4], sh = o.shirt || '#3f7f9a', pa = o.pants || '#3b4550', ha = o.hair || '#2a211d';
  const body = new Kit(r);
  body.cyl(.2, .17, .5, sh, 0, .86, 0, { flat: .68 }).cyl(.17, .18, .16, pa, 0, .76, 0, { flat: .72 });
  body.sph(.2, sh, 0, 1.33, 0, { sy: .45, sz: .68 }).cyl(.055, .06, .1, sk, 0, 1.38, 0, { seg: 8 });
  if (o.vest) { body.cyl(.215, .19, .44, o.vest, 0, .9, 0, { flat: .72 }); body.cyl(.219, .212, .05, '#eef2d6', 0, 1.14, 0, { flat: .73 }); body.cyl(.205, .2, .05, '#eef2d6', 0, .98, 0, { flat: .73 }); }
  if (o.skirt) body.cyl(.18, .3, .42, o.skirt, 0, .46, 0, { flat: .8 });
  if (o.pack) body.box(.28, .38, .16, o.pack, 0, .92, -.2);
  const head = new Kit(r, 0, 1.55, 0);
  head.sph(.135, sk, 0, 0, 0, { sy: 1.15, seg: 14 }).sph(.02, sk, 0, -.015, .135, { seg: 6 });
  head.sph(.017, '#1d1a1a', -.048, .02, .121, { seg: 6 }).sph(.017, '#1d1a1a', .048, .02, .121, { seg: 6 });
  head.box(.05, .009, .012, ha, -.048, .053, .122).box(.05, .009, .012, ha, .048, .053, .122).box(.055, .012, .012, '#a5493f', 0, -.068, .119);
  head.sph(.03, sk, -.132, -.005, 0, { seg: 6 }).sph(.03, sk, .132, -.005, 0, { seg: 6 });
  head.sph(.145, ha, 0, .035, -.022, { sy: 1.05, sz: .95, rx: -.35, seg: 12 });
  if (o.long) head.box(.24, .3, .09, ha, 0, -.24, -.1);
  if (o.hat === 'helmet') head.sph(.165, o.hatC || '#f2f2ee', 0, .07, 0, { sy: .82 }).cyl(.19, .19, .02, o.hatC || '#f2f2ee', 0, .055, .02, { mat: 's' });
  if (o.hat === 'cone') head.cyl(.01, .33, .19, '#d9bd7a', 0, .09, 0).cyl(.335, .335, .012, '#b89550', 0, .085, 0);
  if (o.hat === 'cap') head.sph(.155, o.hatC || '#c0492b', 0, .06, 0, { sy: .8 }).box(.2, .02, .16, o.hatC || '#c0492b', 0, .07, .17);
  if (o.hat === 'hood') head.sph(.175, o.hatC || '#e8b83a', 0, .03, -.03, { sy: 1.1 });
  if (o.beard) head.sph(.08, '#d8d5cf', 0, -.1, .07, { sy: .8, sz: .6 });
  const limb = (x, y, h, w, c, end, ec) => { const k = new Kit(r, x, y, 0); k.cyl(w, w * .8, h, c, 0, -h, 0, { seg: 8 }); end(k, h, ec); return k; };
  const hand = k => k.sph(.05, sk, 0, -.56, 0, { seg: 7 }), foot = (k, h, c) => k.box(.11, .09, .24, c || '#2f2b29', 0, -h - .04, .045);
  const aL = limb(-.235, 1.33, .52, .055, o.sleeve || sh, hand), aR = limb(.235, 1.33, .52, .055, o.sleeve || sh, hand);
  const lL = limb(-.095, .8, .72, .078, pa, foot, o.shoes), lR = limb(.095, .8, .72, .078, pa, foot, o.shoes);
  const TOOLS = {
    clip: k => k.box(.2, .26, .02, '#a8763f', 0, -.6, .1, { rx: .6 }).box(.17, .22, .01, '#fff', 0, -.575, .115, { rx: .6 }),
    hoe: k => k.beam([0, -1.1, .1], [0, .35, .05], .035, '#9a6d3b').box(.2, .04, .24, '#6d7276', 0, -1.12, .2),
    net: k => k.beam([0, -.5, 0], [0, -.4, 1.1], .03, '#b98d4f').tor(.17, .012, '#dfe5e5', 0, -.39, 1.25, { rx: 1.57 }),
    tablet: k => k.box(.24, .17, .02, '#20292c', 0, -.58, .12, { rx: .7 }).box(.21, .14, .01, '#8fd8e0', 0, -.562, .135, { rx: .7, mat: 'l' }),
    bucket: k => k.cyl(.13, .1, .22, '#3d8fb0', 0, -.86, 0, { mat: 's' }).tor(.11, .008, '#ddd', 0, -.66, 0),
    scope: k => k.cyl(.04, .05, .35, '#31383a', 0, -.6, .1, { rx: 1.57 }),
    bottle: k => k.cyl(.05, .05, .18, '#bfe6ee', 0, -.72, .03, { mat: 's' }).cyl(.025, .025, .04, '#c0492b', 0, -.54, .03),
    wrench: k => k.beam([0, -.62, 0], [0, -.62, .42], .04, '#aab2b4', { mat: 'k' }),
    bag: k => k.box(.3, .36, .2, '#4b8b57', 0, -.98, 0),
  };
  if (o.tool) TOOLS[o.tool](aR);
  [body, head, aL, aR, lL, lR].forEach(k => k.done());
  const hit = new T.Mesh(new T.CylinderGeometry(.5, .5, 2, 8), new T.MeshBasicMaterial({ visible: false })); hit.position.y = 1; r.add(hit); r.userData.hit = hit;
  r.scale.setScalar(o.scale || 1);
  const P = { r, head: head.g, aL: aL.g, aR: aR.g, lL: lL.g, lR: lR.g, pose: o.pose || 'idle', ph: (o.seed || 0) * 1.7, talk: 0, path: o.path, sp: o.speed || .9, u: 0, dir: 1, baseRy: 0 };
  hit.userData.person = P;
  P.tick = (dt, t, cam) => {
    const a = t * 1.6 + P.ph; let arL = Math.sin(a) * .05, arR = -arL, lg = 0; P.head.rotation.set(0, Math.sin(a * .35) * .35, 0); r.children[0].position.y = Math.sin(a) * .004;
    P.aL.rotation.z = -.09; P.aR.rotation.z = .09;
    if (P.talk > 0 && cam) {
      P.talk -= dt; const pw = r.parent.worldToLocal(cam.clone()); const want = Math.atan2(pw.x - r.position.x, pw.z - r.position.z); let d = want - r.rotation.y; d = Math.atan2(Math.sin(d), Math.cos(d)); r.rotation.y += d * Math.min(1, dt * 5);
      P.aR.rotation.x = -2.5; P.aR.rotation.z = .35 + Math.sin(t * 8) * .3; P.aL.rotation.x = -.5 + Math.sin(t * 3) * .2; P.head.rotation.set(Math.sin(t * 5) * .07, 0, 0); P.lL.rotation.x = P.lR.rotation.x = 0; return;
    }
    if (P.path) {
      const [A, B] = P.path, L = Math.hypot(B[0] - A[0], B[2] - A[2]); P.u += P.dir * dt * P.sp / L; if (P.u > 1) { P.u = 1; P.dir = -1; } if (P.u < 0) { P.u = 0; P.dir = 1; }
      r.position.set(A[0] + (B[0] - A[0]) * P.u, A[1] + (B[1] - A[1]) * P.u, A[2] + (B[2] - A[2]) * P.u); r.rotation.y = Math.atan2((B[0] - A[0]) * P.dir, (B[2] - A[2]) * P.dir);
      lg = Math.sin(t * 6 * P.sp + P.ph) * .5; arL = -lg * .8; arR = o.tool ? arR : lg * .8;
    } else { let d = P.baseRy - r.rotation.y; r.rotation.y += Math.atan2(Math.sin(d), Math.cos(d)) * Math.min(1, dt * 3); }
    if (P.pose === 'work') { arR = -1 + Math.sin(a * 1.7) * .45; arL = -1 + Math.sin(a * 1.7 + .4) * .4; P.head.rotation.x = .25; }
    if (P.pose === 'hold') { arR = -.75; arL = -.75 + Math.sin(a) * .1; P.head.rotation.x = .3; }
    if (P.pose === 'point') { arR = -1.45 + Math.sin(a) * .07; }
    if (P.pose === 'sit') { P.lL.rotation.x = P.lR.rotation.x = -1.45; arR = arL = -.7; } else { P.lL.rotation.x = lg; P.lR.rotation.x = -lg; }
    P.aL.rotation.x = arL; P.aR.rotation.x = arR;
  };
  return P;
}
export { T };
