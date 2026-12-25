// 植被：以 InstancedMesh 分區塊繪製，視錐外的區塊不會進入繪圖。
import { T, Kit, MAT } from './kit.js';
import { groundY, slope, wet, noise, fbm, X0, X1, PONDS, FIELDS } from './terrain.js';
let seed = 7; export const rnd = (a = 1, b) => { seed = (seed * 16807) % 2147483647; const r = seed / 2147483647; return b === undefined ? r * a : a + r * (b - a); };
const merge = f => { const k = new Kit(); f(k); return T.mergeGeometries(Object.values(k.b).flat()); };
const blob = (k, r, c, x, y, z, sy = .8) => { const g = new T.IcosahedronGeometry(1, 1), p = g.attributes.position; for (let i = 0; i < p.count; i++) { const s = 1 + .16 * Math.sin(p.getX(i) * 7 + p.getY(i) * 9 + x * 3) * Math.cos(p.getZ(i) * 8 + y); p.setXYZ(i, p.getX(i) * s, p.getY(i) * s, p.getZ(i) * s); } g.computeVertexNormals(); k.geo(g, c, x, y, z, { sx: r, sy: r * sy, sz: r }); };
export const GEO = {
  conifer: () => merge(k => { k.cyl(.12, .28, 3, '#5a4030', 0, -.4, 0, { seg: 5 }); [[1.9, 2.6, 1.5, '#28512f'], [1.5, 2.4, 3, '#2f5d35'], [1.1, 2.2, 4.4, '#38693b'], [.65, 1.9, 5.7, '#457846']].forEach(([r, h, y, c], i) => k.cyl(0, r, h, c, 0, y, 0, { seg: 7, ry: i })); }),
  broad: () => merge(k => { k.cyl(.14, .26, 2.4, '#6a4d38', 0, -.4, 0, { seg: 5 }); blob(k, 1.5, '#4d7d3a', 0, 3.1, 0); blob(k, 1.1, '#5d8f42', .9, 2.7, .4); blob(k, 1, '#437335', -.8, 2.8, -.5); blob(k, .85, '#6a9b4a', .1, 4, .2); }),
  round: () => merge(k => { k.cyl(.1, .18, 1.9, '#735540', 0, -.3, 0, { seg: 5 }); blob(k, 1.15, '#6c9a45', 0, 2.3, 0, .95); blob(k, .7, '#7dab50', .4, 2.9, .2); }),
  bamboo: () => merge(k => { for (let i = 0; i < 7; i++) { const a = i * 2.4, r = .25 + .1 * i, h = 4.6 + (i % 3) * .7, bx = Math.cos(a), bz = Math.sin(a); k.beam([bx * r, -.2, bz * r], [bx * r * 2.6, h, bz * r * 2.6], .07, '#8fa552', { round: 1, seg: 4 }); k.sph(.85, i % 2 ? '#7fa44a' : '#93b455', bx * r * 2.6, h - .5, bz * r * 2.6, { seg: 6, sy: .75 }); } }),
  bush: () => merge(k => { blob(k, .6, '#578440', 0, .3, 0, .7); blob(k, .42, '#6d9a4a', .45, .25, .2, .7); }),
  reed: () => merge(k => { for (let i = 0; i < 9; i++) { const a = i * 2.4, r = .06 * i; k.beam([Math.cos(a) * r, -.2, Math.sin(a) * r], [Math.cos(a) * r * 2.2, 1.2 + (i % 4) * .25, Math.sin(a) * r * 2.2], .035, i % 3 ? '#8a9d52' : '#a99a5b'); if (i % 3 === 0) k.cyl(.05, .05, .28, '#6e4a2c', Math.cos(a) * r * 2.2, 1.2 + (i % 4) * .25, Math.sin(a) * r * 2.2, { seg: 5 }); } }),
  rice: () => merge(k => { for (let i = 0; i < 7; i++) { const a = i * .9 + .3, l = .16 + .05 * (i % 3); k.beam([0, -.05, 0], [Math.cos(a) * l, .62 + (i % 3) * .08, Math.sin(a) * l], .028, i % 2 ? '#8fb53c' : '#a9c74c'); } }),
  lotus: () => merge(k => { k.cyl(.62, .62, .03, '#4e8a4a', 0, .02, 0, { seg: 9 }).cyl(.4, .4, .03, '#62a053', .8, .02, .3, { seg: 8 }).cyl(.05, .24, .02, '#fff', 9, 0, 0, { seg: 3, sx: 0 }); for (let i = 0; i < 6; i++) k.sph(.12, '#efb6c8', Math.cos(i * 1.05) * .1, .2, Math.sin(i * 1.05) * .1, { seg: 5, sy: 1.5, rz: -.4 }); }),
  house: () => merge(k => { k.box(5, 3, 7, '#e5ded0').gable(5.8, 1.7, 7.6, '#a84e33', 0, 3, 0).box(1.1, 2, .1, '#6b4a36', 0, 0, 3.52).box(1, .9, .1, '#456068', 1.6, 1.2, 3.52).box(1, .9, .1, '#456068', -1.6, 1.2, 3.52).box(3.4, 2.4, 4, '#d6cfc1', 4, 0, -1).box(3.7, .25, 4.3, '#8f8a80', 4, 2.4, -1); }),
};
const mat = MAT.m;
const put = (grp, type, list, cs = true) => { // list: [x,y,z,s,ry]
  const cells = {}; list.forEach(p => { const k = Math.floor(p[0] / 100) + '_' + Math.floor(p[2] / 100); (cells[k] ||= []).push(p); });
  const g = GEO[type](), M = new T.Matrix4(), Q = new T.Quaternion(), Y = new T.Vector3(0, 1, 0), c = new T.Color();
  for (const k in cells) { const a = cells[k], m = new T.InstancedMesh(g, mat, a.length); a.forEach((p, i) => { M.compose(new T.Vector3(p[0], p[1], p[2]), Q.setFromAxisAngle(Y, p[4] ?? rnd(6.3)), new T.Vector3(p[3], p[3] * (p[5] || 1), p[3])); m.setMatrixAt(i, M); const v = rnd(.82, 1.14); m.setColorAt(i, c.setRGB(v * rnd(.94, 1.05), v, v * .96)); }); m.castShadow = cs; m.receiveShadow = true; m.computeBoundingSphere(); m.name = type; grp.add(m); }
  return grp;
};
export { put };
export function buildFlora(scale, blocks) { // blocks: [x,z,r] 不種樹的圓
  const g = new T.Group(), L = { conifer: [], broad: [], round: [], bamboo: [], bush: [], reed: [], house: [] };
  const free = (x, z, pad = 0) => !blocks.some(b => Math.hypot(x - b[0], z - b[1]) < b[2] + pad) && !(x > FIELDS.x0 - 3 && x < FIELDS.x1 + 3 && z > 114 && z < 161);
  const N = Math.round(3600 * scale);
  for (let i = 0; i < N; i++) { const x = rnd(X0 + 3, X1 - 3), z = rnd(-277, -14); if (!free(x, z) || wet(x, z, 3) || slope(x, z) > 1.7) continue; const y = groundY(x, z); if (y < 27) continue; const hi = y > 82 + 20 * noise(x * .03, z * .03); L[hi ? 'conifer' : rnd() < .12 ? 'bamboo' : 'broad'].push([x, y, z, rnd(.8, 1.55) * (hi ? 1 : .95)]); }
  for (let i = 0; i < 900 * scale; i++) { const x = rnd(X0 + 3, X1 - 3), z = rnd(-10, 184); if (!free(x, z, 2) || wet(x, z, 3) || slope(x, z) > .9) continue; if (fbm(x * .03, z * .03, 2) < .4 && rnd() < .75) continue; const r = rnd(); L[r < .4 ? 'round' : r < .62 ? 'broad' : r < .74 ? 'bamboo' : 'bush'].push([x, groundY(x, z), z, rnd(.7, 1.15)]); }
  for (const p of PONDS) for (let i = 0; i < 26 * scale; i++) { const a = rnd(6.283), e = 1 + rnd(-.02, .05), x = p.x + Math.cos(a) * p.rx * e, z = p.z + Math.sin(a) * p.rz * e; if (free(x, z)) L.reed.push([x, p.y - .1, z, rnd(.7, 1.2)]); }
  for (let i = 0; i < 120; i++) { const x = rnd(-285, 285), z = rnd(20, 178); if (!free(x, z, 9) || wet(x, z, 8) || slope(x, z) > .16) continue; L.house.push([x, groundY(x, z) - .1, z, rnd(.7, .95), Math.round(rnd(3)) * 1.57 + rnd(-.15, .15)]); }
  for (const k in L) if (L[k].length) put(g, k, L[k], k !== 'reed'); return g;
}
