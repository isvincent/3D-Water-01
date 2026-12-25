"""依全站用字裁切粉圓體（Huninn, SIL OFL 1.1）。
用法：python tools/make_font.py <@fontsource/huninn 套件的 files 資料夾上一層>
新增或修改中文字後重新執行，否則新字會退回系統字型。"""
import re, sys, glob, io, pathlib
from fontTools.ttLib import TTFont
from fontTools.merge import Merger
from fontTools import subset
root = pathlib.Path(__file__).resolve().parent.parent; pkg = pathlib.Path(sys.argv[1])
text = ''.join((root / p).read_text(encoding='utf8') for p in ['index.html'] + [f'js/{f.name}' for f in (root / 'js').glob('*.js')])
need = {ord(c) for c in text if ord(c) > 31} | set(range(32, 127)) | {ord(c) for c in '，。！？「」、：；（）％℃＋－／→●'}
css = (pkg / '400.css').read_text(encoding='utf8'); parts = []; covered = set(); tmp = pathlib.Path(sys.argv[2] if len(sys.argv) > 2 else '.')
for m in re.finditer(r"files/([\w-]+\.woff2)\).*?unicode-range:\s*([^;]+);", css, re.S):
    rng = set()
    for r in m[2].split(','):
        a, *b = r.strip()[2:].split('-'); rng |= set(range(int(a, 16), int(b[0] if b else a, 16) + 1))
    hit = (need & rng) - covered
    if not hit: continue
    f = TTFont(pkg / 'files' / m[1]); hit &= set(f.getBestCmap())
    if not hit: continue
    o = subset.Options(); o.layout_features = []; o.hinting = False; o.notdef_outline = True; o.drop_tables += ['GSUB', 'GPOS', 'GDEF', 'vhea', 'vmtx', 'VORG', 'BASE']
    s = subset.Subsetter(o); s.populate(unicodes=hit); s.subset(f); f.flavor = None; p = tmp / f'part{len(parts)}.ttf'; f.save(p); parts.append(str(p)); covered |= hit
f = Merger().merge(parts); f.flavor = 'woff2'; (root / 'fonts').mkdir(exist_ok=True); f.save(root / 'fonts/huninn-tw.woff2')
miss = ''.join(chr(c) for c in sorted(need - covered)); print(len(parts), '片', len(covered), '字', (root / 'fonts/huninn-tw.woff2').stat().st_size // 1024, 'KB 缺字:', miss)
