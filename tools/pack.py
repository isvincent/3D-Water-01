"""打包上傳 GitHub 用的 zip：python tools/pack.py"""
import pathlib, zipfile
R = pathlib.Path(__file__).resolve().parent.parent; out = R / 'dist' / 'drop-journey.zip'; out.parent.mkdir(exist_ok=True)
SKIP = {'.claude', 'dist', '.git', '__pycache__'}; n = 0
with zipfile.ZipFile(out, 'w', zipfile.ZIP_DEFLATED, compresslevel=9) as z:
    for p in sorted(R.rglob('*')):
        r = p.relative_to(R)
        if p.is_file() and not SKIP & set(r.parts): z.write(p, r.as_posix()); n += 1
print(n, 'files', round(out.stat().st_size / 1e6, 2), 'MB')
