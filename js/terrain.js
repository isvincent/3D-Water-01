// 地形：以函式定義高度，將河谷、水庫、大圳、埤塘刻入同一塊桃園剖面模型。
import { T, env } from './kit.js';
export const X0 = -300, X1 = 300, Z0 = -280, Z1 = 250, ST = 2, NX = (X1 - X0) / ST + 1, NZ = (Z1 - Z0) / ST + 1;
export const LAKE = 42;
const V = (x, y, z) => new T.Vector3(x, y, z);
const curve = a => { const c = new T.CatmullRomCurve3(a.map(p => V(p[0], p[2], p[1])), false, 'centripetal'); return c; }; // [x,z,y]
export const CURVES = {
  up: curve([[64, -212, 108], [48, -198, 97], [22, -186, 84], [-14, -172, 68], [-24, -158, 60], [-8, -146, 51], [6, -136, 43], [16, -126, 41.6]]),
  down: curve([[52, -2, 20], [20, -4, 20], [-14, -6, 20], [-44, -12, 19.8], [-54, -13, 18.6], [-90, -8, 18.2], [-150, -16, 17.6], [-205, -10, 17.2], [-226, -7, 17], [-232, -6, 15.4], [-262, 0, 15], [-301, 6, 14.6]]),
  tao: curve([[-2, 44, 17.4], [12, 56, 17.3], [40, 62, 17.1], [100, 64, 16.8], [180, 66, 16.4], [301, 72, 15.8]]),
  shi: curve([[74, -33, 29.4], [92, -20, 29.2], [130, -15, 28.8], [190, -13, 28.3], [301, -8, 27.6]]),
  latA: curve([[86, 64, 16.6], [84, 82, 14.4], [76, 100, 11.6]]),
  latB: curve([[150, 66, 16.2], [148, 90, 13.8], [146, 116, 11]]),
  latC: curve([[196, -11, 27.8], [204, 8, 24.6], [203, 28, 21]]),
  out: curve([[-128, 184, 2.6], [-124, 196, 1.2], [-118, 212, .1]]),
};
const WID = { up: 4.6, down: 7, tao: 3, shi: 2.8, latA: .9, latB: .9, latC: .9, out: 1.6 };
export const PONDS = [
  { x: 62, z: 118, rx: 25, rz: 16, y: 10.6 }, { x: 112, z: 98, rx: 13, rz: 9, y: 13.2 }, { x: 10, z: 104, rx: 13, rz: 9, y: 12.2 }, { x: 203, z: 40, rx: 15, rz: 11, y: 20 },
  { x: 255, z: 44, rx: 13, rz: 9, y: 19.4 }, { x: 248, z: 108, rx: 16, rz: 11, y: 11.6 }, { x: 92, z: 158, rx: 11, rz: 8, y: 5.4 }, { x: 248, z: 156, rx: 12, rz: 9, y: 5.8 },
  { x: -196, z: 26, rx: 23, rz: 12, y: 19.6, zz: 1 }, { x: -210, z: 96, rx: 13, rz: 9, y: 13.2 }, { x: -245, z: 140, rx: 14, rz: 10, y: 7.8 }, { x: 128, z: 30, rx: 11, rz: 8, y: 21.6 },
];
const PADS = [ // x,z,r,y,blend
  [84, -232, 8, 131, 16], [-40, -168, 12, 66.5, 20], [-6, -154, 5, 66, 9], [-46, -47, 9, 45, 12], [66, -47, 10, 45, 12], [-26, -14, 9, 21.6, 6],
  [-150, -38, 9, 24, 9], [-150, 9, 10, 24, 9], [134, -26, 9, 29.8, 8], [130, -3, 11, 28.8, 8], [40, 74, 14, 17.4, 7], [40, 52, 7, 18, 6],
  [62, 141, 12, 9.4, 6], [-88, 48, 30, 18, 12], [-138, 60, 34, 18, 14], [-25, 148, 36, 7.2, 14], [-128, 152, 34, 6.8, 14], [62, 200, 16, 2.4, 9], [88, -92, 9, 43.6, 10], [76, -90, 8, 43.6, 8],
];
export const FIELDS = { x0: 118, x1: 216, rows: [[118, 131, 10.4], [131, 144, 8.8], [144, 157, 7.2]] };
const LAKEP = [[14, -128], [40, -118], [48, -98], [30, -84], [52, -72], [16, -66], [2, -52]].map(p => ({ x: p[0], z: p[1] }));
const sm = (a, b, v) => { v = Math.min(1, Math.max(0, (v - a) / (b - a))); return v * v * (3 - 2 * v); }, mix = (a, b, t) => a + (b - a) * t;
const hsh = (x, y) => { const s = Math.sin(x * 127.1 + y * 311.7) * 43758.5453; return s - Math.floor(s); };
export const noise = (x, y) => { const i = Math.floor(x), j = Math.floor(y); let f = x - i, g = y - j; f = f * f * (3 - 2 * f); g = g * g * (3 - 2 * g); return mix(mix(hsh(i, j), hsh(i + 1, j), f), mix(hsh(i, j + 1), hsh(i + 1, j + 1), f), g); };
export const fbm = (x, y, o = 4) => { let a = .5, s = 0; for (let i = 0; i < o; i++) { s += a * noise(x, y); x = x * 2.03 + 11; y = y * 2.03 + 7; a *= .5; } return s; };
const samp = {}; for (const k in CURVES) { const n = Math.ceil(CURVES[k].getLength() / 3); samp[k] = Array.from({ length: n + 1 }, (_, i) => CURVES[k].getPointAt(i / n)); }
function near(k, x, z, lim) { const p = samp[k]; let bd = 1e9, by = 0; for (let i = 0; i < p.length - 1; i++) { const a = p[i], b = p[i + 1]; if (Math.abs(a.x - x) > lim + 4 || Math.abs(a.z - z) > lim + 4) continue; const dx = b.x - a.x, dz = b.z - a.z, t = Math.min(1, Math.max(0, ((x - a.x) * dx + (z - a.z) * dz) / (dx * dx + dz * dz))), d = Math.hypot(x - a.x - dx * t, z - a.z - dz * t); if (d < bd) { bd = d; by = a.y + (b.y - a.y) * t; } } return [bd, by]; }
function lakeD(x, z) { let m = 1e9; for (let i = 0; i < LAKEP.length - 1; i++) { const a = LAKEP[i], b = LAKEP[i + 1], dx = b.x - a.x, dz = b.z - a.z, t = Math.min(1, Math.max(0, ((x - a.x) * dx + (z - a.z) * dz) / (dx * dx + dz * dz))); m = Math.min(m, Math.hypot(x - a.x - dx * t, z - a.z - dz * t)); } return m; }
function rawH(x, z) {
  const m = sm(12, -160, z), r = 1 - Math.abs(fbm(x * .011 + 3, z * .011 + 9, 4) * 2 - .95), fine = fbm(x * .05, z * .05, 3);
  let h = 26 * (1 - z / 205); if (z < 0) h = 26; if (z > 190) h = mix(1.9, -9, sm(192, 246, z + 8 * noise(x * .03, 2)));
  h += (fine - .45) * (z > 185 ? .8 : 2.2);
  h += Math.pow(m, 1.25) * (26 + 56 * Math.pow(Math.max(0, r), 1.7) + 22 * fine) + 42 * Math.exp(-((x - 84) ** 2 + (z + 240) ** 2) / 2600);
  for (const [px, pz, pr, py, pb] of PADS) { const d = Math.hypot(x - px, z - pz); if (d < pr + pb) h = mix(py, h, sm(pr, pr + pb, d)); }
  const F = FIELDS; if (x > F.x0 - 8 && x < F.x1 + 8 && z > 110 && z < 165) { let y = F.rows[2][2]; for (const q of F.rows) if (z < q[1]) { y = q[2]; break; } const e = Math.max(F.x0 - x, x - F.x1, 118 - z, z - 157, 0); h = mix(y, h, sm(0, 7, e)); }
  for (const p of PONDS) { const d = (Math.hypot((x - p.x) / p.rx, (z - p.z) / p.rz) - 1) * Math.min(p.rx, p.rz); if (d < 12) { const rim = p.y + .75; h = d > 3.4 ? mix(rim, h, sm(3.4, 12, d)) : d > .6 ? rim : mix(p.y - 2.2, rim, sm(-4, .6, d)); } }
  const ld = lakeD(x, z) + 44 * sm(-66, -54, z) * sm(24, 34, x); if (ld < 46 && z < -44) { const w = 17 + 4 * noise(x * .06, z * .06); h = mix(20 + 6 * noise(x * .1, z * .1), Math.max(h, LAKE + 1.5), sm(w - 11, w + 22, ld)); if (z > -56) h = Math.min(h, mix(h, 45, sm(-56, -50, z))); }
  if (x > 33.5 && x < 46.5 && z > 65.5 && z < 89.5) h = Math.min(h, 16.4); // 分水工支渠坑
  // 大壩下游河谷
  if (z > -48 && z < 6 && Math.abs(x) < 46) { const v = sm(44, 26, Math.abs(x)) * sm(-47, -40, z); h = mix(h, Math.min(h, 20.6), v); }
  // 溢洪道陡槽
  if (x > 32 && x < 62 && z > -68 && z < 4) { const c = z < -40 ? 35 : mix(35, 18.5, Math.min(1, (z + 40) / 36)), v = sm(15, 10.5, Math.abs(x - 47)); h = mix(h, Math.min(h, c - .8), v); }
  for (const k in samp) {
    const w = WID[k], big = k === 'up' || k === 'down', B = big ? (k === 'up' ? 24 : 13) : k[0] === 'l' || k === 'out' ? 2.6 : 6, [d, y] = near(k, x, z, w + B); if (d > w + B) continue;
    if (big) h = mix(Math.min(h, y - 1.6), h, sm(w * .55, w + B, d)); else h = d < w + .8 ? y - (k === 'tao' || k === 'shi' ? 2.4 : 1.1) : mix(y + .55, h, sm(w + 1.4, w + B, d));
  }
  return h;
}
export const H = new Float32Array(NX * NZ);
for (let j = 0; j < NZ; j++) for (let i = 0; i < NX; i++) H[j * NX + i] = rawH(X0 + i * ST, Z0 + j * ST);
export function groundY(x, z) { const u = Math.min(NX - 1.001, Math.max(0, (x - X0) / ST)), v = Math.min(NZ - 1.001, Math.max(0, (z - Z0) / ST)), i = u | 0, j = v | 0, f = u - i, g = v - j, k = j * NX + i; return mix(mix(H[k], H[k + 1], f), mix(H[k + NX], H[k + NX + 1], f), g); }
export function slope(x, z) { return Math.hypot(groundY(x + 2, z) - groundY(x - 2, z), groundY(x, z + 2) - groundY(x, z - 2)) / 4; }
export function wet(x, z, pad = 1.5) { // 是否為水域或渠道
  if (lakeD(x, z) < 26 && groundY(x, z) < LAKE + 1.2) return true;
  for (const p of PONDS) if (Math.hypot((x - p.x) / (p.rx + pad + 2), (z - p.z) / (p.rz + pad + 2)) < 1) return true;
  for (const k in samp) if (near(k, x, z, WID[k] + pad)[0] < WID[k] + pad) return true; return false;
}
export function waterAt(x, z) { for (const p of PONDS) if (Math.hypot((x - p.x) / p.rx, (z - p.z) / p.rz) < 1) return p.y; if (z > 190) return 0; if (lakeD(x, z) < 26 && z < -46) return LAKE; for (const k of ['up', 'down', 'tao', 'shi']) { const [d, y] = near(k, x, z, WID[k]); if (d < WID[k]) return y; } return -99; }

