"""Convierte las hojas de Gemini (fondo verde) en capas del personaje.

base.png       maniquí (8 vistas: 4 de mujer y 4 de hombre)
<capa>.png     el mismo maniquí con una prenda / peinado encima

Salida: sprites/<capa>_<i>.png en escala de grises + alfa (para teñir en el juego)
y sprites.json con el desplazamiento de cada sprite respecto a los pies.
"""
import json, os, sys
import numpy as np, cv2
from PIL import Image

H_OUT = 360            # altura de la figura en el sprite final (px)
CUTS = [0, 196, 373, 488, 676, 864, 1030, 1151, 1344]
VIEWS = ['f', 'd', 's', 'b']  # frente, diagonal, lado, espalda

def load(n):
    return np.array(Image.open(n).convert('RGB')).astype(np.int16)

def green(im):
    r, g, b = im[..., 0], im[..., 1], im[..., 2]
    return (g - np.maximum(r, b)) > 55

def hsv(im):
    return cv2.cvtColor(im.astype(np.uint8), cv2.COLOR_RGB2HSV).astype(np.int16)

def clean(m, k_close=3, k_open=2, min_area=120):
    m = m.astype(np.uint8)
    if k_close: m = cv2.morphologyEx(m, cv2.MORPH_CLOSE, np.ones((k_close, k_close), np.uint8))
    if k_open: m = cv2.morphologyEx(m, cv2.MORPH_OPEN, np.ones((k_open, k_open), np.uint8))
    n, lab, st, _ = cv2.connectedComponentsWithStats(m, 8)
    out = np.zeros_like(m)
    for i in range(1, n):
        if st[i, cv2.CC_STAT_AREA] >= min_area: out[lab == i] = 1
    # rellenar agujeros pequeños
    inv = 1 - out
    n, lab, st, _ = cv2.connectedComponentsWithStats(inv, 4)
    for i in range(1, n):
        if st[i, cv2.CC_STAT_AREA] < 400: out[lab == i] = 1
    return out.astype(bool)

def despill(im, alpha):
    im = im.copy()
    r, g, b = im[..., 0], im[..., 1], im[..., 2]
    im[..., 1] = np.minimum(g, np.maximum(r, b) + 8)
    return im

base = load('base.png')
bg = green(base)
# borrar la nariz y la boca suaves que trae el maniquí (la cara va en su propia capa)
def erase_face(img):
    out = img.astype(np.uint8).copy()
    msk = np.zeros(img.shape[:2], np.uint8)
    fg_ = ~green(img)
    for i in range(8):
        x0, x1 = CUTS[i], CUTS[i + 1]
        col = fg_[:, x0:x1]; yy = np.where(col.any(1))[0]; top, feet = yy.min(), yy.max()
        hh = (feet - top) * .25; ya, yb = int(top + hh * .42), int(top + hh * .86)
        hs = hsv(img[ya:yb, x0:x1])
        sk = (hs[..., 0] >= 4) & (hs[..., 0] <= 22) & (hs[..., 1] > 50) & (hs[..., 2] > 80)
        xs = np.where(sk.any(0))[0]
        if not xs.size: continue
        l, r = xs.min(), xs.max(); w = r - l; v = i % 4
        if v == 3: continue
        if v == 0: a, b = l + w * .2, r - w * .2
        elif v == 1: a, b = (l + w * .3, r - w * .04) if i < 4 else (l + w * .04, r - w * .3)
        else: a, b = (l + w * .45, r - w * .06) if i < 4 else (l + w * .06, r - w * .55)
        reg = img[ya:yb, x0 + int(a):x0 + int(b)].astype(np.uint8)
        g_ = cv2.cvtColor(reg, cv2.COLOR_RGB2GRAY).astype(np.int16)
        bl = cv2.medianBlur(cv2.cvtColor(reg, cv2.COLOR_RGB2GRAY), 9).astype(np.int16)
        hs2 = hsv(reg)
        line = ((bl - g_) > 10) & (hs2[..., 1] > 30)
        line = cv2.dilate(line.astype(np.uint8), np.ones((3, 3), np.uint8))
        msk[ya:yb, x0 + int(a):x0 + int(b)] = line
    return cv2.inpaint(out, msk, 5, cv2.INPAINT_TELEA).astype(np.int16), msk
