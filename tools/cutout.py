# 作品画像の背景を除いて透過PNGにする（ローカルで実行）
# 使い方: python3 tools/cutout.py 元画像のフォルダ 出力フォルダ H2 H5 ...
# その後 works/作品番号.webp（長辺640px）に変換して置く
import cv2, numpy as np, sys, json, os
from scipy import ndimage as ndi
src, dst = sys.argv[1], sys.argv[2]
ROUND = {"H2", "H55"}          # 鏡：円で切り抜く
KEEP = {"H1", "H13"}           # 背景のない／背景と紙の区別がつかない画像：そのまま
DARK = {"H28", "H29", "H39"}   # 暗い背景の上の本
THR = {"H24": 14.0}            # 背景に濃淡がある画像のしきい値
os.makedirs(dst, exist_ok=True)
stats = {}
def save(id, img, fg):
    alpha = cv2.GaussianBlur((fg > 0).astype(np.float32) * 255, (3, 3), 0).astype(np.uint8)
    rgba = cv2.cvtColor(img, cv2.COLOR_BGR2BGRA); rgba[:, :, 3] = alpha
    ys, xs = np.where(fg > 0)
    rgba = rgba[ys.min():ys.max()+1, xs.min():xs.max()+1]
    cv2.imwrite(f"{dst}/{id}.png", rgba)
    return list(rgba.shape[:2])
for id in sys.argv[3:]:
    img = cv2.imread(f"{src}/{id}.jpg"); h, w = img.shape[:2]
    if id in KEEP:
        stats[id] = dict(mode="keep", out=save(id, img, np.ones((h, w), np.uint8))); continue
    if id in ROUND:
        g = cv2.medianBlur(cv2.cvtColor(img, cv2.COLOR_BGR2GRAY), 5)
        c = cv2.HoughCircles(g, cv2.HOUGH_GRADIENT, 1.5, min(h, w), param1=120, param2=40,
                             minRadius=int(min(h, w) * 0.3), maxRadius=int(min(h, w) * 0.52))
        x, y, r = np.round(c[0][0]).astype(int)
        fg = np.zeros((h, w), np.uint8); cv2.circle(fg, (x, y), r - 2, 1, -1)
        stats[id] = dict(mode="circle", r=int(r), out=save(id, img, fg)); continue
    lab = cv2.cvtColor(cv2.GaussianBlur(img, (5, 5), 0), cv2.COLOR_BGR2LAB).astype(np.float32)
    b = max(3, int(min(h, w) * 0.01))
    ring = np.concatenate([lab[:b].reshape(-1,3), lab[-b:].reshape(-1,3), lab[:, :b].reshape(-1,3), lab[:, -b:].reshape(-1,3)])
    bg = np.median(ring, axis=0)
    dist = np.linalg.norm(lab - bg, axis=2)
    rd = np.linalg.norm(ring - bg, axis=1)
    thr = THR.get(id, max(9.0, float(np.percentile(rd, 90)) * 1.6))
    near = (dist < thr).astype(np.uint8)
    if id in DARK:
        near = (lab[:, :, 0] < 75).astype(np.uint8)
    # 外周とつながっている「背景に近い色」の領域だけを背景とみなす
    lb, _ = ndi.label(near)
    edge = set(np.unique(np.concatenate([lb[0], lb[-1], lb[:, 0], lb[:, -1]]))) - {0}
    m = (~np.isin(lb, list(edge))).astype(np.uint8)
    m = cv2.morphologyEx(m, cv2.MORPH_OPEN, np.ones((7, 7), np.uint8))
    t = thr
    lbl, n = ndi.label(m)
    if n == 0 or m.mean() < 0.2:
        stats[id] = dict(mode="keep(no-bg)", out=save(id, img, np.ones((h, w), np.uint8))); continue
    sizes = ndi.sum(m, lbl, range(1, n + 1)); m = (lbl == (np.argmax(sizes) + 1)).astype(np.uint8)
    cnts, _ = cv2.findContours(m, cv2.RETR_EXTERNAL, cv2.CHAIN_APPROX_SIMPLE)
    hull = cv2.convexHull(max(cnts, key=cv2.contourArea))
    fg = np.zeros((h, w), np.uint8); cv2.fillPoly(fg, [hull], 1)
    stats[id] = dict(mode="hull", thr=int(t), fg=round(float(fg.mean()), 2), out=save(id, img, fg))
print("\n".join(f"{k}: {v}" for k, v in stats.items()))
