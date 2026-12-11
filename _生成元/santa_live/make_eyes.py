# ぐろちゃん（サンタ）のまばたき用の目の絵を作る → santa_live_eyes.webp
# 使い方: santa_peace_v2_full.webp を santa_ref.png（PNG）にし、agy に作ってもらった santa_eyes_half.png・santa_eyes_closed.png
# （元の絵の目だけ半目／閉じた版）と同じフォルダで python3 make_eyes.py（numpy・scipy・Pillow が要る）。
import numpy as np
from PIL import Image
from scipy import ndimage

N = 1254
A = np.asarray(Image.open('santa_ref.png').convert('RGBA')).astype(np.float32) / 255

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
