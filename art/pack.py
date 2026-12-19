"""Empaqueta las capas extraídas en src/chara2_data.js (WebP en base64)."""
import base64, io, json, os
from PIL import Image
D = os.path.dirname(os.path.abspath(__file__))
meta = json.load(open(os.path.join(D, 'sprites.json')))
img = {}
for f in sorted(os.listdir(os.path.join(D, 'sprites'))):
    im = Image.open(os.path.join(D, 'sprites', f))
    b = io.BytesIO(); im.save(b, 'WEBP', quality=86, method=6)
    img[f[:-4]] = 'data:image/webp;base64,' + base64.b64encode(b.getvalue()).decode()
out = 'window.CH2D=' + json.dumps({'h': meta['h'], 'meta': meta['meta'], 'img': img}, separators=(',', ':')) + ';\n'
open(os.path.join(D, '..', 'src', 'chara2_data.js'), 'w').write(out)
print(len(out) // 1024, 'KB')