base, _fm = erase_face(base)
Image.fromarray((_fm * 255).astype(np.uint8)).save('/tmp/facemask.png')
body = clean(~bg, 0, 0, 500)
H = hsv(base)
skin = body & (H[..., 0] >= 4) & (H[..., 0] <= 22) & (H[..., 1] > 60) & (H[..., 2] > 95)
skin = clean(skin, 3, 0, 60) & body

# cada píxel pertenece a la figura cuyo cuerpo tiene más cerca
owner = np.zeros(body.shape, np.int16) - 1
seeds = np.ones(body.shape, np.uint8)
for i in range(8):
    c = np.zeros_like(body); c[:, CUTS[i]:CUTS[i + 1]] = True
    owner[body & c] = i; seeds[body & c] = 0
_, lab = cv2.distanceTransformWithLabels(seeds, cv2.DIST_L2, 5, labelType=cv2.DIST_LABEL_PIXEL)
ys, xs = np.where(seeds == 0)
lut = np.zeros(lab.max() + 1, np.int16); lut[lab[ys, xs]] = owner[ys, xs]
owner = lut[lab]
# para el pelo: la cabeza más cercana (las coletas largas cruzan hacia la figura vecina)
oh = np.zeros(body.shape, np.int16) - 1; sh = np.ones(body.shape, np.uint8)
for i in range(8):
    c = np.zeros_like(body); c[:, CUTS[i]:CUTS[i + 1]] = True
    bb = body & c; yy = np.where(bb.any(1))[0]; top = yy.min(); hh = yy.max() - top
    hd = bb.copy(); hd[top + int(hh * .26):] = False
    oh[hd] = i; sh[hd] = 0
_, lab2 = cv2.distanceTransformWithLabels(sh, cv2.DIST_L2, 5, labelType=cv2.DIST_LABEL_PIXEL)
ys, xs = np.where(sh == 0)
lut2 = np.zeros(lab2.max() + 1, np.int16); lut2[lab2[ys, xs]] = oh[ys, xs]
owner_head = lut2[lab2]
layers = {}
def layer_mask(name, kind):
    im = load(name + '.png')
    d = np.abs(im - base).sum(2) > 55
    m = d & ~green(im)
    hv = hsv(im)
    if kind == 'cloth':   # prendas grises: poca saturación o línea oscura
        m &= (hv[..., 1] < 55) | (hv[..., 2] < 80)
        m = clean(m, 5, 2, 200)
    else:                 # pelo: castaño oscuro, más oscuro que la piel
        m &= (hv[..., 2] < 150) | (hv[..., 1] > 150)
        m = clean(m, 5, 2, 150)
    return im, m, kind

def gray(im):
    return (0.3 * im[..., 0] + 0.59 * im[..., 1] + 0.11 * im[..., 2])

def norm_gray(im, m):
    g = gray(im)
    v = g[m]
    ref = np.percentile(v, 80) if v.size else 200
    return np.clip(g / max(ref, 1) * 200, 0, 255)  # 200 = tono base

os.makedirs('sprites', exist_ok=True)
meta = {}
scale = None
sheets = {'body': (base, body, 'body')}
for nm, kind in [('sudadera', 'cloth'), ('cargo', 'cloth'), ('coleta', 'hair')] + [('hair/' + f[:-4], 'hair') for f in sorted(os.listdir('hair'))]:
    if os.path.exists(nm + '.png'):
        sheets[nm.replace('hair/', 'pelo_')] = layer_mask(nm, kind)