export function buildTerrain() {
  const g = new T.BufferGeometry(), P = new Float32Array(NX * NZ * 3), C = new Float32Array(NX * NZ * 3), I = [], c = new T.Color(), d = new T.Color();
  const pal = { forest: '#3f6b3a', forest2: '#5b8244', rock: '#8b877b', soil: '#a8674a', grass: '#86a24e', rice: '#a3b84f', rice2: '#7f9f3f', fal: '#c0a869', town: '#aeb2a6', sand: '#dcc995', mud: '#a48c65', bed: '#6d6a58' }; for (const k in pal) pal[k] = new T.Color(pal[k]);
  for (let j = 0; j < NZ; j++) for (let i = 0; i < NX; i++) {
    const k = j * NX + i, x = X0 + i * ST, z = Z0 + j * ST, y = H[k], s = slope(x, z), n = fbm(x * .04, z * .04, 3), mt = sm(-10, -50, z);
    P[k * 3] = x; P[k * 3 + 1] = y; P[k * 3 + 2] = z;
    c.copy(pal.grass).lerp(pal.forest2, n * .7);
    if (z > 5 && z < 186) { const a = .13 + .12 * noise(Math.floor(x / 60), 3), u = Math.floor((x + z * a) / 11), v = Math.floor((z - x * a * .3) / 8), q = hsh(u, v); if (q > .22) d.copy(q > .72 ? pal.rice : q > .42 ? pal.rice2 : pal.fal); else d.copy(pal.forest2); c.lerp(d, .7); }
    d.copy(pal.forest).lerp(pal.forest2, n); c.lerp(d, mt);
    c.lerp(z < -60 ? pal.rock : pal.soil, sm(z < -60 ? 1.15 : .5, z < -60 ? 1.9 : 1, s) * .9);
    for (const [px, pz, r] of [[-138, 60, 40], [-88, 48, 32], [-25, 148, 38], [-128, 152, 36]]) c.lerp(pal.town, .8 * sm(r + 6, r - 4, Math.hypot(x - px, z - pz)));
    if (z > 183) c.lerp(pal.sand, sm(183, 193, z)); if (y < 0) c.lerp(pal.bed, sm(0, -6, y) * .7);
    if (z < -44 && lakeD(x, z) < 32) c.lerp(pal.mud, sm(LAKE + 1.2, LAKE - .5, y));
    if (z > -210 && z < 20) { const q = Math.min(near('up', x, z, 9)[0] - 4, near('down', x, z, 11)[0] - 7); c.lerp(pal.rock, .75 * sm(4, 0, q)); }
    const v = .88 + .24 * noise(x * .7, z * .7); C[k * 3] = c.r * v; C[k * 3 + 1] = c.g * v; C[k * 3 + 2] = c.b * v;
    if (i < NX - 1 && j < NZ - 1) I.push(k, k + NX, k + 1, k + 1, k + NX, k + NX + 1);
  }
  g.setAttribute('position', new T.BufferAttribute(P, 3)); g.setAttribute('color', new T.BufferAttribute(C, 3)); g.setIndex(I); g.computeVertexNormals();
  const m = new T.MeshStandardMaterial({ vertexColors: true, roughness: .96 });
  m.onBeforeCompile = s => {
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vW;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvW=position;');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>
varying vec3 vW;float h2(vec2 p){p=fract(p*vec2(.1031,.1030));p+=dot(p,p.yx+33.33);return fract((p.x+p.y)*p.x*43.);}
float n2(vec2 x){vec2 i=floor(x),f=fract(x);f=f*f*(3.-2.*f);return mix(mix(h2(i),h2(i+vec2(1,0)),f.x),mix(h2(i+vec2(0,1)),h2(i+vec2(1,1)),f.x),f.y);}`)
      .replace('#include <color_fragment>', `#include <color_fragment>
{float a=n2(vW.xz*1.7),b=n2(vW.xz*6.),e=n2(vW.xz*19.);float near=clamp(1.-length(vViewPosition)/150.,0.,1.);
diffuseColor.rgb*=.86+.2*a+near*(.22*b+.24*e-.2);}`);
  };
  const mesh = new T.Mesh(g, m); mesh.receiveShadow = true; mesh.castShadow = true; mesh.name = 'terrain';
  const grp = new T.Group(); grp.add(mesh, skirt()); return { grp, mesh };
}
// 剖面：表土、紅土、礫石、含水層、基盤
function skirt() {
  const P = [], C = [], I = []; const L = [[0, '#5d5232'], [1.1, '#5d5232'], [1.1, '#b5552f'], [6, '#a94c2b'], [6, '#b99a6b'], [13, '#a98a5e'], [13, '#6f9aa3'], [18, '#5c8792'], [18, '#7b7a72'], [99, '#5f6060']], BOT = -26, c = new T.Color();
  const run = pts => { const b = P.length / 3; pts.forEach(([x, z, y]) => L.forEach(([d, col], n) => { const w = n > 0 && n < 9 ? 1.1 * Math.sin(x * .05 + z * .05 + n) : 0; P.push(x, d === 99 ? BOT : Math.max(BOT, y - d + w * (n > 2 ? 1 : 0)), z); c.set(col); C.push(c.r, c.g, c.b); })); const R = L.length; for (let i = 0; i < pts.length - 1; i++) for (let n = 0; n < R - 1; n++) { const a = b + i * R + n; I.push(a, a + 1, a + R, a + R, a + 1, a + R + 1); } };
  const at = (i, j) => [X0 + i * ST, Z0 + j * ST, H[j * NX + i]], a = [];
  for (let i = 0; i < NX; i++) a.push(at(i, NZ - 1)); for (let j = NZ - 1; j >= 0; j--) a.push(at(NX - 1, j)); for (let i = NX - 1; i >= 0; i--) a.push(at(i, 0)); for (let j = 0; j < NZ; j++) a.push(at(0, j)); run(a);
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(P, 3)); g.setAttribute('color', new T.Float32BufferAttribute(C, 3)); g.setIndex(I); g.computeVertexNormals();
  return new T.Mesh(g, new T.MeshStandardMaterial({ vertexColors: true, roughness: 1, side: T.DoubleSide }));
}

// ───── 水 ─────
export const sky = { sunDir: { value: V(.5, .7, .4).normalize() }, sunCol: { value: new T.Color('#fff2d8') }, top: { value: new T.Color('#4f93b8') }, hor: { value: new T.Color('#dcebea') }, fogD: { value: .0011 } };
export function waterMat(o = {}) {
  return new T.ShaderMaterial({
    transparent: true, side: o.side ?? T.FrontSide, depthWrite: o.dw ?? true,
    uniforms: { t: env.time, sunDir: sky.sunDir, sunCol: sky.sunCol, top: sky.top, hor: sky.hor, fogD: sky.fogD, deep: { value: new T.Color(o.deep || '#0d5f6d') }, shal: { value: new T.Color(o.shallow || '#4fb0ab') }, mud: { value: 0 }, mudC: { value: new T.Color('#a87a48') }, flow: { value: o.flow ?? 0 }, foam: { value: o.foam ?? 0 }, alpha: { value: o.alpha ?? .9 }, sc: { value: o.scale ?? .35 }, amp: { value: o.amp ?? .16 } },
    vertexShader: `varying vec3 w;varying vec2 u;varying float dV;varying vec3 nW;void main(){u=uv;vec4 p=modelMatrix*vec4(position,1.);w=p.xyz;nW=normalize(mat3(modelMatrix)*normal);vec4 v=viewMatrix*p;dV=-v.z;gl_Position=projectionMatrix*v;}`,
    fragmentShader: `varying vec3 w;varying vec2 u;varying float dV;varying vec3 nW;uniform float t,mud,flow,foam,alpha,sc,amp,fogD;uniform vec3 sunDir,sunCol,top,hor,deep,shal,mudC;
float h(vec2 p){p=fract(p*vec2(.1031,.1030));p+=dot(p,p.yx+33.33);return fract((p.x+p.y)*p.x*43.);}
float n(vec2 x){vec2 i=floor(x),f=fract(x);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
float s(vec2 p){float a;if(flow>0.){vec2 q=vec2(p.x*1.6,p.y-t*flow);a=n(q*vec2(2.,.8))+.5*n(q*vec2(4.6,2.1)+3.);}else{a=n(p+vec2(t*.5,t*.32))+.5*n(p*2.3-vec2(t*.6,-t*.4));}return a;}
void main(){vec2 p=flow>0.?vec2(u.x*3.,u.y):w.xz*sc;float e=.12,a=s(p),bx=s(p+vec2(e,0.))-a,by=s(p+vec2(0.,e))-a;float far=clamp(1.-dV/420.,.15,1.);
vec3 N=normalize(nW+vec3(-bx,0.,-by)*amp*far/e*.5);vec3 V=normalize(cameraPosition-w);float f=pow(1.-max(dot(N,V),0.),4.);
vec3 b=mix(shal,deep,clamp(.35+.5*a*.6+.3*dot(N,V),0.,1.));b=mix(b,mudC,mud*.88);float lum=clamp(sunDir.y*1.6+.12,.12,1.);b*=lum*(.55+.45*sunCol);
vec3 R=reflect(-V,N);vec3 sk=mix(hor,top,clamp(R.y*1.3,0.,1.));vec3 c=mix(b,sk,.06+.7*f*(1.-mud*.5));c+=sunCol*pow(max(dot(R,sunDir),0.),220.)*1.6*far;
float fm=0.;if(flow>0.){float ed=smoothstep(.36,.5,abs(u.x-.5));fm=smoothstep(1.02,1.5,a+ed*.55+foam*.42)*(.35+foam*.65);}c=mix(c,vec3(.93,.97,.96)*lum,fm*.8);
float fo=1.-exp(-fogD*fogD*dV*dV);c=mix(c,hor,fo);gl_FragColor=vec4(c,mix(alpha,1.,max(f,mud*.6)));
#include <tonemapping_fragment>
#include <colorspace_fragment>
}`
  });
}
export function ribbon(cv, w, mat, dy = 0, u0 = 0, u1 = 1) {
  const L = cv.getLength() * (u1 - u0), n = Math.ceil(L / 1.6), P = [], U = [], I = [], M = 4; let N = [];
  for (let i = 0; i <= n; i++) { const t = u0 + (u1 - u0) * i / n, p = cv.getPointAt(t), d = cv.getTangentAt(t); const l = Math.hypot(d.x, d.z) || 1, nx = -d.z / l, nz = d.x / l; for (let k = 0; k <= M; k++) { const s = (k / M - .5) * 2 * w; P.push(p.x + nx * s, p.y + dy, p.z + nz * s); U.push(k / M, L * i / n * .22); N.push(0, 1, 0); if (i < n && k < M) { const a = i * (M + 1) + k; I.push(a, a + 1, a + M + 1, a + 1, a + M + 2, a + M + 1); } } }
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new T.Float32BufferAttribute(N, 3)); g.setAttribute('uv', new T.Float32BufferAttribute(U, 2)); g.setIndex(I);
  mat.side = T.DoubleSide; const m = new T.Mesh(g, mat); m.renderOrder = 1; return m;
}
export function buildWater() {
  const g = new T.Group(), W = {};
  W.up = ribbon(CURVES.up, 5.4, waterMat({ flow: 2.2, foam: .75, shallow: '#7cc9c1', deep: '#2a8587', alpha: .82 }));
  W.down = ribbon(CURVES.down, 9, waterMat({ flow: .9, foam: .1, shallow: '#58a79c', deep: '#1f6e6c', alpha: .92 }));
  W.tao = ribbon(CURVES.tao, 2.75, waterMat({ flow: 1.2, foam: .05, shallow: '#5db3a5', deep: '#1d7270' }));
  W.shi = ribbon(CURVES.shi, 2.55, waterMat({ flow: 1.3, foam: .08, shallow: '#5db3a5', deep: '#1d7270' }));
  const lm = waterMat({ flow: 1.6, foam: .25 }); for (const k of ['latA', 'latB', 'latC', 'out']) W[k] = ribbon(CURVES[k], k === 'out' ? 1.9 : .85, k === 'out' ? waterMat({ flow: 1.2, foam: .2 }) : lm);
  const lake = new T.Mesh(new T.PlaneGeometry(118, 104).rotateX(-Math.PI / 2), waterMat({ deep: '#0c5a52', shallow: '#2f9482', alpha: .96, scale: .45, amp: .1 })); lake.position.set(30, LAKE, -96.5); W.lake = lake;
  const cg = new T.CircleGeometry(1, 40).rotateX(-Math.PI / 2); W.ponds = PONDS.map(p => { const m = new T.Mesh(cg, waterMat({ deep: '#2b6a5b', shallow: '#7fae8a', alpha: .93, scale: .6, amp: .08 })); m.scale.set(p.rx + .4, 1, p.rz + .4); m.position.set(p.x, p.y, p.z); g.add(m); return m; });
  const pool = new T.Mesh(cg, waterMat({ deep: '#1d6864', shallow: '#4c9f95', alpha: .95 })); pool.scale.set(17, 1, 12); pool.position.set(46, 20.02, -1); W.pool = pool;
  const sea = new T.Mesh(new T.PlaneGeometry(X1 - X0, 74, 1, 1).rotateX(-Math.PI / 2), waterMat({ deep: '#0a566f', shallow: '#3aa3ae', alpha: .88, scale: .28, amp: .2 })); sea.position.set(0, 0, Z1 - 37); W.sea = sea;
  const wall = new T.Mesh(new T.PlaneGeometry(X1 - X0, 9.5), new T.MeshBasicMaterial({ color: '#1d7f8e', transparent: true, opacity: .5, side: T.DoubleSide, depthWrite: false })); wall.position.set(0, -4.75, Z1 + .05); W.wall = wall;
  g.add(W.up, W.down, W.tao, W.shi, W.latA, W.latB, W.latC, W.out, lake, pool, sea, wall); W.g = g; return W;
}
