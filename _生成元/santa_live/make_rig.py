# ぐろちゃん（サンタ）の動きの重み（パーツ分け）を作り、プレビューのコマを書き出す
# 使い方: santa_peace_v2_full.webp を santa_ref.png（PNG）にし、目の2枚と同じフォルダで python3 make_rig.py（numpy・scipy・Pillow が要る）。
# できた santa_live_weights.png・santa_live_eyes.webp をサイトの一番上に置く。軸の位置と動きの大きさは santa-live.js にある
import sys, math, json
import numpy as np
from PIL import Image, ImageDraw, ImageFilter
from scipy import ndimage

N = 1254
Q = 4                      # 重み画像は 1/4（314px）で持つ
ref = Image.open('santa_ref.png').convert('RGBA')
A = np.asarray(ref).astype(np.float32) / 255
alpha = A[..., 3]
yy, xx = np.mgrid[0:N, 0:N].astype(np.float32)

def poly(points):
    m = Image.new('L', (N, N), 0); ImageDraw.Draw(m).polygon(points, fill=255)
    return np.asarray(m).astype(np.float32) / 255

def circle(cx, cy, r):
    return (((xx - cx) ** 2 + (yy - cy) ** 2) <= r * r).astype(np.float32)

def blur(m, s):
    return ndimage.gaussian_filter(m, s)

def smooth(e0, e1, x):
    t = np.clip((x - e0) / (e1 - e0), 0, 1); return t * t * (3 - 2 * t)

# 色で髪を見分ける（金髪・ピンクの毛先）
hsv = np.asarray(ref.convert('RGB').convert('HSV')).astype(np.float32)
h = hsv[..., 0] / 255 * 360; s = hsv[..., 1] / 255; v = hsv[..., 2] / 255
blonde = (h >= 28) & (h <= 62) & (s >= .12) & (s <= .65) & (v > .6)
pink = ((h >= 312) | (h <= 2)) & (s >= .2) & (s <= .78) & (v > .72)
hair = ((blonde | pink) & (alpha > .5)).astype(np.float32)

# ピースの手（指先〜手首。指のあいだの髪は含めない）
hand = poly([(226, 388), (252, 382), (330, 462), (331, 325), (347, 300), (376, 306), (382, 420),
             (398, 490), (428, 556), (414, 622), (402, 662), (290, 662), (280, 612), (262, 562),
             (264, 522), (290, 492), (230, 412)])
hand = np.clip(blur(ndimage.binary_dilation(hand > .5, iterations=8).astype(np.float32), 4), 0, 1)

# 左腕（袖・袖口）。頭の傾きにつられないように外す
left_arm = blur(poly([(40, 575), (455, 575), (455, 1254), (40, 1254)]), 10)

# 頭：首より上を首の付け根を軸に傾ける（帽子・顔・髪の上のほう）
head = smooth(668, 545, yy) * (1 - hand) * (1 - left_arm)
head = blur(head, 6)

# 毛先：首より下の髪を、下へ行くほど大きく揺らす
hair_region = hair * (1 - (hand > .05)) * (1 - circle(645, 745, 42)) * (yy > 545) * (yy < 1000)
hair_region[(xx > 470) & (xx < 790) & (yy < 640)] = 0   # 口・あごの近く
hair_w = blur(ndimage.binary_dilation(hair_region > .5, iterations=3).astype(np.float32), 5)
hair_w = np.clip(hair_w * 1.4, 0, 1) * smooth(560, 860, yy)

# 帽子の先とポンポン：帽子の曲がり角を軸に、先へ行くほど大きく
tail_region = (xx > 905) & (yy < 600) & (alpha > .02)
tail_region = tail_region & ~(hair > .5)
tail = ndimage.binary_dilation(tail_region, iterations=6).astype(np.float32)
dist = np.hypot(xx - 905, yy - 215)
tail = blur(tail, 6) * smooth(60, 330, dist)

# イヤリング（金具の付け根を軸に振り子）
earL = blur(circle(490, 470, 34) * (yy > 432), 3)
earR = blur(circle(765, 555, 34) * (yy > 517), 3)

def q(m):
    return np.asarray(Image.fromarray((np.clip(m, 0, 1) * 255).astype(np.uint8)).resize((N // Q + 1, N // Q + 1), Image.BILINEAR))

W = N // Q + 1
packed = np.zeros((W, W * 2, 3), np.uint8)
packed[:, :W, 0] = q(head); packed[:, :W, 1] = q(hand); packed[:, :W, 2] = q(hair_w)
packed[:, W:, 0] = q(tail); packed[:, W:, 1] = q(earL); packed[:, W:, 2] = q(earR)
Image.fromarray(packed).save('santa_live_weights.png', optimize=True)

# 確認用：色分け
vis = A[..., :3] * .35
for m, c in [(head, (0.2, .6, 1)), (hand, (1, .4, .2)), (hair_w, (1, 1, 0)), (tail, (.3, 1, .3)), (earL + earR, (1, 0, 1))]:
    vis = vis * (1 - m[..., None] * .6) + np.array(c) * m[..., None] * .6
Image.fromarray((np.clip(vis, 0, 1) * 255).astype(np.uint8)).save('weights_vis.png')
print('saved', packed.shape)

# まばたき用の目の絵（agy に「目だけ半目／閉じた版」を作ってもらった santa_eyes_half.png・santa_eyes_closed.png から、
# 目のまわりだけ切り出して上下に並べる）→ santa_live_eyes.webp
EX, EY, EW, EH = 523, 313, 338, 193
rows = []
for f in ['santa_eyes_half.png', 'santa_eyes_closed.png']:
    b = np.asarray(Image.open(f).convert('RGBA').resize((N, N))).astype(np.float32)
    ref255 = A * 255
    diff = np.abs(b[..., :3] - ref255[..., :3]).max(-1) > 28
    m = np.zeros(diff.shape, bool); m[EY:EY + EH, EX:EX + EW] = diff[EY:EY + EH, EX:EX + EW]
    m = ndimage.binary_fill_holes(ndimage.binary_closing(m, iterations=4))
    m = np.clip(ndimage.gaussian_filter(ndimage.binary_dilation(m, iterations=7).astype(np.float32), 3.0) * 1.3, 0, 1)
    patch = b[EY:EY + EH, EX:EX + EW].copy()
    patch[..., 3] = m[EY:EY + EH, EX:EX + EW] * b[EY:EY + EH, EX:EX + EW, 3]
    rows.append(patch)
Image.fromarray(np.concatenate(rows, 0).astype(np.uint8), 'RGBA').save('santa_live_eyes.webp', quality=92, method=6)