for i in range(8):
    x0, x1 = CUTS[i], CUTS[i + 1]
    cell = np.zeros_like(body); cell[:, x0:x1] = True
    bm = body & cell
    ys, xs = np.where(bm)
    feet = ys.max(); top = ys.min(); cx = int(round(xs.mean()))
    s = H_OUT / (feet - top)
    scale = s
    meta[i] = {}
    hb = bm.copy(); hb[top + int((feet - top) * .25):] = False
    hy, hx_ = np.where(hb)
    # barbilla: donde la cabeza se estrecha hasta el cuello
    wid = [(bm[y] & skin[y]).sum() for y in range(top, top + int((feet - top) * .3))]
    r0 = int((feet - top) * .15); neck = top + r0 + int(np.argmin(wid[r0:]))
    meta[i]['chin'] = round((neck - feet) * s - 3, 1)
    meta[i]['head'] = [round((hx_.min() - cx) * s, 1), round((hy.min() - feet) * s, 1), round((hx_.max() - cx) * s, 1), round((hy.max() - feet) * s, 1)]
    for nm, (im, m, kind) in sheets.items():
        # el pelo y la ropa pueden salirse de la celda: se toma la zona ampliada
        wide = np.zeros_like(m); wide[:, max(0, x0 - 70):min(1344, x1 + 70)] = True
        mm = m & wide
        if nm == 'body':
            mm = m & cell
        else:
            # quedarse con las piezas cuyo centro cae en esta celda
            if kind == 'hair':
                mm = m & (owner_head == i)
            else:
                mm = m & (owner == i)
            if kind == 'cloth':
                # la cinturilla gris se parece a la ropa interior: cerrar huecos dentro de la prenda
                hv = hsv(im)
                big = cv2.morphologyEx(mm.astype(np.uint8), cv2.MORPH_CLOSE, np.ones((31, 31), np.uint8)).astype(bool)
                mm = big & ~green(im) & ~((hv[..., 0] >= 4) & (hv[..., 0] <= 22) & (hv[..., 1] > 60) & (hv[..., 2] > 95))
        if nm != 'body' and mm.any():
            n, lab, st, _ = cv2.connectedComponentsWithStats(mm.astype(np.uint8), 8)
            big = st[1:, cv2.CC_STAT_AREA].max()
            for k in range(1, n):
                if st[k, cv2.CC_STAT_AREA] < big * .04: mm[lab == k] = False
        if not mm.any(): continue
        yy, xx = np.where(mm)
        y0, y1, xa, xb = yy.min(), yy.max() + 1, xx.min(), xx.max() + 1
        a = (mm[y0:y1, xa:xb] * 255).astype(np.uint8)
        a = cv2.GaussianBlur(a, (3, 3), 0)  # borde suave
        crop = despill(im[y0:y1, xa:xb], a)
        if nm == 'body':
            sk = skin[y0:y1, xa:xb]
            g = norm_gray(crop, sk)
            # piel en gris (se tiñe), resto (ropa interior, contorno) en color
            rgb = crop.astype(np.float32)
            hc = hsv(crop)
            uw = (~sk) & (hc[..., 1] < 50) & (hc[..., 2] > 70) & (a > 0)
            uw = cv2.dilate(uw.astype(np.uint8), np.ones((3, 3), np.uint8)).astype(bool) & ~sk & (a > 0)
            rows = np.arange(uw.shape[0])[:, None] + y0
            waist = top + (feet - top) * .44
            ut, ub = uw & (rows < waist), uw & (rows >= waist)
            outs = {'skin': (np.where(sk, g, 0), np.where(sk, a, 0)),
                    'rest': (rgb, np.where(sk | uw, 0, a)),
                    'uwtop': (rgb, np.where(ut, a, 0)), 'uwbot': (rgb, np.where(ub, a, 0))}
            for sub, (px, al) in outs.items():
                if sub == 'skin':
                    arr = np.dstack([px, px, px, al]).astype(np.uint8)
                else:
                    arr = np.dstack([px, al]).astype(np.uint8)
                img = Image.fromarray(arr, 'RGBA')
                w, h = img.size
                img = img.resize((max(1, round(w * s)), max(1, round(h * s))), Image.LANCZOS)
                fn = f'sprites/{nm}{sub}_{i}.png'; img.save(fn)
                meta[i][nm + sub] = [round((xa - cx) * s, 1), round((y0 - feet) * s, 1)]
        else:
            g = norm_gray(crop, mm[y0:y1, xa:xb])
            arr = np.dstack([g, g, g, a]).astype(np.uint8)
            img = Image.fromarray(arr, 'RGBA')
            w, h = img.size
            img = img.resize((max(1, round(w * s)), max(1, round(h * s))), Image.LANCZOS)
            fn = f'sprites/{nm}_{i}.png'; img.save(fn)
            meta[i][nm] = [round((xa - cx) * s, 1), round((y0 - feet) * s, 1)]
