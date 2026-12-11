# ぐろちゃん（サンタ）のまばたき用の目の絵を作る → santa_live_eyes.webp
# 使い方: santa_peace_v2_full.webp を santa_ref.png（PNG）にし、agy に作ってもらった santa_eyes_half.png・santa_eyes_closed.png
# （元の絵の目だけ半目／閉じた版）と同じフォルダで python3 make_eyes.py（numpy・scipy・Pillow が要る）。
# 入れ替えるのは目（まつげ・白目・黒目）のまわりの楕円の中だけ。眉や髪は元の絵のまま。
import numpy as np
from PIL import Image, ImageDraw
from scipy import ndimage

N = 1254
EX, EY, EW, EH = 523, 313, 338, 193          # santa-live.js の EYES と同じ
EYES = [((588, 389), (72, 42), 16), ((775, 446), (66, 34), 10)]   # 中心・半径・傾き（度）

ref = np.asarray(Image.open('santa_ref.png').convert('RGBA')).astype(np.float32)
mask = Image.new('L', (N, N), 0)
for (cx, cy), (rx, ry), deg in EYES:
    e = Image.new('L', (N, N), 0)
    ImageDraw.Draw(e).ellipse((cx - rx, cy - ry, cx + rx, cy + ry), fill=255)
    e = e.rotate(-deg, center=(cx, cy))
    mask = Image.fromarray(np.maximum(np.asarray(mask), np.asarray(e)))
m = ndimage.gaussian_filter(np.asarray(mask).astype(np.float32) / 255, 4)
rows = []
for f in ['santa_eyes_half.png', 'santa_eyes_closed.png']:
    b = np.asarray(Image.open(f).convert('RGBA').resize((N, N))).astype(np.float32)
    patch = b[EY:EY + EH, EX:EX + EW].copy()
    patch[..., 3] = m[EY:EY + EH, EX:EX + EW] * b[EY:EY + EH, EX:EX + EW, 3]
    rows.append(patch)
Image.fromarray(np.concatenate(rows, 0).astype(np.uint8)).save('santa_live_eyes.webp', quality=92, method=6)

# 確認用: 元・半目・閉じた目を、実際と同じ重ね方で並べる
out = []
for patch in [None] + rows:
    c = ref.copy()
    if patch is not None:
        a = patch[..., 3:] / 255
        c[EY:EY + EH, EX:EX + EW, :3] = c[EY:EY + EH, EX:EX + EW, :3] * (1 - a) + patch[..., :3] * a
    out.append(c[EY - 20:EY + EH + 20, EX - 20:EX + EW + 20, :3])
Image.fromarray(np.concatenate(out, 1).astype(np.uint8)).save('eyes_check.png')
