import json, numpy as np
from PIL import Image
M = json.load(open('sprites.json'))
def hexc(h): h = h.lstrip('#'); return np.array([int(h[i:i+2], 16) for i in (0, 2, 4)], float)
DARK = hexc('#22161a')
def tint(im, col):
    a = np.array(im).astype(float); L = a[..., 0:1]; c = hexc(col)
    lo = DARK + (c - DARK) * np.clip(L / 200, 0, 1)
    hi = c + (np.array([255, 248, 235.]) - c) * np.clip((L - 200) / 55, 0, 1) * .55
    rgb = np.where(L <= 200, lo, hi)
    return Image.fromarray(np.dstack([rgb, a[..., 3:4]]).astype(np.uint8), 'RGBA')
def fig(i, o):
    W, Hh = 260, 420; cv = Image.new('RGBA', (W, Hh), (0, 0, 0, 0)); fx, fy = W // 2, Hh - 20
    m = M['meta'][str(i)]
    order = [('bodyskin', o['skin']), ('bodyrest', None), ('cargo', o['legs']), ('sudadera', o['top']), ('coleta', o['hair'])]
    for k, col in order:
        if k not in m or (col is False): continue
        im = Image.open(f'sprites/{k}_{i}.png').convert('RGBA')
        if col: im = tint(im, col)
        dx, dy = m[k]; cv.alpha_composite(im, (int(fx + dx), int(fy + dy)))
    return cv
looks = [dict(skin='#c58c5c', legs='#5b6b3a', top='#2a2a2e', hair='#4a2c1c'),
         dict(skin='#6b4128', legs='#3a4a6a', top='#c0392b', hair='#141010'),
         dict(skin='#f0c8a8', legs='#2b2b2b', top='#ffc21a', hair='#d8b060')]
sheet = Image.new('RGBA', (260 * 8, 420 * 3), (40, 36, 34, 255))
for r, o in enumerate(looks):
    for i in range(8): sheet.alpha_composite(fig(i, o), (i * 260, r * 420))
sheet.convert('RGB').save('/tmp/prev.png')
sheet.convert('RGB').resize((1040, 630)).save('/tmp/prev_s.png')