# ---- caras: una hoja por expresión (ojos, cejas, boca) ----
B0 = base  # el maniquí ya sin la boca ni la nariz suaves
SRCS = [('faces', f) for f in sorted(os.listdir('faces'))] + [('extras', f) for f in sorted(os.listdir('extras'))]
for folder, fn in SRCS:
    ex = fn[:-4]; F = load(folder + '/' + fn)
    REF = B0
    if ex.startswith('facial_'):  # vello: contra el maniquí original (que ya trae boca y nariz suaves)
        REF = load('base.png')
    if ex.startswith('mk_'):  # maquillaje: se compara con la cara de esa expresión
        e_ = 'tranquilo' if ex == 'mk_colorete' else ex.split('_')[-1]
        REF = load('faces/' + e_ + '.png')
    d = np.abs(F - REF).sum(2) > (25 if ex.startswith(('mk_', 'facial_')) else 45)
    hv = hsv(F); hb = hsv(B0)
    skinlike = (hv[..., 0] >= 4) & (hv[..., 0] <= 24) & (hv[..., 1] > 55) & (hv[..., 2] > 95) & (hv[..., 2] > hb[..., 2] - 14)
    for i in range(8):
        if i % 4 == 3: continue
        x0, x1 = CUTS[i], CUTS[i + 1]
        cell = np.zeros_like(body); cell[:, x0:x1] = True
        bm = body & cell; ys, xs = np.where(bm); feet = ys.max(); top = ys.min(); cx = int(round(xs.mean())); s = H_OUT / (feet - top)
        band = np.zeros_like(body); band[top + int((feet - top) * .06):top + int((feet - top) * .25), x0:x1] = True
        m = d & band & (~skinlike if not ex.startswith('mk_') else True) & ~green(F)
        m = clean(m, 0, 0, 1 if ex.startswith('facial_') else 6)
        if not m.any(): continue
        yy, xx = np.where(m); y0, y1, xa, xb = yy.min(), yy.max() + 1, xx.min(), xx.max() + 1
        crop = despill(F[y0:y1, xa:xb], None); mm = m[y0:y1, xa:xb]; hc = hv[y0:y1, xa:xb]
        mm &= ~((crop[..., 1] > crop[..., 0] + 25) & (crop[..., 1] > crop[..., 2] + 25))
        iris = mm & (hc[..., 1] < 50) & (hc[..., 2] > 60) & (hc[..., 2] < 195)
        a = (mm * 255).astype(np.uint8); a = cv2.GaussianBlur(a, (3, 3), 0)
        g = norm_gray(crop, iris); ir = np.dstack([g, g, g, np.where(iris, a, 0)]).astype(np.uint8)
        if folder == 'faces':
            # separar piezas: ojos (tienen blanco), cejas (encima de los ojos), nariz (entre ojos y boca) y boca
            n, lab, st, cen = cv2.connectedComponentsWithStats(cv2.dilate(mm.astype(np.uint8), np.ones((2, 2), np.uint8)), 8)
            white = (hc[..., 2] > 205) & (hc[..., 1] < 45) & mm
            eyes = [k for k in range(1, n) if (white & (lab == k)).sum() > 4 and st[k, cv2.CC_STAT_AREA] > 25]
            if eyes:  # los dientes de la sonrisa también son blancos: quedarse con los de más arriba
                eyes.sort(key=lambda k: cen[k][1]); top_y = cen[eyes[0]][1]
                eyes = [k for k in eyes if cen[k][1] < top_y + mm.shape[0] * .18][:2]
            if eyes:
                etop = min(st[k, cv2.CC_STAT_TOP] for k in eyes); ebot = max(st[k, cv2.CC_STAT_TOP] + st[k, cv2.CC_STAT_HEIGHT] for k in eyes)
                ecx = np.mean([cen[k][0] for k in eyes])
            else:
                etop, ebot, ecx = 0, 0, mm.shape[1] / 2
            low = [k for k in range(1, n) if k not in eyes and cen[k][1] > ebot]
            # cejas: en cada columna, lo oscuro que queda claramente por encima del blanco del ojo (o del ojo, donde no hay blanco)
            part0 = np.zeros(mm.shape, np.int8)
            if eyes:
                eu = np.isin(lab, eyes); eys = np.where(eu.any(1))[0]; ey0, ey1 = eys.min(), eys.max(); ecy = (ey0 + ey1) / 2
                wh = white & eu
                top_lim = max(0, int(ey0 - (ey1 - ey0) * 2.2))
                for x in range(mm.shape[1]):
                    col = mm[:, x]
                    if not col.any(): continue
                    wy = np.where(wh[:, x])[0]
                    if wy.size:  # subir: raya del párpado, luego piel, y lo que quede arriba es ceja
                        y = wy.min() - 1
                        while y >= 0 and col[y]: y -= 1
                        while y >= 0 and not col[y]: y -= 1
                        lim = y + 1
                    else:
                        lim = ey0 - 1
                    sel = col.copy(); sel[max(0, lim):] = False; sel[:top_lim] = False
                    part0[sel, x] = 1
            part = part0  # 0 resto, 1 ceja, 2 nariz
            for k in range(1, n):
                if k in eyes: continue
                cy = cen[k][1]; cxk = cen[k][0]
                if cy < etop + 2 and st[k, cv2.CC_STAT_AREA] > 8: part[lab == k] = 1
                elif low and ebot - 2 < cy < ebot + (max(st[q, cv2.CC_STAT_TOP] + st[q, cv2.CC_STAT_HEIGHT] for q in low) - ebot) * .5 and abs(cxk - ecx) < mm.shape[1] * .3 and st[k, cv2.CC_STAT_AREA] < 400:
                    part[lab == k] = 2
            def lay(sel):
                return np.dstack([crop, np.where(sel, a, 0)]).astype(np.uint8)
            base_sel = (part == 0) & mm & ~iris
            outs = (('face_' + ex, lay(base_sel)), ('iris_' + ex, ir), ('brow_' + ex, lay((part == 1) & mm)), ('nose_' + ex, lay((part == 2) & mm)))
            # centros de los ojos (para gafas y maquillaje) en coordenadas del sprite
            meta[i]['eyes_' + ex] = [[round((xa + st[k, 0] + st[k, 2] / 2 - cx) * s, 1), round((y0 + st[k, 1] + st[k, 3] / 2 - feet) * s, 1), round(st[k, 2] / 2 * s, 1), round(st[k, 3] / 2 * s, 1)] for k in eyes]
        elif ex.startswith('facial_'):
            # vello en gris: se tiñe con el color del pelo; fuera la boca/nariz suaves (marrones)
            hr = hsv(REF[y0:y1, xa:xb])
            hair_px = mm & ((hc[..., 1] < hr[..., 1] - 12) | (hc[..., 2] < hr[..., 2] - 22) | (hc[..., 1] < 60))
            a2 = cv2.GaussianBlur((hair_px * 255).astype(np.uint8), (3, 3), 0)
            gq = norm_gray(crop, hair_px)
            outs = (('x_' + ex, np.dstack([gq, gq, gq, a2]).astype(np.uint8)),)
        else:
            outs = (('x_' + ex, np.dstack([crop, a]).astype(np.uint8)),)
        for nm, arr in outs:
            img = Image.fromarray(arr, 'RGBA'); w, h = img.size
            img = img.resize((max(1, round(w * s)), max(1, round(h * s))), Image.LANCZOS)
            img.save(f'sprites/{nm}_{i}.png'); meta[i][nm] = [round((xa - cx) * s, 1), round((y0 - feet) * s, 1)]
json.dump({'h': H_OUT, 'views': VIEWS, 'meta': meta}, open('sprites.json', 'w'))
print('ok', {k: list(v.keys()) for k, v in meta.items()})
